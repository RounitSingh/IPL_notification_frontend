import { useState, type ChangeEvent, type FormEvent } from "react"
import { Link, useNavigate } from "react-router"
import { Loader2, Lock, Mail, User } from "lucide-react"
import { AuthLayout } from "@/components/auth/AuthLayout"
import { FormField } from "@/components/auth/FormField"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/store/auth"
import { errorMessage } from "@/lib/api"

type Field = "name" | "email" | "password" | "confirm" | "terms" | "form"
type Errors = Partial<Record<Field, string>>

function passwordStrength(pw: string) {
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  return score
}

const strengthLabels = ["Too weak", "Weak", "Fair", "Good", "Strong"]
const strengthColors = ["bg-red-500", "bg-red-500", "bg-amber-500", "bg-lime-500", "bg-emerald-500"]

export default function FanSignup() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" })
  const [busy, setBusy] = useState(false)
  const register = useAuthStore((s) => s.register)
  const navigate = useNavigate()
  const [terms, setTerms] = useState(false)
  const [errors, setErrors] = useState<Errors>({})

  const update = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const strength = passwordStrength(form.password)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const next: Errors = {}
    if (form.name.trim().length < 2 || form.name.trim().length > 60) next.name = "Name must be 2 to 60 characters"
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address"
    if (form.password.length < 8) next.password = "Use at least 8 characters"
    if (form.confirm !== form.password) next.confirm = "Passwords don't match"
    if (!terms) next.terms = "Please accept the terms to continue"
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    try {
      await register(form.name.trim(), form.email.trim(), form.password)
      navigate("/", { replace: true })
    } catch (err) {
      setErrors({ form: errorMessage(err, "Could not create your account") })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      variant="fan"
      title="Create your fan account"
      subtitle="Join free and follow your favourite teams live"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {errors.form && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {errors.form}
          </p>
        )}
        <FormField
          id="name"
          label="Full name"
          icon={User}
          placeholder="Virat Sharma"
          autoComplete="name"
          value={form.name}
          onChange={update("name")}
          error={errors.name}
        />
        <FormField
          id="email"
          label="Email"
          type="email"
          icon={Mail}
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={update("email")}
          error={errors.email}
        />
        <FormField
          id="password"
          label="Password"
          type="password"
          icon={Lock}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          value={form.password}
          onChange={update("password")}
          error={errors.password}
          hint={
            form.password && (
              <div className="space-y-1.5">
                <div className="flex gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <span
                      key={i}
                      className={cn(
                        "h-1 flex-1 rounded-full bg-muted transition-colors",
                        i < strength && strengthColors[strength],
                      )}
                    />
                  ))}
                </div>
                <span>{strengthLabels[strength]}</span>
              </div>
            )
          }
        />
        <FormField
          id="confirm"
          label="Confirm password"
          type="password"
          icon={Lock}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={update("confirm")}
          error={errors.confirm}
        />

        <div className="space-y-1.5 pt-1">
          <div className="flex items-start gap-2">
            <Checkbox
              id="terms"
              className="mt-0.5"
              checked={terms}
              onCheckedChange={(v) => setTerms(!!v)}
              aria-invalid={!!errors.terms}
            />
            <Label htmlFor="terms" className="leading-snug font-normal text-muted-foreground">
              I agree to the{" "}
              <a href="#" className="font-medium text-primary hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="font-medium text-primary hover:underline">
                Privacy Policy
              </a>
            </Label>
          </div>
          {errors.terms && <p className="text-xs text-destructive">{errors.terms}</p>}
        </div>

        <Button type="submit" className="h-10 w-full" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />}
          Create account
        </Button>
      </form>
    </AuthLayout>
  )
}
