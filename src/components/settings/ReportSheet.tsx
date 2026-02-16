import { useState } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ReportSheetProps {
    open: boolean;
    onClose: () => void;
    userId: string;
}

export function ReportSheet({ open, onClose, userId }: ReportSheetProps) {
    const [reportText, setReportText] = useState("");

    const handleSendReport = async () => {
        if (!reportText.trim()) return;

        const { error } = await supabase.from("support_tickets").insert({
            user_id: userId,
            type: "bug",
            message: reportText,
            status: "open",
        });

        if (error) {
            console.error("Report Error:", error);
            toast.error(`Failed to submit: ${error.message}`);
        } else {
            toast.success("Report submitted to our architects. We will look into it shortly.");
            setReportText("");
            setTimeout(() => onClose(), 1500);
        }
    };

    return (
        <Sheet open={open} onOpenChange={onClose}>
            <SheetContent side="bottom" className="rounded-t-[32px] glass-card border-white/10 pb-8 min-h-[60vh]">
                <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-6 mt-2" />
                <h2 className="px-6 text-xl font-black italic uppercase tracking-tighter mb-2">Report Issue</h2>
                <p className="px-6 text-[11px] text-muted-foreground font-medium mb-6 uppercase tracking-widest">
                    Found a bug? Let the architects know.
                </p>
                <div className="px-6 space-y-4">
                    <Textarea
                        value={reportText}
                        onChange={(e) => setReportText(e.target.value)}
                        placeholder="Type your problem here..."
                        className="bg-secondary/30 border-white/5 rounded-2xl min-h-[150px] resize-none focus:ring-1 focus:ring-primary/50"
                    />
                    <Button
                        onClick={handleSendReport}
                        className="w-full h-12 rounded-xl font-black uppercase tracking-widest bg-primary text-black hover:bg-primary/90 mt-2"
                    >
                        Send Report
                    </Button>

                    <div className="pt-4 mt-2 border-t border-white/5 text-center">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1 font-bold">Urgent Issue?</p>
                        <p className="text-xs font-medium">
                            Alternatively, you can mail us at{" "}
                            <a href="mailto:arunc0799@gmail.com" className="text-primary hover:underline">arunc0799@gmail.com</a>
                        </p>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
