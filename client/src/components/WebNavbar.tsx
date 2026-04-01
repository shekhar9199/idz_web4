import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { User, LogOut, Settings, LogIn, ArrowRight, Sun, Moon } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme-context";
import { useState, useEffect } from "react";
import logoIcon from "@assets/adaptive-icon_(1)_1774767200487.png";

export default function WebNavbar({ showSidebarTrigger }: { showSidebarTrigger: boolean }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const isDark = theme === "dark";

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const initials = user
    ? (user.name || "U")
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "";

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        scrolled
          ? isDark
            ? "bg-[hsl(222,39%,7%)]/90 backdrop-blur-2xl shadow-lg shadow-black/20 border-b border-white/[0.06]"
            : "bg-white/90 backdrop-blur-xl shadow-sm border-b border-gray-100/80"
          : isDark
          ? "bg-[hsl(222,39%,7%)]/70 backdrop-blur-xl border-b border-white/[0.04]"
          : "bg-white/95 backdrop-blur border-b border-transparent"
      )}
      data-testid="web-navbar"
    >
      <div className="relative mx-auto flex h-14 sm:h-16 max-w-[1400px] items-center justify-between px-3 sm:px-4 md:px-8">

        {/* ── Left: sidebar trigger + logo ── */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          {showSidebarTrigger && (
            <SidebarTrigger data-testid="button-sidebar-toggle" />
          )}
          <Link href="/" className="flex items-center gap-2 min-w-0" data-testid="link-logo">
            <img
              src={logoIcon}
              alt="iDigitalZone"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl object-contain flex-shrink-0"
            />
            <span
              className={cn(
                "font-bold tracking-tight text-sm sm:text-lg truncate",
                isDark ? "text-white" : "text-gray-900"
              )}
            >
              iDigitalZone
            </span>
          </Link>
        </div>

        {/* ── Center: tagline (public site, desktop only) ── */}
        {!showSidebarTrigger && (
          <div className="hidden lg:flex absolute inset-0 items-center justify-center pointer-events-none" data-testid="nav-tagline">
            <span
              className={cn(
                "text-[11px] font-semibold tracking-[0.18em] uppercase select-none",
                isDark ? "text-slate-500" : "text-gray-400"
              )}
            >
              Digital services marketplace
            </span>
          </div>
        )}

        {/* ── Right: actions ── */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {isAuthenticated ? (
            <>
              <Link href="/dashboard">
                <Button
                  size="sm"
                  className="hidden sm:inline-flex bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-400 hover:to-cyan-500 text-white shadow-md shadow-teal-500/25 border-0 rounded-lg transition-all hover:shadow-lg hover:shadow-teal-500/30 hover:-translate-y-0.5"
                  data-testid="button-go-dashboard"
                >
                  Dashboard
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-profile-menu">
                    <Avatar className="h-8 w-8 border-2 border-teal-500/30">
                      <AvatarFallback className="bg-gradient-to-br from-teal-500 to-cyan-600 text-sm font-semibold text-white">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard" className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/profile" className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/settings" className="flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="flex items-center gap-2 text-destructive"
                    onClick={() => logout()}
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link href="/auth">
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "rounded-lg hidden sm:inline-flex",
                    isDark ? "text-slate-300 hover:text-white hover:bg-white/[0.08]" : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  )}
                  data-testid="button-login"
                >
                  <LogIn className="mr-1.5 h-4 w-4" />
                  Login
                </Button>
              </Link>
              <Link href="/auth">
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-400 hover:to-cyan-500 text-white shadow-md shadow-teal-500/25 border-0 rounded-lg transition-all hover:shadow-lg hover:shadow-teal-500/30 hover:-translate-y-0.5 text-xs sm:text-sm px-3 sm:px-4"
                  data-testid="button-get-started"
                >
                  Get Started
                </Button>
              </Link>
            </>
          )}

          <button
            onClick={toggleTheme}
            className={cn(
              "p-2 rounded-lg transition-all duration-200",
              isDark
                ? "text-slate-400 hover:text-white hover:bg-white/[0.08]"
                : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"
            )}
            data-testid="button-theme-toggle"
            aria-label="Toggle dark mode"
          >
            {theme === "dark" ? (
              <Sun className="h-[18px] w-[18px]" />
            ) : (
              <Moon className="h-[18px] w-[18px]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
