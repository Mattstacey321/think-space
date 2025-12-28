'use client'

import { Button } from '@/components/ui/button'
import { ChevronRight, Menu, Share2 } from 'lucide-react'

interface TopNavigationProps {
  leftSidebarOpen?: boolean
  onToggleLeftSidebar?: () => void
  workspaceName?: string
}

export function TopNavigation({
  leftSidebarOpen: _leftSidebarOpen,
  onToggleLeftSidebar,
  workspaceName = 'Base'
}: TopNavigationProps) {
  return (
    <header className="h-11 flex items-center justify-between px-4 w-full">
      {/* Left: Context & Toggle */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-text-secondary"
          onClick={onToggleLeftSidebar}
        >
          <Menu className="h-4 w-4" />
        </Button>

        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-text-tertiary hover:text-text-primary cursor-pointer transition-colors">
            Workspaces
          </span>
          <ChevronRight className="h-3 w-3 text-text-tertiary" />
          <div className="flex items-center gap-2">
            <span className="font-medium text-text-primary">
              {workspaceName}
            </span>
          </div>
        </div>
      </div>

      {/* Center: Title / Mode (Optional, skipping for cleaner look) */}

      {/* Right: Page Actions */}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="h-7 px-3 text-xs gap-2 bg-transparent border-border-default"
        >
          <Share2 className="h-3 w-3" />
          Share
        </Button>

        <div className="h-7 w-7 rounded-full bg-accent-primary flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity">
          <span className="text-xs text-white font-medium">MS</span>
        </div>
      </div>
    </header>
  )
}
