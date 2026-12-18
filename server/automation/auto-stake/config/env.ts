import { loadAccounts } from "../../../shared/config/env"
import type { AccountWithKeys } from "../../../shared/lib/encryption"
import { toMilliScrap } from "../service/stake-amount"
import settings from "./settings"

export type AccountConfig = AccountWithKeys

export interface AutoStakeConfig {
  accounts: AccountConfig[]
  targetStakedMilli: number
}

export function loadConfig(): AutoStakeConfig {
  const accounts = loadAccounts()
  if (accounts.length === 0) {
    throw new Error("No accounts loaded — check TERRACORE_ACCOUNTS / TERRACORE_ACCOUNTS_ENC.")
  }

  const usernames = new Set<string>()
  for (const account of accounts) {
    if (!account.username || !account.active_key) {
      throw new Error("Every configured account must have a username and active key for auto-stake.")
    }
    if (usernames.has(account.username)) {
      throw new Error(`Duplicate account "${account.username}" in the configured account list.`)
    }
    usernames.add(account.username)
  }

  const targetStakedMilli = toMilliScrap(settings.targetStakedScrap, "targetStakedScrap")
  if (targetStakedMilli <= 0) {
    throw new Error("auto-stake targetStakedScrap must be greater than zero.")
  }
  if (!Number.isSafeInteger(settings.delays.betweenAccounts) || settings.delays.betweenAccounts < 0) {
    throw new Error("auto-stake betweenAccounts must be a non-negative integer number of milliseconds.")
  }

  return { accounts, targetStakedMilli }
}
