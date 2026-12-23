import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readMaintenanceCard,OyiMaintenanceCard,OyiMaintenanceProgress,OyiMaintenanceRequestLink,OyiOperationalProgress,OyiDetailLinkText} from '../dist/index.js';
const id=n=>['00000000','0000','4000','8000',String(n).padStart(12,'0')].join('-');
const sample={type:'maintenance_request',version:1,request_id:id(1),estate_id:id(2),home_id:id(3),title:'Leaking tap',status:'accepted',priority:'medium',observed_at:'2026-01-02T08:00:00Z',contact:{id:id(4),name:'Fixture Operator',role:'maintenance_operator',specialization:'Plumbing',avatar_url:null,verified:true},contact_state:'verified',appointment:{status:'confirmed',starts_at:'2026-01-02T09:00:00Z',ends_at:'2026-01-02T10:00:00Z'},appointment_state:'confirmed',communication:{message:true,call:true}};
test('maintenance presentation parses a versioned exact record; rejects invalid, unverified identity or impossible appointment',()=>{assert.deepEqual(readMaintenanceCard(sample),sample);assert.equal(readMaintenanceCard({...sample,version:2}),null);assert.equal(readMaintenanceCard({...sample,home_id:'other'}),null);assert.equal(readMaintenanceCard({...sample,contact:{...sample.contact,verified:false}}),null);assert.equal(readMaintenanceCard({...sample,appointment:{...sample.appointment,ends_at:sample.appointment.starts_at}}),null);assert.deepEqual(readMaintenanceCard({...sample,contact:null,contact_state:'unverified'}).communication,{message:false,call:false});});
test('both operational surfaces use same semantic card and caller-specific buttons; no ids displayed',()=>{const card=readMaintenanceCard(sample);for(const facility of [false,true]){const html=renderToStaticMarkup(h(OyiMaintenanceCard,{card,facility,canView:true,canMessage:true,canCall:true,onAction(){}}));assert.match(html,/Fixture Operator/);assert.match(html,/Confirmed visit/);assert.match(html,/Verified facility contact/);assert.match(html,facility?/aria-label="Message resident"/:/aria-label="Message"/);assert.match(html,facility?/aria-label="Call resident"/:/aria-label="Call"/);assert.match(html,/attendance not confirmed/i);assert.doesNotMatch(html,new RegExp(sample.request_id));}const historical=renderToStaticMarkup(h(OyiMaintenanceCard,{card,canView:true,canMessage:false,canCall:false,onAction(){}}));assert.match(historical,/aria-label="Call \(unavailable\)"/);assert.match(historical,/Communication unavailable/);assert.doesNotMatch(historical,/aria-label="Call"/);assert.doesNotMatch(historical,/View request/);});

test('shared operational tables preserve declared columns, omit hidden identifiers and show truncation',async()=>{
 const {readOperationalBlock,OyiOperationalBlock}=await import('../dist/index.js');
 const block=readOperationalBlock({type:'record_list',title:'Work orders',columns:[{key:'id',label:'ID'},{key:'title',label:'Request'},{key:'status',label:'Status'}],rows:[{id:id(1),title:'Fixture tap',status:'open',secret:'hidden'}],total_count:6});
 assert.deepEqual(block.columns.map(c=>c.key),['title','status']);assert.equal(block.rows[0].id,undefined);
 const html=renderToStaticMarkup(h(OyiOperationalBlock,{block}));assert.match(html,/Work orders/);assert.match(html,/Showing 1 of 6/);assert.match(html,/Fixture tap/);assert.doesNotMatch(html,new RegExp(id(1)));assert.doesNotMatch(html,/hidden/);
 for(const spec of [{type:'key_value',items:[{label:'Water',value:'Available'}]},{type:'status',label:'Pending verification',tone:'warning'},{type:'limitation',text:'Evidence unavailable'}])assert.ok(renderToStaticMarkup(h(OyiOperationalBlock,{block:readOperationalBlock(spec)})));
});

test('count-report summaries preserve observed values and unavailable evidence without expanding into data tables',async()=>{
 const {readOperationalBlock,OyiOperationalBlock}=await import('../dist/index.js');
 const summary=readOperationalBlock({type:'table',title:'Operational report',columns:[{key:'metric',label:'Metric'},{key:'count',label:'Count'}],rows:[{metric:'Maintenance requests created',count:1},{metric:'Security incidents',count:0},{metric:'Unknown records',count:'Unavailable'}],total_count:3});
 const html=renderToStaticMarkup(h(OyiOperationalBlock,{block:summary}));
 assert.match(html,/oyi-operational-summary/);assert.match(html,/<dt>Maintenance requests created<\/dt><dd>1<\/dd>/);assert.match(html,/<dt>Security incidents<\/dt><dd>0<\/dd>/);assert.match(html,/<dt>Unknown records<\/dt><dd>Unavailable<\/dd>/);assert.doesNotMatch(html,/<table>/);
 const status=readOperationalBlock({type:'table',title:'Current status of requests created in this period',columns:[{key:'status',label:'Status'},{key:'count',label:'Count'}],rows:[{status:'accepted',count:1}],total_count:1});
 assert.match(renderToStaticMarkup(h(OyiOperationalBlock,{block:status})),/<dt>accepted<\/dt><dd>1<\/dd>/);
 const records={...status,type:'record_list'};assert.match(renderToStaticMarkup(h(OyiOperationalBlock,{block:records})),/<table>/);
 const closed=renderToStaticMarkup(h(OyiMaintenanceCard,{card:{...sample,status:'closed'},canView:true,canMessage:true,canCall:true,onAction(){}}));assert.doesNotMatch(closed,/contact-action/);
});

test('maintenance progress uses exact request state rather than visit or elapsed time, and handles stopped or unknown states',()=>{
 const states=[
  ['accepted','verified','Assigned'],['accepted','unassigned','Requested'],['approved','verified','Assigned'],['approved','unassigned','Requested'],['open','unassigned','Requested'],['assigned','unverified','Assigned'],['scheduled','unassigned','Requested'],['in_progress','verified','In progress'],['completed','verified','Completed'],['closed','verified','Completed'],['cancelled','verified',null],['rejected','verified',null],['blocked','verified',null],['waiting_for_parts','verified',null],['not_completed','verified',null],
 ];
 for(const [status,contact_state,expected] of states){
  const html=renderToStaticMarkup(h(OyiMaintenanceProgress,{card:{...sample,status,contact_state}}));
  if(!expected){assert.equal(html,'');continue;}
  assert.match(html,new RegExp('aria-current="step"><span[^>]+></span><span>'+expected+'</span>'));assert.equal((html.match(/aria-current="step"/g)||[]).length,1);
 }
});
test('standalone maintenance link preserves availability and busy state and no bulky link inside card',()=>{
 const link=renderToStaticMarkup(h(OyiMaintenanceRequestLink,{onAction(){}}));assert.match(link,/class="oyi-maintenance-request-link oyi-inline-detail-link">View request<span class="oyi-inline-detail-link__arrow" aria-hidden="true">↗<\/span>/);
 assert.match(renderToStaticMarkup(h(OyiMaintenanceRequestLink,{onAction(){},busy:true})),/disabled=""/);
 assert.equal(renderToStaticMarkup(h(OyiMaintenanceRequestLink,{onAction(){},available:false})),'');
 const card=renderToStaticMarkup(h(OyiMaintenanceCard,{card:sample,canView:true,canMessage:true,canCall:true,onAction(){}}));assert.doesNotMatch(card,/View request/);assert.match(card,/Request progress/);
});

test('shared detail link and visitor milestones preserve independently verified steps',()=>{
 const link=renderToStaticMarkup(h('a',{href:'/security',className:'oyi-inline-detail-link'},h(OyiDetailLinkText,null,'Open pass')));
 assert.match(link,/Open pass<span class="oyi-inline-detail-link__arrow" aria-hidden="true">↗<\/span>/);
 const progress=renderToStaticMarkup(h(OyiOperationalProgress,{label:'Visitor progress',variant:'milestones',steps:[{label:'Created',reached:true},{label:'Approved',reached:false},{label:'Gate check',reached:true},{label:'Entered',reached:false},{label:'Exited',reached:false}]}));
 assert.match(progress,/aria-label="Visitor progress"/);assert.match(progress,/data-variant="milestones"/);
 assert.equal((progress.match(/data-reached="true"/g)||[]).length,2);assert.equal((progress.match(/data-reached="false"/g)||[]).length,3);
 assert.doesNotMatch(progress,/aria-current="step"/,"no invented current step");
});
