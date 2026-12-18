// lib/events/contribute-favor/action.ts
// Burns SCRAP via HiveDEX to gain Favor.
// id: "hivedex", payload: { op: "token.burn", symbol: "SCRAP", amount, memo }

import { buildTokenBurnPayload, HIVEDEX_CUSTOM_JSON_ID } from "../../hivedex"

export interface ContributeFavorParams {
  username: string
  amount: number // SCRAP to burn
}

export type ContributeFavorResult =
  | { success: true }
  | { success: false; message: string }

function randomHash(): string {
  return Math.random().toString(36).substring(2, 10) +
    Math.random().toString(36).substring(2, 10)
}

export function contributeFavor(
  params: ContributeFavorParams,
  onResult: (result: ContributeFavorResult) => void,
): void {
  if (typeof window === "undefined" || !window.hive_keychain) {
    onResult({ success: false, message: "Hive Keychain extension is not installed." })
    return
  }

  const memo = `terracore_contribute-${randomHash()}`
  let payload: ReturnType<typeof buildTokenBurnPayload>
  try {
    payload = buildTokenBurnPayload("SCRAP", params.amount, memo)
  } catch (error) {
    onResult({
      success: false,
      message: error instanceof Error ? error.message : "Invalid SCRAP burn amount.",
    })
    return
  }
  const quantity = params.amount.toFixed(3)

  window.hive_keychain.requestCustomJson(
    params.username,
    HIVEDEX_CUSTOM_JSON_ID,
    "Active",
    JSON.stringify(payload),
    `Burn ${quantity} SCRAP for Favor`,
    (response) => {
      if (response.success) {
        onResult({ success: true })
      } else {
        onResult({ success: false, message: response.message ?? "Transaction rejected or failed." })
      }
    },
  )
}
