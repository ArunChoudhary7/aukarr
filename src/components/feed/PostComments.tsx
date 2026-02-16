import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Loader2, X, SmilePlus, Reply as ReplyIcon, Trash2, MoreHorizontal } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { createComment, getComments } from "@/lib/supabase";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";
import { getInitials, cn } from "@/lib/utils";
import { toast } from "sonner";

export function PostComments({ postId, open, onOpenChange, postOwnerId, onCommentAdded }: any) {
  const { user } = useAuth();
  const [comments, setComments] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [replyTo, setReplyTo] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);

  const quickEmojis = ["🔥", "❤️", "😂", "😮", "🙌", "💯", "✨", "🫡"];

  const fetchComments = useCallback(async () => {
    if (!postId) return;
    setLoading(true);
    const { data, error } = await getComments(postId);
    if (!error && data) {
      setComments(data.map((c: any) => ({
        ...c,
        profiles: c.profiles || { full_name: 'Unknown User', username: 'user' }
      })));
    }
    setLoading(false);
  }, [postId]);

  useEffect(() => {
    if (open && postId) {
      fetchComments();
      const channel = supabase.channel(`comments_${postId}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'comments', filter: `post_id=eq.${postId}` }, fetchComments)
        .subscribe();
      return () => { supabase.removeChannel(channel); };
    }
  }, [postId, open, fetchComments]);

  const handleSubmit = async (emoji?: string) => {
    const txt = emoji || content;
    if (!user || !postId || !txt.trim() || submitting) return;

    setSubmitting(true);
    try {
      const { data, error } = await supabase
        .from("comments")
        .insert({
          user_id: user.id,
          post_id: postId,
          content: txt.trim(),
          parent_id: replyTo?.id ?? null,
        })
        .select(`
        *,
        profiles:user_id (
          username,
          full_name,
          avatar_url
        )
      `)
        .single();

      if (error) throw error;
      setComments(prev => [...prev, data]);
      setContent("");
      setReplyTo(null);
      if (onCommentAdded) onCommentAdded();
      toast.success("Commented");
    } catch (e: any) {
      toast.error(e.message || "Failed to post");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      const { error } = await supabase.from("comments").delete().eq("id", commentId);
      if (error) throw error;
      setComments(prev => prev.filter(c => c.id !== commentId));
      toast.success("Removed");
    } catch (e) {
      toast.error("Failed to delete");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="z-[1100] h-[85vh] rounded-t-[3.5rem] border-t border-white/10 bg-black/40 backdrop-blur-[40px] p-0 flex flex-col outline-none shadow-2xl overflow-hidden">
        {/* Glow Layer */}
        <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none opacity-50" />

        <SheetHeader className="p-8 border-b border-white/5 relative z-10 flex flex-row items-center justify-between">
          <SheetTitle className="text-left font-black uppercase italic tracking-tighter text-2xl theme-text">Interaction</SheetTitle>
          <div className="text-[10px] font-black uppercase tracking-widest opacity-20">{comments.length} Comments</div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar relative z-10">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="animate-spin text-primary opacity-50 h-8 w-8" />
              <span className="text-[10px] font-black uppercase tracking-widest opacity-20">Syncing Threads</span>
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center opacity-20 py-20 flex flex-col items-center gap-6">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                <SmilePlus className="h-8 w-8" />
              </div>
              <p className="font-black uppercase text-xs tracking-[0.2em]">Start the conversation</p>
            </div>
          ) : (
            comments.map((c) => (
              <div key={c.id} className={cn("flex gap-5 group items-start", c.parent_id && "ml-12 border-l-2 border-primary/10 pl-5")}>
                <Avatar className="h-10 w-10 border border-white/10 shrink-0">
                  <AvatarImage src={c.profiles?.avatar_url} />
                  <AvatarFallback className="bg-secondary text-[10px] font-black">{getInitials(c.profiles?.full_name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                  <div className="flex flex-col bg-white/[0.03] p-5 rounded-3xl rounded-tl-none border border-white/5 relative group/bubble hover:bg-white/[0.05] transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black uppercase tracking-widest theme-text">@{c.profiles?.username}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-[9px] font-bold opacity-20">{formatDistanceToNow(new Date(c.created_at))} ago</span>
                        {(user?.id === c.user_id || user?.id === postOwnerId) && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="opacity-0 group-hover/bubble:opacity-100 transition-opacity">
                                <MoreHorizontal className="h-4 w-4 opacity-30" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="bg-black/95 border-white/10 rounded-2xl p-2 w-48 backdrop-blur-3xl">
                              <DropdownMenuItem onClick={() => handleDelete(c.id)} className="text-red-500 font-black uppercase text-[10px] tracking-widest p-3 rounded-xl focus:bg-red-500/10 cursor-pointer">
                                <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete Reply
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-white/80 leading-relaxed font-medium">{c.content}</p>
                  </div>
                  <div className="flex gap-6 px-4">
                    <button onClick={() => setReplyTo({ id: c.id, username: c.profiles?.username })} className="text-[10px] font-black uppercase tracking-widest opacity-30 hover:opacity-100 hover:text-primary transition-all">Reply</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Floating Input Dock */}
        <div className="p-8 pb-12 bg-black/60 border-t border-white/5 space-y-6 shadow-[0_-20px_60px_rgba(0,0,0,0.8)] relative z-20 backdrop-blur-2xl">
          {replyTo && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between bg-primary/10 border border-primary/20 px-5 py-3 rounded-2xl">
              <p className="text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                <ReplyIcon className="h-3.5 w-3.5 text-primary" /> Replying to @{replyTo.username}
              </p>
              <button onClick={() => setReplyTo(null)} className="opacity-40 hover:opacity-100 transition-opacity"><X className="h-4 w-4" /></button>
            </motion.div>
          )}

          <div className="flex gap-4 justify-center overflow-x-auto no-scrollbar py-1">
            {quickEmojis.map(e => (
              <button key={e} onClick={() => handleSubmit(e)} className="text-2xl hover:scale-125 transition-transform active:scale-90 brightness-75 hover:brightness-100">{e}</button>
            ))}
          </div>

          <div className="flex gap-3 relative">
            <Input
              value={content}
              onChange={e => setContent(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder={replyTo ? `Reply to @${replyTo.username}...` : "Share your thoughts..."}
              className="rounded-[1.5rem] pr-16"
            />
            <Button
              onClick={() => handleSubmit()}
              disabled={submitting || !content.trim()}
              className="absolute right-1.5 top-1.5 h-11 w-11 rounded-[1.2rem]"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="w-4.5 h-4.5" />}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}