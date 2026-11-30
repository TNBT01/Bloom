import {createBouquet} from './bouquet.js';
import {THEMES} from './shared.js';
export function experience(root, beforeReplay = () => true) {
  root.innerHTML = `<div class="floating-background" aria-hidden="true"></div><div class="gift-content"><canvas width="1000" height="1080" role="img" aria-label="Illustrated blooming bouquet"></canvas><div class="gift-message"><h1></h1><p></p></div><button type="button" class="replay">Bloom again ♡</button><p class="audio-status" role="status"></p></div><audio preload="metadata"></audio>`;
  const $ = s=>root.querySelector(s), canvas=$('canvas'), audio=$('audio'), text=$('.gift-message'), floating=$('.floating-background'), status=$('.audio-status');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let engine, data, frame, src='', stopped=false, playVersion=0;
  function set(config, url='') {
    cancelAnimationFrame(frame); pause(); stopped=false; data=config;
    const theme=THEMES[data.theme];
    for(const [key,val] of Object.entries(theme)) if(key!=='palette') root.style.setProperty(`--gift-${key}`,val);
    floating.replaceChildren();
    data.background.forEach((phrase,i)=>{const node=document.createElement('span');node.className='float-text';node.textContent=phrase;node.style.top=`${8+(i*73%84)}%`;node.style.animationDuration=`${19+(i*7%22)}s`;node.style.animationDelay=`-${i*11%35}s`;floating.append(node);});
    $('h1').textContent=data.main; $('p').textContent=data.sub;
    engine=createBouquet(canvas,theme.palette); engine.draw(2800); text.classList.add('visible');
    if(src!==url){src=url;if(url) audio.src=url; else {audio.removeAttribute('src');audio.load();}}
    status.textContent='';
  }
  function animate(){if(!engine||stopped)return;cancelAnimationFrame(frame);text.classList.remove('visible');if(reduced.matches){engine.draw(2800);text.classList.add('visible');return;}const start=performance.now();function tick(now){const elapsed=Math.min(2800,(now-start)*data.speed);engine.draw(elapsed);if(elapsed>=2450)text.classList.add('visible');if(elapsed<2800)frame=requestAnimationFrame(tick);}frame=requestAnimationFrame(tick);}
  function play(restart=true){if(!src||stopped)return;const v=++playVersion;if(restart){audio.pause();try{audio.currentTime=0;}catch{}}status.textContent='';audio.play().catch(()=>{if(v===playVersion&&!stopped)status.textContent='Music could not start. Tap Bloom again to retry.';});}
  function pause(){++playVersion;audio.pause();}
  function start(){if(stopped)return;animate();play();}
  function stop(){stopped=true;cancelAnimationFrame(frame);pause();audio.removeAttribute('src');audio.load();src='';}
  $('.replay').addEventListener('click',()=>{if(beforeReplay()!==false)start();});
  audio.addEventListener('error',()=>{if(src&&!stopped)status.textContent='Music is unavailable or unsupported on this device.';});
  return {set,start,stop,pause};
}
