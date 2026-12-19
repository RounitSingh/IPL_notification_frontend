import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router"
import { ArrowLeft, Loader2, Lock, Mail, ShieldAlert } from "lucide-react"
import { AuthLayout } from "@/components/auth/AuthLayout"
import { FormField } from "@/components/auth/FormField"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store/auth"
import { errorMessage } from "@/lib/api"

// Default admin created by `npm run seed` (backend .env ADMIN_EMAIL / ADMIN_PASSWORD).
const DEFAULT_ADMIN = {
  email: import.meta.env.VITE_DEFAULT_ADMIN_EMAIL ?? "admin@ipl.local",
  password: import.meta.env.VITE_DEFAULT_ADMIN_PASSWORD ?? "admin12345",
}

type Errors = Partial<Record<"email" | "password" | "form", string>>

export default function AdminLogin() {
  const [email, setEmail] = useState(DEFAULT_ADMIN.email)
  const [password, setPassword] = useState(DEFAULT_ADMIN.password)
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  const login = useAuthStore((s) => s.login)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const next: Errors = {}
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter a valid email address"
    if (!password) next.password = "Password is required"
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    try {
      const user = await login(email.trim(), password)
      if (user.role !== "admin") {
        logout()
        setErrors({ form: "This account is not an administrator. Use the fan login instead." })
        return
      }
      navigate("/admin", { replace: true })
    } catch (err) {
      setErrors({ form: errorMessage(err, "Could not sign in") })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      variant="admin"
      title="Admin sign in"
      subtitle="Access the notification control panel"
      footer={
        <Link to="/login" className="inline-flex items-center gap-1 font-medium hover:text-foreground">
          <ArrowLeft className="size-4" />
          Back to fan login
        </Link>
      }
    >
      <div className="mb-5 flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
        <ShieldAlert className="size-4 shrink-0" />
        <p>Restricted area. Only authorised administrators can sign in here.</p>
      </div>

      <div className="mb-5 rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
        <p className="font-medium">Default admin account (pre-filled)</p>
        <p className="mt-1 font-mono">
          {DEFAULT_ADMIN.email} / {DEFAULT_ADMIN.password}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {errors.form && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {errors.form}
          </p>
        )}
        <FormField
          id="email"
          label="Admin email"
          type="email"
          icon={Mail}
          placeholder="admin@example.com"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <FormField
          id="password"
          label="Password"
          type="password"
          icon={Lock}
          placeholder="Enter your password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />

        <Button type="submit" disabled={busy} className="h-10 w-full bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-white/90">
          {busy && <Loader2 className="animate-spin" />}
          Sign in to dashboard
        </Button>
      </form>
    </AuthLayout>
  )
}
