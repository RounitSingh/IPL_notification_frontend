import { useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { Loader2, Lock, Mail } from "lucide-react"
import { AuthLayout } from "@/components/auth/AuthLayout"
import { FormField } from "@/components/auth/FormField"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store/auth"
import { errorMessage } from "@/lib/api"

type Errors = Partial<Record<"email" | "password" | "form", string>>

export default function FanLogin() {
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)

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
      const from = (location.state as { from?: string } | null)?.from
      navigate(from ?? (user.role === "admin" ? "/admin" : "/"), { replace: true })
    } catch (err) {
      setErrors({ form: errorMessage(err, "Could not sign in") })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      variant="fan"
      title="Welcome back, fan!"
      subtitle="Sign in to get live team updates"
      footer={
        <>
          Don't have an account?{" "}
          <Link to="/signup" className="font-medium text-primary hover:underline">
            Sign up
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {errors.form && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {errors.form}
          </p>
        )}
        <FormField
          id="email"
          label="Email"
          type="email"
          icon={Mail}
          placeholder="you@example.com"
          autoComplete="email"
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

        <Button type="submit" className="h-10 w-full" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />}
          Sign in
        </Button>
      </form>

      <p className="mt-6 border-t pt-4 text-center text-xs text-muted-foreground">
        Are you an administrator?{" "}
        <Link to="/admin/login" className="font-medium text-foreground hover:underline">
          Admin login
        </Link>
      </p>
    </AuthLayout>
  )
}
