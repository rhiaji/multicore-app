import { PrivateKey } from "@hiveio/dhive"
import { buildHiveClient } from "../../../shared/config/node-selector"
import { logSuccess } from "../../../shared/lib/logger"
import {
  buildHiveDexCustomJson,
  buildTokenStakePayload,
} from "../../../../lib/hivedex"

export class BlockchainService {
  private client: Awaited<ReturnType<typeof buildHiveClient>> | null = null

  async initialize(): Promise<void> {
    this.client = await buildHiveClient()
  }

  async stakeScrap(username: string, activeKey: string, amountMilli: number): Promise<string> {
    if (!this.client) {
      throw new Error("Blockchain client is not initialized.")
    }
    if (!Number.isSafeInteger(amountMilli) || amountMilli <= 0) {
      throw new Error(`Invalid SCRAP stake amount for ${username}.`)
    }

    const quantity = (amountMilli / 1_000).toFixed(3)
    const operation = buildHiveDexCustomJson(
      username,
      buildTokenStakePayload("SCRAP", amountMilli / 1_000),
    )

    const key = PrivateKey.fromString(activeKey)
    const transaction = await this.client.broadcast.sendOperations([operation as any], key)
    logSuccess(
      `Stake broadcast | ${username} | ${quantity} SCRAP | TX: ${transaction.id.slice(0, 10)}...`,
    )
    return transaction.id
  }
}
