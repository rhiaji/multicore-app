import Link from "next/link"
import { ChevronLeft } from "lucide-react"

export function ScriptHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-6">
      <Link href="/scripts" className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary">
        <ChevronLeft className="size-4" /> All scripts
      </Link>
      <h1 className="mc-title">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
