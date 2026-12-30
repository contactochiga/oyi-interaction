import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import { projectOyiWorkspace, OyiSpatialWorkspace } from "../dist/index.js";

const c = {scopeKind:"home",scopeLabel:"Flat 120",estateId:"estate-a",homeId:"home-a",buildingId:"building-a"};
const f = {...c,scopeKind:"building",homeId:null};
const model = {modelId:"model-1",state:"ready",surface:"consumer",estateId:"estate-a",homeId:"home-a",buildingId:"building-a"};
const cm = [["home","Home","/home"],["rooms","Spaces","/spaces"],["devices","Devices","/devices"],["visitors","Visitors","/visitors"],["maintenance","Maintenance","/maintenance"],["wallet","Wallet","/wallet"],["automation","Automation","/automation"],["community","Community","/community"]];
const fm = [["estate-structure","Buildings","/estate-structure"],["hardware-devices","Assets","/hardware-devices"],["security-access","Security & Access","/security-access"],["wallets","Finance","/wallets"],["maintenance","Maintenance","/maintenance"],["community","Community","/community"]];
const adapter=(surface="consumer",context=c,items=cm)=>({surface,context:()=>context,navigation:()=>items.map(([key,label,href])=>({key,label,href}))});
test("no twin, loading, wrong estate, home, building or surface retain the existing conversation and all modules",()=>{
 for(const m of [null,{...model,state:"loading"},{...model,estateId:"other"},{...model,homeId:"other"},{...model,buildingId:"other"},{...model,surface:"facility"},{...model,modelId:""}]) {
   const view=projectOyiWorkspace(adapter(),m);
   assert.equal(view.mode,"conversation"); assert.equal(view.more.length,cm.length); assert.deepEqual(view.dock,[]);
 }
});
test("consumer uses existing allowed devices, and More keeps exact remaining module paths",()=>{
 const p=projectOyiWorkspace(adapter(),model);
 assert.equal(p.mode,"spatial");
 assert.deepEqual(p.dock.map(x=>x.label),["Home","Floors","Spaces","Devices"]);
 assert.deepEqual(p.more.map(x=>x.key),["visitors","maintenance","wallet","automation","community"]);
 assert.equal(p.more[0].href,"/visitors");
});
test("facility keeps building registry and maps its existing Assets route",()=>{
 const m={...model,surface:"facility",homeId:null};
 const p=projectOyiWorkspace(adapter("facility",f,fm),m);
 assert.equal(p.mode,"spatial"); assert.equal(p.dock.at(-1).label,"Assets");
 assert.equal(p.dock.at(-1).action.module.href,"/hardware-devices");
 assert.equal(p.more[0].key,"estate-structure");
 assert.equal(projectOyiWorkspace(adapter("facility",{...f,scopeKind:"estate",buildingId:null},fm),m).mode,"conversation");
});
test("restricted navigation does not add devices, maintenance or finance",()=>{
 const p=projectOyiWorkspace(adapter("consumer",c,[cm[0],cm[1],cm[3]]),model);
 assert.deepEqual(p.dock.map(x=>x.label),["Home","Floors","Spaces"]);
 assert.deepEqual(p.more.map(x=>x.key),["visitors"]);
});
test("existing conversation mounts alone without a model; scoped model renders minimal dock with original route actions",()=>{
 const props={adapter:adapter(),conversationOnly:React.createElement("div",null,"EXISTING_CHAT"),spatialCanvas:React.createElement("div",null,"MODEL_CANVAS"),contextPanel:React.createElement("div",null,"EXISTING_CARDS"),onNavigate:()=>{}};
 let html=renderToStaticMarkup(React.createElement(OyiSpatialWorkspace,props));
 assert.match(html,/EXISTING_CHAT/); assert.doesNotMatch(html,/MODEL_CANVAS|EXISTING_CARDS|Floors/);
 html=renderToStaticMarkup(React.createElement(OyiSpatialWorkspace,{...props,model}));
 assert.match(html,/MODEL_CANVAS/); assert.match(html,/EXISTING_CARDS/); assert.match(html,/More/); assert.match(html,/Visitors/); assert.doesNotMatch(html,/EXISTING_CHAT/);
});
