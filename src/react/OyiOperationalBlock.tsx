"use client";
import type {OperationalBlock} from "../core/operationalCards.js";
/** Count summaries are not record tables: keep the label and observed value together. */
function countSummary(block:Extract<OperationalBlock,{type:"table"|"record_list"}>){
 const label=block.columns.find(c=>c.key==="metric"||c.key==="status"||c.key==="label");
 const count=block.columns.find(c=>c.key==="count");
 return block.type==="table"&&block.columns.length===2&&label&&count&&block.rows.length>0&&block.rows.every(row=>typeof row[label.key]==="string"&&(row[count.key]==="Unavailable"||(typeof row[count.key]==="number"&&Number.isInteger(row[count.key])&&(row[count.key] as number)>=0)))?{label,count}:null;
}
export function OyiOperationalBlock({block}:{block:OperationalBlock}){
 if(block.type==="status")return <div className="oyi-operational-block" data-tone={block.tone} role="status">{block.label}</div>;
 if(block.type==="warning"||block.type==="limitation")return <div className="oyi-operational-block" data-tone={block.type==="warning"?"warning":"neutral"}>{block.text}</div>;
 if(block.type==="key_value")return <section className="oyi-operational-block">{block.title?<h3>{block.title}</h3>:null}<dl className="oyi-operational-block__facts">{block.items.map((item,i)=><div key={i}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl></section>;
 if(block.type==="table"||block.type==="record_list"){
 const summary=countSummary(block);
 if(summary)return <section className="oyi-operational-summary" aria-label={block.title||"Operational summary"}>{block.title?<h3>{block.title}</h3>:null}{block.snapshot_at?<p className="oyi-operational-block__note">Snapshot · {new Date(block.snapshot_at).toLocaleString()}</p>:null}<dl>{block.rows.map((row,i)=><div key={i}><dt>{row[summary.label.key]}</dt><dd>{row[summary.count.key]}</dd></div>)}</dl>{block.truncated?<p className="oyi-operational-block__note">Showing {block.rows.length}{block.total_count!==null?` of ${block.total_count}`:" records"}.</p>:null}</section>;
 return <section className="oyi-operational-block">{block.title?<h3>{block.title}</h3>:null}{block.snapshot_at?<p className="oyi-operational-block__note">Snapshot · {new Date(block.snapshot_at).toLocaleString()}</p>:null}<div className="oyi-operational-block__scroll" role="region" aria-label={block.title||"Operational records"} tabIndex={0}><table><thead><tr>{block.columns.map((c,i)=><th key={i} scope="col">{c.label}</th>)}</tr></thead><tbody>{block.rows.map((row,i)=><tr key={i}>{block.columns.map((c,j)=><td key={j}>{row[c.key]??"—"}</td>)}</tr>)}</tbody></table></div>{!block.rows.length?<p className="oyi-operational-block__note">No records to display.</p>:null}{block.truncated?<p className="oyi-operational-block__note">Showing {block.rows.length}{block.total_count!==null?` of ${block.total_count}`:" records"}.</p>:null}</section>;
 }
 return null;
}
