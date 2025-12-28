import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { X } from 'lucide-react'
import { ReactNode } from 'react'

interface SidebarRootProps {
    children: ReactNode
    className?: string
    width?: string
    variant?: 'sidebar' | 'fill'
}

function SidebarRoot({ children, className, width = 'w-80', variant = 'sidebar' }: SidebarRootProps) {
    if (variant === 'fill') {
        return (
            <div className={cn(
                "relative flex flex-col overflow-hidden w-full h-full bg-transparent",
                className
            )}>
                {children}
            </div>
        )
    }

    return (
        <div className={cn(
            "absolute top-0 bottom-0 right-0 flex flex-col overflow-hidden bg-surface-card rounded-md border-l border-border-default shadow-xl z-10",
            width,
            className
        )}>
            {children}
        </div>
    )
}

interface SidebarHeaderProps {
    children?: ReactNode
    title?: string
    description?: string
    icon?: ReactNode
    onClose?: () => void
    className?: string
}

function SidebarHeader({ children, title, description, icon, onClose, className }: SidebarHeaderProps) {
    return (
        <div className={cn("flex items-center justify-between border-b border-border-default px-4 py-3 bg-surface-card h-13 shrink-0", className)}>
            <div className="flex items-center gap-2">
                {icon}
                <div className="flex flex-col">
                    {title && <span className="text-sm font-medium text-text-primary">{title}</span>}
                    {description && <span className="text-xs text-text-secondary">{description}</span>}
                </div>
                {children}
            </div>
            {onClose && (
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
                    <X className="h-4 w-4 text-text-secondary" />
                </Button>
            )}
        </div>
    )
}

interface SidebarBodyProps {
    children: ReactNode
    className?: string
    noPadding?: boolean
}

function SidebarBody({ children, className, noPadding = false }: SidebarBodyProps) {
    return (
        <div className={cn("flex-1 overflow-hidden relative", className)}>
            <div className={cn("flex h-full flex-col relative", !noPadding && "p-4")}>
                {children}
            </div>
        </div>
    )
}

interface SidebarFooterProps {
    children: ReactNode
    className?: string
}

function SidebarFooter({ children, className }: SidebarFooterProps) {
    return (
        <div className={cn("border-t border-border-default p-3 bg-surface-card shrink-0", className)}>
            {children}
        </div>
    )
}

interface SidebarScrollAreaProps {
    children: ReactNode
    className?: string
}

function SidebarScrollArea({ children, className }: SidebarScrollAreaProps) {
    return (
        <div className={cn("flex-1 overflow-y-auto", className)}>
            {children}
        </div>
    )
}

export const Sidebar = {
    Root: SidebarRoot,
    Header: SidebarHeader,
    Body: SidebarBody,
    Footer: SidebarFooter,
    ScrollArea: SidebarScrollArea,
}
