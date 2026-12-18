import { loadConfig } from "./config/env"
import settings from "./config/settings"
import { AccountAutomationService } from "./service/account-automation"
import { logError, logHeader, logInfo } from "../../shared/lib/logger"

async function main(): Promise<void> {
  try {
    logHeader("TERRACORE AUTO-UPGRADE — STARTING")

    const config = loadConfig()
    logInfo(`Loaded ${config.accounts.length} account(s)`)
    logInfo(`Upgrade   : ${settings.upgradeType}`)
    logInfo(`Target    : level ${settings.targetLevel}`)
    logInfo(`Min SCRAP : ${settings.minScrapBalance}`)

    if (!settings.enabled) {
      logInfo("Disabled in settings — set enabled: true after reviewing the upgrade configuration.")
      return
    }

    const service = new AccountAutomationService(config.accounts)
    await service.runContinuous(config.pollInterval)
  } catch (err) {
    logError(`Fatal: ${err instanceof Error ? err.message : String(err)}`)
    process.exitCode = 1
  }
}

void main()
