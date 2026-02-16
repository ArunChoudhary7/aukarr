import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Compass, TrendingUp, Users, Hash, ArrowRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Explore() {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState("");
    const [trendingCircles, setTrendingCircles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const { data } = await supabase
                    .from("circles")
                    .select("*")
                    .order("member_count", { ascending: false })
                    .limit(6);
                setTrendingCircles(data || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const categories = [
        { name: "Trending", icon: <TrendingUp className="w-4 h-4" />, color: "bg-rose-500/10 text-rose-400" },
        { name: "Circles", icon: <Users className="w-4 h-4" />, color: "bg-violet-500/10 text-violet-400" },
        { name: "Events", icon: <Hash className="w-4 h-4" />, color: "bg-cyan-500/10 text-cyan-400" },
    ];

    return (
        <AppLayout>
            <div className="space-y-8">
                {/* Header */}
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                        <Compass className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight font-display">Explore</h1>
                        <p className="text-[13px] text-muted-foreground">Discover what's happening on campus</p>
                    </div>
                </div>

                {/* Search */}
                <Input
                    placeholder="Search circles, events, people..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-12 bg-white/[0.02] border-white/[0.06] rounded-xl"
                />

                {/* Categories */}
                <div className="flex gap-2">
                    {categories.map((cat, i) => (
                        <button
                            key={i}
                            className={cn(
                                "flex items-center gap-2 px-4 py-2.5 rounded-xl transition-colors text-[13px] font-medium",
                                cat.color
                            )}
                        >
                            {cat.icon}
                            {cat.name}
                        </button>
                    ))}
                </div>

                {/* Trending Circles */}
                <div>
                    <h2 className="text-lg font-semibold tracking-tight font-display mb-4">Popular Circles</h2>
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <Loader2 className="w-5 h-5 text-primary/40 animate-spin" />
                        </div>
                    ) : trendingCircles.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {trendingCircles.map((circle, idx) => (
                                <motion.div
                                    key={circle.id}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    onClick={() => navigate(`/circles/${circle.id}`)}
                                    className="super-card cursor-pointer hover:border-white/[0.1] transition-all group"
                                >
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-12 w-12 rounded-xl">
                                            <AvatarImage src={circle.avatar_url} />
                                            <AvatarFallback className="rounded-xl bg-primary/10 text-primary text-[11px] font-bold">
                                                {circle.name?.slice(0, 2).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1">
                                            <h3 className="text-[14px] font-semibold tracking-tight">{circle.name}</h3>
                                            <p className="text-[12px] text-muted-foreground">{circle.member_count || 0} members</p>
                                        </div>
                                        <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="super-card p-8 text-center">
                            <p className="text-[13px] text-muted-foreground">No circles found. Start one!</p>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
