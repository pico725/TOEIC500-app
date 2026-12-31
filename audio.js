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
 let ctx=null,fx={},source=null,music=null,musicId=null,musicGain=null,started=false,ducked=false;
 const musicBuffers=new Map(),loading=new Map(),failed=new Set();
 const fallbackMusic=new Audio(tracks.get(prefs.track).file);fallbackMusic.loop=true;fallbackMusic.preload='none';
 const fallbackFx=Object.fromEntries(['select','correct','wrong'].map(name=>{let a=new Audio(name+'.wav');a.preload='auto';return [name,a];}));
 try{
  const AudioCtx=window.AudioContext||window.webkitAudioContext;
  if(AudioCtx){
   ctx=new AudioCtx({latencyHint:'interactive'});
   musicGain=ctx.createGain();musicGain.gain.value=.82;musicGain.connect(ctx.destination);
   for(const [name,data] of Object.entries(SOUND_PCM)){
    const raw=atob(data.pcm),buf=ctx.createBuffer(1,raw.length/2,data.rate),ch=buf.getChannelData(0);
    for(let i=0;i<ch.length;i++){const v=raw.charCodeAt(i*2)|(raw.charCodeAt(i*2+1)<<8);ch[i]=(v>=32768?v-65536:v)/32768;}
    fx[name]=buf;
   }
  }
 }catch{ctx=null;fx={};}
 function fallback(){
  if(!prefs.bgm||!started||document.hidden)return;
  const file=tracks.get(prefs.track).file;
  if(!fallbackMusic.src.endsWith('/'+file)){fallbackMusic.pause();fallbackMusic.src=file;}
  if(fallbackMusic.paused)fallbackMusic.play().catch(()=>{});
 }
 function loadMusic(id=prefs.track){
  if(!ctx||loading.has(id)||musicBuffers.has(id)||failed.has(id)||!prefs.bgm)return;
  const job=fetch(tracks.get(id).file).then(r=>{if(!r.ok)throw Error('BGM');return r.arrayBuffer()}).then(b=>id===prefs.track?ctx.decodeAudioData(b):null).then(buffer=>{
   if(!buffer||id!==prefs.track)return;
   musicBuffers.clear();musicBuffers.set(id,buffer);ensureMusic();
  }).catch(()=>{failed.add(id);if(id===prefs.track)fallback();}).finally(()=>{loading.delete(id);if(id===prefs.track&&!musicBuffers.has(id)&&!failed.has(id)&&prefs.bgm&&started)loadMusic(id);});
  loading.set(id,job);
 }
 function stopMusic(){
  if(music){try{music.stop()}catch{}music=null;musicId=null;}
  fallbackMusic.pause();
 }
 function ensureMusic(){
  if(!prefs.bgm||!started||document.hidden)return;
  const id=prefs.track;
  if(ctx&&!failed.has(id)){
   const buffer=musicBuffers.get(id);
   if(!buffer){loadMusic(id);return;}
   if(ctx.state!=='running'||(music&&musicId===id))return;
   stopMusic();
   const m=ctx.createBufferSource();m.buffer=buffer;m.loop=true;m.connect(musicGain);music=m;musicId=id;m.start(0);
  }else fallback();
 }
 function unlock(){
  if(!prefs.bgm&&!prefs.sfx)return;
  started=true;
  if(ctx&&ctx.state!=='running'){ctx.resume().then(ensureMusic).catch(()=>{});}else ensureMusic();
 }
 if(prefs.bgm)loadMusic();
 document.addEventListener('pointerup',unlock,{capture:true,passive:true});
 document.addEventListener('touchend',unlock,{capture:true,passive:true});
 document.addEventListener('click',unlock,{capture:true});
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
   stopMusic();musicBuffers.clear();prefs.track=on;persist();
   if(prefs.bgm)unlock();
   return;
  }
  if(k!=='bgm'&&k!=='sfx')return;
  prefs[k]=!!on;persist();
  if(k==='bgm'&&!on)stopMusic();if(k==='sfx'&&!on)stopEffect();
  if(on)unlock();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMusic();stopEffect()}else if(started&&prefs.bgm){unlock();}});
 window.addEventListener('pagehide',()=>{stopMusic();stopEffect()});
 function duck(on){ducked=on;if(musicGain&&ctx){const t=ctx.currentTime;musicGain.gain.cancelScheduledValues(t);musicGain.gain.setTargetAtTime(on?.16:.82,t,.045)}}
 return {get:k=>prefs[k],set,play,duck};
})();
