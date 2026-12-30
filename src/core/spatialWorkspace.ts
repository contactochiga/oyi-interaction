// Presentation only. The authenticated host supplies the existing adapter and
// a model access projection after verifying the active account/scope. A model
// descriptor is NOT an authorization token or an operational device binding.
import { normalizeOyiNavigation, type OyiNavigationItem, type OyiSurfaceAdapter, type OyiSurfaceContext, type OyiSurface } from "./surfaceAdapter.js";

export type OyiSpatialModel = {
  modelId: string;
  state: "ready" | "loading" | "unavailable";
  surface: OyiSurface;
  estateId: string;
  homeId: string | null;
  buildingId: string | null;
};

export type OyiWorkspaceAction =
  | { kind: "home" | "floors" | "spaces" }
  | { kind: "module"; module: OyiNavigationItem };

export type OyiWorkspaceDockItem = { key: string; label: string; action: OyiWorkspaceAction };
export type OyiWorkspaceProjection =
  | { mode: "conversation"; dock: readonly []; more: readonly OyiNavigationItem[] }
  | { mode: "spatial"; modelId: string; dock: readonly OyiWorkspaceDockItem[]; more: readonly OyiNavigationItem[] };

const matches = (model: OyiSpatialModel | null | undefined, surface: OyiSurface, context: OyiSurfaceContext) => {
  if (!model || model.state !== "ready" || typeof model.modelId !== "string" || !model.modelId.trim() || model.surface !== surface ||
      !context.estateId || model.estateId !== context.estateId) return false;
  if (surface === "consumer") {
    return (context.scopeKind === "home" || context.scopeKind === "unit") &&
      !!context.homeId && model.homeId === context.homeId &&
      (!context.buildingId || context.buildingId === model.buildingId);
  }
  return context.scopeKind === "building" && !!context.buildingId &&
    model.buildingId === context.buildingId && model.homeId === null;
};

export function projectOyiWorkspace(adapter: OyiSurfaceAdapter, model?: OyiSpatialModel | null): OyiWorkspaceProjection {
  const navigation = normalizeOyiNavigation(adapter.navigation());
  if (!matches(model, adapter.surface, adapter.context())) return { mode: "conversation", dock: [], more: navigation };
  const dock: OyiWorkspaceDockItem[] = [
    { key: "home", label: "Home", action: { kind: "home" } },
    { key: "floors", label: "Floors", action: { kind: "floors" } },
    { key: "spaces", label: "Spaces", action: { kind: "spaces" } },
  ];
  const assetKey = adapter.surface === "consumer" ? "devices" : "hardware-devices";
  const asset = navigation.find(item => item.key === assetKey);
  if (asset) dock.push({ key: assetKey, label: asset.label, action: { kind: "module", module: asset } });
  // Keep the facility building registry in More: it is not interchangeable
  // with selecting a floor of the currently displayed building.
  const used = new Set(["home", ...(adapter.surface === "consumer" ? ["rooms"] : []), ...(asset ? [assetKey] : [])]);
  const more = navigation.filter(item => !used.has(item.key));
  return { mode: "spatial", modelId: model!.modelId, dock, more };
}
