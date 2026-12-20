import { Client }                  from "@hiveio/dhive"
import type { AccountConfig }      from "../config/env"
import { BlockchainService }       from "./blockchain"
import settings                    from "../config/settings"
import {
  logHeader,
  logInfo,
  logWarning,
  logError,
  logSkip,
  logSummary,
  logProgress,
  type LoopStats,
} from "../../../shared/lib/logger"
import {
  AutomationTransferReceipts,
  broadcastSidechainTransfer,
  configuredTransferProtocol,
  getSidechainTokenBalance,
} from "../../../shared/api/token-transfer"

// ── Helpers ───────────────────────────────────────────────────────────────────

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms))
}

const NATIVE_TOKENS = new Set(["HIVE", "HBD"])

/**
 * Fetch on-chain balance for a native Hive token (HIVE or HBD).
 * Re-uses the dhive Client passed in to stay on the beacon-selected node.
 */
async function getNativeBalance(
  client:   Client,
  username: string,
  symbol:   "HIVE" | "HBD",
): Promise<number> {
  const [account] = await (client as any).database.getAccounts([username])
  if (!account) throw new Error(`Account "@${username}" not found on chain`)
  const field  = symbol === "HBD" ? account.hbd_balance : account.balance
  const balStr = typeof field === "string" ? field : (field as any).toString()
  return parseFloat(balStr.split(" ")[0])
}

// ── Service ───────────────────────────────────────────────────────────────────

type TransferResult = "transferred" | "skipped" | "error" | "pending"
type TransferStats = LoopStats & { pending: number }

export class AccountAutomationService {
  private senders:        AccountConfig[]
  private recipient:      string
  private mainAccount:    AccountConfig | null
  private sendFromMainToAlts: boolean
  private symbol:         string
  private blockchain:     BlockchainService
  private protocol:       ReturnType<typeof configuredTransferProtocol>
  private receipts = new AutomationTransferReceipts()
  /** Resolved send-max flag: env override wins, then falls back to settings. */
  private sendMaxBalance: boolean
  /** Resolved fixed amount: env override wins, then falls back to settings. */
  private customAmount:   number

  constructor(
    senders:        AccountConfig[],
    recipient:      string,
    tokenSymbol:    string,
    sendMaxBalance: boolean | null = null,
    customAmount:   number | null  = null,
    sendFromMainToAlts: boolean = settings.sendFromMainToAlts,
    mainAccount:    AccountConfig | null = null,
    protocol: ReturnType<typeof configuredTransferProtocol> = configuredTransferProtocol(tokenSymbol.toUpperCase(), settings.protocol),
  ) {
    this.senders        = senders
    this.recipient      = recipient
    this.mainAccount    = mainAccount
    this.sendFromMainToAlts = sendFromMainToAlts
    this.symbol         = tokenSymbol.toUpperCase()
    this.protocol       = protocol
    this.blockchain     = new BlockchainService()
    this.sendMaxBalance = sendMaxBalance ?? settings.sendMaxBalance
    this.customAmount   = customAmount   ?? settings.customAmount
  }

  // ── Public entry points ────────────────────────────────────────────────────

  async runOnce(): Promise<TransferStats> {
    const stats: TransferStats = {
      claimed:     0,
      collected:   0,
      started:     0,
      transferred: 0,
      skipped:     0,
      errors:      0,
      pending:     0,
      total:       this.senders.length,
    }

    if (this.sendFromMainToAlts) {
      return this.runMainToAlts(stats)
    }

    for (let i = 0; i < this.senders.length; i++) {
      logProgress(i + 1, this.senders.length, this.senders[i].username)
      const result = await this.processAccount(this.senders[i], 1, i + 1, this.senders.length)
      if      (result === "transferred") stats.transferred++
      else if (result === "skipped")     stats.skipped++
      else if (result === "pending")     stats.pending++
      else                               stats.errors++

      if (i < this.senders.length - 1) await delay(settings.delays.betweenAccounts)
    }

    return stats
  }

  async runAndExit(): Promise<void> {
    logHeader("TOKEN TRANSFER BOT  —  single pass")
    logInfo(`Token     : ${this.symbol}`)
    this.logTransferPlan()
    await this.blockchain.initialize()
    const stats = await this.runOnce()
    logSummary("SUMMARY", {
      "Transferred": stats.transferred,
      "Skipped":     stats.skipped,
      "Errors":      stats.errors,
      "Pending":     stats.pending,
      "Total":       stats.total,
    })
  }

  async runContinuous(intervalMs: number): Promise<never> {
    logHeader("TOKEN TRANSFER BOT")
    logInfo(`Token     : ${this.symbol}`)
    this.logTransferPlan()

    // Resolve best Hive node via PeakD beacon before the first loop.
    await this.blockchain.initialize()

    let loopCount = 0

    while (true) {
      loopCount++
      const direction = this.sendFromMainToAlts
        ? `@${this.recipient} → sub-accounts`
        : `sub-accounts → @${this.recipient}`
      logHeader(`LOOP #${loopCount}  —  ${this.symbol}  ${direction}`)

      const stats = await this.runOnce()
      logSummary("LOOP SUMMARY", {
        "Transferred": stats.transferred,
        "Skipped":     stats.skipped,
        "Errors":      stats.errors,
        "Pending":     stats.pending,
        "Total":       stats.total,
      })

      const wait = intervalMs || settings.delays.betweenLoops
      logInfo(`Waiting ${wait / 1_000}s before next loop...`)
      await delay(wait)
    }
  }

  // ── Per-account logic ──────────────────────────────────────────────────────

  private logTransferPlan(): void {
    logInfo(
      `Direction : ${this.sendFromMainToAlts
        ? `@${this.recipient} → sub-accounts`
        : `sub-accounts → @${this.recipient}`}`,
    )
    logInfo(
      `Mode      : ${this.sendMaxBalance
        ? (this.sendFromMainToAlts ? "even split" : "max balance")
        : `fixed ${this.customAmount} ${this.symbol}`}`,
    )
    logInfo(`Accounts  : ${this.senders.length}`)
    logInfo(`Protocol  : ${this.protocol}`)
  }

  private async runMainToAlts(stats: TransferStats): Promise<TransferStats> {
    const mainAccount = this.mainAccount
    if (!mainAccount) {
      logError("Main account is unavailable — cannot send tokens to sub-accounts")
      stats.errors = this.senders.length
      return stats
    }

    let sendAmount = this.customAmount
    if (this.sendMaxBalance) {
      let balance: number
      try {
        balance = await this.getBalance(mainAccount.username)
      } catch (err) {
        logError(
          `Unable to read main account balance: ${err instanceof Error ? err.message : String(err)}`,
        )
        stats.errors = this.senders.length
        return stats
      }

      const availableBalance = balance - settings.allowance
      const decimals = NATIVE_TOKENS.has(this.symbol) ? 3 : 8
      const precision = 10 ** decimals
      sendAmount = Math.floor(
        (availableBalance / this.senders.length) * precision + 1e-8,
      ) / precision

      if (sendAmount <= 0) {
        logSkip(
          `@${mainAccount.username}  balance: ${balance.toFixed(decimals)} ${this.symbol}` +
          (settings.allowance > 0 ? `  allowance: ${settings.allowance}` : "") +
          `  → not enough to split across ${this.senders.length} sub-account(s)`,
        )
        stats.skipped = this.senders.length
        return stats
      }
    } else if (sendAmount <= 0) {
      logSkip(`customAmount is 0 or unset — skipping all sub-account transfers`)
      stats.skipped = this.senders.length
      return stats
    }

    for (let i = 0; i < this.senders.length; i++) {
      const target = this.senders[i]
      logProgress(i + 1, this.senders.length, target.username)
      const result = await this.processAccount(
        mainAccount,
        1,
        i + 1,
        this.senders.length,
        target.username,
        sendAmount,
      )
      if      (result === "transferred") stats.transferred++
      else if (result === "skipped")     stats.skipped++
      else if (result === "pending")     stats.pending++
      else                               stats.errors++

      if (i < this.senders.length - 1) await delay(settings.delays.betweenAccounts)
    }

    return stats
  }

  private async getBalance(username: string): Promise<number> {
    return this.protocol === "native"
      ? getNativeBalance(
          this.blockchain.getClient(),
          username,
          this.symbol as "HIVE" | "HBD",
        )
      : getSidechainTokenBalance(this.protocol, username, this.symbol)
  }

  private async processAccount(
    account: AccountConfig,
    attempt: number,
    index:   number,
    total:   number,
    recipient = this.recipient,
    amountOverride: number | null = null,
  ): Promise<TransferResult> {
    const { username, active_key } = account

    try {
      if (this.protocol === "hivedex") {
        const previous = await this.receipts.check(username, recipient)
        if (previous === "pending") return "pending"
        if (previous === "confirmed") return "transferred"
        if (previous === "rejected") return "error"
      }
      // ── Fetch balance ────────────────────────────────────────────────────
      const balance = await this.getBalance(username)

      // ── Compute send amount ──────────────────────────────────────────────
      let sendAmount: number

      if (amountOverride !== null) {
        sendAmount = amountOverride
        if (balance < sendAmount) {
          logSkip(
            `@${username}  balance: ${balance.toFixed(3)} ${this.symbol}` +
            `  < transfer amount: ${sendAmount}  → skip @${recipient}`,
          )
          return "skipped"
        }
      } else if (this.sendMaxBalance) {
        // Sweep mode: send everything minus the dust allowance.
        sendAmount = balance - settings.allowance
        if (sendAmount <= 0) {
          logSkip(
            `@${username}  balance: ${balance.toFixed(3)} ${this.symbol}` +
            (settings.allowance > 0 ? `  allowance: ${settings.allowance}` : "") +
            `  → nothing to send`,
          )
          return "skipped"
        }
      } else {
        // Fixed-amount mode: skip if account can't cover the requested amount.
        sendAmount = this.customAmount
        if (sendAmount <= 0) {
          logSkip(`@${username}  customAmount is 0 or unset — skipping`)
          return "skipped"
        }
        if (balance < sendAmount) {
          logSkip(
            `@${username}  balance: ${balance.toFixed(3)} ${this.symbol}` +
            `  < customAmount: ${sendAmount}  → skip`,
          )
          return "skipped"
        }
      }

      // ── Guard: self-transfer ─────────────────────────────────────────────
      if (username === recipient) {
        logSkip(`@${username} is the recipient — skipping self-transfer`)
        return "skipped"
      }

      const memo = settings.memo.replace("{username}", username)
      logInfo(
        `Sending ${sendAmount.toFixed(3)} ${this.symbol}` +
        `  @${username} → @${recipient}` +
        (amountOverride !== null
          ? `  [${this.sendMaxBalance ? "even split" : "fixed amount"}]`
          : (this.sendMaxBalance ? "  [max balance]" : "  [fixed amount]")),
      )

      // ── Broadcast ────────────────────────────────────────────────────────
      if (this.protocol === "native") {
        await this.blockchain.transferNative(
          username,
          active_key,
          recipient,
          sendAmount,
          this.symbol as "HIVE" | "HBD",
          memo,
        )
      } else {
        const txId = await broadcastSidechainTransfer(
          this.blockchain.getClient(), this.protocol, username, active_key, recipient, sendAmount, this.symbol, memo,
        )
        if (this.protocol === "hivedex") {
          const status = await this.receipts.wait(username, recipient, txId)
          if (status !== "confirmed") return status === "rejected" ? "error" : "pending"
        } else {
          logInfo(`Hive Engine transfer submitted | TX: ${txId}`)
        }
      }

      await delay(settings.delays.betweenTransfers)
      return "transferred"

    } catch (err) {
      logError(
        `Error on attempt ${attempt} for @${username}: ` +
        `${err instanceof Error ? err.message : String(err)}`,
      )

      if (attempt < settings.retry.maxAttempts) {
        await delay(settings.delays.retryDelay * attempt)
        return this.processAccount(account, attempt + 1, index, total, recipient, amountOverride)
      }

      logError(`Max retries reached for @${username}`)
      return "error"
    }
  }

  async failoverNode(): Promise<void> {
    logWarning("Node failover requested — re-initializing blockchain service")
    await this.blockchain.initialize()
  }
}
