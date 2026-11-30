import {experience} from './experience.js';
import {normalize} from './shared.js';
import {FUNCTION_URL} from './config.js';
const $=id=>document.getElementById(id), gift=experience($('gift'));
let deadline=0, timer, expired=false;
function unavailable(title,description){expired=true;clearTimeout(timer);gift.stop();$('gift').hidden=true;$('gate').hidden=false;$('open').hidden=true;$('title').textContent=title;$('description').textContent=description;$('create').hidden=false;}
function expire(){unavailable('Some moments are temporary.','This little surprise is no longer available.');}
function check(){if(deadline&&Date.now()>=deadline)expire();return expired;}
async function load(){try{const id=new URLSearchParams(location.search).get('id');if(!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)){expire();return;}if(FUNCTION_URL.includes('YOUR_PROJECT_REF'))throw Error('Sharing is not configured.');const res=await fetch(`${FUNCTION_URL}?action=get&id=${encodeURIComponent(id)}`,{cache:'no-store',signal:AbortSignal.timeout(15000)});if(res.status===404||res.status===410){expire();return;}if(!res.ok)throw Error('Could not load this surprise. Try again later.');const result=await res.json();deadline=Date.now()+Math.max(0,Number(result.remaining_ms));if(!Number.isFinite(deadline))throw Error('Invalid expiration.');if(check())return;gift.set(normalize(result.config),result.audio_url||'');$('description').textContent='Someone made this especially for you.';$('open').hidden=false;timer=setTimeout(expire,Math.max(0,deadline-Date.now()));}catch(e){unavailable('Unable to open this surprise.',e.message||'Try again later.');}}
$('open').addEventListener('click',()=>{if(check())return;$('gate').hidden=true;$('gift').hidden=false;gift.start();});document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});window.addEventListener('pageshow',check);load();
