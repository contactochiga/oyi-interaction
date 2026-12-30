"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { projectOyiWorkspace } from "../core/spatialWorkspace.js";
function DockIcon({ kind }) {
    const paths = {
        home: "M3 10 12 3l9 7v11h-6v-7H9v7H3z",
        floors: "m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5",
        spaces: "M3 3h18v18H3zm9 0v18m0-8h9M3 10h9",
        module: "M5 5h14v14H5zM9 9h6m-6 5h6",
        more: "M4 12h2m5 0h2m5 0h2",
    };
    return _jsx("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("path", { d: paths[kind] || paths.module }) });
}
export function OyiSpatialWorkspace(props) {
    const projection = projectOyiWorkspace(props.adapter, props.model);
    const details = useRef(null);
    const context = props.adapter.context();
    const scopeKey = JSON.stringify([props.adapter.surface, context.estateId, context.homeId, context.buildingId, props.model?.modelId, projection.mode]);
    useEffect(() => { if (details.current)
        details.current.open = false; }, [scopeKey]);
    if (projection.mode === "conversation")
        return _jsx(_Fragment, { children: props.conversationOnly });
    return (_jsxs("div", { className: "oyi-spatial-workspace", "data-panel-kind": props.panelKind || "plan", children: [_jsx("div", { className: "oyi-spatial-canvas", children: props.spatialCanvas }, scopeKey), props.header && _jsx("header", { className: "oyi-spatial-header", children: props.header }), props.contextPanel && _jsx("aside", { className: "oyi-spatial-panel", "aria-label": "Oyi workspace", children: props.contextPanel }, scopeKey), _jsxs("nav", { className: "oyi-spatial-dock", "aria-label": "Property navigation", children: [projection.dock.map(item => _jsxs("button", { type: "button", "aria-current": props.activeKey === item.key ? "page" : undefined, onClick: () => props.onNavigate(item.action), children: [_jsx(DockIcon, { kind: item.action.kind }), _jsx("span", { children: item.label })] }, item.key)), projection.more.length > 0 && _jsxs("details", { ref: details, className: "oyi-spatial-more", onKeyDown: event => {
                            if (event.key === "Escape") {
                                event.currentTarget.open = false;
                                event.currentTarget.querySelector("summary")?.focus();
                            }
                        }, children: [_jsxs("summary", { children: [_jsx(DockIcon, { kind: "more" }), _jsx("span", { children: "More" })] }), _jsx("div", { className: "oyi-spatial-more-list", "aria-label": "More property modules", children: projection.more.map(module => _jsxs("button", { type: "button", onClick: () => {
                                        if (details.current) {
                                            details.current.open = false;
                                            details.current.querySelector("summary")?.focus();
                                        }
                                        props.onNavigate({ kind: "module", module });
                                    }, children: [module.label, _jsx("span", { "aria-hidden": "true", children: "\u2197" })] }, module.key)) })] })] })] }));
}
