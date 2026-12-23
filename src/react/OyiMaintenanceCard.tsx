"use client";
import { useState } from "react";
import { OyiOperationalProgress, OyiDetailLinkText } from "./OyiOperationalDetail.js";
import { type MaintenanceCardAction,type MaintenanceCardV1 } from "../core/operationalCards.js";
const display=(v:string)=>v.replace(/_/g," ").replace(/^./,c=>c.toUpperCase());
/** The supplied state is authoritative; a confirmed visit is not proof of arrival or work. */
export function OyiMaintenanceProgress({card}:{card:MaintenanceCardV1}){
 const s=card.status.trim().toLowerCase().replace(/[- ]+/g,"_");
 const assigned=card.contact_state!=="unassigned";
 const step=["resolved","completed","verified","closed"].includes(s)?3:["in_progress","working"].includes(s)?2:s==="assigned"||(["accepted","scheduled","approved"].includes(s)&&assigned)?1:["requested","pending","submitted","open","new","approved","accepted","scheduled"].includes(s)?0:-1;
 if(step<0)return null;
 return <OyiOperationalProgress label="Request progress" className="oyi-maintenance-progress" steps={["Requested","Assigned","In progress","Completed"].map((label,i)=>({label,reached:i<=step,current:i===step}))}/>;
}
/** Keep navigation outside the data card so hosts can place it beside assistant prose. */
export function OyiMaintenanceRequestLink({onAction,available=true,busy=false}:{onAction:()=>void;available?:boolean;busy?:boolean}){
 return available?<button type="button" className="oyi-maintenance-request-link oyi-inline-detail-link" disabled={busy} onClick={onAction}><OyiDetailLinkText>View request</OyiDetailLinkText></button>:null;
}
export function OyiMaintenanceCard({card,canMessage,canCall,onAction,facility=false,busy=false,notice,avatarSrc}:{card:MaintenanceCardV1;canView:boolean;canMessage:boolean;canCall:boolean;onAction:(action:MaintenanceCardAction)=>void;facility?:boolean;busy?:boolean;notice?:string;avatarSrc?:string|null}){
 const [failedSrc,setFailedSrc]=useState<string|null>(null);
 const person=card.contact;
 const contactAvailable=!!person&&card.contact_state==="verified"&&!["closed","cancelled","canceled","completed","resolved","rejected"].includes(card.status.toLowerCase());
 const messageLabel=facility?"Message resident":"Message";
 const callLabel=facility?"Call resident":"Call";
 const messageEnabled=contactAvailable&&canMessage;
 const callEnabled=contactAvailable&&canCall;
 const date=(v:string)=>new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",timeZone:"Africa/Lagos",hourCycle:"h23"}).format(new Date(v));
 const day=(v:string)=>new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"Africa/Lagos"}).format(new Date(v));
 const hour=(v:string)=>new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:"Africa/Lagos"}).format(new Date(v));
 const visit=card.appointment?(day(card.appointment.starts_at)===day(card.appointment.ends_at)?`${day(card.appointment.starts_at)} · ${hour(card.appointment.starts_at)}–${hour(card.appointment.ends_at)} WAT`:`${date(card.appointment.starts_at)} – ${date(card.appointment.ends_at)} WAT`):({rescheduling_requested:"Rescheduling requested",cancelled:"Cancelled",closed:"No active visit",not_recorded:"No confirmed visit",confirmed:"No confirmed visit",proposed:"No confirmed visit"}[card.appointment_state]);
 return <article className="oyi-maintenance-card" aria-label="Maintenance request">
  <header className="oyi-maintenance-card__header"><div><div className="oyi-maintenance-card__eyebrow">Maintenance</div><h3>{card.title}</h3></div><span className="oyi-maintenance-card__status">{display(card.status)}</span></header>
  <div className="oyi-maintenance-card__contact">
    {person?<><div className="oyi-maintenance-card__avatar">{avatarSrc&&failedSrc!==avatarSrc?<img src={avatarSrc} alt="" loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailedSrc(avatarSrc)}/>:<span aria-hidden="true">{person.name.split(/\s+/).slice(0,2).map(v=>v[0]).join("").toUpperCase()}</span>}<span className="oyi-maintenance-card__verified" aria-label="Verified facility contact">✓</span></div><div><strong>{person.name}</strong><p>{display(person.role)}{person.specialization?` · ${person.specialization}`:""}</p><p className="oyi-maintenance-card__note">Assigned contact; attendance not confirmed</p></div></>:<div><strong>{card.contact_state==="unverified"?"Assigned contact not verified":"Not assigned"}</strong><p>Facility contact</p></div>}
  </div>
  <dl className="oyi-maintenance-card__facts"><div><dt>{card.appointment?`${display(card.appointment.status)} visit`:"Visit"}</dt><dd>{visit}</dd></div>{card.priority?<div><dt>Priority</dt><dd>{display(card.priority)}</dd></div>:null}<div><dt>Checked</dt><dd>{date(card.observed_at)} WAT</dd></div></dl>
  {contactAvailable?<div className="oyi-maintenance-card__actions"><button className="oyi-maintenance-card__contact-action" type="button" aria-label={messageEnabled?messageLabel:`${messageLabel} (unavailable)`} title={messageEnabled?messageLabel:`${messageLabel} unavailable for this request`} disabled={!messageEnabled||busy} onClick={messageEnabled?()=>onAction("message"):undefined}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-4A7.5 7.5 0 1 1 20 11.5Z"/></svg></button><button className="oyi-maintenance-card__contact-action" type="button" aria-label={callEnabled?callLabel:`${callLabel} (unavailable)`} title={callEnabled?callLabel:`${callLabel} unavailable for this request`} disabled={!callEnabled||busy} onClick={callEnabled?()=>onAction("call"):undefined}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 4l4 0 2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c-9 1-17-7-16-16Z"/></svg></button></div>:null}
  {contactAvailable&&(!messageEnabled||!callEnabled)?<p className="oyi-maintenance-card__availability">{!messageEnabled&&!callEnabled?"Communication unavailable":!messageEnabled?"Messaging unavailable":"Calling unavailable"} for this request.</p>:null}
  {notice?<p role="status" className="oyi-maintenance-card__note">{notice}</p>:null}
  <OyiMaintenanceProgress card={card}/>
 </article>;
}
