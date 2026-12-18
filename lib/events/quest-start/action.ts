// lib/events/quest-start/action.ts
// Keychain: requestCustomJson id="hivedex"
// Starts a Terracore daily quest by burning SCRAP via HiveDEX.

import { buildTokenBurnPayload, HIVEDEX_CUSTOM_JSON_ID } from "../../hivedex"

export interface QuestStartParams {
  username:   string
  questType:  string
  tier:       number
  scrapCost:  number
  questName:  string
}

export type QuestStartResult =
  | { success: true }
  | { success: false; message: string }

export function questStart(
  params: QuestStartParams,
  onResult: (result: QuestStartResult) => void,
): void {
  if (typeof window === "undefined" || !window.hive_keychain) {
    onResult({ success: false, message: "Hive Keychain extension is not installed." })
    return
  }

  const hash = Math.random().toString(36).slice(2, 22)
  const memo = `terracore_quest_start-${params.questType}-${params.tier}-${hash}`
  let payload: ReturnType<typeof buildTokenBurnPayload>
  try {
    payload = buildTokenBurnPayload("SCRAP", params.scrapCost, memo)
  } catch (error) {
    onResult({
      success: false,
      message: error instanceof Error ? error.message : "Invalid SCRAP quest cost.",
    })
    return
  }

  window.hive_keychain.requestCustomJson(
    params.username,
    HIVEDEX_CUSTOM_JSON_ID,
    "Active",
    JSON.stringify(payload),
    `Start quest: ${params.questName}`,
    (response) => {
      if (response.success) {
        onResult({ success: true })
      } else {
        onResult({ success: false, message: response.message ?? "Transaction rejected or failed." })
      }
    },
  )
}
