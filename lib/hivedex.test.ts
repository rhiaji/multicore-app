import assert from "node:assert/strict"
import test from "node:test"
import {
  buildHiveDexCustomJson,
  buildTokenBurnPayload,
  buildTokenStakePayload,
  buildTokenTransferPayload,
  fromHiveDexRawAmount,
  toHiveDexRawAmount,
} from "./hivedex"

test("converts decimal token amounts to precision-8 raw strings", () => {
  assert.equal(toHiveDexRawAmount(1), "100000000")
  assert.equal(toHiveDexRawAmount("51.84"), "5184000000")
  assert.equal(toHiveDexRawAmount("0.00000001"), "1")
  assert.equal(toHiveDexRawAmount(51_840), "5184000000000")
  assert.equal(fromHiveDexRawAmount("100000000"), 1)
})

test("rejects amounts that cannot be represented at token precision", () => {
  assert.throws(() => toHiveDexRawAmount("0.000000001"), /more than 8 decimal places/)
  assert.throws(() => toHiveDexRawAmount(-1), /Invalid token amount/)
})

test("builds HiveDEX burn, stake, transfer, and custom-json payloads", () => {
  assert.deepEqual(buildTokenBurnPayload("SCRAP", 51_840), {
    op: "token.burn",
    symbol: "SCRAP",
    amount: "5184000000000",
  })
  const burn = buildTokenBurnPayload("SCRAP", 480, "terracore_quest_start-combat-1-test")
  assert.deepEqual(burn, {
    op: "token.burn",
    symbol: "SCRAP",
    amount: "48000000000",
    memo: "terracore_quest_start-combat-1-test",
  })
  assert.deepEqual(buildTokenStakePayload("SCRAP", 1), {
    op: "token.stake",
    symbol: "SCRAP",
    amount: "100000000",
  })
  assert.equal(buildTokenBurnPayload("SCRAP", 250).amount, "25000000000")
  assert.equal(buildTokenBurnPayload("SCRAP", 6_724).amount, "672400000000")
  assert.deepEqual(buildTokenTransferPayload("FLUX", "alice", "2.5"), {
    op: "token.transfer",
    symbol: "FLUX",
    to: "alice",
    amount: "250000000",
  })

  const [type, operation] = buildHiveDexCustomJson("alice", burn)
  assert.equal(type, "custom_json")
  assert.equal(operation.id, "hivedex")
  assert.deepEqual(JSON.parse(operation.json as string), burn)
})
