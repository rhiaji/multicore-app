import type { AccountConfig } from "../config/env"
import { fetchPlayerProfile, getHiveDexScrapBalance } from "../../../shared/api/terracore"
import type { TerracorePlayer } from "../../../shared/api/terracore"
import { statLevel, upgradeCost } from "../../../../lib/upgrade-utils"
import type { UpgradeStat } from "../../../../lib/upgrade-utils"
import {
  logError,
  logHeader,
  logInfo,
  logProgress,
  logSkip,
  logSummary,
  logWarning,
} from "../../../shared/lib/logger"
import settings from "../config/settings"
import { BlockchainService } from "./blockchain"

interface CycleStats {
  upgraded: number
  completed: number
  skipped: number
  errors: number
  total: number
}

type AccountResult = "upgraded" | "completed" | "skipped" | "error"

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export class AccountAutomationService {
  private accounts: AccountConfig[]
  private blockchain: BlockchainService

  constructor(accounts: AccountConfig[]) {
    this.accounts = accounts
    this.blockchain = new BlockchainService()
  }

  async runOnce(): Promise<CycleStats> {
    const stats: CycleStats = {
      upgraded: 0,
      completed: 0,
      skipped: 0,
      errors: 0,
      total: this.accounts.length,
    }

    for (let i = 0; i < this.accounts.length; i++) {
      const account = this.accounts[i]
      logProgress(i + 1, this.accounts.length, account.username)
      const result = await this.processAccount(account)

      if (result === "upgraded") stats.upgraded++
      else if (result === "completed") stats.completed++
      else if (result === "skipped") stats.skipped++
      else stats.errors++

      if (i < this.accounts.length - 1) {
        await delay(settings.delays.betweenAccounts)
      }
    }

    return stats
  }

  async runContinuous(intervalMs: number): Promise<void> {
    logHeader("TERRACORE AUTO-UPGRADE")
    logInfo(`Processing ${this.accounts.length} account(s), one +1 upgrade per account per cycle`)
    await this.blockchain.initialize()

    let loopCount = 0
    while (true) {
      loopCount++
      logHeader(`UPGRADE CYCLE #${loopCount} — ${settings.upgradeType} → level ${settings.targetLevel}`)
      const stats = await this.runOnce()

      logSummary("CYCLE SUMMARY", {
        Upgraded: stats.upgraded,
        Completed: stats.completed,
        Skipped: stats.skipped,
        Errors: stats.errors,
        Accounts: stats.total,
      })

      if (stats.completed === stats.total) {
        logInfo(`All accounts reached ${settings.upgradeType} level ${settings.targetLevel}.`)
        return
      }

      logInfo(`Waiting ${intervalMs / 1_000}s before retrying unfinished accounts...`)
      await delay(intervalMs)
    }
  }

  private async processAccount(account: AccountConfig): Promise<AccountResult> {
    let player: TerracorePlayer
    try {
      player = await fetchPlayerProfile(account.username)
    } catch (err) {
      logError(
        `Could not load player data for ${account.username}: ${err instanceof Error ? err.message : String(err)}`,
      )
      return "error"
    }

    const playerWithNestedStats = player as TerracorePlayer & {
      stats?: Partial<Record<UpgradeStat, number>>
    }
    const rawStat =
      playerWithNestedStats[settings.upgradeType] ??
      playerWithNestedStats.stats?.[settings.upgradeType]
    if (typeof rawStat !== "number" || !Number.isFinite(rawStat)) {
      logError(`Invalid ${settings.upgradeType} stat data for ${account.username}.`)
      return "error"
    }

    const playerStats = {
      damage: player.damage ?? 0,
      defense: player.defense ?? 0,
      engineering: player.engineering ?? 0,
    }
    playerStats[settings.upgradeType] = rawStat
    const currentLevel = statLevel(settings.upgradeType, playerStats)
    if (!Number.isFinite(currentLevel) || currentLevel < 0) {
      logError(`Invalid ${settings.upgradeType} level for ${account.username}: ${currentLevel}`)
      return "error"
    }
    if (currentLevel >= settings.targetLevel) {
      logInfo(`${account.username} already reached level ${currentLevel}.`)
      return "completed"
    }

    const cost = upgradeCost(currentLevel)
    if (!Number.isInteger(cost) || cost <= 0) {
      logWarning(`${account.username}: refusing to broadcast an invalid upgrade cost (${cost} SCRAP).`)
      return "skipped"
    }

    let scrapBalance: number
    try {
      scrapBalance = await getHiveDexScrapBalance(account.username)
    } catch (err) {
      logError(
        `Could not load SCRAP balance for ${account.username}: ${err instanceof Error ? err.message : String(err)}`,
      )
      return "error"
    }
    if (!Number.isFinite(scrapBalance) || scrapBalance < 0) {
      logError(`Invalid SCRAP balance for ${account.username}: ${scrapBalance}`)
      return "error"
    }

    if (scrapBalance < settings.minScrapBalance || scrapBalance < cost) {
      logSkip(
        `${account.username} — ${scrapBalance.toFixed(3)} SCRAP available, ` +
        `${cost} required (minimum balance: ${settings.minScrapBalance}); will retry next cycle`,
      )
      return "skipped"
    }

    logInfo(
      `${account.username} — ${settings.upgradeType} ${currentLevel} → ${currentLevel + 1}, ` +
      `cost ${cost} SCRAP (balance ${scrapBalance.toFixed(3)})`,
    )
    try {
      await this.blockchain.upgradeStat(
        account.username,
        account.active_key,
        settings.upgradeType,
        cost,
      )
      return "upgraded"
    } catch (err) {
      logError(
        `Upgrade broadcast failed for ${account.username}; it will be rechecked next cycle: ` +
        `${err instanceof Error ? err.message : String(err)}`,
      )
      return "error"
    }
  }
}
