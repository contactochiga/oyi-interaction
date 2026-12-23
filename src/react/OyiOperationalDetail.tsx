import type { ReactNode } from "react";

export function OyiDetailLinkText({children}:{children:ReactNode}) {
  return <>{children}<span className="oyi-inline-detail-link__arrow" aria-hidden="true">↗</span></>;
}

export type OyiOperationalStep = { label:string; reached:boolean; current?:boolean };
/** Hosts supply verified milestones; the presentation never infers a progression. */
export function OyiOperationalProgress({steps,label,variant="segments",className=""}:{
  steps:readonly OyiOperationalStep[]; label:string; variant?:"segments"|"milestones"; className?:string
}) {
  if(!steps.length)return null;
  return <ol aria-label={label} className={["oyi-operational-progress",className].filter(Boolean).join(" ")} data-variant={variant} style={{gridTemplateColumns:`repeat(${steps.length},minmax(0,1fr))`}}>
    {steps.map((step,i)=><li key={i} data-reached={step.reached} aria-current={step.current?"step":undefined}>
      {variant==="segments"?<span className="oyi-operational-progress__bar" aria-hidden="true"/>:
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="8" cy="8" r="6.1"/>{step.reached?<path d="m5 8 2 2 4-4" strokeLinecap="round" strokeLinejoin="round"/>:<path d="M8 4.8V8l2.1 1.3" strokeLinecap="round" strokeLinejoin="round"/>}</svg>}
      <span>{step.label}</span>
    </li>)}
  </ol>;
}
