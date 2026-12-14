(()=>{
'use strict';
const $=s=>document.querySelector(s);
const P=new URLSearchParams(location.search);
const S={trust:0,shown:0,paused:false,rms:0,pulse:0,beat:false,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,vol:.8,voice:null,caps:null,hooks:null,ci:-1,staticCap:'',nextBeat:0};
let ctx,master,analyser,adata,voiceBus,musicBus,drone,pad,wbus,wnodes=null;
$('#reduce').checked=$('#reduce2').checked=S.reduce;document.body.classList.toggle('rm',S.reduce);
const setRM=e=>{S.reduce=e.target.checked;$('#reduce').checked=$('#reduce2').checked=S.reduce;document.body.classList.toggle('rm',S.reduce)};
$('#reduce').onchange=setRM;$('#reduce2').onchange=setRM;
$('#vol').oninput=e=>{S.vol=+e.target.value;if(master)master.gain.setTargetAtTime(S.vol,ctx.currentTime,.1)};
const cv=$('#bg'),c2d=cv.getContext('2d');
function rs(){cv.width=innerWidth;cv.height=innerHeight}addEventListener('resize',rs);rs();
const KEY='degasified.record';
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}};
const save=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
const up=x=>{S.trust=Math.max(S.trust,x)};
const panels=['start','record','predict','end'];
const show=id=>panels.forEach(p=>$('#p-'+p).hidden=p!==id);
function cap(t){const el=$('#cap');if((el.dataset.t||'')===t)return;el.dataset.t=t;el.classList.remove('on');el.textContent=t;if(t){void el.offsetWidth;el.classList.add('on')}}
function sleep(ms){return new Promise(res=>{let left=ms,last=performance.now();(function tick(now){if(!S.paused)left-=now-last;last=now;if(left<=0)res();else requestAnimationFrame(tick)})(last)})}
async function note(t,ms){S.staticCap=t;await sleep(ms);S.staticCap=''}
// ---------- audio ----------
function initAudio(){
 ctx=new (window.AudioContext||window.webkitAudioContext)();
 master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
 analyser=ctx.createAnalyser();analyser.fftSize=512;adata=new Uint8Array(analyser.fftSize);analyser.connect(master);
 voiceBus=ctx.createGain();voiceBus.connect(analyser);
 musicBus=ctx.createGain();musicBus.gain.value=.55;musicBus.connect(master);
 drone=ctx.createGain();drone.gain.value=0;drone.connect(musicBus);
 [[73.4,'sine'],[77.8,'sine'],[110,'triangle']].forEach(([f,ty])=>{const o=ctx.createOscillator();o.type=ty;o.frequency.value=f;o.connect(drone);o.start()});
 const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=.7;lg.gain.value=.02;l.connect(lg).connect(drone.gain);l.start();
 pad=ctx.createGain();pad.gain.value=0;pad.connect(musicBus);
 [73.4,110,146.8,220,293.7].forEach(f=>{const o=ctx.createOscillator(),gn=ctx.createGain();o.frequency.value=f;gn.gain.value=.2;o.connect(gn).connect(pad);o.start()});
 const t=ctx.currentTime;master.gain.setValueAtTime(0,t);master.gain.linearRampToValueAtTime(S.vol,t+2);
}
const mood=(d,p)=>{const t=ctx.currentTime;drone.gain.setTargetAtTime(d*.10,t,.9);pad.gain.setTargetAtTime(p*.14,t,1.2)};
function tone(f,d){const t=ctx.currentTime,o=ctx.createOscillator(),gn=ctx.createGain();o.frequency.value=f;gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(.18,t+.03);gn.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gn).connect(master);o.start(t);o.stop(t+d+.05)}
function pen(){const dur=.5,len=Math.floor(ctx.sampleRate*dur),b=ctx.createBuffer(1,len,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++){const t=i/ctx.sampleRate;d[i]=(Math.random()*2-1)*Math.abs(Math.sin(2*Math.PI*9*t))*Math.sin(Math.PI*t/dur)}const s=ctx.createBufferSource();s.buffer=b;const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=2500;const g=ctx.createGain();g.gain.value=.3;s.connect(f).connect(g).connect(master);s.start()}
function thump(t){[[0,.5],[.2,.3]].forEach(([o,v])=>{const os=ctx.createOscillator(),gn=ctx.createGain();os.frequency.setValueAtTime(70,t+o);os.frequency.exponentialRampToValueAtTime(40,t+o+.12);gn.gain.setValueAtTime(0,t+o);gn.gain.linearRampToValueAtTime(.22*v,t+o+.015);gn.gain.exponentialRampToValueAtTime(.001,t+o+.18);os.connect(gn).connect(master);os.start(t+o);os.stop(t+o+.2)});S.pulse=1}
function whispers(on){
 if(!wnodes){wbus=ctx.createGain();wbus.gain.value=0;wbus.connect(master);
  const len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  wnodes=[];for(let i=0;i<5;i++){const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.value=.9+i*.05;
   const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=450+i*330;bp.Q.value=4;
   const gn=ctx.createGain();gn.gain.value=.05;
   const l1=ctx.createOscillator();l1.frequency.value=2.6+i*.55;const lg=ctx.createGain();lg.gain.value=.045;l1.connect(lg).connect(gn.gain);
   const pn=ctx.createStereoPanner();const l2=ctx.createOscillator();l2.frequency.value=.09+i*.035;const pg=ctx.createGain();pg.gain.value=.95;l2.connect(pg).connect(pn.pan);
   s.connect(bp).connect(gn).connect(pn).connect(wbus);s.start();l1.start();l2.start();wnodes.push(s)}}
 const t=ctx.currentTime;wbus.gain.cancelScheduledValues(t);if(on)wbus.gain.setTargetAtTime(1,t,1);else wbus.gain.setTargetAtTime(0,t,.05)}
const BUFURL={c1:'audio/c1.mp3',c2:'audio/c2.mp3',c3:'audio/c3.mp3',c4:'audio/c4.mp3',prompt:'audio/prompt.mp3'};
const BUF={};
const ERRMSG='Could not load the voice audio. Check your connection and reload.';
function loadBuf(url){return fetch(url).then(r=>{if(!r.ok)throw new Error('http '+r.status+' '+url);return r.arrayBuffer()}).then(ab=>new Promise((ok,bad)=>{const p=ctx.decodeAudioData(ab,ok,bad);if(p&&p.catch)p.catch(bad)}))}
function preload(){const el=$('#load');if(el){el.textContent='Loading voice…';el.hidden=false}
 for(const k in BUFURL){BUF[k]=loadBuf(BUFURL[k]);BUF[k].catch(()=>{})}
 return Promise.all(Object.values(BUF)).then(()=>{if(el)el.hidden=true},e=>{if(el)el.hidden=true;throw e})}
function voiceTime(){return S.voice?Math.max(0,ctx.currentTime-S.voice.start+S.voice.off):0}
async function playVoice(key,url,hooks){
 const buffer=await (BUF[key]||(BUF[key]=loadBuf(url)));
 return new Promise(res=>{
  const src=ctx.createBufferSource();src.buffer=buffer;src.connect(voiceBus);
  S.voice={start:ctx.currentTime,off:0,src,dur:buffer.duration,paused:false};S.caps=CAPS[key]||null;S.hooks=hooks||{};S.ci=-1;
  src.onended=()=>{S.voice=null;S.caps=null;S.hooks=null;res()};
  src.start()})}
// ---------- visuals ----------
const PH=["You're overreacting.","That never happened.","You're too sensitive.","I never said that.","You always do this.","You're imagining it.","Everyone agrees with me.","Are you sure?","You're being dramatic."];
function phrases(on){const w=$('#wh');if(!on){w.style.opacity=0;setTimeout(()=>{w.textContent=''},400);return}
 w.style.opacity=1;w.textContent='';PH.forEach((t,i)=>{const s=document.createElement('span');s.textContent=t;s.style.left=(5+Math.random()*58)+'%';s.style.top=(8+Math.random()*58)+'%';s.style.animationDelay=(i*1.5)+'s';s.style.fontSize=(18+Math.random()*16)+'px';w.append(s)})}
function draw(now){
 const w=cv.width,h=cv.height,t=now/1000;
 if(analyser&&!S.paused){analyser.getByteTimeDomainData(adata);let s=0;for(let i=0;i<adata.length;i++){const v=(adata[i]-128)/128;s+=v*v}S.rms+=(Math.sqrt(s/adata.length)-S.rms)*.25}
 S.shown+=(S.trust-S.shown)*.02;const tr=S.shown;
 const fl=S.reduce?0:(1-tr)*(.07*Math.sin(t*3)+.05*Math.sin(t*6.1)+.04*Math.sin(t*11));
 const inten=Math.max(.05,.28+.55*tr+fl+S.rms*1.3+S.pulse*.10);
 c2d.fillStyle='#080a12';c2d.fillRect(0,0,w,h);
 const cx=w/2,cy=h*.42,rad=Math.min(w,h)*(.5+.55*tr);
 const gr=c2d.createRadialGradient(cx,cy,0,cx,cy,rad);const wr=Math.round(200+55*tr);
 gr.addColorStop(0,`rgba(255,${wr},${Math.round(115+90*tr)},${Math.min(.9,inten*.55)})`);gr.addColorStop(1,'rgba(255,200,115,0)');
 c2d.fillStyle=gr;c2d.fillRect(0,0,w,h);
 if(S.pulse>.02){c2d.strokeStyle=`rgba(255,225,170,${S.pulse*.22})`;c2d.lineWidth=3;c2d.beginPath();c2d.arc(cx,cy,rad*.22*(S.reduce?1:1+(1-S.pulse)*.5),0,7);c2d.stroke()}
 S.pulse*=.93;
 if(ctx&&S.beat&&!S.paused&&ctx.state==='running'){const n=ctx.currentTime;if(!S.nextBeat)S.nextBeat=n+.2;if(n>=S.nextBeat){thump(n);S.nextBeat=n+60/(100-44*tr)}}
 if(S.voice&&S.caps){const ct=voiceTime();let i=-1;for(let k=S.caps.length-1;k>=0;k--){if(ct>=S.caps[k].a-.05&&ct<S.caps[k].b+.5){i=k;break}}
  if(i!==S.ci){S.ci=i;if(i>=0&&S.hooks&&S.hooks[i])S.hooks[i]()}cap(i>=0?S.caps[i].t:'')}
 else if(!S.voice)cap(S.staticCap);
 $('#fill').style.width=(tr*100)+'%';$('#pct').textContent=Math.round(tr*100)+'%';
 requestAnimationFrame(draw)}
requestAnimationFrame(draw);
// ---------- steps ----------
function recordStep(q,btn){return new Promise(res=>{
 const inp=$('#rec-in'),list=$('#rec-list');$('#rec-q').textContent=q;
 const render=()=>{const a=load();list.textContent='';a.slice(-6).reverse().forEach(e=>{const li=document.createElement('li'),d=document.createElement('span');d.className='d';d.textContent=e.d;li.append(d,' · '+e.t);list.append(li)});$('#rec-count').textContent=a.length+(a.length===1?' entry':' entries')};
 const add=()=>{const v=inp.value.trim();if(!v)return;const a=load();a.push({d:new Date().toLocaleDateString(undefined,{month:'short',day:'numeric'}),t:v.slice(0,200)});save(a);inp.value='';pen();S.trust=Math.min(1,S.trust+.03);render()};
 $('#rec-add').onclick=add;inp.onkeydown=e=>{if(e.key==='Enter')add()};
 $('#rec-go').textContent=btn;$('#rec-go').onclick=()=>{show(null);res()};
 render();show('record');inp.focus()})}
function predictStep(){return new Promise(res=>{
 let ref=440,right=0,tot=0;const info=$('#pr-info'),hi=$('#pr-hi'),lo=$('#pr-lo'),pl=$('#pr-play'),sc=$('#pr-score');
 info.textContent='Press play to hear a reference tone. Then make a call.';
 pl.onclick=()=>{ref=[330,392,440,494][Math.floor(Math.random()*4)];tone(ref,.6);info.textContent='Will the next tone be higher or lower?';hi.disabled=lo.disabled=false;pl.disabled=true};
 const call=h=>{hi.disabled=lo.disabled=true;let nx;do{nx=[262,330,392,440,494,587,659][Math.floor(Math.random()*7)]}while(nx===ref);
  setTimeout(()=>{tone(nx,.6);const ok=(nx>ref)===h;tot++;if(ok)right++;info.textContent=ok?'You called it, and you checked it with your own ears.':'Not this time. That is information, not failure. Your ears still reported the truth.';sc.textContent='Called right: '+right+' of '+tot;pl.disabled=false;pl.textContent='Try another';up(.7)},700)};
 hi.onclick=()=>call(true);lo.onclick=()=>call(false);
 $('#pr-go').onclick=()=>{show(null);res()};show('predict')})}
const order=['c1','distort','c2','record','c3','predict','c4','turn','end'];
async function run(){
 const from=Math.max(0,order.indexOf(P.get('step')||'c1'));const on=n=>order.indexOf(n)>=from;
 $('#meter').hidden=false;$('#pause').hidden=false;$('#exit').hidden=false;show(null);
 mood(1,0);
 if(from===0){await note('Headphones on. This is practice, not a test. Pause or Exit anytime.',5200)}
 if(on('c1')){S.beat=true;await playVoice('c1','audio/c1.mp3',{0:()=>{mood(1,0);up(.08)},5:()=>{mood(.25,.5);up(.25)},7:()=>up(.3)})}
 if(on('distort')){up(.28);await note('Listen for what the doubt sounded like.',4200);mood(1,.1);whispers(true);phrases(true);await sleep(14000);
  whispers(false);phrases(false);mood(0,.7);up(.4);await note('That was someone else’s voice. It was never evidence.',5200)}
 if(on('c2')){up(.42);await playVoice('c2','audio/c2.mp3',{});up(.5)}
 if(on('record')){await recordStep('Write one small, true thing from today, just for you. It stays on this device.','Continue')}
 if(on('c3')){await playVoice('c3','audio/c3.mp3',{});up(.62)}
 if(on('predict')){await predictStep()}
 if(on('c4')){up(.78);await playVoice('c4','audio/c4.mp3',{});up(.88)}
 if(on('turn')){await note('Your turn.',1600);await playVoice('prompt','audio/prompt.mp3',{});await recordStep('What’s one thing you know is true today?','Finish')}
 up(1);mood(0,1);show('end');
}
$('#begin').onclick=()=>{show(null);let pl=Promise.resolve();try{initAudio();ctx.resume();pl=preload()}catch(e){console.error(e);S.staticCap=ERRMSG}
 pl.then(()=>run()).catch(e=>{console.error(e);const el=$('#load');if(el)el.hidden=true;S.voice=null;S.caps=null;S.staticCap=ERRMSG})};
$('#pause').onclick=()=>{S.paused=!S.paused;$('#pause').textContent=S.paused?'Resume':'Pause';if(S.paused){ctx.suspend()}else{ctx.resume()}};
$('#exit').onclick=()=>location.reload();
$('#again').onclick=()=>location.reload();
$('#clear').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}$('#clear-msg').textContent='Entries cleared from this browser.'};
if(P.get('auto')==='1'){$('#begin').click()}
})();
