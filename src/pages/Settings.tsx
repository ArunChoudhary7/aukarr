import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { signOut } from "@/lib/supabase";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@/theme/themeProvider";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { EditProfileModal } from "@/components/profile/EditProfileModal";
import {
    Settings as SettingsIcon, User, Palette, Bell,
    Shield, LogOut, ChevronRight, Eye, Check, Sparkles
} from "lucide-react";

export default function Settings() {
    const navigate = useNavigate();
    const { profile, refreshProfile } = useAuth();
    const { atmosphere, changeAtmosphere, isTitanium, atmospheres } = useTheme();
    const [editProfileOpen, setEditProfileOpen] = useState(false);

    const sections = [
        {
            title: "Account",
            items: [
                { icon: <User className="w-4 h-4" />, label: "Edit Profile", action: () => setEditProfileOpen(true) },
                { icon: <Bell className="w-4 h-4" />, label: "Notifications", action: () => { } },
                { icon: <Shield className="w-4 h-4" />, label: "Privacy & Security", action: () => { } },
            ]
        },
        {
            title: "Preferences",
            items: [
                { icon: <Eye className="w-4 h-4" />, label: "Content Preferences", action: () => { } },
            ]
        }
    ];

    return (
        <AppLayout>
            <div className="space-y-8">
                {/* Header */}
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                        <SettingsIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight font-display">Settings</h1>
                        <p className="text-[13px] text-muted-foreground">Manage your account and preferences</p>
                    </div>
                </div>

                {/* Atmosphere Picker */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="super-card"
                >
                    <div className="flex items-center gap-2 mb-2">
                        <Palette className="w-4 h-4 text-primary" />
                        <span className="text-[14px] font-semibold tracking-tight">App Theme</span>
                    </div>
                    <p className={cn("text-[13px] mb-5", isTitanium ? "text-zinc-500" : "text-muted-foreground")}>
                        Choose a color atmosphere for the entire app.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {atmospheres.map(theme => (
                            <button
                                key={theme.id}
                                onClick={() => changeAtmosphere(theme.id)}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 text-left group",
                                    atmosphere === theme.id
                                        ? isTitanium
                                            ? "bg-zinc-100 ring-1 ring-zinc-300"
                                            : "bg-white/[0.06] ring-1 ring-white/[0.1]"
                                        : isTitanium
                                            ? "hover:bg-zinc-50"
                                            : "hover:bg-white/[0.03]"
                                )}
                            >
                                <div
                                    className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
                                    style={{
                                        backgroundColor: theme.color,
                                        boxShadow: atmosphere === theme.id ? `0 0 12px -2px ${theme.color}` : "none"
                                    }}
                                >
                                    {atmosphere === theme.id && (
                                        <Check className="w-2.5 h-2.5 text-white drop-shadow" strokeWidth={3} />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <span className="text-[13px] font-semibold block">{theme.name}</span>
                                    <span className={cn("text-[11px] block", isTitanium ? "text-zinc-400" : "text-white/25")}>
                                        {theme.description}
                                    </span>
                                </div>
                                {atmosphere === theme.id && (
                                    <Sparkles className="w-3.5 h-3.5 text-primary animate-pulse" />
                                )}
                            </button>
                        ))}
                    </div>
                </motion.div>

                {/* Settings Sections */}
                {sections.map((section, sIdx) => (
                    <motion.div
                        key={section.title}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: (sIdx + 1) * 0.1 }}
                        className="super-card"
                    >
                        <span className="text-[14px] font-semibold tracking-tight mb-4 block">{section.title}</span>
                        <div className="space-y-1">
                            {section.items.map((item, idx) => (
                                <button
                                    key={idx}
                                    onClick={item.action}
                                    className={cn(
                                        "w-full flex items-center justify-between px-3 py-3 rounded-xl transition-colors group",
                                        isTitanium ? "hover:bg-zinc-50" : "hover:bg-white/[0.03]"
                                    )}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-muted-foreground">{item.icon}</span>
                                        <span className="text-[14px] font-medium">{item.label}</span>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                                </button>
                            ))}
                        </div>
                    </motion.div>
                ))}

                {/* Sign Out */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <Button
                        variant="ghost"
                        className="w-full justify-start gap-3 h-12 rounded-xl text-red-400 hover:bg-red-400/5 hover:text-red-400 text-[14px] font-medium"
                        onClick={async () => { await signOut(); navigate("/landing"); }}
                    >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </Button>
                </motion.div>
            </div>

            {/* Edit Profile Modal */}
            {profile && (
                <EditProfileModal
                    open={editProfileOpen}
                    onOpenChange={setEditProfileOpen}
                    profile={profile}
                    onProfileUpdated={refreshProfile}
                />
            )}
        </AppLayout>
    );
}
