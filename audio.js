'use strict';
const BGM_TRACKS=[
 {id:'study',file:'study-bgm.mp3',title:'Quiet Focus',desc:'オリジナル・穏やかなエレピ'},
 {id:'rainydays',file:'bgmer-rainydays.mp3',title:'Slice RainyDays',desc:'Chilled Cow・雨の日のLo-fi'},
 {id:'nightttime',file:'bgmer-nightttime.mp3',title:'All About Nightttime',desc:'Chill Zombie・夜のピアノ'},
 {id:'melodrift',file:'bgmer-melodrift.mp3',title:'Melodrift',desc:'Plums・ゆったりしたピアノ'},
 {id:'doubts',file:'bgmer-doubts.mp3',title:'Doubts',desc:'Aktk・少し切ないチル系'}
];
const AppSound=(()=>{
 const tracks=new Map(BGM_TRACKS.map(x=>[x.id,x]));
 const key='toeic3000_audio_settings_v1';
 let prefs={bgm:true,sfx:true,track:'study'};
 try{let x=JSON.parse(localStorage.getItem(key)||'null');for(const k of ['bgm','sfx'])if(x&&typeof x[k]==='boolean')prefs[k]=x[k];if(x&&tracks.has(x.track))prefs.track=x.track;}catch{}
 let ctx=null,fx={},source=null,started=false,ducked=false,duckPaused=false;
 // Stream BGM through a single reusable native audio element, independent of Web Audio SFX.
 // This avoids waiting for the entire file to download and decode into memory.
 const music=document.createElement('audio');
 music.id='app-bgm';music.hidden=true;music.loop=true;music.preload=prefs.bgm?'auto':'none';
 music.setAttribute('playsinline','');music.src=tracks.get(prefs.track).file;
 try{music.volume=.82}catch{}
 document.body.appendChild(music);
 const fallbackFx=Object.fromEntries(['select','correct','wrong'].map(name=>{let a=new Audio(name+'.wav');a.preload='auto';return [name,a];}));
 try{
  const AudioCtx=window.AudioContext||window.webkitAudioContext;
  if(AudioCtx){
   ctx=new AudioCtx({latencyHint:'interactive'});
   for(const [name,data] of Object.entries(SOUND_PCM)){
    const raw=atob(data.pcm),buf=ctx.createBuffer(1,raw.length/2,data.rate),ch=buf.getChannelData(0);
    for(let i=0;i<ch.length;i++){const v=raw.charCodeAt(i*2)|(raw.charCodeAt(i*2+1)<<8);ch[i]=(v>=32768?v-65536:v)/32768;}
    fx[name]=buf;
   }
  }
 }catch{ctx=null;fx={};}
 function stopMusic(){music.pause();}
 function ensureMusic(){
  if(!prefs.bgm||document.hidden||duckPaused||!music.paused)return;
  // play() is called synchronously from the user's tap, not after resume/decode.
  try{const p=music.play();if(p&&p.catch)p.catch(()=>{});}catch{}
 }
 function unlock(){
  if(!prefs.bgm&&!prefs.sfx)return;
  started=true;
  if(prefs.bgm)ensureMusic();
  if(prefs.sfx&&ctx&&ctx.state!=='running'){try{ctx.resume().catch(()=>{});}catch{}}
 }
 // Automatic start when the browser permits it; iOS may require a tap.
 // The selected file alone is prepared up front.
 if(prefs.bgm)ensureMusic();
 document.addEventListener('pointerup',unlock,{capture:true,passive:true});
 document.addEventListener('touchend',unlock,{capture:true,passive:true});
 document.addEventListener('click',unlock,{capture:true});
 // Safety against a delayed play request completing after the preference is turned off.
 music.addEventListener('play',()=>{if(!prefs.bgm||document.hidden||duckPaused)stopMusic();else started=true;});
 function stopEffect(){
  if(source){try{source.stop()}catch{}source=null;}
  for(const a of Object.values(fallbackFx)){try{a.pause()}catch{}}
 }
 function play(name){
  if(!prefs.sfx)return;
  unlock();
  if(ctx&&fx[name]){
   try{if(source)try{source.stop()}catch{};const s=ctx.createBufferSource();s.buffer=fx[name];s.connect(ctx.destination);source=s;s.onended=()=>{if(source===s)source=null};s.start(0);return}catch{}
  }
  stopEffect();const a=fallbackFx[name];if(a){try{a.currentTime=0;a.play().catch(()=>{})}catch{}}
 }
 function persist(){try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
 function set(k,on){
  if(k==='track'){
   if(!tracks.has(on)||on===prefs.track)return;
   stopMusic();prefs.track=on;persist();
   music.preload=prefs.bgm?'auto':'none';music.src=tracks.get(on).file;
   if(prefs.bgm)unlock();
   return;
  }
  if(k!=='bgm'&&k!=='sfx')return;
  prefs[k]=!!on;persist();
  if(k==='bgm'){music.preload=on?'auto':'none';if(!on)stopMusic();}if(k==='sfx'&&!on)stopEffect();
  if(on)unlock();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMusic();stopEffect()}else if(started&&prefs.bgm){unlock();}});
 window.addEventListener('pagehide',()=>{stopMusic();stopEffect()});
 function duck(on){
  ducked=!!on;duckPaused=false;
  try{music.volume=on?.16:.82;duckPaused=on&&Math.abs(music.volume-.16)>.1;}catch{duckPaused=on;}
  if(duckPaused)stopMusic();else if(!on&&started&&prefs.bgm)ensureMusic();
 }
 return {get:k=>prefs[k],set,play,duck};
})();
