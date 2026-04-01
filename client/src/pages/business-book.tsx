import { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, TrendingUp, DollarSign, ShoppingCart, Wallet, Plus, Trash2, Copy, Search, X, CreditCard, Users as UsersIcon, Loader2, Lock, BookOpen, ArrowUpRight, ArrowDownRight, BarChart3, Banknote, Receipt, PiggyBank, Clock } from "lucide-react";
import { useAdmin } from "@/lib/admin-context";
import { Orders as OrdersService, Expenses, ExtraEarnings, Wallet as WalletService, Users, Notifications as NotificationsService } from "@/lib/firestore";
import type { OrderData, ExpenseData, ExtraEarningData, WalletTransaction } from "@/lib/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

type DateFilter = "today" | "week" | "month" | "all";
type ViewTab = "overview" | "orders" | "expenses" | "earnings" | "payouts";

const EXPENSE_CATEGORIES = ["Operations", "Marketing", "Software", "Salaries", "Infrastructure", "Other"];
const EARNING_CATEGORIES = ["Freelance", "Consulting", "Offline Sales", "Partnership", "Investment", "Other"];

function getDateRange(filter: DateFilter) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(todayStart.getTime() + 86400000);
  switch (filter) {
    case "today": return { start: todayStart, end: todayEnd };
    case "week": { const ws = new Date(todayStart); ws.setDate(ws.getDate() - ws.getDay()); return { start: ws, end: todayEnd }; }
    case "month": return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: todayEnd };
    default: return { start: null as Date | null, end: null as Date | null };
  }
}

function isInRange(dateStr: string, start: Date | null, end: Date | null) {
  if (!start) return true;
  const d = new Date(dateStr);
  return end ? d >= start && d <= end : d >= start;
}

function fmt(val: number) {
  if (val >= 100000) return "₹" + (val / 100000).toFixed(1) + "L";
  if (val >= 1000) return "₹" + (val / 1000).toFixed(1) + "K";
  return "₹" + val.toLocaleString("en-IN");
}

function fmtFull(val: number) {
  return "₹" + val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function BusinessBookPage() {
  const [, navigate] = useLocation();
  const { isAdmin, isAdminLoading } = useAdmin();
  const { toast } = useToast();
  const [viewTab, setViewTab] = useState<ViewTab>("overview");
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [expenses, setExpenses] = useState<ExpenseData[]>([]);
  const [extraEarnings, setExtraEarnings] = useState<ExtraEarningData[]>([]);
  const [walletTxns, setWalletTxns] = useState<WalletTransaction[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [dateFilter, setDateFilter] = useState<DateFilter>("month");
  const [searchQuery, setSearchQuery] = useState("");
  const [payoutSearch, setPayoutSearch] = useState("");
  const [expenseModal, setExpenseModal] = useState(false);
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("Operations");
  const [savingExpense, setSavingExpense] = useState(false);
  const [earningModal, setEarningModal] = useState(false);
  const [earningTitle, setEarningTitle] = useState("");
  const [earningAmount, setEarningAmount] = useState("");
  const [earningCategory, setEarningCategory] = useState("Freelance");
  const [savingEarning, setSavingEarning] = useState(false);
  const [payoutModal, setPayoutModal] = useState<{ visible: boolean; userId: string; userName: string; bankAccountName: string; bankAccountNumber: string; bankIfsc: string; bankName: string; balance: number; earningBalance: number }>({ visible: false, userId: "", userName: "", bankAccountName: "", bankAccountNumber: "", bankIfsc: "", bankName: "", balance: 0, earningBalance: 0 });
  const [payoutAmountInput, setPayoutAmountInput] = useState("");
  const [payoutNoteInput, setPayoutNoteInput] = useState("");
  const [payoutProcessing, setPayoutProcessing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const results = await Promise.allSettled([
        OrdersService.getAll(), Expenses.getAll(), ExtraEarnings.getAll(), WalletService.getAllTransactions(), Users.getAll(),
      ]);
      if (results[0].status === "fulfilled") setOrders(results[0].value);
      if (results[1].status === "fulfilled") setExpenses(results[1].value);
      if (results[2].status === "fulfilled") setExtraEarnings(results[2].value);
      if (results[3].status === "fulfilled") setWalletTxns(results[3].value);
      if (results[4].status === "fulfilled") setAllUsers(results[4].value);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const { start: rangeStart, end: rangeEnd } = getDateRange(dateFilter);

  const filteredOrders = useMemo(() => orders.filter((o) => {
    if (!isInRange(o.created_at, rangeStart, rangeEnd)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return o.id?.toLowerCase().includes(q) || o.user_name?.toLowerCase().includes(q) || o.service_name?.toLowerCase().includes(q);
    }
    return true;
  }), [orders, rangeStart, rangeEnd, searchQuery]);

  const filteredExpenses = useMemo(() => expenses.filter((e) => isInRange(e.createdAt, rangeStart, rangeEnd)), [expenses, rangeStart, rangeEnd]);
  const filteredExtraEarnings = useMemo(() => extraEarnings.filter((e) => isInRange(e.createdAt, rangeStart, rangeEnd)), [extraEarnings, rangeStart, rangeEnd]);
  const filteredTxns = useMemo(() => walletTxns.filter((t) => isInRange(t.createdAt, rangeStart, rangeEnd)), [walletTxns, rangeStart, rangeEnd]);

  const distributionCosts = useMemo(() => {
    const sumByType = (type: string) =>
      filteredTxns.filter((t) => t.type === type).reduce((s, t) => s + (t.amountRupees || 0), 0);
    const referralBonus = sumByType("referral_bonus");
    const welcomeBonus = sumByType("welcome_bonus");
    const levelCommission = sumByType("level_commission");
    const coinRedemptions = sumByType("redemption");
    const allBonuses = referralBonus + welcomeBonus;
    const total = allBonuses + levelCommission + coinRedemptions;
    return { referralBonus, welcomeBonus, levelCommission, coinRedemptions, allBonuses, total };
  }, [filteredTxns]);

  const stats = useMemo(() => {
    const completedOrders = filteredOrders.filter((o) => o.status === "completed");
    const pendingOrders = filteredOrders.filter((o) => o.status === "pending" || o.status === "in_progress");
    const orderRevenue = completedOrders.reduce((s, o) => s + (parseFloat(o.price) || 0), 0);
    const extraTotal = filteredExtraEarnings.reduce((s, e) => s + (e.amount || 0), 0);
    const totalRevenue = orderRevenue + extraTotal;
    const totalExpenses = filteredExpenses.reduce((s, e) => s + (e.amount || 0), 0);
    const allExpenses = totalExpenses + distributionCosts.total;
    const netProfit = totalRevenue - allExpenses;
    const pipelineValue = pendingOrders.reduce((s, o) => s + (parseFloat(o.price) || 0), 0);
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    return { totalOrders: filteredOrders.length, totalRevenue, totalExpenses: allExpenses, netProfit, completedCount: completedOrders.length, pipelineValue, pipelineCount: pendingOrders.length, profitMargin, orderRevenue, extraTotal };
  }, [filteredOrders, filteredExpenses, filteredExtraEarnings, distributionCosts]);

  const earningTypes = ["level_commission", "referral_bonus", "welcome_bonus"];
  const payoutTypes = ["admin_payout", "withdrawal"];

  const usersWithEarnings = useMemo(() => {
    const txnsByUser: Record<string, WalletTransaction[]> = {};
    for (const t of walletTxns) {
      if (!txnsByUser[t.userId]) txnsByUser[t.userId] = [];
      txnsByUser[t.userId].push(t);
    }
    return allUsers
      .map((u: any) => {
        const userTxns = txnsByUser[u.id] || [];
        const totalEarned = userTxns.filter(t => earningTypes.includes(t.type) && (t.amountRupees || 0) > 0).reduce((s, t) => s + (t.amountRupees || 0), 0);
        const totalPaidOut = userTxns.filter(t => payoutTypes.includes(t.type)).reduce((s, t) => s + Math.abs(t.amountRupees || 0), 0);
        const earningBalance = Math.max(0, totalEarned - totalPaidOut);
        return { ...u, totalEarned, totalPaidOut, earningBalance, walletBalance: u.walletBalance || 0 };
      })
      .filter((u: any) => u.totalEarned > 0)
      .sort((a: any, b: any) => b.earningBalance - a.earningBalance);
  }, [allUsers, walletTxns]);

  const filteredPayoutUsers = useMemo(() => {
    if (!payoutSearch.trim()) return usersWithEarnings;
    const q = payoutSearch.toLowerCase().trim();
    return usersWithEarnings.filter((u: any) =>
      u.name?.toLowerCase().includes(q) || u.uniqueId?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) || u.phone?.includes(q)
    );
  }, [usersWithEarnings, payoutSearch]);

  const payoutStats = useMemo(() => {
    const totalPaidOut = walletTxns.filter(t => payoutTypes.includes(t.type)).reduce((s, t) => s + Math.abs(t.amountRupees || 0), 0);
    const totalEarningBalance = usersWithEarnings.reduce((s: number, u: any) => s + u.earningBalance, 0);
    const payoutCount = walletTxns.filter(t => t.type === "admin_payout").length;
    return { totalPaidOut, totalEarningBalance, payoutCount };
  }, [walletTxns, usersWithEarnings]);

  async function handleAddExpense() {
    if (!expenseTitle.trim() || !expenseAmount.trim()) return;
    const amount = parseFloat(expenseAmount);
    if (isNaN(amount) || amount <= 0) return;
    setSavingExpense(true);
    try {
      const expense = await Expenses.create({ title: expenseTitle.trim(), amount, category: expenseCategory, createdAt: new Date().toISOString() });
      setExpenses((prev) => [expense, ...prev]);
      setExpenseTitle(""); setExpenseAmount(""); setExpenseModal(false);
      toast({ title: "Expense added" });
    } catch { toast({ title: "Failed to add expense", variant: "destructive" }); }
    finally { setSavingExpense(false); }
  }

  async function handleAddEarning() {
    if (!earningTitle.trim() || !earningAmount.trim()) return;
    const amount = parseFloat(earningAmount);
    if (isNaN(amount) || amount <= 0) return;
    setSavingEarning(true);
    try {
      const earning = await ExtraEarnings.create({ title: earningTitle.trim(), amount, category: earningCategory, createdAt: new Date().toISOString() });
      setExtraEarnings((prev) => [earning, ...prev]);
      setEarningTitle(""); setEarningAmount(""); setEarningModal(false);
      toast({ title: "Earning added" });
    } catch { toast({ title: "Failed to add earning", variant: "destructive" }); }
    finally { setSavingEarning(false); }
  }

  async function handlePayout() {
    const amount = parseFloat(payoutAmountInput);
    if (isNaN(amount) || amount <= 0) { toast({ title: "Enter valid amount", variant: "destructive" }); return; }
    if (amount > payoutModal.earningBalance) { toast({ title: "Amount exceeds earning balance", variant: "destructive" }); return; }
    setPayoutProcessing(true);
    try {
      await WalletService.addRupees(payoutModal.userId, -amount);
      await WalletService.addTransaction({
        userId: payoutModal.userId,
        type: "admin_payout",
        coins: 0,
        amountRupees: -amount,
        description: payoutNoteInput.trim() || `Admin payout of ₹${amount}`,
        createdAt: new Date().toISOString(),
      });
      await NotificationsService.create({
        user_id: payoutModal.userId,
        title: "Payout Processed",
        message: `₹${amount} has been paid out to your bank account.`,
        type: "wallet_update",
      });
      toast({ title: "Payout processed successfully" });
      setPayoutModal({ ...payoutModal, visible: false });
      setPayoutAmountInput("");
      setPayoutNoteInput("");
      fetchData();
    } catch {
      toast({ title: "Payout failed", variant: "destructive" });
    } finally { setPayoutProcessing(false); }
  }

  const TABS: { key: ViewTab; label: string }[] = [
    { key: "overview", label: "Overview" }, { key: "orders", label: "Orders" },
    { key: "expenses", label: "Expenses" }, { key: "earnings", label: "Earnings" },
    { key: "payouts", label: "Payouts" },
  ];
  const DATE_FILTERS: { key: DateFilter; label: string }[] = [
    { key: "today", label: "Today" }, { key: "week", label: "Week" }, { key: "month", label: "Month" }, { key: "all", label: "All" },
  ];

  if (isAdminLoading || loading) {
    return <div className="flex items-center justify-center h-full"><Loader2 className="w-8 h-8 animate-spin text-teal-500" /></div>;
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6">
        <Lock className="w-10 h-10 text-muted-foreground mb-4" />
        <h2 className="text-lg font-bold mb-2">Admin Access Required</h2>
        <Button onClick={() => navigate("/admin/login")} className="mt-4 bg-teal-600" data-testid="button-admin-login">Login as Admin</Button>
      </div>
    );
  }

  const glassCard = "rounded-2xl border border-white/[0.06] p-5 sm:p-6" as const;
  const glassBg = { background: "rgba(15,23,42,0.6)", backdropFilter: "blur(12px)" } as const;
  const inputCls = "rounded-xl bg-slate-800/60 border-white/[0.08] text-slate-200 placeholder:text-slate-500 focus:border-teal-500/40 focus:ring-teal-500/20" as const;

  const TAB_ICONS: Record<ViewTab, typeof TrendingUp> = {
    overview: BarChart3,
    orders: ShoppingCart,
    expenses: Receipt,
    earnings: PiggyBank,
    payouts: Banknote,
  };

  return (
    <div className="min-h-full" style={{ background: "linear-gradient(180deg, rgba(15,23,42,1) 0%, rgba(10,15,30,1) 100%)" }} data-testid="business-book-page">
      {/* Header */}
      <div className="sticky top-0 z-30 border-b border-white/[0.06] px-4 sm:px-6 py-4" style={{ background: "rgba(15,23,42,0.85)", backdropFilter: "blur(16px)" }}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/admin")}
            className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/[0.08] hover:bg-white/[0.04] transition-colors"
            data-testid="button-back-admin"
          >
            <ArrowLeft className="w-4 h-4 text-slate-400" />
          </button>
          <div className="flex items-center gap-2.5 flex-1">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.2), rgba(99,102,241,0.15))" }}>
              <BookOpen className="w-4.5 h-4.5 text-purple-400" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-white" style={{ letterSpacing: "-0.02em" }}>Business Book</h1>
              <p className="text-[11px] text-slate-500 hidden sm:block">Revenue tracking & profit analysis</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs + Date Filter Row */}
      <div className="px-4 sm:px-6 pt-5 pb-2 space-y-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.key];
            const active = viewTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setViewTab(tab.key)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${active ? "bg-teal-500/15 text-teal-400 border border-teal-500/25" : "text-slate-400 hover:text-slate-300 hover:bg-white/[0.04] border border-transparent"}`}
                data-testid={`tab-${tab.key}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex gap-1.5">
          {DATE_FILTERS.map((f) => {
            const active = dateFilter === f.key;
            return (
              <button
                key={f.key}
                onClick={() => setDateFilter(f.key)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${active ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/25" : "text-slate-500 hover:text-slate-400 border border-transparent"}`}
                data-testid={`date-filter-${f.key}`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 sm:px-6 pb-10 pt-3">
        {viewTab === "overview" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className={glassCard} style={glassBg}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-500/10"><ArrowUpRight className="w-4 h-4 text-emerald-400" /></div>
                  <span className="text-xs font-medium text-slate-400">Revenue</span>
                </div>
                <p className="text-xl font-bold text-emerald-400" data-testid="text-revenue">{fmt(stats.totalRevenue)}</p>
                <p className="text-[11px] text-slate-500 mt-1.5">Orders: {fmt(stats.orderRevenue)} · Extra: {fmt(stats.extraTotal)}</p>
              </div>
              <div className={glassCard} style={glassBg}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-500/10"><ArrowDownRight className="w-4 h-4 text-red-400" /></div>
                  <span className="text-xs font-medium text-slate-400">Expenses</span>
                </div>
                <p className="text-xl font-bold text-red-400" data-testid="text-expenses">{fmt(stats.totalExpenses)}</p>
              </div>
              <div className={glassCard} style={glassBg}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-500/10"><ShoppingCart className="w-4 h-4 text-blue-400" /></div>
                  <span className="text-xs font-medium text-slate-400">Orders</span>
                </div>
                <p className="text-xl font-bold text-white" data-testid="text-total-orders">{stats.totalOrders}</p>
                <p className="text-[11px] text-slate-500 mt-1.5">{stats.completedCount} completed</p>
              </div>
              <div className={glassCard} style={glassBg}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: stats.netProfit >= 0 ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)" }}>
                    <Wallet className="w-4 h-4" style={{ color: stats.netProfit >= 0 ? "#34d399" : "#f87171" }} />
                  </div>
                  <span className="text-xs font-medium text-slate-400">Net Profit</span>
                </div>
                <p className={`text-xl font-bold ${stats.netProfit >= 0 ? "text-emerald-400" : "text-red-400"}`} data-testid="text-net-profit">{fmt(stats.netProfit)}</p>
                <p className="text-[11px] text-slate-500 mt-1.5">{stats.profitMargin.toFixed(1)}% margin</p>
              </div>
            </div>

            {stats.pipelineCount > 0 && (
              <div className={glassCard} style={{ ...glassBg, borderColor: "rgba(245,158,11,0.12)" }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-amber-500/10"><Clock className="w-4 h-4 text-amber-400" /></div>
                    <div>
                      <p className="text-xs font-medium text-slate-400">Pipeline</p>
                      <p className="text-sm font-bold text-white">{stats.pipelineCount} pending orders</p>
                    </div>
                  </div>
                  <p className="text-lg font-bold text-amber-400">{fmt(stats.pipelineValue)}</p>
                </div>
              </div>
            )}

            {distributionCosts.total > 0 && (
              <div className={`${glassCard} space-y-4`} style={glassBg}>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-red-500/10"><DollarSign className="w-4 h-4 text-red-400" /></div>
                  <h4 className="text-sm font-bold text-white">Distribution Costs</h4>
                </div>
                <div className="space-y-2.5">
                  {distributionCosts.allBonuses > 0 && (
                    <div className="flex justify-between items-center py-2 border-b border-white/[0.04]">
                      <span className="text-sm text-slate-400">Referral & Welcome Bonuses</span>
                      <span className="text-sm font-semibold text-red-400">{fmtFull(distributionCosts.allBonuses)}</span>
                    </div>
                  )}
                  {distributionCosts.levelCommission > 0 && (
                    <div className="flex justify-between items-center py-2 border-b border-white/[0.04]">
                      <span className="text-sm text-slate-400">Level Commissions</span>
                      <span className="text-sm font-semibold text-red-400">{fmtFull(distributionCosts.levelCommission)}</span>
                    </div>
                  )}
                  {distributionCosts.coinRedemptions > 0 && (
                    <div className="flex justify-between items-center py-2 border-b border-white/[0.04]">
                      <span className="text-sm text-slate-400">Coin Redemptions</span>
                      <span className="text-sm font-semibold text-red-400">{fmtFull(distributionCosts.coinRedemptions)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-2 font-bold">
                    <span className="text-sm text-white">Total</span>
                    <span className="text-sm text-red-400">{fmtFull(distributionCosts.total)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {viewTab === "orders" && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <Input className={`pl-10 ${inputCls}`} placeholder="Search orders..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} data-testid="input-search-orders" />
            </div>
            {filteredOrders.map((o) => (
              <div key={o.id} className={glassCard} style={glassBg}>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate" data-testid={`text-order-service-${o.id}`}>{o.service_name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{o.user_name}</p>
                  </div>
                  <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full shrink-0 ml-2 ${
                    o.status === "completed" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : o.status === "pending" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                  }`}>
                    {o.status}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-white/[0.04]">
                  <span className="text-xs text-slate-500">{new Date(o.created_at).toLocaleDateString("en-IN")}</span>
                  <span className="font-bold text-sm text-teal-400">₹{o.price}</span>
                </div>
              </div>
            ))}
            {filteredOrders.length === 0 && (
              <div className="text-center py-16">
                <ShoppingCart className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                <p className="text-sm text-slate-500">No orders found</p>
              </div>
            )}
          </div>
        )}

        {viewTab === "expenses" && (
          <div className="space-y-4">
            <Button onClick={() => setExpenseModal(true)} className="w-full bg-red-500/90 hover:bg-red-600 rounded-xl h-11 gap-2" data-testid="button-add-expense">
              <Plus className="w-4 h-4" /> Add Expense
            </Button>
            {filteredExpenses.map((e) => (
              <div key={e.id} className={`${glassCard} flex items-center gap-3`} style={glassBg}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-red-500/10 shrink-0">
                  <ArrowDownRight className="w-4 h-4 text-red-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate" data-testid={`text-expense-${e.id}`}>{e.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{e.category} · {new Date(e.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
                <span className="text-sm font-bold text-red-400 shrink-0">-₹{e.amount}</span>
                <button
                  onClick={async () => { if (!window.confirm("Delete?")) return; await Expenses.delete(e.id); setExpenses((p) => p.filter((x) => x.id !== e.id)); }}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-red-500/10 transition-colors shrink-0"
                  data-testid={`button-delete-expense-${e.id}`}
                >
                  <Trash2 className="w-3.5 h-3.5 text-slate-500 hover:text-red-400" />
                </button>
              </div>
            ))}
            {filteredExpenses.length === 0 && (
              <div className="text-center py-16">
                <Receipt className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                <p className="text-sm text-slate-500">No expenses</p>
              </div>
            )}
          </div>
        )}

        {viewTab === "earnings" && (
          <div className="space-y-4">
            <Button onClick={() => setEarningModal(true)} className="w-full bg-emerald-500/90 hover:bg-emerald-600 rounded-xl h-11 gap-2" data-testid="button-add-earning">
              <Plus className="w-4 h-4" /> Add Extra Earning
            </Button>
            {filteredExtraEarnings.map((e) => (
              <div key={e.id} className={`${glassCard} flex items-center gap-3`} style={glassBg}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-emerald-500/10 shrink-0">
                  <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate" data-testid={`text-earning-${e.id}`}>{e.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{e.category} · {new Date(e.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
                <span className="text-sm font-bold text-emerald-400 shrink-0">+₹{e.amount}</span>
                <button
                  onClick={async () => { if (!window.confirm("Delete?")) return; await ExtraEarnings.delete(e.id); setExtraEarnings((p) => p.filter((x) => x.id !== e.id)); }}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-red-500/10 transition-colors shrink-0"
                  data-testid={`button-delete-earning-${e.id}`}
                >
                  <Trash2 className="w-3.5 h-3.5 text-slate-500 hover:text-red-400" />
                </button>
              </div>
            ))}
            {filteredExtraEarnings.length === 0 && (
              <div className="text-center py-16">
                <PiggyBank className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                <p className="text-sm text-slate-500">No extra earnings</p>
              </div>
            )}
          </div>
        )}

        {viewTab === "payouts" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className={glassCard} style={glassBg}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-500/10"><Banknote className="w-4 h-4 text-emerald-400" /></div>
                  <span className="text-xs font-medium text-slate-400">Total Paid</span>
                </div>
                <p className="text-lg font-bold text-emerald-400" data-testid="text-total-paid-out">{fmtFull(payoutStats.totalPaidOut)}</p>
                <p className="text-[11px] text-slate-500 mt-1">{payoutStats.payoutCount} payouts</p>
              </div>
              <div className={glassCard} style={glassBg}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-amber-500/10"><Wallet className="w-4 h-4 text-amber-400" /></div>
                  <span className="text-xs font-medium text-slate-400">Pending</span>
                </div>
                <p className="text-lg font-bold text-amber-400" data-testid="text-pending-balance">{fmtFull(payoutStats.totalEarningBalance)}</p>
                <p className="text-[11px] text-slate-500 mt-1">{usersWithEarnings.length} users</p>
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <Input className={`pl-10 ${inputCls}`} placeholder="Search users..." value={payoutSearch} onChange={(e) => setPayoutSearch(e.target.value)} data-testid="input-search-payouts" />
            </div>

            {filteredPayoutUsers.map((u: any) => (
              <div key={u.id} className={`${glassCard} space-y-3`} style={glassBg}>
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-white truncate" data-testid={`text-payout-user-${u.id}`}>{u.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{u.uniqueId || u.email}</p>
                  </div>
                  <Button
                    size="sm"
                    className="bg-teal-500/90 hover:bg-teal-600 rounded-xl gap-1.5 shrink-0"
                    disabled={u.earningBalance <= 0}
                    onClick={() => {
                      setPayoutModal({
                        visible: true,
                        userId: u.id,
                        userName: u.name,
                        bankAccountName: u.bankAccountName || "",
                        bankAccountNumber: u.bankAccountNumber || "",
                        bankIfsc: u.bankIfsc || "",
                        bankName: u.bankName || "",
                        balance: u.walletBalance,
                        earningBalance: u.earningBalance,
                      });
                      setPayoutAmountInput(String(u.earningBalance));
                    }}
                    data-testid={`button-payout-${u.id}`}
                  >
                    <CreditCard className="w-3.5 h-3.5" /> Pay
                  </Button>
                </div>
                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/[0.04]">
                  <div>
                    <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">Earned</span>
                    <p className="text-sm font-semibold text-emerald-400 mt-0.5">{fmtFull(u.totalEarned)}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">Paid</span>
                    <p className="text-sm font-semibold text-white mt-0.5">{fmtFull(u.totalPaidOut)}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">Balance</span>
                    <p className="text-sm font-semibold text-amber-400 mt-0.5">{fmtFull(u.earningBalance)}</p>
                  </div>
                </div>
              </div>
            ))}
            {filteredPayoutUsers.length === 0 && (
              <div className="text-center py-16">
                <UsersIcon className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                <p className="text-sm text-slate-500">No users with earnings</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Expense / Earning Modal */}
      {(expenseModal || earningModal) && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center" style={{ backdropFilter: "blur(8px)" }} onClick={() => { setExpenseModal(false); setEarningModal(false); }}>
          <div className="rounded-t-2xl sm:rounded-2xl p-6 w-full max-w-md border border-white/[0.08]" style={{ background: "linear-gradient(180deg, rgba(15,23,42,0.98) 0%, rgba(10,17,33,0.98) 100%)" }} onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-5">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${expenseModal ? "bg-red-500/10" : "bg-emerald-500/10"}`}>
                  {expenseModal ? <ArrowDownRight className="w-4 h-4 text-red-400" /> : <ArrowUpRight className="w-4 h-4 text-emerald-400" />}
                </div>
                <h3 className="font-bold text-white">{expenseModal ? "Add Expense" : "Add Extra Earning"}</h3>
              </div>
              <button onClick={() => { setExpenseModal(false); setEarningModal(false); }} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/[0.05] transition-colors" data-testid="button-close-modal"><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <Input className={`mb-3 ${inputCls}`} placeholder="Title" value={expenseModal ? expenseTitle : earningTitle} onChange={(e) => expenseModal ? setExpenseTitle(e.target.value) : setEarningTitle(e.target.value)} data-testid="input-modal-title" />
            <Input className={`mb-3 ${inputCls}`} type="number" placeholder="Amount (₹)" value={expenseModal ? expenseAmount : earningAmount} onChange={(e) => expenseModal ? setExpenseAmount(e.target.value) : setEarningAmount(e.target.value)} data-testid="input-modal-amount" />
            <select
              className="w-full rounded-xl px-3.5 py-2.5 text-sm mb-5 bg-slate-800/60 border border-white/[0.08] text-slate-200"
              value={expenseModal ? expenseCategory : earningCategory}
              onChange={(e) => expenseModal ? setExpenseCategory(e.target.value) : setEarningCategory(e.target.value)}
              data-testid="select-modal-category"
            >
              {(expenseModal ? EXPENSE_CATEGORIES : EARNING_CATEGORIES).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <Button
              onClick={expenseModal ? handleAddExpense : handleAddEarning}
              disabled={expenseModal ? savingExpense : savingEarning}
              className={`w-full rounded-xl h-11 ${expenseModal ? "bg-red-500/90 hover:bg-red-600" : "bg-emerald-500/90 hover:bg-emerald-600"}`}
              data-testid="button-modal-save"
            >
              {(expenseModal ? savingExpense : savingEarning) ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {(expenseModal ? savingExpense : savingEarning) ? "Saving..." : "Add"}
            </Button>
          </div>
        </div>
      )}

      {/* Payout Modal */}
      {payoutModal.visible && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center" style={{ backdropFilter: "blur(8px)" }} onClick={() => setPayoutModal({ ...payoutModal, visible: false })}>
          <div className="rounded-t-2xl sm:rounded-2xl p-6 w-full max-w-md border border-white/[0.08]" style={{ background: "linear-gradient(180deg, rgba(15,23,42,0.98) 0%, rgba(10,17,33,0.98) 100%)" }} onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-teal-500/10"><CreditCard className="w-4 h-4 text-teal-400" /></div>
                <h3 className="font-bold text-white">Process Payout</h3>
              </div>
              <button onClick={() => setPayoutModal({ ...payoutModal, visible: false })} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/[0.05] transition-colors" data-testid="button-close-payout"><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="mb-5 space-y-2.5 rounded-xl p-4 border border-white/[0.06]" style={{ background: "rgba(15,23,42,0.5)" }}>
              <div className="flex justify-between text-sm"><span className="text-slate-400">User</span><span className="font-semibold text-white" data-testid="text-payout-modal-user">{payoutModal.userName}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-400">Earning Balance</span><span className="font-semibold text-amber-400">{fmtFull(payoutModal.earningBalance)}</span></div>
              {payoutModal.bankAccountName && (
                <>
                  <div className="border-t border-white/[0.04] pt-2.5 mt-2.5" />
                  <div className="flex justify-between text-sm"><span className="text-slate-400">Account Name</span><span className="font-medium text-slate-300">{payoutModal.bankAccountName}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-slate-400">Account No.</span><span className="font-medium text-slate-300">{payoutModal.bankAccountNumber}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-slate-400">IFSC</span><span className="font-medium text-slate-300">{payoutModal.bankIfsc}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-slate-400">Bank</span><span className="font-medium text-slate-300">{payoutModal.bankName}</span></div>
                </>
              )}
              {!payoutModal.bankAccountName && (
                <p className="text-xs text-red-400 flex items-center gap-1.5"><X className="w-3 h-3" /> No bank details on file</p>
              )}
            </div>
            <Input className={`mb-3 ${inputCls}`} type="number" placeholder="Payout Amount (₹)" value={payoutAmountInput} onChange={(e) => setPayoutAmountInput(e.target.value)} data-testid="input-payout-amount" />
            <Input className={`mb-5 ${inputCls}`} placeholder="Note (optional)" value={payoutNoteInput} onChange={(e) => setPayoutNoteInput(e.target.value)} data-testid="input-payout-note" />
            <Button onClick={handlePayout} disabled={payoutProcessing} className="w-full bg-teal-500/90 hover:bg-teal-600 rounded-xl h-11 gap-2" data-testid="button-process-payout">
              {payoutProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
              {payoutProcessing ? "Processing..." : "Process Payout"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
