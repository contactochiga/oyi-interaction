import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
export function OyiDetailLinkText({ children }) {
    return _jsxs(_Fragment, { children: [children, _jsx("span", { className: "oyi-inline-detail-link__arrow", "aria-hidden": "true", children: "\u2197" })] });
}
/** Hosts supply verified milestones; the presentation never infers a progression. */
export function OyiOperationalProgress({ steps, label, variant = "segments", className = "" }) {
    if (!steps.length)
        return null;
    return _jsx("ol", { "aria-label": label, className: ["oyi-operational-progress", className].filter(Boolean).join(" "), "data-variant": variant, style: { gridTemplateColumns: `repeat(${steps.length},minmax(0,1fr))` }, children: steps.map((step, i) => _jsxs("li", { "data-reached": step.reached, "aria-current": step.current ? "step" : undefined, children: [variant === "segments" ? _jsx("span", { className: "oyi-operational-progress__bar", "aria-hidden": "true" }) :
                    _jsxs("svg", { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.4", "aria-hidden": "true", children: [_jsx("circle", { cx: "8", cy: "8", r: "6.1" }), step.reached ? _jsx("path", { d: "m5 8 2 2 4-4", strokeLinecap: "round", strokeLinejoin: "round" }) : _jsx("path", { d: "M8 4.8V8l2.1 1.3", strokeLinecap: "round", strokeLinejoin: "round" })] }), _jsx("span", { children: step.label })] }, i)) });
}
