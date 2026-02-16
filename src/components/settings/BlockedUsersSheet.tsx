import { useState, useEffect } from "react";
import { ShieldAlert } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { BlockedUser } from "@/types";

interface BlockedUsersSheetProps {
    open: boolean;
    onClose: () => void;
    userId: string;
}

export function BlockedUsersSheet({ open, onClose, userId }: BlockedUsersSheetProps) {
    const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);

    useEffect(() => {
        if (!open) return;

        const fetchBlocked = async () => {
            const { data } = await supabase
                .from("blocks")
                .select("id, blocked_id, created_at")
                .eq("blocker_id", userId);

            if (data && data.length > 0) {
                const userIds = data.map((b) => b.blocked_id);
                const { data: profiles } = await supabase
                    .from("profiles")
                    .select("user_id, username, full_name, avatar_url")
                    .in("user_id", userIds);

                const merged: BlockedUser[] = data.map((b) => ({
                    ...b,
                    profile: profiles?.find((p) => p.user_id === b.blocked_id) || null,
                }));
                setBlockedUsers(merged);
            } else {
                setBlockedUsers([]);
            }
        };

        fetchBlocked();
    }, [open, userId]);

    const handleUnblock = async (blockId: string, username: string) => {
        await supabase.from("blocks").delete().eq("id", blockId);
        setBlockedUsers((prev) => prev.filter((b) => b.id !== blockId));
        toast.success(`Unblocked @${username}`);
    };

    return (
        <Sheet open={open} onOpenChange={onClose}>
            <SheetContent side="bottom" className="rounded-t-[32px] glass-card border-white/10 pb-8 h-[60vh] overflow-y-auto">
                <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-6 mt-2" />
                <h2 className="px-6 text-xl font-black italic uppercase tracking-tighter mb-4">Blocked Accounts</h2>
                <div className="px-6">
                    {blockedUsers.length === 0 ? (
                        <div className="text-center py-10 opacity-30">
                            <ShieldAlert className="w-12 h-12 mx-auto mb-3" />
                            <p className="font-bold uppercase text-xs tracking-widest">No blocked users</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {blockedUsers.map((block) => (
                                <div key={block.id} className="flex items-center justify-between p-3 bg-secondary/20 rounded-2xl border border-white/5">
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-10 w-10">
                                            <AvatarImage src={block.profile?.avatar_url || ""} />
                                            <AvatarFallback className="bg-white/5 text-xs font-bold">
                                                {block.profile?.username?.[0]?.toUpperCase() || "?"}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="text-sm font-bold">{block.profile?.full_name || "Unknown User"}</p>
                                            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                                                @{block.profile?.username || "unknown"}
                                            </p>
                                        </div>
                                    </div>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="rounded-xl h-8 text-[10px] font-black uppercase tracking-widest border-red-500/20 text-red-400 hover:bg-red-500/10"
                                        onClick={() => handleUnblock(block.id, block.profile?.username || "unknown")}
                                    >
                                        Unblock
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}
