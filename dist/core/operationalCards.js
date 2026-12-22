const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const record = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : {};
const label = (v, max = 240) => typeof v === "string" && v.trim().length > 0 && v.trim().length <= max && !/[\p{Cc}\p{Cf}]/u.test(v) && !uuid.test(v.trim()) ? v.trim() : null;
const instant = (v) => typeof v === "string" && Number.isFinite(Date.parse(v)) ? v : null;
const states = new Set(["confirmed", "proposed", "rescheduling_requested", "cancelled", "closed", "not_recorded"]);
export function readMaintenanceCard(input) {
    const row = record(input);
    if (row.type !== "maintenance_request" || row.version !== 1 || ![row.request_id, row.estate_id, row.home_id].every(id => typeof id === "string" && uuid.test(id)) || !label(row.title) || !label(row.status, 80) || !instant(row.observed_at) || !states.has(String(row.appointment_state)))
        return null;
    const contact = record(row.contact), state = row.contact_state;
    if (!["verified", "unverified", "unassigned"].includes(String(state)))
        return null;
    let person = null;
    if (state === "verified") {
        const name = label(contact.name, 100), role = label(contact.role, 80);
        if (!name || !role || contact.verified !== true || typeof contact.id !== "string" || !uuid.test(contact.id))
            return null;
        let avatar = null;
        if (typeof contact.avatar_url === "string")
            try {
                const url = new URL(contact.avatar_url);
                if (url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash)
                    avatar = url.href;
            }
            catch { }
        person = { id: contact.id, name, role, specialization: label(contact.specialization, 100), avatar_url: avatar, verified: true };
    }
    const visit = record(row.appointment), appointmentState = String(row.appointment_state);
    let appointment = null;
    if (appointmentState === "confirmed" || appointmentState === "proposed") {
        const start = instant(visit.starts_at), end = instant(visit.ends_at);
        if (visit.status !== appointmentState || !start || !end || Date.parse(end) <= Date.parse(start))
            return null;
        appointment = { status: appointmentState, starts_at: start, ends_at: end };
    }
    const communication = record(row.communication);
    return { type: "maintenance_request", version: 1, request_id: row.request_id, estate_id: row.estate_id, home_id: row.home_id, title: label(row.title), status: label(row.status, 80), priority: label(row.priority, 40), observed_at: instant(row.observed_at), contact: person, contact_state: state, appointment, appointment_state: appointmentState, communication: { message: !!person && communication.message === true, call: !!person && communication.message === true && communication.call === true } };
}
export function readOperationalBlock(input) {
    const r = record(input), type = r.type;
    if (type === "table" || type === "record_list") {
        const columns = (Array.isArray(r.columns) ? r.columns : []).flatMap(c => { const v = record(c), key = label(v.key, 80), name = label(v.label, 100); return key && name && !/(?:^|_)id$/i.test(key) ? [{ key, label: name }] : []; }).slice(0, 12);
        if (!columns.length || !Array.isArray(r.rows))
            return null;
        const rows = r.rows.slice(0, 20).map(item => { const row = record(item); return Object.fromEntries(columns.map(({ key }) => { const value = row[key]; return [key, typeof value === "number" && Number.isFinite(value) ? value : label(value, 350)]; })); });
        const total = typeof r.total_count === "number" && Number.isInteger(r.total_count) && r.total_count >= rows.length ? r.total_count : null;
        return { type, title: label(r.title), columns, rows, total_count: total, truncated: r.truncated === true || r.rows.length > rows.length || (total !== null && total > rows.length), snapshot_at: instant(record(r.snapshot).snapshot_generated_at) };
    }
    if (type === "key_value") {
        const items = (Array.isArray(r.items) ? r.items : []).flatMap(item => { const v = record(item), key = label(v.label, 100), value = label(v.value, 350); return key && value ? [{ label: key, value }] : []; }).slice(0, 20);
        return items.length ? { type, title: label(r.title), items } : null;
    }
    if (type === "status") {
        const name = label(r.label);
        if (!name)
            return null;
        const tone = ["neutral", "positive", "warning", "critical"].includes(String(r.tone)) ? r.tone : "neutral";
        return { type, label: name, tone };
    }
    if (type === "warning" || type === "limitation") {
        const copy = label(r.text, 500);
        return copy ? { type, text: copy } : null;
    }
    return null;
}
