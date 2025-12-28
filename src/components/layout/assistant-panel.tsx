
import { cn } from "@/lib/utils";

type PanelSide = "left" | "right";
type PanelMode = "docked" | "floating";

interface AssistantPanelProps {
    side: PanelSide;
    mode: PanelMode;
    open: boolean;
    width?: number;
    onOpen: () => void;
    onClose: () => void;
    children: React.ReactNode;
}

export function AssistantPanel({
    side,
    mode,
    open,
    width = 320,
    onOpen,
    onClose,
    children,
}: AssistantPanelProps) {
    const isLeft = side === "left";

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

                {!open && (
                    <EdgeHandle side={side} onOpen={onOpen} />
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

            {!open && (
                <EdgeHandle side={side} onOpen={onOpen} floating />
            )}
        </>
    );
}

interface EdgeHandleProps {
    side: "left" | "right";
    onOpen: () => void;
    floating?: boolean;
}

function EdgeHandle({ side, onOpen, floating }: EdgeHandleProps) {
    const isLeft = side === "left";

    return (
        <div
            role="button"
            onClick={onOpen}
            title="Open assistant"
            className={cn(
                "absolute top-0 bottom-0 z-40 w-4",
                "cursor-ew-resize",
                "hover:bg-(--accent-primary)/10 transition-colors",
                isLeft ? "left-0" : "right-0",
                floating && "pointer-events-auto"
            )}
        >
            <div
                className="
          absolute top-1/2 left-1/2
          -translate-x-1/2 -translate-y-1/2
          w-1 h-8 rounded-full
          bg-border-default
        "
            />
        </div>
    );
}