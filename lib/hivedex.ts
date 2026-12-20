export const HIVEDEX_CUSTOM_JSON_ID = "hivedex"
export const HIVEDEX_RPC_URL = "https://rpc.hive-swap.com/v1"
export const HIVEDEX_TOKEN_PRECISION = 8
export const HIVEDEX_MIGRATED_TOKENS: ReadonlySet<string> = new Set(["SCRAP", "FLUX"])

export type HiveDexTransferReceipt =
  | { status: "confirmed"; block: number }
  | { status: "rejected"; error: string }

export async function getHiveDexTransferReceipt(
  txId: string,
  signal?: AbortSignal,
): Promise<HiveDexTransferReceipt | null> {
  const response = await fetch(`${HIVEDEX_RPC_URL}/tx/${encodeURIComponent(txId)}`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal,
  })
  if (!response.ok) return null

  const receipt = await response.json()
  if (receipt?.ok !== true || receipt.tx_id !== txId || !Array.isArray(receipt.results)) return null

  // The transfer broadcaster puts exactly one operation in the transaction.
  const result = receipt.results.find(
    (op: { op_index?: number; op_kind?: string } | null) => op?.op_index === 0 && op.op_kind === "token.transfer",
  )
  if (result?.ok === false) {
    const error = typeof result.error === "string" && result.error
      ? result.error
      : "HiveDEX rejected the transfer."
    return { status: "rejected", error }
  }
  if (result?.ok === true && Number.isSafeInteger(result.block_num) && result.block_num > 0) {
    return { status: "confirmed", block: result.block_num }
  }
  return null
}

const MAX_U128 = (BigInt(1) << BigInt(128)) - BigInt(1)

type TokenPayload = Record<string, string>

function expandExponent(value: string): string {
  const match = /^(\d+)(?:\.(\d*))?[eE]([+-]?\d+)$/.exec(value)
  if (!match) return value

  const integer = match[1]
  const fraction = match[2] ?? ""
  const exponent = Number(match[3])
  if (!Number.isSafeInteger(exponent) || Math.abs(exponent) > 128) {
    throw new Error("Token amount exponent is outside the supported range.")
  }
  const digits = integer + fraction
  const decimalPosition = integer.length + exponent

  if (decimalPosition <= 0) {
    return `0.${"0".repeat(-decimalPosition)}${digits}`
  }
  if (decimalPosition >= digits.length) {
    return `${digits}${"0".repeat(decimalPosition - digits.length)}`
  }
  return `${digits.slice(0, decimalPosition)}.${digits.slice(decimalPosition)}`
}

export function toHiveDexRawAmount(
  amount: number | string,
  precision = HIVEDEX_TOKEN_PRECISION,
): string {
  if (!Number.isInteger(precision) || precision < 0 || precision > 8) {
    throw new Error(`Invalid HiveDEX token precision: ${precision}`)
  }

  if (typeof amount === "number" && (!Number.isFinite(amount) || amount < 0)) {
    throw new Error(`Invalid token amount: ${amount}`)
  }

  const value = expandExponent(String(amount).trim())
  const match = /^(?:(\d+)(?:\.(\d*))?|\.(\d+))$/.exec(value)
  if (!match) {
    throw new Error(`Invalid decimal token amount: "${amount}"`)
  }

  const whole = match[1] ?? "0"
  const fraction = match[2] ?? match[3] ?? ""
  if (fraction.length > precision) {
    throw new Error(`Token amount has more than ${precision} decimal places: "${amount}"`)
  }

  const raw = BigInt(`${whole}${fraction.padEnd(precision, "0")}`)
  if (raw > MAX_U128) {
    throw new Error("Token amount exceeds the HiveDEX u128 limit.")
  }
  return raw.toString()
}

export function fromHiveDexRawAmount(
  raw: string,
  precision = HIVEDEX_TOKEN_PRECISION,
): number {
  if (!Number.isInteger(precision) || precision < 0 || precision > 8) {
    throw new Error(`Invalid HiveDEX token precision: ${precision}`)
  }
  if (!/^\d+$/.test(raw) || BigInt(raw) > MAX_U128) {
    throw new Error(`Invalid HiveDEX raw token amount: "${raw}"`)
  }
  const padded = raw.padStart(precision + 1, "0")
  const whole = precision === 0 ? padded : padded.slice(0, -precision)
  const fraction = precision === 0 ? "" : padded.slice(-precision)
  const amount = Number(fraction ? `${whole}.${fraction}` : whole)
  if (!Number.isFinite(amount)) {
    throw new Error(`HiveDEX token amount is outside the supported numeric range: "${raw}"`)
  }
  return amount
}

function assertPositiveRawAmount(raw: string): void {
  if (BigInt(raw) <= BigInt(0)) {
    throw new Error("HiveDEX token amount must be greater than zero.")
  }
}

export function buildTokenBurnPayload(
  symbol: string,
  amount: number | string,
  memo?: string,
): TokenPayload & { op: "token.burn" } {
  const rawAmount = toHiveDexRawAmount(amount)
  assertPositiveRawAmount(rawAmount)
  return {
    op: "token.burn",
    symbol,
    amount: rawAmount,
    ...(memo ? { memo } : {}),
  }
}

export function buildTokenStakePayload(
  symbol: string,
  amount: number | string,
): TokenPayload & { op: "token.stake" } {
  const rawAmount = toHiveDexRawAmount(amount)
  assertPositiveRawAmount(rawAmount)
  return { op: "token.stake", symbol, amount: rawAmount }
}

export function buildTokenTransferPayload(
  symbol: string,
  to: string,
  amount: number | string,
  memo?: string,
): TokenPayload & { op: "token.transfer" } {
  const rawAmount = toHiveDexRawAmount(amount)
  assertPositiveRawAmount(rawAmount)
  return {
    op: "token.transfer",
    symbol,
    to,
    amount: rawAmount,
    ...(memo ? { memo } : {}),
  }
}

export function buildHiveDexCustomJson(
  username: string,
  payload: Record<string, unknown>,
): [string, Record<string, unknown>] {
  return [
    "custom_json",
    {
      required_auths: [username],
      required_posting_auths: [],
      id: HIVEDEX_CUSTOM_JSON_ID,
      json: JSON.stringify(payload),
    },
  ]
}

interface HiveDexBalancesResponse {
  ok?: boolean
  account?: string
  balances?: Record<string, unknown>
  staked?: Record<string, unknown>
  pending_unstake?: Record<string, unknown>
}

export interface HiveDexScrapBalances {
  balance: number
  stake: number
  pendingUnstake: number
}

async function fetchHiveDexBalances(username: string): Promise<HiveDexBalancesResponse> {
  const response = await fetch(
    `${HIVEDEX_RPC_URL}/balances/${encodeURIComponent(username)}`,
    { headers: { Accept: "application/json" } },
  )
  if (!response.ok) {
    throw new Error(`HiveDEX balances request failed for ${username} (HTTP ${response.status}).`)
  }

  const data = (await response.json()) as HiveDexBalancesResponse
  if (data.ok !== true || !data.balances || !data.staked || !data.pending_unstake) {
    throw new Error(`Invalid HiveDEX balances response for ${username}.`)
  }
  if (data.account && data.account.toLowerCase() !== username.toLowerCase()) {
    throw new Error(`Unexpected HiveDEX account returned for ${username}.`)
  }
  return data
}

function readRawBalance(
  balances: Record<string, unknown>,
  symbol: string,
  username: string,
  field: string,
): string {
  const value = balances[symbol] ?? "0"
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new Error(`Invalid ${field} ${symbol} balance for ${username}.`)
  }
  return value
}

export async function getHiveDexTokenBalance(
  username: string,
  symbol: string,
): Promise<number> {
  const data = await fetchHiveDexBalances(username)
  return fromHiveDexRawAmount(
    readRawBalance(data.balances!, symbol, username, "liquid"),
  )
}

export async function getHiveDexTokenBalances(
  usernames: string[],
  symbol: string,
): Promise<Record<string, number>> {
  const balances: Record<string, number> = {}
  const batchSize = 25
  for (let i = 0; i < usernames.length; i += batchSize) {
    const batch = usernames.slice(i, i + batchSize)
    const entries = await Promise.all(
      batch.map(async (username) => [
        username,
        await getHiveDexTokenBalance(username, symbol),
      ] as const),
    )
    Object.assign(balances, Object.fromEntries(entries))
  }
  return balances
}

export async function getHiveDexScrapBalances(
  username: string,
): Promise<HiveDexScrapBalances> {
  const data = await fetchHiveDexBalances(username)
  return {
    balance: fromHiveDexRawAmount(
      readRawBalance(data.balances!, "SCRAP", username, "liquid"),
    ),
    stake: fromHiveDexRawAmount(
      readRawBalance(data.staked!, "SCRAP", username, "staked"),
    ),
    pendingUnstake: fromHiveDexRawAmount(
      readRawBalance(data.pending_unstake!, "SCRAP", username, "pending unstake"),
    ),
  }
}
