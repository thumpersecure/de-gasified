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
let TOK=0,cancelStep=null;
function sleep(ms){const tk=TOK;return new Promise(res=>{let left=ms,last=performance.now();(function tick(now){if(!S.paused)left-=now-last;last=now;if(left<=0||tk!==TOK)res();else requestAnimationFrame(tick)})(last)})}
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
function tone(f,d){if(!ctx)return;const t=ctx.currentTime,o=ctx.createOscillator(),gn=ctx.createGain();o.frequency.value=f;gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(.18,t+.03);gn.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gn).connect(master);o.start(t);o.stop(t+d+.05)}
function pen(){if(!ctx)return;const dur=.5,len=Math.floor(ctx.sampleRate*dur),b=ctx.createBuffer(1,len,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++){const t=i/ctx.sampleRate;d[i]=(Math.random()*2-1)*Math.abs(Math.sin(2*Math.PI*9*t))*Math.sin(Math.PI*t/dur)}const s=ctx.createBufferSource();s.buffer=b;const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=2500;const g=ctx.createGain();g.gain.value=.3;s.connect(f).connect(g).connect(master);s.start()}
function thump(t){if(!ctx||S.paused)return;[[0,.5],[.2,.3]].forEach(([o,v])=>{const os=ctx.createOscillator(),gn=ctx.createGain();os.frequency.setValueAtTime(70,t+o);os.frequency.exponentialRampToValueAtTime(40,t+o+.12);gn.gain.setValueAtTime(0,t+o);gn.gain.linearRampToValueAtTime(.22*v,t+o+.015);gn.gain.exponentialRampToValueAtTime(.001,t+o+.18);os.connect(gn).connect(master);os.start(t+o);os.stop(t+o+.2)});S.pulse=1}
function whispers(on){
 if(!wnodes){wbus=ctx.createGain();wbus.gain.value=0;wbus.connect(master);
  const len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  wnodes=[];for(let i=0;i<5;i++){const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.value=.9+i*.05;
   const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=450+i*330;bp.Q.value=4;
   const gn=ctx.createGain();gn.gain.value=.05;
   const l1=ctx.createOscillator();l1.frequency.value=2.6+i*.55;const lg=ctx.createGain();lg.gain.value=.045;l1.connect(lg).connect(gn.gain);
   const pn=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();const l2=ctx.createOscillator();l2.frequency.value=.09+i*.035;const pg=ctx.createGain();pg.gain.value=.95;if(pn.pan)l2.connect(pg).connect(pn.pan);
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
  src.onended=()=>{if(S.voice&&S.voice.src===src){S.voice=null;S.caps=null;S.hooks=null}res()};
  src.start()})}
// ---------- visuals ----------
const PH=["You're overreacting.","That never happened.","You're too sensitive.","I never said that.","You always do this.","You're imagining it.","Everyone agrees with me.","Are you sure?","You're being dramatic."];
const later=(fn,ms)=>sleep(ms).then(fn);
function phrases(on){const w=$('#wh');if(!on){w.style.opacity=0;later(()=>{w.textContent=''},400);return}
 w.style.opacity=1;w.textContent='';PH.forEach((t,i)=>{const s=document.createElement('span');s.textContent=t;s.style.left=(5+Math.random()*58)+'%';s.style.top=(8+Math.random()*58)+'%';s.style.animationDelay=(i*1.5)+'s';s.style.fontSize=(18+Math.random()*16)+'px';w.append(s)})}
function draw(now){
 const w=cv.width,h=cv.height,t=now/1000;const dt=Math.min(.1,Math.max(0,t-(S._t||t)));S._t=t;
 if(analyser&&!S.paused){analyser.getByteTimeDomainData(adata);let s=0;for(let i=0;i<adata.length;i++){const v=(adata[i]-128)/128;s+=v*v}const r=Math.sqrt(s/adata.length);S.rms+=(r-S.rms)*(r>S.rms?.35:.08)}
 S.shown+=(S.trust-S.shown)*(1-Math.exp(-dt*1.6));const tr=S.shown;
 const fl=S.reduce?0:(1-tr)*(.07*Math.sin(t*1.5)+.05*Math.sin(t*2.7)+.03*Math.sin(t*4.3));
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
const PROMPTS=[{k:'saw',q:'Something you saw or heard today. Just the plain fact.',ph:'I saw\u2026 / I heard\u2026'},{k:'felt',q:'Something you felt today. Feelings are information too.',ph:'I felt\u2026'},{k:'told',q:'Something you were told that didn\u2019t match what you saw or felt.',ph:'I was told\u2026 but I saw\u2026'}];
function recview(on){const v=$('#recview');if(!v)return;const a=load();if(!on||!a.length){v.hidden=true;return}
 v.textContent='';const h=document.createElement('strong');h.textContent='MY RECORD \u00b7 '+a.length;v.append(h);
 a.slice(-3).forEach(e=>{const p=document.createElement('div');p.className='rv';const d=document.createElement('span');d.className='d';d.textContent=e.d;p.append(d,' \u00b7 '+e.t);v.append(p)});v.hidden=false}
function exportRecord(){const a=load();if(!a.length){toast('Nothing in your record yet.');return}
 const text='My record (De-Gasified)\n\n'+a.map(e=>e.d+(e.k?' ['+e.k+']':'')+' - '+e.t).join('\n')+'\n';
 if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:'My record',text}).catch(()=>{});return}
 try{const u=URL.createObjectURL(new Blob([text],{type:'text/plain'})),l=document.createElement('a');l.href=u;l.download='my-record.txt';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);toast('Saved as my-record.txt')}catch(e){toast('Could not save a file in this browser.')}}
// ---- item 4: intensity + skip
const MKEY='degasified.mode';
const getMode=()=>{const r=document.querySelector('input[name=mode]:checked');return r?r.value:'full'};
(function(){let m='full';try{m=localStorage.getItem(MKEY)||'full'}catch(e){}document.querySelectorAll('input[name=mode]').forEach(r=>{r.checked=r.value===m;r.onchange=()=>{try{localStorage.setItem(MKEY,getMode())}catch(e){}}})})();
const skipB=on=>{const b=$('#skip');if(b)b.hidden=!on};
// ---------- steps ----------
function recordStep(q,btn,meta,idx,n){return new Promise(res=>{
 cancelStep=()=>{show(null);res()};
 const inp=$('#rec-in'),list=$('#rec-list');$('#rec-q').textContent=q;recview(false);
 const st=$('#rec-step');if(meta){st.hidden=false;st.textContent='Prompt '+(idx+1)+' of '+n+'. Add as many as you like, or skip.';inp.placeholder=meta.ph}else{st.hidden=true;inp.placeholder='One true thing\u2026'}
 const render=()=>{const a=load();list.textContent='';a.slice(-6).reverse().forEach(e=>{const li=document.createElement('li'),d=document.createElement('span');d.className='d';d.textContent=e.d;li.append(d,' \u00b7 '+(e.k?e.k+' \u00b7 ':'')+e.t);list.append(li)});$('#rec-count').textContent=a.length+(a.length===1?' entry':' entries')};
 const add=()=>{const v=inp.value.trim();if(!v)return;const a=load();a.push({d:new Date().toLocaleDateString(undefined,{month:'short',day:'numeric'}),t:v.slice(0,200),k:meta?meta.k:''});save(a);inp.value='';pen();S.trust=Math.min(1,S.trust+.03);render()};
 $('#rec-add').onclick=add;inp.onkeydown=e=>{if(e.key==='Enter')add()};
 $('#rec-go').textContent=btn;$('#rec-go').onclick=()=>{show(null);res()};
 render();show('record');inp.focus()})}
function predictStep(){return new Promise(res=>{
 cancelStep=()=>{show(null);res()};
 let ref=440,right=0,tot=0;const info=$('#pr-info'),hi=$('#pr-hi'),lo=$('#pr-lo'),pl=$('#pr-play'),sc=$('#pr-score');
 info.textContent='Press play to hear a reference tone. Then make a call.';
 pl.onclick=()=>{ref=[330,392,440,494][Math.floor(Math.random()*4)];tone(ref,.6);info.textContent='Will the next tone be higher or lower?';hi.disabled=lo.disabled=false;pl.disabled=true};
 let gone=false;const call=h=>{if(gone||hi.disabled||lo.disabled)return;hi.disabled=lo.disabled=true;let nx;do{nx=[262,330,392,440,494,587,659][Math.floor(Math.random()*7)]}while(nx===ref);
  later(()=>{if(gone)return;tone(nx,.6);const ok=(nx>ref)===h;tot++;if(ok)right++;info.textContent=ok?'You called it, and you checked it with your own ears.':'Not this time. That is information, not failure. Your ears still reported the truth.';sc.textContent='Called right: '+right+' of '+tot;pl.disabled=false;pl.textContent='Try another';up(.7)},700)};
 hi.onclick=()=>call(true);lo.onclick=()=>call(false);
 $('#pr-go').onclick=()=>{gone=true;show(null);res()};show('predict')})}
const order=['c1','distort','c2','record','c3','predict','c4','turn','end'];
const STEP_TRUST=[0.05,0.28,0.42,0.5,0.62,0.7,0.78,0.88,1];
function mark(i){const m=$('#meter');m.setAttribute('aria-valuenow',i);m.setAttribute('aria-valuetext','Step '+(i+1)+' of 9')}
async function run(arg){
 const my=++TOK;
 const from=typeof arg==='number'?arg:Math.max(0,order.indexOf(arg||P.get('step')||'c1'));const on=n=>order.indexOf(n)>=from;
 $('#meter').hidden=false;$('#pause').hidden=false;$('#exit').hidden=false;show(null);
 mood(1,0);
 if(from===0&&my===1){mark(0);await note('Headphones on. Brightness all the way up. Pause or Exit anytime.',5200);if(my!==TOK)return}
 if(on('c1')){mark(0);S.beat=true;await playVoice('c1','audio/c1.mp3',{0:()=>{mood(1,0);up(.08)},5:()=>{mood(.25,.5);up(.25)},7:()=>up(.3)});if(my!==TOK)return}
 if(on('distort')){mark(1);up(.28);if(getMode()==='gentle'){mood(0,.7);await note('Gentle mode: skipping the doubt voices. One slow breath in, and out.',5200);if(my!==TOK)return;up(.4)}else{skipB(true);await note('Listen for what the doubt sounded like.',4200);if(my!==TOK)return;mood(1,.1);whispers(true);phrases(true);await sleep(14000);if(my!==TOK)return;
  skipB(false);whispers(false);phrases(false);mood(0,.7);up(.4);await note('That was someone else’s voice. It was never evidence.',5200);if(my!==TOK)return}}
 if(on('c2')){mark(2);up(.42);await playVoice('c2','audio/c2.mp3',{});if(my!==TOK)return;up(.5)}
 if(on('record')){mark(3);for(let k=0;k<PROMPTS.length;k++){await recordStep(PROMPTS[k].q,k<PROMPTS.length-1?'Next':'Continue',PROMPTS[k],k,PROMPTS.length);if(my!==TOK)return}}
 if(on('c3')){mark(4);recview(true);await playVoice('c3','audio/c3.mp3',{});if(my!==TOK)return;recview(false);up(.62)}
 if(on('predict')){mark(5);await predictStep();if(my!==TOK)return}
 if(on('c4')){mark(6);up(.78);recview(true);await playVoice('c4','audio/c4.mp3',{});if(my!==TOK)return;recview(false);up(.88)}
 if(on('turn')){mark(7);await note('Your turn.',1600);if(my!==TOK)return;await playVoice('prompt','audio/prompt.mp3',{});if(my!==TOK)return;await recordStep('What’s one thing you know is true today?','Finish');if(my!==TOK)return}
 mark(8);up(1);mood(0,1);show('end');
}
function seek(i){
 if(typeof ctx==='undefined'||!ctx)return;
 i=Math.max(0,Math.min(8,Math.round(i)));
 TOK++;
 try{if(S.voice&&S.voice.src)S.voice.src.stop()}catch(e){}
 S.voice=null;S.caps=null;S.hooks=null;
 if(cancelStep){const c=cancelStep;cancelStep=null;c()}
 whispers(false);phrases(false);skipB(false);recview(false);S.staticCap='';show(null);
 S.trust=S.shown=STEP_TRUST[i];
 if(S.paused||ctx.state==='suspended'){S.paused=false;$('#pause').textContent='Pause';try{ctx.resume()}catch(e){}}
 mark(i);
 if(i===8){mood(0,1);show('end');return}
 run(i)}
(function(){const m=$('#meter'),bar=m.querySelector('.bar');
 m.setAttribute('role','slider');m.tabIndex=0;m.setAttribute('aria-label','Session position');m.setAttribute('aria-valuemin','0');m.setAttribute('aria-valuemax','8');m.setAttribute('aria-valuenow','0');m.setAttribute('aria-valuetext','Step 1 of 9');
 for(let k=0;k<9;k++){const d=document.createElement('div');d.className='tick';d.style.left=(k/8*100)+'%';bar.append(d)}
 const at=e=>{const r=bar.getBoundingClientRect();return Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*8)};
 let drag=false,last=-1;
 bar.addEventListener('pointerdown',e=>{drag=true;try{bar.setPointerCapture(e.pointerId)}catch(x){}last=at(e);seek(last);e.preventDefault()});
 bar.addEventListener('pointermove',e=>{if(!drag)return;const k=at(e);if(k!==last){last=k;seek(k)}});
 const end=()=>{drag=false};bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);
 m.addEventListener('keydown',e=>{const c=+m.getAttribute('aria-valuenow')||0;let n=null;
  if(e.key==='ArrowLeft'||e.key==='ArrowDown')n=c-1;else if(e.key==='ArrowRight'||e.key==='ArrowUp')n=c+1;else if(e.key==='Home')n=0;else if(e.key==='End')n=8;
  if(n!==null){e.preventDefault();seek(n)}})})();
$('#begin').onclick=()=>{if(ctx)return;try{goFS(true);wake()}catch(e){}show(null);let pl=Promise.resolve();try{initAudio();ctx.resume();pl=preload()}catch(e){console.error(e);S.staticCap=ERRMSG}
 pl.then(()=>run()).catch(e=>{console.error(e);const el=$('#load');if(el)el.hidden=true;S.voice=null;S.caps=null;S.staticCap=ERRMSG})};
$('#pause').onclick=()=>{S.paused=!S.paused;$('#pause').textContent=S.paused?'Resume':'Pause';$('#pause').setAttribute('aria-pressed',S.paused?'true':'false');if(ctx){if(S.paused){ctx.suspend()}else{ctx.resume()}}};
$('#exit').onclick=()=>location.reload();
$('#again').onclick=()=>location.reload();
$('#skip').onclick=()=>seek(2);$('#export').onclick=exportRecord;$('#export2').onclick=exportRecord;
$('#clear').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}$('#clear-msg').textContent='Entries cleared from this browser.'};
const fsB=$('#fs'),root=document.documentElement;
const reqFS=root.requestFullscreen||root.webkitRequestFullscreen,exitFS=document.exitFullscreen||document.webkitExitFullscreen;
const canFS=!!reqFS&&!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const inFS=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const IOSMSG='This browser can’t make a web page fullscreen. On iPhone: tap Share, choose “Add to Home Screen”, then open De-Gasified from that icon. It will fill the whole screen.';
let toastT;function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');Object.assign(t.style,{position:'fixed',left:'50%',top:'72px',transform:'translateX(-50%)',width:'min(92vw,520px)',background:'#1a1306',color:'#ffeccb',border:'1px solid #ffd682',borderRadius:'10px',padding:'12px 16px',fontSize:'15px',lineHeight:'1.45',zIndex:'9',textAlign:'center'});document.body.append(t)}t.textContent=msg;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true},9000)}
function goFS(quiet){if(inFS()||standalone)return;if(!canFS){if(!quiet)toast(IOSMSG);return}
 try{const p=reqFS.call(root,{navigationUI:'hide'});if(p&&p.catch)p.catch(e=>{if(!quiet)toast('The browser blocked fullscreen ('+((e&&e.name)||'error')+'). Try again, or use your browser menu.')})}catch(e){if(!quiet)toast('Fullscreen is not available in this browser.')}}
const tog=()=>{if(inFS()){exitFS.call(document)}else goFS(false)};
if(standalone)fsB.hidden=true;
fsB.onclick=tog;
const updFS=()=>{fsB.textContent=inFS()?'Exit fullscreen':'Fullscreen'};document.addEventListener('fullscreenchange',updFS);document.addEventListener('webkitfullscreenchange',updFS);
document.addEventListener('keydown',e=>{if((e.key==='f'||e.key==='F')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||'')&&!e.target.isContentEditable)tog()});
let wl=null;function wake(){try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{wl=l}).catch(()=>{})}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&ctx)wake()});
if(P.get('auto')==='1'){$('#begin').click()}
})();
