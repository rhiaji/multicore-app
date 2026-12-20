"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import Image from "next/image"
import {
  GitFork,
  Copy,
  CheckCheck,
  ArrowRight,
  ChevronRight,
  ExternalLink,
  Shield,
  ShoppingCart,
  Terminal,
  PackagePlus,
  Swords,
  Timer,
  Users,
  Lock,
  BarChart2,
  ChevronDown,
} from "lucide-react"

// ─── github icon ────────────────────────────────────────────────────────────

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  )
}

// ─── nav data ────────────────────────────────────────────────────────────────

const NAV = [
  {
    group: "Overview",
    items: [
      { label: "Introduction", href: "#introduction" },
      { label: "How it works", href: "#how-it-works" },
      { label: "Security", href: "#security" },
    ],
  },
  {
    group: "Getting Started",
    items: [
      { label: "Prerequisites", href: "#prerequisites" },
      { label: "Installation", href: "#installation" },
      { label: "Configuration", href: "#configuration" },
    ],
  },
  {
    group: "Features",
    items: [
      { label: "Dashboard", href: "#feature-dashboard" },
      { label: "Auto Claim", href: "#feature-auto-claim" },
      { label: "Auto Quest", href: "#feature-auto-quest" },
      { label: "Token Transfer", href: "#feature-token-transfer" },
      { label: "Relic Market", href: "#feature-relic-market" },
    ],
  },
  {
    group: "Self-Hosting",
    items: [
      { label: "Environment", href: "#env" },
      { label: "Deployment", href: "#deployment" },
      { label: "Automations", href: "#automations" },
      { label: "Required env vars", href: "#automations-env" },
      { label: "Claim & Battle", href: "#automations-claim" },
      { label: "Auto Quest", href: "#automations-quest" },
      { label: "Auto Upgrade", href: "#automations-upgrade" },
      { label: "Token Transfer", href: "#automations-transfer" },
      { label: "Relic Market", href: "#automations-relic" },
      { label: "Terracore (combined)", href: "#automations-terracore" },
    ],
  },
  {
    group: "Project",
    items: [
      { label: "Author", href: "#author" },
    ],
  },
]

const destinations = [
  { icon: BarChart2, title: "Dashboard", description: "Switch between accounts and see claims, battles, quests, and balances at a glance.", href: "/dashboard", action: "Open dashboard" },
  { icon: ShoppingCart, title: "Relics Market", description: "Filter by rarity, compare prices in HIVE, and browse market activity.", href: "/market/relics", action: "Browse relics" },
  { icon: Terminal, title: "Automation Scripts", description: "Run batch claims, quests, token transfers, and relic trades with live results.", href: "/scripts", action: "View scripts" },
]

function DashboardPreview() {
  return (
    <figure className="home-preview" aria-label="Example Multicore dashboard">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <BarChart2 className="size-4 text-primary" aria-hidden="true" /> Dashboard
        </span>
        <span className="text-xs text-muted-foreground">Example account</span>
      </figcaption>
      <div className="space-y-3 p-3.5 sm:p-5">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/65 px-3 py-3">
          <span className="flex items-center gap-2 text-sm font-semibold"><Users className="size-4 text-primary" /> @explorer</span>
          <span className="text-xs text-muted-foreground">Level 19</span>
        </div>
        <dl className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-primary/25 bg-primary/8 p-3 sm:p-4">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><PackagePlus className="size-4 shrink-0 text-primary" /> Unclaimed SCRAP</dt>
            <dd className="mt-2 font-mono text-lg font-semibold text-primary sm:text-2xl">402.899</dd>
            <dd className="mt-1 text-xs text-muted-foreground">5 claims available</dd>
          </div>
          <div className="rounded-xl border border-border bg-background/65 p-3 sm:p-4">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Swords className="size-4 shrink-0 text-violet-300" /> Battles</dt>
            <dd className="mt-2 font-mono text-lg font-semibold sm:text-2xl">2</dd>
            <dd className="mt-1 text-xs text-muted-foreground">Attacks remaining</dd>
          </div>
        </dl>
        <div className="rounded-xl border border-border bg-background/65 p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>Active quest</span>
            <span className="flex items-center gap-1 font-mono"><Timer className="size-3.5" /> 1h 20m left</span>
          </div>
          <p className="mb-3 mt-1.5 text-sm font-semibold">Hold: The Grain Colony</p>
          <progress className="home-progress" aria-label="Example quest progress" value={67} max={100} />
        </div>
      </div>
    </figure>
  )
}

// ─── copy button ─────────────────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setFailed(false)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setFailed(true)
    }
  }
  return (
    <button
      onClick={copy}
      type="button"
      aria-label={copied ? "Copied" : "Copy to clipboard"}
      className="flex-shrink-0 p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
    >
      {copied ? <CheckCheck className="size-3.5 text-primary" /> : <Copy className="size-3.5" />}
      <span className="sr-only" role="status">{failed ? "Copy failed" : copied ? "Copied" : ""}</span>
    </button>
  )
}

// ─── code block ──────────────────────────────────────────────────────────────

function CodeBlock({ children, lang = "bash" }: { children: string; lang?: string }) {
  return (
    <div className="my-5 rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
        <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">{lang}</span>
        <CopyButton text={children} />
      </div>
      <pre className="px-4 py-4 overflow-x-auto">
        <code className="font-mono text-xs text-foreground/85 whitespace-pre leading-relaxed">{children}</code>
      </pre>
    </div>
  )
}

// ─── callout ─────────────────────────────────────────────────────────────────

function Callout({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="my-5 flex gap-3 rounded-xl border border-primary/20 bg-primary/6 px-4 py-3.5">
      <Icon className="size-4 text-primary flex-shrink-0 mt-0.5" />
      <p className="text-sm text-foreground/75 leading-relaxed">{children}</p>
    </div>
  )
}

// ─── section headings ─────────────────────��──────────────────────────────────

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      className="scroll-mt-24 mt-12 mb-4 text-2xl font-bold tracking-tight text-foreground border-b border-border pb-3"
    >
      {children}
    </h2>
  )
}

function H3({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h3 id={id} className="scroll-mt-24 mt-7 mb-2.5 text-base font-semibold tracking-tight text-foreground">
      {children}
    </h3>
  )
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="text-[0.9375rem] text-muted-foreground leading-relaxed my-3">{children}</p>
}

// ─── sidebar nav ────────────────────────────────────────────────────────────

function SidebarNav({
  activeHash,
  onNavigate,
}: {
  activeHash: string
  onNavigate?: () => void
}) {
  return (
    <nav className="px-3 pt-4 pb-8 flex flex-col gap-7" aria-label="Documentation navigation">
      {NAV.map((section) => (
        <div key={section.group}>
          <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            {section.group}
          </p>
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item) => {
              const isActive = activeHash === item.href
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={isActive ? "location" : undefined}
                    className={`group flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition-colors ${
                      isActive
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }`}
                  >
                    {isActive && <span className="w-0.5 h-3 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />}
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

// ─── page ────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const [topicsOpen, setTopicsOpen] = useState(false)
  const [activeHash, setActiveHash] = useState("")

  useEffect(() => {
    const updateHash = () => setActiveHash(window.location.hash)
    updateHash()
    window.addEventListener("hashchange", updateHash)
    return () => window.removeEventListener("hashchange", updateHash)
  }, [])

  return (
    <div className="mc-home" id="top">
      <header className="mc-nav">
        <div className="home-header">
          <a href="#top" className="mc-brand">
            <Image src="/logo.png" alt="" width={36} height={36} />
            <span>Multicore</span>
          </a>
          <nav className="home-nav" aria-label="Homepage navigation">
            <a href="#features" className="mc-nav-link">Features</a>
            <a href="#documentation" className="mc-nav-link">Documentation</a>
          </nav>
          <Link href="/dashboard" className="mc-button mc-button-primary justify-self-end">
            Open app <ArrowRight className="size-4" />
          </Link>
        </div>
      </header>

      <main>
        <section className="home-hero mc-main" aria-labelledby="home-title">
          <div className="min-w-0">
            <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-primary">
              <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
              Terracore on Hive
            </p>
            <h1 id="home-title" className="home-title">Manage all your Terracore accounts <span>in one place.</span></h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              See what’s ready to claim, follow quests, and trade relics. Run batch scripts when you need to work across accounts.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link href="/dashboard" className="mc-button mc-button-primary">
                Open dashboard <ArrowRight className="size-4" />
              </Link>
              <a href="#configuration" className="mc-button">Get started</a>
            </div>
          </div>
          <DashboardPreview />
        </section>

        <section id="features" className="mc-main home-features" aria-labelledby="features-title">
          <h2 id="features-title" className="text-2xl font-semibold tracking-tight">Explore Multicore</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {destinations.map(({ icon: Icon, title, description, href, action }) => (
              <Link key={href} href={href}
                className="mc-panel group flex flex-col items-start gap-3 px-5 py-5 transition-colors hover:border-primary/60 hover:bg-accent">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="size-5" /></span>
                <h3 className="text-base font-semibold">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
                <span className="mt-auto flex items-center gap-1.5 pt-1 text-sm font-semibold text-primary">{action} <ArrowRight className="size-4 group-hover:translate-x-0.5 motion-safe:transition-transform" /></span>
              </Link>
            ))}
          </div>
        </section>

        <section id="documentation" className="home-docs mc-main" aria-labelledby="docs-title">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="docs-title" className="mc-title">Documentation</h2>
              <p className="mt-2 text-sm text-muted-foreground">Account setup, script configuration, and self-hosting.</p>
            </div>
            <div className="flex gap-2">
              <a href="https://github.com/rhiaji/multicore-app" className="mc-button"><GithubIcon className="size-4" /> Source</a>
              <a href="https://github.com/rhiaji/multicore-app/fork" className="mc-button"><GitFork className="size-4" /> Fork</a>
            </div>
          </div>
          <div className="home-docs-grid">
            <aside className="home-docs-sidebar mc-panel hidden lg:block">
              <SidebarNav activeHash={activeHash} />
            </aside>
            <div className="lg:hidden">
              <button type="button" className="mc-button w-full justify-between" aria-expanded={topicsOpen}
                aria-controls="documentation-topics" onClick={() => setTopicsOpen((open) => !open)}>
                Browse topics <ChevronDown className="size-4" />
              </button>
              <div id="documentation-topics" hidden={!topicsOpen} className="mc-panel mt-2">
                <SidebarNav activeHash={activeHash} onNavigate={() => setTopicsOpen(false)} />
              </div>
            </div>
            <article className="home-docs-content mc-panel">
              <H2 id="introduction">Introduction</H2>
              <P>
                Multicore is an open-source workspace for the <a href="https://terracoregame.com" className="text-primary underline underline-offset-2">Terracore</a> game.
                Use the hosted app or run your own instance.
              </P>

              <H2 id="how-it-works">How it works</H2>
              <P>
                The dashboard and market fetch public Terracore and Hive data. Tracking an account only needs a Hive username.
                Interactive transactions such as buying a relic or sending HIVE use Hive Keychain.
              </P>
              <P>
                For batch scripts, Multicore reads an encrypted account config and key supplied in the script form.
                The script view shows progress and results as it runs.
              </P>

              <H2 id="security">Security</H2>
              <Callout icon={Shield}>
                Keep the generated encryption key and encrypted config private. Use Hive Keychain for individual approvals,
                and only enter script credentials in a Multicore instance you trust.
              </Callout>

            {/* ── Prerequisites ── */}
            <H2 id="prerequisites">Prerequisites</H2>
            <ul className="my-4 flex flex-col gap-2">
              {[
                "Node.js 20.9 or later",
                "pnpm (recommended) or npm",
                "A Hive account with posting key access",
                "Git",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <ChevronRight className="size-3.5 text-primary flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>

            {/* ── Installation ── */}
            <H2 id="installation">Installation</H2>
            <H3>Clone the repository</H3>
            <CodeBlock>{`git clone https://github.com/rhiaji/multicore-app.git
cd multicore-app`}</CodeBlock>

            <H3>Install dependencies</H3>
            <CodeBlock>{`pnpm install`}</CodeBlock>

            <H3>Run the development server</H3>
            <CodeBlock>{`pnpm dev`}</CodeBlock>
            <P>
              Open{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">http://localhost:3000</code>{" "}
              in your browser. The dashboard is available at{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">/dashboard</code>.
            </P>

            {/* ── Configuration ── */}
            <H2 id="configuration">Configuration</H2>
            <H3>Track an account</H3>
            <P>
              Open the dashboard, enter a Hive username, and select Add Account. Once you have an account tracked,
              open the account selector to add more accounts or switch between them. Tracked usernames are saved in your browser.
            </P>
            <H3>Set up batch scripts</H3>
            <P>
              In <Link href="/scripts" className="font-medium text-primary underline-offset-2 hover:underline">Scripts</Link>,
              choose Encrypt account config. Generate an encrypted config and its key, then paste both into Script setup for the task you want to run.
            </P>
            <Callout icon={Lock}>
              Save the encryption key separately from the config. You will need both to run a script.
            </Callout>

            {/* ── Features ── */}
            <H2 id="feature-dashboard">Dashboard</H2>
            <P>
              The{" "}
              <Link href="/dashboard" className="text-primary hover:underline underline-offset-2 font-medium">
                dashboard
              </Link>{" "}
              shows the selected account’s SCRAP balance, available attacks, resource credits, and quest status.
              Use the account selector to switch accounts.
            </P>

            <H2 id="feature-auto-claim">Auto Claim &amp; Battle</H2>
            <P>
              Iterates over all accounts, attacks available targets up to the configured maximum, then
              claims the SCRAP stash. Progress is streamed live to the log panel. Accounts that have
              no attacks remaining or have already claimed are skipped automatically.
            </P>
            <CodeBlock lang="route">{`/scripts/auto-claim-battle`}</CodeBlock>

            <H2 id="feature-auto-quest">Auto Quest</H2>
            <P>
              Collects completed quests and starts new ones across all accounts in a single run.
              Handles cooldown detection and skips accounts that have no available quest slots.
            </P>
            <CodeBlock lang="route">{`/scripts/auto-quest`}</CodeBlock>

            <H2 id="feature-token-transfer">Token Transfer</H2>
            <P>
              Transfers tokens from multiple source accounts to a single recipient. Supports native Hive
              tokens (
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">HIVE</code>
              ,{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">HBD</code>
              ) as well as HiveDEX SCRAP/FLUX and other Hive Engine tokens such as{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">SCRAP</code>{" "}
              — set the symbol in the UI and the script routes the transfer accordingly. Supports
              &quot;max balance&quot; mode or a fixed custom amount per account.
            </P>
            <CodeBlock lang="route">{`/scripts/token-transfer`}</CodeBlock>

            <H2 id="feature-relic-market">Relic Market</H2>
            <P>
              Two separate scripts handle buying and selling relics on the Terracore market. The sell
              script supports auto-floor pricing (undercut lowest listing) or fixed price per rarity.
              The buy script batches purchases from multiple seller accounts into a single transaction
              sequence.
            </P>
            <CodeBlock lang="route">{`/scripts/relic-market-sell
/scripts/relic-market-buy`}</CodeBlock>

            {/* ── Self-Hosting ── */}
            <H2 id="env">Environment</H2>
            <P>
              No required environment variables for basic operation — the app works out of the box.
              If you need to configure optional integrations, create a{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">.env.local</code>{" "}
              file in the project root.
            </P>

            <H2 id="deployment">Deployment</H2>
            <H3>Any Node.js host</H3>
            <P>
              Fork the repository on GitHub, then clone it to a host that supports Node.js 20.9 or later.
              Install dependencies, build the app, and start it with the commands below.
            </P>
            <CodeBlock>{`pnpm build
pnpm start`}</CodeBlock>

            <H3>Docker / self-hosted</H3>
            <P>
              Build the Next.js output and serve it with{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">pnpm start</code>
              , or wrap it in a Dockerfile. The app has no server-side secrets so the image needs no special environment.
            </P>

            {/* ── Automations ── */}
            <H2 id="automations">Automations</H2>
            <P>
              All automation scripts run via{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">tsx</code>{" "}
              directly on your machine or server — no browser required. Each script reads account
              credentials and behaviour settings from two places: a{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">.env</code>{" "}
              file for secrets and runtime overrides, and a{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">settings.ts</code>{" "}
              file inside each automation folder for all bot behaviour options.
            </P>
            <Callout icon={Shield}>
              You <strong className="text-foreground font-semibold">must</strong> configure both your{" "}
              <code className="font-mono text-xs text-primary">.env</code>{" "}
              file and the relevant{" "}
              <code className="font-mono text-xs text-primary">settings.ts</code>{" "}
              before running any automation. Scripts will throw an error and exit if required env vars are missing.
            </Callout>

            {/* env vars shared by all automations */}
            <H3 id="automations-env">Required environment variables</H3>
            <P>
              All automations share a common set of environment variables. Copy{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">.env.example</code>{" "}
              to{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">.env</code>{" "}
              and fill in the values below before running any script.
            </P>
            <CodeBlock lang=".env">{`# Encrypted account list generated by the dashboard export tool.
# Contains configured account usernames and keys (AES-encrypted).
TERRACORE_ACCOUNTS_ENC=<paste exported value here>

# The main / receiver account username (no @ sign).
# Used as the sweep target for SCRAP transfers and as the buyer for relic market.
TERRACORE_ACCOUNT_MAIN=yourmainaccount

# How often each automation loops (milliseconds). Defaults to 60 000 (1 min).
# POLL_INTERVAL=60000`}</CodeBlock>

            <H3 id="automations-claim">Auto Claim &amp; Battle</H3>
            <P>Attacks targets and claims the SCRAP stash for every configured account in one continuous loop.</P>
            <CodeBlock>{`pnpm auto:claim-battle`}</CodeBlock>
            <P>
              Behaviour is controlled by{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">
                server/automation/auto-claim-battle/config/settings.ts
              </code>
              . Open that file and adjust the values before your first run:
            </P>
            <CodeBlock lang="settings.ts">{`scrapRequirement: {
  enabled:    true,   // Skip claim if SCRAP balance < (minerate × multiplier)
  multiplier: 4,      // How many loop-cycles worth of SCRAP to wait for
},

manualClaim: {
  enabled: false,     // true = ignore scrapRequirement and always claim
},

attacks: {
  enabled:         true,  // Run attack sequence before claiming
  minimumRequired: 2,     // Skip attack if available attacks < this number
},

transfer: {
  enabled:        false,  // Sweep SCRAP to TERRACORE_ACCOUNT_MAIN after claim
  scrapAllowance: 200,    // SCRAP to leave in each sub-account after sweep
  memo:           "terracore auto-transfer",
},

delays: {
  betweenAttacks:   1500,  // ms between each attack broadcast
  betweenAccounts:  2000,  // ms between processing each account
  betweenLoops:     5000,  // ms between full loop cycles
  retryDelay:       1500,  // ms before a retry (multiplied by attempt #)
  claimPropagation: 3000,  // ms to wait after claim for HiveDEX balance to update
},`}</CodeBlock>

            <H3 id="automations-quest">Auto Quest</H3>
            <P>Collects completed quests and starts new available quests across all accounts.</P>
            <CodeBlock>{`pnpm auto:quest`}</CodeBlock>
            <P>
              Behaviour is controlled by{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">
                server/automation/auto-quest/config/settings.ts
              </code>
              :
            </P>
            <CodeBlock lang="settings.ts">{`quests: {
  maxStartsPerCycle: 3,  // Max board slots to start per account per cycle (1–3)
},

delays: {
  betweenActions:  1500,  // ms between collect/start broadcasts per account
  betweenAccounts: 2000,  // ms between accounts in one loop pass
  betweenLoops:    5000,  // ms between full loop cycles
  retryDelay:      1500,  // ms before a retry (multiplied by attempt #)
},

retry: {
  maxAttempts: 3,  // Max broadcast retries per account before giving up
},`}</CodeBlock>

            <H3 id="automations-upgrade">Auto Upgrade</H3>
            <P>
              Upgrades one selected stat by one level per account per cycle until the configured target is reached.
              Accounts without enough liquid SCRAP are retried on later cycles. The automation is disabled by default.
            </P>
            <CodeBlock>{`pnpm auto:upgrade`}</CodeBlock>
            <P>
              Configure <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">
                server/automation/auto-upgrade/config/settings.ts
              </code>{" "}before enabling it. Accounts need an active key in the encrypted account list.
            </P>
            <CodeBlock lang="settings.ts">{`enabled: false,             // Set true only after reviewing the upgrade configuration
upgradeType: "engineering", // "engineering", "damage", or "defense"
targetLevel: 10,             // Target level (damage/defense levels are raw stat / 10)
minScrapBalance: 100,        // Minimum liquid SCRAP balance before an upgrade

delays: {
  betweenAccounts: 2000,
  betweenLoops:    60000,
},`}</CodeBlock>

            <H3 id="automations-transfer">Token Transfer</H3>
            <P>
              Transfers tokens between sub-accounts and your{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">TERRACORE_ACCOUNT_MAIN</code>.
              Set <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">sendFromMainToAlts</code>{" "}
              to true to fund all sub-accounts instead; max-balance mode splits the available main-account balance evenly.
              The main account must be included in the encrypted account list with an active key.
              Supports native Hive tokens (
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">HIVE</code>
              ,{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">HBD</code>
              ), HiveDEX SCRAP/FLUX, and any other Hive Engine token such as{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">SCRAP</code>.
            </P>
            <CodeBlock>{`pnpm auto:token-transfer`}</CodeBlock>
            <P>
              Behaviour is controlled by{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">
                server/automation/auto-token-transfer/config/settings.ts
              </code>
              . The following env vars can also override settings at runtime:
            </P>
            <CodeBlock lang="settings.ts">{`tokenSymbol:    "HIVE",   // Token to sweep — HIVE / HBD or any HE token e.g. SCRAP
sendFromMainToAlts: false, // true = main sends to each sub-account
sendMaxBalance: true,     // true = full balance minus allowance; false = customAmount
customAmount:   0,        // Fixed amount per account when sendMaxBalance is false
allowance:      0,        // Leave this much in the sending account
memo:           "Multicore bot token transfer",

delays: {
  betweenTransfers: 1500,
  betweenAccounts:  2000,
  betweenLoops:     60000,
  retryDelay:       1500,
},

retry: { maxAttempts: 3 },

runOnce: false,  // true = run once then exit (useful for cron setups)`}</CodeBlock>
            <P>
              Runtime env overrides (optional — override settings without editing the file):
            </P>
            <CodeBlock lang=".env">{`TOKEN_SYMBOL=SCRAP          # Override tokenSymbol
SEND_FROM_MAIN_TO_ALTS=false # Override sendFromMainToAlts
SEND_MAX_BALANCE=true       # Override sendMaxBalance
CUSTOM_AMOUNT=50            # Override customAmount
RUN_ONCE=true               # Override runOnce`}</CodeBlock>

            <H3 id="automations-relic">Relic Market</H3>
            <P>
              Runs the combined sell-then-buy cycle. Sub-accounts list their relics; the main account
              buys them back according to your pricing and filter rules.
            </P>
            <Callout icon={Shield}>
              The relic market automation requires{" "}
              <code className="font-mono text-xs text-primary">TERRACORE_ACCOUNT_MAIN</code>{" "}
              to have an <strong className="text-foreground font-semibold">active key</strong> loaded
              (not just a posting key) — the buy broadcast uses a custom_json that requires active authority.
            </Callout>
            <CodeBlock>{`pnpm auto:relic-market`}</CodeBlock>
            <P>
              Behaviour is controlled by{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">
                server/automation/auto-relic-market/config/settings.ts
              </code>
              :
            </P>
            <CodeBlock lang="settings.ts">{`sell: {
  pricingMode: "auto",  // "auto" = undercut floor | "fixed" = flat per-rarity price
  autoFloor:   0.1,     // Minimum total listing price in HIVE (marketplace minimum)

  // Used only when pricingMode is "fixed":
  fixedPrices: {
    common_relics:    0.001,
    uncommon_relics:  0.001,
    rare_relics:      0.001,
    epic_relics:      0.001,
    legendary_relics: 0.001,
  },
},

buy: {
  batchTrigger:    25,    // Cached listing count that triggers an immediate buy phase
  triggerDelay:    5000,  // ms to wait after trigger before fetching live market
  batchSize:       25,    // Max ops per Hive broadcast tx (keep ≤ 25)
  rarityFilter:    null,  // e.g. ["rare_relics","epic_relics"] or null for all
  maxPricePerUnit: null,  // Skip listings above this HIVE/unit; null = no limit
},

delays: {
  betweenAccounts: 1500,
  betweenBatches:  1500,
  betweenLoops:    5000,
  retryDelay:      1500,
},

retry: { maxAttempts: 4 },`}</CodeBlock>

            <H3 id="automations-terracore">Terracore (combined)</H3>
            <P>
              Runs claim, battle, quest, and SCRAP transfer in a single continuous process. This is the
              recommended command for fully hands-off Terracore operation.
            </P>
            <CodeBlock>{`pnpm auto:terracore`}</CodeBlock>
            <P>
              Behaviour is controlled by{" "}
              <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-primary">
                server/automation/terracore/config/settings.ts
              </code>
              . It combines the claim/battle, quest, and transfer settings in one file:
            </P>
            <CodeBlock lang="settings.ts">{`scrapRequirement: { enabled: true, multiplier: 4 },
manualClaim:      { enabled: false },
attacks:          { enabled: true, minimumRequired: 2 },
quests:           { maxStartsPerCycle: 3 },

transfer: {
  enabled:        true,   // Sweep SCRAP to TERRACORE_ACCOUNT_MAIN after each claim
  scrapAllowance: 200,    // SCRAP to leave in each sub-account
  memo:           "Multicore Bot consolidation",
},

delays: {
  betweenAttacks:   1500,
  betweenActions:   1500,  // Between quest collect/start broadcasts
  betweenAccounts:  2000,
  betweenLoops:     5000,
  retryDelay:       1500,
  claimPropagation: 3000,
},

retry: { maxAttempts: 3 },`}</CodeBlock>

            <H3>Cron example</H3>
            <P>
              You can chain automations or set up cron jobs for scheduled execution. Example that runs
              the combined Terracore bot every hour:
            </P>
            <CodeBlock lang="cron">{`0 * * * * cd /path/to/multicore-app && pnpm auto:terracore`}</CodeBlock>

            {/* ── Author ── */}
            <H2 id="author">Author</H2>
            <P>
              Multicore was built and is maintained by{" "}
              <a
                href="https://peakd.com/@rhiaji"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline underline-offset-2 font-semibold"
              >
                @rhiaji
              </a>
              . You can follow updates, posts, and future projects on their PeakD profile.
            </P>

            <div className="my-5 flex items-center gap-4 rounded-xl border border-border bg-card p-4 hover:border-border/80 transition-colors">
              <div className="size-10 rounded-full bg-muted border border-border flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-muted-foreground">rh</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-bold text-foreground">rhiaji</span>
                <a
                  href="https://peakd.com/@rhiaji"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline underline-offset-2"
                >
                  <ExternalLink className="size-3" />
                  peakd.com/@rhiaji
                </a>
              </div>
            </div>

            {/* bottom nav */}
            <div className="mt-16 pt-6 border-t border-border flex items-center justify-end">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline underline-offset-2"
              >
                Open the Dashboard
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
            </article>
          </div>
        </section>
      </main>

      {/* ── footer ── */}
      <footer className="border-t border-border bg-card/20">
        <div className="mc-main flex flex-wrap items-center justify-between gap-4 py-5">
          <span className="text-sm text-muted-foreground">
            Multicore · MIT License · Made by{" "}
            <a
              href="https://peakd.com/@rhiaji"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline underline-offset-2"
            >
              @rhiaji
            </a>
          </span>
          <a
            href="https://github.com/rhiaji/multicore-app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <GithubIcon className="size-3.5" />
            <span className="hidden sm:inline">rhiaji/multicore-app</span>
          </a>
        </div>
      </footer>
    </div>
  )
}
