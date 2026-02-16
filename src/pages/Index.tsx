import { useAuth } from "@/hooks/useAuth";
import { AppLayout } from "@/components/layout/AppLayout";
import { Feed } from "@/components/feed/Feed";
import { CreatePost } from "@/components/feed/CreatePost";
import { StoriesBar } from "@/components/feed/StoriesBar";
import { Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { TrendingUp, Users, Calendar, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/theme/themeProvider";

export default function Index() {
  const { user, loading, isOnboarded } = useAuth();
  const { isTitanium } = useTheme();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-5 h-5 text-primary/50 animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/landing" replace />;
  if (!isOnboarded) return <Navigate to="/onboarding" replace />;

  return (
    <AppLayout>
      <div className="space-y-2">
        {/* Stories */}
        <StoriesBar />

        {/* Quick Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex gap-2 overflow-x-auto no-scrollbar pb-2"
        >
          {[
            { icon: TrendingUp, label: "Trending", color: "text-orange-400" },
            { icon: Users, label: "Circles", color: "text-emerald-400" },
            { icon: Calendar, label: "Events", color: "text-blue-400" },
            { icon: Sparkles, label: "For You", color: "text-violet-400" },
          ].map((item, i) => (
            <motion.button
              key={item.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 rounded-xl text-[12px] font-semibold shrink-0 press transition-all",
                isTitanium
                  ? "bg-white border border-zinc-100 hover:border-zinc-200 text-zinc-600 shadow-sm"
                  : "bg-white/[0.03] border border-white/[0.04] hover:border-white/[0.08] hover:bg-white/[0.05]"
              )}
            >
              <item.icon className={cn("w-3.5 h-3.5", item.color)} />
              {item.label}
            </motion.button>
          ))}
        </motion.div>

        {/* Create Post */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <CreatePost />
        </motion.div>

        {/* Feed */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Feed />
        </motion.div>
      </div>
    </AppLayout>
  );
}
