import { Lock } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Sheet, SheetContent } from "@/components/ui/sheet";

interface PrivacySheetProps {
    open: boolean;
    onClose: () => void;
    isPrivateAccount: boolean;
    showActivity: boolean;
    onPrivacyToggle: (value: boolean) => void;
    onActivityToggle: (value: boolean) => void;
}

export function PrivacySheet({
    open, onClose, isPrivateAccount, showActivity, onPrivacyToggle, onActivityToggle
}: PrivacySheetProps) {
    return (
        <Sheet open={open} onOpenChange={onClose}>
            <SheetContent side="bottom" className="rounded-t-[32px] glass-card border-white/10 pb-8 h-[60vh]">
                <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-6 mt-2" />
                <h2 className="px-6 text-xl font-black italic uppercase tracking-tighter mb-8">Privacy Control</h2>

                <div className="space-y-2 px-4">
                    <div className="p-5 rounded-3xl bg-secondary/30 border border-white/5 flex items-center justify-between">
                        <div className="flex items-start gap-4">
                            <Lock className="w-6 h-6 text-primary mt-1" />
                            <div>
                                <p className="font-bold text-sm">Private Account</p>
                                <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug w-48">Only followers can see your posts and stories.</p>
                            </div>
                        </div>
                        <Switch checked={isPrivateAccount} onCheckedChange={onPrivacyToggle} />
                    </div>

                    <div className="p-5 rounded-3xl bg-secondary/30 border border-white/5 flex items-center justify-between">
                        <div className="flex items-start gap-4">
                            <div className="w-6 h-6 text-green-500 relative flex items-center justify-center mt-1">
                                <span className="absolute w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_#22c55e]" />
                            </div>
                            <div>
                                <p className="font-bold text-sm">Activity Status</p>
                                <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug w-48">Allow others to see when you're active.</p>
                            </div>
                        </div>
                        <Switch checked={showActivity} onCheckedChange={onActivityToggle} />
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
