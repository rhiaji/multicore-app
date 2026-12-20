"use client"

import { useState, useEffect, useMemo } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import {
  RefreshCw,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ArrowDownUp,
  TrendingDown,
  Tag,
  ShoppingCart,
} from "lucide-react"
import { AppNav } from "@/components/app-nav"
import { cn } from "@/lib/utils"
import { HiveLoginButton } from "@/components/market/hive-login-button"
import { BuyRelicModal, type BuyRelicTarget } from "@/components/market/buy-relic-modal"
import { MassBuyRelicsModal } from "@/components/market/mass-buy-relics-modal"
import type { HiveUser } from "@/lib/hive-auth"
import { loadHiveUser, saveHiveUser, clearHiveUser } from "@/lib/hive-auth"
import { RelicsMarketLogs } from "@/components/market/relics-market-logs"

// ── Types ──────────────────────────────────────────────────────────────────────

type RelicType =
  | "common_relics"
  | "uncommon_relics"
  | "rare_relics"
  | "epic_relics"
  | "legendary_relics"

interface RelicListing {
  username: string
  version?: number
  type: RelicType
  amount: number
  market: {
    listed: boolean
    amount: number
    price: string
    seller: string
    created: number
    expires?: number
    sold?: number
  }
}

type SortField = "price" | "quantity" | "seller" | "listed"
type SortDir = "asc" | "desc"
type FilterTab = "all" | RelicType

// ── Constants ─────────────────────────────────────────────────────────────────

const RARITY_ORDER: RelicType[] = [
  "common_relics",
  "uncommon_relics",
  "rare_relics",
  "epic_relics",
  "legendary_relics",
]

const RARITY_LABELS: Record<RelicType, string> = {
  common_relics: "Common",
  uncommon_relics: "Uncommon",
  rare_relics: "Rare",
  epic_relics: "Epic",
  legendary_relics: "Legendary",
}

const RARITY_COLORS: Record<RelicType, string> = {
  common_relics:    "bg-zinc-600/30 text-zinc-300 border-zinc-500/40",
  uncommon_relics:  "bg-green-900/30 text-green-400 border-green-500/40",
  rare_relics:      "bg-blue-900/30 text-blue-400 border-blue-500/40",
  epic_relics:      "bg-purple-900/30 text-purple-400 border-purple-500/40",
  legendary_relics: "bg-amber-900/30 text-amber-400 border-amber-500/40",
}

const RELIC_ICONS: Record<RelicType, string> = {
  common_relics:    "https://www.terracoregame.com/images/relics/common.png",
  uncommon_relics:  "https://www.terracoregame.com/images/relics/uncommon.png",
  rare_relics:      "https://www.terracoregame.com/images/relics/rare.png",
  epic_relics:      "https://www.terracoregame.com/images/relics/epic.png",
  legendary_relics: "https://www.terracoregame.com/images/relics/legendary.png",
}

const FILTER_TABS: { label: string; value: FilterTab }[] = [
  { label: "All", value: "all" },
  { label: "Common", value: "common_relics" },
  { label: "Uncommon", value: "uncommon_relics" },
  { label: "Rare", value: "rare_relics" },
  { label: "Epic", value: "epic_relics" },
  { label: "Legendary", value: "legendary_relics" },
]

// ── Helpers ───────────────────────────────────────────────────────────────────

function parseHive(price: string): number {
  return parseFloat(price.split(" ")[0]) || 0
}

function fmtQty(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(2)}k`
  if (n >= 1) return n.toFixed(3)
  return n.toFixed(6)
}

function fmtHive(n: number): string {
  return n.toFixed(3)
}

function relativeTime(ms: number): string {
  const diff = Date.now() - ms
  const d = Math.floor(diff / 86400000)
  const h = Math.floor((diff % 86400000) / 3600000)
  if (d > 0) return `${d}d ago`
  if (h > 0) return `${h}h ago`
  return "< 1h ago"
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function SortIcon({
  field,
  active,
  dir,
}: {
  field: string
  active: string
  dir: SortDir
}) {
  if (active !== field) return <ArrowUpDown className="size-3 ml-1 opacity-40" />
  return dir === "asc"
    ? <ArrowUp className="size-3 ml-1 text-primary" />
    : <ArrowDown className="size-3 ml-1 text-primary" />
}

function RelicIcon({ type }: { type: RelicType }) {
  const [errored, setErrored] = useState(false)
  const label = RARITY_LABELS[type]
  if (errored) {
    return (
      <div className="size-10 rounded-lg bg-muted flex items-center justify-center text-muted-foreground text-[10px] font-bold">
        {label[0]}
      </div>
    )
  }
  return (
    <img
      src={RELIC_ICONS[type]}
      alt={label}
      width={40}
      height={40}
      className="size-10 rounded-lg object-cover"
      onError={() => setErrored(true)}
      crossOrigin="anonymous"
    />
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType
  label: string
  value: string
}) {
  return (
    <div className="mc-panel flex items-center gap-2 p-3 sm:gap-4 sm:p-5 min-w-0">
      <div className="size-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
        <Icon className="size-4 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-1 text-sm sm:text-lg font-semibold text-foreground font-mono">{value}</p>
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export function RelicsMarket() {
  const [listings, setListings] = useState<RelicListing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<FilterTab>("all")
  const [sortField, setSortField] = useState<SortField>("price")
  const [sortDir, setSortDir] = useState<SortDir>("asc")
  const [lastFetched, setLastFetched] = useState<Date | null>(null)
  const [hiveUser, setHiveUser] = useState<HiveUser | null>(null)
  const [buyTarget, setBuyTarget] = useState<BuyRelicTarget | null>(null)
  const [loginOpen, setLoginOpen] = useState(false)
  const [showLogs, setShowLogs] = useState(false)
  const [massBuyOpen, setMassBuyOpen] = useState(false)

  // Rehydrate from localStorage on first render (client-side only)
  useEffect(() => {
    const saved = loadHiveUser()
    if (saved) setHiveUser(saved)
  }, [])

  function handleLogin(user: HiveUser) {
    saveHiveUser(user)
    setHiveUser(user)
  }

  function handleLogout() {
    clearHiveUser()
    setHiveUser(null)
  }

  async function fetchListings() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("https://api.terracoregame.com/marketplace/listings/relics", {
        cache: "no-store",
      })
      if (!res.ok) throw new Error(`API error ${res.status}`)
      const data: RelicListing[] = await res.json()
      setListings(data)
      setLastFetched(new Date())
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchListings()
  }, [])

  // ── Derived data ────────────────────────────────────────────────────────────

  const filtered = useMemo(() => {
    return listings.filter(
      (l) => filter === "all" || l.type === filter
    )
  }, [listings, filter])

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let av = 0, bv = 0
      if (sortField === "price") {
        av = parseHive(a.market.price)
        bv = parseHive(b.market.price)
      } else if (sortField === "quantity") {
        av = a.market.amount
        bv = b.market.amount
      } else if (sortField === "seller") {
        return sortDir === "asc"
          ? a.market.seller.localeCompare(b.market.seller)
          : b.market.seller.localeCompare(a.market.seller)
      } else if (sortField === "listed") {
        av = a.market.created
        bv = b.market.created
      }
      return sortDir === "asc" ? av - bv : bv - av
    })
  }, [filtered, sortField, sortDir])

  // Per-rarity cheapest unit price
  const cheapestByRarity = useMemo(() => {
    const map: Partial<Record<RelicType, number>> = {}
    for (const l of listings) {
      const p = parseHive(l.market.price)
      if (map[l.type] === undefined || p < map[l.type]!) {
        map[l.type] = p
      }
    }
    return map
  }, [listings])

  // Summary stats
  const stats = useMemo(() => {
    const total = listings.length
    const cheapest = listings.length
      ? Math.min(...listings.map((l) => parseHive(l.market.price)))
      : 0
    const byType = RARITY_ORDER.reduce<Record<string, number>>((acc, t) => {
      acc[t] = listings.filter((l) => l.type === t).length
      return acc
    }, {})
    return { total, cheapest, byType }
  }, [listings])

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortField(field)
      setSortDir("asc")
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="mc-workspace">
      <AppNav login={
        <HiveLoginButton
          user={hiveUser}
          onLogin={handleLogin}
          onLogout={handleLogout}
          forceOpen={loginOpen}
          onForceOpenHandled={() => setLoginOpen(false)}
        />
      } />
      <main className="mc-main space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="mc-title">Relics Market</h1>
            <p className="mt-2 text-sm text-muted-foreground">Compare Terracore relic listings and prices in HIVE.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button className="mc-button" onClick={fetchListings} disabled={loading || showLogs}>
              <RefreshCw className={cn("size-4", loading && "animate-spin")} /> Refresh
            </button>
            <button className={cn("mc-button", showLogs && "border-primary text-primary")}
              onClick={() => setShowLogs((value) => !value)} aria-pressed={showLogs}>
              <ArrowDownUp className="size-4" /> Market logs
            </button>
            <button className="mc-button mc-button-primary" onClick={() => setMassBuyOpen(true)} disabled={listings.length === 0}>
              <ShoppingCart className="size-4" /> Mass buy
            </button>
          </div>
        </div>

        {!showLogs && (
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <StatCard icon={Tag} label="Active listings" value={loading && !lastFetched ? "—" : String(stats.total)} />
            <StatCard icon={TrendingDown} label="Lowest unit price"
              value={stats.total ? fmtHive(stats.cheapest) + " HIVE" : "—"} />
          </div>
        )}

        {/* Logs view */}
        {showLogs && <RelicsMarketLogs />}

        {/* Filter tabs + table card */}
        <div className={cn("mc-panel min-w-0 overflow-hidden", showLogs && "hidden")}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
            <h2 className="text-base font-semibold">Listings</h2>
            {lastFetched && <p className="text-xs text-muted-foreground">Updated {lastFetched.toLocaleTimeString()}</p>}
          </div>
          {!hiveUser && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-primary/5 px-4 py-2.5">
              <p className="text-sm text-muted-foreground">Connect a Hive account to buy relics.</p>
              <button className="text-sm font-semibold text-primary hover:underline" onClick={() => setLoginOpen(true)}>Connect Hive</button>
            </div>
          )}
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-1 border-b border-border px-3 py-2">
            {FILTER_TABS.map((tab) => {
              const count =
                tab.value === "all"
                  ? listings.length
                  : listings.filter((l) => l.type === tab.value).length
              const isActive = filter === tab.value
              return (
                <button
                  key={tab.value}
                  aria-pressed={isActive}
                  onClick={() => setFilter(tab.value)}
                  disabled={tab.value !== "all" && count === 0}
                  className={cn(
                    "relative flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors disabled:opacity-40",
                    isActive
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  {tab.label}
                  {count > 0 && (
                    <span
                      className={cn(
                        "text-[9px] font-bold px-1 py-0.5 rounded font-mono",
                        isActive ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                      )}
                    >
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Table */}
          {error ? (
            <div className="py-16 text-center text-sm text-destructive">
              Failed to load listings: {error}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead scope="col" className="px-3 sm:px-4">Relic</TableHead>
                  <TableHead scope="col" className="hidden md:table-cell"
                    aria-sort={sortField === "seller" ? (sortDir === "asc" ? "ascending" : "descending") : undefined}>
                    <button className="inline-flex min-h-10 items-center px-1 hover:text-primary" onClick={() => toggleSort("seller")}>
                      Seller <SortIcon field="seller" active={sortField} dir={sortDir} />
                    </button>
                  </TableHead>
                  <TableHead scope="col" className="hidden sm:table-cell text-right"
                    aria-sort={sortField === "quantity" ? (sortDir === "asc" ? "ascending" : "descending") : undefined}>
                    <button className="inline-flex min-h-10 items-center px-1 hover:text-primary" onClick={() => toggleSort("quantity")}>
                      Quantity <SortIcon field="quantity" active={sortField} dir={sortDir} />
                    </button>
                  </TableHead>
                  <TableHead scope="col" className="text-right"
                    aria-sort={sortField === "price" ? (sortDir === "asc" ? "ascending" : "descending") : undefined}>
                    <button className="inline-flex min-h-10 items-center px-1 hover:text-primary" onClick={() => toggleSort("price")}>
                      Unit price <SortIcon field="price" active={sortField} dir={sortDir} />
                    </button>
                  </TableHead>
                  <TableHead scope="col" className="hidden lg:table-cell"
                    aria-sort={sortField === "listed" ? (sortDir === "asc" ? "ascending" : "descending") : undefined}>
                    <button className="inline-flex min-h-10 items-center px-1 hover:text-primary" onClick={() => toggleSort("listed")}>
                      Listed <SortIcon field="listed" active={sortField} dir={sortDir} />
                    </button>
                  </TableHead>
                  <TableHead scope="col" className="w-16 sm:w-24"><span className="sr-only">Purchase</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <TableRow key={i} className="border-border">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Skeleton className="size-10 rounded-lg" />
                          <div className="flex flex-col gap-1">
                            <Skeleton className="h-3.5 w-16" />
                            <Skeleton className="h-2.5 w-16" />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell"><Skeleton className="h-3.5 w-20" /></TableCell>
                      <TableCell className="hidden sm:table-cell"><Skeleton className="h-3.5 w-12" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-14 ml-auto" /></TableCell>
                      <TableCell className="hidden lg:table-cell"><Skeleton className="h-3.5 w-14" /></TableCell>
                      <TableCell><Skeleton className="h-7 w-16" /></TableCell>
                    </TableRow>
                  ))
                ) : sorted.length === 0 ? (
                  <TableRow className="border-border">
                    <TableCell colSpan={6} className="text-center py-16 text-muted-foreground text-sm">
                      No listings found for this rarity.
                    </TableCell>
                  </TableRow>
                ) : (
                  sorted.map((listing, idx) => {
                    const hivePrice = parseHive(listing.market.price)
                    const isCheapest = cheapestByRarity[listing.type] === hivePrice
                    return (
                      <TableRow
                        key={`${listing.username}-${listing.type}-${idx}`}
                        className="border-border hover:bg-muted/30 transition-colors"
                      >
                        <TableCell className="whitespace-normal px-3 sm:px-4">
                          <div className="flex items-center gap-2">
                            <div className="hidden sm:block"><RelicIcon type={listing.type} /></div>
                            <div className="min-w-0">
                              <span className={cn("inline-block rounded-md border px-2 py-1 text-xs font-semibold", RARITY_COLORS[listing.type])}>
                                {RARITY_LABELS[listing.type]}
                              </span>
                              <p className="mt-1 text-xs text-muted-foreground sm:hidden">{fmtQty(listing.market.amount)} available</p>
                              <details className="mt-1 hidden text-xs text-muted-foreground sm:block">
                                <summary className="cursor-pointer hover:text-foreground">Crafting details</summary>
                                <p className="mt-1">Combine 100 relics to craft a {RARITY_LABELS[listing.type].toLowerCase()} crate.</p>
                              </details>
                            </div>
                          </div>
                        </TableCell>

                        {/* Seller — hidden on mobile */}
                        <TableCell className="hidden md:table-cell">
                          <a
                            href={`https://terracoregame.com/player/${listing.market.seller}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[12px] text-foreground font-mono hover:text-primary transition-colors"
                          >
                            {listing.market.seller}
                          </a>
                        </TableCell>

                        <TableCell className="hidden sm:table-cell text-right">
                          <span className="text-[12px] font-mono text-foreground">
                            {fmtQty(listing.market.amount)}
                          </span>
                        </TableCell>

                        {/* Unit Price */}
                        <TableCell className="text-right">
                          <div className="flex flex-col items-end gap-0.5">
                            <div className="flex items-center gap-1.5">
                              {isCheapest && (
                                <span className="hidden md:inline text-[10px] font-semibold text-primary rounded bg-primary/10 px-1.5 py-0.5">
                                  Lowest
                                </span>
                              )}
                              <span className="text-sm sm:text-base font-semibold text-foreground font-mono">
                                {fmtHive(hivePrice)}
                              </span>
                              <span className="text-[11px] text-muted-foreground">HIVE</span>
                            </div>
                          </div>
                        </TableCell>

                        {/* Listed */}
                        <TableCell className="hidden lg:table-cell">
                          <span className="text-[11px] text-muted-foreground font-mono">
                            {relativeTime(listing.market.created)}
                          </span>
                        </TableCell>

                        {/* Buy */}
                        <TableCell>
                          <button
                            onClick={() => setBuyTarget({
                              seller:     listing.market.seller,
                              type:       listing.type,
                              amount:     listing.market.amount,
                              price:      listing.market.price,
                              itemNumber: 0,
                            })}
                            className={cn(
                              "inline-flex min-h-9 items-center gap-1 px-2 sm:px-3 rounded-lg text-xs font-semibold transition-colors border",
                              hiveUser
                                ? "bg-primary/10 border-primary/40 text-primary hover:bg-primary/20 hover:border-primary/60"
                                : "bg-muted/30 border-border text-muted-foreground hover:text-primary hover:border-primary/40"
                            )}
                          >
                            <ShoppingCart className="hidden size-3 sm:block" />
                            Buy
                          </button>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </main>

      {/* Buy modal */}
      <BuyRelicModal
        open={buyTarget !== null}
        onClose={() => setBuyTarget(null)}
        target={buyTarget}
        user={hiveUser}
        onRequestLogin={() => setLoginOpen(true)}
      />

      {/* Mass Buy modal */}
      <MassBuyRelicsModal
        open={massBuyOpen}
        onClose={() => setMassBuyOpen(false)}
        listings={listings}
        user={hiveUser}
        onRequestLogin={() => { setMassBuyOpen(false); setLoginOpen(true) }}
      />
    </div>
  )
}
