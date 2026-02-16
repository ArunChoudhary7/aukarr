import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { AuthForm } from "@/components/auth/AuthForm";
import { motion } from "framer-motion";
import { Sparkles, ShieldCheck, Zap, ArrowLeft, Users, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Auth() {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading && user) {
            navigate("/");
        }
    }, [user, loading, navigate]);

    return (
        <div className="min-h-screen w-full bg-[#050507] text-white flex flex-col lg:flex-row overflow-hidden" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
            {/* Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-15%] right-[-10%] w-[45vw] h-[45vw] bg-violet-600/[0.07] rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] left-[-15%] w-[40vw] h-[40vw] bg-purple-600/[0.06] rounded-full blur-[110px]" />
            </div>

            {/* Left Branding Panel */}
            <div className="relative hidden lg:flex lg:w-[48%] flex-col justify-between p-14 z-10 border-r border-white/[0.04]">
                {/* Logo */}
                <button onClick={() => navigate("/landing")} className="flex items-center gap-2.5 group press">
                    <img src="/logo.svg" alt="AUConnect" className="w-10 h-10 rounded-xl shadow-lg shadow-violet-500/25" />
                    <span className="text-[15px] font-extrabold tracking-tight font-display">AUConnect</span>
                </button>

                {/* Hero Copy */}
                <div className="space-y-8">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                        className="space-y-5"
                    >
                        <h1 className="text-5xl xl:text-6xl font-extrabold tracking-tighter leading-[0.95] font-display">
                            Your campus,<br />
                            <span className="theme-text">your network</span>
                        </h1>
                        <p className="max-w-md text-base text-white/30 leading-relaxed">
                            Join thousands of Alliance University students sharing moments, discovering circles, and building the future together.
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.6 }}
                        className="flex flex-wrap gap-3"
                    >
                        {[
                            { icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />, label: "Secure Auth" },
                            { icon: <Zap className="w-4 h-4 text-amber-400" />, label: "Real-time" },
                            { icon: <Sparkles className="w-4 h-4 text-primary" />, label: "AI Powered" },
                            { icon: <Users className="w-4 h-4 text-cyan-400" />, label: "Campus Only" },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                                {item.icon}
                                <span className="text-[12px] font-medium text-white/50">{item.label}</span>
                            </div>
                        ))}
                    </motion.div>
                </div>

                {/* Footer */}
                <div className="text-[12px] text-white/15 font-medium">
                    © 2026 Alliance Connect
                </div>
            </div>

            {/* Right Auth Form Panel */}
            <div className="relative flex-1 flex flex-col items-center justify-center px-6 py-12 z-10">
                <div className="w-full max-w-[380px] space-y-8">
                    {/* Mobile Logo */}
                    <div className="flex flex-col items-center text-center space-y-4">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="lg:hidden mb-2"
                        >
                            <img src="/logo.svg" alt="AUConnect" className="w-14 h-14 rounded-2xl mx-auto" />
                        </motion.div>
                        <div>
                            <h2 className="text-2xl font-bold tracking-tight font-display">Welcome back</h2>
                            <p className="text-[13px] text-white/30 mt-1">Sign in to continue to AUConnect</p>
                        </div>
                    </div>

                    {/* Form Card */}
                    <div className="glass-panel rounded-3xl p-7 md:p-8">
                        <AuthForm />
                    </div>

                    {/* Bottom Links */}
                    <div className="flex flex-col items-center gap-4">
                        <Button
                            variant="ghost"
                            className="gap-2 text-[13px] font-medium text-white/25 hover:text-white/60"
                            onClick={() => navigate("/landing")}
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            Back to home
                        </Button>

                        <p className="text-[11px] text-center text-white/15 leading-relaxed max-w-[280px]">
                            By continuing, you agree to our{" "}
                            <span className="underline cursor-pointer hover:text-white/30 transition-colors">Terms</span> and{" "}
                            <span className="underline cursor-pointer hover:text-white/30 transition-colors">Privacy Policy</span>.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
