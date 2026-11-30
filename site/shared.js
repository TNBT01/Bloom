export const MAX_AUDIO_BYTES = 5_000_000;
export const MAX_MESSAGES = 12;
export const THEMES = {
  original: { bg:'#0c090f', glow:'#211523', ink:'#fff2e9', float:'#ffbed8', palette:null },
  rose: { bg:'#1a0912', glow:'#502334', ink:'#ffe6e9', float:'#ffbad0', palette:[['#ffc5d2','#b42655'],['#ff9fbc','#9b2447'],['#fff1d1','#e19a87']] },
  lavender: { bg:'#100b20', glow:'#30234a', ink:'#f2e8ff', float:'#d9bdff', palette:[['#e7d0ff','#803f9f'],['#c8b4ff','#6552aa'],['#ffe1ed','#b75b98']] },
  garden: { bg:'#081710', glow:'#21392a', ink:'#f5f4df', float:'#bce8c3', palette:[['#fff4a5','#df813e'],['#e8f3c9','#86a258'],['#fff1d1','#d68978']] }
};
export const DEFAULT = {background:['You make ordinary moments special.','A little something for you ♡','Keep smiling, always.'], main:'In a world full of flowers,\nI would still choose you.', sub:'A little bouquet, made just for you.', theme:'original', speed:1};
export function normalize(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.background) || raw.background.length > MAX_MESSAGES || raw.background.some(x=>typeof x!=='string'||x.length>120) || typeof raw.main!=='string' || !raw.main.trim() || raw.main.length>240 || typeof raw.sub!=='string'||raw.sub.length>180 || !Object.hasOwn(THEMES,raw.theme) || ![0.75,1,1.25].includes(raw.speed)) throw Error('Please check your message lengths and customization.');
  return {background:raw.background.map(x=>x.trim()).filter(Boolean), main:raw.main.trim(),sub:raw.sub.trim(),theme:raw.theme,speed:raw.speed};
}
export function checkAudio(file) {
  if (!file) return;
  if (!file.size || file.size > MAX_AUDIO_BYTES) throw Error('Choose an audio file no larger than 5 MB.');
  if (!/\.(mp3|m4a|wav|ogg|aac)$/i.test(file.name)) throw Error('Use MP3, M4A, WAV, OGG or AAC audio.');
}
