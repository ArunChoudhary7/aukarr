import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const FAQ_ITEMS = [
    { q: "How do I verify my student ID?", a: "Go to Profile > Edit > Verify Student Status. Upload your ID card." },
    { q: "Who can see my posts?", a: "If your account is Public, everyone. If Private, only followers." },
    { q: "How does Aura work?", a: "Aura is earned by engagement on your posts and reels. More likes = more Aura." },
    { q: "Can I delete messages?", a: "Yes, long press a message to delete it." },
    { q: "Is the detailed map working?", a: "It is currently in Beta. Some blocks may be missing." },
    { q: "How do I create a Circle?", a: "Go to the Circles tab and tap the '+' button to start your own community." },
    { q: "How to leave a Circle?", a: "Inside a Circle, tap the header/settings and select 'Leave Circle'." },
    { q: "Can I change the app theme?", a: "Yes, go to Profile > Edit Profile > Theme to customize your look." },
    { q: "How to invite friends to a Circle?", a: "If you are an admin, open the Circle settings and use the 'Invite Squad' panel." },
];

interface HelpCenterSheetProps {
    open: boolean;
    onClose: () => void;
}

export function HelpCenterSheet({ open, onClose }: HelpCenterSheetProps) {
    return (
        <Sheet open={open} onOpenChange={onClose}>
            <SheetContent side="bottom" className="rounded-t-[32px] glass-card border-white/10 pb-8 h-[85vh] overflow-y-auto">
                <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-6 mt-2" />
                <h2 className="px-6 text-xl font-black italic uppercase tracking-tighter mb-6">Help Center</h2>
                <div className="px-6">
                    <Accordion type="single" collapsible className="w-full space-y-2">
                        {FAQ_ITEMS.map((item, i) => (
                            <AccordionItem key={i} value={`item-${i}`} className="border-b border-white/5">
                                <AccordionTrigger className="text-sm font-bold text-left hover:no-underline hover:text-primary transition-colors">
                                    {item.q}
                                </AccordionTrigger>
                                <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
                                    {item.a}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            </SheetContent>
        </Sheet>
    );
}
