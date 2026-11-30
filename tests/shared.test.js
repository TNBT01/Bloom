import test from 'node:test';import assert from 'node:assert/strict';import {DEFAULT,normalize,checkAudio} from '../site/shared.js';
test('original defaults accepted',()=>assert.deepEqual(normalize(DEFAULT),DEFAULT));
test('malformed config rejected',()=>{for(const config of [{...DEFAULT,main:' '},{...DEFAULT,main:'x'.repeat(241)},{...DEFAULT,background:Array(13).fill('x')},{...DEFAULT,theme:'unknown'},{...DEFAULT,speed:2}])assert.throws(()=>normalize(config));});
test('messages remain literal text',()=>assert.equal(normalize({...DEFAULT,main:'<img onerror=alert(1)>'}).main,'<img onerror=alert(1)>'));
test('audio size and extensions',()=>{checkAudio({name:'song.MP3',size:5_000_000});assert.throws(()=>checkAudio({name:'song.mp3',size:5_000_001}));assert.throws(()=>checkAudio({name:'song.exe',size:100}));});
import {createBouquet} from '../site/bouquet.js';
test('original bouquet drawing completes across animation frames and palettes',()=>{let petals=0;const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),fill(){petals++;}},{get(t,k){return k in t?t[k]:()=>{};}});const canvas={getContext:()=>ctx};for(const palette of [null,[['#ffc5d2','#b42655']]]){const engine=createBouquet(canvas,palette);for(const time of [0,820,1600,2450,2800])engine.draw(time);}assert.ok(petals>200);});
