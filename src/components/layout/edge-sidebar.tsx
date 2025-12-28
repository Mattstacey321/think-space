import { cn } from '@/lib/utils';

type Edge = "left" | "right";

interface EdgeSidebarProps {
    side: Edge;
    open: boolean;
    width?: number; // px
    onOpen: () => void;
    children: React.ReactNode;
}

export function EdgeSidebar({
    side,
    open,
    width = 320,
    onOpen,
    children,
}: EdgeSidebarProps) {
    const isLeft = side === "left";

    return (
        <>
            {/* Sidebar */}
            {open && (
                <div
                    className={cn(
                        "relative shrink-0 z-20 bg-surface-card",
                        isLeft
                            ? "border-r border-border-default"
                            : "border-l border-border-default"
                    )}
                    style={{ width }}
                >
                    {children}
                </div>
            )}

            {/* Edge handle */}
            {!open && (
                <div
                    role="button"
                    onClick={onOpen}
                    title={`Open ${side} sidebar`}
                    className={cn(
                        "absolute top-0 bottom-0 z-30 w-4",
                        "cursor-ew-resize",
                        "hover:bg-(--accent-primary)/10 transition-colors",
                        isLeft ? "left-0" : "right-0"
                    )}
                >
                    <div
                        className={cn(
                            "absolute top-1/2 left-1/2",
                            "-translate-x-1/2 -translate-y-1/2",
                            "w-1 h-8 rounded-full",
                            "bg-border-default",
                            "group-hover:bg-accent-primary transition-colors"
                        )}
                    />
                </div>
            )}
        </>
    );
}