import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  ShoppingCart,
  Wallet,
  Briefcase,
  MessageCircle,
  Gift,
  Tv,
  Scale,
  CreditCard,
  Bell,
  Phone,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Users,
} from "lucide-react";
import { useTheme } from "@/lib/theme-context";
import logoIcon from "@assets/adaptive-icon_(1)_1774767200487.png";

const sidebarItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Orders", url: "/dashboard/orders", icon: ShoppingCart },
  { title: "Wallet", url: "/dashboard/wallet", icon: Wallet },
  { title: "Services", url: "/dashboard/services", icon: Briefcase },
  { title: "Subscriptions", url: "/dashboard/subscriptions", icon: Tv },
  { title: "My Network", url: "/dashboard/invite", icon: Gift },
  { title: "Chat Support", url: "/dashboard/chat", icon: MessageCircle },
  { title: "Notifications", url: "/dashboard/notifications", icon: Bell },
  { title: "Bank Details", url: "/dashboard/bank-details", icon: CreditCard },
  { title: "Contact Us", url: "/dashboard/contact-us", icon: Phone },
  { title: "Legal & Policies", url: "/dashboard/legal", icon: Scale },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Sidebar className={isDark ? "dark-sidebar" : ""}>
      <SidebarHeader
        className={`px-4 py-5 border-b ${
          isDark ? "border-white/[0.05]" : "border-gray-100"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className={`relative ${isDark ? "drop-shadow-[0_0_8px_rgba(20,184,166,0.3)]" : ""}`}>
            <img src={logoIcon} alt="iDigitalZone" className="h-9 w-9 rounded-xl object-contain" />
          </div>
          <div>
            <span
              className={`text-sm font-bold tracking-tight ${
                isDark ? "text-white" : "text-gray-900"
              }`}
            >
              iDigitalZone
            </span>
            <p
              className={`text-[10px] font-medium uppercase tracking-widest ${
                isDark ? "text-teal-400/70" : "text-gray-500"
              }`}
            >
              Dashboard
            </p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-3">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-0.5">
              {sidebarItems.map((item) => {
                const isActive =
                  item.url === "/dashboard"
                    ? location === "/dashboard"
                    : location.startsWith(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={
                        isActive
                          ? isDark
                            ? "sidebar-active-link text-white font-medium"
                            : "bg-teal-50 text-teal-700 border-l-2 border-teal-500 rounded-l-none font-medium"
                          : isDark
                          ? "text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] transition-all duration-200 rounded-xl"
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl"
                      }
                      data-testid={`link-sidebar-${item.title
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      <Link href={item.url}>
                        <item.icon
                          className={`h-4 w-4 ${
                            isActive
                              ? isDark
                                ? "text-teal-400"
                                : "text-teal-600"
                              : isDark
                              ? "text-slate-400 group-hover:text-slate-200"
                              : "text-gray-500"
                          }`}
                        />
                        <span className="text-[13px]">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="px-2 pt-3">
          <Link href="/dashboard/invite">
            <div
              className="group relative overflow-hidden rounded-2xl cursor-pointer transition-all duration-300"
              style={{
                background: isDark
                  ? "linear-gradient(145deg, #0d2818 0%, #0a1f14 50%, #071a10 100%)"
                  : "linear-gradient(145deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)",
                border: `1px solid ${isDark ? "rgba(16,185,129,0.15)" : "rgba(16,185,129,0.25)"}`,
                boxShadow: isDark ? "0 2px 12px rgba(0,0,0,0.2)" : "0 2px 8px rgba(16,185,129,0.08)",
              }}
              data-testid="link-sidebar-invite-banner"
            >
              <div className="absolute top-0 right-0 w-24 h-24 pointer-events-none" style={{ background: isDark ? "radial-gradient(circle at top right, rgba(16,185,129,0.08) 0%, transparent 70%)" : "radial-gradient(circle at top right, rgba(16,185,129,0.12) 0%, transparent 70%)" }} />
              <div className="absolute bottom-0 left-0 w-16 h-16 pointer-events-none" style={{ background: isDark ? "radial-gradient(circle at bottom left, rgba(52,211,153,0.05) 0%, transparent 70%)" : "radial-gradient(circle at bottom left, rgba(52,211,153,0.1) 0%, transparent 70%)" }} />

              <div className="relative px-3.5 py-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                      boxShadow: isDark ? "0 2px 8px rgba(16,185,129,0.3)" : "0 2px 8px rgba(16,185,129,0.2)",
                    }}
                  >
                    <Gift className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-[13px] font-extrabold leading-tight ${isDark ? "text-white" : "text-emerald-900"}`} style={{ letterSpacing: "-0.01em" }}>
                      Invite & Earn ₹20
                    </p>
                    <p className={`text-[11px] leading-tight mt-0.5 ${isDark ? "text-white/40" : "text-emerald-700/50"}`}>
                      Friend deposits ₹500 or more · Both will earn ₹20
                    </p>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200 group-hover:translate-x-0.5 ${
                      isDark ? "bg-emerald-400/10 group-hover:bg-emerald-400/20" : "bg-emerald-600/10 group-hover:bg-emerald-600/15"
                    }`}
                  >
                    <ChevronRight className={`h-3 w-3 ${isDark ? "text-emerald-400/70" : "text-emerald-700/70"}`} />
                  </div>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </SidebarContent>

      <SidebarFooter
        className={`border-t px-3 py-3 ${
          isDark ? "border-white/[0.05]" : "border-gray-100"
        }`}
      >
        <Link href="/dashboard/services">
          <div
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-all duration-200 cursor-pointer group ${
              isDark
                ? "hover:bg-white/[0.05] border border-white/[0.06]"
                : "hover:bg-gray-100 border border-gray-100"
            }`}
            data-testid="link-sidebar-cta"
          >
            <div className="rounded-lg p-1.5 bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg shadow-teal-500/25">
              <Sparkles className="h-3.5 w-3.5 text-white" />
            </div>
            <span
              className={`text-xs font-medium transition-colors flex-1 ${
                isDark
                  ? "text-slate-300 group-hover:text-white"
                  : "text-gray-600 group-hover:text-gray-900"
              }`}
            >
              Explore Services
            </span>
            <ArrowRight
              className={`h-3.5 w-3.5 group-hover:translate-x-0.5 transition-all flex-shrink-0 ${
                isDark
                  ? "text-slate-500 group-hover:text-teal-400"
                  : "text-gray-400 group-hover:text-teal-500"
              }`}
            />
          </div>
        </Link>
      </SidebarFooter>
    </Sidebar>
  );
}
