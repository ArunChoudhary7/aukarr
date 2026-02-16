import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { isAdminOrDeveloper } from "@/types";
import type { Profile } from "@/types";

interface VerificationSheetProps {
    open: boolean;
    onClose: () => void;
    profile: Profile | null;
    userId: string;
    onRefreshProfile: () => Promise<void>;
}

export function VerificationSheet({ open, onClose, profile, userId, onRefreshProfile }: VerificationSheetProps) {
    const [isVerifying, setIsVerifying] = useState(false);

    const handleVerificationPayment = async () => {
        try {
            setIsVerifying(true);

            const { error } = await supabase.from("profiles").update({
                verification_status: "pending",
                verified_title: null,
                verification_date: new Date().toISOString(),
            }).eq("user_id", userId);

            if (error) throw error;

            // Notify admins (role-based, not hardcoded username)
            const { data: adminUsers } = await supabase
                .from("profiles")
                .select("user_id")
                .in("role", ["admin", "developer"])
                .limit(5);

            if (adminUsers && adminUsers.length > 0) {
                const notifications = adminUsers.map((admin) => ({
                    user_id: admin.user_id,
                    type: "system",
                    title: "Verification Request",
                    body: `@${profile?.username} requested verification. Check payment.`,
                    data: { requester_id: userId, type: "verification_request" },
                    is_read: false,
                }));
                await supabase.from("notifications").insert(notifications);
            }

            await onRefreshProfile();
            toast.success("Verification Request Sent!");
            onClose();
        } catch (error) {
            console.error("Verification error:", error);
            toast.error("Request failed. Please try again.");
        } finally {
            setIsVerifying(false);
        }
    };

    const isAdmin = isAdminOrDeveloper(profile);

    const openPaymentEmail = () => {
        window.location.href = `mailto:arunc0799@gmail.com?subject=New Verification Request: @${profile?.username}&body=I have paid Rs 49 for verification. My User ID: ${profile?.user_id}. Please verify my badge.`;
    };

    return (
        <Sheet open={open} onOpenChange={onClose}>
            <SheetContent side="bottom" className="rounded-t-[32px] glass-card border-white/10 pb-8 max-h-[90vh] overflow-y-auto">
                <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-6 mt-2" />
                <SheetTitle className="hidden">Verification</SheetTitle>

                <div className="px-6 flex flex-col items-center">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-400 to-cyan-500 shadow-[0_0_30px_rgba(52,211,153,0.4)] flex items-center justify-center mb-6">
                        <ShieldCheck className="w-10 h-10 text-white" />
                    </div>

                    <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-2">
                        {profile?.is_verified
                            ? "You are Verified"
                            : profile?.verification_status === "pending"
                                ? "Request Pending"
                                : "Get Verified"}
                    </h2>

                    {/* VERIFIED STATE */}
                    {profile?.is_verified ? (
                        <div className="text-center w-full">
                            <p className="text-sm text-muted-foreground font-medium mb-8">
                                Your verification is active and valid until <br />
                                <span className="text-white font-bold">
                                    {profile?.verification_expiry
                                        ? new Date(profile.verification_expiry).toLocaleDateString()
                                        : "Indefinite"}
                                </span>
                            </p>
                            <Button className="w-full h-12 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold border border-white/10" disabled>
                                Verification Active
                            </Button>
                        </div>

                        /* PENDING STATE */
                    ) : profile?.verification_status === "pending" ? (
                        <div className="text-center w-full">
                            <div className="p-6 rounded-3xl bg-secondary/20 border border-white/5 mb-8">
                                <p className="text-sm font-bold text-muted-foreground mb-2">Wait Pending...</p>
                                <p className="text-xs opacity-50 mb-4">
                                    You have submitted a request. Our admins will verify your payment and approve your badge shortly.
                                </p>

                                {isAdmin ? (
                                    <div className="p-4 mb-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-center">
                                        <p className="text-[10px] text-yellow-500 font-bold uppercase tracking-widest leading-relaxed">
                                            Admin View: You have a pending request, but can still see the payment portal for testing.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-500 text-[10px] font-black uppercase tracking-widest border border-yellow-500/20">
                                        Pending Approval
                                    </div>
                                )}
                            </div>

                            {!isAdmin && (
                                <div className="space-y-3">
                                    <p className="text-[10px] text-muted-foreground/60 max-w-xs mx-auto mb-2">
                                        If you have already paid and are not verified yet:
                                    </p>
                                    <Button
                                        onClick={() => {
                                            window.location.href = `mailto:arunc0799@gmail.com?subject=Verification Payment Issue: @${profile?.username}&body=I have paid for verification but my status is still pending. My User ID: ${profile?.user_id}`;
                                        }}
                                        variant="outline"
                                        className="w-full h-10 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border-white/10"
                                    >
                                        Mail us at arunc0799@gmail.com
                                    </Button>
                                    <Button onClick={onClose} className="w-full h-12 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold border border-white/10">
                                        Close
                                    </Button>
                                </div>
                            )}

                            {/* Admin bypass: show payment UI for testing */}
                            {isAdmin && (
                                <div className="w-full mt-8 border-t border-white/10 pt-8">
                                    <PaymentUI
                                        isVerifying={isVerifying}
                                        onPay={async () => {
                                            await handleVerificationPayment();
                                            setTimeout(openPaymentEmail, 1000);
                                        }}
                                        buttonLabel="Test Payment Button"
                                    />
                                </div>
                            )}
                        </div>

                        /* DEFAULT: NOT VERIFIED */
                    ) : (
                        <div className="w-full">
                            <p className="text-center text-xs text-muted-foreground/80 font-medium mb-8 max-w-xs mx-auto">
                                Stand out with a verified badge next to your name. Scan the QR code below to pay and submit your request.
                            </p>
                            <div className="space-y-6">
                                <PaymentUI
                                    isVerifying={isVerifying}
                                    onPay={async () => {
                                        await handleVerificationPayment();
                                        setTimeout(openPaymentEmail, 1000);
                                    }}
                                    buttonLabel={isVerifying ? "Sending Request..." : "I have Paid ₹49"}
                                    showValidity
                                />
                                <p className="text-center text-[10px] text-muted-foreground/50 max-w-xs mx-auto leading-relaxed">
                                    By clicking above, you confirm that you have completed the payment. Abuse of this system may lead to account suspension.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}

// --- Internal sub-component for the QR + Pay button ---
function PaymentUI({
    isVerifying,
    onPay,
    buttonLabel,
    showValidity = false,
}: {
    isVerifying: boolean;
    onPay: () => void;
    buttonLabel: string;
    showValidity?: boolean;
}) {
    return (
        <div className="p-6 rounded-3xl bg-secondary/20 border border-white/5 flex flex-col items-center text-center">
            <p className="text-xs font-black uppercase tracking-widest text-primary mb-4">Scan to Pay</p>
            <div className="w-48 h-48 bg-white p-2 rounded-2xl mb-4 relative overflow-hidden group">
                <div className="w-full h-full bg-white flex items-center justify-center relative z-10">
                    <img src="/payment-qr.png" alt="Payment QR" className="w-full h-full object-contain" />
                </div>
                <div className="absolute top-0 left-0 w-full h-1 bg-primary/50 shadow-[0_0_15px_#22c55e] z-20 animate-[scan_2s_ease-in-out_infinite]" />
            </div>
            <p className="font-black text-2xl italic tracking-tight">₹49.00</p>
            {showValidity && (
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mt-1">Valid for 30 Days</p>
            )}
            <div className="mt-4 w-full">
                <Button
                    onClick={onPay}
                    disabled={isVerifying}
                    className="w-full h-12 rounded-xl font-black uppercase tracking-widest bg-emerald-500 hover:bg-emerald-600 text-black shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                    {buttonLabel}
                </Button>
            </div>
        </div>
    );
}
