/**
 * server/automation/auto-token-transfer/index.ts
 *
 * Continuously transfers a configurable token between the main account and
 * every sub-account. Supports native HIVE / HBD, HiveDEX SCRAP / FLUX,
 * and other Hive Engine tokens.
 *
 * Required env vars:
 *   TOKEN_SYMBOL               — e.g. SCRAP, HIVE, HBD
 *   TERRACORE_ACCOUNT_MAIN     — main account username
 *
 * Optional env vars:
 *   TOKEN_TRANSFER_PROTOCOL    — engine or hivedex
 *   POLL_INTERVAL              — ms between loop cycles   (default: 60000)
 *   RUN_ONCE                   — exit after one pass       (default: false)
 *   SEND_MAX_BALANCE           — true = sweep full balance, false = use CUSTOM_AMOUNT
 *   CUSTOM_AMOUNT              — fixed amount to send per account (when SEND_MAX_BALANCE=false)
 *   SEND_FROM_MAIN_TO_ALTS     — true = send from main to every sub-account
 *
 * Usage:
 *   pnpm run auto:token-transfer
 */

import { loadConfig }                  from "./config/env"
import settings                        from "./config/settings"
import { AccountAutomationService }    from "./service/account-automation"
import { logHeader, logError, logInfo } from "../../shared/lib/logger"

async function main() {
  try {
    logHeader("TOKEN TRANSFER BOT — STARTING")

    const config  = loadConfig()
    const service = new AccountAutomationService(
      config.senders,
      config.recipient,
      config.tokenSymbol,
      config.sendMaxBalance,
      config.customAmount,
      config.sendFromMainToAlts,
      config.mainAccount,
      config.protocol,
    )

    const runOnce = config.runOnce || settings.runOnce

    if (runOnce) {
      logInfo("RUN_ONCE mode — executing a single pass then exiting")
      await service.runAndExit()
    } else {
      await service.runContinuous(config.pollInterval)
    }
  } catch (err) {
    logError(`Fatal: ${err instanceof Error ? err.message : String(err)}`)
    process.exit(1)
  }
}

main()
