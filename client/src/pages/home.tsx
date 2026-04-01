import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowRight,
  Shield,
  Lock,
  TrendingUp,
  CheckCircle2,
  Users,
  Headphones,
  Gift,
  Megaphone,
  Tv,
  Zap,
  BarChart3,
  Star,
  ChevronRight,
  Play,
  Monitor,
  Smartphone,
  Globe,
  Loader2,
  Download,
  HelpCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SiFacebook, SiInstagram, SiYoutube } from "react-icons/si";
import { useScrollAnimation, useCountUp } from "@/hooks/use-scroll-animation";
import logoIcon from "@assets/adaptive-icon_(1)_1774767200487.png";
import { OttApps, Settings } from "@/lib/firestore";
import type { OttApp } from "@shared/schema";

const metaAdsService = {
  id: "meta-ads",
  title: "Meta Ads Setup",
  description: "Professional Facebook & Instagram ad campaigns to grow your business reach and engagement.",
  price: "Starting ₹499/week",
  icon: Megaphone,
  gradient: "from-teal-500 to-cyan-600",
  features: ["Ad Campaign Setup", "Audience Targeting", "Performance Tracking"],
};

const features = [
  {
    icon: Megaphone,
    title: "Meta Ads Management",
    description: "Launch powerful ad campaigns on Facebook & Instagram with expert targeting and optimization.",
    color: "from-teal-500 to-emerald-500",
  },
  {
    icon: Tv,
    title: "Premium Subscriptions",
    description: "Access OTT platforms like YouTube Premium, Amazon Prime at unbeatable prices.",
    color: "from-purple-500 to-indigo-500",
  },
  {
    icon: BarChart3,
    title: "Performance Analytics",
    description: "Real-time tracking and detailed reports for all your campaigns and services.",
    color: "from-cyan-500 to-blue-500",
  },
  {
    icon: Headphones,
    title: "24/7 Dedicated Support",
    description: "Round-the-clock expert support via chat for all your service needs.",
    color: "from-orange-500 to-pink-500",
  },
];

const stats = [
  { value: 500, suffix: "+", label: "Campaigns", icon: BarChart3 },
  { value: 98, suffix: "%", label: "Success Rate", icon: Star },
  { value: 24, suffix: "/7", label: "Support", icon: Headphones },
  { value: 1000, suffix: "+", label: "Happy Clients", icon: Users },
];

const testimonials = [
  {
    name: "Rahul Sharma",
    role: "Business Owner",
    avatar: "RS",
    rating: 5,
    text: "IDZ Digital transformed our online presence. Their Meta Ads setup doubled our leads within the first month!",
  },
  {
    name: "Priya Patel",
    role: "E-commerce Seller",
    avatar: "PP",
    rating: 5,
    text: "Amazing subscription prices and instant activation. The support team is incredibly responsive.",
  },
  {
    name: "Amit Kumar",
    role: "Restaurant Owner",
    avatar: "AK",
    rating: 5,
    text: "Best digital marketing service for small businesses. Affordable pricing and great results.",
  },
];

function AnimatedCounter({ value, suffix, isVisible }: { value: number; suffix: string; isVisible: boolean }) {
  const count = useCountUp(value, 2000, isVisible);
  return <span>{count}{suffix}</span>;
}

export default function Home() {
  const statsAnim = useScrollAnimation(0.2);
  const featuresAnim = useScrollAnimation(0.1);
  const servicesAnim = useScrollAnimation(0.1);
  const testimonialsAnim = useScrollAnimation(0.1);
  const ctaAnim = useScrollAnimation(0.2);

  const [ottApps, setOttApps] = useState<OttApp[]>([]);
  const [ottLoading, setOttLoading] = useState(true);
  const [metaWeeklyPrice, setMetaWeeklyPrice] = useState<number>(499);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [apkDownloadUrl, setApkDownloadUrl] = useState("https://github.com/shekhar9199/iDigitalZone_Apk/releases/download/v1.0.0/iDigitalZone.apk");

  useEffect(() => {
    OttApps.getAll()
      .then(setOttApps)
      .catch(() => {})
      .finally(() => setOttLoading(false));

    Settings.getMetaAdsPricing()
      .then((p) => setMetaWeeklyPrice(p.weekly))
      .catch(() => {});

    Settings.getApkUrl()
      .then((url) => { if (url) setApkDownloadUrl(url); })
      .catch(() => {});
  }, []);

  const lowestOttPrice = ottApps.length
    ? Math.min(...ottApps.map((a) => parseInt(a.price.replace(/,/g, ""), 10) || 0))
    : 79;

  const ottService = {
    id: "ott-subscriptions",
    title: "App Premium Subscriptions",
    description: "Get premium OTT app subscriptions at the best prices. YouTube Premium, Amazon Prime & more.",
    price: `Starting ₹${lowestOttPrice}/month`,
    icon: Tv,
    gradient: "from-purple-500 to-indigo-600",
    features: ottApps.length
      ? ottApps.slice(0, 4).map((a) => `${a.name} ₹${a.price}`)
      : [],
  };

  const metaService = { ...metaAdsService, price: `Starting ₹${metaWeeklyPrice}/week` };
  const services = [metaService, ottService];

  return (
    <div className="flex flex-col" data-testid="page-home">

      <section className="relative overflow-hidden px-4 py-20 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-50 via-cyan-50/50 to-white dark:from-[hsl(222,44%,8%)] dark:via-[hsl(210,40%,7%)] dark:to-[hsl(224,50%,5%)]" />
        <div className="absolute top-20 left-10 w-80 h-80 bg-teal-400/10 dark:bg-teal-500/6 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-cyan-400/10 dark:bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-400/6 dark:bg-indigo-500/4 rounded-full blur-3xl" />

        <div className="relative mx-auto max-w-[1200px]">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
            <div className="animate-fade-in-left">
              <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/10 px-4 py-1.5 text-sm font-medium text-teal-600 dark:text-teal-400 mb-6 border border-teal-500/20">
                <Zap className="h-3.5 w-3.5" />
                Digital Marketing Made Simple
              </div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-4xl lg:text-5xl xl:text-[52px] leading-[1.15]" data-testid="text-hero-title">
                Grow Your Business With{" "}
                <span className="gradient-text">Our Best Plan</span>
              </h1>
              <p className="mt-5 text-base text-muted-foreground md:text-lg max-w-lg leading-relaxed">
                Digital marketing services and premium app subscriptions at unbeatable prices. Start growing today.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link href="/services">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white shadow-lg shadow-teal-500/25 border-0 rounded-xl px-8 h-12 text-base"
                    data-testid="button-explore-services"
                  >
                    Get Started
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/services">
                  <Button
                    size="lg"
                    variant="outline"
                    className="rounded-xl px-8 h-12 text-base border border-border dark:border-white/[0.12] hover:bg-teal-50 dark:hover:bg-white/[0.06] dark:text-slate-200 transition-all"
                    data-testid="button-view-demo"
                  >
                    <Play className="mr-2 h-4 w-4" />
                    View Demo
                  </Button>
                </Link>
              </div>

              <div className="mt-6 flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-500" />
                  No credit card required
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-500" />
                  Free consultation
                </div>
              </div>
            </div>

            <div className="animate-fade-in-right hidden lg:block">
              <div className="relative group">

                {/* Gradient border ring — replaces heavy blur glow */}
                <div
                  className="absolute inset-0 rounded-[23px] transition-all duration-300 group-hover:opacity-80"
                  style={{ background: "linear-gradient(135deg, rgba(20,184,166,0.22) 0%, rgba(255,255,255,0.03) 45%, rgba(6,182,212,0.14) 100%)", padding: "1px" }}
                />

                {/* Card shell */}
                <div
                  className="relative rounded-[22px] overflow-hidden transition-all duration-300 group-hover:scale-[1.012] group-hover:shadow-[0_24px_48px_rgba(0,0,0,0.35),0_0_0_1px_rgba(20,184,166,0.08)]"
                  style={{ background: "#0D1420", boxShadow: "0 8px 32px rgba(0,0,0,0.28), 0 0 0 1px rgba(255,255,255,0.05)" }}
                >
                  {/* Top shimmer line */}
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-teal-500/25 to-transparent" />

                  <div className="p-6 space-y-5">

                    {/* ── Header ── */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-[10px]"
                          style={{ background: "linear-gradient(135deg, #14b8a6, #0891b2)" }}
                        >
                          <BarChart3 className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-[13px] leading-none" style={{ color: "#e2e8f0" }}>Campaign Dashboard</p>
                          <p className="text-[11px] mt-[3px]" style={{ color: "#475569" }}>Real-time campaign analytics</p>
                        </div>
                      </div>
                      <div
                        className="flex items-center gap-1.5 rounded-full px-2.5 py-[5px]"
                        style={{ background: "rgba(34,197,94,0.09)", border: "1px solid rgba(34,197,94,0.18)" }}
                      >
                        <span className="h-[6px] w-[6px] rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-[11px] font-semibold text-emerald-400">Live</span>
                      </div>
                    </div>

                    {/* ── Stats ── */}
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: "Impressions", value: "48.2K", change: "+14%", color: "#2dd4bf" },
                        { label: "Clicks",      value: "3,841", change: "+9%",  color: "#38bdf8" },
                        { label: "Conversions", value: "612",   change: "+22%", color: "#a78bfa" },
                      ].map((m) => (
                        <div
                          key={m.label}
                          className="rounded-[12px] p-3 text-center cursor-default transition-all duration-200 hover:scale-[1.04]"
                          style={{
                            background: "rgba(255,255,255,0.025)",
                            border: "1px solid rgba(255,255,255,0.06)",
                          }}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.border = "1px solid rgba(20,184,166,0.22)"; (e.currentTarget as HTMLElement).style.background = "rgba(20,184,166,0.05)"; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.border = "1px solid rgba(255,255,255,0.06)"; (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.025)"; }}
                        >
                          <p className="text-[10px] leading-none tracking-wide" style={{ color: "#475569" }}>{m.label}</p>
                          <p className="text-[15px] font-bold mt-[6px] leading-none" style={{ color: "#cbd5e1" }}>{m.value}</p>
                          <p className="text-[10px] font-semibold mt-[6px] flex items-center justify-center gap-0.5" style={{ color: m.color }}>
                            ↑ {m.change}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* ── Active Campaigns ── */}
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-2.5" style={{ color: "#475569" }}>Active Campaigns</p>
                      <div className="rounded-[14px] overflow-hidden" style={{ background: "rgba(255,255,255,0.018)", border: "1px solid rgba(255,255,255,0.05)" }}>
                        {[
                          {
                            platform: "Facebook Ads",
                            icon: SiFacebook,
                            spend: "₹12,400",
                            reach: "28.4K",
                            status: "Active",
                            progress: 72,
                            iconBg: "linear-gradient(135deg,#1877F2,#0a58ca)",
                            badgeBg: "rgba(20,184,166,0.1)",
                            badgeColor: "#2dd4bf",
                          },
                          {
                            platform: "Instagram Ads",
                            icon: SiInstagram,
                            spend: "₹8,200",
                            reach: "19.8K",
                            status: "Live",
                            progress: 55,
                            iconBg: "linear-gradient(135deg,#f09433,#dc2743,#bc1888)",
                            badgeBg: "rgba(34,197,94,0.1)",
                            badgeColor: "#4ade80",
                          },
                        ].map((c, ci) => (
                          <div
                            key={c.platform}
                            className="flex items-center gap-3 px-3.5 py-3"
                            style={ci > 0 ? { borderTop: "1px solid rgba(255,255,255,0.04)" } : {}}
                          >
                            <div
                              className="flex h-[34px] w-[34px] flex-shrink-0 items-center justify-center rounded-[9px]"
                              style={{ background: c.iconBg }}
                            >
                              <c.icon className="h-[14px] w-[14px] text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-[5px]">
                                <p className="text-[12px] font-semibold truncate" style={{ color: "#cbd5e1" }}>{c.platform}</p>
                                <span
                                  className="text-[10px] font-semibold px-[7px] py-[3px] rounded-full"
                                  style={{ background: c.badgeBg, color: c.badgeColor }}
                                >{c.status}</span>
                              </div>
                              <div className="flex items-center justify-between mb-2">
                                <p className="text-[10px]" style={{ color: "#475569" }}>Reach: {c.reach}</p>
                                <p className="text-[11px] font-semibold" style={{ color: "#94a3b8" }}>{c.spend}</p>
                              </div>
                              <div className="h-[3px] rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${c.progress}%`,
                                    background: "linear-gradient(90deg,#0d9488,#22d3ee)",
                                    transition: "width 1.4s cubic-bezier(0.4,0,0.2,1)",
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ── Weekly Chart ── */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.1em]" style={{ color: "#475569" }}>Weekly Performance</p>
                        <p className="text-[10px] font-semibold text-teal-400">This Week</p>
                      </div>
                      <div className="flex items-end gap-[5px]" style={{ height: "56px" }}>
                        {[
                          { h: 45, day: "M", active: false },
                          { h: 62, day: "T", active: false },
                          { h: 50, day: "W", active: false },
                          { h: 78, day: "T", active: false },
                          { h: 60, day: "F", active: false },
                          { h: 88, day: "S", active: true  },
                          { h: 72, day: "S", active: false },
                        ].map((bar, i) => (
                          <div key={i} className="group/bar flex flex-1 flex-col items-center gap-[5px] justify-end" style={{ height: "100%" }}>
                            <div className="w-full flex flex-col justify-end" style={{ height: "44px" }}>
                              <div
                                className="w-full rounded-[4px] transition-all duration-200"
                                style={{
                                  height: `${bar.h}%`,
                                  background: bar.active
                                    ? "linear-gradient(180deg,#22d3ee 0%,#0d9488 100%)"
                                    : "linear-gradient(180deg,rgba(100,116,139,0.35) 0%,rgba(71,85,105,0.2) 100%)",
                                  opacity: bar.active ? 1 : 0.75,
                                }}
                              />
                            </div>
                            <span
                              className="text-[9px] leading-none"
                              style={{ color: bar.active ? "#2dd4bf" : "#334155", fontWeight: bar.active ? 600 : 400 }}
                            >{bar.day}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ── Footer ── */}
                    <div
                      className="flex items-center justify-between pt-3"
                      style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
                    >
                      <div className="flex items-center gap-3" style={{ color: "#334155", fontSize: "10px" }}>
                        <div className="flex items-center gap-1">
                          <Monitor className="h-[11px] w-[11px]" />
                          <span>Desktop 62%</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Smartphone className="h-[11px] w-[11px]" />
                          <span>Mobile 38%</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1" style={{ color: "#334155", fontSize: "10px" }}>
                        <Globe className="h-[11px] w-[11px]" />
                        <span>India</span>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        ref={statsAnim.ref}
        className="px-4 py-14 md:py-16"
      >
        <div className="mx-auto max-w-[1200px]">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {stats.map((stat, i) => {
              const colors = [
                { accent: "#14b8a6", bg: "rgba(20,184,166,0.08)", border: "rgba(20,184,166,0.12)" },
                { accent: "#f59e0b", bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.12)" },
                { accent: "#6366f1", bg: "rgba(99,102,241,0.08)", border: "rgba(99,102,241,0.12)" },
                { accent: "#3b82f6", bg: "rgba(59,130,246,0.08)", border: "rgba(59,130,246,0.12)" },
              ][i];
              return (
                <div
                  key={stat.label}
                  className={`glass-card card-hover rounded-2xl p-5 md:p-6 text-center ${statsAnim.isVisible ? "animate-count-up" : "opacity-0"}`}
                  style={{ animationDelay: `${i * 0.1}s` }}
                  data-testid={`card-stat-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div
                    className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl"
                    style={{ background: colors.bg, border: `1px solid ${colors.border}` }}
                  >
                    <stat.icon className="h-5 w-5" style={{ color: colors.accent }} />
                  </div>
                  <p className="text-3xl font-bold tracking-tight md:text-4xl" style={{ color: colors.accent, letterSpacing: "-0.02em" }} data-testid={`text-stat-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}>
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} isVisible={statsAnim.isVisible} />
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section ref={servicesAnim.ref} className="px-4 py-20 md:py-28" data-testid="section-services">
        <div className="mx-auto max-w-[1200px]">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/10 px-4 py-1.5 text-sm font-medium text-teal-600 dark:text-teal-400 mb-5 border border-teal-500/20">
              <Sparkles className="h-3.5 w-3.5" />
              Our Services
            </div>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl lg:text-[2.75rem]" style={{ letterSpacing: "-0.025em", lineHeight: 1.15 }}>
              Choose from Our <span className="gradient-text">Top Services</span>
            </h2>
            <p className="mt-4 text-muted-foreground text-base max-w-md mx-auto">Select the perfect plan for your business needs</p>
          </div>

          <div className="grid gap-6 md:gap-8 md:grid-cols-2">
            {services.map((service, i) => {
              const isMeta = service.id === "meta-ads";
              const gradientFrom = isMeta ? "rgba(20,184,166,0.12)" : "rgba(139,92,246,0.12)";
              const gradientTo = isMeta ? "rgba(6,182,212,0.04)" : "rgba(99,102,241,0.04)";
              const borderHover = isMeta ? "rgba(20,184,166,0.3)" : "rgba(139,92,246,0.3)";
              const glowColor = isMeta ? "rgba(20,184,166,0.06)" : "rgba(139,92,246,0.06)";
              return (
                <div
                  key={service.id}
                  className={`group relative rounded-[20px] overflow-hidden transition-all duration-300 hover:-translate-y-1 ${servicesAnim.isVisible ? "animate-fade-in-up" : "opacity-0"}`}
                  style={{
                    animationDelay: `${i * 0.15}s`,
                    background: `linear-gradient(180deg, ${gradientFrom} 0%, ${gradientTo} 100%)`,
                    border: "1px solid rgba(255,255,255,0.06)",
                    boxShadow: `0 4px 24px rgba(0,0,0,0.12), 0 0 0 0px ${glowColor}`,
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.border = `1px solid ${borderHover}`;
                    (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 40px rgba(0,0,0,0.2), 0 0 60px ${glowColor}`;
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.border = "1px solid rgba(255,255,255,0.06)";
                    (e.currentTarget as HTMLElement).style.boxShadow = `0 4px 24px rgba(0,0,0,0.12), 0 0 0 0px ${glowColor}`;
                  }}
                  data-testid={`card-service-${service.id}`}
                >
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: `radial-gradient(ellipse at top ${isMeta ? "left" : "right"}, ${glowColor} 0%, transparent 60%)` }} />

                  <div className="relative p-6 sm:p-7 pb-4 sm:pb-5">
                    <div className="flex items-start gap-4">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105"
                        style={{
                          background: `linear-gradient(135deg, ${isMeta ? "rgba(20,184,166,0.2)" : "rgba(139,92,246,0.2)"}, ${isMeta ? "rgba(6,182,212,0.1)" : "rgba(99,102,241,0.1)"})`,
                          border: `1px solid ${isMeta ? "rgba(20,184,166,0.15)" : "rgba(139,92,246,0.15)"}`,
                          boxShadow: `0 0 20px ${glowColor}`,
                        }}
                      >
                        <service.icon className={`h-6 w-6 ${isMeta ? "text-teal-400" : "text-purple-400"}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>{service.title}</h3>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className={`text-sm font-semibold ${isMeta ? "text-teal-500 dark:text-teal-400" : "text-purple-500 dark:text-purple-400"}`}>{service.price}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="relative px-6 sm:px-7 pb-6 sm:pb-7">
                    <p className="text-sm text-muted-foreground leading-relaxed mb-5">{service.description}</p>

                    <div className="rounded-xl p-4 mb-6" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
                      <ul className="space-y-3 min-h-[80px]">
                        {service.id === "ott-subscriptions" && ottLoading ? (
                          <li className="flex items-center gap-2.5 text-sm text-muted-foreground">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Loading plans…
                          </li>
                        ) : (
                          service.features.map((f) => (
                            <li key={f} className="flex items-center gap-3 text-sm">
                              <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${isMeta ? "bg-teal-500/10" : "bg-purple-500/10"}`}>
                                <CheckCircle2 className={`h-3.5 w-3.5 ${isMeta ? "text-teal-400" : "text-purple-400"}`} />
                              </div>
                              <span className="text-foreground/80 font-medium">{f}</span>
                            </li>
                          ))
                        )}
                      </ul>
                    </div>

                    <Link href="/services">
                      <button
                        className={`w-full h-11 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200 ${
                          isMeta
                            ? "bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-white shadow-[0_4px_16px_rgba(20,184,166,0.25)] hover:shadow-[0_6px_24px_rgba(20,184,166,0.35)]"
                            : "bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white shadow-[0_4px_16px_rgba(139,92,246,0.25)] hover:shadow-[0_6px_24px_rgba(139,92,246,0.35)]"
                        }`}
                        data-testid={`button-view-${service.id}`}
                      >
                        View Details
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section ref={featuresAnim.ref} className="px-4 py-20 md:py-24" data-testid="section-features">
        <div className="mx-auto max-w-[1200px]">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/10 px-4 py-1.5 text-sm font-medium text-teal-600 dark:text-teal-400 mb-4 border border-teal-500/20">
              Why Choose Us
            </div>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Everything You Need to <span className="gradient-text">Scale</span>
            </h2>
            <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
              From ad campaigns to premium subscriptions, we provide all the tools your business needs.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, i) => (
              <div
                key={feature.title}
                className={`glass-card card-hover rounded-2xl p-6 ${featuresAnim.isVisible ? "animate-fade-in-up" : "opacity-0"}`}
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} shadow-lg`}>
                  <feature.icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-12 bg-gradient-to-b from-transparent via-teal-50/50 to-transparent dark:via-teal-950/10">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { icon: Shield, text: "100% Safe & Secure" },
              { icon: Lock, text: "Encrypted Payments" },
              { icon: Users, text: "Trusted by 500+ Businesses" },
              { icon: Headphones, text: "24/7 Expert Support" },
            ].map((item) => (
              <div key={item.text} className="flex flex-col items-center gap-2 p-4 rounded-2xl glass-card text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600">
                  <item.icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-sm font-medium">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section ref={testimonialsAnim.ref} className="px-4 py-20 md:py-24">
        <div className="mx-auto max-w-[1200px]">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/10 px-4 py-1.5 text-sm font-medium text-teal-600 dark:text-teal-400 mb-4 border border-teal-500/20">
              Testimonials
            </div>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              What Our <span className="gradient-text">Clients Say</span>
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t, i) => (
              <div
                key={t.name}
                className={`glass-card card-hover rounded-2xl p-6 ${testimonialsAnim.isVisible ? "animate-fade-in-up" : "opacity-0"}`}
                style={{ animationDelay: `${i * 0.15}s` }}
                data-testid={`card-testimonial-${i}`}
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 text-sm font-semibold text-white">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section ref={ctaAnim.ref} className="px-4 py-20 md:py-24">
        <div className="mx-auto max-w-[1200px]">
          <div
            className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-600 via-teal-700 to-cyan-700 px-5 py-12 sm:px-8 sm:py-16 md:px-16 md:py-20 text-center ${ctaAnim.isVisible ? "animate-fade-in-up" : "opacity-0"}`}
          >
            <div className="absolute top-0 left-0 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-72 h-72 bg-cyan-400/20 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
            <div className="relative">
              <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl lg:text-5xl">
                Ready to Grow Your Business?
              </h2>
              <p className="mt-4 text-lg text-teal-100 max-w-lg mx-auto">
                Start your digital marketing journey today with our expert team and see results within weeks.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link href="/services">
                  <Button
                    size="lg"
                    className="bg-white text-teal-700 hover:bg-white/90 rounded-xl px-8 h-12 text-base shadow-lg border-0"
                    data-testid="button-cta-start"
                  >
                    Get Started
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/services">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-2 border-white/30 text-white bg-white/10 hover:bg-white/20 rounded-xl px-8 h-12 text-base"
                  >
                    Learn More
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer
        className="relative px-4 pt-16 pb-8"
        style={{
          background: "linear-gradient(180deg, rgba(2,6,23,0) 0%, rgba(2,6,23,0.8) 30%, rgba(2,6,23,0.95) 100%)",
          borderTop: "1px solid rgba(255,255,255,0.04)",
        }}
        data-testid="footer"
      >
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal-500/20 to-transparent" />

        <div className="mx-auto max-w-[1200px]">
          <div className="grid gap-10 md:gap-8 md:grid-cols-3 mb-12">
            <div className="md:col-span-1">
              <div className="flex items-center gap-3 mb-5">
                  <img src={logoIcon} alt="iDigitalZone" className="h-9 w-9 rounded-xl object-contain flex-shrink-0" />
                <span className="text-xl font-bold tracking-tight text-white" style={{ letterSpacing: "-0.02em" }}>
                  iDigitalZone
                </span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
                Digital marketing services and premium app subscriptions at the best prices in India.
              </p>
            </div>

            <div className="md:col-span-1">
              <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-300 mb-5" style={{ letterSpacing: "0.12em" }}>
                Support
              </h4>
              <ul className="space-y-3.5">
                {[
                  { label: "Contact Us", href: "/dashboard/contact-us", icon: Headphones },
                  { label: "Chat Support", href: "/dashboard/chat", icon: HelpCircle },
                  { label: "Legal & Policies", href: "/dashboard/legal", icon: Shield },
                ].map((l) => (
                  <li key={l.label}>
                    <Link href={l.href}>
                      <span className="group/link flex items-center gap-2.5 text-sm text-slate-400 hover:text-teal-400 transition-colors duration-200 cursor-pointer">
                        <l.icon className="h-4 w-4 text-slate-500 group-hover/link:text-teal-400 transition-colors duration-200" />
                        {l.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-1">
              <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-300 mb-5" style={{ letterSpacing: "0.12em" }}>
                Follow Us
              </h4>
              <div className="flex gap-3">
                {[
                  { icon: SiFacebook, label: "Facebook", hoverBg: "rgba(24,119,242,0.12)", hoverBorder: "rgba(24,119,242,0.25)", hoverText: "#1877F2" },
                  { icon: SiInstagram, label: "Instagram", hoverBg: "rgba(225,48,108,0.12)", hoverBorder: "rgba(225,48,108,0.25)", hoverText: "#E1306C" },
                  { icon: SiYoutube, label: "YouTube", hoverBg: "rgba(255,0,0,0.10)", hoverBorder: "rgba(255,0,0,0.20)", hoverText: "#FF0000" },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="flex h-10 w-10 items-center justify-center rounded-xl cursor-pointer transition-all duration-200 text-slate-400"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                    onMouseEnter={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.background = s.hoverBg;
                      el.style.borderColor = s.hoverBorder;
                      el.style.color = s.hoverText;
                      el.style.boxShadow = `0 0 16px ${s.hoverBg}`;
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.background = "rgba(255,255,255,0.03)";
                      el.style.borderColor = "rgba(255,255,255,0.06)";
                      el.style.color = "";
                      el.style.boxShadow = "none";
                    }}
                    title={s.label}
                    data-testid={`social-${s.label.toLowerCase()}`}
                  >
                    <s.icon className="h-4 w-4" />
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-4">Stay connected with us on social media</p>
            </div>
          </div>

          <div
            className="pt-6 flex flex-col items-center justify-between gap-4 md:flex-row"
            style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
          >
            <p className="text-xs text-slate-500">
              &copy; {new Date().getFullYear()} iDigitalZone. All rights reserved.
            </p>
            <div className="flex gap-6 text-xs text-slate-500">
              <Link href="/dashboard/legal"><span className="hover:text-slate-300 transition-colors duration-200 cursor-pointer">Privacy Policy</span></Link>
              <Link href="/dashboard/legal"><span className="hover:text-slate-300 transition-colors duration-200 cursor-pointer">Terms of Service</span></Link>
            </div>
          </div>
        </div>
      </footer>

      <Dialog open={showInstallGuide} onOpenChange={setShowInstallGuide}>
        <DialogContent className="max-w-md" data-testid="dialog-install-guide">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-teal-500" />
              How to Install IDZ App
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            {[
              { step: 1, title: "Download the APK", desc: "Tap the \"Download APK\" button to save the file to your device." },
              { step: 2, title: "Allow installation", desc: "Open your device Settings → Security → Enable \"Install from unknown sources\" (or allow your browser when prompted)." },
              { step: 3, title: "Open the APK file", desc: "Go to your Downloads folder and tap the .apk file to start installation." },
              { step: 4, title: "Install & Launch", desc: "Tap \"Install\" when prompted. Once done, open the IDZ app and log in with your account." },
            ].map((s) => (
              <div key={s.step} className="flex gap-3" data-testid={`install-step-${s.step}`}>
                <div className="shrink-0 w-7 h-7 rounded-full bg-teal-500/10 flex items-center justify-center text-xs font-bold text-teal-500">
                  {s.step}
                </div>
                <div>
                  <p className="text-sm font-semibold">{s.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
            <div className="pt-2 flex items-center gap-2 text-[11px] text-muted-foreground border-t">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              The APK is signed and safe to install. No root access required.
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
