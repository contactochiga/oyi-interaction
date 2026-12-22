"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** Count summaries are not record tables: keep the label and observed value together. */
function countSummary(block) {
    const label = block.columns.find(c => c.key === "metric" || c.key === "status" || c.key === "label");
    const count = block.columns.find(c => c.key === "count");
    return block.type === "table" && block.columns.length === 2 && label && count && block.rows.length > 0 && block.rows.every(row => typeof row[label.key] === "string" && (row[count.key] === "Unavailable" || (typeof row[count.key] === "number" && Number.isInteger(row[count.key]) && row[count.key] >= 0))) ? { label, count } : null;
}
export function OyiOperationalBlock({ block }) {
    if (block.type === "status")
        return _jsx("div", { className: "oyi-operational-block", "data-tone": block.tone, role: "status", children: block.label });
    if (block.type === "warning" || block.type === "limitation")
        return _jsx("div", { className: "oyi-operational-block", "data-tone": block.type === "warning" ? "warning" : "neutral", children: block.text });
    if (block.type === "key_value")
        return _jsxs("section", { className: "oyi-operational-block", children: [block.title ? _jsx("h3", { children: block.title }) : null, _jsx("dl", { className: "oyi-operational-block__facts", children: block.items.map((item, i) => _jsxs("div", { children: [_jsx("dt", { children: item.label }), _jsx("dd", { children: item.value })] }, i)) })] });
    if (block.type === "table" || block.type === "record_list") {
        const summary = countSummary(block);
        if (summary)
            return _jsxs("section", { className: "oyi-operational-summary", "aria-label": block.title || "Operational summary", children: [block.title ? _jsx("h3", { children: block.title }) : null, block.snapshot_at ? _jsxs("p", { className: "oyi-operational-block__note", children: ["Snapshot \u00B7 ", new Date(block.snapshot_at).toLocaleString()] }) : null, _jsx("dl", { children: block.rows.map((row, i) => _jsxs("div", { children: [_jsx("dt", { children: row[summary.label.key] }), _jsx("dd", { children: row[summary.count.key] })] }, i)) }), block.truncated ? _jsxs("p", { className: "oyi-operational-block__note", children: ["Showing ", block.rows.length, block.total_count !== null ? ` of ${block.total_count}` : " records", "."] }) : null] });
        return _jsxs("section", { className: "oyi-operational-block", children: [block.title ? _jsx("h3", { children: block.title }) : null, block.snapshot_at ? _jsxs("p", { className: "oyi-operational-block__note", children: ["Snapshot \u00B7 ", new Date(block.snapshot_at).toLocaleString()] }) : null, _jsx("div", { className: "oyi-operational-block__scroll", role: "region", "aria-label": block.title || "Operational records", tabIndex: 0, children: _jsxs("table", { children: [_jsx("thead", { children: _jsx("tr", { children: block.columns.map((c, i) => _jsx("th", { scope: "col", children: c.label }, i)) }) }), _jsx("tbody", { children: block.rows.map((row, i) => _jsx("tr", { children: block.columns.map((c, j) => _jsx("td", { children: row[c.key] ?? "—" }, j)) }, i)) })] }) }), !block.rows.length ? _jsx("p", { className: "oyi-operational-block__note", children: "No records to display." }) : null, block.truncated ? _jsxs("p", { className: "oyi-operational-block__note", children: ["Showing ", block.rows.length, block.total_count !== null ? ` of ${block.total_count}` : " records", "."] }) : null] });
    }
    return null;
}
