export type UpgradeStat = "damage" | "defense" | "engineering"

export function statLevel(
  stat: UpgradeStat,
  player: { damage: number; defense: number; engineering: number },
): number {
  if (stat === "damage") return Math.floor(player.damage / 10)
  if (stat === "defense") return Math.floor(player.defense / 10)
  return player.engineering
}

export function upgradeCost(currentLevel: number): number {
  return currentLevel * currentLevel
}
