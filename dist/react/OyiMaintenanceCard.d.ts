import { type MaintenanceCardAction, type MaintenanceCardV1 } from "../core/operationalCards.js";
/** The supplied state is authoritative; a confirmed visit is not proof of arrival or work. */
export declare function OyiMaintenanceProgress({ card }: {
    card: MaintenanceCardV1;
}): import("react").JSX.Element | null;
/** Keep navigation outside the data card so hosts can place it beside assistant prose. */
export declare function OyiMaintenanceRequestLink({ onAction, available, busy }: {
    onAction: () => void;
    available?: boolean;
    busy?: boolean;
}): import("react").JSX.Element | null;
export declare function OyiMaintenanceCard({ card, canMessage, canCall, onAction, facility, busy, notice, avatarSrc }: {
    card: MaintenanceCardV1;
    canView: boolean;
    canMessage: boolean;
    canCall: boolean;
    onAction: (action: MaintenanceCardAction) => void;
    facility?: boolean;
    busy?: boolean;
    notice?: string;
    avatarSrc?: string | null;
}): import("react").JSX.Element;
