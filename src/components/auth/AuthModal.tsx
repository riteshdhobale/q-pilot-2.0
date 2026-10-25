import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  LineChart,
  Lock,
  LogOut,
  Mail,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth, DEMO_USERS } from "@/lib/auth";
import type { UserRole } from "@/types";

const ROLE_NAV: Record<UserRole, string> = {
  TM: "/dashboard",
  MM: "/marketing/dashboard",
  SM: "/sales/dashboard",
  ADMIN: "/admin/dashboard",
};

const ROLES: Array<{
  role: UserRole;
  title: string;
  icon: typeof Target;
  desc: string;
  color: string;
}> = [
  {
    role: "TM",
    title: "Territory Manager",
    icon: Target,
    desc: "Field rep detailing practice, input schedule & scorecards",
    color: "border-primary/40 hover:border-primary bg-mint/30",
  },
  {
    role: "MM",
    title: "Marketing Manager",
    icon: Megaphone,
    desc: "Campaign creation, pitch scripts & brand intelligence",
    color: "border-ai/40 hover:border-ai bg-ai-soft/30",
  },
  {
    role: "SM",
    title: "Sales Manager",
    icon: LineChart,
    desc: "Team command centre, coaching actions & readiness tracking",
    color: "border-info/40 hover:border-info bg-info-soft/30",
  },
  {
    role: "ADMIN",
    title: "Super Admin",
    icon: ShieldCheck,
    desc: "Organization management, tenant security & system audit",
    color: "border-navy/40 hover:border-navy bg-navy/5",
  },
];

export function AuthModal({
  trigger,
  defaultRole,
  open,
  onOpenChange,
}: {
  trigger?: React.ReactNode;
  defaultRole?: UserRole;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const {
    user,
    role: currentRole,
    signInWithEmail,
    signInWithGoogle,
    signUpWithEmail,
    signInWithDemoRole,
    signOut,
    supabaseUser,
  } = useAuth();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const effectiveOpen = open !== undefined ? open : isOpen;
  const setEffectiveOpen = onOpenChange !== undefined ? onOpenChange : setIsOpen;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [signupRole, setSignupRole] = useState<UserRole>(defaultRole || "TM");
  const [loading, setLoading] = useState(false);
  const [showOtherAccounts, setShowOtherAccounts] = useState(false);

  const handleDemoSelect = (role: UserRole) => {
    signInWithDemoRole(role);
    toast.success(`Logged in as ${DEMO_USERS[role].name} (${DEMO_USERS[role].roleLabel})`);
    setEffectiveOpen(false);
    navigate({ to: ROLE_NAV[role] });
  };

  const handleConsoleSelect = (role: UserRole) => {
    signInWithDemoRole(role);
    const roleName = DEMO_USERS[role]?.roleLabel || role;
    toast.success(`Accessing ${roleName} as ${supabaseUser?.email || user.name}`);
    setEffectiveOpen(false);
    navigate({ to: ROLE_NAV[role] });
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter both email and password");
      return;
    }
    setLoading(true);
    const result = await signInWithEmail(email, password);
    setLoading(false);
    if (result.error) {
      toast.error(result.error.message || "Failed to sign in");
    } else {
      const targetRole = result.role || currentRole || "TM";
      const targetUser = DEMO_USERS[targetRole] || user;
      toast.success(`Signed in as ${targetUser.name} (${targetUser.roleLabel})!`);
      setEffectiveOpen(false);
      navigate({ to: ROLE_NAV[targetRole] || "/dashboard" });
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    const { error } = await signInWithGoogle();
    setLoading(false);
    if (error) {
      toast.error(
        error.message ||
          "Google Auth requires Google OAuth credentials configured in your Supabase Dashboard.",
      );
    }
  };

  const fillCredentials = (userEmail: string, roleKey: UserRole) => {
    setEmail(userEmail);
    setPassword("279880");
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name) {
      toast.error("Please fill in all fields");
      return;
    }
    setLoading(true);
    const { error } = await signUpWithEmail(email, password, name, signupRole);
    setLoading(false);
    if (error) {
      toast.error(error.message || "Failed to create account");
    } else {
      toast.success("Account created successfully! Check your email or test login.");
      setEffectiveOpen(false);
      navigate({ to: ROLE_NAV[signupRole] });
    }
  };

  return (
    <Dialog open={effectiveOpen} onOpenChange={setEffectiveOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-w-lg sm:rounded-2xl">
        {supabaseUser && !showOtherAccounts ? (
          <div className="space-y-4">
            <DialogHeader>
              <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                <Sparkles className="size-4" />
                Q-Pilot Workspace
              </div>
              <DialogTitle className="text-2xl font-extrabold text-navy">
                Select Console Workspace
              </DialogTitle>
              <DialogDescription>
                You are signed in with Google. Select which workspace console you want to launch with this account.
              </DialogDescription>
            </DialogHeader>

            {/* Signed-in Google Account Badge */}
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3 min-w-0">
                {(supabaseUser.user_metadata as any)?.avatar_url || (supabaseUser.user_metadata as any)?.picture ? (
                  <img
                    src={(supabaseUser.user_metadata as any)?.avatar_url || (supabaseUser.user_metadata as any)?.picture}
                    alt={supabaseUser.email || "Google Account"}
                    className="size-11 rounded-full border-2 border-primary/40 object-cover shrink-0"
                  />
                ) : (
                  <div className="size-11 rounded-full bg-primary text-primary-foreground font-extrabold text-sm grid place-items-center shrink-0 shadow-xs">
                    {(user.name || supabaseUser.email || "G").slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-success animate-pulse" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                      Signed in with Google
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-navy truncate">
                    {(supabaseUser.user_metadata as any)?.full_name || (supabaseUser.user_metadata as any)?.name || supabaseUser.email}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{supabaseUser.email}</p>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  await signOut();
                  toast.success("Signed out successfully");
                  setEffectiveOpen(false);
                }}
                className="rounded-xl border-border/80 text-xs font-bold text-destructive hover:bg-destructive/10 hover:text-destructive shrink-0 cursor-pointer"
              >
                <LogOut className="size-3.5 mr-1" />
                Sign Out
              </Button>
            </div>

            {/* Consoles selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-navy uppercase tracking-wider">
                  Which console do you want to access?
                </p>
                <span className="text-[11px] text-muted-foreground">
                  Active: <strong className="text-primary">{user.roleLabel}</strong>
                </span>
              </div>

              <div className="grid gap-2.5">
                {ROLES.map((item) => {
                  const isCurrent = currentRole === item.role;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => handleConsoleSelect(item.role)}
                      className={`flex items-start gap-3.5 rounded-xl border p-3.5 text-left transition-all hover:shadow-soft cursor-pointer ${item.color} ${
                        isCurrent ? "ring-2 ring-primary bg-card shadow-xs" : ""
                      }`}
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-card text-navy shadow-sm">
                        <Icon className="size-5" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-navy">{item.title}</span>
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                              isCurrent ? "text-primary" : "text-muted-foreground"
                            }`}
                          >
                            {isCurrent ? (
                              <>
                                <CheckCircle2 className="size-3.5" />
                                Active Console
                              </>
                            ) : (
                              "Open Console →"
                            )}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 text-center border-t border-border/60">
              <button
                type="button"
                onClick={() => setShowOtherAccounts(true)}
                className="text-xs text-muted-foreground hover:text-navy underline cursor-pointer"
              >
                Need to test with role-specific demo credentials or another account?
              </button>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                  <Sparkles className="size-4" />
                  Q-Pilot Access
                </div>
                {supabaseUser && (
                  <button
                    type="button"
                    onClick={() => setShowOtherAccounts(false)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="size-3" />
                    Back to Google Profile
                  </button>
                )}
              </div>
              <DialogTitle className="text-2xl font-extrabold text-navy">
                Sign In to Q-Pilot
              </DialogTitle>
              <DialogDescription>
                Choose your role to access your personalized intelligence console, or sign in with your
                Supabase account.
              </DialogDescription>
            </DialogHeader>

            <Tabs defaultValue="demo" className="mt-2">
              <TabsList className="grid w-full grid-cols-3 rounded-xl p-1 bg-muted/60">
                <TabsTrigger value="demo" className="rounded-lg text-xs font-bold">
                  1-Click Role
                </TabsTrigger>
                <TabsTrigger value="signin" className="rounded-lg text-xs font-bold">
                  Email Sign In
                </TabsTrigger>
                <TabsTrigger value="signup" className="rounded-lg text-xs font-bold">
                  Register
                </TabsTrigger>
              </TabsList>

              {/* 1-Click Role Switching */}
              <TabsContent value="demo" className="space-y-3 pt-3">
                <p className="text-xs text-muted-foreground font-medium">
                  Instant login for testing each console with simulated permissions:
                </p>
                <div className="grid gap-2.5">
                  {ROLES.map((item) => {
                    const isCurrent = currentRole === item.role;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.role}
                        type="button"
                        onClick={() => handleDemoSelect(item.role)}
                        className={`flex items-start gap-3.5 rounded-xl border p-3 text-left transition-all hover:shadow-soft cursor-pointer ${item.color} ${
                          isCurrent ? "ring-2 ring-primary" : ""
                        }`}
                      >
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-card text-navy shadow-sm">
                          <Icon className="size-5" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-navy">{item.title}</span>
                            {isCurrent && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-primary">
                                <CheckCircle2 className="size-3.5" />
                                Active
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </TabsContent>

              {/* Email Sign In */}
              <TabsContent value="signin" className="pt-3 space-y-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-3 py-5 rounded-xl border-border/80 font-bold hover:bg-muted/50 cursor-pointer shadow-xs"
                >
                  <svg className="size-4.5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </Button>

                <div className="relative flex items-center justify-center">
                  <span className="w-full border-t border-border" />
                  <span className="bg-card px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground absolute">
                    or sign in with password
                  </span>
                </div>

                <form onSubmit={handleEmailSignIn} className="space-y-3.5 pt-1">
                  <div className="space-y-1.5">
                    <Label htmlFor="signin-email" className="text-xs font-bold">
                      Email address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                      <Input
                        id="signin-email"
                        type="email"
                        placeholder="tm@quantae.ai"
                        className="pl-9 rounded-xl"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signin-password" className="text-xs font-bold">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                      <Input
                        id="signin-password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-9 rounded-xl"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  {/* Quick Fill Credential Pills (Password: 279880) */}
                  <div className="rounded-xl border border-border/70 bg-muted/30 p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                      <span>Authorized Accounts (Pass: <code className="font-mono text-primary font-bold">279880</code>)</span>
                      <span className="text-[10px] text-muted-foreground/70">Click to autofill</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => fillCredentials("tm@quantae.ai", "TM")}
                        className="text-left px-2 py-1.5 rounded-lg border border-border/60 bg-card hover:border-primary/50 text-[11px] transition-colors cursor-pointer"
                      >
                        <p className="font-bold text-navy truncate">Territory Mgr (TM)</p>
                        <p className="text-[10px] text-muted-foreground truncate">tm@quantae.ai</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => fillCredentials("mm@quantae.ai", "MM")}
                        className="text-left px-2 py-1.5 rounded-lg border border-border/60 bg-card hover:border-primary/50 text-[11px] transition-colors cursor-pointer"
                      >
                        <p className="font-bold text-navy truncate">Marketing Mgr (MM)</p>
                        <p className="text-[10px] text-muted-foreground truncate">mm@quantae.ai</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => fillCredentials("admin@quantae.ai", "ADMIN")}
                        className="text-left px-2 py-1.5 rounded-lg border border-border/60 bg-card hover:border-primary/50 text-[11px] transition-colors cursor-pointer"
                      >
                        <p className="font-bold text-navy truncate">Super Admin</p>
                        <p className="text-[10px] text-muted-foreground truncate">admin@quantae.ai</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => fillCredentials("sm@quantae.ai", "SM")}
                        className="text-left px-2 py-1.5 rounded-lg border border-border/60 bg-card hover:border-primary/50 text-[11px] transition-colors cursor-pointer"
                      >
                        <p className="font-bold text-navy truncate">Sales Manager (SM)</p>
                        <p className="text-[10px] text-muted-foreground truncate">sm@quantae.ai</p>
                      </button>
                    </div>
                  </div>

                  <Button type="submit" disabled={loading} className="w-full rounded-xl font-bold cursor-pointer">
                    {loading ? "Authenticating..." : "Sign In"}
                  </Button>
                </form>
              </TabsContent>

              {/* Create Account */}
              <TabsContent value="signup" className="pt-3">
                <form onSubmit={handleSignUp} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-name" className="text-xs font-bold">
                      Full Name
                    </Label>
                    <Input
                      id="signup-name"
                      placeholder="Dr. Arjun Mehta"
                      className="rounded-xl"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-email" className="text-xs font-bold">
                      Work Email
                    </Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="arjun@pharma.com"
                      className="rounded-xl"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-password" className="text-xs font-bold">
                      Password
                    </Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="Minimum 6 characters"
                      className="rounded-xl"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold">Assigned Role</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {ROLES.map((r) => (
                        <button
                          key={r.role}
                          type="button"
                          onClick={() => setSignupRole(r.role)}
                          className={`rounded-xl border p-2 text-xs font-bold transition-all text-left ${
                            signupRole === r.role
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border text-navy hover:bg-muted"
                          }`}
                        >
                          {r.title}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Button type="submit" disabled={loading} className="w-full rounded-xl font-bold mt-2">
                    {loading ? "Creating..." : "Create Account"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
