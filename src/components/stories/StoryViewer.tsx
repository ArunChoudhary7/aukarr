import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { X, Trash2, Heart, Eye, ChevronRight, ChevronLeft, Send, Loader2, Volume2, VolumeX, Pause } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// --- Slide transition variants ---
const slideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? "100%" : "-100%",
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir > 0 ? "-100%" : "100%",
    opacity: 0,
  }),
};

interface StoryViewerProps {
  users: any[];
  initialUserIndex: number;
  onClose: () => void;
  onRefresh: () => void;
}

export function StoryViewer({ users, initialUserIndex, onClose, onRefresh }: StoryViewerProps) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [userIndex, setUserIndex] = useState(initialUserIndex);
  const [storyIndex, setStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [liked, setLiked] = useState(false);
  const [showHeartAnim, setShowHeartAnim] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [showViewers, setShowViewers] = useState(false);
  const [viewers, setViewers] = useState<any[]>([]);
  const [realtimeViewCount, setRealtimeViewCount] = useState<number>(0);
  const [isMuted, setIsMuted] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [mentionProfiles, setMentionProfiles] = useState<any[]>([]);
  const [direction, setDirection] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<number>(Date.now());
  const elapsedRef = useRef<number>(0);

  const currentUser = users[userIndex];
  const currentStory = currentUser?.stories[storyIndex];

  if (!currentUser || !currentStory) return null;

  const isOwnStory = currentStory?.user_id === user?.id;
  const isBeam = !!(currentStory?.is_beam && currentStory?.post);
  const post = currentStory?.post;
  const storyMedia = isBeam ? (post?.images?.[0] || post?.video_url) : currentStory?.media_url;
  const isVideo = currentStory?.media_type === 'video' || (isBeam && post?.video_url);
  const isTextStory = currentStory?.media_type === 'text' || (!storyMedia && currentStory?.content);

  const handleNext = useCallback(() => {
    if (storyIndex < currentUser.stories.length - 1) {
      setDirection(1);
      setStoryIndex(prev => prev + 1);
      setProgress(0);
      elapsedRef.current = 0;
    } else if (userIndex < users.length - 1) {
      setDirection(1);
      setUserIndex(prev => prev + 1);
      setStoryIndex(0);
      setProgress(0);
      elapsedRef.current = 0;
    } else {
      onClose();
    }
  }, [storyIndex, userIndex, users.length, currentUser.stories.length, onClose]);

  const handlePrev = useCallback(() => {
    if (storyIndex > 0) {
      setDirection(-1);
      setStoryIndex(prev => prev - 1);
      setProgress(0);
      elapsedRef.current = 0;
    } else if (userIndex > 0) {
      setDirection(-1);
      const prevIdx = userIndex - 1;
      setUserIndex(prevIdx);
      setStoryIndex(users[prevIdx].stories.length - 1);
      setProgress(0);
      elapsedRef.current = 0;
    }
  }, [storyIndex, userIndex, users]);

  // --- Check like status ---
  useEffect(() => {
    if (!user || !currentStory) return;
    setLiked(false);
    supabase.from('story_likes').select('id').eq('story_id', currentStory.id).eq('user_id', user.id).maybeSingle()
      .then(({ data }) => setLiked(!!data));
  }, [userIndex, storyIndex, user, currentStory]);

  // Reset mute state when story changes
  useEffect(() => {
    setIsMuted(true);
    if (videoRef.current) {
      videoRef.current.muted = true;
    }
  }, [currentStory?.id]);

  // Load mention profiles for stories that have mentions
  useEffect(() => {
    const loadMentions = async () => {
      const ids = currentStory?.mentions;
      if (!ids || ids.length === 0) {
        setMentionProfiles([]);
        return;
      }
      const { data, error } = await supabase
        .from('profiles')
        .select('user_id, username, avatar_url')
        .in('user_id', ids);
      if (error) {
        console.error('Mention profiles error', error);
        setMentionProfiles([]);
        return;
      }
      setMentionProfiles(data || []);
    };

    loadMentions();
  }, [currentStory?.id, currentStory?.mentions]);

  // --- Progress timer ---
  useEffect(() => {
    if (isPaused || !currentStory) return;
    const duration = isVideo
      ? (videoDuration ? videoDuration * 1000 : 15000)
      : (currentStory.duration ? currentStory.duration * 1000 : 5000);

    startTimeRef.current = Date.now() - elapsedRef.current;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      elapsedRef.current = elapsed;
      const newProgress = Math.min((elapsed / duration) * 100, 100);
      setProgress(newProgress);
      if (newProgress >= 100) {
        handleNext();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [isPaused, currentStory, videoDuration, isVideo, handleNext]);

  // Track a view when someone else watches this story
  useEffect(() => {
    if (!currentStory || !user || currentStory.user_id === user.id) return;

    const timer = setTimeout(() => {
      supabase
        .from('story_views')
        .insert({ story_id: currentStory.id, viewer_id: user.id })
        .then(({ error }) => {
          if (error && (error as any).code !== '23505') {
            console.error('View error', error);
          }
        });
    }, 500);

    return () => clearTimeout(timer);
  }, [currentStory?.id, user]);

  // Fetch viewers + who liked for own stories
  const fetchViewers = useCallback(async () => {
    if (!currentStory || !isOwnStory) return;

    const { data: viewsData, error: viewsError } = await supabase
      .from('story_views')
      .select('id, viewer_id, viewed_at')
      .eq('story_id', currentStory.id)
      .order('viewed_at', { ascending: false });

    if (viewsError) {
      console.error('Fetch viewers error', viewsError);
      setViewers([]);
      setRealtimeViewCount(currentStory.view_count || 0);
      return;
    }

    const safeViews = viewsData || [];
    setRealtimeViewCount(safeViews.length || currentStory.view_count || 0);

    const viewerIds = safeViews.map(v => v.viewer_id);
    if (viewerIds.length === 0) {
      setViewers([]);
      return;
    }

    const [{ data: profilesData }, { data: likesData }] = await Promise.all([
      supabase
        .from('profiles')
        .select('user_id, username, avatar_url')
        .in('user_id', viewerIds),
      supabase
        .from('story_likes')
        .select('user_id')
        .eq('story_id', currentStory.id)
    ]);

    const profileMap = new Map((profilesData || []).map((p: any) => [p.user_id, p]));
    const likerIds = new Set((likesData || []).map((l: any) => l.user_id));

    setViewers(
      safeViews.map(v => ({
        ...v,
        hasLiked: likerIds.has(v.viewer_id),
        profile: profileMap.get(v.viewer_id) || { username: 'Unknown', avatar_url: null }
      }))
    );
  }, [currentStory, isOwnStory]);

  // Keep viewers list updated while owner is viewing their own story
  useEffect(() => {
    if (!currentStory || !isOwnStory) return;

    setRealtimeViewCount(currentStory.view_count || 0);
    fetchViewers();

    const channel = supabase
      .channel(`story_views:${currentStory.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'story_views',
          filter: `story_id=eq.${currentStory.id}`
        },
        () => {
          fetchViewers();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentStory?.id, isOwnStory, fetchViewers]);

  // Lazy-load viewers when the sheet is opened
  useEffect(() => {
    if (showViewers) {
      fetchViewers();
    }
  }, [showViewers, fetchViewers]);

  // --- Reply to story via DM ---
  const handleSendReply = async () => {
    if (!replyText.trim() || !user || isSendingReply) return;
    setIsSendingReply(true);

    try {
      const { data: convs, error: fetchError } = await supabase.from('conversations').select('*');
      if (fetchError) throw fetchError;

      const conv = convs?.find(c => {
        const values = Object.values(c);
        return values.includes(user.id) && values.includes(currentStory.user_id);
      });

      if (!conv) {
        toast.error("Start a normal chat with this user first!");
        setIsSendingReply(false);
        return;
      }

      const { error: insertError } = await supabase.from('direct_messages').insert({
        conversation_id: conv.id,
        sender_id: user.id,
        content: `Replied to your story: ${replyText}`,
        media_url: storyMedia || null,
        message_type: isVideo ? 'video' : 'image'
      });

      if (insertError) throw insertError;

      await supabase.from('conversations').update({
        last_message: `Story Reply: ${replyText}`,
        last_message_at: new Date().toISOString()
      }).eq('id', conv.id);

      toast.success("Reply sent");
      setReplyText('');
      setIsPaused(false);
    } catch (e: any) {
      console.error("DM ERROR:", e);
      toast.error("Failed to send reply. Please check your connection.");
    } finally {
      setIsSendingReply(false);
    }
  };

  // --- Like / unlike ---
  const handleLike = async () => {
    if (!user || !currentStory) return;
    const newStatus = !liked;
    setLiked(newStatus);
    if (newStatus) {
      setShowHeartAnim(true);
      setTimeout(() => setShowHeartAnim(false), 800);
      await supabase.from('story_likes').upsert({ user_id: user.id, story_id: currentStory.id });

      // Send notification to story owner (not for own stories)
      if (currentStory.user_id !== user.id) {
        await supabase.from('notifications').insert({
          user_id: currentStory.user_id,
          type: 'story_like',
          title: 'Story Like',
          body: 'liked your story',
          data: {
            user_id: user.id,
            story_id: currentStory.id,
            story_thumbnail: storyMedia || null,
          },
          is_read: false,
        }).then(({ error }) => {
          if (error) console.error('Story like notification error:', error);
        });
      }
    } else {
      await supabase.from('story_likes').delete().eq('user_id', user.id).eq('story_id', currentStory.id);
    }
  };

  // --- Mute toggle ---
  const toggleMute = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!isVideo || !videoRef.current) return;
    const next = !isMuted;
    setIsMuted(next);
    videoRef.current.muted = next;
    if (!next) {
      videoRef.current.play().catch(() => { });
    }
  };

  // --- Delete story ---
  const handleDeleteStory = async () => {
    if (!currentStory) return;
    const { error } = await supabase.from('stories').delete().eq('id', currentStory.id);
    if (error) {
      console.error("Delete story error", error);
      toast.error("Failed to delete story.");
      return;
    }
    toast.success("Story deleted.");
    onRefresh();
    onClose();
  };

  // --- Swipe handler ---
  const handleDragEnd = useCallback(
    (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const { offset, velocity } = info;
      const swipeThreshold = 50;
      const velocityThreshold = 500;

      if (Math.abs(offset.x) > swipeThreshold || Math.abs(velocity.x) > velocityThreshold) {
        if (offset.x > 0) {
          handlePrev();
        } else {
          handleNext();
        }
      }

      // Swipe down to close
      if (offset.y > 100 || velocity.y > 500) {
        onClose();
      }
    },
    [handleNext, handlePrev, onClose]
  );

  // --- Tap navigation (left 30% / right 70%) ---
  const handleTap = useCallback(
    (e: React.MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const halfWidth = rect.width * 0.3;

      if (x < halfWidth) {
        handlePrev();
      } else {
        handleNext();
      }
    },
    [handleNext, handlePrev]
  );

  // --- Keyboard navigation ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowLeft":
          handlePrev();
          break;
        case "ArrowRight":
          handleNext();
          break;
        case "Escape":
          onClose();
          break;
        case " ":
          e.preventDefault();
          setIsPaused(prev => !prev);
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handlePrev, onClose]);

  // --- Lock body scroll ---
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 bg-black z-[99999] flex items-center justify-center backdrop-blur-md"
    >
      <motion.div
        ref={containerRef}
        className="relative w-full md:max-w-[420px] h-full md:h-[88vh] bg-black md:rounded-[32px] overflow-hidden border border-white/10 shadow-2xl flex flex-col"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.1}
        onDragEnd={handleDragEnd}
        onPointerDown={() => setIsPaused(true)}
        onPointerUp={() => setIsPaused(false)}
        onPointerLeave={() => setIsPaused(false)}
      >
        {/* === PROGRESS BARS (new smooth animated style) === */}
        <div className="absolute top-0 inset-x-0 pt-3 pb-4 bg-gradient-to-b from-black/60 to-transparent z-[60] pointer-events-none">
          <div className="flex gap-1 w-full px-3">
            {currentUser.stories.map((_: any, i: number) => {
              const isPast = i < storyIndex;
              const isActive = i === storyIndex;

              return (
                <div
                  key={i}
                  className="flex-1 h-[2.5px] bg-white/25 rounded-full overflow-hidden"
                >
                  <motion.div
                    className="h-full bg-white rounded-full"
                    initial={{ width: isPast ? "100%" : "0%" }}
                    animate={{
                      width: isActive ? `${progress}%` : isPast ? "100%" : "0%",
                    }}
                    transition={{ duration: 0.1, ease: "linear" }}
                  />
                </div>
              );
            })}
          </div>

          {/* === HEADER === */}
          <div className="flex items-center justify-between px-4 mt-3 pointer-events-auto">
            <div
              className="flex items-center gap-3 cursor-pointer"
              onClick={() => { onClose(); navigate(`/profile/${currentUser.username}`); }}
            >
              <div className="w-9 h-9 rounded-full overflow-hidden border border-white/20">
                <img
                  src={currentUser.avatarUrl || ""}
                  alt={currentUser.username}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-white font-bold text-sm drop-shadow-md">{currentUser.username}</span>
                {currentStory.created_at && (
                  <span className="text-white/50 text-[10px]">
                    {formatDistanceToNow(new Date(currentStory.created_at), { addSuffix: true })}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1">
              {/* Pause indicator */}
              {isPaused && (
                <div className="flex items-center gap-1 text-white/70 mr-1">
                  <Pause className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-medium">Paused</span>
                </div>
              )}

              {/* Mute toggle */}
              {isVideo && !isTextStory && (
                <button
                  onClick={toggleMute}
                  className="p-2 text-white/80 hover:text-white transition-colors hover:bg-white/10 rounded-full"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              )}

              {/* Delete (own story only) */}
              {isOwnStory && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDeleteConfirm(true);
                  }}
                  className="p-2 text-white/80 hover:text-red-400 transition-colors hover:bg-white/10 rounded-full"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}

              {/* Close */}
              <button
                onClick={(e) => { e.stopPropagation(); onClose(); }}
                className="p-2 text-white hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* === STORY CONTENT with slide transitions === */}
        <div
          className="flex-1 flex items-center justify-center overflow-hidden select-none relative"
          onClick={handleTap}
        >
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={`${userIndex}-${storyIndex}`}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 },
              }}
              className="absolute inset-0 flex items-center justify-center"
            >
              {/* Inner content: Text / Image / Video / Beam */}
              <div
                className="w-full h-full flex items-center justify-center bg-zinc-950 relative"
                style={
                  isTextStory && currentStory.background_color
                    ? { background: currentStory.background_color }
                    : undefined
                }
              >
                {isTextStory ? (
                  <div
                    className="w-[85%] h-[60%] rounded-[28px] border border-white/10 flex items-center justify-center px-6 text-center"
                    style={{ background: currentStory.background_color || '#000000' }}
                  >
                    <p className="text-white text-3xl md:text-4xl font-bold leading-relaxed break-words">
                      {currentStory.content}
                    </p>
                  </div>
                ) : (
                  <div className={cn(
                    "relative flex items-center justify-center transition-all duration-500 overflow-hidden",
                    isBeam ? "w-[85%] h-[60%] rounded-[28px] border border-white/10" : "w-full h-full"
                  )}>
                    {/* Beam attribution badge */}
                    {isBeam && post?.profiles?.username && (
                      <div className="absolute top-4 left-4 z-[70] flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                        <Avatar className="h-5 w-5 border border-white/20">
                          <AvatarImage src={post.profiles.avatar_url || ""} />
                          <AvatarFallback>{post.profiles.username?.[0] || "U"}</AvatarFallback>
                        </Avatar>
                        <span className="text-[10px] font-semibold text-white">@{post.profiles.username}</span>
                      </div>
                    )}

                    {/* Mention tags */}
                    {mentionProfiles.length > 0 && (
                      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-[70] flex flex-wrap justify-center gap-2">
                        {mentionProfiles.map((m: any) => (
                          <div
                            key={m.user_id}
                            className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10"
                          >
                            <span className="text-[11px] font-semibold text-white">@{m.username}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Media */}
                    {isVideo ? (
                      <video
                        ref={videoRef}
                        src={storyMedia}
                        autoPlay
                        playsInline
                        loop
                        muted={isMuted}
                        className="w-full h-full object-cover"
                        onLoadedMetadata={(e) => setVideoDuration(e.currentTarget.duration)}
                      />
                    ) : (
                      <img src={storyMedia} className="w-full h-full object-cover" />
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* === VISIT POST BUTTON (Beams) === */}
        {isBeam && (
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClose(); navigate(`/post/${currentStory.post_id}`); }}
            className="absolute bottom-36 left-1/2 -translate-x-1/2 bg-white text-black px-8 py-3.5 rounded-full font-black text-[11px] uppercase tracking-widest shadow-2xl active:scale-95 transition-all z-[100] flex items-center gap-2 pointer-events-auto cursor-pointer"
          >
            Visit Post <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* === FOOTER (Reply / View Count) === */}
        <div className="absolute bottom-0 inset-x-0 p-5 pb-10 bg-gradient-to-t from-black/90 to-transparent z-[60] flex items-center gap-4">
          {!isOwnStory ? (
            <div className="flex items-center gap-4 w-full pointer-events-auto">
              <Input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Reply..."
                className="flex-1 bg-white/10 border-none text-white rounded-full h-12 px-6 placeholder:text-white/40 focus-visible:ring-1 focus-visible:ring-white/30"
                onFocus={() => setIsPaused(true)}
                onBlur={() => setIsPaused(false)}
              />
              <button onClick={handleSendReply} className="text-purple-500 hover:text-purple-400 transition-colors" disabled={isSendingReply || !replyText.trim()}>
                {isSendingReply ? <Loader2 className="animate-spin w-6 h-6" /> : <Send className="w-6 h-6" />}
              </button>
              <button onClick={(e) => { e.stopPropagation(); handleLike(); }} className={cn("transition-transform active:scale-75", liked ? "text-purple-500" : "text-white")}>
                <Heart className={cn("w-6 h-6", liked ? "fill-current" : "")} />
              </button>
            </div>
          ) : (
            <div className="flex w-full justify-end pointer-events-auto">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowViewers(true);
                  setIsPaused(true);
                }}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white text-sm px-4 py-2.5 rounded-full transition-colors"
              >
                <Eye className="w-5 h-5" />
                <span className="font-medium">
                  {realtimeViewCount} view{realtimeViewCount === 1 ? '' : 's'}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* === DESKTOP NAV ARROWS === */}
        <div className="hidden md:flex absolute inset-y-0 left-0 right-0 items-center justify-between pointer-events-none px-3 z-[55]">
          <button
            type="button"
            className={cn(
              "inline-flex items-center justify-center",
              "h-10 w-10 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors pointer-events-auto",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50",
              "disabled:pointer-events-none disabled:opacity-30",
              storyIndex === 0 && userIndex === 0 && "opacity-30 cursor-not-allowed"
            )}
            onClick={(e) => { e.stopPropagation(); handlePrev(); }}
            disabled={storyIndex === 0 && userIndex === 0}
            aria-label="Previous story"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            className={cn(
              "inline-flex items-center justify-center",
              "h-10 w-10 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors pointer-events-auto",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            )}
            onClick={(e) => { e.stopPropagation(); handleNext(); }}
            aria-label={storyIndex === currentUser.stories.length - 1 && userIndex === users.length - 1 ? "Close" : "Next story"}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* === VIEWERS LIST (Own Story Only) === */}
        {isOwnStory && showViewers && (
          <div
            className="absolute inset-0 bg-black/60 z-[80] flex items-end md:items-center justify-center"
            onClick={() => {
              setShowViewers(false);
              setIsPaused(false);
            }}
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="w-full max-w-md max-h-[60vh] bg-zinc-900/95 rounded-t-3xl md:rounded-3xl p-4 pt-3 border border-white/10 overflow-hidden backdrop-blur-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-white/70" />
                  <span className="text-sm font-semibold text-white">
                    {realtimeViewCount} view{realtimeViewCount === 1 ? '' : 's'}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setShowViewers(false);
                    setIsPaused(false);
                  }}
                  className="p-1 text-white/60 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 max-h-[45vh] overflow-y-auto pr-1">
                {viewers.length === 0 ? (
                  <p className="text-xs text-white/60">No viewers yet.</p>
                ) : (
                  viewers.map((viewer) => (
                    <div key={viewer.id} className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7">
                          <AvatarImage src={viewer.profile?.avatar_url || undefined} />
                          <AvatarFallback>
                            {viewer.profile?.username?.[0] || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="text-sm text-white">
                            {viewer.profile?.username || 'Unknown'}
                          </span>
                          {viewer.viewed_at && (
                            <span className="text-[10px] text-white/50">
                              {formatDistanceToNow(new Date(viewer.viewed_at), { addSuffix: true })}
                            </span>
                          )}
                        </div>
                      </div>
                      {viewer.hasLiked && (
                        <Heart className="w-4 h-4 text-purple-500 fill-purple-500" />
                      )}
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}

        {/* === DELETE CONFIRMATION (Own Story Only) === */}
        {isOwnStory && showDeleteConfirm && (
          <div className="absolute top-20 inset-x-0 z-[90] flex justify-center pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="pointer-events-auto bg-black/90 border border-red-500/40 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xl backdrop-blur-xl"
            >
              <span className="text-xs text-white/90">Delete this story?</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDeleteConfirm(false);
                }}
                className="text-xs px-3 py-1 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDeleteConfirm(false);
                  handleDeleteStory();
                }}
                className="text-xs px-3 py-1 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </motion.div>
          </div>
        )}

        {/* === HEART ANIMATION === */}
        <AnimatePresence>
          {showHeartAnim && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 0 }}
              animate={{ opacity: 1, scale: 2.5, y: -100 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none z-[100]"
            >
              <Heart className="w-20 h-20 fill-purple-500 text-purple-500 drop-shadow-[0_0_20px_purple]" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>,
    document.body
  );
}