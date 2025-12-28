import {
    BaseBoxShapeUtil,
    HTMLContainer,
    JsonObject,
    Rectangle2d,
    T,
    TLBaseShape,
    TLShapeId
} from "tldraw"
import { EmptyBlock } from "./empty-block"

export type EmptyBlockShape = TLBaseShape<'empty-block', EmptyBlockProps>

interface EmptyBlockProps {
    w: number
    h: number
}

const defaultProps: EmptyBlockProps = {
    w: 280,
    h: 200,
}

export class EmptyBlockUtil extends BaseBoxShapeUtil<EmptyBlockShape> {
    static override type = 'empty-block' as const
    static override props = {
        w: T.number,
        h: T.number,
    }

    override getDefaultProps(): EmptyBlockProps {
        return defaultProps
    }

    override getGeometry(shape: EmptyBlockShape) {
        return new Rectangle2d({
            width: shape.props.w,
            height: shape.props.h,
            isFilled: true,
        })
    }

    override hideSelectionBoundsBg(shape: EmptyBlockShape) {
        return true
    }

    override hideSelectionBoundsFg(shape: EmptyBlockShape) {
        return true
    }

    override component(shape: EmptyBlockShape) {
        return (
            <HTMLContainer style={{ pointerEvents: 'all' }}>
                <EmptyBlock id={shape.id} />
            </HTMLContainer>
        )
    }

    override indicator(shape: EmptyBlockShape) {
        return null;
        // return (
        //     <rect
        //         width={shape.props.w}
        //         height={shape.props.h}
        //         rx={8}
        //         ry={8}
        //         stroke={"var(--border-default)"}
        //         strokeWidth={2}
        //         fill="none"
        //     />
        // )
    }

    override canResize() {
        return false
    }

    override canEdit() {
        return false
    }

    override onClick(shape: EmptyBlockShape): void | ({ id: TLShapeId; meta?: Partial<JsonObject> | undefined; props?: Partial<EmptyBlockProps> | undefined; type: "empty-block" } & Partial<Omit<EmptyBlockShape, "props" | "type" | "id" | "meta">>) {
        console.log('EmptyBlock clicked!', { id: shape.id, props: shape.props })
    }
}