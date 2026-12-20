import assert from "node:assert/strict"
import test from "node:test"
import { Client, PrivateKey, type Operation } from "@hiveio/dhive"
import {
  AutomationTransferReceipts,
  broadcastSidechainTransfer,
  configuredTransferProtocol,
  getSidechainTokenBalance,
} from "./token-transfer"

test("automation protocol override uses the matching balance ledger and transfer operation", async (t) => {
  t.mock.method(globalThis, "fetch", async (url: string) => {
    if (url === "https://api.hive-engine.com/rpc/contracts") {
      return Response.json({ result: [{ balance: "12.00000000" }] })
    }
    assert.equal(url, "https://rpc.hive-swap.com/v1/balances/alice")
    return Response.json({ ok: true, account: "alice", balances: { SCRAP: "3400000000" }, staked: {}, pending_unstake: {} })
  })
  const client = new Client("https://api.hive.blog")
  const operations: Operation[] = []
  t.mock.method(client.broadcast, "sendOperations", async ([operation]: Operation[]) => {
    operations.push(operation)
    return { id: "fake-tx" }
  })
  const key = PrivateKey.fromSeed("automation test fixture").toString()
  const original = process.env.TOKEN_TRANSFER_PROTOCOL
  t.after(() => {
    if (original === undefined) delete process.env.TOKEN_TRANSFER_PROTOCOL
    else process.env.TOKEN_TRANSFER_PROTOCOL = original
  })

  process.env.TOKEN_TRANSFER_PROTOCOL = "engine"
  assert.equal(configuredTransferProtocol("SCRAP", "hivedex"), "engine")
  assert.equal(configuredTransferProtocol("HIVE"), "native")
  assert.equal(await getSidechainTokenBalance("engine", "alice", "SCRAP"), 12)
  await broadcastSidechainTransfer(client, "engine", "alice", key, "bob", 12, "SCRAP", "")
  process.env.TOKEN_TRANSFER_PROTOCOL = "hivedex"
  assert.equal(configuredTransferProtocol("SCRAP", "engine"), "hivedex")
  assert.equal(await getSidechainTokenBalance("hivedex", "alice", "SCRAP"), 34)
  await broadcastSidechainTransfer(client, "hivedex", "alice", key, "bob", 34, "SCRAP", "")
  const [engine, hiveDex] = operations
  assert.equal(engine[0], "custom_json")
  assert.equal(engine[1].id, "ssc-mainnet-hive")
  assert.deepEqual(JSON.parse(engine[1].json), {
    contractName: "tokens", contractAction: "transfer",
    contractPayload: { symbol: "SCRAP", to: "bob", quantity: "12.00000000", memo: "" },
  })
  assert.equal(hiveDex[0], "custom_json")
  assert.equal(hiveDex[1].id, "hivedex")
  assert.deepEqual(JSON.parse(hiveDex[1].json), {
    op: "token.transfer", symbol: "SCRAP", to: "bob", amount: "3400000000",
  })
})

test("automation keeps the submitted transaction pending until a later receipt check", async (t) => {
  const receipts = new AutomationTransferReceipts()
  const originalNow = Date.now
  let offset = 0
  let confirmed = false
  t.mock.method(Date, "now", () => originalNow() + offset)
  t.mock.method(globalThis, "fetch", async (url: string) => {
    assert.ok(url.endsWith("/tx/pending-tx"))
    offset += 46_000
    return confirmed
      ? Response.json({
          ok: true, tx_id: "pending-tx",
          results: [{ op_index: 0, op_kind: "token.transfer", ok: true, block_num: 112689042 }],
        })
      : new Response(null, { status: 404 })
  })
  assert.equal(await receipts.wait("alice", "bob", "pending-tx"), "pending")
  assert.equal(await receipts.check("alice", "carol"), "pending")
  assert.equal(await receipts.check("alice", "bob"), "pending")
  confirmed = true
  assert.equal(await receipts.check("alice", "bob"), "confirmed")
  assert.equal(await receipts.check("alice", "bob"), undefined)
})
