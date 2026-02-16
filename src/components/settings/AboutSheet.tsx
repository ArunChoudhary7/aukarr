import { Sheet, SheetContent } from "@/components/ui/sheet";

const DEVELOPERS = [
    "Ateef Ameer Shaikh",
    "Kartikay Gour",
    "Shlok SB",
    "Arun Choudhary",
];

interface AboutSheetProps {
    open: boolean;
    onClose: () => void;
}

export function AboutSheet({ open, onClose }: AboutSheetProps) {
    return (
        <Sheet open={open} onOpenChange={onClose}>
            <SheetContent side="bottom" className="rounded-t-[32px] glass-card border-white/10 pb-8 max-h-[85vh] overflow-y-auto">
                <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-6 mt-2" />

                <div className="flex flex-col items-center text-center mb-10">
                    <div className="w-20 h-20 rounded-[2rem] bg-gradient-to-tr from-primary to-purple-600 shadow-[0_0_30px_rgba(124,58,237,0.3)] flex items-center justify-center mb-6">
                        <span className="text-3xl font-black text-white italic">Au</span>
                    </div>
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter leading-none mb-2">Alliance Connect</h2>
                    <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-50">Campus Neural Network</p>
                </div>

                <p className="px-8 text-center text-xs text-muted-foreground/80 leading-relaxed font-medium mb-10">
                    Alliance Connect is the digital nervous system of our campus.
                    Designed to bridge the gap between students, ideas, and opportunities.
                    A platform where moments become memories and connections turn into collaborations.
                </p>

                <div className="px-6">
                    <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-6 text-center">Architects</h3>
                    <div className="space-y-3">
                        {DEVELOPERS.map((dev, i) => (
                            <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-white/10 to-transparent flex items-center justify-center font-black text-sm">
                                    {dev[0]}
                                </div>
                                <span className="font-bold text-sm tracking-wide">{dev}</span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-10 p-6 rounded-3xl bg-secondary/20 border border-white/5 text-center">
                        <h4 className="font-black text-sm uppercase mb-2">Developed at</h4>
                        <p className="text-xs font-medium opacity-60">College of Engineering & Design</p>
                        <p className="text-xs font-bold mt-1">Alliance University</p>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
