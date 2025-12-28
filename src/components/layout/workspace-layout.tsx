'use client'

import { getPanelComponent } from '@/components/panels/panel-registry'
import { cn } from '@/lib/utils'
import { usePanelStore } from '@/stores/panel-store'
import { usePreferenceStore } from '@/stores/preference-store'
import { ReactNode, useEffect } from 'react'
import { DynamicPanel } from './dynamic-panel'
import { LeftSidebar } from './left-sidebar'
import { TopNavigation } from './top-navigation'

interface WorkspaceLayoutProps {
  canvas: ReactNode
  workspaceId: string
  workspaceName?: string
}

export function WorkspaceLayout({ canvas, workspaceId, workspaceName = 'Base' }: WorkspaceLayoutProps) {
  const { leftPanel, toggleLeftPanel } = usePreferenceStore()
  const { togglePanel } = usePanelStore()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
        e.preventDefault()
        toggleLeftPanel()
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'j') {
        e.preventDefault()
        togglePanel('CHAT', { workspaceId })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [toggleLeftPanel, togglePanel, workspaceId])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg-primary">
      <div className={cn(
        "relative shrink-0 transition-all duration-300 ease-in-out border-r border-border-default bg-surface-card z-20",
        leftPanel.open ? "w-80" : "w-0 border-none"
      )}>
        <div className="absolute inset-0 overflow-hidden">
          <LeftSidebar isOpen={leftPanel.open} onToggle={toggleLeftPanel} />
        </div>
      </div>

      <div className="flex flex-col flex-1 min-w-0 bg-bg-primary">
        <div className="shrink-0 z-10 bg-bg-secondary border-b border-border-default">
          <TopNavigation
            leftSidebarOpen={leftPanel.open}
            onToggleLeftSidebar={toggleLeftPanel}
            workspaceName={workspaceName}
          />
        </div>

        <div className="flex flex-1 relative min-h-0 overflow-hidden">
          <main className="flex-1 relative overflow-hidden h-full w-full">
            {canvas}
          </main>
          <PanelContainer />
        </div>
      </div>
    </div>
  )
}

function PanelContainer() {
  const { activePanelId, panelProps, config, closePanel, openPanel } = usePanelStore()
  const PanelComponent = getPanelComponent(activePanelId)

  if (!activePanelId || !PanelComponent) return null

  return (
    <DynamicPanel
      open={!!activePanelId}
      position={config.side || 'right'}
      mode={config.mode || 'floating'}
      width={config.width || 400}
    >
      <PanelComponent {...panelProps} />
    </DynamicPanel>
  )
}
