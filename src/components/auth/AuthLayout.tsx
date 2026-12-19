import type { ReactNode } from "react"
import { Link } from "react-router"
import {
  Bell,
  CalendarClock,
  Radio,
  ShieldCheck,
  Send,
  Users,
  Trophy,
} from "lucide-react"
import { cn } from "@/lib/utils"

export const APP_NAME = "IPL Live"

type Variant = "fan" | "admin"

const content: Record<
  Variant,
  {
    tagline: string
    description: string
    features: { icon: typeof Bell; title: string; text: string }[]
  }
> = {
  fan: {
    tagline: "Never miss a moment.",
    description:
      "Captain changes, points, squad moves, news and fixtures for the teams you follow, live within a second.",
    features: [
      { icon: Radio, title: "Real-time updates", text: "Every change reaches you live while you're signed in." },
      { icon: Trophy, title: "Follow what matters", text: "A whole team, or only the fields you pick." },
      { icon: CalendarClock, title: "Nothing missed", text: "Changes made while you're away wait in your inbox." },
    ],
  },
  admin: {
    tagline: "Control room.",
    description:
      "Edit teams, squads, news, videos and fixtures. Every save reaches matching subscribers instantly.",
    features: [
      { icon: Send, title: "Instant fan-out", text: "Each save goes through the outbox to matching fans." },
      { icon: CalendarClock, title: "Manage content", text: "Squads, stories, videos, fixtures and results." },
      { icon: Users, title: "See who heard it", text: "The change log shows how many fans each change reached." },
    ],
  },
}

type AuthLayoutProps = {
  variant: Variant
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthLayout({ variant, title, subtitle, children, footer }: AuthLayoutProps) {
  const c = content[variant]
  const isAdmin = variant === "admin"
  const LogoIcon = isAdmin ? ShieldCheck : Bell

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Brand panel */}
      <aside
        className={cn(
          "relative hidden overflow-hidden p-10 text-white lg:flex lg:flex-col",
          isAdmin
            ? "bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800"
            : "bg-gradient-to-br from-indigo-700 via-blue-600 to-sky-500",
        )}
      >
        {/* Decorative circles */}
        <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 size-96 rounded-full bg-white/5 blur-3xl" />

        <Link to="/" className="relative flex items-center gap-2 text-lg font-semibold">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
            <LogoIcon className="size-5" />
          </span>
          {APP_NAME}
          {isAdmin && (
            <span className="ml-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-400/30">
              Admin
            </span>
          )}
        </Link>

        <div className="relative my-auto max-w-md space-y-8">
          <div className="space-y-3">
            <h2 className="text-4xl font-bold tracking-tight">{c.tagline}</h2>
            <p className="text-base text-white/75">{c.description}</p>
          </div>
          <ul className="space-y-5">
            {c.features.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm text-white/65">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-white/50">
          © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex flex-col items-center justify-center bg-muted/30 px-4 py-10 sm:px-8">
        <div className="w-full max-w-sm space-y-6">
          {/* Mobile logo */}
          <div className="flex items-center justify-center gap-2 text-lg font-semibold lg:hidden">
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-xl text-white",
                isAdmin ? "bg-slate-900" : "bg-blue-600",
              )}
            >
              <LogoIcon className="size-5" />
            </span>
            {APP_NAME}
          </div>

          <div className="space-y-1.5 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">{children}</div>

          {footer && <div className="text-center text-sm text-muted-foreground">{footer}</div>}
        </div>
      </main>
    </div>
  )
}
