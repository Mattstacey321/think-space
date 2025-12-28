'use client'

import {
  BaseBoxShapeUtil,
  HTMLContainer,
  Rectangle2d,
  TLBaseShape,
  T,
} from 'tldraw'

export type BlockType = 'concept' | 'decision' | 'system' | 'research' | 'note'
export type BlockStatus = 'draft' | 'proposed' | 'approved' | 'deprecated'

export const BLOCK_COLORS: Record<BlockType, { bg: string; border: string; text: string }> = {
  concept: { bg: '#DBEAFE', border: '#2563EB', text: '#1E40AF' },
  decision: { bg: '#FEF3C7', border: '#D97706', text: '#92400E' },
  system: { bg: '#D1FAE5', border: '#059669', text: '#065F46' },
  research: { bg: '#E0E7FF', border: '#4F46E5', text: '#3730A3' },
  note: { bg: '#F3F4F6', border: '#6B7280', text: '#374151' },
}

export const STATUS_COLORS: Record<BlockStatus, string> = {
  draft: '#9CA3AF',
  proposed: '#F59E0B',
  approved: '#10B981',
  deprecated: '#EF4444',
}

export type SemanticBlockProps = {
  w: number
  h: number
  blockType: BlockType
  title: string
  summary: string
  status: BlockStatus
}

export type SemanticBlockShape = TLBaseShape<'semantic-block', SemanticBlockProps>

const defaultProps: SemanticBlockProps = {
  w: 280,
  h: 120,
  blockType: 'note',
  title: 'New Block',
  summary: '',
  status: 'draft',
}

export class SemanticBlockUtil extends BaseBoxShapeUtil<SemanticBlockShape> {
  static override type = 'semantic-block' as const
  static override props = {
    w: T.number,
    h: T.number,
    blockType: T.string,
    title: T.string,
    summary: T.string,
    status: T.string,
  }

  override getDefaultProps(): SemanticBlockProps {
    return defaultProps
  }

  override getGeometry(shape: SemanticBlockShape) {
    return new Rectangle2d({
      width: shape.props.w,
      height: shape.props.h,
      isFilled: true,
    })
  }

  override component(shape: SemanticBlockShape) {
    const { blockType, title, summary, status } = shape.props
    const colors = BLOCK_COLORS[blockType as BlockType] || BLOCK_COLORS.note
    const statusColor = STATUS_COLORS[status as BlockStatus] || STATUS_COLORS.draft

    return (
      <HTMLContainer
        style={{
          width: '100%',
          height: '100%',
          pointerEvents: 'all',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            backgroundColor: colors.bg,
            border: `2px solid ${colors.border}`,
            borderRadius: '8px',
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span
              style={{
                fontSize: '10px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: colors.text,
                opacity: 0.8,
              }}
            >
              {blockType}
            </span>
            <span
              style={{
                fontSize: '9px',
                fontWeight: 500,
                textTransform: 'uppercase',
                color: '#fff',
                backgroundColor: statusColor,
                padding: '2px 6px',
                borderRadius: '4px',
              }}
            >
              {status}
            </span>
          </div>

          <div
            style={{
              fontSize: '14px',
              fontWeight: 600,
              color: colors.text,
              lineHeight: 1.3,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {title || 'Untitled'}
          </div>

          {summary && (
            <div
              style={{
                fontSize: '12px',
                color: colors.text,
                opacity: 0.8,
                lineHeight: 1.4,
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {summary}
            </div>
          )}
        </div>
      </HTMLContainer>
    )
  }

  override indicator(shape: SemanticBlockShape) {
    const colors = BLOCK_COLORS[shape.props.blockType as BlockType] || BLOCK_COLORS.note
    return (
      <rect
        width={shape.props.w}
        height={shape.props.h}
        rx={8}
        ry={8}
        stroke={colors.border}
        strokeWidth={2}
        fill="none"
      />
    )
  }

  override canResize() {
    return true
  }

  override canEdit() {
    return false
  }
}
