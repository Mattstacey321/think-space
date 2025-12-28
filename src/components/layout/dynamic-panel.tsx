import { cn } from "@/lib/utils";

type PanelMode = "docked" | "floating";

interface DynamicPanelProps {
    open: boolean;
    width?: number;
    position?: 'left' | 'right';
    mode: PanelMode;
    children: React.ReactNode;
}

export function DynamicPanel({ open, children, width, position, mode }: DynamicPanelProps) {
    const isLeft = position === "left";

    /* =========================
       DOCKED MODE
       ========================= */
    if (mode === "docked") {
        return (
            <>
                {open && (
                    <div
                        className={cn(
                            "relative z-20 bg-surface-card",
                            isLeft
                                ? "border-r border-border-default"
                                : "border-l border-border-default"
                        )}
                        style={{ width }}
                    >
                        {children}
                    </div>
                )}
            </>
        );
    }

    /* =========================
       FLOATING MODE
       ========================= */
    return (
        <>
            {open && (
                <div
                    className={cn(
                        "absolute z-30 flex flex-col",
                        "bg-surface-card",
                        "rounded-2xl shadow-xl",
                        "border border-border-default",
                        "top-4 bottom-4",
                        "overflow-hidden",
                        isLeft ? "left-4" : "right-4"
                    )}
                    style={{ width }}
                >
                    {children}
                </div>
            )}
        </>
    );
}