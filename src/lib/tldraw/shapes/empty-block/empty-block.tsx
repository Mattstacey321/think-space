import { cn } from '@/lib/utils';
import { Plus } from 'lucide-react';
import { useEffect } from 'react';
import { TLShapeId, useEditor, useValue } from 'tldraw';

export function EmptyBlock({ id }: { id: TLShapeId }) {
    const editor = useEditor();

    // Track selection state efficiently using useValue
    const isSelected = useValue(
        'is-selected',
        () => editor.getOnlySelectedShapeId() === id,
        [editor, id]
    );

    // Track hover state using Tldraw's native state instead of DOM events
    const isHovered = useValue(
        'is-hovered',
        () => editor.getHoveredShapeId() === id,
        [editor, id]
    );

    useEffect(
        () => {
            if (isHovered) {
                editor.setSelectedShapes([id])
            }
            else {
                editor.setSelectedShapes([])
            }
        },
        [isHovered]
    )

    return (
        <div
            style={{ userSelect: 'none' }}
            className={cn(
                "relative flex flex-col items-center justify-center text-center p-6 h-full w-full",
                "bg-white/80 backdrop-blur-sm rounded-xl",
                "border-2 border-dashed transition-all duration-200",
                // Base border logic
                isSelected
                    ? "border-accent-primary bg-white"
                    : isHovered
                        ? "border-primary/60 bg-white scale-105"
                        : "border-primary/30",
                // Depth/Shadow logic
                "shadow-[0_8px_30px_rgb(0,0,0,0.08)]",
            )}
        >
            {/* Custom Selection Ring - Separate element for independent border radius control */}
            {isSelected && (
                <div className="absolute inset-[-4px] rounded-[16px] border-2 border-accent-subtle pointer-events-none z-50" />
            )}

            <div className={cn(
                "mb-4 size-12 rounded-full flex items-center justify-center",
                "bg-slate-50 text-slate-300",
                "transition-colors duration-300",
                (isHovered || isSelected) && "bg-primary/5 text-primary"
            )}>
                <Plus className="text-[28px]" />
            </div>
            <h3 className={cn(
                "text-slate-400 text-lg font-medium leading-tight mb-2 transition-colors",
                (isHovered || isSelected) && "text-slate-600"
            )}>
                New Block
            </h3>
            <p className={cn(
                "text-slate-400 text-sm leading-relaxed transition-colors",
                (isHovered || isSelected) && "text-slate-500"
            )}>
                Start typing in the sidebar to populate this block.
            </p>
        </div>
    );
}