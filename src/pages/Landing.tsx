import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Users, Sparkles, Zap, Eye, ShoppingBag,
    Menu, X, ArrowRight, Shield, MessageCircle,
    Star, ChevronRight
} from "lucide-react";

const FEATURES = [
    {
        icon: <Users className="w-5 h-5" />,
        title: "Circles",
        description: "Find your tribe. Join coding clubs, art collectives, or sports teams.",
        color: "from-violet-500/20 to-violet-500/5 border-violet-500/10",
        iconBg: "bg-violet-500/15 text-violet-400",
        span: "md:col-span-2 lg:col-span-3",
    },
    {
        icon: <Sparkles className="w-5 h-5" />,
        title: "AI Smart Feed",
        description: "Gemini-powered insights tailored to your AU journey.",
        color: "from-cyan-500/20 to-cyan-500/5 border-cyan-500/10",
        iconBg: "bg-cyan-500/15 text-cyan-400",
        span: "md:col-span-2 lg:col-span-3",
    },
    {
        icon: <Eye className="w-5 h-5" />,
        title: "Secret Room",
        description: "Anonymous confessions and campus debates. Zero judgment.",
        color: "from-rose-500/20 to-rose-500/5 border-rose-500/10",
        iconBg: "bg-rose-500/15 text-rose-400",
        span: "md:col-span-2",
    },
    {
        icon: <ShoppingBag className="w-5 h-5" />,
        title: "Marketplace",
        description: "Buy and sell textbooks, gear, and more within the campus community.",
        color: "from-amber-500/20 to-amber-500/5 border-amber-500/10",
        iconBg: "bg-amber-500/15 text-amber-400",
        span: "md:col-span-2",
    },
    {
        icon: <Zap className="w-5 h-5" />,
        title: "Aura System",
        description: "Climb the leaderboard and unlock exclusive campus perks.",
        color: "from-purple-500/20 to-purple-500/5 border-purple-500/10",
        iconBg: "bg-purple-500/15 text-purple-400",
        span: "md:col-span-2",
    },
];

const STATS = [
    { value: "2K+", label: "Active Students" },
    { value: "50+", label: "Campus Circles" },
    { value: "10K+", label: "Posts Shared" },
];

export default function Landing() {
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { scrollY } = useScroll();

    const heroY = useTransform(scrollY, [0, 600], [0, 120]);
    const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);

    const goAuth = () => navigate("/auth");

    return (
        <div className="relative min-h-screen bg-[#050507] text-white overflow-x-hidden" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
            {/* Background Gradients */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-15%] w-[60vw] h-[60vw] bg-violet-600/[0.07] rounded-full blur-[120px]" />
                <div className="absolute bottom-[-15%] right-[-10%] w-[50vw] h-[50vw] bg-cyan-600/[0.05] rounded-full blur-[120px]" />
                <div className="absolute top-[30%] right-[20%] w-[30vw] h-[30vw] bg-purple-700/[0.04] rounded-full blur-[100px]" />
            </div>

            {/* ─── NAVIGATION ─── */}
            <nav className="fixed top-0 inset-x-0 z-50 h-16 backdrop-blur-2xl border-b border-white/[0.04] bg-[#050507]/60">
                <div className="max-w-6xl mx-auto px-6 h-full flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <img src="/logo.svg" alt="AUConnect" className="w-9 h-9 rounded-xl shadow-lg shadow-violet-500/20" />
                        <span className="text-[15px] font-extrabold tracking-tight hidden sm:block font-display">AUConnect</span>
                    </div>

                    <div className="hidden lg:flex items-center gap-8">
                        {["Features", "About"].map((item) => (
                            <a
                                key={item}
                                href={`#${item.toLowerCase()}`}
                                className="text-[13px] font-medium text-white/35 hover:text-white/80 transition-colors"
                            >
                                {item}
                            </a>
                        ))}
                        <Button
                            onClick={goAuth}
                            className="bg-white text-black hover:bg-white/90 rounded-xl px-6 h-10 font-semibold text-[13px] shadow-lg shadow-white/10 press"
                        >
                            Get Started
                        </Button>
                    </div>

                    <Button
                        variant="ghost" size="icon"
                        className="lg:hidden rounded-xl text-white/50"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </Button>
                </div>
            </nav>

            {/* Mobile Overlay Menu */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[60] bg-[#050507]/98 backdrop-blur-3xl flex flex-col p-8 pt-24 lg:hidden"
                    >
                        <div className="flex flex-col gap-6 flex-1">
                            {["Features", "About"].map((item) => (
                                <a
                                    key={item}
                                    href={`#${item.toLowerCase()}`}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="text-3xl font-bold tracking-tight text-white/60 hover:text-white transition-colors font-display"
                                >
                                    {item}
                                </a>
                            ))}
                        </div>
                        <Button
                            onClick={goAuth}
                            className="w-full h-14 bg-white text-black rounded-2xl font-semibold text-[14px] shadow-xl press"
                        >
                            Get Started
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ─── HERO ─── */}
            <section className="relative z-10 pt-32 pb-16 px-6 overflow-hidden">
                <motion.div
                    style={{ y: heroY, opacity: heroOpacity }}
                    className="max-w-4xl mx-auto text-center"
                >
                    {/* Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/15 text-primary text-[12px] font-semibold mb-8">
                            <Shield className="w-3.5 h-3.5" />
                            Exclusive to Alliance University
                        </span>
                    </motion.div>

                    {/* Headline */}
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15, duration: 0.7 }}
                        className="text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tighter leading-[0.9] mb-6 font-display"
                    >
                        Your Campus,{" "}
                        <span className="theme-text">Connected</span>
                    </motion.h1>

                    {/* Subtitle */}
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.7 }}
                        className="max-w-xl mx-auto text-base md:text-lg text-white/35 leading-relaxed mb-10"
                    >
                        The social platform built exclusively for Alliance University. Share moments, discover circles, and build your campus network.
                    </motion.p>

                    {/* CTAs */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.45, duration: 0.7 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-3"
                    >
                        <Button
                            onClick={goAuth}
                            className="w-full sm:w-auto h-13 px-8 bg-white text-black hover:bg-white/90 rounded-2xl font-semibold text-[14px] shadow-2xl shadow-white/10 press"
                        >
                            Join AUConnect
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                        <Button
                            variant="ghost"
                            className="w-full sm:w-auto h-13 px-8 border border-white/8 rounded-2xl text-[14px] font-medium text-white/50 hover:text-white/80 hover:bg-white/[0.03] transition-all"
                            onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
                        >
                            Explore Features
                        </Button>
                    </motion.div>

                    {/* Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6, duration: 0.7 }}
                        className="flex items-center justify-center gap-8 md:gap-12 mt-16"
                    >
                        {STATS.map((stat, i) => (
                            <div key={i} className="text-center">
                                <div className="text-2xl md:text-3xl font-extrabold tracking-tight font-display">{stat.value}</div>
                                <div className="text-[12px] text-white/25 font-medium mt-0.5">{stat.label}</div>
                            </div>
                        ))}
                    </motion.div>
                </motion.div>

                {/* Hero Card Preview */}
                <motion.div
                    initial={{ opacity: 0, y: 80 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    className="max-w-4xl mx-auto mt-20 relative"
                >
                    <div className="aspect-[16/7] rounded-3xl glass-panel overflow-hidden relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-violet-600/[0.06] via-transparent to-cyan-600/[0.04]" />
                        <div className="absolute inset-0 shimmer" />
                        <div className="h-full flex items-center justify-center">
                            <div className="flex flex-col md:flex-row items-center gap-5 text-center px-6">
                                <img src="/logo.svg" alt="AUConnect" className="w-16 h-16 md:w-20 md:h-20 rounded-2xl opacity-80" />
                                <div className="space-y-2">
                                    <span className="text-lg md:text-xl font-bold text-white/40 font-display">Live Campus Feed</span>
                                    <div className="flex items-center gap-4">
                                        {["Stories", "Circles", "Marketplace", "Events"].map((f, i) => (
                                            <span key={i} className="text-[11px] font-semibold text-white/15 px-2.5 py-1 rounded-full border border-white/[0.05]">{f}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Glow below the card */}
                    <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-3/4 h-16 bg-primary/[0.06] blur-[40px] rounded-full" />
                </motion.div>
            </section>

            {/* ─── FEATURES BENTO ─── */}
            <section id="features" className="relative py-24 px-6 z-10">
                <div className="max-w-5xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
                        <div>
                            <span className="label-2xs text-primary mb-3 block">Platform</span>
                            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tighter leading-none font-display">
                                Everything you{" "}
                                <span className="theme-text">need</span>
                            </h2>
                        </div>
                        <p className="max-w-sm text-[14px] text-white/30 leading-relaxed">
                            9+ integrated features designed to simplify and amplify your entire campus experience.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {FEATURES.map((f, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-60px" }}
                                transition={{ delay: i * 0.08, duration: 0.5 }}
                                className={cn(
                                    "group relative rounded-3xl p-7 overflow-hidden glass-panel glass-panel-hover flex flex-col justify-between min-h-[240px]",
                                    f.span
                                )}
                            >
                                {/* Subtle gradient background */}
                                <div className={cn("absolute inset-0 bg-gradient-to-br opacity-40 transition-opacity group-hover:opacity-60", f.color)} />

                                <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center relative z-10 transition-transform group-hover:scale-110 duration-300", f.iconBg)}>
                                    {f.icon}
                                </div>
                                <div className="space-y-2 relative z-10">
                                    <h3 className="text-xl font-bold tracking-tight font-display">{f.title}</h3>
                                    <p className="text-[13px] text-white/35 leading-relaxed">{f.description}</p>
                                </div>

                                {/* Hover arrow */}
                                <div className="absolute top-6 right-6 w-8 h-8 rounded-full bg-white/[0.04] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                                    <ArrowRight className="w-3.5 h-3.5 text-white/60" />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── SOCIAL PROOF ─── */}
            <section className="relative py-20 px-6 z-10">
                <div className="max-w-5xl mx-auto">
                    <div className="super-card p-10 md:p-14 text-center relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent" />
                        <div className="relative z-10">
                            <div className="flex items-center justify-center gap-1 mb-4">
                                {[1, 2, 3, 4, 5].map(i => (
                                    <Star key={i} className="w-5 h-5 text-amber-400 fill-amber-400" />
                                ))}
                            </div>
                            <p className="text-xl md:text-2xl font-semibold tracking-tight leading-snug max-w-2xl mx-auto mb-6 font-display">
                                "AUConnect completely changed how I experience campus life. Found my study group, sold my old textbooks, and made lifelong friends."
                            </p>
                            <div className="flex items-center justify-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-[11px] font-bold text-primary">RK</div>
                                <div className="text-left">
                                    <div className="text-[13px] font-semibold">Riya Kapoor</div>
                                    <div className="text-[12px] text-white/30">3rd Year, CSE</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─── CTA ─── */}
            <section className="relative py-24 px-6 z-10">
                <div className="max-w-3xl mx-auto text-center">
                    <h2 className="text-4xl md:text-5xl font-extrabold tracking-tighter leading-none mb-5 font-display">
                        Ready to <span className="theme-text">connect</span>?
                    </h2>
                    <p className="text-base text-white/30 mb-10 max-w-md mx-auto">
                        Join thousands of Alliance University students already on the platform.
                    </p>
                    <Button
                        onClick={goAuth}
                        className="h-14 px-10 bg-white text-black hover:bg-white/90 rounded-2xl font-semibold text-[14px] shadow-2xl shadow-white/10 press"
                    >
                        Join AUConnect
                        <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                </div>
            </section>

            {/* ─── FOOTER ─── */}
            <footer id="about" className="relative py-16 px-6 border-t border-white/[0.04] z-10">
                <div className="max-w-5xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-16">
                        <div className="space-y-4">
                            <div className="flex items-center gap-2.5">
                                <img src="/logo.svg" alt="AUConnect" className="w-9 h-9 rounded-xl" />
                                <span className="text-[15px] font-extrabold tracking-tight font-display">AUConnect</span>
                            </div>
                            <p className="text-[13px] text-white/25 leading-relaxed">
                                The digital heartbeat of Alliance University. Built by students, for students.
                            </p>
                        </div>

                        {[
                            { title: "Platform", links: ["Feed", "Circles", "Marketplace"] },
                            { title: "Community", links: ["Events", "Secret Room", "Leaderboard"] },
                            { title: "Legal", links: ["Privacy", "Terms", "Contact"] },
                        ].map((section) => (
                            <div key={section.title} className="space-y-4">
                                <h4 className="label-2xs text-white/25">{section.title}</h4>
                                <ul className="space-y-3">
                                    {section.links.map((link) => (
                                        <li key={link}>
                                            <a href="#" className="text-[13px] font-medium text-white/25 hover:text-white/60 transition-colors">
                                                {link}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-8 border-t border-white/[0.04]">
                        <span className="text-[12px] text-white/15 font-medium">
                            © 2026 Alliance Connect. All rights reserved.
                        </span>
                        <div className="flex gap-6">
                            {["Ateef", "Kartikay", "Shlok", "Arun"].map(name => (
                                <span key={name} className="text-[12px] text-white/15 font-medium">{name}</span>
                            ))}
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
