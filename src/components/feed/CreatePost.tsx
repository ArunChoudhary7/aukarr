import { useState, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { cn, getInitials } from "@/lib/utils";
import { motion } from "framer-motion";
import {
    Image as ImageIcon,
    Ghost,
    Clock,
    Send,
    Loader2,
    X
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

interface CreatePostProps {
    onPostCreated?: () => void;
}

export function CreatePost({ onPostCreated }: CreatePostProps) {
    const { user, profile } = useAuth();
    const [content, setContent] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [media, setMedia] = useState<{ file: File, preview: string, type: 'image' | 'video' }[]>([]);
    const [isExpanded, setIsExpanded] = useState(false);
    const [isStealth, setIsStealth] = useState(false);
    const [expiryHours, setExpiryHours] = useState(24);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        const newMedia = files.map(file => ({
            file,
            preview: URL.createObjectURL(file),
            type: file.type.startsWith('video/') ? 'video' as const : 'image' as const
        }));
        setMedia(prev => [...prev, ...newMedia]);
        setIsExpanded(true);
    };

    const handlePost = async () => {
        if (!user || (!content.trim() && media.length === 0)) return;

        setIsSubmitting(true);
        try {
            const imageUrls: string[] = [];
            let videoUrl: string | null = null;

            for (const item of media) {
                const bucket = item.type === 'video' ? 'videos' : 'posts';
                const fileExt = item.file.name.split('.').pop();
                const fileName = `${user.id}/${Math.random()}.${fileExt}`;

                const { data, error } = await supabase.storage
                    .from(bucket)
                    .upload(fileName, item.file);

                if (error) throw error;

                const { data: { publicUrl } } = supabase.storage
                    .from(bucket)
                    .getPublicUrl(fileName);

                if (item.type === 'video') videoUrl = publicUrl;
                else imageUrls.push(publicUrl);
            }

            const expiresAt = isStealth
                ? new Date(Date.now() + expiryHours * 60 * 60 * 1000).toISOString()
                : null;

            const { error } = await supabase.from('posts').insert({
                user_id: user.id,
                content: content.trim(),
                images: imageUrls.length > 0 ? imageUrls : null,
                video_url: videoUrl,
                expires_at: expiresAt,
                is_stealth: isStealth
            });

            if (error) throw error;

            toast.success(isStealth ? `Stealth post (${expiryHours}h)` : "Posted!");
            setContent("");
            setMedia([]);
            setIsExpanded(false);
            setIsStealth(false);
            onPostCreated?.();
        } catch (err) {
            console.error(err);
            toast.error("Failed to post.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!user || !profile) return null;

    return (
        <div className={cn(
            "super-card mb-4 transition-all duration-500",
            isStealth && "ring-1 ring-red-500/15"
        )}>
            <div className="flex gap-3">
                <Avatar className="h-10 w-10 ring-1 ring-white/[0.06] shrink-0">
                    <AvatarImage src={profile.avatar_url || ""} />
                    <AvatarFallback className="text-[10px] font-semibold bg-secondary">
                        {getInitials(profile.full_name)}
                    </AvatarFallback>
                </Avatar>

                <div className="flex-1 space-y-3">
                    <Input
                        placeholder={isStealth ? "Whisper something…" : "What's on your mind?"}
                        className={cn(
                            "h-11 text-[14px] border-none bg-transparent focus-visible:ring-0 px-0 placeholder:text-white/15",
                            isStealth && "placeholder:text-red-500/20"
                        )}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        onFocus={() => setIsExpanded(true)}
                    />

                    {isExpanded && (
                        <motion.div
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1"
                        >
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="ghost" size="icon"
                                    className="text-emerald-400 h-8 w-8 rounded-xl hover:bg-emerald-400/8"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <ImageIcon className="h-4 w-4" />
                                </Button>
                                <input
                                    type="file" ref={fileInputRef}
                                    onChange={handleFileChange} className="hidden"
                                    multiple accept="image/*,video/*"
                                />

                                <div className="w-px h-5 bg-white/[0.06] mx-1" />

                                <div className="flex items-center bg-white/[0.03] rounded-xl">
                                    <Button
                                        onClick={() => setIsStealth(!isStealth)}
                                        variant="ghost"
                                        className={cn(
                                            "rounded-lg px-2.5 h-8 gap-1.5 transition-all text-[12px] font-medium",
                                            isStealth ? "text-red-400 bg-red-500/8" : "text-white/30"
                                        )}
                                    >
                                        <Ghost className="h-3.5 w-3.5" />
                                        Stealth
                                    </Button>

                                    {isStealth && (
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 px-2 text-[12px] font-semibold text-red-400/60 hover:text-red-400">
                                                    {expiryHours}h
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent className="bg-[#0e0e10]/95 border-white/[0.06] text-white rounded-xl">
                                                <DropdownMenuItem onClick={() => setExpiryHours(1)}>1 Hour</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => setExpiryHours(12)}>12 Hours</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => setExpiryHours(24)}>24 Hours</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-2">
                                {media.length > 0 && (
                                    <Button
                                        variant="ghost" size="sm"
                                        className="text-white/30 hover:text-white text-[12px]"
                                        onClick={() => setMedia([])}
                                    >
                                        Clear
                                    </Button>
                                )}
                                <Button
                                    onClick={handlePost}
                                    disabled={isSubmitting || (!content.trim() && media.length === 0)}
                                    className={cn(
                                        "rounded-xl h-9 px-5 font-semibold text-[13px] transition-all shadow-md w-full md:w-auto press",
                                        isStealth
                                            ? "bg-red-500 text-white shadow-red-500/15 hover:bg-red-600"
                                            : "bg-white text-black hover:bg-white/90 shadow-white/10"
                                    )}
                                >
                                    {isSubmitting ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <span className="flex items-center gap-1.5">
                                            {isStealth ? "Burn" : "Post"}
                                            <Send className="w-3.5 h-3.5" />
                                        </span>
                                    )}
                                </Button>
                            </div>
                        </motion.div>
                    )}

                    {/* Media Preview */}
                    {media.length > 0 && (
                        <div className="grid grid-cols-3 gap-2 mt-3">
                            {media.map((item, idx) => (
                                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group">
                                    {item.type === 'image' ? (
                                        <img src={item.preview} className="object-cover w-full h-full" alt="Preview" />
                                    ) : (
                                        <video src={item.preview} className="object-cover w-full h-full" />
                                    )}
                                    <button
                                        onClick={() => setMedia(prev => prev.filter((_, i) => i !== idx))}
                                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <X className="w-3 h-3 text-white" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
