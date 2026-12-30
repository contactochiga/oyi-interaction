// Presentation only. The authenticated host supplies the existing adapter and
// a model access projection after verifying the active account/scope. A model
// descriptor is NOT an authorization token or an operational device binding.
import { normalizeOyiNavigation } from "./surfaceAdapter.js";
const matches = (model, surface, context) => {
    if (!model || model.state !== "ready" || typeof model.modelId !== "string" || !model.modelId.trim() || model.surface !== surface ||
        !context.estateId || model.estateId !== context.estateId)
        return false;
    if (surface === "consumer") {
        return (context.scopeKind === "home" || context.scopeKind === "unit") &&
            !!context.homeId && model.homeId === context.homeId &&
            (!context.buildingId || context.buildingId === model.buildingId);
    }
    return context.scopeKind === "building" && !!context.buildingId &&
        model.buildingId === context.buildingId && model.homeId === null;
};
export function projectOyiWorkspace(adapter, model) {
    const navigation = normalizeOyiNavigation(adapter.navigation());
    if (!matches(model, adapter.surface, adapter.context()))
        return { mode: "conversation", dock: [], more: navigation };
    const dock = [
        { key: "home", label: "Home", action: { kind: "home" } },
        { key: "floors", label: "Floors", action: { kind: "floors" } },
        { key: "spaces", label: "Spaces", action: { kind: "spaces" } },
    ];
    const assetKey = adapter.surface === "consumer" ? "devices" : "hardware-devices";
    const asset = navigation.find(item => item.key === assetKey);
    if (asset)
        dock.push({ key: assetKey, label: asset.label, action: { kind: "module", module: asset } });
    // Keep the facility building registry in More: it is not interchangeable
    // with selecting a floor of the currently displayed building.
    const used = new Set(["home", ...(adapter.surface === "consumer" ? ["rooms"] : []), ...(asset ? [assetKey] : [])]);
    const more = navigation.filter(item => !used.has(item.key));
    return { mode: "spatial", modelId: model.modelId, dock, more };
}
