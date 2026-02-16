import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { FeedPost } from "./FeedPost";
import { Loader2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export function Feed() {
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchPosts = async () => {
        try {
            const { data, error } = await supabase
                .from("posts")
                .select(`
                    *,
                    profiles:user_id (
                        full_name,
                        username,
                        avatar_url,
                        role
                    )
                `)
                .order("created_at", { ascending: false });

            if (error) throw error;
            setPosts(data || []);
        } catch (err) {
            console.error("Error fetching feed:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
        const channel = supabase
            .channel("feed-changes")
            .on("postgres_changes", { event: "*", schema: "public", table: "posts" }, fetchPosts)
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
                <Loader2 className="w-5 h-5 text-primary animate-spin opacity-40" />
                <span className="text-[12px] text-muted-foreground font-medium">Loading feed…</span>
            </div>
        );
    }

    if (posts.length === 0) {
        return (
            <div className="super-card p-10 text-center flex flex-col items-center gap-5">
                <div className="w-14 h-14 bg-primary/8 rounded-2xl flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-primary opacity-60" />
                </div>
                <div className="space-y-1.5">
                    <h3 className="text-lg font-semibold tracking-tight font-display">Nothing here yet</h3>
                    <p className="text-[13px] text-muted-foreground">Be the first to start the conversation.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between mb-4 px-1">
                <h2 className="text-lg font-semibold tracking-tight font-display">Feed</h2>
                <span className="text-[12px] text-muted-foreground">{posts.length} posts</span>
            </div>

            {posts.map((post, idx) => (
                <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.35 }}
                >
                    <FeedPost post={post} />
                </motion.div>
            ))}
        </div>
    );
}
