import { useRouterState } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { AppLink } from "@/components/common/AppLink";
import { BrandLogo } from "@/components/common/BrandLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { destinationAfterAuth, isAuthPath, readNextFromSearch, withSearch } from "@/lib/auth-path";
import { usePushPath } from "@/lib/nav";
import { useCatalog } from "@/lib/catalog-context";
import { DEMO_EMAIL, DEMO_PASSWORD, useSession } from "@/lib/session";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { ready, user, login, signup, loginWithGoogle } = useSession();
  const { features } = useCatalog();
  const pushPath = usePushPath();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const searchStr = useRouterState({ select: (state) => state.location.searchStr ?? "" });
  const nextPath = readNextFromSearch(searchStr);
  const nextRef = useRef(nextPath);
  const tabSearch = withSearch("", searchStr);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (nextPath) nextRef.current = nextPath;
  }, [nextPath]);

  useEffect(() => {
    if (!ready || !user) return;
    const currentPath = typeof window === "undefined" ? pathname : window.location.pathname;
    if (!isAuthPath(pathname) || !isAuthPath(currentPath)) return;
    const next =
      typeof window === "undefined"
        ? (nextRef.current ?? nextPath)
        : (readNextFromSearch(window.location.search) ?? nextRef.current ?? nextPath);
    pushPath(destinationAfterAuth(user.onboarded, next, user.role));
  }, [nextPath, pathname, pushPath, ready, user]);

  const submit = (nextEmail: string, nextPassword: string) => {
    setPending(true);
    setError(null);
    if (mode === "signup" && nextPassword !== confirm) {
      setPending(false);
      setError("Passwords do not match.");
      return;
    }
    const run =
      mode === "signup" ? signup(name, nextEmail, nextPassword, remember) : login(nextEmail, nextPassword, remember);
    void run.then((message) => {
      setPending(false);
      if (message) setError(message);
    });
  };

  return (
    <div className="bg-background">
      <div className="container-page grid min-h-[calc(100dvh-3.5rem)] items-stretch gap-0 py-0 lg:grid-cols-2 lg:gap-8 lg:py-6">
        <aside className="hidden rounded-3xl bg-navy p-10 text-navy-foreground lg:flex lg:flex-col lg:justify-between">
          <div>
            <span className="inline-flex rounded-xl bg-card px-3 py-2">
              <BrandLogo className="h-8 w-auto" />
            </span>
            <h2 className="mt-8 font-display text-4xl font-extrabold">Welcome to IQmath</h2>
            <p className="mt-3 max-w-md text-navy-muted">
              Sign in to enroll in courses, attempt practice, register for challenges and keep your dashboard in one
              place.
            </p>
          </div>
          <ul className="space-y-3 text-sm text-navy-muted">
            <li>Browse as a guest, then sign in when you are ready to act.</li>
            <li>Your progress stays with your account on this device.</li>
            <li>Use the demo student account to try every flow.</li>
          </ul>
        </aside>

        <div className="flex items-center justify-center py-10 lg:py-0">
          <form
            className="w-full max-w-md rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-8"
            onSubmit={(event) => {
              event.preventDefault();
              submit(email, password);
            }}
          >
            <div className="flex rounded-full bg-secondary p-1 text-sm font-semibold">
              <AppLink
                href={`/login${tabSearch}`}
                className={`flex min-h-11 flex-1 items-center justify-center rounded-full px-3 py-2 text-center ${mode === "login" ? "bg-card text-navy shadow-soft" : "text-muted-foreground"}`}
              >
                Log in
              </AppLink>
              <AppLink
                href={`/signup${tabSearch}`}
                className={`flex min-h-11 flex-1 items-center justify-center rounded-full px-3 py-2 text-center ${mode === "signup" ? "bg-card text-navy shadow-soft" : "text-muted-foreground"}`}
              >
                Sign up
              </AppLink>
            </div>
            {features.googleAuth ? (
              <Button
                type="button"
                className="mt-6 h-12 w-full rounded-full bg-navy text-navy-foreground hover:bg-navy/90"
                disabled={pending || Boolean(user)}
                onClick={() => {
                  setPending(true);
                  setError(null);
                  void loginWithGoogle(remember).then((message) => {
                    setPending(false);
                    if (message) setError(message);
                  });
                }}
              >
                Continue with Google
              </Button>
            ) : null}
            <p className="mt-4 text-center text-xs text-muted-foreground">or continue with email</p>
            <h1 className="mt-4 font-display text-2xl font-bold text-navy">
              {mode === "signup" ? "Create your account" : "Log in to IQmath"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {mode === "signup"
                ? "Use your email to start learning, practising and competing."
                : "Enter your email and password to continue."}
            </p>
            {nextPath ? (
              <p className="mt-3 rounded-2xl bg-primary-soft px-3 py-2 text-sm text-navy">
                After you sign in, you will return to the page you were viewing.
              </p>
            ) : null}
            {mode === "signup" ? (
              <label className="mt-5 block text-sm font-medium">
                Full name
                <Input className="mt-1 h-11" value={name} onChange={(event) => setName(event.target.value)} required />
              </label>
            ) : null}
            <label className="mt-4 block text-sm font-medium">
              Email
              <Input
                className="mt-1 h-11"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label className="mt-4 block text-sm font-medium">
              Password
              <span className="relative mt-1 block">
                <Input
                  className="h-11 pr-10"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-1 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </span>
            </label>
            {mode === "signup" ? (
              <label className="mt-4 block text-sm font-medium">
                Confirm password
                <Input
                  className="mt-1 h-11"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  required
                />
              </label>
            ) : null}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
              <label className="flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  className="size-4"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                Keep me signed in
              </label>
              {mode === "login" ? (
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center font-medium text-primary"
                  onClick={() => setError("Password reset email is not connected yet.")}
                >
                  Forgot password?
                </button>
              ) : null}
            </div>
            {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
            <Button type="submit" className="mt-5 h-12 w-full rounded-full" disabled={pending || Boolean(user)}>
              {pending ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"}
            </Button>
            {mode === "login" ? (
              <Button
                type="button"
                variant="outline"
                className="mt-3 h-12 w-full rounded-full"
                disabled={pending || Boolean(user)}
                onClick={() => submit(DEMO_EMAIL, DEMO_PASSWORD)}
              >
                Continue as demo student
              </Button>
            ) : null}
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Google sign-in is mocked in this demo and opens a sample learner account.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
