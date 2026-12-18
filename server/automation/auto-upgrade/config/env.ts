import { loadAccounts } from "../../../shared/config/env"
import type { AccountWithKeys } from "../../../shared/lib/encryption"
import settings from "./settings"

export type AccountConfig = AccountWithKeys

export interface UpgradeConfig {
  accounts: AccountConfig[]
  pollInterval: number
}

export function loadConfig(): UpgradeConfig {
  const accounts = loadAccounts()
  if (accounts.length === 0) {
    throw new Error("No accounts loaded — check TERRACORE_ACCOUNTS / TERRACORE_ACCOUNTS_ENC.")
  }

  const usernames = new Set<string>()
  for (const account of accounts) {
    if (!account.username || !account.active_key) {
      throw new Error("Every configured account must have a username and active key for upgrades.")
    }
    if (usernames.has(account.username)) {
      throw new Error(`Duplicate account "${account.username}" in the configured account list.`)
    }
    usernames.add(account.username)
  }

  if (!Number.isInteger(settings.targetLevel) || settings.targetLevel < 1) {
    throw new Error("auto-upgrade targetLevel must be a positive integer.")
  }
  if (!Number.isFinite(settings.minScrapBalance) || settings.minScrapBalance < 0) {
    throw new Error("auto-upgrade minScrapBalance must be a non-negative number.")
  }

  const pollInterval = Number(process.env.POLL_INTERVAL ?? settings.delays.betweenLoops)
  if (!Number.isSafeInteger(pollInterval) || pollInterval <= 0) {
    throw new Error("POLL_INTERVAL must be a positive integer number of milliseconds.")
  }

  return { accounts, pollInterval }
}
