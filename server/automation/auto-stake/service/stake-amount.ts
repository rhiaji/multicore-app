const SCRAP_SCALE = 1_000

export function toMilliScrap(amount: number, label = "SCRAP amount"): number {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error(`${label} must be a finite, non-negative number.`)
  }

  const milliAmount = amount * SCRAP_SCALE
  const roundedAmount = Math.round(milliAmount)
  if (!Number.isSafeInteger(roundedAmount)) {
    throw new Error(`${label} is outside the supported SCRAP range.`)
  }
  if (Math.abs(milliAmount - roundedAmount) > 1e-7) {
    throw new Error(`${label} must not have more than three decimal places.`)
  }
  return roundedAmount
}

export function floorToMilliScrap(amount: number, label = "SCRAP balance"): number {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error(`${label} must be a finite, non-negative number.`)
  }

  const milliAmount = amount * SCRAP_SCALE
  const flooredAmount = Math.floor(milliAmount + 1e-7)
  if (!Number.isSafeInteger(flooredAmount)) {
    throw new Error(`${label} is outside the supported SCRAP range.`)
  }
  return flooredAmount
}

export function requiredStakeMilli(targetStakedMilli: number, currentStakeMilli: number): number {
  if (
    !Number.isSafeInteger(targetStakedMilli) ||
    targetStakedMilli < 0 ||
    !Number.isSafeInteger(currentStakeMilli) ||
    currentStakeMilli < 0
  ) {
    throw new Error("Stake balances must be non-negative integer milli-SCRAP values.")
  }
  return Math.max(0, targetStakedMilli - currentStakeMilli)
}
