export interface AutoStakeSettings {
	/** Keep false until the target staked balance has been configured. */
	enabled: boolean
	/** Target staked SCRAP balance for every configured account. */
	targetStakedScrap: number
	delays: {
		/** Milliseconds between account processing in one run. */
		betweenAccounts: number
	}
}

const settings: AutoStakeSettings = {
	enabled: true,
	targetStakedScrap: 1_000,

	delays: {
		betweenAccounts: 2_000,
	},
}

export default settings
