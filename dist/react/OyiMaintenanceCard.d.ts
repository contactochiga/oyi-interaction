import { type MaintenanceCardAction, type MaintenanceCardV1 } from "../core/operationalCards.js";
export declare function OyiMaintenanceCard({ card, canView, canMessage, canCall, onAction, facility, busy, notice, avatarSrc }: {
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
