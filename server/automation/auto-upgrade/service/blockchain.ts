import { Client, PrivateKey } from "@hiveio/dhive"
import { HIVE_NODES, NodeSelector } from "../../../shared/config/node-selector"
import type { UpgradeStat } from "../../../../lib/upgrade-utils"
import {
  buildHiveDexCustomJson,
  buildTokenBurnPayload,
} from "../../../../lib/hivedex"
import { logError, logInfo, logSuccess } from "../../../shared/lib/logger"

function txHash(): string {
  return Math.random().toString(36).slice(2, 22)
}

export class BlockchainService {
  private client: Client
  private nodeSelector: NodeSelector

  constructor() {
    this.nodeSelector = new NodeSelector()
    this.client = new Client(HIVE_NODES, {
      timeout: 10_000,
      failoverThreshold: 0,
      consoleOnFailover: true,
    })
  }

  async initialize(): Promise<void> {
    try {
      await this.nodeSelector.initialize()
      const liveEndpoints = this.nodeSelector.getAllEndpoints()
      const endpoints = [
        ...liveEndpoints,
        ...HIVE_NODES.filter((node) => !liveEndpoints.includes(node)),
      ]
      this.client = new Client(endpoints, {
        timeout: 10_000,
        failoverThreshold: 0,
        consoleOnFailover: true,
      })
      logInfo(`[blockchain] Using node: ${this.nodeSelector.getCurrentEndpoint()}`)
    } catch (err) {
      logError(
        `[blockchain] Beacon init failed — falling back to static nodes. ` +
        `Reason: ${err instanceof Error ? err.message : String(err)}`,
      )
      this.client = new Client(HIVE_NODES, {
        timeout: 10_000,
        failoverThreshold: 0,
        consoleOnFailover: true,
      })
    }
  }

  async upgradeStat(
    username: string,
    activeKey: string,
    stat: UpgradeStat,
    cost: number,
  ): Promise<string> {
    if (!Number.isInteger(cost) || cost <= 0) {
      throw new Error(`Invalid SCRAP upgrade cost for ${username}: ${cost}`)
    }

    const memo = `terracore_${stat}-${txHash()}`
    const operation = buildHiveDexCustomJson(
      username,
      buildTokenBurnPayload("SCRAP", cost, memo),
    )

    const key = PrivateKey.fromString(activeKey)
    const transaction = await this.client.broadcast.sendOperations([operation as any], key)
    logSuccess(
      `Upgrade | ${username} | ${stat} +1 | ${cost} SCRAP | TX: ${transaction.id.slice(0, 10)}...`,
    )
    return transaction.id
  }
}
