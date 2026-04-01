import { useState, useEffect, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Link, useLocation } from "wouter";
import {
  Wallet,
  User,
  LogOut,
  LogIn,
  Eye,
  EyeOff,
  Copy,
  Check,
  Settings,
  ArrowRight,
  RefreshCw,
  Shield,
  Mail,
  Phone,
  Calendar,
  CreditCard,
  Users,
  KeyRound,
  Landmark,
  Info,
  Pencil,
  Gift,
} from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Users as UsersLib, Settings as SettingsLib } from "@/lib/firestore";
import type { UserProfile } from "@/lib/firestore";

export default function Profile() {
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [balanceVisible, setBalanceVisible] = useState(false);
  const [idCopied, setIdCopied] = useState(false);
  const [refCopied, setRefCopied] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    const [wp, p] = await Promise.all([
      SettingsLib.getWhatsAppNumber(),
      UsersLib.getById(user.id),
    ]);
    setWhatsappNumber(wp);
    if (p) setProfile(p);
  }, [user]);

  useEffect(() => {
    loadData().catch(() => {}).finally(() => setLoading(false));
  }, [loadData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setLoading(true);
    try {
      await loadData();
      toast({ title: "Profile refreshed" });
    } catch {
      toast({ title: "Failed to refresh", variant: "destructive" });
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto" data-testid="page-profile">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full rounded-2xl" />
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4" data-testid="page-profile">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <div className="mb-4 rounded-full bg-teal-600/10 p-4">
              <LogIn className="h-8 w-8 text-teal-600" />
            </div>
            <h2 className="text-xl font-bold">Login Required</h2>
            <p className="mt-2 text-sm text-muted-foreground">Please log in to view your profile</p>
            <Link href="/auth">
              <Button className="mt-6 bg-teal-600" data-testid="button-login-prompt">Login / Sign Up</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const initials = (user.name || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const walletBalance = profile?.walletBalance || 0;
  const coinBalance = profile?.walletCoins || profile?.coins || 0;
  const rupeeBalance = walletBalance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const handleLogout = async () => {
    try {
      await logout();
      toast({ title: "Signed out successfully" });
    } catch {
      toast({ title: "Failed to sign out", variant: "destructive" });
    }
  };

  const copyToClipboard = async (text: string, label: string, setter: (v: boolean) => void) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setter(true);
    toast({ title: `${label} copied!` });
    setTimeout(() => setter(false), 2000);
  };

  const handleWhatsApp = () => {
    if (!whatsappNumber) {
      toast({ title: "WhatsApp contact is not set up yet", variant: "destructive" });
      return;
    }
    const cleaned = whatsappNumber.replace(/[^0-9]/g, "");
    window.open(`https://wa.me/${cleaned}`, "_blank");
  };

  const joinedDate = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : "—";

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <div className="flex items-center gap-2.5 mb-3 px-0.5">
      <div className="h-3.5 w-0.5 rounded-full bg-teal-500/60" />
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">{children}</h3>
    </div>
  );

  const InfoRow = ({ icon: Icon, label, value, mono, action }: { icon: any; label: string; value: string; mono?: boolean; action?: React.ReactNode }) => (
    <div className="flex items-center gap-3.5 py-3 px-4 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-all duration-200 group">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl flex-shrink-0 transition-colors duration-200 bg-slate-100 dark:bg-white/[0.04] border border-slate-100 dark:border-white/[0.04]">
        <Icon className="h-4 w-4 text-slate-400 dark:text-slate-500 group-hover:text-slate-500 dark:group-hover:text-slate-400 transition-colors" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-[0.15em] mb-0.5">{label}</p>
        <p className={`text-[13px] font-medium text-slate-800 dark:text-slate-200 truncate ${mono ? "font-mono tracking-wide" : ""}`} data-testid={`text-profile-${label.toLowerCase().replace(/\s+/g, '-')}`}>{value || "—"}</p>
      </div>
      {action && (
        <div className="opacity-50 group-hover:opacity-100 transition-opacity duration-200">
          {action}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-7" data-testid="page-profile">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight" data-testid="text-page-title">Account</h1>
          <p className="text-[13px] text-slate-500 mt-1 font-medium">Manage your profile and account settings</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 rounded-xl transition-all duration-200 flex-shrink-0"
          onClick={handleRefresh}
          disabled={refreshing}
          data-testid="button-refresh-profile"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline text-xs">Refresh</span>
        </Button>
      </div>

      {/* ── Profile Summary Card (always dark — featured card) ── */}
      <div className="rounded-2xl overflow-hidden" style={{
        background: "linear-gradient(135deg, rgba(15,25,50,0.95) 0%, rgba(10,22,40,0.98) 100%)",
        border: "1px solid rgba(255,255,255,0.07)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.3), 0 0 1px rgba(255,255,255,0.06) inset",
      }}>
        <div className="relative">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full" style={{ background: "radial-gradient(circle, rgba(20,184,166,0.1) 0%, transparent 70%)" }} />
            <div className="absolute -bottom-20 -left-20 w-56 h-56 rounded-full" style={{ background: "radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)" }} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full" style={{ background: "radial-gradient(circle, rgba(20,184,166,0.03) 0%, transparent 60%)" }} />
          </div>
          <div className="relative p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="relative">
                <Avatar className="h-[68px] w-[68px] sm:h-[76px] sm:w-[76px] ring-[3px] ring-teal-500/20 ring-offset-[3px] ring-offset-[#0a1628]">
                  <AvatarFallback className="bg-gradient-to-br from-teal-500 to-cyan-600 text-xl sm:text-2xl font-bold text-white" data-testid="text-profile-initials">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-green-500 border-[2.5px] border-[#0a1628]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                  <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight truncate" data-testid="text-profile-name">{user.name}</h2>
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                      profile?.suspended
                        ? "border-red-500/30 text-red-400 bg-red-500/10"
                        : "border-emerald-500/25 text-emerald-400 bg-emerald-500/10"
                    }`}
                  >
                    <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${profile?.suspended ? "bg-red-400" : "bg-emerald-400"}`} />
                    {profile?.suspended ? "Suspended" : "Active"}
                  </Badge>
                </div>
                <p className="text-sm text-slate-400 truncate mb-2" data-testid="text-profile-email">{user.email}</p>
                {user.uniqueId && (
                  <button
                    className="flex items-center gap-2 group/id"
                    onClick={() => copyToClipboard(user.uniqueId!, "DE ID", setIdCopied)}
                    data-testid="button-copy-de-id"
                  >
                    <span
                      className="rounded-lg px-3 py-1.5 text-[11px] font-mono font-semibold tracking-wider text-slate-300 transition-all duration-200 group-hover/id:text-white"
                      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.06)" }}
                    >
                      DE ID: {user.uniqueId}
                    </span>
                    {idCopied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5 text-slate-500 group-hover/id:text-slate-300 transition-colors" />}
                  </button>
                )}
              </div>
              <div className="flex-shrink-0 self-start sm:self-center">
                <Link href="/dashboard/edit-profile">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-2 rounded-xl border-white/10 bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 hover:text-white transition-all duration-200 h-9 px-4"
                    data-testid="button-edit-profile"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline text-xs font-medium">Edit Profile</span>
                  </Button>
                </Link>
              </div>
            </div>

            {/* Wallet summary row */}
            <div className="mt-7 pt-6 border-t border-white/[0.06]">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="rounded-xl p-3.5 sm:p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.04)" }}>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 mb-2">Wallet Balance</p>
                  <div className="flex items-center gap-2">
                    {loading ? (
                      <Skeleton className="h-6 w-24 bg-white/10" />
                    ) : (
                      <span className="text-lg sm:text-xl font-bold text-white tabular-nums" data-testid="text-wallet-balance">
                        {balanceVisible ? `₹${rupeeBalance}` : "₹••••"}
                      </span>
                    )}
                    <button
                      className="p-1.5 rounded-lg hover:bg-white/10 transition-all duration-200"
                      onClick={() => setBalanceVisible(!balanceVisible)}
                      data-testid="button-toggle-balance"
                      aria-label={balanceVisible ? "Hide wallet balance" : "Show wallet balance"}
                    >
                      {balanceVisible ? <Eye className="h-3.5 w-3.5 text-slate-400" /> : <EyeOff className="h-3.5 w-3.5 text-slate-400" />}
                    </button>
                  </div>
                </div>
                <div className="rounded-xl p-3.5 sm:p-4" style={{ background: "rgba(251,191,36,0.04)", border: "1px solid rgba(251,191,36,0.08)" }}>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 mb-2">Digi Coins</p>
                  {loading ? (
                    <Skeleton className="h-6 w-20 bg-white/10" />
                  ) : (
                    <span className="text-lg sm:text-xl font-bold tabular-nums" style={{ color: "#fbbf24" }} data-testid="text-coin-balance">
                      {coinBalance.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
                <div className="hidden sm:block rounded-xl p-3.5 sm:p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.04)" }}>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 mb-2">Member Since</p>
                  <span className="text-sm font-semibold text-slate-300">{joinedDate}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 2 Column Layout ── */}
      <div className="grid lg:grid-cols-2 gap-6">

        {/* Personal Information */}
        <div>
          <SectionTitle>Personal Information</SectionTitle>
          <div className="rounded-2xl overflow-hidden bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
            <div className="p-1.5">
              <InfoRow icon={User} label="Full Name" value={user.name} />
              <InfoRow icon={Mail} label="Email Address" value={user.email} />
              <InfoRow icon={Phone} label="Phone Number" value={user.phone || "Not set"} />
              <InfoRow icon={Calendar} label="Joined" value={joinedDate} />
            </div>
          </div>
        </div>

        {/* Account Details */}
        <div>
          <SectionTitle>Account Details</SectionTitle>
          <div className="rounded-2xl overflow-hidden bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
            <div className="p-1.5">
              <InfoRow
                icon={CreditCard}
                label="DE ID"
                value={user.uniqueId || "Not assigned"}
                mono
                action={user.uniqueId ? (
                  <button
                    onClick={() => copyToClipboard(user.uniqueId!, "DE ID", setIdCopied)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-all duration-200"
                    data-testid="button-copy-de-id-row"
                  >
                    {idCopied ? <Check className="h-3.5 w-3.5 text-green-500 dark:text-green-400" /> : <Copy className="h-3.5 w-3.5 text-slate-400 dark:text-slate-600 hover:text-slate-500 dark:hover:text-slate-400" />}
                  </button>
                ) : undefined}
              />
              <InfoRow
                icon={Users}
                label="Referral Code"
                value={profile?.referredBy || "None"}
                mono
                action={profile?.referredBy ? (
                  <button
                    onClick={() => copyToClipboard(profile.referredBy!, "Referral code", setRefCopied)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-all duration-200"
                  >
                    {refCopied ? <Check className="h-3.5 w-3.5 text-green-500 dark:text-green-400" /> : <Copy className="h-3.5 w-3.5 text-slate-400 dark:text-slate-600 hover:text-slate-500 dark:hover:text-slate-400" />}
                  </button>
                ) : undefined}
              />
              <InfoRow icon={Wallet} label="Wallet Balance" value={balanceVisible ? `₹${rupeeBalance}` : "₹••••"} />
              <InfoRow
                icon={Landmark}
                label="Bank Account"
                value={profile?.bankVerified ? `${profile.bankName || ""} ••${(profile.bankAccountNumber || "").slice(-4)}` : "Not linked"}
              />
            </div>
          </div>
        </div>

        {/* Security */}
        <div>
          <SectionTitle>Security</SectionTitle>
          <div className="rounded-2xl overflow-hidden bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
            <div className="p-1.5">
              <div className="flex items-center gap-3.5 py-3 px-4 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-all duration-200 group">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl flex-shrink-0 bg-slate-100 dark:bg-white/[0.04] border border-slate-100 dark:border-white/[0.04]">
                  <KeyRound className="h-4 w-4 text-slate-400 dark:text-slate-500 group-hover:text-slate-500 dark:group-hover:text-slate-400 transition-colors" />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-[0.15em] mb-0.5">Password</p>
                  <p className="text-[13px] font-medium text-slate-800 dark:text-slate-200 tracking-widest">••••••••</p>
                </div>
                <Link href="/dashboard/edit-profile">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[11px] gap-1.5 rounded-lg text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-teal-500/10 h-8 px-3 font-semibold"
                    data-testid="button-change-password"
                  >
                    Change
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-3.5 py-3 px-4 rounded-xl">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl flex-shrink-0 bg-slate-100 dark:bg-white/[0.04] border border-slate-100 dark:border-white/[0.04]">
                  <Shield className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-[0.15em] mb-0.5">Account Status</p>
                  <p className="text-[13px] font-medium text-slate-800 dark:text-slate-200">{profile?.suspended ? "Suspended" : "Secure & Active"}</p>
                </div>
                <Badge
                  variant="outline"
                  className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                    profile?.suspended
                      ? "border-red-500/25 text-red-500 dark:text-red-400 bg-red-500/10"
                      : "border-emerald-500/20 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
                  }`}
                >
                  <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${profile?.suspended ? "bg-red-400" : "bg-emerald-400"}`} />
                  {profile?.suspended ? "Restricted" : "Verified"}
                </Badge>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* App info footer */}
      <div className="flex items-center justify-center gap-2 py-6 text-[11px] text-slate-400 dark:text-slate-500">
        <Info className="h-3 w-3" />
        <span>iDigitalZone v1.0.0</span>
      </div>
    </div>
  );
}
