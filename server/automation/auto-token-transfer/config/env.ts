import dotenv from "dotenv"
import path   from "path"
import { loadAccounts }         from "../../../shared/config/env"
import { BEACON_URL }           from "../../../shared/config/node-selector"
import type { AccountWithKeys } from "../../../shared/lib/encryption"
import settings                 from "./settings"
import { configuredTransferProtocol } from "../../../shared/api/token-transfer"

dotenv.config({ path: path.resolve(process.cwd(), ".env") })
dotenv.config()

export type AccountConfig = AccountWithKeys

export interface TokenTransferConfig {
  /** All sub-accounts used as senders or recipients. */
  senders:        AccountConfig[]
  /** Main account username (TERRACORE_ACCOUNT_MAIN). */
  recipient:      string
  /** Main account with its active key, required when sending to sub-accounts. */
  mainAccount:    AccountConfig | null
  /** When true, the main account sends to every sub-account. */
  sendFromMainToAlts: boolean
  /** Token symbol — overrides settings.tokenSymbol when set. */
  tokenSymbol:    string
  protocol:       ReturnType<typeof configuredTransferProtocol>
  pollInterval:   number
  beaconUrl:      string
  /** When true, run one pass then exit. */
  runOnce:        boolean
  /**
   * When true  → send the full balance (minus allowance).
   * When false → send the fixed customAmount instead.
   * Overrides settings.sendMaxBalance when provided.
   */
  sendMaxBalance: boolean | null
  /**
   * Fixed amount to send per account when sendMaxBalance is false.
   * Null means fall back to settings.customAmount.
   */
  customAmount:   number | null
}

export function loadConfig(): TokenTransferConfig {
  const recipient = process.env.TERRACORE_ACCOUNT_MAIN?.trim() ?? ""
  if (!recipient) {
    throw new Error(
      "TERRACORE_ACCOUNT_MAIN must be set — it identifies the main account.",
    )
  }

  // TOKEN_SYMBOL is optional — falls back to settings.tokenSymbol
  const tokenSymbol = (process.env.TOKEN_SYMBOL?.trim() || settings.tokenSymbol).toUpperCase()

  const allAccounts = loadAccounts() as AccountConfig[]
  if (allAccounts.length === 0) {
    throw new Error("No accounts loaded — check TERRACORE_ACCOUNTS / TERRACORE_ACCOUNTS_ENC.")
  }

  // Senders are every account except the main account itself.
  const senders = allAccounts.filter((a) => a.username !== recipient)
  if (senders.length === 0) {
    throw new Error(
      `All loaded accounts match the main account "@${recipient}". ` +
      `Add sub-accounts to TERRACORE_ACCOUNTS / TERRACORE_ACCOUNTS_ENC.`,
    )
  }

  const mainAccount = allAccounts.find((a) => a.username === recipient) ?? null
  const sendFromMainToAlts = process.env.SEND_FROM_MAIN_TO_ALTS !== undefined
    ? process.env.SEND_FROM_MAIN_TO_ALTS === "true"
    : settings.sendFromMainToAlts

  if (sendFromMainToAlts && !mainAccount?.active_key) {
    throw new Error(
      `The main account "@${recipient}" must be included in TERRACORE_ACCOUNTS / ` +
      `TERRACORE_ACCOUNTS_ENC with an active key when SEND_FROM_MAIN_TO_ALTS is enabled.`,
    )
  }

  return {
    senders,
    recipient,
    mainAccount,
    sendFromMainToAlts,
    tokenSymbol,
    protocol: configuredTransferProtocol(tokenSymbol, settings.protocol),
    pollInterval:   parseInt(process.env.POLL_INTERVAL || "60000", 10),
    beaconUrl:      process.env.BEACON_URL || BEACON_URL,
    runOnce:        process.env.RUN_ONCE === "true",
    sendMaxBalance: process.env.SEND_MAX_BALANCE !== undefined
      ? process.env.SEND_MAX_BALANCE === "true"
      : null,
    customAmount: process.env.CUSTOM_AMOUNT !== undefined
      ? parseFloat(process.env.CUSTOM_AMOUNT)
      : null,
  }
}
