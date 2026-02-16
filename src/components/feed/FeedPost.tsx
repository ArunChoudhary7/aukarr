import { useState } from "react";
import { motion } from "framer-motion";
import {
    Heart, MessageCircle, Share2, MoreHorizontal,
    Bookmark, Send, ShieldCheck, Zap
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn, getInitials } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface FeedPostProps {
    post: {
        id: string;
        content: string;
        images?: string[];
        video_url?: string;
        is_stealth?: boolean;
        created_at: string;
        likes_count?: number;
        comments_count?: number;
        profiles: {
            full_name: string;
            username: string;
            avatar_url?: string;
            role?: string;
        };
    };
}

export function FeedPost({ post }: FeedPostProps) {
    const [isLiked, setIsLiked] = useState(false);
    const [showComments, setShowComments] = useState(false);
    const [likesCount, setLikesCount] = useState(post.likes_count || 0);

    const handleLike = () => {
        setIsLiked(!isLiked);
        setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
    };

    const timeAgo = (() => {
        try {
            return formatDistanceToNow(new Date(post.created_at), { addSuffix: true });
        } catch {
            return "recently";
        }
    })();

    return (
        <motion.article
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className={cn(
                "super-card group mb-4",
                post.is_stealth && "stealth-glitch border-red-500/15"
            )}
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Avatar className="h-10 w-10 ring-1 ring-white/[0.06]">
                            <AvatarImage src={post.profiles.avatar_url || ""} />
                            <AvatarFallback className="text-[10px] font-bold bg-secondary">
                                {getInitials(post.profiles.full_name)}
                            </AvatarFallback>
                        </Avatar>
                    </div>
                    <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                            <span className="text-[14px] font-semibold tracking-tight">
                                {post.profiles.full_name}
                            </span>
                            {post.profiles.role === "admin" && (
                                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                            )}
                        </div>
                        <span className="text-[12px] text-muted-foreground">
                            @{post.profiles.username} · {timeAgo}
                        </span>
                    </div>
                </div>

                <Button
                    variant="ghost" size="icon"
                    className="h-8 w-8 rounded-xl text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    <MoreHorizontal className="w-4 h-4" />
                </Button>
            </div>

            {/* Content */}
            <div className="space-y-3">
                {post.content && (
                    <p className="text-[14px] leading-relaxed opacity-85 whitespace-pre-wrap">
                        {post.content}
                    </p>
                )}

                {post.images && post.images.length > 0 && (
                    <div className="relative rounded-2xl overflow-hidden">
                        <img
                            src={post.images[0]}
                            alt="Post"
                            className="w-full h-auto object-cover max-h-[420px] transition-transform duration-700 group-hover:scale-[1.01]"
                            loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </div>
                )}

                {post.video_url && (
                    <div className="rounded-2xl overflow-hidden">
                        <video
                            src={post.video_url}
                            controls
                            className="w-full max-h-[420px] object-cover"
                        />
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/[0.04]">
                <div className="flex items-center gap-0.5">
                    <Button
                        variant="ghost" size="sm"
                        onClick={handleLike}
                        className={cn(
                            "rounded-xl gap-1.5 h-9 px-3 transition-all duration-200",
                            isLiked
                                ? "text-rose-500 bg-rose-500/8 hover:bg-rose-500/12"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Heart className={cn("w-4 h-4", isLiked && "fill-current")} />
                        <span className="text-[12px] font-medium tabular-nums">{likesCount}</span>
                    </Button>

                    <Button
                        variant="ghost" size="sm"
                        onClick={() => setShowComments(!showComments)}
                        className="rounded-xl gap-1.5 h-9 px-3 text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <MessageCircle className="w-4 h-4" />
                        <span className="text-[12px] font-medium tabular-nums">{post.comments_count || 0}</span>
                    </Button>

                    <Button
                        variant="ghost" size="sm"
                        className="rounded-xl h-9 px-3 text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <Share2 className="w-4 h-4" />
                    </Button>
                </div>

                <Button
                    variant="ghost" size="icon"
                    className="h-9 w-9 rounded-xl text-muted-foreground hover:text-foreground transition-colors"
                >
                    <Bookmark className="w-4 h-4" />
                </Button>
            </div>

            {/* Subtle top line accent on hover */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        </motion.article>
    );
}
