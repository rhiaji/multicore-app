import { HIVEDEX_MIGRATED_TOKENS } from "./hivedex"
import type { TokenTransferProtocol } from "./shared/events/types"

export function resolveTransferProtocol(symbol: string, protocol?: TokenTransferProtocol) {
  if (symbol === "HIVE" || symbol === "HBD") return "native"
  return protocol ?? (HIVEDEX_MIGRATED_TOKENS.has(symbol) ? "hivedex" : "engine")
}
