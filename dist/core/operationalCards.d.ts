/** Shared presentation values only. Surfaces own authorization and execution. */
export type MaintenanceCardV1 = {
    type: "maintenance_request";
    version: 1;
    request_id: string;
    estate_id: string;
    home_id: string;
    title: string;
    status: string;
    priority: string | null;
    observed_at: string;
    contact: {
        id: string;
        name: string;
        role: string;
        specialization: string | null;
        avatar_url: string | null;
        verified: true;
    } | null;
    contact_state: "verified" | "unverified" | "unassigned";
    appointment: {
        status: "confirmed" | "proposed";
        starts_at: string;
        ends_at: string;
    } | null;
    appointment_state: "confirmed" | "proposed" | "rescheduling_requested" | "cancelled" | "closed" | "not_recorded";
    communication: {
        message: boolean;
        call: boolean;
    };
};
export declare function readMaintenanceCard(input: unknown): MaintenanceCardV1 | null;
export type MaintenanceCardAction = "view" | "message" | "call";
/** Existing backend semantic presentation blocks; never interpret unknown keys or routes. */
export type OperationalBlock = {
    type: "table" | "record_list";
    title: string | null;
    columns: {
        key: string;
        label: string;
    }[];
    rows: Record<string, string | number | null>[];
    total_count: number | null;
    truncated: boolean;
    snapshot_at: string | null;
} | {
    type: "key_value";
    title: string | null;
    items: {
        label: string;
        value: string;
    }[];
} | {
    type: "status";
    label: string;
    tone: "neutral" | "positive" | "warning" | "critical";
} | {
    type: "warning" | "limitation";
    text: string;
};
export declare function readOperationalBlock(input: unknown): OperationalBlock | null;
