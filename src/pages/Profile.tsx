import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { cn, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FeedPost } from "@/components/feed/FeedPost";
import { EditProfileModal } from "@/components/profile/EditProfileModal";
import { useTheme } from "@/theme/themeProvider";
import {
    MapPin, Calendar, Link as LinkIcon, Settings,
    UserPlus, MessageCircle, Loader2, ShieldCheck,
    Globe, ExternalLink, Zap, Grid3X3, Bookmark
} from "lucide-react";

export default function Profile() {
    const { username } = useParams();
    const navigate = useNavigate();
    const { user, profile: myProfile, refreshProfile } = useAuth();
    const { isTitanium } = useTheme();
    const [profileData, setProfileData] = useState<any>(null);
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<"posts" | "saved">("posts");
    const isOwnProfile = !username || username === myProfile?.username;

    const fetchProfile = async () => {
        try {
            let query = supabase.from("profiles").select("*");
            if (username) {
                query = query.eq("username", username);
            } else if (user) {
                query = query.eq("id", user.id);
            }
            const { data } = await query.single();
            setProfileData(data);

            if (data) {
                const { data: postsData } = await supabase
                    .from("posts")
                    .select(`*, profiles:user_id(full_name, username, avatar_url, role)`)
                    .eq("user_id", data.id || data.user_id)
                    .order("created_at", { ascending: false });
                setPosts(postsData || []);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, [username, user]);

    const handleProfileUpdated = async () => {
        await refreshProfile();
        await fetchProfile();
    };

    if (loading) {
        return (
            <AppLayout>
                <div className="flex justify-center py-24">
                    <Loader2 className="w-5 h-5 text-primary/40 animate-spin" />
                </div>
            </AppLayout>
        );
    }

    if (!profileData) {
        return (
            <AppLayout>
                <div className="super-card p-10 text-center">
                    <h2 className="text-lg font-semibold font-display">User not found</h2>
                    <p className="text-[13px] text-muted-foreground mt-1">This profile doesn't exist.</p>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="space-y-6">
                {/* Cover + Avatar Section */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="super-card p-0 overflow-hidden"
                >
                    {/* Cover Image */}
                    <div className={cn(
                        "relative h-36 md:h-44 overflow-hidden",
                        isTitanium ? "bg-gradient-to-br from-zinc-200 via-zinc-100 to-zinc-200" : "bg-gradient-to-br from-primary/20 via-accent/10 to-primary/5"
                    )}>
                        {profileData.cover_url ? (
                            <img
                                src={profileData.cover_url}
                                alt="Cover"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="absolute inset-0">
                                <div className="absolute inset-0 opacity-30">
                                    <div className="absolute top-0 left-1/4 w-32 h-32 bg-primary/30 rounded-full blur-[60px]" />
                                    <div className="absolute bottom-0 right-1/4 w-40 h-40 bg-accent/20 rounded-full blur-[80px]" />
                                </div>
                            </div>
                        )}
                        {/* Gradient overlay */}
                        <div className={cn(
                            "absolute inset-0",
                            isTitanium
                                ? "bg-gradient-to-t from-white/80 to-transparent"
                                : "bg-gradient-to-t from-[#050507]/80 to-transparent"
                        )} />
                    </div>

                    {/* Profile Info */}
                    <div className="relative px-5 md:px-6 pb-5 md:pb-6">
                        {/* Avatar — overlapping the cover */}
                        <div className="flex items-end justify-between -mt-12 md:-mt-14 mb-4">
                            <Avatar className={cn(
                                "w-20 h-20 md:w-24 md:h-24 ring-4 ring-offset-0 shadow-xl",
                                isTitanium ? "ring-white" : "ring-[#0a0a0c]"
                            )}>
                                <AvatarImage src={profileData.avatar_url || ""} />
                                <AvatarFallback className="text-xl font-bold bg-primary/10 text-primary">
                                    {getInitials(profileData.full_name)}
                                </AvatarFallback>
                            </Avatar>

                            <div className="flex gap-2 pt-14">
                                {isOwnProfile ? (
                                    <Button
                                        variant="outline"
                                        className={cn(
                                            "rounded-xl h-9 text-[13px] font-medium gap-1.5 press",
                                            isTitanium ? "border-zinc-200 hover:bg-zinc-50" : "border-white/10 hover:bg-white/5"
                                        )}
                                        onClick={() => setEditModalOpen(true)}
                                    >
                                        <Settings className="w-3.5 h-3.5" />
                                        Edit Profile
                                    </Button>
                                ) : (
                                    <>
                                        <Button className="rounded-xl h-9 text-[13px] font-medium bg-primary text-primary-foreground press gap-1.5">
                                            <UserPlus className="w-3.5 h-3.5" />
                                            Follow
                                        </Button>
                                        <Button variant="outline" size="icon" className="rounded-xl h-9 w-9">
                                            <MessageCircle className="w-4 h-4" />
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Name & Username */}
                        <div className="space-y-1 mb-3">
                            <div className="flex items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight font-display">{profileData.full_name}</h1>
                                {profileData.role === "admin" && (
                                    <ShieldCheck className="w-4 h-4 text-blue-400" />
                                )}
                            </div>
                            <p className="text-[13px] text-muted-foreground">@{profileData.username}</p>
                        </div>

                        {/* Bio */}
                        {profileData.bio && (
                            <p className={cn(
                                "text-[14px] leading-relaxed max-w-lg mb-3",
                                isTitanium ? "text-zinc-600" : "text-white/60"
                            )}>
                                {profileData.bio}
                            </p>
                        )}

                        {/* Meta Info */}
                        <div className="flex flex-wrap gap-4 text-[12px] text-muted-foreground mb-5">
                            {profileData.department && (
                                <span className="flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5" />
                                    {profileData.department}
                                </span>
                            )}
                            {profileData.year && (
                                <span className="flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5" />
                                    Year {profileData.year}
                                </span>
                            )}
                            {profileData.website && (
                                <a
                                    href={profileData.website}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 text-primary hover:underline"
                                >
                                    <Globe className="w-3.5 h-3.5" />
                                    {profileData.website.replace(/^https?:\/\//, '').slice(0, 30)}
                                    <ExternalLink className="w-3 h-3" />
                                </a>
                            )}
                        </div>

                        {/* Stats row */}
                        <div className={cn(
                            "flex gap-6 pt-4 border-t",
                            isTitanium ? "border-zinc-100" : "border-white/[0.04]"
                        )}>
                            {[
                                { value: posts.length, label: "Posts" },
                                { value: profileData.followers_count || 0, label: "Followers" },
                                { value: profileData.following_count || 0, label: "Following" },
                                { value: profileData.aura_points || 0, label: "Aura", icon: <Zap className="w-3 h-3 text-amber-400 inline ml-0.5" /> },
                            ].map((stat, idx) => (
                                <div key={idx} className="text-center">
                                    <div className="text-lg font-bold tracking-tight flex items-center justify-center gap-0.5">
                                        {stat.value}
                                        {stat.icon}
                                    </div>
                                    <div className="text-[12px] text-muted-foreground">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Tab Selector */}
                <div className={cn(
                    "flex rounded-2xl p-1 gap-1",
                    isTitanium ? "bg-zinc-100" : "bg-white/[0.03]"
                )}>
                    {[
                        { id: "posts" as const, icon: Grid3X3, label: "Posts" },
                        { id: "saved" as const, icon: Bookmark, label: "Saved" },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-300",
                                activeTab === tab.id
                                    ? isTitanium
                                        ? "bg-white text-zinc-900 shadow-sm"
                                        : "bg-white/[0.06] text-white"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Posts */}
                <div>
                    {activeTab === "posts" && (
                        posts.length > 0 ? (
                            <div className="space-y-2">
                                {posts.map(post => (
                                    <FeedPost key={post.id} post={post} />
                                ))}
                            </div>
                        ) : (
                            <div className="super-card p-8 text-center">
                                <Grid3X3 className="w-8 h-8 mx-auto mb-3 text-muted-foreground/30" />
                                <p className="text-[13px] text-muted-foreground">
                                    {isOwnProfile ? "You haven't posted anything yet." : "No posts yet."}
                                </p>
                            </div>
                        )
                    )}
                    {activeTab === "saved" && (
                        <div className="super-card p-8 text-center">
                            <Bookmark className="w-8 h-8 mx-auto mb-3 text-muted-foreground/30" />
                            <p className="text-[13px] text-muted-foreground">Saved posts will appear here.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Profile Modal */}
            {isOwnProfile && profileData && (
                <EditProfileModal
                    open={editModalOpen}
                    onOpenChange={setEditModalOpen}
                    profile={profileData}
                    onProfileUpdated={handleProfileUpdated}
                />
            )}
        </AppLayout>
    );
}
