"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function OyiOperationalBlock({ block }) {
    if (block.type === "status")
        return _jsx("div", { className: "oyi-operational-block", "data-tone": block.tone, role: "status", children: block.label });
    if (block.type === "warning" || block.type === "limitation")
        return _jsx("div", { className: "oyi-operational-block", "data-tone": block.type === "warning" ? "warning" : "neutral", children: block.text });
    if (block.type === "key_value")
        return _jsxs("section", { className: "oyi-operational-block", children: [block.title ? _jsx("h3", { children: block.title }) : null, _jsx("dl", { className: "oyi-operational-block__facts", children: block.items.map((item, i) => _jsxs("div", { children: [_jsx("dt", { children: item.label }), _jsx("dd", { children: item.value })] }, i)) })] });
    if (block.type === "table" || block.type === "record_list")
        return _jsxs("section", { className: "oyi-operational-block", children: [block.title ? _jsx("h3", { children: block.title }) : null, block.snapshot_at ? _jsxs("p", { className: "oyi-operational-block__note", children: ["Snapshot \u00B7 ", new Date(block.snapshot_at).toLocaleString()] }) : null, _jsx("div", { className: "oyi-operational-block__scroll", role: "region", "aria-label": block.title || "Operational records", tabIndex: 0, children: _jsxs("table", { children: [_jsx("thead", { children: _jsx("tr", { children: block.columns.map((c, i) => _jsx("th", { scope: "col", children: c.label }, i)) }) }), _jsx("tbody", { children: block.rows.map((row, i) => _jsx("tr", { children: block.columns.map((c, j) => _jsx("td", { children: row[c.key] ?? "—" }, j)) }, i)) })] }) }), !block.rows.length ? _jsx("p", { className: "oyi-operational-block__note", children: "No records to display." }) : null, block.truncated ? _jsxs("p", { className: "oyi-operational-block__note", children: ["Showing ", block.rows.length, block.total_count !== null ? ` of ${block.total_count}` : " records", "."] }) : null] });
    return null;
}
