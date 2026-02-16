import { useRef, useEffect, useState } from "react";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials, cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

interface StoryGroup {
    id: string;
    user: string;
    avatar_url?: string;
    initials: string;
    count: number;
}

export function StoriesBar() {
    const { user, profile } = useAuth();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [stories, setStories] = useState<StoryGroup[]>([]);
    const [loading, setLoading] = useState(true);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    // Fetch ONLY real stories from Supabase — no mock data
    useEffect(() => {
        const fetchStories = async () => {
            try {
                const { data, error } = await supabase
                    .from("stories")
                    .select("*, profiles:user_id(full_name, username, avatar_url)")
                    .gt("expires_at", new Date().toISOString())
                    .order("created_at", { ascending: false });

                if (error) {
                    console.error("Error fetching stories:", error);
                    setStories([]);
                    return;
                }

                if (data && data.length > 0) {
                    // Group stories by user
                    const grouped = data.reduce((acc: Record<string, StoryGroup>, story: any) => {
                        const userId = story.user_id;
                        if (!acc[userId]) {
                            acc[userId] = {
                                id: userId,
                                user: story.profiles?.full_name || "User",
                                avatar_url: story.profiles?.avatar_url,
                                initials: getInitials(story.profiles?.full_name || "U"),
                                count: 0,
                            };
                        }
                        acc[userId].count++;
                        return acc;
                    }, {});
                    setStories(Object.values(grouped));
                } else {
                    setStories([]);
                }
            } catch {
                setStories([]);
            } finally {
                setLoading(false);
            }
        };
        fetchStories();
    }, []);

    const checkScroll = () => {
        if (!scrollRef.current) return;
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        setCanScrollLeft(scrollLeft > 0);
        setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
    };

    useEffect(() => {
        checkScroll();
        const el = scrollRef.current;
        el?.addEventListener("scroll", checkScroll);
        return () => el?.removeEventListener("scroll", checkScroll);
    }, [stories]);

    const scroll = (dir: "left" | "right") => {
        scrollRef.current?.scrollBy({ left: dir === "left" ? -200 : 200, behavior: "smooth" });
    };

    return (
        <div className="relative w-full mb-5">
            <div
                ref={scrollRef}
                className="flex items-start gap-3 overflow-x-auto no-scrollbar py-2 px-1"
            >
                {/* Your Story */}
                <div className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer w-[68px]">
                    <div className="relative">
                        <div className="p-[2px] rounded-full bg-gradient-to-br from-primary/40 to-accent/40">
                            <Avatar className="h-[58px] w-[58px] ring-2 ring-background transition-transform group-hover:scale-[1.03]">
                                <AvatarImage src={profile?.avatar_url || ""} />
                                <AvatarFallback className="text-[11px] font-semibold bg-secondary">
                                    {profile ? getInitials(profile.full_name) : "Me"}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-[22px] h-[22px] bg-primary rounded-full flex items-center justify-center ring-[2.5px] ring-background shadow-lg">
                            <Plus className="w-3 h-3 text-primary-foreground" strokeWidth={3} />
                        </div>
                    </div>
                    <span className="text-[11px] font-medium text-muted-foreground leading-tight">Your story</span>
                </div>

                {/* Real Stories */}
                {stories.map((story, idx) => (
                    <motion.div
                        key={story.id}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.04, duration: 0.3 }}
                        className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer w-[68px]"
                    >
                        <div className="p-[2.5px] rounded-full bg-gradient-to-br from-primary via-accent to-primary transition-all duration-300 group-hover:shadow-[0_0_16px_-3px] group-hover:shadow-primary/30">
                            <Avatar className="h-[56px] w-[56px] ring-[2.5px] ring-background transition-transform group-hover:scale-[0.96]">
                                {story.avatar_url && <AvatarImage src={story.avatar_url} />}
                                <AvatarFallback className="text-[10px] font-semibold bg-secondary">
                                    {story.initials}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                        <span className="text-[11px] font-medium text-muted-foreground group-hover:text-foreground transition-colors truncate max-w-[64px] text-center leading-tight">
                            {story.user?.split(" ")[0]}
                        </span>
                        {story.count > 1 && (
                            <div className="flex gap-0.5 -mt-0.5">
                                {Array.from({ length: Math.min(story.count, 4) }).map((_, i) => (
                                    <div key={i} className="w-1 h-1 rounded-full bg-primary/50" />
                                ))}
                            </div>
                        )}
                    </motion.div>
                ))}

                {/* Empty state — no stories */}
                {!loading && stories.length === 0 && (
                    <div className="flex items-center h-[76px] pl-2">
                        <span className="text-[12px] text-muted-foreground/50 italic">
                            No stories yet — be the first to share!
                        </span>
                    </div>
                )}
            </div>

            {/* Scroll Arrows */}
            {canScrollLeft && (
                <button
                    onClick={() => scroll("left")}
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/90 backdrop-blur-sm border border-white/[0.06] flex items-center justify-center shadow-lg z-10 hover:bg-background transition-colors"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>
            )}
            {canScrollRight && (
                <button
                    onClick={() => scroll("right")}
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/90 backdrop-blur-sm border border-white/[0.06] flex items-center justify-center shadow-lg z-10 hover:bg-background transition-colors"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            )}

            {/* Fade edges */}
            {stories.length > 3 && (
                <>
                    <div className="absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-background to-transparent pointer-events-none z-[5]" />
                    <div className="absolute left-0 top-0 bottom-0 w-4 bg-gradient-to-r from-background to-transparent pointer-events-none z-[5]" />
                </>
            )}
        </div>
    );
}
