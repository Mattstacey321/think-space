'use client'

import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { FileText, Home, Search, Workflow } from 'lucide-react'
import { useState } from 'react'

interface LeftSidebarProps {
  isOpen: boolean
  onToggle?: () => void
}

type Tab = 'home' | 'blocks' | 'templates'

export function LeftSidebar({ isOpen: _isOpen }: LeftSidebarProps) {
  const [activeTab, setActiveTab] = useState<Tab>('blocks')
  const [searchQuery, setSearchQuery] = useState('')

  const navItems = [
    { id: 'home' as Tab, label: 'Home', icon: Home },
    { id: 'blocks' as Tab, label: 'Blocks', icon: Workflow },
    { id: 'templates' as Tab, label: 'Templates', icon: FileText },
  ]

  return (
    <div className="flex flex-col h-full w-full bg-surface-card">
      <div className="h-11 flex items-center px-4 border-b border-border-default">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded bg-accent-primary flex items-center justify-center">
            <span className="text-white font-bold text-xs">T</span>
          </div>
          <span className="font-semibold text-sm text-text-primary">ThinkSpace</span>
        </div>
      </div>

      <div className="p-2 border-b border-border-default">
        <div className="text-xs font-medium text-text-tertiary px-3 py-2 uppercase tracking-wider">
          Global
        </div>
        <nav className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                  isActive
                    ? 'bg-surface-card-muted text-text-primary font-medium'
                    : 'text-text-secondary hover:bg-surface-card-muted'
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        {activeTab === 'blocks' && (
          <>
            <div className="p-3 border-b border-border-default">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-tertiary" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search canvas..."
                  className="pl-8 h-8 text-xs bg-bg-secondary border-none text-text-primary placeholder:text-text-tertiary"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-2 py-2">
              <div className="text-xs font-medium text-text-tertiary px-2 py-1 uppercase tracking-wider mb-1">
                On Canvas
              </div>
              <div className="text-center py-8 text-xs text-text-tertiary">
                Block navigation temporarily disabled during BlockSuite migration
              </div>
            </div>
          </>
        )}

        {activeTab === 'home' && (
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="text-center">
              <p className="text-sm text-text-secondary">Workspaces</p>
              <p className="text-xs text-text-tertiary mt-1">Project switcher coming soon</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
