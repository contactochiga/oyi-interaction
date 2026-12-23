import type { ReactNode } from "react";
export declare function OyiDetailLinkText({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
export type OyiOperationalStep = {
    label: string;
    reached: boolean;
    current?: boolean;
};
/** Hosts supply verified milestones; the presentation never infers a progression. */
export declare function OyiOperationalProgress({ steps, label, variant, className }: {
    steps: readonly OyiOperationalStep[];
    label: string;
    variant?: "segments" | "milestones";
    className?: string;
}): import("react").JSX.Element | null;
