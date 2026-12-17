import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";

/**
 * Frame for the planner when someone tries Citrip without an account:
 * just the logo and a way to sign up, instead of a sidebar full of pages
 * they can't open yet.
 */
export function GuestShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-line bg-surface/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-3">
          <Logo />
          <div className="ml-auto flex items-center gap-2">
            <Button href="/login?next=/plan" variant="ghost" size="sm">
              Log in
            </Button>
            <Button href="/signup?next=/plan" size="sm">
              Sign up free
            </Button>
          </div>
        </div>
      </header>
      <div className="border-b border-line bg-brand-soft/60">
        <p className="mx-auto max-w-5xl px-5 py-2 text-center text-xs text-ink-soft sm:text-sm">
          ✨ Try one plan free — no account needed. Sign up to save it and get 3
          plans every month.
        </p>
      </div>
      <main className="flex-1">{children}</main>
    </div>
  );
}
