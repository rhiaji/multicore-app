import type { AccountConfig } from "../config/env"
import { getHiveDexScrapAccountBalance } from "../../../shared/api/terracore"
import {
  logError,
  logHeader,
  logInfo,
  logProgress,
  logSkip,
  logSummary,
} from "../../../shared/lib/logger"
import { floorToMilliScrap, requiredStakeMilli } from "./stake-amount"
import { BlockchainService } from "./blockchain"
import settings from "../config/settings"

interface RunStats {
  broadcasted: number
  completed: number
  skipped: number
  errors: number
  total: number
  totalBroadcastMilli: number
}

type AccountResult =
  | { status: "broadcasted"; amountMilli: number }
  | { status: "completed" | "skipped" | "error" }

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export class AccountAutomationService {
  private readonly accounts: AccountConfig[]
  private readonly targetStakedMilli: number
  private readonly blockchain: BlockchainService

  constructor(accounts: AccountConfig[], targetStakedMilli: number) {
    this.accounts = accounts
    this.targetStakedMilli = targetStakedMilli
    this.blockchain = new BlockchainService()
  }

  async runOnce(): Promise<RunStats> {
    const stats: RunStats = {
      broadcasted: 0,
      completed: 0,
      skipped: 0,
      errors: 0,
      total: this.accounts.length,
      totalBroadcastMilli: 0,
    }

    for (let i = 0; i < this.accounts.length; i++) {
      const account = this.accounts[i]
      logProgress(i + 1, this.accounts.length, account.username)
      const result = await this.processAccount(account)

      if (result.status === "broadcasted") {
        stats.broadcasted++
        stats.totalBroadcastMilli += result.amountMilli
      } else if (result.status === "completed") {
        stats.completed++
      } else if (result.status === "skipped") {
        stats.skipped++
      } else {
        stats.errors++
      }

      if (i < this.accounts.length - 1) {
        await delay(settings.delays.betweenAccounts)
      }
    }

    return stats
  }

  async runAndExit(): Promise<void> {
    logHeader("TERRACORE AUTO-STAKE")
    logInfo(
      `Target staked balance: ${(this.targetStakedMilli / 1_000).toFixed(3)} SCRAP per account`,
    )
    logInfo(`Processing ${this.accounts.length} account(s), one pass`)
    await this.blockchain.initialize()

    const stats = await this.runOnce()
    logSummary("AUTO-STAKE SUMMARY", {
      "Broadcast transactions": stats.broadcasted,
      "Already at target": stats.completed,
      "Skipped (insufficient liquid)": stats.skipped,
      Errors: stats.errors,
      Accounts: stats.total,
      "SCRAP broadcast": stats.totalBroadcastMilli / 1_000,
    })
  }

  private async processAccount(account: AccountConfig): Promise<AccountResult> {
    let balances: { balance: number; stake: number }
    try {
      balances = await getHiveDexScrapAccountBalance(account.username)
    } catch (err) {
      logError(
        `Could not load SCRAP balances for ${account.username}: ` +
        `${err instanceof Error ? err.message : String(err)}`,
      )
      return { status: "error" }
    }

    let liquidMilli: number
    let currentStakeMilli: number
    try {
      liquidMilli = floorToMilliScrap(balances.balance, `${account.username} liquid balance`)
      currentStakeMilli = floorToMilliScrap(balances.stake, `${account.username} staked balance`)
    } catch (err) {
      logError(`${account.username}: ${err instanceof Error ? err.message : String(err)}`)
      return { status: "error" }
    }

    const amountMilli = requiredStakeMilli(this.targetStakedMilli, currentStakeMilli)
    if (amountMilli === 0) {
      logInfo(
        `${account.username} already has ${(currentStakeMilli / 1_000).toFixed(3)} staked SCRAP; target reached.`,
      )
      return { status: "completed" }
    }

    if (liquidMilli < amountMilli) {
      logSkip(
        `${account.username} has ${(liquidMilli / 1_000).toFixed(3)} liquid SCRAP; ` +
        `${(amountMilli / 1_000).toFixed(3)} required to reach the target.`,
      )
      return { status: "skipped" }
    }

    try {
      await this.blockchain.stakeScrap(account.username, account.active_key, amountMilli)
      return { status: "broadcasted", amountMilli }
    } catch (err) {
      logError(
        `Stake broadcast failed for ${account.username}: ` +
        `${err instanceof Error ? err.message : String(err)}`,
      )
      return { status: "error" }
    }
  }
}
