"use client"

import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, ShoppingCart, Terminal } from "lucide-react"
import { HiveLoginNav } from "@/components/market/hive-login-nav"
import { cn } from "@/lib/utils"

const destinations = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/market/relics", label: "Relics Market", icon: ShoppingCart },
  { href: "/scripts", label: "Scripts", icon: Terminal },
]

export function AppNav({ login }: { login?: ReactNode }) {
  const pathname = usePathname()

  return (
    <header className="mc-nav">
      <div className="mc-nav-inner">
        <Link href="/dashboard" className="mc-brand">
          <Image src="/logo.png" alt="" width={34} height={34} />
          <span>Multicore</span>
        </Link>
        <nav aria-label="App navigation" className="mc-nav-links">
          {destinations.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/")
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined}
                className={cn("mc-nav-link", active && "mc-nav-active")}>
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            )
          })}
        </nav>
        <div className="mc-login">{login ?? <HiveLoginNav />}</div>
      </div>
    </header>
  )
}
