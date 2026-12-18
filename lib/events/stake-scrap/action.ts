// lib/events/stake-scrap/action.ts
// Stakes SCRAP via HiveDEX to increase Stash size, Dodge and Luck.
// id: "hivedex", payload: { op: "token.stake", symbol: "SCRAP", amount }
// Authority: Active

import { buildTokenStakePayload, HIVEDEX_CUSTOM_JSON_ID } from "../../hivedex"

export interface StakeScrapParams {
  username: string
  amount: number
}

export type StakeScrapResult =
  | { success: true }
  | { success: false; message: string }

export function stakeScrap(
  params: StakeScrapParams,
  onResult: (result: StakeScrapResult) => void,
): void {
  if (typeof window === "undefined" || !window.hive_keychain) {
    onResult({ success: false, message: "Hive Keychain extension is not installed." })
    return
  }

  let payload: ReturnType<typeof buildTokenStakePayload>
  try {
    payload = buildTokenStakePayload("SCRAP", params.amount)
  } catch (error) {
    onResult({
      success: false,
      message: error instanceof Error ? error.message : "Invalid SCRAP stake amount.",
    })
    return
  }
  const quantity = params.amount.toFixed(3)

  window.hive_keychain.requestCustomJson(
    params.username,
    HIVEDEX_CUSTOM_JSON_ID,
    "Active",
    JSON.stringify(payload),
    `Stake ${quantity} SCRAP`,
    (response) => {
      if (response.success) {
        onResult({ success: true })
      } else {
        onResult({ success: false, message: response.message ?? "Transaction rejected or failed." })
      }
    },
  )
}
