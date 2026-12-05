import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "@/auth/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BRAND } from "@/demo/brand";
import { useTitle } from "@/lib/use-title";

/** Only same-site paths, so a crafted link cannot send someone to another site after login. */
function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

function LoginForm() {
  const { state, signIn } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const next = safeNext(params.get("next"));

  if (state.status === "signed-in") return <Navigate to={next} replace />;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    if (!email) {
      setError("Enter an email address to continue.");
      return;
    }
    setPending(true);
    setError(undefined);
    await signIn(email, String(form.get("password") ?? ""));
    setPending(false);
    navigate(next, { replace: true });
  };

  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-5" noValidate>
      <div className="rounded-lg bg-notice-soft px-4 py-3 text-sm text-notice">
        <p>
          <span className="font-semibold">Demo.</span> Any email address and password will sign you in. There is no real
          account and no real data behind this screen.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          defaultValue={BRAND.contactEmail}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "login-error" : undefined}
          className="h-11 text-base"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            defaultValue="demo"
            className="h-11 pr-11 text-base"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-1/2 right-1.5 -translate-y-1/2"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </Button>
        </div>
      </div>

      {error && (
        <p id="login-error" role="alert" className="text-sm text-negative">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" className="h-11 w-full text-sm" disabled={pending}>
        {pending && <LoaderCircle className="animate-spin" aria-hidden="true" />}
        Open the demo
      </Button>

      <p className="text-sm text-muted-foreground">
        In the live product, accounts are created by the agency and public sign-up is switched off.
      </p>
    </form>
  );
}

export function LoginPage() {
  useTitle("Sign in");

  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex">
        {/* Brand gradient wash: decorative only, and never behind body text. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-24 size-[28rem] rounded-full opacity-25 blur-3xl"
          style={{ backgroundImage: "var(--brand-gradient)" }}
        />
        <img src="/brand/wordmark-light.png" alt={BRAND.name} width={1452} height={637} className="relative h-auto w-48" />
        <div className="relative max-w-sm">
          <p className="text-2xl leading-snug font-semibold text-white">
            Every marketing number your client cares about, in one place.
          </p>
          <p className="mt-3 text-sm leading-relaxed">
            Website, search, paid, social and email, pulled straight from each platform. Anything missing or out of date
            is labelled as exactly that.
          </p>
        </div>
        <p className="relative text-xs text-sidebar-foreground/80">{BRAND.product} by {BRAND.name}</p>
      </section>

      <section className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <img src="/brand/mark.png" alt="" width={590} height={590} className="mb-6 size-14 lg:hidden" />
          <h1 className="text-2xl font-semibold">Sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">{BRAND.product} demo workspace.</p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
