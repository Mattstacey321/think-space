import { ChatSidebar } from '@/components/chat/chat-sidebar';
import { PanelId } from '@/stores/panel-store';
import { ReactNode } from 'react';
import { CreateBlockSidebar } from '../create-block/create-block-sidebar';

// Registry mapping IDs to Components
export const PANEL_REGISTRY: Record<PanelId, (props: any) => ReactNode> = {
    'CHAT': ChatSidebar,
    'CREATE-BLOCK': CreateBlockSidebar,
    // Add other panels here
};

export const getPanelComponent = (id: PanelId | null) => {
    if (!id) return null;
    return PANEL_REGISTRY[id] || null;
};

