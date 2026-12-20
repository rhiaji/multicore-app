// Auto Token Transfer — Settings
// Controls per-cycle transfer behaviour.
import type { TokenTransferProtocol } from '../../../../lib/shared/events/types'

export interface TokenTransferSettings {
	/**
	 * When true, the main account sends tokens to every sub-account.
	 * When false, sub-accounts send tokens to the main account.
	 *
	 * Can be overridden via SEND_FROM_MAIN_TO_ALTS=true|false env var.
	 */
	sendFromMainToAlts: boolean

	/**
	 * Token symbol to transfer. HIVE / HBD are native; SCRAP / FLUX use HiveDEX;
	 * other custom tokens continue to use Hive Engine.
	 *
	 * Can be overridden at runtime via the TOKEN_SYMBOL env var.
	 */
	tokenSymbol: string

	/** Optional override for the token-based default. TOKEN_TRANSFER_PROTOCOL takes precedence. */
	protocol?: TokenTransferProtocol

	/**
	 * When true, send the full available balance (minus allowance), split evenly
	 * among sub-accounts when sendFromMainToAlts is true.
	 * When false, send exactly customAmount per account.
	 *
	 * Can be overridden via SEND_MAX_BALANCE=true|false env var.
	 */
	sendMaxBalance: boolean

	/**
	 * Fixed amount to send per account when sendMaxBalance is false.
	 * Accounts whose balance is below this amount are skipped.
	 *
	 * Can be overridden via CUSTOM_AMOUNT env var.
	 */
	customAmount: number

	/**
	 * Amount to leave in the sending account when sendMaxBalance is true.
	 * Set to 0 to use the full available balance.
	 */
	allowance: number

	/**
	 * Memo attached to every transfer.
	 * Supports the placeholder {username} which is replaced with the
	 * sending account's username at runtime.
	 */
	memo: string

	delays: {
		/** ms to wait between individual transfer broadcasts. */
		betweenTransfers: number
		/** ms between accounts in one loop pass. */
		betweenAccounts: number
		/** ms between full loop cycles (overridden by POLL_INTERVAL env var). */
		betweenLoops: number
		/** ms before a retry attempt, multiplied by attempt number. */
		retryDelay: number
	}

	retry: {
		/** Max broadcast retry attempts per account before giving up. */
		maxAttempts: number
	}

	/**
	 * When true the bot runs once and exits (useful for cron-driven deploys).
	 * When false it loops continuously.
	 *
	 * Can be overridden via RUN_ONCE=true env var.
	 */
	runOnce: boolean
}

const settings: TokenTransferSettings = {
	sendFromMainToAlts: false,
	tokenSymbol: 'SCRAP',
	// protocol: "engine",
	sendMaxBalance: true,
	customAmount: 0,
	allowance: 0,
	memo: 'Multicore bot token transfer',

	delays: {
		betweenTransfers: 1_500,
		betweenAccounts: 2_000,
		betweenLoops: 60_000,
		retryDelay: 1_500,
	},

	retry: {
		maxAttempts: 3,
	},

	runOnce: true,
}

export default settings
