// lib/events/upgrade-stat/action.ts
// Burns SCRAP via HiveDEX to upgrade a stat (damage, defense, or engineering).
// id: "hivedex", payload: { op: "token.burn", symbol: "SCRAP", amount, memo }
// Cost = currentLevel ^ 2
// Levels: damage / defense = floor(raw stat / 10), engineering = raw stat.

import { upgradeCost } from "../../upgrade-utils"
import type { UpgradeStat } from "../../upgrade-utils"
import { buildTokenBurnPayload, HIVEDEX_CUSTOM_JSON_ID } from "../../hivedex"

export { statLevel, upgradeCost } from "../../upgrade-utils"
export type { UpgradeStat } from "../../upgrade-utils"

export interface UpgradeStatParams {
  username: string
  stat: UpgradeStat
  currentLevel: number // already resolved level (not the raw stat value)
}

export type UpgradeStatResult =
  | { success: true }
  | { success: false; message: string }

function randomHash(): string {
  return (
    Math.random().toString(36).substring(2, 10) +
    Math.random().toString(36).substring(2, 10)
  )
}

export function upgradeStat(
  params: UpgradeStatParams,
  onResult: (result: UpgradeStatResult) => void,
): void {
  if (typeof window === "undefined" || !window.hive_keychain) {
    onResult({ success: false, message: "Hive Keychain extension is not installed." })
    return
  }

  const cost = upgradeCost(params.currentLevel)
  let payload: ReturnType<typeof buildTokenBurnPayload>
  try {
    payload = buildTokenBurnPayload("SCRAP", cost, `terracore_${params.stat}-${randomHash()}`)
  } catch (error) {
    onResult({
      success: false,
      message: error instanceof Error ? error.message : "Invalid SCRAP upgrade amount.",
    })
    return
  }
  const quantity = cost.toString()

  window.hive_keychain.requestCustomJson(
    params.username,
    HIVEDEX_CUSTOM_JSON_ID,
    "Active",
    JSON.stringify(payload),
    `Upgrade ${params.stat} — burn ${quantity} SCRAP`,
    (response) => {
      if (response.success) {
        onResult({ success: true })
      } else {
        onResult({ success: false, message: response.message ?? "Transaction rejected or failed." })
      }
    },
  )
}
