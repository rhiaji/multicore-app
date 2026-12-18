import { loadConfig } from "./config/env"
import settings from "./config/settings"
import { AccountAutomationService } from "./service/account-automation"
import { logError, logHeader, logInfo } from "../../shared/lib/logger"

async function main(): Promise<void> {
  try {
    logHeader("TERRACORE AUTO-STAKE — STARTING")

    if (!settings.enabled) {
      logInfo("Disabled in settings — set enabled: true after reviewing the target staked balance.")
      return
    }

    const config = loadConfig()
    logInfo(`Loaded ${config.accounts.length} account(s)`)
    logInfo(`Target    : ${(config.targetStakedMilli / 1_000).toFixed(3)} SCRAP staked per account`)

    const service = new AccountAutomationService(config.accounts, config.targetStakedMilli)
    await service.runAndExit()
  } catch (err) {
    logError(`Fatal: ${err instanceof Error ? err.message : String(err)}`)
    process.exitCode = 1
  }
}

void main()
