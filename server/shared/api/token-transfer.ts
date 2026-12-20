import { Client, PrivateKey, type Operation } from "@hiveio/dhive"
import { setTimeout as delay } from "node:timers/promises"
import {
  buildHiveDexCustomJson,
  buildTokenTransferPayload,
  getHiveDexTokenBalance,
  getHiveDexTransferReceipt,
  HIVEDEX_MIGRATED_TOKENS,
} from "../../../lib/hivedex"
import { resolveTransferProtocol } from "../../../lib/token-transfer-protocol"
import type { TokenTransferProtocol } from "../../../lib/shared/events/types"
import { logError, logInfo, logSuccess, logWarning } from "../lib/logger"

export function configuredTransferProtocol(symbol: string, fallback?: TokenTransferProtocol) {
  const protocol = process.env.TOKEN_TRANSFER_PROTOCOL?.trim() || undefined
  if (protocol !== undefined && protocol !== "engine" && protocol !== "hivedex") {
    throw new Error("TOKEN_TRANSFER_PROTOCOL must be 'engine' or 'hivedex'.")
  }
  const selected = resolveTransferProtocol(symbol, protocol ?? fallback)
  if (selected === "hivedex" && !HIVEDEX_MIGRATED_TOKENS.has(symbol)) {
    throw new Error("HiveDEX transfers currently support SCRAP and FLUX.")
  }
  return selected
}

export function configuredScrapSweepProtocol(fallback: TokenTransferProtocol): TokenTransferProtocol {
  return configuredTransferProtocol("SCRAP", fallback) === "engine" ? "engine" : "hivedex"
}

export async function getSidechainTokenBalance(protocol: TokenTransferProtocol, username: string, symbol: string) {
  if (protocol === "hivedex") return getHiveDexTokenBalance(username, symbol)
  const response = await fetch("https://api.hive-engine.com/rpc/contracts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0", method: "find", id: 1,
      params: { contract: "tokens", table: "balances", query: { account: username, symbol }, limit: 1 },
    }),
  })
  if (!response.ok) throw new Error(`Hive Engine API error: ${response.status}`)
  const data = await response.json()
  if (!Array.isArray(data?.result)) throw new Error("Invalid Hive Engine balance response.")
  const balance = data.result.length ? Number(data.result[0].balance) : 0
  if (!Number.isFinite(balance) || balance < 0) throw new Error("Invalid Hive Engine token balance.")
  return balance
}

export async function broadcastSidechainTransfer(
  client: Client, protocol: TokenTransferProtocol, from: string, activeKey: string,
  to: string, amount: number, symbol: string, memo: string,
): Promise<string> {
  const operation = protocol === "hivedex"
    ? buildHiveDexCustomJson(from, buildTokenTransferPayload(symbol, to, amount, memo))
    : ["custom_json", {
        id: "ssc-mainnet-hive",
        required_auths: [from],
        required_posting_auths: [],
        json: JSON.stringify({
          contractName: "tokens", contractAction: "transfer",
          contractPayload: { symbol, to, quantity: amount.toFixed(8), memo },
        }),
      }]
  const tx = await client.broadcast.sendOperations([operation as Operation], PrivateKey.fromString(activeKey))
  return tx.id
}

/** Tracks submitted HiveDEX transfers across polls within an automation process. */
export class AutomationTransferReceipts {
  private pending = new Map<string, { txId: string; recipient: string }>()

  async check(sender: string, recipient: string): Promise<"confirmed" | "rejected" | "pending" | undefined> {
    const entry = this.pending.get(sender)
    if (!entry) return
    if (entry.recipient !== recipient) return "pending"
    const receipt = await getHiveDexTransferReceipt(entry.txId, AbortSignal.timeout(5_000)).catch(() => null)
    if (!receipt) return "pending"
    this.pending.delete(sender)
    if (receipt.status === "confirmed") {
      logSuccess(`HiveDEX confirmed @${sender} → @${entry.recipient} in block ${receipt.block} | TX: ${entry.txId}`)
    } else {
      logError(`HiveDEX rejected @${sender} → @${entry.recipient}: ${receipt.error} | TX: ${entry.txId}`)
    }
    return receipt.status
  }

  async wait(sender: string, recipient: string, txId: string) {
    this.pending.set(sender, { txId, recipient })
    logInfo(`Waiting for HiveDEX receipt | TX: ${txId}`)
    const deadline = Date.now() + 45_000
    do {
      const status = await this.check(sender, recipient)
      if (status !== "pending") return status
      if (Date.now() < deadline) await delay(Math.max(0, Math.min(3_000, deadline - Date.now())))
    } while (Date.now() < deadline)
    logWarning(`HiveDEX transfer still pending for @${sender} | TX: ${txId}`)
    return "pending"
  }
}
