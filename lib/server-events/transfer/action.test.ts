import assert from "node:assert/strict"
import test from "node:test"
import { Client, PrivateKey, type Operation } from "@hiveio/dhive"
import { runTransfer, type RunTransferParams } from "./action"

const hive = new Client("https://api.hive.blog")
const params: RunTransferParams = {
  accounts: [{
    username: "alice",
    active_key: PrivateKey.fromSeed("bulk transfer test fixture").toString(),
    posting_key: "",
  }],
  recipient: "bob",
  memo: "",
  symbol: "SCRAP",
  amount: 1,
}

test("the transfer protocol selects the balance RPC and the Hive operation together", async (t) => {
  const operations: Operation[] = []
  const requests: string[] = []
  t.mock.method(Object.getPrototypeOf(hive.database), "getAccounts", async () => [{ name: "bob" }])
  t.mock.method(Object.getPrototypeOf(hive.broadcast), "sendOperations", async ([op]: Operation[]) => {
    operations.push(op)
    return { id: "test-tx" }
  })
  let receiptOutcome: "accepted" | "rejected" | "missing" = "accepted"
  const originalNow = Date.now
  let offset = 0
  t.mock.method(Date, "now", () => originalNow() + offset)
  t.mock.method(globalThis, "fetch", async (input: string) => {
    requests.push(input)
    if (input.endsWith("/rpc/contracts")) {
      return Response.json({ result: [{ account: "alice", balance: "1.00000000" }] })
    }
    if (input.endsWith("/balances/alice")) {
      return Response.json({ ok: true, balances: { SCRAP: "100000000" }, staked: {}, pending_unstake: {} })
    }
    assert.ok(input.endsWith("/tx/test-tx"), input)
    if (receiptOutcome === "missing") {
      offset += 45_001
      return new Response(null, { status: 404 })
    }
    return Response.json({
      ok: true, tx_id: "test-tx",
      results: [{
        op_index: 0, op_kind: "token.transfer", block_num: 112689042,
        ok: receiptOutcome === "accepted", error: "insufficient balance",
      }],
    })
  })

  async function run(protocol?: RunTransferParams["protocol"]) {
    requests.length = 0
    operations.length = 0
    const events = []
    for await (const event of runTransfer({ ...params, protocol })) events.push(event)
    return {
      transfers: events.filter((event) => event.type === "transfer"),
      summary: events.find((event) => event.type === "done")?.summary,
    }
  }

  const engine = await run("engine")
  assert.deepEqual(requests, ["https://api.hive-engine.com/rpc/contracts"])
  assert.deepEqual(operations[0], ["custom_json", {
    required_auths: ["alice"], required_posting_auths: [], id: "ssc-mainnet-hive",
    json: JSON.stringify({
      contractName: "tokens", contractAction: "transfer",
      contractPayload: { symbol: "SCRAP", to: "bob", quantity: "1", memo: "" },
    }),
  }])
  assert.deepEqual(engine.transfers.map((event) => event.status), ["ok"])

  const dex = await run()
  assert.deepEqual(requests, [
    "https://rpc.hive-swap.com/v1/balances/alice",
    "https://rpc.hive-swap.com/v1/tx/test-tx",
  ])
  assert.deepEqual(operations[0], ["custom_json", {
    required_auths: ["alice"], required_posting_auths: [], id: "hivedex",
    json: JSON.stringify({ op: "token.transfer", symbol: "SCRAP", to: "bob", amount: "100000000" }),
  }])
  assert.deepEqual(dex.transfers.map((event) => event.status), ["pending", "ok"])
  assert.equal(dex.summary?.totalMoved, 1)

  receiptOutcome = "rejected"
  const rejected = await run("hivedex")
  assert.deepEqual(rejected.transfers.map((event) => event.status), ["pending", "error"])
  assert.equal(rejected.transfers[1].txId, "test-tx")
  assert.equal(rejected.transfers[1].message, "insufficient balance")
  assert.equal(rejected.summary?.totalMoved, 0)

  receiptOutcome = "missing"
  const pending = await run("hivedex")
  assert.deepEqual(pending.transfers.map((event) => event.status), ["pending"])
  assert.equal(pending.summary?.pendingCount, 1)
  assert.equal(pending.summary?.totalMoved, 0)
  assert.equal(operations.length, 1)
})
