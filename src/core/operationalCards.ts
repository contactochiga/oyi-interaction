/** Shared presentation values only. Surfaces own authorization and execution. */
export type MaintenanceCardV1 = {
  type: "maintenance_request"; version: 1; request_id: string; estate_id: string; home_id: string;
  title: string; status: string; priority: string | null; observed_at: string;
  contact: { id: string; name: string; role: string; specialization: string | null; avatar_url: string | null; verified: true } | null;
  contact_state: "verified" | "unverified" | "unassigned";
  appointment: { status: "confirmed" | "proposed"; starts_at: string; ends_at: string } | null;
  appointment_state: "confirmed" | "proposed" | "rescheduling_requested" | "cancelled" | "closed" | "not_recorded";
  communication: { message: boolean; call: boolean };
};
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const record = (v: unknown): Record<string, unknown> => v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {};
const label = (v: unknown, max = 240): string | null => typeof v === "string" && v.trim().length > 0 && v.trim().length <= max && !/[\p{Cc}\p{Cf}]/u.test(v) && !uuid.test(v.trim()) ? v.trim() : null;
const instant = (v: unknown): string | null => typeof v === "string" && Number.isFinite(Date.parse(v)) ? v : null;
const states = new Set(["confirmed","proposed","rescheduling_requested","cancelled","closed","not_recorded"]);
export function readMaintenanceCard(input: unknown): MaintenanceCardV1 | null {
  const row=record(input);
  if(row.type!=="maintenance_request"||row.version!==1||![row.request_id,row.estate_id,row.home_id].every(id=>typeof id==="string"&&uuid.test(id))||!label(row.title)||!label(row.status,80)||!instant(row.observed_at)||!states.has(String(row.appointment_state)))return null;
  const contact=record(row.contact),state=row.contact_state;
  if(!["verified","unverified","unassigned"].includes(String(state)))return null;
  let person:MaintenanceCardV1["contact"]=null;
  if(state==="verified"){
    const name=label(contact.name,100),role=label(contact.role,80);
    if(!name||!role||contact.verified!==true||typeof contact.id!=="string"||!uuid.test(contact.id))return null;
    let avatar:string|null=null;
    if(typeof contact.avatar_url==="string")try{const url=new URL(contact.avatar_url);if(url.protocol==="https:"&&!url.username&&!url.password&&!url.search&&!url.hash)avatar=url.href;}catch{}
    person={id:contact.id,name,role,specialization:label(contact.specialization,100),avatar_url:avatar,verified:true};
  }
  const visit=record(row.appointment),appointmentState=String(row.appointment_state) as MaintenanceCardV1["appointment_state"];
  let appointment:MaintenanceCardV1["appointment"]=null;
  if(appointmentState==="confirmed"||appointmentState==="proposed"){
    const start=instant(visit.starts_at),end=instant(visit.ends_at);
    if(visit.status!==appointmentState||!start||!end||Date.parse(end)<=Date.parse(start))return null;
    appointment={status:appointmentState,starts_at:start,ends_at:end};
  }
  const communication=record(row.communication);
  return {type:"maintenance_request",version:1,request_id:row.request_id as string,estate_id:row.estate_id as string,home_id:row.home_id as string,title:label(row.title)!,status:label(row.status,80)!,priority:label(row.priority,40),observed_at:instant(row.observed_at)!,contact:person,contact_state:state as MaintenanceCardV1["contact_state"],appointment,appointment_state:appointmentState,communication:{message:!!person&&communication.message===true,call:!!person&&communication.message===true&&communication.call===true}};
}
export type MaintenanceCardAction = "view" | "message" | "call";

/** Existing backend semantic presentation blocks; never interpret unknown keys or routes. */
export type OperationalBlock =
 | {type:"table"|"record_list";title:string|null;columns:{key:string;label:string}[];rows:Record<string,string|number|null>[];total_count:number|null;truncated:boolean;snapshot_at:string|null}
 | {type:"key_value";title:string|null;items:{label:string;value:string}[]}
 | {type:"status";label:string;tone:"neutral"|"positive"|"warning"|"critical"}
 | {type:"warning"|"limitation";text:string};
export function readOperationalBlock(input:unknown):OperationalBlock|null{
 const r=record(input),type=r.type;
 if(type==="table"||type==="record_list"){
  const columns=(Array.isArray(r.columns)?r.columns:[]).flatMap(c=>{const v=record(c),key=label(v.key,80),name=label(v.label,100);return key&&name&&!/(?:^|_)id$/i.test(key)?[{key,label:name}]:[]}).slice(0,12);
  if(!columns.length||!Array.isArray(r.rows))return null;
  const rows=r.rows.slice(0,20).map(item=>{const row=record(item);return Object.fromEntries(columns.map(({key})=>{const value=row[key];return [key,typeof value==="number"&&Number.isFinite(value)?value:label(value,350)];}));});
  const total=typeof r.total_count==="number"&&Number.isInteger(r.total_count)&&r.total_count>=rows.length?r.total_count:null;
  return {type,title:label(r.title),columns,rows,total_count:total,truncated:r.truncated===true||r.rows.length>rows.length||(total!==null&&total>rows.length),snapshot_at:instant(record(r.snapshot).snapshot_generated_at)};
 }
 if(type==="key_value"){const items=(Array.isArray(r.items)?r.items:[]).flatMap(item=>{const v=record(item),key=label(v.label,100),value=label(v.value,350);return key&&value?[{label:key,value}]:[]}).slice(0,20);return items.length?{type,title:label(r.title),items}:null;}
 if(type==="status"){const name=label(r.label);if(!name)return null;const tone=["neutral","positive","warning","critical"].includes(String(r.tone))?r.tone as "neutral"|"positive"|"warning"|"critical":"neutral";return {type,label:name,tone};}
 if(type==="warning"||type==="limitation"){const copy=label(r.text,500);return copy?{type,text:copy}:null;}
 return null;
}
