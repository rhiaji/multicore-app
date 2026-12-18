import type { UpgradeStat } from '../../../../lib/upgrade-utils'

export interface UpgradeSettings {
	/** Keep false until the stat and target level have been configured. */
	enabled: boolean
	/** The single stat to upgrade for every configured account. */
	upgradeType: UpgradeStat
	/** Target level, not raw damage/defense stat value. */
	targetLevel: number
	/** Minimum liquid SCRAP balance required before attempting an upgrade. */
	minScrapBalance: number
	delays: {
		/** ms between account processing in one cycle. */
		betweenAccounts: number
		/** ms between upgrade cycles (overridden by POLL_INTERVAL env var). */
		betweenLoops: number
	}
}

const settings: UpgradeSettings = {
	enabled: true,
	upgradeType: 'engineering',
	targetLevel: 72,
	minScrapBalance: 100,

	delays: {
		betweenAccounts: 2_000,
		betweenLoops: 60_000,
	},
}

export default settings
