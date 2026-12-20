"use client"

import Link from "next/link"
import { useState } from "react"
import { SendHorizonal, Swords, ChevronRight, Lock, ArrowLeftRight, ShoppingCart, PackagePlus } from "lucide-react"
import { AppNav } from "@/components/app-nav"
import { ConfigureAccountsModal } from "@/components/configure-accounts-modal"

const scripts = [
  { href: "/scripts/token-transfer", icon: SendHorizonal, title: "Token Transfer", description: "Send HIVE, HBD, SCRAP, FLUX, or another token from several accounts to one recipient." },
  { href: "/scripts/auto-claim-battle", icon: PackagePlus, title: "Auto Claim & Battle", description: "Claim SCRAP and run battles across your configured accounts." },
  { href: "/scripts/auto-quest", icon: Swords, title: "Auto Quest", description: "Collect completed quests and optionally start new ones across your accounts." },
  { href: "/scripts/relic-market-sell", icon: ArrowLeftRight, title: "Relic Market Sell", description: "List relics from multiple seller accounts with automatic pricing." },
  { href: "/scripts/relic-market-buy", icon: ShoppingCart, title: "Relic Market Buy", description: "Buy relics from configured seller accounts using rarity and price limits." },
]

export default function ScriptsDashboard() {
  const [configureOpen, setConfigureOpen] = useState(false)

  return (
    <div className="mc-workspace">
      <AppNav />
      <main className="mc-main space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="mc-title">Automation Scripts</h1>
            <p className="mt-2 text-sm text-muted-foreground">Run Terracore tasks across your accounts and follow the results live.</p>
          </div>
          <button className="mc-button mc-button-primary" onClick={() => setConfigureOpen(true)}>
            <Lock className="size-4" /> Encrypt account config
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {scripts.map(({ href, icon: Icon, title, description }) => (
            <Link key={href} href={href} className="mc-panel group flex min-h-40 flex-col gap-3 p-5 transition-colors hover:border-primary/65 hover:bg-accent">
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="size-5" /></span>
                <ChevronRight className="size-5 text-muted-foreground group-hover:text-primary" />
              </div>
              <div>
                <h2 className="text-base font-semibold">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <ConfigureAccountsModal open={configureOpen} onOpenChange={setConfigureOpen} />
    </div>
  )
}
