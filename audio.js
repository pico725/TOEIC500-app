'use strict';
const BGM_TRACKS=[
 {id:'study',file:'study-bgm.mp3',title:'Quiet Focus',desc:'オリジナル・穏やかなエレピ'},
 {id:'rainydays',file:'bgmer-rainydays.mp3',title:'Slice RainyDays',desc:'Chilled Cow・雨の日のLo-fi'},
 {id:'nightttime',file:'bgmer-nightttime.mp3',title:'All About Nightttime',desc:'Chill Zombie・夜のピアノ'},
 {id:'melodrift',file:'bgmer-melodrift.mp3',title:'Melodrift',desc:'Plums・ゆったりしたピアノ'},
 {id:'doubts',file:'bgmer-doubts.mp3',title:'Doubts',desc:'Aktk・少し切ないチル系'}
];
const AppSound=(()=>{
 const tracks=new Map(BGM_TRACKS.map(x=>[x.id,x])),key='toeic3000_audio_settings_v1';
 let prefs={bgm:true,sfx:true,track:'study'};
 try{let x=JSON.parse(localStorage.getItem(key)||'null');for(const k of ['bgm','sfx'])if(x&&typeof x[k]==='boolean')prefs[k]=x[k];if(x&&tracks.has(x.track))prefs.track=x.track;}catch{}
 let ctx=null,fx={},effect=null,activated=false,started=false,ducked=false,duckPaused=false;
 let prepared=null,bgNode=null,bgGain=null,bgStartedAt=0,bgOffset=0,bufferDuration=0,blobUrl=null,attempt=0;
 const music=document.createElement('audio');
 music.id='app-bgm';music.hidden=true;music.loop=true;music.preload=prefs.bgm?'auto':'none';music.setAttribute('playsinline','');
 music.src=tracks.get(prefs.track).file;try{music.volume=.82}catch{}document.body.appendChild(music);
 const fallbackFx=Object.fromEntries(['select','correct','wrong'].map(name=>{let a=new Audio(name+'.wav');a.preload='auto';return [name,a];}));
 try{
  const AudioCtx=window.AudioContext||window.webkitAudioContext;
  if(AudioCtx){ctx=new AudioCtx({latencyHint:'interactive'});for(const [name,data] of Object.entries(SOUND_PCM)){
   const raw=atob(data.pcm),buf=ctx.createBuffer(1,raw.length/2,data.rate),ch=buf.getChannelData(0);
   for(let i=0;i<ch.length;i++){const v=raw.charCodeAt(i*2)|(raw.charCodeAt(i*2+1)<<8);ch[i]=(v>=32768?v-65536:v)/32768;}fx[name]=buf;
  }}
 }catch{ctx=null;fx={};}
 const allowed=()=>prefs.bgm&&!document.hidden&&!duckPaused;
 const resumeContext=()=>{if(ctx&&ctx.state!=='running'){try{ctx.resume().catch(()=>{});}catch{}}};
 function releaseBlob(){if(blobUrl){try{URL.revokeObjectURL(blobUrl)}catch{}blobUrl=null;}}
 function resetMedia(){
  music.pause();releaseBlob();music.src=tracks.get(prefs.track).file;music.preload=prefs.bgm?'auto':'none';
 }
 function stopBuffer(save=true){
  if(!bgNode)return;
  if(save&&bufferDuration)bgOffset=(bgOffset+Math.max(0,ctx.currentTime-bgStartedAt))%bufferDuration;
  const b=bgNode,g=bgGain;bgNode=bgGain=null;
  try{b.stop()}catch{}try{b.disconnect();g.disconnect()}catch{}
 }
 function stopMusic(save=true){
  attempt++;if(bgNode)stopBuffer(save);else if(save&&music.currentTime>0)bgOffset=music.currentTime;
  music.pause();
 }
 function setNativeUrl(url){
  // Set a memory-backed source only before audible playback; no mid-track restart.
  if(bgNode||!music.paused||music.currentTime>.03)return;
  releaseBlob();blobUrl=url;music.src=blobUrl;music.preload='auto';try{music.load()}catch{}
 }
 function prepare(){
  if(!prefs.bgm)return;
  const id=prefs.track;if(prepared?.id===id)return;
  const p={id,buffer:null,loading:true};prepared=p;
  // Fetch the selected song immediately, BEFORE the first tap. Full-byte fetch avoids Safari's repeated
  // range requests to the service worker. Decode in advance while the context is suspended.
  fetch(tracks.get(id).file).then(r=>{if(!r.ok)throw Error('audio '+r.status);return r.arrayBuffer()}).then(async bytes=>{
   if(prepared!==p||prefs.track!==id)return;
   if(music.paused&&music.currentTime<=.03&&!bgNode&&window.URL?.createObjectURL){
    try{setNativeUrl(URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'})))}catch{}
   }
   if(ctx){try{p.buffer=await ctx.decodeAudioData(bytes)}catch{}}
   if(prepared!==p||prefs.track!==id)return;
   p.loading=false;
   // If native playback hasn't actually started, use the predecoded buffer once user input unlocked Web Audio.
   if(activated&&allowed()&&p.buffer&&ctx?.state==='running'&&!bgNode&&(music.paused||music.currentTime<.035)){
    startBuffer();
   }
  }).catch(()=>{if(prepared===p){p.loading=false;prepared=null}});
 }
 function startBuffer(){
  const p=prepared;if(!ctx||!p?.buffer||p.id!==prefs.track||!allowed()||bgNode)return false;
  try{
   if(!music.paused&&music.currentTime>.03)bgOffset=music.currentTime;
   music.pause();
   const b=ctx.createBufferSource(),g=ctx.createGain();b.buffer=p.buffer;b.loop=true;g.gain.value=ducked?.16:.82;
   b.connect(g);g.connect(ctx.destination);
   bufferDuration=b.buffer.duration;bgOffset=bufferDuration?bgOffset%bufferDuration:0;
   bgNode=b;bgGain=g;bgStartedAt=ctx.currentTime;b.start(0,bgOffset);
   return true;
  }catch{stopBuffer(false);return false}
 }
 function startNative(){
  if(!allowed()||bgNode)return;
  if(music.paused&&bgOffset>.03&&Math.abs(music.currentTime-bgOffset)>.1){try{music.currentTime=bgOffset}catch{}}
  try{const p=music.play();if(p?.catch)p.catch(()=>{});}catch{}
 }
 function ensureMusic(gesture=false){
  if(!allowed())return;
  prepare();
  if(bgNode){
   if(ctx?.state!=='running'&&gesture)resumeContext();
   return;
  }
  if(!music.paused&&music.currentTime>.035)return;
  if((gesture||ctx?.state==='running')&&prepared?.buffer&&startBuffer()){
   // Some iOS interruptions leave Web Audio suspended; do not leave a pending silent node forever.
   const token=++attempt;
   setTimeout(()=>{if(token===attempt&&bgNode&&ctx?.state!=='running'&&allowed()){stopBuffer();startNative()}},400);
   return;
  }
  startNative();
 }
 function unlock(e){
  if(!prefs.bgm&&!prefs.sfx)return;
  activated=true;started=true;
  // Resume directly in a genuine touch/pointer/click handler, regardless of the SFX preference.
  resumeContext();
  if(prefs.bgm)ensureMusic(true);
 }
 // Launch preparation precedes any attempt to autoplay; autoplay is still subject to device policy.
 if(prefs.bgm){prepare();ensureMusic();}
 document.addEventListener('pointerup',unlock,{capture:true,passive:true});
 document.addEventListener('touchend',unlock,{capture:true,passive:true});
 document.addEventListener('click',unlock,{capture:true});
 // Guard against an asynchronous native request finishing after switching tracks or disabling BGM.
 for(const kind of ['play','playing'])music.addEventListener(kind,()=>{if(!allowed()||bgNode)music.pause();else started=true});
 music.addEventListener('error',()=>{if(activated&&ctx?.state==='running'&&allowed()&&prepared?.buffer)startBuffer()});
 function stopEffect(){if(effect){try{effect.stop()}catch{}effect=null;}for(const a of Object.values(fallbackFx)){try{a.pause()}catch{}}}
 function play(name){
  if(!prefs.sfx)return;unlock();
  if(ctx&&fx[name]){try{if(effect)try{effect.stop()}catch{};const s=ctx.createBufferSource();s.buffer=fx[name];s.connect(ctx.destination);effect=s;s.onended=()=>{if(effect===s)effect=null};s.start(0);return}catch{}}
  stopEffect();const a=fallbackFx[name];if(a){try{a.currentTime=0;a.play().catch(()=>{})}catch{}}
 }
 function persist(){try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
 function set(k,on){
  if(k==='track'){
   if(!tracks.has(on)||on===prefs.track)return;
   stopMusic(false);prefs.track=on;persist();bgOffset=0;prepared=null;
   resetMedia();if(prefs.bgm){prepare();unlock();}return;
  }
  if(k!=='bgm'&&k!=='sfx')return;
  prefs[k]=!!on;persist();
  if(k==='bgm'){music.preload=on?'auto':'none';if(!on)stopMusic();else prepare()}
  if(k==='sfx'&&!on)stopEffect();if(on)unlock();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMusic();stopEffect()}else if(started&&prefs.bgm){resumeContext();ensureMusic()}});
 window.addEventListener('pagehide',()=>{stopMusic();stopEffect()});
 function duck(on){
  ducked=!!on;duckPaused=false;
  if(bgNode){try{bgGain.gain.setTargetAtTime(on?.16:.82,ctx.currentTime,.035)}catch{};return;}
  try{music.volume=on?.16:.82;duckPaused=on&&Math.abs(music.volume-.16)>.1}catch{duckPaused=on}
  if(duckPaused)stopMusic();else if(!on&&started&&prefs.bgm)ensureMusic();
 }
 return {get:k=>prefs[k],set,play,duck,debug:()=>({track:prefs.track,prepared:!!prepared?.buffer,loading:!!prepared?.loading,backend:bgNode?'buffer':music.paused?'none':'native',context:ctx?.state,time:bgNode?bgOffset+Math.max(0,ctx.currentTime-bgStartedAt):music.currentTime})};
})();
