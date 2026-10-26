import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Lock, ShieldAlert, LogIn, ArrowLeft } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { AuthModal } from "@/components/auth/AuthModal";
import { Button } from "@/components/ui/button";
import { QPilotLogo } from "@/components/brand/QPilotLogo";

export function AuthGuard({
  children,
  consoleTitle = "Workspace",
}: {
  children: ReactNode;
  consoleTitle?: string;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(true);
  const navigate = useNavigate();

  // If loading, show skeleton placeholder
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
          <p className="text-xs font-semibold text-muted-foreground">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, lock the console completely
  if (!isAuthenticated) {
    return (
      <div className="aurora-field relative flex min-h-screen w-full flex-col items-center justify-center p-4 sm:p-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[400px] grid-veil" aria-hidden="true" />

        <div className="relative mx-auto w-full max-w-md">
          <div className="mb-6 text-center">
            <Link to="/" className="inline-block transition-opacity hover:opacity-85">
              <QPilotLogo />
            </Link>
          </div>

          <div className="glass-card relative overflow-hidden rounded-3xl border border-primary/25 bg-card/90 p-7 text-center shadow-soft backdrop-blur sm:p-9">
            <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-primary/10 text-primary shadow-xs">
              <Lock className="size-8" />
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
              <ShieldAlert className="size-3.5" />
              Access Locked
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-navy">
              Authentication Required
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {consoleTitle} and internal profiles are protected. You must sign up or sign in to access this workspace.
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <Button
                onClick={() => setAuthModalOpen(true)}
                className="w-full rounded-xl py-5 font-bold shadow-soft cursor-pointer text-sm"
              >
                <LogIn className="mr-2 size-4" />
                Sign Up or Sign In to Unlock
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate({ to: "/" })}
                className="w-full rounded-xl border-border/80 font-semibold cursor-pointer text-xs"
              >
                <ArrowLeft className="mr-1.5 size-3.5" />
                Return to Landing Page
              </Button>
            </div>
          </div>
        </div>

        <AuthModal
          open={authModalOpen}
          onOpenChange={(open) => {
            setAuthModalOpen(open);
            if (!open && !isAuthenticated) {
              navigate({ to: "/" });
            }
          }}
          defaultTab="signup"
        />
      </div>
    );
  }

  // When authenticated, render protected children
  return <>{children}</>;
}
