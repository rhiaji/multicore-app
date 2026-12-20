/**
 * server/scripts/token-transfer.ts
 *
 * Transfer a token from every encrypted account to a single recipient.
 *
 * Usage:
 *   pnpm exec tsx server/scripts/token-transfer.ts <TOKEN_SYMBOL> <username>
 *
 * Examples:
 *   pnpm exec tsx server/scripts/token-transfer.ts SCRAP dustin0623
 */

import { Client, PrivateKey } from "@hiveio/dhive"
import { loadAccounts }       from "../shared/config/env"
import { buildHiveClient }    from "../shared/config/node-selector"
import {
  AutomationTransferReceipts,
  broadcastSidechainTransfer,
  configuredTransferProtocol,
  getSidechainTokenBalance,
} from "../shared/api/token-transfer"

// ── CLI args ──────────────────────────────────────────────────────────────────

const tokenSymbol = process.argv[2]?.trim().toUpperCase()
const recipient   = process.argv[3]?.trim().toLowerCase()

if (!tokenSymbol || !recipient) {
  console.error("[token-transfer] ERROR: Missing arguments.")
  console.error("  Usage: pnpm exec tsx server/scripts/token-transfer.ts <TOKEN_SYMBOL> <username>")
  process.exit(1)
}

// ── Balance helpers ───────────────────────────────────────────────────────────

async function getNativeBalance(client: Client, username: string, symbol: string): Promise<number> {
  const [account] = await client.database.getAccounts([username])
  if (!account) throw new Error(`Account "${username}" not found on chain`)
  const field  = symbol === "HBD" ? account.hbd_balance : account.balance
  const balStr = typeof field === "string" ? field : (field as any).toString()
  return parseFloat(balStr.split(" ")[0])
}

// ── Broadcast ─────────────────────────────────────────────────────────────────

async function broadcastNativeTransfer(
  client:    Client,
  from:      string,
  activeKey: string,
  to:        string,
  amount:    number,
  symbol:    string,
): Promise<string> {
  const key = PrivateKey.fromString(activeKey)

  const op: [string, Record<string, unknown>] = [
    "transfer",
    { from, to, amount: `${amount.toFixed(3)} ${symbol}`, memo: "" },
  ]
  const tx = await client.broadcast.sendOperations([op as any], key)
  return tx.id
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  const protocol = configuredTransferProtocol(tokenSymbol)
  const receipts = new AutomationTransferReceipts()
  const accounts = loadAccounts()
  const client   = await buildHiveClient()

  console.log(`[token-transfer] Token     : ${tokenSymbol}`)
  console.log(`[token-transfer] Protocol  : ${protocol}`)
  console.log(`[token-transfer] Recipient : @${recipient}`)
  console.log(`[token-transfer] Accounts  : ${accounts.length}\n`)

  let totalTransferred = 0
  let successCount = 0
  let skipCount    = 0
  let errorCount   = 0
  let pendingCount = 0

  for (const account of accounts) {
    const { username, active_key } = account

    try {
      const balance = protocol === "native"
        ? await getNativeBalance(client, username, tokenSymbol)
        : await getSidechainTokenBalance(protocol, username, tokenSymbol)

      if (balance <= 0) {
        console.log(`[token-transfer]  SKIP  @${username}  zero balance`)
        skipCount++
        continue
      }

      if (username === recipient) {
        console.log(`[token-transfer]  SKIP  @${username}  sender === recipient`)
        skipCount++
        continue
      }

      console.log(`[token-transfer]  SEND  @${username} -> @${recipient}  ${balance.toFixed(3)} ${tokenSymbol}`)
      const txId = protocol === "native"
        ? await broadcastNativeTransfer(client, username, active_key, recipient, balance, tokenSymbol)
        : await broadcastSidechainTransfer(client, protocol, username, active_key, recipient, balance, tokenSymbol, "")
      if (protocol === "hivedex") {
        const status = await receipts.wait(username, recipient, txId)
        if (status !== "confirmed") {
          if (status === "rejected") errorCount++
          else pendingCount++
          continue
        }
      } else {
        console.log(`[token-transfer]  SUBMITTED  TX: ${txId}`)
      }

      totalTransferred += balance
      successCount++
    } catch (err) {
      console.error(`[token-transfer] ERROR  @${username}  ${err instanceof Error ? err.message : String(err)}`)
      errorCount++
    }

    await new Promise((r) => setTimeout(r, 1500))
  }

  console.log(`\n[token-transfer] ─── Summary ────────────────────────────────`)
  console.log(`[token-transfer]   Transferred : ${successCount} (${totalTransferred.toFixed(3)} ${tokenSymbol})`)
  console.log(`[token-transfer]   Skipped     : ${skipCount}`)
  console.log(`[token-transfer]   Errors      : ${errorCount}`)
  console.log(`[token-transfer]   Pending     : ${pendingCount}`)
  console.log(`[token-transfer] ────────────────────────────────────────────`)
}

main().catch((err) => {
  console.error(`[token-transfer] Fatal: ${err instanceof Error ? err.message : String(err)}`)
  process.exit(1)
})
