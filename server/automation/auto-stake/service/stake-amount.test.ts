import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { floorToMilliScrap, requiredStakeMilli, toMilliScrap } from "./stake-amount"

describe("auto-stake amount calculation", () => {
  it("calculates only the gap to the configured target", () => {
    assert.equal(requiredStakeMilli(toMilliScrap(1_000), toMilliScrap(275.125)), 724_875)
  })

  it("does not stake when the account is already at or above target", () => {
    assert.equal(requiredStakeMilli(toMilliScrap(1_000), toMilliScrap(1_000)), 0)
    assert.equal(requiredStakeMilli(toMilliScrap(1_000), toMilliScrap(1_200)), 0)
  })

  it("rejects amounts that cannot be represented to three decimal places", () => {
    assert.throws(() => toMilliScrap(1.0001), /three decimal places/)
  })

  it("floors higher-precision chain balances without overestimating available SCRAP", () => {
    assert.equal(floorToMilliScrap(12.345678), 12_345)
    assert.equal(floorToMilliScrap(0.999999), 999)
  })
})
