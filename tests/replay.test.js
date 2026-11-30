import test from 'node:test';
import assert from 'node:assert/strict';
import {experience} from '../site/experience.js';
import {DEFAULT} from '../site/shared.js';
test('single replay control restarts bloom and audio, honors validation and stop', async()=>{
 const saved=new Map();const put=(k,v)=>{saved.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{configurable:true,writable:true,value:v});};
 const events={};let plays=0,draws=0,allowed=true,checks=0;
 const audio={currentTime:7,src:'',pause(){},play(){plays++;return Promise.resolve();},load(){},removeAttribute(){this.src='';},addEventListener(){}};
 const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),clearRect(){draws++;}},{get(t,k){return k in t?t[k]:()=>{};}});
 const text={classList:{add(){},remove(){}}};
 const nodes={'canvas':{getContext:()=>ctx},'audio':audio,'.gift-message':text,'.floating-background':{replaceChildren(){},append(){}},'.audio-status':{},'h1':{},'p':{},'.replay':{addEventListener:(name,fn)=>events[name]=fn}};
 const root={innerHTML:'',querySelector:s=>nodes[s],style:{setProperty(){}}};
 try{put('matchMedia',()=>({matches:true}));put('cancelAnimationFrame',()=>{});put('document',{createElement:()=>({style:{}})});
 const gift=experience(root,()=>{checks++;return allowed;});gift.set(DEFAULT,'blob:audio');assert.equal((root.innerHTML.match(/<button/g)||[]).length,1);assert.match(root.innerHTML,/Bloom again/);const initial=draws;events.click();assert.equal(audio.currentTime,0);assert.equal(plays,1);assert.ok(draws>initial);audio.currentTime=4;events.click();assert.equal(audio.currentTime,0);assert.equal(plays,2);allowed=false;events.click();assert.equal(plays,2);assert.equal(checks,3);gift.stop();gift.start();assert.equal(plays,2);
 }finally{for(const [k,d] of saved){if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];}}
});
