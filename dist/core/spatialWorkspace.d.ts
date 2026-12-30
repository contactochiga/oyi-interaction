import { type OyiNavigationItem, type OyiSurfaceAdapter, type OyiSurface } from "./surfaceAdapter.js";
export type OyiSpatialModel = {
    modelId: string;
    state: "ready" | "loading" | "unavailable";
    surface: OyiSurface;
    estateId: string;
    homeId: string | null;
    buildingId: string | null;
};
export type OyiWorkspaceAction = {
    kind: "home" | "floors" | "spaces";
} | {
    kind: "module";
    module: OyiNavigationItem;
};
export type OyiWorkspaceDockItem = {
    key: string;
    label: string;
    action: OyiWorkspaceAction;
};
export type OyiWorkspaceProjection = {
    mode: "conversation";
    dock: readonly [];
    more: readonly OyiNavigationItem[];
} | {
    mode: "spatial";
    modelId: string;
    dock: readonly OyiWorkspaceDockItem[];
    more: readonly OyiNavigationItem[];
};
export declare function projectOyiWorkspace(adapter: OyiSurfaceAdapter, model?: OyiSpatialModel | null): OyiWorkspaceProjection;
