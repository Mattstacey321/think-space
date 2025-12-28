

import { Sidebar } from '@/components/ui/sidebar-layout'
import { Grid2X2Plus } from 'lucide-react'
import { Input } from '../ui/input'

export function CreateBlockSidebar() {
    return (
        <Sidebar.Root variant="fill" width="w-60">
            <Sidebar.Header
                title="New Block"
                description="New Node Configuration"
                icon={
                    <div className='text-accent-primary size-8 rounded-lg flex items-center justify-center border border-primary/20'>
                        <Grid2X2Plus className="h-4 w-4 text-accent-primary" />
                    </div>
                }
                onClose={() => { }}
            />
            <Sidebar.Body className='space-y-6'>
                <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">Block Title</label>
                    <Input placeholder="e.g. Q4 Marketing Goals" />
                </div>
            </Sidebar.Body>
        </Sidebar.Root>
    )
}