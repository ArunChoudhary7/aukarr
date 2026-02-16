import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

export function LoadingSpinner() {
    return (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-background z-50">
            {/* Ambient Glow */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-primary/[0.04] rounded-full blur-[80px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-5 relative z-10"
            >
                {/* Logo Mark */}
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-xl shadow-violet-500/20">
                    <span className="text-lg font-black text-white font-display">Au</span>
                </div>

                {/* Spinner */}
                <Loader2 className="w-5 h-5 text-primary/40 animate-spin" />

                {/* Label */}
                <span className="text-[12px] text-muted-foreground font-medium">Loading…</span>
            </motion.div>
        </div>
    );
}
