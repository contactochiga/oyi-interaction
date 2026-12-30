import { type ReactNode } from "react";
import { type OyiSpatialModel, type OyiWorkspaceAction } from "../core/spatialWorkspace.js";
import type { OyiSurfaceAdapter } from "../core/surfaceAdapter.js";
type PanelKind = "plan" | "conversation" | "operation";
export type OyiSpatialWorkspaceProps = {
    adapter: OyiSurfaceAdapter;
    /** Model projection supplied only by the authenticated host. */
    model?: OyiSpatialModel | null;
    /** Existing Consumer/Facility conversation workspace, not a replacement renderer. */
    conversationOnly: ReactNode;
    /** Existing 2D/3D engine. Never mounted without a matching ready model. */
    spatialCanvas: ReactNode;
    /** Same host-owned context selector and real conversation/card components. */
    header?: ReactNode;
    contextPanel?: ReactNode;
    panelKind?: PanelKind;
    activeKey?: string;
    onNavigate: (action: OyiWorkspaceAction) => void;
};
export declare function OyiSpatialWorkspace(props: OyiSpatialWorkspaceProps): import("react").JSX.Element;
export {};
