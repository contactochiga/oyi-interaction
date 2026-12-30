"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { projectOyiWorkspace, type OyiSpatialModel, type OyiWorkspaceAction } from "../core/spatialWorkspace.js";
import type { OyiSurfaceAdapter } from "../core/surfaceAdapter.js";

type PanelKind = "plan" | "conversation" | "operation";
export type OyiSpatialWorkspaceProps = {
  adapter: OyiSurfaceAdapter;
  /** Model projection supplied only by the authenticated host. */
  model?: OyiSpatialModel | null;
  /** Existing Consumer/Facility conversation workspace, not a replacement renderer. */
  conversationOnly: ReactNode;
  /** Existing 2D/3D engine. Never mounted without a matching ready model. */
  spatialCanvas: ReactNode;
  /** Same host-owned context selector and real conversation/card components. */
  header?: ReactNode;
  contextPanel?: ReactNode;
  panelKind?: PanelKind;
  activeKey?: string;
  onNavigate: (action: OyiWorkspaceAction) => void;
};

function DockIcon({ kind }: { kind: string }) {
  const paths: Record<string, string> = {
    home: "M3 10 12 3l9 7v11h-6v-7H9v7H3z",
    floors: "m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5",
    spaces: "M3 3h18v18H3zm9 0v18m0-8h9M3 10h9",
    module: "M5 5h14v14H5zM9 9h6m-6 5h6",
    more: "M4 12h2m5 0h2m5 0h2",
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[kind] || paths.module} /></svg>;
}

export function OyiSpatialWorkspace(props: OyiSpatialWorkspaceProps) {
  const projection = projectOyiWorkspace(props.adapter, props.model);
  const details = useRef<HTMLDetailsElement>(null);
  const context = props.adapter.context();
  const scopeKey = JSON.stringify([props.adapter.surface, context.estateId, context.homeId, context.buildingId, props.model?.modelId, projection.mode]);
  useEffect(() => { if (details.current) details.current.open = false; }, [scopeKey]);
  if (projection.mode === "conversation") return <>{props.conversationOnly}</>;
  return (
    <div className="oyi-spatial-workspace" data-panel-kind={props.panelKind || "plan"}>
      <div className="oyi-spatial-canvas" key={scopeKey}>{props.spatialCanvas}</div>
      {props.header && <header className="oyi-spatial-header">{props.header}</header>}
      {props.contextPanel && <aside key={scopeKey} className="oyi-spatial-panel" aria-label="Oyi workspace">{props.contextPanel}</aside>}
      <nav className="oyi-spatial-dock" aria-label="Property navigation">
        {projection.dock.map(item => <button type="button" key={item.key}
          aria-current={props.activeKey === item.key ? "page" : undefined}
          onClick={() => props.onNavigate(item.action)}><DockIcon kind={item.action.kind} /><span>{item.label}</span></button>)}
        {projection.more.length > 0 && <details ref={details} className="oyi-spatial-more" onKeyDown={event => {
          if (event.key === "Escape") { event.currentTarget.open = false; event.currentTarget.querySelector("summary")?.focus(); }
        }}>
          <summary><DockIcon kind="more" /><span>More</span></summary>
          <div className="oyi-spatial-more-list" aria-label="More property modules">
            {projection.more.map(module => <button type="button" key={module.key} onClick={() => {
              if (details.current) { details.current.open = false; details.current.querySelector("summary")?.focus(); }
              props.onNavigate({ kind: "module", module });
            }}>{module.label}<span aria-hidden="true">↗</span></button>)}
          </div>
        </details>}
      </nav>
    </div>
  );
}
