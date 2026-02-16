import { Switch } from "@/components/ui/switch";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import type { NotificationSettings } from "@/types";

interface NotificationsSheetProps {
    open: boolean;
    onClose: () => void;
    settings: NotificationSettings;
    onUpdateSetting: (key: keyof NotificationSettings, value: boolean) => void;
}

export function NotificationsSheet({ open, onClose, settings, onUpdateSetting }: NotificationsSheetProps) {
    const toggleKeys: (keyof NotificationSettings)[] = ["likes", "comments", "follows", "messages"];

    return (
        <Sheet open={open} onOpenChange={onClose}>
            <SheetContent side="bottom" className="rounded-t-[32px] glass-card border-white/10 pb-8 h-[60vh]">
                <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-6 mt-2" />
                <h2 className="px-6 text-xl font-black italic uppercase tracking-tighter mb-8">Alerts</h2>
                <div className="space-y-4 px-4">
                    {toggleKeys.map((key) => (
                        <div key={key} className="flex items-center justify-between p-4 rounded-2xl bg-white/5">
                            <span className="text-sm font-bold uppercase tracking-wider">{key}</span>
                            <Switch checked={settings[key]} onCheckedChange={(v) => onUpdateSetting(key, v)} />
                        </div>
                    ))}
                </div>
            </SheetContent>
        </Sheet>
    );
}
