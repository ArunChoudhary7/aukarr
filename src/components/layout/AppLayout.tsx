import { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { signOut } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { useTheme } from "@/theme/themeProvider";
import { motion, AnimatePresence } from "framer-motion";
import {
    Home, Compass, Activity, Ghost, ShoppingBag,
    Users, PackageSearch, User, Settings, Shield,
    Menu, LogOut, PlusSquare,
    MessageCircle, Sparkles, Palette,
    X, Bell, Search as SearchIcon, ChevronRight, Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PulseBeacon } from "./PulseBeacon";
import { CreatePostModal } from "@/components/feed/CreatePostModal";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";

interface AppLayoutProps {
    children: React.ReactNode;
    showNav?: boolean;
}

export function AppLayout({ children, showNav = true }: AppLayoutProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, profile } = useAuth();
    const { atmosphere, changeAtmosphere, isTitanium, atmospheres } = useTheme();
    const [isPostModalOpen, setIsPostModalOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [unreadMessages, setUnreadMessages] = useState(0);

    useEffect(() => {
        if (!user) return;
        const fetchUnread = async () => {
            const { count } = await supabase
                .from("direct_messages")
                .select("*", { count: "exact", head: true })
                .eq("is_read", false)
                .neq("sender_id", user.id);
            setUnreadMessages(count || 0);
        };
        fetchUnread();
        const channel = supabase
            .channel("messages-sync")
            .on("postgres_changes", { event: "*", schema: "public", table: "direct_messages" }, fetchUnread)
            .subscribe();
        return () => { supabase.removeChannel(channel); };
    }, [user]);

    const navItems = [
        { icon: Home, label: "Home", path: "/" },
        { icon: Compass, label: "Explore", path: "/explore" },
        { icon: Activity, label: "Activity", path: "/activity" },
        { icon: Ghost, label: "Secret Room", path: "/secret-room" },
        { icon: ShoppingBag, label: "Market", path: "/marketplace" },
        { icon: Users, label: "Circles", path: "/circles" },
        { icon: PackageSearch, label: "Lost & Found", path: "/lost-found" },
        { icon: User, label: "Profile", path: profile?.username ? `/profile/${profile.username}` : "/profile" },
    ];

    return (
        <div className={cn(
            "h-screen w-full flex overflow-hidden transition-colors duration-700",
            isTitanium ? "bg-[#fafafa] text-zinc-900" : "bg-[#050507] text-white"
        )}
            style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
        >
            {/* Atmosphere Background */}
            <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                <div className="absolute inset-0 atmosphere-layer slow-breath" />
            </div>

            {showNav && (
                <>
                    {/* ╔══════════════════════════════════════╗ */}
                    {/* ║       MOBILE TOP BAR                 ║ */}
                    {/* ╚══════════════════════════════════════╝ */}
                    <header className={cn(
                        "md:hidden fixed top-0 inset-x-0 z-50 flex items-center justify-between px-4 h-14 backdrop-blur-2xl border-b transition-colors",
                        isTitanium
                            ? "bg-white/80 border-zinc-200/60"
                            : "bg-[#050507]/70 border-white/[0.04]"
                    )}>
                        {/* Logo */}
                        <button onClick={() => navigate("/")} className="flex items-center gap-2.5 press">
                            <img src="/logo.svg" alt="AUConnect" className="w-8 h-8 rounded-xl shadow-lg shadow-violet-500/20" />
                        </button>

                        {/* Center: Pulse Beacon */}
                        <div className="flex-1 flex justify-center px-4">
                            <PulseBeacon />
                        </div>

                        {/* Right Actions */}
                        <div className="flex items-center gap-1">
                            <Button
                                variant="ghost" size="icon"
                                className={cn("rounded-xl h-9 w-9", isTitanium ? "text-zinc-500" : "text-white/40 hover:text-white")}
                                onClick={() => navigate("/messages")}
                            >
                                <div className="relative">
                                    <MessageCircle className="h-[18px] w-[18px]" />
                                    {unreadMessages > 0 && (
                                        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-primary rounded-full border border-background animate-pulse" />
                                    )}
                                </div>
                            </Button>
                            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                                <SheetTrigger asChild>
                                    <Button variant="ghost" size="icon" className={cn("rounded-xl h-9 w-9", isTitanium ? "text-zinc-600" : "text-white/50")}>
                                        <Menu className="h-[18px] w-[18px]" />
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="right" className={cn(
                                    "w-[85vw] max-w-sm border-none p-0 overflow-hidden",
                                    isTitanium ? "bg-white" : "bg-[#0a0a0c]/95 backdrop-blur-3xl"
                                )}>
                                    <div className="h-full flex flex-col">
                                        {/* Menu Header */}
                                        <div className="flex items-center justify-between p-6 pb-4">
                                            <div className="flex items-center gap-2.5">
                                                <img src="/logo.svg" alt="AUConnect" className="w-9 h-9 rounded-xl" />
                                                <span className="text-sm font-extrabold tracking-tight font-display theme-text">AUConnect</span>
                                            </div>
                                            <Button variant="ghost" size="icon" className={cn("rounded-xl h-8 w-8", isTitanium ? "text-zinc-400" : "text-white/30")} onClick={() => setIsMobileMenuOpen(false)}>
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>

                                        {/* Nav Links */}
                                        <nav className="flex-1 overflow-y-auto no-scrollbar px-3 py-2">
                                            <div className="space-y-0.5">
                                                {navItems.map((item, idx) => {
                                                    const isActive = location.pathname === item.path;
                                                    return (
                                                        <Link
                                                            key={idx}
                                                            to={item.path}
                                                            onClick={() => setIsMobileMenuOpen(false)}
                                                            className={cn(
                                                                "flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200 group",
                                                                isActive
                                                                    ? "bg-primary/10 text-primary"
                                                                    : isTitanium
                                                                        ? "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                                                                        : "text-white/40 hover:bg-white/[0.04] hover:text-white/80"
                                                            )}
                                                        >
                                                            <item.icon className="h-[18px] w-[18px]" />
                                                            <span className="text-[13px] font-semibold tracking-tight">{item.label}</span>
                                                            {isActive && (
                                                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                                                            )}
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        </nav>

                                        {/* Menu Footer */}
                                        <div className={cn("p-4 border-t", isTitanium ? "border-zinc-100" : "border-white/[0.04]")}>
                                            {/* Atmosphere Picker Inline */}
                                            <div className="mb-4">
                                                <span className={cn("text-[11px] font-semibold ml-2 mb-2.5 block", isTitanium ? "text-zinc-400" : "text-white/25")}>
                                                    Theme
                                                </span>
                                                <div className="flex items-center gap-1.5 px-2">
                                                    {atmospheres.map(theme => (
                                                        <button
                                                            key={theme.id}
                                                            onClick={() => changeAtmosphere(theme.id)}
                                                            className={cn(
                                                                "w-7 h-7 rounded-full transition-all duration-300 flex items-center justify-center relative",
                                                                atmosphere === theme.id ? "ring-2 ring-primary ring-offset-2 ring-offset-background scale-110" : "opacity-50 hover:opacity-100"
                                                            )}
                                                            style={{ backgroundColor: theme.color }}
                                                            title={theme.name}
                                                        >
                                                            {atmosphere === theme.id && (
                                                                <Check className="w-3 h-3 text-white drop-shadow-lg" strokeWidth={3} />
                                                            )}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <Button
                                                variant="ghost"
                                                className={cn(
                                                    "w-full justify-start gap-3 px-4 h-11 rounded-2xl transition-colors",
                                                    isTitanium ? "text-red-500 hover:bg-red-50" : "text-red-400 hover:bg-red-400/5"
                                                )}
                                                onClick={async () => { await signOut(); navigate("/landing"); }}
                                            >
                                                <LogOut className="h-4 w-4" />
                                                <span className="text-[13px] font-semibold">Sign Out</span>
                                            </Button>
                                        </div>
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>
                    </header>

                    {/* ╔══════════════════════════════════════╗ */}
                    {/* ║       DESKTOP SIDEBAR                ║ */}
                    {/* ╚══════════════════════════════════════╝ */}
                    <aside className="hidden md:flex flex-col w-[260px] h-screen fixed left-0 top-0 z-50 p-4">
                        <div className={cn(
                            "flex flex-col h-full rounded-3xl overflow-hidden transition-colors duration-500",
                            isTitanium
                                ? "bg-white border border-zinc-200/80 shadow-sm"
                                : "glass-panel"
                        )}>
                            {/* Brand */}
                            <div className="p-5 pb-4">
                                <button onClick={() => navigate("/")} className="flex items-center gap-3 group press">
                                    <img src="/logo.svg" alt="AUConnect" className="w-10 h-10 rounded-2xl shadow-lg shadow-violet-500/25 group-hover:shadow-violet-500/40 transition-shadow" />
                                    <div className="flex flex-col">
                                        <span className="text-[13px] font-extrabold tracking-tight font-display theme-text leading-none">Alliance</span>
                                        <span className={cn(
                                            "text-[10px] font-medium leading-none mt-0.5",
                                            isTitanium ? "text-zinc-400" : "text-white/25"
                                        )}>Connect</span>
                                    </div>
                                </button>
                            </div>

                            {/* Pulse Status */}
                            <div className="px-4 mb-2">
                                <PulseBeacon />
                            </div>

                            {/* Navigation */}
                            <nav className="flex-1 overflow-y-auto no-scrollbar px-3 py-2">
                                <div className="space-y-0.5">
                                    {navItems.map((item, idx) => {
                                        const isActive = location.pathname === item.path;
                                        return (
                                            <Link
                                                key={idx}
                                                to={item.path}
                                                className={cn(
                                                    "relative flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group",
                                                    isActive
                                                        ? isTitanium
                                                            ? "bg-zinc-100 text-zinc-900 font-semibold"
                                                            : "bg-white/[0.07] text-white font-semibold"
                                                        : isTitanium
                                                            ? "text-zinc-400 hover:bg-zinc-50 hover:text-zinc-700"
                                                            : "text-white/30 hover:bg-white/[0.03] hover:text-white/70"
                                                )}
                                            >
                                                <item.icon className={cn(
                                                    "h-[18px] w-[18px] transition-colors",
                                                    isActive && "text-primary"
                                                )} />
                                                <span className="text-[13px] tracking-tight">{item.label}</span>
                                                {isActive && (
                                                    <motion.div
                                                        layoutId="sidebar-indicator"
                                                        className="absolute right-3 w-1.5 h-1.5 rounded-full bg-primary"
                                                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                                                    />
                                                )}
                                            </Link>
                                        );
                                    })}
                                </div>
                            </nav>

                            {/* Bottom Actions */}
                            <div className={cn("p-3 space-y-1.5 border-t", isTitanium ? "border-zinc-100" : "border-white/[0.04]")}>
                                {/* Atmosphere Switcher */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button className={cn(
                                            "w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl transition-all group",
                                            isTitanium
                                                ? "hover:bg-zinc-50 text-zinc-400 hover:text-zinc-600"
                                                : "hover:bg-white/[0.03] text-white/25 hover:text-white/50"
                                        )}>
                                            <div
                                                className="w-4 h-4 rounded-full ring-1 ring-white/10 transition-transform group-hover:scale-110"
                                                style={{ backgroundColor: atmospheres.find(a => a.id === atmosphere)?.color }}
                                            />
                                            <span className="text-[13px] font-medium tracking-tight flex-1 text-left">
                                                {atmospheres.find(a => a.id === atmosphere)?.name}
                                            </span>
                                            <Palette className="h-3.5 w-3.5 opacity-0 group-hover:opacity-50 transition-opacity" />
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        side="right" align="end" sideOffset={12}
                                        className={cn(
                                            "rounded-2xl p-2 w-52 border backdrop-blur-2xl",
                                            isTitanium
                                                ? "bg-white border-zinc-200 text-zinc-900 shadow-lg"
                                                : "bg-[#0e0e10]/95 border-white/[0.06] text-white shadow-2xl"
                                        )}
                                    >
                                        <DropdownMenuLabel className={cn("text-[11px] font-semibold px-3 py-1.5", isTitanium ? "text-zinc-400" : "text-white/30")}>
                                            Theme
                                        </DropdownMenuLabel>
                                        <DropdownMenuSeparator className={isTitanium ? "bg-zinc-100" : "bg-white/[0.04]"} />
                                        {atmospheres.map((theme) => (
                                            <DropdownMenuItem
                                                key={theme.id}
                                                onClick={() => changeAtmosphere(theme.id)}
                                                className={cn(
                                                    "flex items-center gap-3 rounded-xl py-2.5 px-3 cursor-pointer transition-colors",
                                                    isTitanium ? "focus:bg-zinc-100" : "focus:bg-white/[0.06]"
                                                )}
                                            >
                                                <div
                                                    className="h-3.5 w-3.5 rounded-full flex items-center justify-center"
                                                    style={{
                                                        backgroundColor: theme.color,
                                                        boxShadow: atmosphere === theme.id ? `0 0 10px -1px ${theme.color}` : "none"
                                                    }}
                                                >
                                                    {atmosphere === theme.id && (
                                                        <Check className="w-2 h-2 text-white drop-shadow" strokeWidth={3} />
                                                    )}
                                                </div>
                                                <span className="text-[13px] font-medium flex-1">{theme.name}</span>
                                                <span className={cn("text-[11px]", isTitanium ? "text-zinc-400" : "text-white/20")}>
                                                    {theme.description}
                                                </span>
                                            </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                {/* Settings */}
                                <button
                                    onClick={() => navigate("/settings")}
                                    className={cn(
                                        "w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl transition-all group",
                                        isTitanium
                                            ? "hover:bg-zinc-50 text-zinc-400 hover:text-zinc-600"
                                            : "hover:bg-white/[0.03] text-white/25 hover:text-white/50"
                                    )}
                                >
                                    <Settings className="h-[18px] w-[18px] group-hover:rotate-45 transition-transform duration-500" />
                                    <span className="text-[13px] font-medium tracking-tight">Settings</span>
                                </button>

                                {/* Create Post CTA */}
                                <Button
                                    onClick={() => setIsPostModalOpen(true)}
                                    className={cn(
                                        "w-full h-11 rounded-2xl font-semibold text-[13px] shadow-lg transition-all press",
                                        isTitanium
                                            ? "bg-zinc-900 text-white hover:bg-zinc-800 shadow-zinc-900/20"
                                            : "bg-white text-black hover:bg-white/90 shadow-white/10"
                                    )}
                                >
                                    <PlusSquare className="h-4 w-4 mr-2" />
                                    Create Post
                                </Button>
                            </div>
                        </div>
                    </aside>
                </>
            )}

            {/* ╔══════════════════════════════════════╗ */}
            {/* ║       MAIN CONTENT AREA              ║ */}
            {/* ╚══════════════════════════════════════╝ */}
            <main
                id="main-scroll-area"
                className={cn(
                    "flex-1 overflow-y-auto scroll-smooth scrollbar-hide z-10 transition-all",
                    showNav ? "md:pl-[260px] pt-14 md:pt-0 pb-24 md:pb-0" : ""
                )}
            >
                <div className="w-full max-w-3xl mx-auto px-4 md:px-8 pt-6 md:pt-8 pb-12">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={location.pathname}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                        >
                            {children}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>

            {/* ╔══════════════════════════════════════╗ */}
            {/* ║       MOBILE BOTTOM BAR              ║ */}
            {/* ╚══════════════════════════════════════╝ */}
            {showNav && (
                <nav className={cn(
                    "md:hidden fixed bottom-0 inset-x-0 z-50 backdrop-blur-2xl border-t pb-safe transition-colors",
                    isTitanium
                        ? "bg-white/90 border-zinc-200/60"
                        : "bg-[#050507]/80 border-white/[0.04]"
                )}>
                    <div className="flex items-center justify-around h-16 px-2 max-w-md mx-auto">
                        {[
                            { icon: Home, path: "/" },
                            { icon: Compass, path: "/explore" },
                            { icon: PlusSquare, action: () => setIsPostModalOpen(true), primary: true },
                            { icon: Activity, path: "/activity" },
                            { icon: User, path: profile?.username ? `/profile/${profile.username}` : "/profile" },
                        ].map((item, idx) => {
                            const isActive = !item.primary && location.pathname === item.path;
                            return (
                                <button
                                    key={idx}
                                    onClick={item.action || (() => navigate(item.path!))}
                                    className={cn(
                                        "relative flex flex-col items-center justify-center transition-all press",
                                        item.primary
                                            ? "w-12 h-12 rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                                            : cn(
                                                "w-14 h-14",
                                                isActive
                                                    ? "text-primary"
                                                    : isTitanium ? "text-zinc-400" : "text-white/30"
                                            )
                                    )}
                                >
                                    <item.icon className={cn(
                                        item.primary ? "h-5 w-5" : "h-[20px] w-[20px]",
                                        isActive && "scale-110"
                                    )} />
                                    {isActive && (
                                        <motion.div
                                            layoutId="mobile-tab-dot"
                                            className="absolute -bottom-0.5 w-1 h-1 rounded-full bg-primary"
                                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </nav>
            )}

            <CreatePostModal
                open={isPostModalOpen}
                onOpenChange={setIsPostModalOpen}
            />
        </div>
    );
}
