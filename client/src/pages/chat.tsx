import { useState, useEffect, useRef } from "react";
import { useLocation, useSearch } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme-context";
import { Chats } from "@/lib/firestore";
import type { ChatData, ChatMessage } from "@shared/schema";
import {
  Send, MessageCircle, Plus, Loader2, Image as ImageIcon,
  FileText, X, ShieldCheck, CheckCheck, Zap, Megaphone, Ban, TrendingUp,
  PauseCircle, Gem, CreditCard, LogIn, ArrowUpCircle, HelpCircle,
  Headphones, Clock, Sparkles, MessageSquarePlus, Paperclip,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const QUICK_ISSUES = [
  { label: "Leads Problems", icon: Megaphone, color: "#0D9488", gradient: "linear-gradient(135deg, #0D9488 0%, #065F5B 100%)" },
  { label: "Ads Banned", icon: Ban, color: "#EF4444", gradient: "linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)" },
  { label: "Lead Cost Too High", icon: TrendingUp, color: "#F59E0B", gradient: "linear-gradient(135deg, #F59E0B 0%, #B45309 100%)" },
  { label: "Campaign Not Spending", icon: PauseCircle, color: "#8B5CF6", gradient: "linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)" },
  { label: "Subscription Not Activated", icon: Gem, color: "#F97316", gradient: "linear-gradient(135deg, #F97316 0%, #C2410C 100%)" },
  { label: "Payment Issue", icon: CreditCard, color: "#EC4899", gradient: "linear-gradient(135deg, #EC4899 0%, #BE185D 100%)" },
  { label: "App Login Issue", icon: LogIn, color: "#6366F1", gradient: "linear-gradient(135deg, #6366F1 0%, #4338CA 100%)" },
  { label: "Withdrawal Query", icon: ArrowUpCircle, color: "#14B8A6", gradient: "linear-gradient(135deg, #14B8A6 0%, #0F766E 100%)" },
  { label: "Other Issue", icon: HelpCircle, color: "#64748B", gradient: "linear-gradient(135deg, #64748B 0%, #475569 100%)" },
];

function TypingIndicator({ isDark }: { isDark: boolean }) {
  return (
    <div className="flex justify-start">
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center mr-2 mt-1 flex-shrink-0"
        style={{ background: isDark ? "rgba(20,184,166,0.15)" : "rgba(20,184,166,0.1)", border: `1px solid ${isDark ? "rgba(20,184,166,0.2)" : "rgba(20,184,166,0.15)"}` }}
      >
        <ShieldCheck className="w-3.5 h-3.5" style={{ color: "#0d9488" }} />
      </div>
      <div
        className="rounded-2xl px-5 py-3.5"
        style={{
          background: isDark ? "#111d30" : "#f1f5f9",
          border: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
          borderBottomLeftRadius: "6px",
        }}
      >
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: "0ms", animationDuration: "1.2s" }} />
          <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: "200ms", animationDuration: "1.2s" }} />
          <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: "400ms", animationDuration: "1.2s" }} />
        </div>
      </div>
    </div>
  );
}

const CSS = `
@keyframes msgSlideIn { from { opacity:0; transform:translateY(12px) } to { opacity:1; transform:translateY(0) } }
.msg-animate { animation: msgSlideIn 0.3s ease-out forwards }
@keyframes fadeScale { from { opacity:0; transform:scale(0.95) } to { opacity:1; transform:scale(1) } }
.fade-scale { animation: fadeScale 0.4s ease-out forwards }
@keyframes quickIn { from { opacity:0; transform:translateY(8px) scale(0.97) } to { opacity:1; transform:translateY(0) scale(1) } }
.quick-animate { animation: quickIn 0.35s ease-out forwards }
.quick-btn { transition: all 0.25s cubic-bezier(0.4,0,0.2,1) }
.quick-btn:hover { transform: translateY(-2px) scale(1.02) }
.quick-btn:active { transform: translateY(0) scale(0.98) }
.send-btn { transition: all 0.2s cubic-bezier(0.4,0,0.2,1) }
.send-btn:hover:not(:disabled) { transform: scale(1.08) }
.send-btn:active:not(:disabled) { transform: scale(0.95) }
.attach-btn { transition: all 0.2s ease }
.attach-btn:hover { transform: rotate(-15deg) scale(1.1) }
@keyframes fadeUp { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:translateY(0) } }
.fade-up { animation: fadeUp 0.45s ease-out forwards }
.chat-row { transition: all 0.25s cubic-bezier(0.4,0,0.2,1) }
.chat-row:hover { transform: translateY(-1px) }
.chat-row:active { transform: translateY(0) scale(0.99) }
.new-chat-btn { transition: all 0.25s cubic-bezier(0.4,0,0.2,1) }
.new-chat-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 24px rgba(13,148,136,0.25) !important }
.new-chat-btn:active { transform: translateY(0) scale(0.97) }
`;

export default function ChatPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const chatIdParam = params.get("chatId");
  const orderChat = params.get("orderChat");
  const orderId = params.get("orderId");
  const orderService = params.get("orderService");
  const orderPlan = params.get("orderPlan");

  const [chats, setChats] = useState<ChatData[]>([]);
  const [selectedChat, setSelectedChat] = useState<string | null>(chatIdParam);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showQuickIssues, setShowQuickIssues] = useState(false);
  const [isNewChat, setIsNewChat] = useState(false);
  const [creatingChat, setCreatingChat] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showTyping, setShowTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const orderChatHandled = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const c = {
    pageBg: isDark ? "#080f1c" : "#f8fafc",
    headerBg: isDark ? "linear-gradient(180deg, #0e1a2e 0%, #0c1525 100%)" : "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
    headerBorder: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
    cardBg: isDark ? "#0e1a2e" : "#ffffff",
    cardBgAlt: isDark ? "#111d30" : "#f1f5f9",
    cardBorder: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
    cardHoverBorder: isDark ? "rgba(20,184,166,0.15)" : "rgba(20,184,166,0.25)",
    inputBg: isDark ? "#111d30" : "#f1f5f9",
    inputBorder: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)",
    inputFocusBorder: isDark ? "rgba(20,184,166,0.3)" : "rgba(20,184,166,0.4)",
    textPrimary: isDark ? "#ffffff" : "#0f172a",
    textSecondary: isDark ? "rgba(255,255,255,0.4)" : "#64748b",
    textMuted: isDark ? "rgba(255,255,255,0.25)" : "#94a3b8",
    textLabel: isDark ? "rgba(255,255,255,0.3)" : "#94a3b8",
    teal: "#0d9488",
    tealLight: "#2dd4bf",
    tealText: isDark ? "#2dd4bf" : "#0d9488",
    msgAdminBg: isDark ? "#111d30" : "#f1f5f9",
    msgAdminBorder: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
    msgTimeDark: isDark ? "rgba(255,255,255,0.2)" : "#94a3b8",
    statusOpenBg: isDark ? "rgba(16,185,129,0.1)" : "rgba(16,185,129,0.08)",
    statusOpenBorder: isDark ? "rgba(16,185,129,0.2)" : "rgba(16,185,129,0.2)",
    statusOpenText: isDark ? "#34d399" : "#059669",
    attachIcon: isDark ? "rgba(255,255,255,0.35)" : "#94a3b8",
    placeholderColor: isDark ? "#475569" : "#94a3b8",
  };

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    setLoading(true);
    const unsub = Chats.onUserChatsSnapshot(user.id, (data) => {
      setChats(data);
      setLoading(false);
      if (chatIdParam && !selectedChat) setSelectedChat(chatIdParam);
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (orderChat === "true" && orderService && user && !selectedChat && !loading && !orderChatHandled.current) {
      orderChatHandled.current = true;
      const category = orderService.includes("Meta") ? "Meta Ads Problems" : "Premium App Subscription";
      const issueType = `Order #${orderId} - ${orderPlan}`;
      const existingChat = chats.find((ch) => ch.issueType === issueType && ch.status === "open");
      if (existingChat) { setSelectedChat(existingChat.chatId); setIsNewChat(false); }
      else startChat(category, issueType);
    }
  }, [orderChat, orderId, user, loading, chats]);

  useEffect(() => {
    if (!selectedChat) return;
    const unsub = Chats.onMessagesSnapshot(selectedChat, (msgs) => {
      setMessages((prev) => { const temps = prev.filter((m) => m.messageId.startsWith("temp_")); return temps.length ? [...msgs, ...temps] : msgs; });
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    });
    Chats.markRead(selectedChat, "user").catch(() => {});
    return unsub;
  }, [selectedChat]);

  async function startChat(category: string, issueType: string) {
    if (!user) return;
    setCreatingChat(true);
    setShowTyping(true);
    try {
      const data = await Chats.create(user.id, user.name || user.email || "User", category, issueType);
      setSelectedChat(data.chat.chatId);
      setMessages(data.messages);
      setIsNewChat(false);
      setShowQuickIssues(false);
    } catch (err) {
      console.error("Failed to create chat:", err);
      toast({ title: "Error", description: "Failed to create chat. Please try again.", variant: "destructive" });
    } finally { setCreatingChat(false); setShowTyping(false); }
  }

  function handleQuickIssue(issue: string) {
    const category = issue.includes("Lead") || issue.includes("Campaign") || issue.includes("Ads") ? "Meta Ads Problems"
      : issue.includes("Subscription") || issue.includes("App login") || issue.includes("Payment") ? "Premium App Subscription" : "General Support";
    startChat(category, issue);
  }

  function startNewChat() { setIsNewChat(true); setSelectedChat(null); setMessages([]); setShowQuickIssues(true); }

  async function handleSend() {
    if (!newMessage.trim() || sending) return;
    const text = newMessage.trim();
    setNewMessage("");
    if (isNewChat && !selectedChat) { startChat("General Support", text); return; }
    if (!selectedChat || !user) return;
    setSending(true);
    const tempId = `temp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const optimisticMsg: ChatMessage = { messageId: tempId, chatId: selectedChat, sender: "user", message: text, timestamp: new Date().toISOString(), status: "sent" };
    setMessages((prev) => [...prev, optimisticMsg]);
    try { await Chats.sendMessage(selectedChat, "user", text); setMessages((prev) => prev.filter((m) => m.messageId !== tempId)); }
    catch { setMessages((prev) => prev.filter((m) => m.messageId !== tempId)); toast({ title: "Error", description: "Failed to send message.", variant: "destructive" }); }
    finally { setSending(false); }
  }

  async function handleImageUpload() {
    const currentChatId = selectedChat;
    const input = document.createElement("input");
    input.type = "file"; input.accept = "image/*";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const imageUri = ev.target?.result as string;
        if (isNewChat && !currentChatId) {
          if (!user) return;
          setCreatingChat(true);
          try { const data = await Chats.create(user.id, user.name || "User", "General Support", "Photo attachment"); setSelectedChat(data.chat.chatId); setMessages(data.messages); setIsNewChat(false); setShowQuickIssues(false); await Chats.sendMessage(data.chat.chatId, "user", "", { imageUri, fileName: "Photo", fileType: "image" }); }
          finally { setCreatingChat(false); }
          return;
        }
        if (!currentChatId) return;
        const tempId = `temp_${Date.now()}`;
        const optimisticImg: ChatMessage = { messageId: tempId, chatId: currentChatId, sender: "user", message: "", timestamp: new Date().toISOString(), status: "sent", imageUri, fileName: "Photo", fileType: "image" };
        setMessages((prev) => [...prev, optimisticImg]);
        try { await Chats.sendMessage(currentChatId, "user", "", { imageUri, fileName: "Photo", fileType: "image" }); setMessages((prev) => prev.filter((m) => m.messageId !== tempId)); }
        catch { setMessages((prev) => prev.filter((m) => m.messageId !== tempId)); toast({ title: "Error", description: "Could not send image.", variant: "destructive" }); }
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  function formatTime(iso: string | Date | null) {
    if (!iso) return "";
    const d = new Date(iso); const now = new Date(); const diff = now.getTime() - d.getTime();
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }

  function formatMessageTime(iso: string) {
    return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  }

  useEffect(() => { if (!user && !authLoading) navigate("/auth"); }, [user, authLoading, navigate]);

  if (!user) return <div className="flex justify-center py-12" style={{ background: c.pageBg }}><Loader2 className="w-8 h-8 animate-spin text-teal-500" /></div>;

  const openChats = chats.filter((ch) => ch.status === "open");
  const closedChats = chats.filter((ch) => ch.status !== "open");

  if (selectedChat || (isNewChat && showQuickIssues)) {
    const currentChat = chats.find((ch) => ch.chatId === selectedChat);
    return (
      <div className="flex flex-col h-[calc(100vh-64px)] -mx-4 -my-8 md:-mx-6 lg:-mx-8" style={{ background: c.pageBg }} data-testid="chat-conversation">
        <style>{CSS}</style>

        <div
          className="flex items-center gap-3 px-4 sm:px-5 py-3.5"
          style={{ background: c.headerBg, borderBottom: `1px solid ${c.headerBorder}` }}
        >
          <div className="relative">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{
                background: isDark ? "linear-gradient(135deg, rgba(20,184,166,0.15) 0%, rgba(20,184,166,0.08) 100%)" : "linear-gradient(135deg, rgba(20,184,166,0.12) 0%, rgba(20,184,166,0.06) 100%)",
                border: `1px solid ${isDark ? "rgba(20,184,166,0.2)" : "rgba(20,184,166,0.2)"}`,
              }}
            >
              <Headphones className="w-5 h-5" style={{ color: c.tealText }} />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2" style={{ borderColor: isDark ? "#0c1525" : "#ffffff" }} />
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="font-semibold text-[15px] truncate" style={{ color: c.textPrimary, letterSpacing: "-0.01em" }}>
              {isNewChat ? "New Conversation" : currentChat?.issueType || currentChat?.issueCategory || "Support Chat"}
            </h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[11px]" style={{ color: c.tealText }}>Online</span>
              <span className="text-[11px]" style={{ color: c.textMuted }}>•</span>
              <span className="text-[11px]" style={{ color: c.textSecondary }}>Typically replies in minutes</span>
            </div>
          </div>

          {currentChat && (
            <div
              className="px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
              style={{
                background: currentChat.status === "open" ? c.statusOpenBg : (isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"),
                border: `1px solid ${currentChat.status === "open" ? c.statusOpenBorder : c.cardBorder}`,
                color: currentChat.status === "open" ? c.statusOpenText : c.textSecondary,
              }}
              data-testid="badge-chat-status"
            >
              {currentChat.status}
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 sm:px-5 py-5 space-y-4" style={{ background: c.pageBg }}>
          {isNewChat && messages.length === 0 && !creatingChat && (
            <div className="flex flex-col items-center justify-center h-full text-center px-4 fade-scale">
              <div className="relative mb-6">
                <div
                  className="w-24 h-24 rounded-3xl flex items-center justify-center"
                  style={{
                    background: isDark ? "linear-gradient(135deg, rgba(20,184,166,0.12) 0%, rgba(20,184,166,0.04) 100%)" : "linear-gradient(135deg, rgba(20,184,166,0.1) 0%, rgba(20,184,166,0.04) 100%)",
                    border: `1px solid ${isDark ? "rgba(20,184,166,0.15)" : "rgba(20,184,166,0.15)"}`,
                    boxShadow: isDark ? "0 0 60px rgba(20,184,166,0.06)" : "0 4px 24px rgba(20,184,166,0.08)",
                  }}
                >
                  <MessageCircle className="w-10 h-10" style={{ color: c.tealText }} />
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)" }}>
                  <Plus className="w-3 h-3 text-white" />
                </div>
              </div>

              <h3 className="font-bold text-2xl mb-2" style={{ color: c.textPrimary, letterSpacing: "-0.025em" }}>How can we help?</h3>
              <p className="text-sm mb-10 max-w-xs" style={{ color: c.textSecondary, lineHeight: "1.6" }}>
                Pick a topic below to get started, or type your message directly
              </p>

              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)" }}>
                  <Zap className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: c.textLabel }}>Quick Select</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-w-lg w-full">
                {QUICK_ISSUES.map((issue, i) => {
                  const Icon = issue.icon;
                  return (
                    <button
                      key={issue.label}
                      onClick={() => handleQuickIssue(issue.label)}
                      className="quick-btn quick-animate flex items-center gap-2.5 px-3.5 py-3 rounded-2xl text-left group"
                      style={{
                        background: c.cardBgAlt,
                        border: `1px solid ${c.cardBorder}`,
                        animationDelay: `${i * 50}ms`,
                        animationFillMode: "both",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = `${issue.color}40`; e.currentTarget.style.boxShadow = `0 4px 20px ${issue.color}15`; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = c.cardBorder; e.currentTarget.style.boxShadow = "none"; }}
                      data-testid={`button-quick-${issue.label.slice(0, 15).replace(/\s/g, "-").toLowerCase()}`}
                    >
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: issue.gradient, boxShadow: `0 2px 8px ${issue.color}30` }}
                      >
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-[13px] font-medium leading-tight" style={{ color: isDark ? "rgba(255,255,255,0.75)" : "#334155" }}>{issue.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {creatingChat && (
            <div className="flex flex-col items-center justify-center h-full gap-3 fade-scale">
              <Loader2 className="w-7 h-7 animate-spin text-teal-500" />
              <p className="text-sm" style={{ color: c.textSecondary }}>Starting conversation...</p>
            </div>
          )}

          {!isNewChat && messages.length === 0 && !creatingChat && (
            <div className="text-center py-12 fade-scale">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: c.cardBgAlt, border: `1px solid ${c.cardBorder}` }}>
                <MessageCircle className="w-7 h-7" style={{ color: c.textMuted }} />
              </div>
              <p className="text-sm font-medium" style={{ color: c.textPrimary }}>No messages yet</p>
              <p className="text-xs mt-1" style={{ color: c.textSecondary }}>Send a message to start the conversation</p>
            </div>
          )}

          {messages.map((msg, idx) => {
            const isMe = msg.sender === "user";
            return (
              <div key={msg.messageId} className={`flex ${isMe ? "justify-end" : "justify-start"} msg-animate`} style={{ animationDelay: `${Math.min(idx * 30, 200)}ms` }}>
                {!isMe && (
                  <div className="flex flex-col items-center mr-2.5 mt-1 flex-shrink-0 gap-1">
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center"
                      style={{
                        background: isDark ? "linear-gradient(135deg, rgba(20,184,166,0.2) 0%, rgba(20,184,166,0.08) 100%)" : "linear-gradient(135deg, rgba(20,184,166,0.12) 0%, rgba(20,184,166,0.06) 100%)",
                        border: `1px solid ${isDark ? "rgba(20,184,166,0.2)" : "rgba(20,184,166,0.15)"}`,
                      }}
                    >
                      <ShieldCheck className="w-4 h-4" style={{ color: c.tealText }} />
                    </div>
                  </div>
                )}
                <div className={`max-w-[78%] ${isMe ? "sm:max-w-[65%]" : "sm:max-w-[70%]"}`}>
                  {!isMe && (
                    <div className="flex items-center gap-1.5 mb-1.5 ml-1">
                      <span className="text-[10px] font-bold tracking-[0.12em]" style={{ color: c.tealText }}>SUPPORT TEAM</span>
                    </div>
                  )}
                  <div
                    className="rounded-2xl px-4 py-3"
                    style={isMe ? {
                      background: "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)",
                      borderBottomRightRadius: "6px",
                      color: "#fff",
                      boxShadow: "0 2px 12px rgba(13,148,136,0.2)",
                    } : {
                      background: c.msgAdminBg,
                      border: `1px solid ${c.msgAdminBorder}`,
                      borderBottomLeftRadius: "6px",
                      color: c.textPrimary,
                    }}
                  >
                    {msg.imageUri && (
                      <img src={msg.imageUri} alt="" className="w-52 h-52 object-cover rounded-xl mb-2 cursor-pointer transition-transform hover:scale-[1.02]" onClick={() => setPreviewImage(msg.imageUri!)} />
                    )}
                    {msg.fileName && !msg.imageUri && (
                      <div className="flex items-center gap-2 py-1.5 mb-1 px-3 rounded-lg" style={{ background: isMe ? "rgba(255,255,255,0.1)" : (isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)") }}>
                        <FileText className="w-4 h-4" style={{ color: isMe ? "#fff" : c.tealText }} />
                        <span className="text-xs font-medium" style={{ color: isMe ? "#fff" : c.tealText }}>{msg.fileName}</span>
                      </div>
                    )}
                    {msg.message && <p className="text-[14px] whitespace-pre-wrap leading-relaxed">{msg.message}</p>}
                    <div className="flex items-center justify-end gap-1.5 mt-1.5">
                      <p className="text-[10px]" style={{ color: isMe ? "rgba(255,255,255,0.5)" : c.msgTimeDark }}>{formatMessageTime(msg.timestamp)}</p>
                      {isMe && <CheckCheck className="w-3.5 h-3.5" style={{ color: msg.status === "seen" ? "#6ee7b7" : "rgba(255,255,255,0.3)" }} />}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {showTyping && <TypingIndicator isDark={isDark} />}
          <div ref={messagesEndRef} />
        </div>

        <div className="px-3 sm:px-4 py-3" style={{ background: c.headerBg, borderTop: `1px solid ${c.headerBorder}` }}>
          <div
            className="flex items-center gap-2.5 rounded-2xl px-2 py-1"
            style={{ background: c.inputBg, border: `1px solid ${c.inputBorder}`, transition: "border-color 0.2s ease" }}
            onClick={() => inputRef.current?.focus()}
          >
            <button onClick={(e) => { e.stopPropagation(); handleImageUpload(); }} className="attach-btn w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" data-testid="button-attach-image">
              <Paperclip className="w-[18px] h-[18px]" style={{ color: c.attachIcon }} />
            </button>
            <input
              ref={inputRef}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={isNewChat && !selectedChat ? "Describe your issue..." : "Type a message..."}
              className="flex-1 h-10 bg-transparent text-[14px] outline-none"
              style={{ color: c.textPrimary }}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              data-testid="input-chat-message"
            />
            <button
              onClick={handleSend}
              disabled={!newMessage.trim() || sending}
              className="send-btn w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 disabled:opacity-25"
              style={{
                background: newMessage.trim() ? "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)" : "transparent",
                boxShadow: newMessage.trim() ? "0 2px 10px rgba(13,148,136,0.25)" : "none",
              }}
              data-testid="button-send-message"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Send className="w-4 h-4" style={{ color: newMessage.trim() ? "#fff" : c.attachIcon }} />}
            </button>
          </div>
        </div>

        {previewImage && (
          <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center fade-scale" onClick={() => setPreviewImage(null)}>
            <button className="absolute top-5 right-5 w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.1)" }} onClick={() => setPreviewImage(null)} data-testid="button-close-preview">
              <X className="w-5 h-5 text-white" />
            </button>
            <img src={previewImage} alt="" className="max-w-full max-h-[75vh] object-contain rounded-2xl" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-full -mx-4 -my-8 md:-mx-6 lg:-mx-8 overflow-y-auto no-scrollbar" style={{ background: c.pageBg }} data-testid="chat-list">
      <style>{CSS}</style>
      <div className="max-w-2xl mx-auto p-4 md:p-6 lg:p-8 space-y-6">
        <div className="flex items-center justify-between gap-3 fade-up">
          <div>
            <h1 className="text-xl font-bold" style={{ color: c.textPrimary, letterSpacing: "-0.02em" }}>Support Chat</h1>
            <p className="text-xs mt-0.5" style={{ color: c.textSecondary }}>Get help from our support team</p>
          </div>
          <button
            onClick={startNewChat}
            className="new-chat-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold"
            style={{ background: "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)", border: "1px solid rgba(20,184,166,0.3)", color: "#fff", boxShadow: "0 2px 12px rgba(20,184,166,0.15)" }}
            data-testid="button-new-chat"
          >
            <MessageSquarePlus className="w-4 h-4" /> New Chat
          </button>
        </div>

        <div
          className="rounded-2xl p-5 sm:p-6 fade-up"
          style={{ background: c.cardBg, border: `1px solid ${c.cardBorder}`, animationDelay: "80ms", animationFillMode: "both", boxShadow: isDark ? "none" : "0 1px 4px rgba(0,0,0,0.04)" }}
        >
          <div className="flex items-center justify-center gap-8 sm:gap-12 flex-wrap">
            {[
              { icon: Headphones, label: "Live Support", gradient: "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)" },
              { icon: Clock, label: "Fast Response", gradient: "linear-gradient(135deg, #6366F1 0%, #4338CA 100%)" },
              { icon: Sparkles, label: "Expert Help", gradient: "linear-gradient(135deg, #F59E0B 0%, #B45309 100%)" },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-2.5">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: item.gradient }}>
                  <item.icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-[11px] font-semibold" style={{ color: c.textSecondary }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="w-7 h-7 animate-spin text-teal-500" />
            <p className="text-xs" style={{ color: c.textSecondary }}>Loading conversations...</p>
          </div>
        ) : (
          <>
            {chats.length > 0 ? (
              <div className="space-y-5">
                {openChats.length > 0 && (
                  <div className="fade-up" style={{ animationDelay: "160ms", animationFillMode: "both" }}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span className="text-[11px] font-bold uppercase tracking-[0.15em]" style={{ color: c.textLabel }}>Active</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: c.statusOpenBg, color: c.statusOpenText, border: `1px solid ${c.statusOpenBorder}` }}>{openChats.length}</span>
                    </div>
                    <div className="space-y-2">
                      {openChats.map((chat, i) => <ChatRow key={chat.chatId} chat={chat} index={i} onClick={() => { setSelectedChat(chat.chatId); setIsNewChat(false); }} formatTime={formatTime} isDark={isDark} c={c} />)}
                    </div>
                  </div>
                )}
                {closedChats.length > 0 && (
                  <div className="fade-up" style={{ animationDelay: "240ms", animationFillMode: "both" }}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2 h-2 rounded-full" style={{ background: c.textMuted }} />
                      <span className="text-[11px] font-bold uppercase tracking-[0.15em]" style={{ color: c.textMuted }}>Resolved</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)", color: c.textSecondary, border: `1px solid ${c.cardBorder}` }}>{closedChats.length}</span>
                    </div>
                    <div className="space-y-2">
                      {closedChats.map((chat, i) => <ChatRow key={chat.chatId} chat={chat} index={i} onClick={() => { setSelectedChat(chat.chatId); setIsNewChat(false); }} formatTime={formatTime} isDark={isDark} c={c} />)}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl p-10 text-center fade-up" style={{ background: c.cardBg, border: `1px solid ${c.cardBorder}`, animationDelay: "160ms", animationFillMode: "both" }}>
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: c.cardBgAlt, border: `1px solid ${c.cardBorder}` }}>
                  <MessageCircle className="w-7 h-7" style={{ color: c.textMuted }} />
                </div>
                <p className="text-sm font-semibold" style={{ color: c.textPrimary }}>No conversations yet</p>
                <p className="text-xs mt-1" style={{ color: c.textSecondary }}>Start a new chat to get help from our team</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ChatRow({ chat, onClick, formatTime, index, isDark, c }: { chat: ChatData; onClick: () => void; formatTime: (iso: string | Date | null) => string; index: number; isDark: boolean; c: Record<string, string> }) {
  const isOpen = chat.status === "open";
  const isMeta = chat.issueCategory?.includes("Meta");
  const iconGradient = isMeta ? "linear-gradient(135deg, #F97316 0%, #C2410C 100%)" : "linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)";
  const iconShadow = isMeta ? "rgba(249,115,22,0.2)" : "rgba(139,92,246,0.2)";

  return (
    <button
      onClick={onClick}
      className="chat-row w-full flex items-center gap-3.5 p-4 rounded-2xl text-left"
      style={{ background: c.cardBg, border: `1px solid ${c.cardBorder}`, boxShadow: isDark ? "none" : "0 1px 3px rgba(0,0,0,0.04)" }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = c.cardHoverBorder; e.currentTarget.style.boxShadow = isDark ? "0 4px 20px rgba(0,0,0,0.2)" : "0 4px 16px rgba(0,0,0,0.06)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = c.cardBorder; e.currentTarget.style.boxShadow = isDark ? "none" : "0 1px 3px rgba(0,0,0,0.04)"; }}
      data-testid={`chat-item-${chat.chatId}`}
    >
      <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: iconGradient, boxShadow: `0 3px 10px ${iconShadow}` }}>
        {isMeta ? <Megaphone className="w-5 h-5 text-white" /> : <Gem className="w-5 h-5 text-white" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="font-semibold text-sm truncate" style={{ color: c.textPrimary }}>{chat.issueType || chat.issueCategory || "Support Chat"}</p>
          <div
            className="flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold flex-shrink-0"
            style={{
              background: isOpen ? c.statusOpenBg : (isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)"),
              border: `1px solid ${isOpen ? c.statusOpenBorder : c.cardBorder}`,
              color: isOpen ? c.statusOpenText : c.textSecondary,
            }}
          >
            <div className={`w-1.5 h-1.5 rounded-full ${isOpen ? "bg-emerald-400" : ""}`} style={!isOpen ? { background: c.textMuted } : {}} />
            {chat.status}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 mt-1">
          <p className="text-xs truncate" style={{ color: c.textSecondary }}>{chat.issueCategory}</p>
          <p className="text-[10px] flex-shrink-0" style={{ color: c.textMuted }}>{formatTime(chat.updatedAt || chat.createdAt)}</p>
        </div>
      </div>
      {(chat.unreadUser || 0) > 0 && (
        <span className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0" style={{ background: "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)", boxShadow: "0 2px 8px rgba(13,148,136,0.3)" }} data-testid={`badge-unread-${chat.chatId}`}>
          {chat.unreadUser}
        </span>
      )}
    </button>
  );
}
