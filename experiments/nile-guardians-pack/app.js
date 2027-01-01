// Plain script, not a module: browsers refuse local modules and local WebGL textures when a page is opened from disk.
// three.js still comes from the CDN, the rest of the piece is read from window.NILE.
(async()=>{'use strict';
let T,Pass,FullScreenQuad,EffectComposer,RenderPass,UnrealBloomPass,OutputPass;
try{let pp;const P='three/addons/postprocessing/';[T,...pp]=await Promise.all([import('three'),...['Pass','EffectComposer','RenderPass','UnrealBloomPass','OutputPass'].map(n=>import(P+n+'.js'))]);({Pass,FullScreenQuad,EffectComposer,RenderPass,UnrealBloomPass,OutputPass}=Object.assign({},...pp))}
catch(e){console.error(e);document.getElementById('msg').textContent='This demo needs a connection to load three.js.';return}
const {type:TYPE,dunes,SIGNS,PHRASES,NAMES,desert}=window.NILE;
document.getElementById('stage').style.setProperty('--desert',`url(${desert})`);
// one file per guardian, loaded when it is needed
const getGuardian=(n,again)=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=n+'.js'+(again?'?'+again:'');s.onload=()=>{const g=window.NILE[n];delete window.NILE[n];s.remove();g?ok(g):no(Error(n+'.js is damaged'))};s.onerror=()=>{s.remove();no(Error('could not load '+n+'.js'))};document.head.append(s)});

const $=i=>document.getElementById(i), scr=$('scr');
/* ---------- two languages: every word on screen comes from here ---------- */
let lang='ar';{let l=null;try{l=localStorage.getItem('nile-lang')}catch{}if(l!=='ar'&&l!=='en')l=(navigator.languages??[navigator.language]).some(x=>/^ar/i.test(x))?'ar':'en';if(location.hash==='#still')l='ar';if(location.hash==='#still-en')l='en';lang=l}
const WORDS={ar:{title:'حراس النيل',sub:f=>(f?'حارسة واحدة':'حارس واحد')+' بتقييم ٨٠ أو أعلى',hint:'اسحب طرف الباك لفتحه',edition:n=>'إصدار '+n,wait:n=>'جارٍ تجهيز '+n+'…',go:f=>f?'تطوير الحارسة':'تطوير الحارس',hold:'اضغط باستمرار للتطوير',add:f=>(f?'ضمّها':'ضمّه')+' لفريقك',back:'افتح باك آخر',lvl:n=>'مستوى '+n,st:['سرعة','دقة','قوة'],card:['سرعة','دقة','قوة','دفاع','حكمة','تحمل']},
 en:{title:'Nile Guardians',sub:()=>'One guardian, rated 80+',hint:'Drag the edge to open',edition:n=>n+' edition',wait:n=>'Preparing '+n,go:()=>'Evolve',hold:'Hold to evolve',add:()=>'Add to squad',back:'Open another',lvl:n=>'Level '+n,st:['Speed','Aim','Power'],card:['SPD','AIM','PWR','DEF','WIS','STA']}};
const say=k=>WORDS[lang][k],of=(v,k)=>lang==='en'?v.en[k]:v[k];
const ar=n=>lang==='en'?String(n):String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, sst=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const out=t=>1-(1-t)**3, inn=t=>t*t*t, io=t=>t<.5?4*t*t*t:1-((-2*t+2)**3)/2, back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2, lin=t=>t;
// smoothest step: no kick in speed or acceleration at either end. sm(from,to,time)
const sm=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*t*(t*(t*6-15)+10)},smo=t=>sm(0,1,t),sway=t=>.5-.5*Math.cos(Math.PI*t);
// leaves from rest, overshoots once, settles
const springy=x=>x<=0?0:1-Math.exp(-4.2*x)*(Math.cos(7*x)+.6*Math.sin(7*x));

/* ---------- lettering: outlined words, so no font file is needed. New wording has to be outlined first, until then it falls back to Readex ---------- */
const NUM=/^[+٠-٩0-9]+$/,paths={};
function ink(g,str,x,y,max=1e9){const m=g.font.match(/(\d+(?:\.\d+)?)px/),z0=+m[1]*1.12,w=(/900|bold 9/.test(g.font)||NUM.test(str))&&TYPE['K'+str]?'K':TYPE['B'+str]?'B':'K',t=TYPE[w+str];if(!t)return g.fillText(str,x,y);const z=lang==='en'?Math.min(z0*.86,max*1000/t[0]):z0;
 g.save();g.translate(x-(g.textAlign==='center'?t[0]*z/2000:0),y+(g.textBaseline==='middle'?z*.34:0));g.scale(z/1000,z/1000);g.fill(paths[w+str]??=new Path2D(t[1]));g.restore()}
const FIT=[['#ttl b',80],['#ttl span',74],['#tease',80],['#nm b',56],['.s small',14.2],['.s b',17],['#hint',80]];
function letter(n){const str=n.data.trim();if(!str)return;let e=n.parentElement;const big=e.closest('#ttl b,#tease,#nm b,.s b,.s em,.btn'),k=(big||e.closest('#lang')?'K':'B')+str,t=TYPE[k]??TYPE['K'+str];
 if(!t){if(e.classList.contains('tx')){e.className='';e.removeAttribute('style')}return}
 if(!e.classList.contains('tx')){const q=document.createElement('x-t');n.replaceWith(q);e=q}else n.remove();
 const cta=t.length>2&&e.closest('.btn,#back');   // buttons: the box is the ink itself, balanced on its optical middle
 e.className=cta?'tx cta':'tx';e.setAttribute('role','img');e.setAttribute('aria-label',str);e.style.setProperty('--w',(cta?t[3]-t[2]:t[0])/1000);
 {const m=lang==='en'&&!cta&&FIT.find(([q])=>e.closest(q));e.style.fontSize=m?`min(1em,${(m[1]/((m[0]==='.s small'?TYPE.BPower:t)[0]/1000*1.12)).toFixed(2)}cqw)`:''}   // English runs wide: never past its space
 e.style.setProperty('--m',`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${cta?`${t[2]} ${t[4]-620} ${t[3]-t[2]} 1240`:`0 -1000 ${t[0]} 1450`}' preserveAspectRatio='none'><path d='${t[1]}'/></svg>`)}")`)}
function letterAll(root){const w=document.createTreeWalker(root,4),L=[];while(w.nextNode())L.push(w.currentNode);L.forEach(letter)}
new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)n.nodeType===3?n.isConnected&&letter(n):n.nodeType===1&&!n.classList.contains('tx')&&letterAll(n)}).observe(scr,{childList:true,subtree:true});letterAll(scr);

/* ---------- tunables: change these first ---------- */
/* one entry per pack. col = glow and foil, pal = armour, st = card stats (first three go on the tiles) */
const SET=[
 {pack:'باك الصقر',name:'صقر إدفو',col:'#00b3a0',tease:['رامي','معبد إدفو'],en:{pack:'Horus Pack',name:'Horus',tease:['Archer','Edfu']},r:84,st:[88,86,81,77,84,79],pal:[0x0b3b5c,0x0c9486,0x0a1c26],eye:0x5ffff0,sculpt:'horus'},
 {pack:'باك أنوبيس',name:'أنوبيس',col:'#6d2bff',tease:['حارس العتبة','جبانة سقارة'],en:{pack:'Anubis Pack',name:'Anubis',tease:['Gatekeeper','Saqqara']},r:86,st:[90,87,82,85,92,80],pal:[0x34285a,0x6a3bd6,0x120d1f],eye:0xc9a2ff,sculpt:'anubis'},
 {pack:'باك سخمت',name:'سخمت',col:'#e3260f',tease:['مقاتلة','معبد منف'],en:{pack:'Sekhmet Pack',name:'Sekhmet',tease:['Warrior','Memphis']},r:88,st:[85,83,93,80,78,90],pal:[0x9a5226,0xa3200f,0x2b0d09,0xc99a6a],eye:0xffb347,f:1,sculpt:'sekhmet'},
 {pack:'باك سوبك',name:'سوبك',col:'#4c9e00',tease:['مدافع','معبد كوم أمبو'],en:{pack:'Sobek Pack',name:'Sobek',tease:['Defender','Kom Ombo']},r:85,st:[76,81,91,94,79,88],pal:[0x2f5a1c,0x4c8f1f,0x14220c],eye:0xe2ff5c,sculpt:'sobek'}];
let cur=0;const G=()=>SET[cur];
const BASE=new T.Color(SET[0].col), GOLD=new T.Color('#f09a00');
const HOLD=2.6;                      // seconds to press for the upgrade
const OPEN_T=3.05;                   // seconds from the last bit of tear to the first tease
const TEASE_GAP=1.0;                 // seconds between teases

/* ---------- renderer ---------- */
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,2)); R.toneMapping=T.NeutralToneMapping;
scr.prepend(R.domElement);
const S=new T.Scene(), cam=new T.PerspectiveCamera(26,.47,.1,60);
const target=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});
const comp=new EffectComposer(R,target); comp.addPass(new RenderPass(S,cam));
const bloom=new UnrealBloomPass(new T.Vector2(256,512),.34,.55,.9); comp.addPass(bloom); comp.addPass(new OutputPass());

/* ---------- the button wave ----------
   Wave geometry, timing and colour band ported from distortion-waves (MIT, (c) 2026 Jakub Antalik, github npm "distortion-waves").
   The library bends a still picture of HTML. Here it is the last step of the renderer, so it bends the live scene:
   the old screen is held as a picture, and the new one is already moving behind it. */
const wU={tDiffuse:{value:null},old:{value:null},z:{value:new T.Vector2(390,844)},o:{value:new T.Vector2()},btn:{value:new T.Vector2()},spine:{value:0},rad:{value:0},sq:{value:1},time:{value:0},swell:{value:0},en:{value:0},gr:{value:0},glow:{value:0},rim:{value:0},clr:{value:0},go:{value:0},same:{value:1},amp:{value:34},fade:{value:-1},pal:{value:[0,1,2,3,4,5].map(()=>new T.Vector3())},hot:{value:new T.Vector3()},deep:{value:new T.Vector3()}};
class WavePass extends Pass{constructor(){super();this.enabled=false;this.grab=false;this.snap=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false});wU.old.value=this.snap.texture;
  const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';this.cp=new FullScreenQuad(new T.ShaderMaterial({uniforms:{m:{value:null}},vertexShader:vs,fragmentShader:'varying vec2 v;uniform sampler2D m;void main(){gl_FragColor=texture2D(m,v);}',depthTest:false,depthWrite:false}));
  this.q=new FullScreenQuad(new T.ShaderMaterial({uniforms:wU,vertexShader:vs,depthTest:false,depthWrite:false,fragmentShader:`varying vec2 v;uniform sampler2D tDiffuse,old;uniform vec2 z,o;uniform vec2 btn;uniform float spine,rad,sq,time,swell,en,gr,glow,rim,clr,go,same,amp,fade;uniform vec3 pal[6],hot,deep;
   float dith(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))))-.5;}
   vec3 at(vec2 p,float cover){vec2 u=clamp(p,vec2(.5),z-.5)/z;u.y=1.-u.y;vec3 a=vec3(0.);if(cover<1.)a=texture2D(tDiffuse,u).rgb;if(cover>0.)a=mix(a,texture2D(old,u).rgb,cover);return a;}
   vec3 palAt(float u){float x=fract(u)*6.;int i=int(min(x,5.));float m=fract(x);m=m*m*(3.-2.*m);vec3 a=pal[0],b=pal[1];if(i==1){a=pal[1];b=pal[2];}if(i==2){a=pal[2];b=pal[3];}if(i==3){a=pal[3];b=pal[4];}if(i==4){a=pal[4];b=pal[5];}if(i==5){a=pal[5];b=pal[0];}return mix(a,b,m);}
   vec3 rgbOf(vec3 c){float l=c.x+.3963377774*c.y+.2158037573*c.z,m=c.x-.1055613458*c.y-.0638541728*c.z,s=c.x-.0894841775*c.y-1.2914855480*c.z;l=l*l*l;m=m*m*m;s=s*s*s;
    vec3 k=clamp(vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.7076147010*s),0.,1.);return mix(12.92*k,1.055*pow(k,vec3(1./2.4))-.055,step(vec3(.0031308),k));}
   void main(){vec2 p=vec2(v.x,1.-v.y)*z;
    if(fade>=0.){gl_FragColor=vec4(at(p,1.-fade),1.);return;}                                    // reduced motion: a plain dissolve
    vec2 raw=p-o;float mx=raw.x*sq;vec2 w=vec2(max(abs(mx)-spine,0.),raw.y);float l=max(length(w),1e-3);vec2 gd=vec2(w.x*sign(raw.x)*sq,w.y)/l;float g=max(length(gd),1e-3);
    float s0=mx*.0058,bend=.62*sin(s0+time*1.1)+.38*sin(s0*2.1-time*1.5+1.7);float d=(l-rad)/g+swell*bend;vec2 n=gd/g;
    float u=d/(150.*(d>0.?.85:1.5)),lift=exp(-u*u),r=max(length(raw),1.);vec2 sw=n*en*amp*lift;
    vec2 bt=vec2(sign(raw.x)*max(abs(raw.x)-btn.x,0.),raw.y);float bd=length(bt);vec2 inw=bt/max(bd,1.)*smoothstep(btn.y,btn.y+110.,bd);   // pulled to the whole button, not to a point, so the button keeps its shape
    vec2 s=p-sw+inw*gr*exp(-r/900.),split=(sw-inw*gr*exp(-r/240.))*.34;
    float bu=d/(d>0.?90.:240.),blur=en*amp*.24*exp(-bu*bu),cover=same>.5?0.:go>.5?smoothstep(-1.4,1.4,d):1.;
    vec3 col;if(dot(split,split)<.06&&blur<.3)col=at(s,cover);
    else{vec3 a=vec3(0.),ws=vec3(0.);float j=dith(gl_FragCoord.xy+floor(time*60.)*5.588)*6.283;for(int i=0;i<18;i++){float f=(float(i)+.5)/18.,al=f*2.-1.;vec3 k=vec3(clamp(.35-al*1.2,0.,1.),clamp(1.05-abs(al)*1.2,0.,1.),clamp(.35+al*1.2,0.,1.));float an=float(i)*2.39996+j,rr=blur*sqrt(fract(f*5.+.13));a+=at(s+split*al+vec2(cos(an),sin(an))*rr,cover)*k;ws+=k;}col=a/ws;}
    // the band of colour riding the crest
    float along=raw.x*.0068,lobes=.5+.5*sin(along*1.3+time*1.4)*cos(along*.6-time*.7+1.2),band=0.;
    if(glow>0.&&d<130.){if(d>=0.){float k=1.-d/130.;band=k*k*k*(k*(k*6.-15.)+10.);}else band=pow(1.-clamp(-d/(300.*mix(.6,1.3,lobes)),0.,1.),2.3);band*=glow;}
    // light that stays on the edges of the screen for a moment
    vec2 c=p-z*.5,q=abs(c)-(z*.5-54.);float inset=max(54.-(length(max(q,0.))+min(max(q.x,q.y),0.)),0.),an=atan(c.y/z.y,c.x/z.x);
    float th=.35+.9*pow(.5+.5*sin(an*3.+time*1.7),2.)+.5*pow(.5+.5*sin(an*5.-time*2.3+1.),3.),hk=inset/(14.*th);
    float ra=exp(-hk*hk)*(1.-smoothstep(-90.,65.,d))*smoothstep(-300.,300.,d+(rad-clr)/g)*rim;
    float a=1.-(1.-band)*(1.-ra);if(a>.0005){
     vec3 lab=palAt(.62+along*.2+time*.13+d*.0015+.05*sin(raw.y*.009+time));lab=mix(lab,hot,.55*exp(-pow((d-30.)/50.,2.)));lab=mix(lab,deep,.6*exp(-pow((d+84.)/72.,2.)));lab.yz*=1.15;
     lab=mix(lab,vec3(.985,hot.yz*.22),.72*exp(-pow((d+8.)/22.,2.)));lab=mix(lab,palAt(an/6.2832+time*.25+inset*.0012),ra/(ra+band+1e-4));
     col=mix(col,rgbOf(lab),clamp(a,0.,1.));}
    gl_FragColor=vec4(col+dith(gl_FragCoord.xy)/255.,1.);}`}))}
 setSize(w,h){this.snap.setSize(w,h);if(wv.t>=0&&!wU.same.value)wv.t=-1}
 render(R,W,I){if(this.grab){this.grab=false;this.cp.material.uniforms.m.value=I.texture;R.setRenderTarget(this.snap);this.cp.render(R)}
  wU.tDiffuse.value=I.texture;R.setRenderTarget(this.renderToScreen?null:W);this.q.render(R)}}
const wv={t:-1,ant:.26,trav:1.55,A:20,b:300,amp:34,str:.9,rim:.82,N:900,O:800};const waveP=new WavePass();comp.addPass(waveP);
const lab=c=>{const r=c.r,g=c.g,b=c.b,l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]};
// guardian colour shot through with gold, or pure molten gold for an evolution
function wavePal(col,gold){const C=x=>new T.Color(x),k=gold?C('#ff9d1f'):C(col),m=(a,b,t)=>a.clone().lerp(b,t),W=C('#fff1cf'),K=C('#1a0800'),G=C('#ffb02e');
 const L=gold?[k,C('#ffd36b'),C('#d9630a'),C('#ffe7a8'),C('#ffb52e'),C('#b8480a')]:[k,m(k,W,.35),m(k,K,.45),G,m(k,G,.45),m(k,C('#ff5a1e'),.22)];L.forEach((c,i)=>wU.pal.value[i].set(...lab(c)));wU.hot.value.set(...lab(gold?C('#ffe29a'):m(k,C('#ffd890'),.55)));wU.deep.value.set(...lab(gold?C('#a63a04'):m(k,K,.35)))}
const ss3=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const bez=x=>{if(x<=0)return 0;if(x>=1)return 1;let a=0,b=1;for(let i=0;i<20;i++){const m=(a+b)/2,q=1-m;3*q*q*m*.22+3*q*m*m*.36+m*m*m<x?a=m:b=m}const m=(a+b)/2,q=1-m;return 3*q*q*m+3*q*m*m+m*m*m};
function waveFrom(el){const s=scr.getBoundingClientRect(),e=el.getBoundingClientRect(),k=390/s.width;const W=390,H=s.height*k;let x=(e.left-s.left+e.width/2)*k,y=(e.top-s.top+e.height/2)*k;wU.z.value.set(W,H);x=clamp(x,-20,W+20);y=clamp(y,-20,H+20);wU.o.value.set(x,y);wv.A=Math.min(e.width,e.height)*k/2;wv.b=e.width*k;wU.btn.value.set(Math.max(0,wv.b/2-wv.A),wv.A);
 wv.O=0;for(const X of[0,W])for(const Y of[0,H])wv.O=Math.max(wv.O,Math.hypot((X-x)*1.4,Y-y));wv.N=wv.O+82*1.4}
/* call it BEFORE changing the screen: it keeps a picture of what is there now. same = only a ripple, nothing is replaced */
function wave(el,{same=false,gold=false,col,amp=34,str=.92,trav=1.55,ant=.26}={}){if(!el.getBoundingClientRect().width)return;waveFrom(el);waveP.enabled=true;
 if(!same){const t=$('ttl');t.style.transitionDelay='.62s';clearTimeout(wv.tm);wv.tm=setTimeout(()=>t.style.transitionDelay='',1500)}   // the next title waits for the crest
 if(!same){waveP.grab=true;comp.render()}wavePal(col??G().col,gold);Object.assign(wv,{t:0,amp,str,trav,ant:same?.04:ant,same});wU.same.value=same?1:0;wU.fade.value=calm<1?0:-1;if(same&&calm<1)wv.t=-1;
 if(!same&&calm===1){const s=scr.getBoundingClientRect(),k=390/s.width;for(const e of document.querySelectorAll('#nm b,#nm span,.s small,.s b,#hold span,#ttl b,#ttl span,#hint')){const b=e.getBoundingClientRect(),y=(b.top-s.top+b.height/2)*k,D=Math.abs(y-wU.o.value.y);let t=0;while(t<.6&&wv.A+(wv.N+100-wv.A)*bez(t/trav)<D)t+=.02;   // the lettering lifts as the crest goes under it
  e.animate([{translate:'0 0',scale:'1'},{translate:'0 -9px',scale:'1.05 1.12',offset:.32},{translate:'0 2px',scale:'1 .98',offset:.68},{translate:'0 0',scale:'1'}],{duration:620,delay:(ant+t)*1000,easing:'ease-out'})}}}
function waveStep(dt){const f=wU;if(wv.t<0){                                                         // holding the button: the screen is drawn toward it
  const e=state==='ready'?holdP*holdP:0;if(e>.001&&calm===1){if(!waveP.enabled){waveFrom($('hold'));wavePal(0,true);waveP.enabled=true}f.same.value=1;f.fade.value=-1;f.en.value=0;f.rim.value=0;f.go.value=0;f.swell.value=0;f.sq.value=1;f.time.value=0;f.gr.value=26*e;f.glow.value=.20*e;f.spine.value=Math.max(0,wv.b/2-wv.A);f.rad.value=wv.A+56*(1-e)-8}
  else waveP.enabled=false;return}
 wv.t+=dt;const r=wv.t,c=r-wv.ant,T_=wv.ant+Math.max(wv.trav*.75,wv.same?0:1.75);if(r>=(f.fade.value>=0?.4:T_)){wv.t=-1;waveP.enabled=false;return}
 if(f.fade.value>=0){f.fade.value=clamp(r/.4);return}
 const u=ss3(0,Math.max(wv.ant,1e-3),r+1e-3),H=clamp(c/wv.trav),e=bez(H),p=1-ss3(.2,.55,H),B=ss3(0,.45,e),k=wv.amp/34,g0=wv.same?0:.16;
 f.time.value=r*1.15;f.spine.value=Math.max(0,wv.b/2-wv.A)*(1-B);f.rad.value=c<0?wv.A+56*(1-u)*(wv.same?0:1):wv.A+(wv.N+100-wv.A)*e;f.sq.value=1+.4*ss3(0,.5,e);f.en.value=ss3(0,.05,H)*p;f.amp.value=wv.amp;f.swell.value=22*k*ss3(0,.3,e);
 f.gr.value=(wv.pull??24)*k*(wv.ant<.01?1:u)*(1-ss3(0,.22,c));f.glow.value=wv.str*(c<0?g0*u:(g0+(1-g0)*ss3(0,.022,H))*p);f.go.value=c>0?1:0;
 const P0=wv.A-300,D=wv.O+322*1.4;f.clr.value=P0+(D-P0)*ss3(0,1,(c+.2)/1.8);f.rim.value=wv.same?0:wv.rim*ss3(0,.1,H)*(1-ss3(.8,1,r/T_))}

let VW=3.4,VH=7.2;
function size(){const w=scr.clientWidth,h=scr.clientHeight;if(!w||!h)return;R.setSize(w,h,false);comp.setPixelRatio(R.getPixelRatio());comp.setSize(w,h);
 cam.aspect=w/h;VH=Math.max(7.2,3.3/cam.aspect);VW=VH*cam.aspect;cam.position.z=VH/2/Math.tan(cam.fov*Math.PI/360);cam.updateProjectionMatrix();U.asp.value=w/h}

/* studio of strip lights: this is what makes foil look like foil */
{const e=new T.Scene();e.background=new T.Color(0x010202);
 const L=(x,y,z,w,h,i,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 L(-5,1,4,.8,8,5);L(5,0,3,1.3,9,4);L(0,6,2.5,7,1.3,4);L(2,1.5,7,.35,4,2.6);L(-2.8,-1,7,.8,2,.9);L(0,-6,2,6,1.2,1);L(-6,0,-4,3,8,3);L(6,2,-4,3,8,3);
 S.environment=new T.PMREMGenerator(R).fromScene(e,.012).texture}
const key=new T.DirectionalLight(0xffffff,1.6);key.position.set(-2,3,5);S.add(key);
const rimL=new T.DirectionalLight(0xffffff,4.5),rimR=rimL.clone();rimL.position.set(-4,1.5,-2.5);rimR.position.set(4,1,-2.5);S.add(rimL,rimR);

/* shared uniforms */
const U={t:{value:0},col:{value:BASE.clone()},asp:{value:.47},tear:{value:0},open:{value:0},glow:{value:0},level:{value:-.2},slosh:{value:0},lit:{value:0},scan:{value:-9},charge:{value:0},inv:{value:new T.Matrix4()},cut:{value:-9},edge:{value:0},ring:{value:-1},bg:{value:0},beam:{value:0},trail:{value:0},flash:{value:0},fade:{value:1},gold:{value:0},rng:{value:1},mouthY:{value:-9},lf:{value:0},wg:{value:new T.Vector2(.7,0)},mst:{value:.75},j1:{value:new T.Vector4()},j2:{value:new T.Vector4()},push:{value:0},wall:{value:0},dr:{value:1},dust:{value:0},flow:{value:0}};
const NOISE=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}
// smoke: noise pushed around by more noise, drifting upward
float smk(vec2 p,float t){vec2 w=vec2(fb(p*.9+vec2(t*.12,-t*.3)),fb(p*.9+vec2(5.2-t*.1,1.3-t*.22)));return fb(p*1.15+w*2.3-vec2(0.,t*.38));}
// x density, y how much light this bit catches, z bright filament
vec3 smoke(vec2 p,float t){float a=smk(p,t),b=smk(p+vec2(.13,.2),t);return vec3(a,clamp(.42+(a-b)*4.2,0.,1.4),pow(clamp(1.-abs(2.*a-1.),0.,1.),18.));}
// tiny metal flakes drifting up, each one turning in and out of the light
float flake(vec2 p,float t){vec2 g=p+vec2(sin(t*.4+floor(p.y)*2.)*.25,-t*.55),i=floor(g),f=fract(g)-.5;float r=h2(i);vec2 o=vec2(h2(i+3.1),h2(i+7.7))-.5;f-=o*.7;float a=r*6.28+t*(.6+r);f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;return step(.80,r)*smoothstep(.05,.02,length(f*vec2(1.,2.6)))*pow(abs(sin(t*(1.2+r*2.)+r*40.)),5.);}`;

/* ---------- canvas art ---------- */
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function falconEye(g,x,y,s){ // the pack emblem: a sun disc carried by two stepped wings
 g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.arc(0,0,34,0,7);g.fill();
 for(const d of[-1,1])for(let i=0;i<5;i++){g.beginPath();const a=i*11;g.moveTo(d*46,-22+a);g.quadraticCurveTo(d*(110-i*4),-44+a*1.1,d*(176-i*25),-30+a*1.25);g.lineTo(d*(168-i*25),-21+a*1.25);g.quadraticCurveTo(d*(108-i*4),-34+a*1.1,d*46,-14+a);g.fill()}
 g.restore()}
function emblem(g,i,x,y,s){if(!i)return falconEye(g,x,y,s);
 g.save();g.translate(x,y);g.scale(s,s);g.beginPath();const P=(...a)=>{a.forEach((p,k)=>k?g.lineTo(...p):g.moveTo(...p));g.closePath()},M=a=>[...a,...a.slice().reverse().map(p=>[-p[0],p[1]])];
 if(i===1){P(...M([[0,-34],[24,-44],[62,-142],[86,-18],[64,26],[24,92],[0,106]]));for(const d of[-1,1]){P([d*16,14],[d*52,-8],[d*42,14],[d*22,24]);P([d*42,-52],[d*60,-104],[d*70,-34])}}
 if(i===2){for(let k=0;k<18;k++){const a=k/18*Math.PI*2,q=(r,o)=>[Math.cos(a+o)*r,Math.sin(a+o)*r],L=k%2?104:138;P(q(62,-.13),q(L*.8,-.09),q(L,.05),q(L*.78,.1),q(62,.13))}g.moveTo(48,0);g.arc(0,0,48,0,7);g.closePath();P([-34,-8],[-10,4],[-24,10]);P([34,-8],[10,4],[24,10]);P([-9,18],[9,18],[0,28])}
 if(i===3){g.moveTo(-124,0);g.quadraticCurveTo(0,-104,124,0);g.quadraticCurveTo(0,104,-124,0);g.closePath();g.moveTo(0,-46);g.quadraticCurveTo(26,0,0,46);g.quadraticCurveTo(-26,0,0,-46);g.closePath();for(const d of[-1,1])for(let k=-2;k<=2;k++){const x=k*44,b=d*(66-Math.abs(k)*15);P([x-19,b],[x,d*(104-Math.abs(k)*17)],[x+19,b])}}
 g.fill('evenodd');g.restore()}
const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};

const PW=2.1,PH=3.2;
const relief=[];   // the creases are the same in both languages, only the printing changes
function packArt(I){const hs={};new T.Color(SET[I].col).getHSL(hs,T.SRGBColorSpace);const H0=Math.round(hs.h*360),L0=[0,8,2,-4][I];
 const w=768,h=1170,a=cv(w,h),g=a.getContext('2d'),m=cv(w,h),k=m.getContext('2d');
 g.fillStyle=`hsl(${H0},78%,${45+L0}%)`;g.fillRect(0,0,w,h);
 const lg=g.createLinearGradient(0,h*.62,0,h);lg.addColorStop(0,`hsl(${H0},85%,${27+L0}%)`);lg.addColorStop(1,`hsl(${H0},82%,${38+L0}%)`);g.fillStyle=lg;g.fillRect(0,h*.66,w,h);
 g.fillStyle=`hsl(${H0},75%,7%)`;g.fillRect(0,0,74,h);
 g.save();g.translate(37,h/2);g.rotate(-Math.PI/2);g.fillStyle='#d8fff9';g.font='700 26px Thm';g.textAlign='center';g.textBaseline='middle';{const d=lang==='en'?330:160;for(let i=-3;i<=3;i++){ink(g,say('title'),i*d,0);if(i<3){g.beginPath();g.arc(i*d+d/2,0,4,0,7);g.fill()}}}g.restore();
 k.fillStyle='#000';k.fillRect(0,0,w,h);k.fillStyle='#fff';
 for(let r=0;r<13;r++)for(let c=0;c<15;c++){const x=100+c*50+(r%2)*25,y=h*.68+r*29;k.globalAlpha=.4;k.lineWidth=4;k.strokeStyle='#fff';k.beginPath();if(I===0)k.arc(x,y,24,0,Math.PI);if(I===1){k.moveTo(x-22,y+12);k.lineTo(x,y-14);k.lineTo(x+22,y+12);k.closePath()}if(I===2){k.moveTo(x-25,y+9);k.lineTo(x,y-9);k.lineTo(x+25,y+9);k.moveTo(x-25,y-1);k.lineTo(x,y-19);k.lineTo(x+25,y-1)}if(I===3){k.moveTo(x-21,y);k.lineTo(x,y-22);k.lineTo(x+21,y);k.lineTo(x,y+22);k.closePath();k.moveTo(x-8,y);k.lineTo(x+8,y)}k.stroke()}
 k.globalAlpha=1;const cx=w/2+34,cy=h*.46;
 k.strokeStyle='#fff';for(let i=0;i<3;i++){k.lineWidth=5;k.globalAlpha=.8-i*.2;k.beginPath();k.arc(cx,cy,124+i*34,0,7);k.stroke()}k.globalAlpha=1;
 g.fillStyle=`hsl(${H0},80%,5%)`;const es=[1.55,1.12,1.12,1.18][I];emblem(g,I,cx,cy,es);emblem(k,I,cx,cy,es);
 g.textAlign='center';g.fillStyle='#e9fffb';g.font='900 96px Thm';if(lang==='en'){g.font='900 112px Thm';ink(g,'Nile',cx,h*.752);g.font='900 112px Thm';ink(g,'Guardians',cx,h*.828,580);g.font='700 30px Thm';ink(g,say('edition')(SET[I].en.name),cx,h*.868)}else{ink(g,say('title'),cx,h*.79);g.font='700 32px Thm';ink(g,say('edition')(SET[I].name),cx,h*.835)}
 // height field -> normal map
 const W=512,H=780,s=cv(W,H),q=s.getContext('2d');q.filter='blur(1px)';q.drawImage(m,0,0,W,H);const md=q.getImageData(0,0,W,H).data;
 const P=new Float32Array(65536).map((_,i)=>{const q=Math.sin(i*12.9898+4.1+I*7.7)*43758.5453;return q-Math.floor(q)}),n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,e=y-j;f=f*f*(3-2*f);e=e*e*(3-2*e);const z=(a,b)=>P[((a&255)<<8)|(b&255)];return mix(mix(z(i,j),z(i+1,j),f),mix(z(i,j+1),z(i+1,j+1),f),e)};
 const rg=(x,y)=>1-Math.abs(2*n(x,y)-1),F=new Float32Array(W*H);
 const known=relief[I],Z=known??(relief[I]=new Float32Array(W*H));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(known){F[y*W+x]=Z[y*W+x]+md[(y*W+x)*4]/255*.75;continue}const u=x/W,v=1-y/H;let z;
  if(v>.935||v<.065)z=.5*Math.sin(v*PH*150);
  else{const dt=.935-v,db=v-.065,pull=Math.exp(-dt/.13)+.8*Math.exp(-db/.1),wob=n(u*4,v*5)*.8;
   z=pull*(rg(u*13+wob,v*1.6)**2*7+rg(u*27+wob,v*2.5+9)**2*3)+rg(u*2.6+v*2.2+wob,v*3.1-u*1.8+4)**5*1.1+rg(u*4-v*3+20,v*3+u*2)**7*.7+n(u*5,v*6)*2.2;
   const ed=Math.min(u,1-u);z+=Math.exp(-ed/.05)*rg(u*3,v*16)**2*3}
  Z[y*W+x]=z;F[y*W+x]=z+md[(y*W+x)*4]/255*.75}
 const nc=cv(W,H),nx=nc.getContext('2d'),im=nx.createImageData(W,H),f=(x,y)=>F[clamp(y,0,H-1)*W+clamp(x,0,W-1)];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=-(f(x+1,y)-f(x-1,y))*1.5,b=(f(x,y+1)-f(x,y-1))*1.5,l=1/Math.hypot(a,b,1),i=(y*W+x)*4;im.data[i]=(a*l+1)*127.5;im.data[i+1]=(b*l+1)*127.5;im.data[i+2]=(l+1)*127.5;im.data[i+3]=255}
 nx.putImageData(im,0,0);return{map:tex(a),nor:tex(nc,false)}}

/* ---------- pack: one foil mesh drawn twice, split along a jagged line ---------- */
const pack=new T.Group();S.add(pack);const TL=.8;
const LINE=`float line(float u){return ${TL.toFixed(2)}+.0045*sin(u*83.)+.003*sin(u*197.+1.)+.0045*sin(u*31.+2.);}`;
let strip;
function foil(art,part,sign){
 const g=new T.PlaneGeometry(PW,PH,72,110),p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++){const u=uv.getX(i),v=uv.getY(i),vv=clamp((v-.065)/.87);const pil=Math.sin(Math.PI*u)**.55*Math.sin(Math.PI*vv)**.6;
  p.setZ(i,sign*(.012+.27*pil));p.setX(i,p.getX(i)*(1-.035*Math.sin(Math.PI*vv)**.7+.006*Math.sin(v*37)*Math.sin(Math.PI*vv)))}
 g.computeVertexNormals();
 const m=new T.MeshPhysicalMaterial({map:art.map,normalMap:art.nor,normalScale:new T.Vector2(sign*.85,.85),metalness:1,roughness:.24,clearcoat:.35,clearcoatRoughness:.15,side:2,envMapIntensity:1.15});
 m.onBeforeCompile=s=>{evo=-1;sandOn=cardSand=0;for(const k in J)J[k].x=J[k].v=0;for(const k of['push','dust','tear','open','glow','col'])s.uniforms['u_'+k]=U[k];
  s.vertexShader='uniform float u_tear,u_open;varying vec2 vP;'+LINE+'\n'+s.vertexShader
  .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   vP=uv;float X=uv.x*${PW.toFixed(2)};float tip=u_tear*${PW.toFixed(2)};float sd=max(0.,tip-X);float K=.46*smoothstep(0.,.6,u_tear)+.12;float th=${part?'sd*K':'0.'};
   objectNormal=vec3(objectNormal.x*cos(th)+objectNormal.y*sin(th),-objectNormal.x*sin(th)+objectNormal.y*cos(th),objectNormal.z);`)
  .replace('#include <begin_vertex>',`vec3 transformed=position;
   ${part?`if(sd>0.){float yl=(line(uv.x)-.5)*${PH.toFixed(2)};float dy=position.y-yl;float tx=tip-${(PW/2).toFixed(2)};
    transformed.x=tx-sin(th)/K+dy*sin(th);transformed.y=yl+(1.-cos(th))/K+dy*cos(th);transformed.z=position.z*(1.-.5*smoothstep(0.,1.,sd))+.22*sd*sd;}`
   :`transformed.z+=${sign.toFixed(1)}*u_open*.3*(1.-pow(2.*uv.x-1.,2.))*smoothstep(.3,.8,uv.y);`}`);
  s.fragmentShader='uniform float u_tear,u_glow;uniform vec3 u_col;varying vec2 vP;'+LINE+'\n'+s.fragmentShader
  .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
   float dl=vP.y-line(vP.x);if(${part?'dl<0.':'dl>0.'})discard;
   float tooth=abs(fract(vP.x*46.)-.5)*.012;if(vP.y>1.-tooth||vP.y<tooth)discard;`)
  .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=mix(vec3(1.),u_col,.2)*smoothstep(.5,.8,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))*.6;
   float cutn=smoothstep(.015,-.01,vP.x-u_tear);
   totalEmissiveRadiance+=mix(u_col,vec3(1.,.8,.5),.35)*exp(-abs(dl)*300.)*cutn*mix(1.3,.35,smoothstep(.3,1.,u_glow));
   ${part?'':`totalEmissiveRadiance+=u_col*(.07*u_glow)*smoothstep(.3,.8,vP.y)*(.35+diffuseColor.rgb);`}
   if(${sign>0?'!':''}gl_FrontFacing){float dp=max(0.,.8-vP.y),fold=.5+.5*sin(vP.x*61.+sin(vP.x*23.)*2.+vP.y*9.);diffuseColor.rgb=mix(vec3(.34,.36,.36),u_col*.8,.50)*(.40+.60*fold);roughnessFactor=.44;float sd_=exp(-dp*17.)*cutn;totalEmissiveRadiance=(mix(u_col,vec3(.75,.80,.78),.22)*(.05+.12*fold)+vec3(.30,.17,.06)*.35)*sd_*(.35+.65*u_glow)+mix(u_col,vec3(1.),.4)*exp(-abs(dl)*420.)*.40*cutn;}`)};
 m.customProgramCacheKey=()=>'foil'+part+sign;const o=new T.Mesh(g,m);o.frustumCulled=false;return o}
/* sand inside the pack: a real surface that heaps up around the card as it pushes through */
const SANDY=-.17;   // how far below the tear the sand sits
const mouth=new T.Mesh(new T.RingGeometry(.001,1,72,26),new T.ShaderMaterial({side:2,uniforms:{t:U.t,c:U.col,push:U.push,gl:U.glow,fw:U.flow},vertexShader:NOISE+`varying vec2 p;varying float rr;uniform float push,fw;
  float H(vec2 q){float d=length(max(abs(q)-vec2(.74,.02),0.));return fb((q+vec2(0.,fw))*3.1+3.)*.10+fb((q+vec2(0.,fw))*9.)*.018+push*.15*smoothstep(.02,.34,-q.y)+push*(.17*exp(-d*7.)-.10*exp(-d*30.));}
  void main(){p=position.xy*vec2(1.,.42);rr=length(position.xy);vec3 v=position;v.z+=H(p)-.05-.05*rr*rr;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
 fragmentShader:NOISE+`varying vec2 p;varying float rr;uniform float t,push,gl,fw;uniform vec3 c;
  float H(vec2 q){float d=length(max(abs(q)-vec2(.74,.02),0.));return fb((q+vec2(0.,fw))*3.1+3.)*.10+fb((q+vec2(0.,fw))*9.)*.018+push*.15*smoothstep(.02,.34,-q.y)+push*(.17*exp(-d*7.)-.10*exp(-d*30.))+.006*sin(q.y*70.+fb(q*4.)*9.)*(1.-.8*push)+.004*ns((q+vec2(0.,fw))*150.);}
  void main(){float e=.006;vec3 n=normalize(vec3(H(p-vec2(e,0.))-H(p+vec2(e,0.)),H(p-vec2(0.,e))-H(p+vec2(0.,e)),e*2.));
   float l=max(0.,dot(n,normalize(vec3(-.55,.35,.72)))),g=h2(floor(p*230.)),g2=h2(floor(p*140.)+9.);
   vec3 s=mix(vec3(.20,.108,.045),vec3(.46,.285,.14),g*.65+.2)*(.05+1.05*l*l);
   s*=smoothstep(1.02,.55,rr)*.9+.1;float d=length(max(abs(p)-vec2(.78,.05),0.));s*=mix(1.,smoothstep(-.02,.10,d)*.75+.25,step(.02,push));   // dark walls, contact shadow
   s+=vec3(1.,.72,.34)*step(.988,g2)*pow(l,3.)*(.5+.5*sin(t*3.+g*40.))*.7;   // a few grains catch the light
   s+=c*exp(-d*9.)*push*.10;gl_FragColor=vec4(s,1.);}`}));mouth.rotation.x=-Math.PI/2;mouth.position.y=(TL-.5)*PH+SANDY;

/* light shafts */
const beams=new T.Mesh(new T.PlaneGeometry(6,4.4),new T.ShaderMaterial({transparent:false,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:U.t,c:U.col,b:U.beam,tear:U.tear},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+`varying vec2 v;uniform float t,b,tear;uniform vec3 c;void main(){float y=clamp(v.y,0.,1.);float x=(v.x-.5)*6.;float hw=1.+y*2.1;float a=x/hw;
  float ray=fb(vec2(a*5.+t*.25,t*.3))*.75+.55*pow(ns(vec2(a*13.-t*.5,2.)),2.);float lim=smoothstep(.04,-.1,(a*.5+.5)-tear);
  float e=smoothstep(1.,.72,abs(a))*lim*pow(1.-y,1.25)*smoothstep(0.,.02,y);gl_FragColor=vec4(mix(c,vec3(1.,.62,.26),.35)*ray*e*b*.34,1.);}`}));
beams.position.set(0,(TL-.5)*PH+2.12,-.62);beams.renderOrder=-1;

/* ---------- card: an arched stela ---------- */
const CW=1.02,CH=1.55;
function stela(k=1,inset=0){const w=CW*k-inset,h=CH*k-inset,b=.2*k,sh=h-.62*k,p=[[-w+b,-h],[w-b,-h],[w,-h+b],[w,sh],[w-.13*k,sh+.1*k]];
 const a=w-.13*k,top=h-sh-.1*k;for(let i=1;i<56;i++){const q=i/56*Math.PI;p.push([a*Math.cos(q),sh+.1*k+top*Math.sin(q)])}p.push([-a,sh+.1*k],[-w,sh],[-w,-h+b]);
 // round every real corner, leave the arch alone
 const o=[],n=p.length;for(let i=0;i<n;i++){const A=p[(i+n-1)%n],B=p[i],C=p[(i+1)%n],u=[A[0]-B[0],A[1]-B[1]],v=[C[0]-B[0],C[1]-B[1]],lu=Math.hypot(...u),lv=Math.hypot(...v);
  if((u[0]*v[0]+u[1]*v[1])/lu/lv<-.96){o.push(B);continue}const ru=Math.min(.085,lu*.48)/lu,rv=Math.min(.085,lv*.48)/lv,P=[B[0]+u[0]*ru,B[1]+u[1]*ru],Q=[B[0]+v[0]*rv,B[1]+v[1]*rv];
  for(let t=0;t<=8;t++){const e=t/8,f=1-e;o.push([f*f*P[0]+2*f*e*B[0]+e*e*Q[0],f*f*P[1]+2*f*e*B[1]+e*e*Q[1]])}}
 return new T.Shape(o.map(q=>new T.Vector2(...q)))}
const card=new T.Group();S.add(card);const D=.1;
const metal=(c,r=.28,m=1,o={})=>new T.MeshPhysicalMaterial({color:c,metalness:m,roughness:r,...o});
const bodyMat=metal(0x0a5f58,.25);
{const g=new T.ExtrudeGeometry(stela(),{depth:D,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:3});g.translate(0,0,-D/2);card.add(new T.Mesh(g,bodyMat))}
const faceU={t:U.t,c:U.col,lv:U.level,sl:U.slosh,ch:U.charge,my:U.mouthY};
const face=new T.Mesh(new T.ShapeGeometry(stela(1,.02)),new T.ShaderMaterial({uniforms:faceU,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+`varying vec2 p;uniform float t,lv,sl,my;uniform vec3 c;void main(){float dust=0.;
  float w=lv*3.1-1.55+.035*sin(p.x*3.+t*1.6)+.025*sin(p.x*7.-t*2.3)+sl*.3*sin(p.x*2.6+t*9.)+sl*.12*sin(p.x*8.-t*13.);
  float d=w-p.y;vec3 k=c*(.035+.09*pow(abs(p.x)/1.02,3.)+.05*smoothstep(.6,1.55,p.y));
  vec3 sm=smoke(p*vec2(1.25,1.4),t*.85);float f=sm.x,wisp=smoothstep(.30,.74,f);
  vec3 liq=c*(.03+.50*wisp*wisp*sm.y)+mix(c,vec3(1.),.45)*sm.z*wisp*.22+mix(c,vec3(1.),.2)*exp(-(p.y+1.55)*6.)*(.2+.7*f);
  k+=c*smoothstep(.42,.85,f)*sm.y*exp(-max(0.,p.y-w)*2.)*.42;
  liq+=mix(c,vec3(1.,.85,.6),.6)*flake(p*4.2,t)*1.3;
  float up=max(0.,p.y-my),on=step(-8.,my);k+=mix(c,vec3(1.,.6,.25),.4)*exp(-up*4.5)*on*.10;
  float cl=fb(p*vec2(2.6,3.4)+vec2(0.,my*1.2))*.75+.16*ns(p*46.)+.10*ns(p*90.);dust=on*smoothstep(.36,.60,cl+.46*exp(-up*2.8)-.50*smoothstep(0.,1.3,up)-.10);   // light from the open pack on the way out
  k=mix(k,liq,smoothstep(0.,.02,d));k+=mix(c,vec3(1.),.6)*exp(-abs(d)*85.)*1.1+c*exp(-abs(d)*9.)*.22;float gr=h2(floor(p*150.));k=mix(k,mix(vec3(.11,.058,.024),vec3(.40,.245,.12),gr),dust*.92);gl_FragColor=vec4(k,1.);}`}));
face.position.z=D/2+.037;card.add(face);
const rimMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:2,uniforms:{t:U.t,c:U.col,ch:U.charge},vertexShader:'varying vec2 v;varying vec2 p;void main(){v=uv;p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v,p;uniform float t;uniform vec3 c;void main(){float e=v.y*v.y;float a=atan(p.x,p.y);float sw=pow(.5+.5*cos(a-t*.9),14.)+.6*pow(.5+.5*cos(a+2.4-t*.9),22.);float low=smoothstep(.4,-1.6,p.y);vec3 k=mix(c,vec3(1.),.25+.6*min(1.,sw))*exp(-e*95.)*(.42+.45*low+1.1*sw)+c*exp(-e*9.)*(.10+.22*low+.35*sw);gl_FragColor=vec4(k,1.);}'});
{const o=stela(1,-.012).getPoints(1).filter((p,i,a)=>p.distanceTo(a[(i+1)%a.length])>1e-4),n=o.length,v=[],uv=[],ix=[],W0=.075;
 for(let i=0;i<=n;i++){const a=o[(i+n-1)%n],b=o[i%n],c=o[(i+1)%n],d=c.clone().sub(a).normalize();for(const e of[-1,1]){v.push(b.x+d.y*e*W0,b.y-d.x*e*W0,0);uv.push(i/n,e)}if(i<n)ix.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 for(const z of[1,-1]){const m=new T.Mesh(g,rimMat);m.position.z=z*(D/2+.042);card.add(m)}}
const wingM=[];
const backMat=metal(0x12b9a8,.2,1,{flatShading:true});
{const o=stela(1,.03).getPoints(),v=[],q=(a,b,c)=>v.push(...a,...b,...c),n=o.length;
 const L=(p,k,z)=>[p.x*k,p.y*k,z];for(let i=0;i<n;i++){const a=o[i],b=o[(i+1)%n];if(a.distanceTo(b)<1e-4)continue;
  q(L(a,1,0),L(b,1,0),L(b,.95,.07));q(L(a,1,0),L(b,.95,.07),L(a,.95,.07));q(L(a,.95,.07),L(b,.95,.07),L(b,.87,.045));q(L(a,.95,.07),L(b,.87,.045),L(a,.87,.045));q(L(a,.87,.045),L(b,.87,.045),[0,0,.13])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
 const b=new T.Group();b.add(new T.Mesh(g,backMat));
 const ring=new T.Mesh(new T.TorusGeometry(.5,.03,12,64),backMat);ring.position.z=.13;b.add(ring);
 const sun=new T.Mesh(new T.SphereGeometry(.17,32,16),backMat);sun.scale.z=.5;sun.position.z=.15;b.add(sun);
 for(const d of[-1,1])for(let i=0;i<4;i++){const s=new T.Shape();s.moveTo(.2,0);s.quadraticCurveTo(.4,.09,.72-i*.11,.05);s.lineTo(.69-i*.11,0);s.quadraticCurveTo(.4,.03,.2,-.045);
  const f=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.04,bevelSize:.008,bevelThickness:.012,bevelSegments:1}),backMat);f.position.set(0,.09-i*.075,.13);f.scale.x=d;if(d<0)f.material=backMat.clone(),f.material.side=2,wingM.push(f.material);b.add(f)}
 b.rotation.y=Math.PI;b.position.z=-D/2-.036;card.add(b)}
let infoTop,infoBot;
function info(I){const v=SET[I];const W=840,H=1270,mk=f=>{const c=cv(W,H),g=c.getContext('2d');g.fillStyle='#fff';g.textAlign='center';g.shadowColor='#ffffff90';g.shadowBlur=16;f(g);
  const m=new T.Mesh(new T.PlaneGeometry(2.04,3.1),new T.MeshBasicMaterial({map:tex(c),color:new T.Color(1.12,1.12,1.12),transparent:true,depthWrite:false,opacity:0}));m.renderOrder=3;card.add(m);return m};if(infoTop)for(const m of[infoTop,infoBot]){card.remove(m);m.material.map.dispose();m.material.dispose();m.geometry.dispose()}
 const ix=MODEL[v.sculpt]?.info??150;infoTop=mk(g=>{g.font=`900 ${lang==='en'?90:118}px Thm`;ink(g,ar(v.r),ix,350);const role=of(v,'tease')[0];g.font=`700 ${role.length>8?30:40}px Thm`;ink(g,role,ix,407,ix>150?138:168);emblem(g,I,695,325,I?.46:.4)});
 infoBot=mk(g=>{g.font='900 122px Thm';ink(g,of(v,'name'),W/2,965,600);g.globalAlpha=.6;g.fillRect(120,995,W-240,3);g.globalAlpha=1;
  say('card').forEach((n,i)=>{const x=lang==='en'?125+i*118:W-125-i*118;g.font=`900 ${lang==='en'?51:72}px Thm`;ink(g,ar(v.st[i]),x,1082);g.font='700 27px Thm';ink(g,n,x,1122)})});
 infoTop.position.z=.16;infoBot.position.z=.42}

/* ---------- the guardian: built from code, so it has real depth ---------- */
const hero=new T.Group();S.add(hero);const heroM=[],pads=[];let dress;
function hm(c,r,m,em){const x=metal(c,r,m,{envMapIntensity:.85,transparent:true,forceSinglePass:true});if(em)x.emissive=new T.Color(em);x.userData={base:x.color.clone(),up:{0x0b3b5c:0x15120e,0x0c9486:0xf3e3bd,0xe0a83a:0xffc046,0x0a1c26:0x120d08}[c]??c};
 x.onBeforeCompile=s=>{Object.assign(s.uniforms,{u_inv:U.inv,u_lit:U.lit,u_scan:U.scan,u_charge:U.charge,u_cut:U.cut,u_col:U.col,u_t:U.t,u_fl:U.flash,u_fade:U.fade,u_rng:U.rng,u_mst:U.mst});
  s.vertexShader='uniform mat4 u_inv;varying vec3 vH;'+'\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvH=(u_inv*modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='uniform float u_lit,u_scan,u_charge,u_cut,u_t,u_fl,u_fade,u_rng,u_mst;uniform vec3 u_col;varying vec3 vH;'+NOISE+'\n'+s.fragmentShader
  .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vH.y<u_cut)discard;')
  .replace('#include <opaque_fragment>',`float below=smoothstep(.05,-.05,vH.y-u_scan)*u_charge;
   outgoingLight*=mix(.05,1.,u_lit)*(1.-.72*u_charge*(1.-below*.5));
   float cau=pow(1.-abs(2.*fb(vH.xy*2.6+vec2(vH.z,-u_t*.9))-1.),7.);
   outgoingLight+=u_col*(below*(.10+.9*cau))+mix(u_col,vec3(1.),.45)*exp(-abs(vH.y-u_scan+.08*sin(vH.x*7.+u_t*5.))*16.)*u_charge*1.3;
   outgoingLight+=mix(u_col,vec3(1.),.4)*u_fl*.35;
   float mist=fb(vH.xy*vec2(1.7,2.1)+vec2(0.,-u_t*.22));float fa=smoothstep(u_cut+.04,u_cut+u_rng,vH.y+(mist-.5)*u_mst);
   outgoingLight=mix(outgoingLight,u_col*(.10+.5*mist),(1.-fa)*.75);diffuseColor.a=fa*fa*(3.-2.*fa);
   #include <opaque_fragment>`)};
 x.customProgramCacheKey=()=>'hero';heroM.push(x);return x}
{const lapis=hm(0x0b3b5c,.38,.65),teal=hm(0x0c9486,.3,.8),gold=hm(0xe0a83a,.24,1),dark=hm(0x0a1c26,.42,.6),linen=hm(0x9db5b1,.75,.05),eye=hm(0x001010,.4,0,0x5ffff0);
 eye.emissiveIntensity=1.25;
 const add=(g,m,p=[0,0,0],r=[0,0,0],s=[1,1,1],to=hero)=>{const o=new T.Mesh(g,m);o.position.set(...p);o.rotation.set(...r);o.scale.set(...s);to.add(o);return o};
 const V=(...a)=>a.map(p=>new T.Vector2(...p)),lathe=(pts,n=64,a=0,b=Math.PI*2)=>new T.LatheGeometry(pts,n,a,b);
 const sweep=(cf,rf,n=24,k=20,sx=1)=>{const v=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,c=cf(t),d=cf(Math.min(1,t+.01)).sub(cf(Math.max(0,t-.01))).normalize(),r=rf(t),side=new T.Vector3(1,0,0),up=new T.Vector3().crossVectors(d,side).normalize();
   for(let j=0;j<=k;j++){const a=j/k*Math.PI*2;v.push(c.x+side.x*Math.cos(a)*r*sx+up.x*Math.sin(a)*r,c.y+up.y*Math.sin(a)*r,c.z+up.z*Math.sin(a)*r)}}
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*(k+1)+j,b=a+k+1;ix.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g};
 // torso, segmented abdomen, belt, kilt
 add(lathe(V([.44,-.9],[.5,-.55],[.66,-.1],[.76,.22],[.72,.4],[.5,.56],[.2,.66])),lapis,[0,0,0],[0,0,0],[1,1,.62]);
 for(let i=0;i<4;i++)add(new T.TorusGeometry(.47-.012*i,.06,12,48,Math.PI),i%2?dark:teal,[0,-.48-i*.125,.0],[Math.PI/2,0,0],[1,.66,1]);
 for(const d of[-1,1]){const s=new T.Shape();s.moveTo(.03,.18);s.quadraticCurveTo(.42,.24,.56,.08);s.quadraticCurveTo(.5,-.3,.06,-.34);s.closePath();
  add(new T.ExtrudeGeometry(s,{depth:.05,bevelSize:.025,bevelThickness:.03,bevelSegments:4,curveSegments:16}),d<0?(()=>{const m=dark.clone();m.side=2;m.onBeforeCompile=dark.onBeforeCompile;m.customProgramCacheKey=()=>'hero2';m.userData=dark.userData;heroM.push(m);return m})():dark,[0,-.02,.4],[0.08,d*.24,0],[d,1,1])}
 add(new T.TorusGeometry(.47,.065,14,64),gold,[0,-.98,0],[Math.PI/2,0,0],[1,.7,1]);add(new T.CylinderGeometry(.13,.13,.08,32),gold,[0,-.98,.36],[Math.PI/2,0,0]);add(new T.SphereGeometry(.075,24,16),eye,[0,-.98,.4]);
 {const g=lathe(V([.45,-1.02],[.54,-1.4],[.66,-2],[.74,-2.5]),160),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.045*Math.sin(a*30)*sst(-1.02,-1.5,p.getY(i));p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();add(g,linen,[0,0,0],[0,0,0],[1,1,.72])}
 for(const[i,m]of[[0,gold],[1,teal],[2,gold]])add(new T.CapsuleGeometry(.13-.03*i,.95,6,20),m,[0,-1.55,.42+.025*i],[-.1,0,0],[1,1,.3]);
 // broad collar in rows
 [[.24,.36,.67,.62],[.36,.48,.62,.55],[.48,.6,.55,.46],[.6,.71,.46,.35],[.71,.77,.35,.28]].forEach(([a,b,y,z],i)=>add(lathe(V([a,y],[a+.02,y+.035],[b-.015,z+.035],[b,z])),[gold,lapis,gold,teal,gold][i],[0,.02,.03],[0,0,0],[1,1,.74]));
 for(let i=0;i<19;i++){const a=(i/18-.5)*2.5;add(new T.SphereGeometry(.034,12,10),i%2?gold:eye,[.79*Math.sin(a),.26,.03+.6*Math.cos(a)],[0,0,0],[1,1.7,1])}
 add(new T.SphereGeometry(.1,32,20),eye,[0,.12,.52],[0,0,0],[1,1,.6]);add(new T.TorusGeometry(.125,.03,12,40),gold,[0,.12,.53]);
 // shoulders, layered feather plates, arms
 for(const d of[-1,1]){const a=new T.Group();a.position.set(d*.88,.28,0);a.rotation.z=d*.1;hero.add(a);
  add(new T.SphereGeometry(.3,36,24),lapis,[0,0,0],[0,0,0],[1,.95,.95],a);
  add(new T.CapsuleGeometry(.165,.55,8,24),dark,[d*.03,-.48,0],[0,0,0],[1,1,1],a);
  const pd=[0,1,2,3].map(()=>{const g=new T.Group();a.add(g);return g});pads.push(pd);
  for(let r=0;r<3;r++)for(let i=0;i<7;i++){const an=(i-3)*.42,R0=.3-.02*r;add(new T.CapsuleGeometry(.075,.17,4,12),[gold,teal,lapis][r],[d*(.05+(R0+.04-r*.02)*Math.cos(an)*.95),.12-r*.17-.03*Math.abs(i-3)*.5,(R0+.02)*Math.sin(an)],[0,-d*an,d*(.42-.16*r)],[.42,1,1],pd[0])}
  for(let r=0;r<3;r++){const q=.36-.035*r,y=.1-r*.17;add(new T.SphereGeometry(q,40,14,0,Math.PI*2,0,Math.PI*.42),[teal,dark,teal][r],[d*.05,y-.12,0],[0,0,d*-.28],[1.05,.95,1.05],pd[1]);add(new T.TorusGeometry(q*.985,.02,10,48),gold,[d*(.05-.02),y-.12+q*.22,0],[Math.PI/2,d*.28,0],[1.05,1.05,1],pd[1])}
  add(new T.ConeGeometry(.07,.36,4),gold,[d*.2,.34,0],[0,0,d*-.5],[1,1,1],pd[1]);
  add(new T.SphereGeometry(.34,40,20,0,Math.PI*2,0,Math.PI*.5),teal,[d*.04,-.04,0],[0,0,d*-.25],[1,1,1],pd[2]);
  for(let i=0;i<8;i++){const q=-.75+i*.32;add(new T.ConeGeometry(.055,i%2?.2:.3,12),i%2?teal:gold,[d*(.04+Math.cos(q)*.4),.0+Math.sin(q)*.4,.04],[0,0,d*(q-Math.PI/2)],[1,1,.6],pd[2])}add(new T.TorusGeometry(.17,.03,12,40),gold,[d*.08,.04,.29],[0,d*.2,0],[1,1,1],pd[2]);add(new T.SphereGeometry(.12,24,18),eye,[d*.08,.04,.28],[0,0,0],[1,1,.6],pd[2]);
  add(new T.SphereGeometry(.35,40,24,0,Math.PI*2,0,Math.PI*.6),lapis,[d*.04,-.06,0],[0,0,d*-.2],[1,1,1],pd[3]);
  for(let r=0;r<4;r++)for(let i=0;i<7;i++){const an=(i-3)*.42,q=1.05-r*.42,R0=.35;add(new T.ConeGeometry(.066,.13,4),r%2?gold:teal,[d*(.04+Math.cos(q)*Math.cos(an)*R0),-.06+Math.sin(q)*R0,Math.cos(q)*Math.sin(an)*R0],[0,-d*an,d*(q-Math.PI/2)],[1,1,1],pd[3])}
  add(new T.SphereGeometry(.2,28,20),gold,[0,.2,0],[0,0,0],[1.15,.55,1.1],a);
  add(new T.CapsuleGeometry(.15,.5,8,24),teal,[d*.05,-1.08,.05],[-.1,0,0],[1,1,1],a);
  for(const y of[-.86,-1.32])add(new T.TorusGeometry(.165,.032,12,36),gold,[d*.05,y,.03+(y<-1?.045:0)],[Math.PI/2-.1,0,0],[1,1,1],a);
  add(new T.SphereGeometry(.165,24,18),dark,[d*.05,-1.52,.1],[0,0,0],[.85,1.15,1],a)}
 // neck, falcon head
 const h=new T.Group();h.position.set(0,1.06,.04);hero.add(h);hero.userData.head=h;
 add(new T.CylinderGeometry(.2,.26,.42,32),dark,[0,-.4,-.02],[0,0,0],[1,1,1],h);
 const hF=new T.Group(),hN=new T.Group(),hD=new T.Group(),hJ=new T.Group(),hL=new T.Group(),hC=new T.Group();h.add(hF,hN,hD,hJ,hL,hC);
 add(new T.SphereGeometry(.4,48,36),lapis,[0,.02,.02],[0,0,0],[.94,1.03,1],hF);
 add(new T.SphereGeometry(.3,36,24),linen,[0,-.16,.15],[0,0,0],[1,.75,.95],hF);
 add(sweep(t=>new T.Vector3(0,.0-.05*t-.27*t*t*t,.32+.36*t-.12*t*t*t),t=>.165*Math.pow(1-t,.62)+.004,28,24,.78),gold,[0,0,0],[0,0,0],[1,1,1],hF);
 for(const d of[-1,1]){const s=new T.Shape();s.moveTo(-.14,-.015);s.quadraticCurveTo(-.02,.115,.15,.05);s.quadraticCurveTo(.03,-.085,-.14,-.015);
  const g=new T.ExtrudeGeometry(s,{depth:.02,bevelSize:.008,bevelThickness:.01,bevelSegments:2,curveSegments:16});
  const m=d<0?(()=>{const m=eye.clone();m.side=2;m.onBeforeCompile=eye.onBeforeCompile;m.customProgramCacheKey=()=>'hero2';m.userData=eye.userData;heroM.push(m);return m})():eye;
  add(g,m,[d*.215,.075,.355],[-.05,d*.52,d*.12],[d,1,1],hF);
  const tube=(pts,r,mt)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0]*d,p[1],p[2]))),24,r,10),mt,[0,0,0],[0,0,0],[1,1,1],hF);
  tube([[.05,.12,.435],[.17,.2,.405],[.33,.205,.27],[.41,.15,.1]],.034,gold);
  tube([[.2,.02,.4],[.23,-.09,.375],[.2,-.2,.35],[.25,-.27,.29]],.026,dark);tube([[.27,.02,.36],[.35,-.05,.25],[.4,-.05,.12]],.02,gold)}
 // striped headdress: stacked bands left open at the front
 const prof=y=>y>.12?Math.sqrt(Math.max(0,1-((y-.12)/.44)**2))*.5+.02:.52+.3*Math.pow(clamp((.12-y)/.55),.8)*(1-.35*sst(-.42,-.62,y)),N=19,gap=.86;
 for(let i=0;i<N;i++){const y1=.55-i*1.15/N,y0=y1-1.15/N+.004,open=y1>.33?0:gap*sst(.36,.2,y1);const pts=V([Math.max(.01,prof(y1)-.05),y1],[prof(y1),y1-.004],[prof((y0+y1)/2)+.018,(y0+y1)/2],[prof(y0),y0+.004],[Math.max(.01,prof(y0)-.05),y0]).reverse();
  add(lathe(pts,56,open,Math.PI*2-open*2),i%2?gold:teal,[0,0,-.05],[0,0,0],[1,1,.8],hN)}
 add(sweep(t=>{const a=(t-.5)*2.7;return new T.Vector3(.475*Math.sin(a),.24+.02*Math.cos(a),-.03+.42*Math.cos(a))},()=>.045,40,12),gold,[0,.03,.02],[0,0,0],[1,1,1],hN).geometry.computeVertexNormals();
 for(const d of[-1,1])for(let i=0;i<9;i++)add(new T.CapsuleGeometry(.03,.2-.007*i,4,10),i%2?gold:teal,[d*(.47-.012*i),-.44-i*.066,.33+.022*i],[0,-d*.35,Math.PI/2],[1.05,1,1],hN);
 // sun disc
 add(new T.TorusGeometry(.2,.032,14,56),gold,[0,.8,-.02],[0,0,0],[1,1,1],hD);add(new T.CircleGeometry(.185,48),eye,[0,.8,-.02],[0,0,0],[1,1,1],hD);add(new T.CylinderGeometry(.03,.06,.12,16),gold,[0,.56,-.02],[0,0,0],[1,1,1],hD);

 // ----- jackal, lioness, crocodile -----
 const almond=(to,d,x,y,z,ry,k,tilt=.12)=>{const s=new T.Shape(),P=(X,Y)=>[X*d*k,Y*k];s.moveTo(...P(-.14,-.015));s.quadraticCurveTo(...P(-.02,.115),...P(.15,.05));s.quadraticCurveTo(...P(.03,-.085),...P(-.14,-.015));
  add(new T.ExtrudeGeometry(s,{depth:.02,bevelSize:.008,bevelThickness:.01,bevelSegments:2,curveSegments:16}),eye,[d*x,y,z],[-.05,d*ry,d*tilt],[1,1,1],to)};
 const line=(to,d,pts,rad,m)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0]*d,p[1],p[2]))),24,rad,10),m,[0,0,0],[0,0,0],[1,1,1],to);
 const v3=(x,y,z)=>new T.Vector3(x,y,z),leaf=(w,H,b=.3)=>{const s=new T.Shape();s.moveTo(-w*b,0);s.quadraticCurveTo(-w*1.25,H*.45,0,H);s.quadraticCurveTo(w*1.25,H*.45,w*b,0);s.closePath();return s},ex=(s,dp,bv)=>new T.ExtrudeGeometry(s,{depth:dp,bevelSize:bv,bevelThickness:bv,bevelSegments:3,curveSegments:18});
 // jackal: tall ears, long muzzle
 add(new T.SphereGeometry(.37,44,32),lapis,[0,.03,.03],[0,0,0],[.95,1,1],hJ);
 add(sweep(t=>v3(0,.0-.24*t,.2+.62*t),t=>mix(.245,.098,Math.pow(t,.75)),26,26,.86),lapis,[0,0,0],[0,0,0],[1,1,1],hJ);
 add(new T.SphereGeometry(.098,28,20),lapis,[0,-.24,.82],[0,0,0],[.86,1,.9],hJ);add(new T.SphereGeometry(.058,24,16),teal,[0,-.19,.885],[0,0,0],[1.15,.75,.8],hJ);
 add(sweep(t=>v3(0,.3-.32*t,.31+.3*t),t=>.034*(1-.55*t),20,12,1.3),gold,[0,0,0],[0,0,0],[1,1,1],hJ);
 for(const d of[-1,1]){add(ex(leaf(.15,.68),.05,.028),lapis,[d*.25,.36,-.08],[.02,d*-.18,d*-.16],[1,1,1],hJ);add(ex(leaf(.085,.5),.02,.012),teal,[d*.262,.42,.005],[.02,d*-.18,d*-.16],[1,1,1],hJ);
  add(new T.TorusGeometry(.075,.018,10,28),gold,[d*.27,.45,.03],[Math.PI/2+.1,0,0],[1.35,1,1],hJ);
  almond(hJ,d,.2,.1,.315,.5,.95,.16);line(hJ,d,[[.05,.13,.42],[.17,.215,.375],[.32,.23,.24],[.41,.19,.08]],.026,gold);line(hJ,d,[[.1,.0,.44],[.12,-.09,.52],[.105,-.19,.66],[.05,-.27,.78]],.014,gold)}
 // lioness: a mane of metal petals, short muzzle
 add(new T.SphereGeometry(.39,44,32),lapis,[0,.0,.06],[0,0,0],[1.02,.98,.92],hL);
 for(const d of[-1,1]){add(new T.SphereGeometry(.135,28,20),linen,[d*.085,-.15,.4],[0,0,0],[1,.82,.85],hL);add(new T.SphereGeometry(.13,28,20),lapis,[d*.31,.35,.05],[0,0,0],[1,1,.5],hL);add(new T.SphereGeometry(.08,24,16),teal,[d*.31,.35,.105],[0,0,0],[1,1,.4],hL);
  add(new T.SphereGeometry(.13,28,20),lapis,[d*.24,-.08,.29],[0,0,0],[1,.9,.7],hL);almond(hL,d,.185,.075,.385,.42,.92,.2);line(hL,d,[[.055,.1,.45],[.16,.195,.42],[.31,.2,.27]],.026,gold);line(hL,d,[[.09,.02,.455],[.115,-.04,.46],[.17,-.12,.455]],.016,dark)}
 add(sweep(t=>v3(0,.2-.26*t,.39+.115*t),t=>mix(.06,.085,t),16,18,1.05),lapis,[0,0,0],[0,0,0],[1,1,1],hL);add(new T.SphereGeometry(.055,24,16),dark,[0,-.055,.515],[0,0,0],[1.35,.8,.7],hL);add(new T.SphereGeometry(.1,24,16),lapis,[0,-.265,.35],[0,0,0],[1.1,.7,.9],hL);
 [[25,.5,.3,.058,-.03,[teal,gold]],[29,.63,.36,.066,-.13,[gold,teal,teal]],[31,.78,.34,.07,-.24,[teal,dark]]].forEach(([n,R0,L,w,z,ms])=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.PI/2,lo=1+.2*Math.max(0,-Math.sin(a));add(new T.CapsuleGeometry(w,L*lo,4,14),ms[i%ms.length],[Math.cos(a)*R0*.93,Math.sin(a)*R0*(lo*.96)-.02,z],[0,0,a-Math.PI/2],[1,1,.6],hL)}});
 // crocodile: broad snout with teeth, brow bumps, twin plumes
 add(new T.SphereGeometry(.38,44,32),lapis,[0,.02,.02],[0,0,0],[1.06,.86,1],hC);
 const cx=t=>v3(0,.04-.34*t-.03*Math.sin(t*6),.2+.6*t),cr=t=>mix(.25,.15,t)+.022*Math.sin(t*9);
 add(sweep(cx,cr,30,28,1.2),lapis,[0,0,0],[0,0,0],[1,.92,1],hC);add(new T.SphereGeometry(.158,32,22),lapis,[0,-.275,.79],[0,0,0],[1.16,.88,.8],hC);
 add(sweep(t=>v3(0,-.12-.3*t,.18+.55*t),t=>mix(.2,.125,t),20,22,1.2),linen,[0,0,0],[0,0,0],[1,1,1],hC);add(new T.SphereGeometry(.128,28,18),linen,[0,-.42,.725],[0,0,0],[1.16,.85,.8],hC);
 for(const d of[-1,1]){for(let i=0;i<7;i++){const t=.18+i*.13,p=cx(t);add(new T.ConeGeometry(.026,.1,10),linen,[d*cr(t)*1.17,p.y*.92-.12,p.z+.05],[Math.PI-.25,0,d*.18],[1,1,1],hC)}for(const x of[.045,.115])add(new T.ConeGeometry(.024,.09,10),linen,[d*x,-.375,.9-x*.35],[Math.PI-.1,0,0],[1,1,1],hC);
  add(new T.SphereGeometry(.04,18,12),dark,[d*.07,-.175,.875],[0,0,0],[1,.8,1],hC);add(new T.SphereGeometry(.135,30,22),lapis,[d*.225,.2,.24],[0,0,0],[1,1,1],hC);
  add(new T.SphereGeometry(.088,30,22),eye,[d*.24,.2,.31],[0,0,0],[1.1,.85,.72],hC);add(new T.CapsuleGeometry(.014,.075,4,10),dark,[d*.245,.2,.378],[0,0,0],[.8,1,.6],hC);line(hC,d,[[.1,.24,.36],[.2,.315,.33],[.33,.29,.25],[.39,.2,.12]],.03,gold);
  for(let i=0;i<5;i++){const t=.05+i*.17,p=cx(t);add(new T.ConeGeometry(.043,.07,4),teal,[d*.085*(1.2-t*.5),p.y+cr(t)*.86,p.z+.03],[.45,.78,0],[1,1,1],hC)}
}
 for(let i=-3;i<=3;i++){const q=i*.36,o=i%2===0;add(ex(leaf(.085,o?.5:.4,.45),.025,.014),o?teal:gold,[Math.sin(q)*.14,.52+Math.cos(q)*.06,-.06-Math.abs(i)*.012],[0,0,-q],[1,1,1],hC);if(o)add(new T.SphereGeometry(.04,18,14),gold,[Math.sin(q)*.58,.5+Math.cos(q)*.5,-.03],[0,0,0],[1,1,.6],hC)}
 add(new T.SphereGeometry(.11,30,20),eye,[0,.63,.06],[0,0,0],[1,1,.45],hC);add(new T.TorusGeometry(.12,.024,12,40),gold,[0,.63,.05],[0,0,0],[1,1,1],hC);
 dress=i=>{const sc=sculpt[i];hero.children.forEach(o=>o.visible=o.userData.sculpt?o===sc:!sc);infoBot.position.z=sc?.6:.42;infoTop.position.z=sc?.6:.16;hF.visible=i===0;hJ.visible=i===1;hL.visible=i===2;hC.visible=i===3;hN.visible=i!==2;hD.visible=i===0||i===2;hD.position.set(0,i===2?.13:0,i===2?.14:0);pads.forEach(p=>p.forEach((g,k)=>g.visible=k===i));
  const v=SET[i];[lapis,teal,dark,linen].forEach((m,k)=>m.userData.base.set(v.pal[k]??0x9db5b1));heroM.forEach(m=>{if(m.userData===eye.userData)m.emissive.set(v.eye)})}
}

/* depth-only twin drawn first, so a half transparent body never shows its own inside */
const veilM={};const veilFor=side=>veilM[side]??=(()=>{const m=new T.MeshBasicMaterial({transparent:true,colorWrite:false,side,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
 m.onBeforeCompile=q=>{q.uniforms.u_inv=U.inv;q.uniforms.u_cut=U.cut;q.vertexShader='uniform mat4 u_inv;varying vec3 vH;\n'+q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvH=(u_inv*modelMatrix*vec4(transformed,1.)).xyz;');q.fragmentShader='uniform float u_cut;varying vec3 vH;\n'+q.fragmentShader.replace('#include <clipping_planes_fragment>','if(vH.y<u_cut)discard;')};return m})();
function veil(root){const L=[];root.updateMatrixWorld(true);root.traverse(o=>{if(o.isMesh)L.push(o)});for(const o of L){o.renderOrder=2;if(new T.Box3().setFromObject(o).min.y<.45){const t=new T.Mesh(o.geometry,veilFor(o.material.side));t.position.copy(o.position);t.quaternion.copy(o.quaternion);t.scale.copy(o.scale);t.renderOrder=1;t.frustumCulled=false;o.parent.add(t)}}}
veil(hero);

/* ---------- joints: a light rig that runs in the shader. aw = weight of arm, forearm, head, jaw on each point ---------- */
const PIV={arm:[.160,.685,-.02],elbow:[.250,.560,-.02],head:[0,.765,-.03],jaw:[0,.800,.02],spine:[0,.480,-.01]};
const v3s=(a,sd)=>`vec3(${sd?'sd*':''}${a[0].toFixed(3)},${a[1].toFixed(3)},${a[2].toFixed(3)})`;
// what differs from one sculpt to the next. L and R: how much each arm (viewer's left, right) follows out, forward, elbow. An arm that holds something moves as a piece
const MODEL={sekhmet:{piv:PIV,disc:[-.008,1.024,.12],halo:['1.,.20,.03','1.,.50,.10',.56]},
 sobek:{piv:{arm:[.165,.690,-.01],elbow:[.245,.590,.0],head:[0,.770,-.03],jaw:[0,.845,.0],spine:[0,.480,-.01]},disc:[-.002,.993,.11],halo:['.05,1.,.22','.35,1.,.20',.40],L:[.22,.30,.06],jaw:.30,lift:1,x:.17,xc:-.09,k:.89,info:182},
 anubis:{piv:{arm:[.170,.715,-.02],elbow:[.265,.610,-.03],head:[0,.785,-.03],jaw:[0,.8,0],spine:[0,.500,-.02]},disc:[0,.96,.08],halo:['0.,0.,0.','0.,0.,0.',.1],L:[.30,.70,.24],R:[.55,.70,.40],jaw:.0001,lift:.45,x:.06,xc:-.02,k:.88},
 // Horus is a bust with wings. wing: the two hinges. cut, rng, mist: where and how he dissolves, on the card and off it, because he ends at the belt
 horus:{piv:{arm:[.2,.7,0],elbow:[.25,.6,0],head:[0,.785,.0],jaw:[0,.8,0],spine:[0,.500,.0]},disc:[-.415,.787,.20],still:1,halo:['.10,.80,1.','1.,.70,.22',.46],L:[0,0,0],R:[0,0,0],jaw:.0001,
  wing:[[-.09,.70,-.115],[.14,.70,-.085]],x:0,xc:0,k:.97,kc:.93,y:-.38,yc:.15,cut:[-.93,-1.31],rng:[.52,.68],mist:.22}};
const rigOf=n=>RIG(MODEL[n].piv,MODEL[n]);
const RIG=(PIV,{L,R:RR,jaw=1,lift=0,wing})=>`attribute vec4 aw;uniform vec2 u_wg;varying float vW;uniform vec4 u_j1,u_j2;uniform float u_lf;varying vec3 vR;
 mat3 Rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}mat3 Ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 Rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
 void turn(inout vec3 p,inout vec3 n,vec3 o,mat3 m){p=o+m*(p-o);n=m*n;}
 void bend(inout vec3 p,inout vec3 n){vec3 q=p;float sd=q.x<0.?-1.:1.;vec4 j2=u_j2;${L?`if(sd<0.){j2.xyz*=vec3(${L});p.y+=u_lf*aw.x*${lift.toFixed(2)};}`:''}${RR?`if(sd>0.)j2.xyz*=vec3(${RR});`:''}float jw=u_j1.w*${jaw.toFixed(4)};   // j1: spine, nod, look, jaw. j2: arm out, arm forward, elbow, chest
  p.xz*=1.+j2.w*exp(-pow((q.y-.625)/.085,2.))*(1.-aw.x);
  turn(p,n,${v3s(PIV.jaw)},Rx(jw*aw.w));
  turn(p,n,${v3s(PIV.elbow,1)},Ry(-sd*(.40*j2.z-1.15*max(0.,j2.x))*aw.y)*Rx(-j2.z*aw.y));
  turn(p,n,${v3s(PIV.arm,1)},Rz(sd*j2.x*aw.x)*Rx(-j2.y*aw.x));
  turn(p,n,${v3s(PIV.head)},Ry(u_j1.z*aw.z)*Rx(u_j1.y*aw.z));
  vW=aw.w;${wing?`{vec3 o=sd<0.?${v3s(wing[0])}:${v3s(wing[1])};float far=smoothstep(.05,.45,abs(q.x-o.x));turn(p,n,o,Ry(sd*u_wg.x*aw.w)*Rz(sd*u_wg.y*aw.w*(.75+.5*far)));}`:''}
  turn(p,n,${v3s(PIV.spine)},Rx(u_j1.x*max(aw.x,smoothstep(.44,.70,q.y))));}
`;
const J={};for(const k of['sp','hp','hy','jw','out','fw','el','ch','up','lf','wf','wz'])J[k]={x:0,v:0};
let evo=-1;   // seconds since she evolved, -1 when it is not happening
function joints(dt,o){const c=state==='ready'?holdP:0,t=W,S=Math.sin,q=c*c,tr=k=>(S(t*47+k*9)+S(t*71+k*5))*.5*q;let k=46,z=.62;
 // idle: slow breath, the head follows a beat later
 const T0={sp:.012*S(t*1.7),hp:.018*S(t*1.7-.9),hy:.085*S(t*.62)+.03*S(t*1.31),jw:.015+.015*S(t*1.7),out:.020*S(t*1.7-.4),fw:.025*S(t*.9),el:.10+.035*S(t*1.7-.7),ch:.012+.014*S(t*1.7),up:.006*S(t*1.7),lf:.004*S(t*1.7-.5),wf:(state==='done'||state==='end'?.30:.72)+.05*S(t*.85),wz:.045*S(t*1.7-.6)};
 if(c>0){T0.sp+=.15*c+.012*tr(1);T0.hp+=.22*c+.02*tr(2);T0.hy*=1-c;T0.out+=-.07*c+.012*tr(3);T0.fw+=.20*c;T0.el+=1.00*c+.035*tr(4);T0.ch-=.03*c;T0.up-=.07*c;T0.lf=.085*sst(0,.7,c)+.006*tr(6);T0.wf+=.34*sst(0,.8,c)+.02*tr(7);T0.wz-=.20*sst(0,.8,c);k=70;z=.85}
 if(evo>=0){evo+=dt;if(evo<1.05){const e=evo;Object.assign(T0,{sp:-.17+.01*S(t*60),hp:-.27+.018*S(t*53),hy:.10*S(e*9)*Math.exp(-e*2),jw:.32+.03*S(t*41),out:.50,fw:.05,el:1.62,ch:.075,up:.10,lf:-.012,wf:-.16,wz:.16+.34*S(e*12.5+.4)*Math.exp(-e*1.1)});k=e<.25?260:150;z=.58}else{k=mix(30,46,sst(1.05,1.8,evo));z=.46;if(evo>3)evo=-1}}
 const n=Math.max(1,Math.ceil(dt*120)),h=dt/n;for(let i=0;i<n;i++)for(const m in J){const a=J[m];a.v+=(k*(T0[m]-a.x)-2*z*Math.sqrt(k)*a.v)*h;a.x+=a.v*h}
 const f=(.35+.65*o)*(calm<1&&evo<0&&!c?.3:1);U.j1.value.set(J.sp.x*f,J.hp.x*f,J.hy.x*f,J.jw.x);U.j2.value.set(J.out.x*f,J.fw.x*f,J.el.x*f,J.ch.x);U.lf.value=J.lf.x;U.wg.value.set(mix(1.05,J.wf.x,o),mix(-.12,0,o)+J.wz.x*f)}
const bendHead=(v,PIV)=>{const A=(o,rx,ry)=>{v.y-=o[1];v.z-=o[2];v.applyAxisAngle(XX,rx);if(ry)v.applyAxisAngle(YY,ry);v.y+=o[1];v.z+=o[2]};A(PIV.head,U.j1.value.y,U.j1.value.z);A(PIV.spine,U.j1.value.x,0);return v},XX=new T.Vector3(1,0,0),YY=new T.Vector3(0,1,0);

/* ---------- how each sculpt is painted: before (its own colours) and after she or he evolves (gold) ---------- */
const SKIN={sekhmet:{mat:`#include <metalnessmap_fragment>
    vec3 gp=vR;                 // back to model space
    vec3 td=diffuseColor.rgb;float lm=dot(td,vec3(.3,.6,.1));
    float dl=length(gp.xy-vec2(-.008,1.024));float disc=max(smoothstep(.084,.078,dl)*smoothstep(.45,.25,td.g/(td.r+.001)),smoothstep(.064,.057,dl)*smoothstep(.985,1.005,gp.y))*step(0.,gp.z);
    vec2 ev=vec2(abs(gp.x+.001)-.0425,gp.y-.870);ev=vec2(ev.x+ev.y*.35,ev.y-ev.x*.28);float eyeM=smoothstep(1.25,.7,length(ev/vec2(.0165,.0085)))*smoothstep(.22,.42,td.r)*step(.0,gp.z);
    float redM=smoothstep(.40,.18,td.g/(td.r+.001))*smoothstep(.02,.07,td.r)*(1.-disc);float gem=smoothstep(1.05,1.4,td.g/(td.r+.02))*smoothstep(.02,.08,td.g);
    vec2 dq=(gp.xy-vec2(-.008,1.024))/.08;float dr=dot(dq,dq);float plas=fb(dq*2.2+vec2(u_t*.15,-u_t*.35))*.6+fb(dq*5.-vec2(0.,u_t*.5))*.4;
    float skin=(1.-smoothstep(.25,.6,metalnessFactor))*(1.-redM)*(1.-gem)*smoothstep(.02,.10,td.r);   // hide and cloth become satin bronze, so the face still reads
    vec3 au=mix(vec3(1.,.60,.19)*(.06+1.25*pow(lm,.75)),td*vec3(.62,.40,.20),skin);vec3 up=mix(au,vec3(.014,.010,.009),redM);up=mix(up,td,max(gem,max(disc,eyeM)));
    diffuseColor.rgb=mix(td,up,u_gold);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.008,.0),disc);metalnessFactor=mix(metalnessFactor,mix(mix(.96,.55,skin),.25,max(redM,max(gem,disc))),u_gold);roughnessFactor=mix(roughnessFactor,mix(mix(clamp(roughnessFactor*.85,.27,.5),.46,skin),.16,redM),u_gold);roughnessFactor=mix(roughnessFactor,.62,disc);metalnessFactor*=1.-disc;`,glow:`totalEmissiveRadiance+=vec3(1.,.48,.07)*eyeM*(3.6+3.4*u_gold)*(.88+.12*sin(u_t*2.4))+mix(vec3(.9,.10,.01),vec3(1.,.34,.04),u_gold)*0.;
    totalEmissiveRadiance+=disc*(.92+.10*sin(u_t*1.7)+.5*u_charge)*mix(vec3(.78,.035,.0),vec3(1.15,.33,.02),clamp((1.-dr*.85)*(.25+1.15*plas),0.,1.))*(1.+.25*pow(clamp(dr,0.,1.),3.));`},
 anubis:{mat:`#include <metalnessmap_fragment>
    vec3 gp=vR;vec3 td=diffuseColor.rgb;float lm=dot(td,vec3(.3,.6,.1)),rg=td.r/(td.g+.002),bg=td.b/(td.g+.002);
    vec2 ev=vec2(abs(gp.x+.001)-.0435,gp.y-.870);ev=vec2(ev.x-ev.y*.2,ev.y-ev.x*.30);float eyeM=smoothstep(1.15,.55,length(ev/vec2(.0265,.0150)))*smoothstep(.22,.60,td.b)*smoothstep(.95,1.12,bg)*step(.02,gp.z);
    float blade=smoothstep(.14,.17,gp.z)*smoothstep(.36,.50,bg)*smoothstep(.12,.26,lm)*(1.-eyeM);                                   // the bare metal of the khopesh
    float gold=smoothstep(1.22,1.42,rg)*smoothstep(.95,.70,bg)*(1.-blade),lac=smoothstep(1.22,1.5,rg)*smoothstep(.95,1.25,bg)*(1.-eyeM)*(1.-blade),skin=clamp(1.-gold-lac-blade-eyeM,0.,1.);
    diffuseColor.rgb=mix(td,td*vec3(1.05,.52,1.75)+vec3(.006,.0,.016),lac);diffuseColor.rgb=mix(diffuseColor.rgb,td*vec3(.80,.78,1.0),skin);diffuseColor.rgb=mix(diffuseColor.rgb,td*vec3(1.25,1.08,.80),gold);td=diffuseColor.rgb;
    metalnessFactor=max(gold,max(blade,.50*lac));roughnessFactor=mix(mix(mix(.46,.34,gold),.30,lac),.20,blade);
    vec3 au=vec3(1.,.60,.19)*(.06+1.25*pow(lm,.75));vec3 up=mix(au,au*1.7+vec3(.05,.028,.006),lac);up=mix(up,vec3(.012,.010,.014)+lm*.10,skin);up=mix(up,vec3(1.,.86,.60)*(.35+1.1*lm),blade);up=mix(up,td,eyeM);      // black jackal, everything he wears turns to gold
    diffuseColor.rgb=mix(td,up,u_gold);metalnessFactor=mix(metalnessFactor,mix(mix(.96,.35,skin),1.,blade),u_gold);roughnessFactor=mix(roughnessFactor,mix(mix(.33,.20,skin),.24,blade),u_gold);`,
  glow:`totalEmissiveRadiance+=vec3(.50,.16,1.)*eyeM*(2.4+2.2*u_gold)*(.88+.12*sin(u_t*2.4));
    totalEmissiveRadiance+=mix(vec3(.30,.07,1.),vec3(.62,.22,1.),u_gold)*blade*(.05+1.5*u_charge)*(.35+.9*fb(vec2(gp.x*14.-u_t*1.6,gp.y*14.)));`},
 horus:{mat:`#include <metalnessmap_fragment>
    vec3 gp=vR;vec3 td=diffuseColor.rgb;float lm=dot(td,vec3(.3,.6,.1)),rg=td.r/(td.g+.002),bg=td.b/(td.g+.002);
    vec2 ev=vec2(abs(gp.x)-.0338,gp.y-.870);ev=vec2(ev.x+ev.y*.25,ev.y-ev.x*.32);float eyeM=smoothstep(1.1,.65,length(ev/vec2(.0205,.0125)))*smoothstep(.05,.18,td.b)*smoothstep(.9,1.05,bg)*step(.04,gp.z);
    float blue=smoothstep(1.75,2.6,bg)*smoothstep(.75,.5,rg)*(1.-eyeM),turq=smoothstep(.72,.42,rg)*smoothstep(.72,.92,bg)*(1.-blue)*(1.-eyeM),ruby=smoothstep(7.,14.,rg)*smoothstep(.06,.15,td.r);
    float white=smoothstep(.40,.56,bg)*smoothstep(.72,.88,rg)*smoothstep(1.95,1.60,rg)*smoothstep(.02,.08,lm),skin=smoothstep(2.05,2.5,rg)*smoothstep(.20,.32,bg)*(1.-ruby),gold=clamp(1.-blue-turq-ruby-white-skin-eyeM,0.,1.);
    diffuseColor.rgb=mix(td,td*vec3(.8,1.10,.92),turq);diffuseColor.rgb=mix(diffuseColor.rgb,td*vec3(1.15,1.02,.85),gold);td=diffuseColor.rgb;
    metalnessFactor=gold+turq*mix(.55,.30,vW)+blue*.35;roughnessFactor=mix(mix(.52,.34,gold),mix(.24,.42,vW),turq+blue);roughnessFactor=mix(roughnessFactor,.12,ruby);
    vec3 au=vec3(1.,.60,.19)*(.06+1.25*pow(lm,.75));vec3 ink=vec3(.006,.014,.017);vec3 up=au;
    up=mix(up,mix(ink,vec3(1.,.62,.20)*(.10+1.55*pow(lm,.8)),vW),turq);up=mix(up,mix(ink,vec3(.050,.022,.008),vW),blue);up=mix(up,mix(vec3(1.,.86,.66)*(.02+1.25*lm),vec3(1.,.80,.50)*(.12+lm),vW),white);up=mix(up,lm*vec3(1.15,.66,.27),skin);up=mix(up,td,max(ruby,eyeM));   // the armour goes black, the wings go gold
    diffuseColor.rgb=mix(td,up,u_gold);metalnessFactor=mix(metalnessFactor,mix(mix(.96,.40,max(skin,white*(1.-vW))),.30,max(ruby,max(eyeM,(turq+blue)*(1.-vW)))),u_gold);roughnessFactor=mix(roughnessFactor,mix(mix(.33,.46,skin),.17,(turq+blue)*(1.-vW)),u_gold);`,
  glow:`float orb=smoothstep(.062,.030,length(gp.xy-vec2(-.415,.787)))*step(.13,gp.z);totalEmissiveRadiance+=vec3(.12,.85,1.)*eyeM*(1.9+2.2*u_gold)*(.88+.12*sin(u_t*2.4));
    totalEmissiveRadiance+=mix(vec3(.06,.75,1.),vec3(1.,.62,.16),u_gold)*orb*(.35+.10*sin(u_t*1.7)+2.2*u_charge+.5*u_gold)*(.4+.9*fb(gp.xy*30.+vec2(u_t*.3,-u_t*.5)));
    totalEmissiveRadiance+=mix(u_col,vec3(1.),.35)*vW*u_charge*.35*pow(1.-abs(2.*fb(gp.xy*9.+vec2(0.,-u_t*1.3))-1.),6.);`},
 sobek:{mat:`#include <metalnessmap_fragment>
    vec3 gp=vR;vec3 td=diffuseColor.rgb;float lm=dot(td,vec3(.3,.6,.1));
    float disc=smoothstep(.049,.045,length(gp.xy-vec2(-.0017,.993)))*max(smoothstep(2.6,4.2,td.g/(td.r+.004)),smoothstep(.12,.26,td.b))*step(0.,gp.z);
    vec2 ev=vec2(abs(gp.x+.0007)-.0467,gp.y-.8722);float eyeM=smoothstep(1.1,.7,length(ev/vec2(.0125,.0110)))*max(smoothstep(.55,.30,td.b/(td.g+.001))*smoothstep(.03,.12,td.g),.75*smoothstep(1.,.5,length(ev/vec2(.0105,.0085))))*step(.04,gp.z);
    float lac=smoothstep(1.55,2.3,td.g/(td.r+.004))*smoothstep(1.5,1.1,td.b/(td.g+.001))*(1.-disc);                                // green lacquer
    float gem=clamp(smoothstep(1.15,1.6,td.b/(max(td.r,td.g)+.002))+smoothstep(3.6,5.,td.r/(td.g+.002))*smoothstep(.05,.12,td.r),0.,1.)*(1.-disc);   // lapis and carnelian
    float met=smoothstep(.30,.50,metalnessFactor),skin=(1.-met)*(1.-lac)*(1.-gem)*(1.-disc);
    diffuseColor.rgb=mix(td,td*vec3(.75,1.25,.80)+vec3(0.,.012,.003),lac);diffuseColor.rgb=mix(diffuseColor.rgb,td*1.18,skin);td=diffuseColor.rgb;
    metalnessFactor=met*mix(1.,.55,lac);roughnessFactor=mix(mix(.36,.58,skin),.24,lac);
    vec3 au=mix(vec3(1.,.60,.19)*(.06+1.25*pow(lm,.75)),lm*vec3(1.15,.66,.27),skin);vec3 up=mix(au,vec3(.007,.016,.010),lac);up=mix(up,td,max(gem,max(disc,eyeM)));
    diffuseColor.rgb=mix(td,up,u_gold);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.0,.10,.02),disc);metalnessFactor=mix(metalnessFactor,mix(mix(.96,.55,skin),.25,max(lac,max(gem,disc))),u_gold);roughnessFactor=mix(roughnessFactor,mix(mix(.34,.46,skin),.16,lac),u_gold);roughnessFactor=mix(roughnessFactor,.30,disc);metalnessFactor*=1.-disc;`,
  glow:`float pz=fb(gp.xy*26.+vec2(u_t*.12,-u_t*.30));totalEmissiveRadiance+=vec3(.62,1.,.05)*eyeM*(3.2+3.2*u_gold)*(.88+.12*sin(u_t*2.4));
    totalEmissiveRadiance+=disc*vec3(.02,.62,.10)*(.35+.9*pz)*(1.+.12*sin(u_t*1.7)+.9*u_charge);`}};

/* ---------- sculpted models: replace the code-built guardian once loaded ---------- */
const sculpt=[],GK=4.3,GTOP=1.114,GY=2.12;
const halo=([a,b,z])=>{const m=new T.Mesh(new T.PlaneGeometry(z,z),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:U.t,l:U.lit,g:U.gold,ch:U.charge},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+`varying vec2 v;uniform float t,l,g,ch;void main(){float r=length(v);float ray=.7+.6*ns(v/max(r,.001)*2.4+t*.3);float k=(exp(-r*5.2)*1.25+exp(-abs(r-.33)*13.)*.22*ray)*smoothstep(1.,.55,r);gl_FragColor=vec4(mix(vec3(${a}),vec3(${b}),g)*k*l*(.44+.07*sin(t*1.7)+.4*ch),1.);}`}));m.renderOrder=3;return m};
const lost=[],ready=i=>!SET[i].sculpt||!!sculpt[i]||!!lost[i];
const going=[];async function loadSculpt(i,again=0){const n=SET[i].sculpt;if(!n||sculpt[i]||going[i])return;going[i]=1;try{
  const D0=await getGuardian(n,again),g=D0.mesh,rg=D0.rig,tx=(f,srgb)=>new T.TextureLoader().loadAsync(D0[f]).then(t=>{t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;return t});
  const[color,normal,metal]=await Promise.all([tx('color',1),tx('normal'),tx('metal')]);
  const c=g.verts,geo=new T.BufferGeometry(),D=new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(g.data),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());let at=0;
  const u16=k=>{const m=c*k,o=new Uint16Array(m);for(let a=0;a<k;a++)for(let i=0,v=0;i<c;i++){const q=at+a*c+i,z=D[q]|D[q+m]<<8;v=v+((z>>1)^-(z&1))&65535;o[i*k+a]=v}at+=m*2;return o};
  {const u=u16(3),f=new Float32Array(c*3);for(let i=0;i<c;i++)for(let k=0;k<3;k++)f[i*3+k]=g.lo[k]+u[i*3+k]/65535*(g.hi[k]-g.lo[k]);geo.setAttribute('position',new T.BufferAttribute(f,3))}
  geo.setAttribute('uv',new T.BufferAttribute(u16(2),2,true));
  {const o=new Int8Array(c*4);for(let a=0;a<3;a++)for(let i=0,v=0;i<c;i++){v=v+D[at+a*c+i]&255;o[i*4+a]=v}at+=c*3;geo.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(o,4),3,0,true))}
  {const m=g.index,o=new Uint32Array(m);for(let i=0,n=0;i<m;i++){const v=n-(D[at+i]|D[at+m+i]<<8|D[at+2*m+i]<<16);o[i]=v;if(v>=n)n=v+1}geo.setIndex(new T.BufferAttribute(o,1))}
  geo.setAttribute('aw',new T.BufferAttribute(Uint8Array.from(atob(rg),c=>c.charCodeAt(0)),4,true));
  const a={map:color,normalMap:normal,metalnessMap:metal,roughnessMap:metal},x=hm(0xffffff,1,1),base=x.onBeforeCompile;Object.assign(x,a,{envMapIntensity:1.5});x.normalScale.set(1.1,1.1);for(const t of[a.map,a.normalMap,a.roughnessMap])t.anisotropy=8;
  x.onBeforeCompile=s=>{base(s);s.uniforms.u_gold=U.gold;s.uniforms.u_j1=U.j1;s.uniforms.u_j2=U.j2;s.uniforms.u_lf=U.lf;s.uniforms.u_wg=U.wg;s.vertexShader=rigOf(n)+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;vec3 bent=position;bend(bent,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=bent;vR=position;');s.fragmentShader='uniform float u_gold;varying vec3 vR;varying float vW;\n'+s.fragmentShader
   .replace('#include <metalnessmap_fragment>',SKIN[n].mat)
   .replace('#include <emissivemap_fragment>',SKIN[n].glow)};
  x.customProgramCacheKey=()=>'sculpt'+n;
  const m=new T.Mesh(geo,x),q=new T.Group();m.frustumCulled=false;q.add(m);q.scale.setScalar(GK);q.position.y=GY-GTOP*GK;q.userData.sculpt=1;q.visible=false;m.renderOrder=2;const vm=veilFor(0).clone();vm.onBeforeCompile=e=>{veilFor(0).onBeforeCompile(e);e.uniforms.u_j1=U.j1;e.uniforms.u_j2=U.j2;e.uniforms.u_lf=U.lf;e.uniforms.u_wg=U.wg;e.vertexShader=rigOf(n)+e.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position,nn=vec3(0.);bend(transformed,nn);vR=position;')};vm.customProgramCacheKey=()=>'veilrig'+n;const tw_=new T.Mesh(geo,vm),hl=halo(MODEL[n].halo);q.userData.halo=hl;tw_.position.copy(m.position);tw_.scale.copy(m.scale);tw_.renderOrder=1;tw_.frustumCulled=false;q.add(tw_,hl);hero.add(q);sculpt[i]=q;setCol(U.gold.value);
  if(cur===i)dress(i);if(state==='pack')warm();setTimeout(()=>{if(state==='pack'){const k=lang;lang=k==='en'?'ar':'en';try{const a=getArt(cur);R.initTexture(a.map);R.initTexture(a.nor)}finally{lang=k}}},2600)
  if(!location.hash.startsWith('#still'))setTimeout(()=>{const k=SET.findIndex((g,k)=>g.sculpt&&!sculpt[k]);if(k>=0)loadSculpt(k)},3500);
 }catch(e){console.error('model',e);going[i]=0;if(again<3)setTimeout(()=>loadSculpt(i,again+1),1200*(again+1));else lost[i]=1}}

/* ---------- atmosphere ---------- */
const bg=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShaderMaterial({depthWrite:false,uniforms:{t:U.t,c:U.col,b:U.bg,f:U.flash},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+'varying vec2 p;uniform float t,b,f;uniform vec3 c;void main(){vec2 q=p-vec2(0.,1.6);float r=length(q*vec2(1.,.8));vec2 dr=q/max(r,.001);float n=fb(dr*1.9+vec2(r*.45-t*.16,t*.05));gl_FragColor=vec4(c*(b*(.015+.3*n*n*smoothstep(3.6,.2,r))+f*(.12+.6*pow(ns(dr*6.5+t*.6),3.))*smoothstep(6.,0.,r)),1.);}'}));
bg.position.z=-3;bg.renderOrder=-5;S.add(bg);
const numC=cv(900,520),numT=tex(numC),num=new T.Mesh(new T.PlaneGeometry(3.75,2.17),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:numT},c:U.col,t:U.t,o:{value:0},f:U.flash},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+'varying vec2 v;uniform sampler2D m;uniform float t,o,f;uniform vec3 c;void main(){float a=texture2D(m,v).a;float s=smk(v*vec2(4.,2.4),t);float h=smoothstep(.35,.8,s+(1.-v.y)*.12);vec3 k=c*(.42+.75*h)+mix(c,vec3(1.),.5)*pow(h,3.)*.55+vec3(1.)*f*.5;gl_FragColor=vec4(k,a*o);}'}));num.position.set(0,2.0,-1.3);num.renderOrder=-4;S.add(num);
function drawNum(a,b,p){const g=numC.getContext('2d');g.clearRect(0,0,900,520);g.font=`900 ${lang==='en'?380:470}px Thm`;g.textAlign='center';g.textBaseline='middle';const l=g.createLinearGradient(0,40,0,500);l.addColorStop(0,'#fff');l.addColorStop(1,'#ffffff48');g.fillStyle=l;
 const A=ar(a),B=ar(b);for(let i=0;i<2;i++){const x=i?742:158;if(A[i]===B[i]||p<=0)ink(g,A[i],x,285);else{g.save();g.translate(0,520*p);ink(g,A[i],x,285);g.restore();g.save();g.translate(0,520*(p-1));ink(g,B[i],x,285);g.restore()}}numT.needsUpdate=true}

/* the rising sand: what the card carried out of the pack climbs around it in two ribbons, with small carved signs riding along.
   Spinning the card winds the ribbons faster and wider. When it is let go, they fly off and fall like sand. */
const trails=new T.Group();S.add(trails);
const RW={ph:{value:0},rise:{value:0},gust:{value:0},let:{value:0}};
{const GL=[...'𓋹𓇳𓅃𓌀𓃣𓊽𓆤𓍑𓅱𓆓𓇓'].filter(x=>SIGNS[x]),a=cv(128*GL.length,128),g=a.getContext('2d');g.fillStyle='#fff';
 GL.forEach((x,i)=>{const D=SIGNS[x],z=108/Math.max(D[0],D[1]);g.save();g.translate(i*128+64,64);g.scale(z,z);g.fill(new Path2D(D[2]));g.restore()});const at_=tex(a,false);
 const make=(n,sign)=>{const g=new T.InstancedBufferGeometry(),b=new T.PlaneGeometry(1,1);g.index=b.index;g.setAttribute('position',b.attributes.position);const q=Math.random,k=new Float32Array(n*4),e=new Float32Array(n*2);
  for(let i=0;i<n;i++){k.set([sign?(i+.3*q())/n:q(),sign?(q()-.5)*.5:(q()+q()+q()-1.5)/1.5,q(),q()],i*4);e.set([i%2,i%GL.length],i*2)}
  g.setAttribute('iA',new T.InstancedBufferAttribute(k,4));g.setAttribute('iB',new T.InstancedBufferAttribute(e,2));g.instanceCount=n;
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:T.AdditiveBlending,uniforms:{t:U.t,c:U.col,k:U.trail,g:U.gold,m:{value:at_},...RW},vertexShader:`attribute vec4 iA;attribute vec2 iB;varying vec2 q;varying vec4 l;uniform float t,k,g,ph,rise,gust,let_;uniform vec3 c;void main(){
   float h=fract(iA.x+rise*${sign?'.9':'(.75+.5*iA.z)'}),L=let_,r=iA.w,env=smoothstep(0.,.16,h)*smoothstep(1.,.66,h);
   float th=iB.x*3.14159+h*8.4+ph,tw=h*5.+t*.7+iB.x*1.6;                                         // each ribbon winds up and slowly turns over itself
   float w=.15*(.55+.45*sin(h*8.-t*1.4+iB.x*2.))*(1.+.9*gust)+.03,o=iA.y*w*(iA.z>.88?3.2:1.);
   float R=mix(1.36,1.14,h)+.05*sin(h*9.+t)+.16*gust+o*sin(tw)*.7;float y=(h-.5)*3.5+.07*sin(th*2.+t)+o*cos(tw);
   R+=L*(.35+1.3*r)*(1.3-.5*L);y+=L*(iA.z-.25)*.9-L*L*(1.5+1.9*r);th+=L*.9;                        // let go: outward first, then down
   vec3 p=vec3(cos(th)*R,y,sin(th)*R*.86);vec4 v=modelViewMatrix*vec4(p,1.);
   float near=.42+.58*smoothstep(-1.1,.9,p.z),clump=smoothstep(.12,.8,.5+.5*sin(h*19.-t*1.7+iB.x*2.4+iA.y));
   ${sign?`float a=t*(1.1+r)+r*40.,fc=cos(a),s=.185*(.8+.4*r);v.xy+=vec2(position.x*fc*s,position.y*s);q=vec2((position.x+.5+iB.y)/${GL.length.toFixed(1)},position.y+.5);
   l=vec4(mix(c,vec3(1.,.70,.30),.55)*(1.5+2.2*pow(abs(fc),8.)),env*near*k);`
   :`float gl=pow(abs(sin(t*(1.+2.2*iA.z)+r*40.)),16.),s=(.0078+.010*r*r*r*r)*(.75+.5*clump);v.xy+=position.xy*s*2.;q=position.xy*2.;
   l=vec4(mix(c,vec3(1.,.62,.24),mix(.30+.45*r,.9,g*.5))*(.55+2.6*gl),env*near*(.18+.82*clump)*k);`}
   gl_Position=projectionMatrix*v;}`.replaceAll('let_','let0'),
   fragmentShader:sign?'varying vec2 q;varying vec4 l;uniform sampler2D m;void main(){gl_FragColor=vec4(l.rgb*texture2D(m,q).a*l.a,1.);}':'varying vec2 q;varying vec4 l;void main(){gl_FragColor=vec4(l.rgb*smoothstep(1.,.3,length(q))*l.a,1.);}'}));
  m.material.uniforms.let0=RW.let;m.frustumCulled=false;m.renderOrder=4;trails.add(m)};make(2600,false);make(32,true)}

/* sparks */
const M=new T.Object3D(),NS=260,sp=[],spM=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}),NS);spM.frustumCulled=false;spM.renderOrder=5;S.add(spM);
for(let i=0;i<NS;i++)sp.push({l:0,m:1,x:0,y:0,z:0,a:0,b:0,s:1});let si=0;
function spark(n,x,y,w,f){for(let i=0;i<n;i++){const p=sp[si=(si+1)%NS];f(p);p.x=x+(Math.random()-.5)*w;p.y=y;p.z=.5+Math.random()*.6;p.l=p.m=.7+Math.random()*.9;p.s=.6+Math.random()}}
const burst=(n,y,v=6)=>spark(n,0,y,.3,p=>{const a=Math.random()*6.28,q=v*(.35+Math.random());p.a=Math.cos(a)*q;p.b=Math.sin(a)*q+1});
const fount=(n,y,w)=>spark(n,0,y,w,p=>{p.a=(Math.random()-.5)*2.2;p.b=2.5+Math.random()*4});

// Loose sand. Every grain only ever falls: it leaves with the speed of whatever it was resting on, and gravity does the rest.
const NG=16000,gP=new Float32Array(NG*3),gV=new Float32Array(NG*3),gS=new Float32Array(NG*2),gL=new Float32Array(NG),gD=new Float32Array(NG),gK=new Uint8Array(NG),gH=new Float32Array(NG);let gi=0;
const grM=(()=>{const g=new T.InstancedBufferGeometry(),b=new T.PlaneGeometry(1,1);g.index=b.index;g.setAttribute('position',b.attributes.position);const c=new Float32Array(NG*3);
 for(let i=0;i<NG;i++){const q=Math.random(),k=.55+.75*q*q,w=Math.random();c.set([mix(.62,.80,w)*k,mix(.34,.48,w)*k,mix(.13,.23,w)*k],i*3)}
 for(const[n,a,z]of[['iP',gP,3],['iV',gV,3],['iS',gS,2]]){const t=new T.InstancedBufferAttribute(a,z);t.setUsage(T.DynamicDrawUsage);g.setAttribute(n,t)}g.setAttribute('iC',new T.InstancedBufferAttribute(c,3));g.instanceCount=NG;
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:U.col},vertexShader:`attribute vec3 iP,iV,iC;attribute vec2 iS;varying vec2 q;varying vec4 k;uniform vec3 c;void main(){q=position.xy*2.;vec4 o=modelViewMatrix*vec4(iP,1.);
  vec2 v=(modelViewMatrix*vec4(iV,0.)).xy;float l=length(v);vec2 d=l>.02?v/l:vec2(0.,1.);float L=iS.x+l*.013;   // stretched by its own speed, the way a camera sees it
  o.xy+=d*position.y*L+vec2(d.y,-d.x)*position.x*iS.x;gl_Position=projectionMatrix*o;k=vec4(iC+c*.035,iS.y*mix(1.,sqrt(iS.x/L),.75));}`,
  fragmentShader:'varying vec2 q;varying vec4 k;void main(){float a=smoothstep(1.,.45,length(q));gl_FragColor=vec4(k.rgb*(1.+.25*q.x),a*k.a);}'}));m.frustumCulled=false;m.renderOrder=5;m.visible=false;S.add(m);return m})();
// kind 0 falls away, kind 1 may land back in the pack
function grain(x,y,z,a,b,c,kind=0,ph=0,late=0){const i=gi=(gi+1)%NG,q=Math.random(),fine=Math.random()<.16;gP[i*3]=x+a*late;gP[i*3+1]=y+b*late;gP[i*3+2]=z+c*late;gV[i*3]=a;gV[i*3+1]=b-6.4*late;gV[i*3+2]=c;gL[i]=fine?1.5:1.9;gS[i*2]=fine?.0048:.0062+.0085*q*q*q*q;gD[i]=fine?2.6+q*2:.25+.5*(1-q);gK[i]=kind;gH[i]=ph}
const haze=new T.Mesh(new T.PlaneGeometry(3.6,2.5),new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{t:U.t,a:U.dust},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+'varying vec2 v;uniform float t,a;void main(){vec2 q=(v-vec2(.5,.30))*vec2(3.6,2.5);float n=smk(q*1.15+vec2(0.,1.),t*1.2);float m=smoothstep(1.7,.25,length(q*vec2(1.,1.35)))*smoothstep(0.,.16,v.y)*smoothstep(1.,.6,v.y);gl_FragColor=vec4(mix(vec3(.13,.035,.01),vec3(.60,.235,.08),n),smoothstep(.34,.80,n)*m*a*.13);}'}));haze.renderOrder=5;S.add(haze);
let sandOn=0,cardSand=0,alive=0,pY=0,cY=0;const lipZ=u=>.012+.171*Math.sin(Math.PI*u)**.55+.3*U.open.value*(1-(2*u-1)**2),inv4=new T.Matrix4();
// where the heap finds a low point in the torn lip: place, width, share, when it breaks through
const SPILL=[[.35,.050,1.0,.00],[.41,.022,.30,.10],[.66,.026,.42,.18],[.20,.014,.13,.32],[.52,.012,.10,.44],[.80,.040,.70,.07],[.93,.010,.09,.36],[.07,.012,.10,.24]].map(a=>({u:a[0],w:a[1],r:a[2],d:a[3],acc:0,ph:a[0]*20}));
const DRIP=[-.62,-.35,.08,.41,.70].map((x,i)=>({x,acc:0,ph:i*2.1}));let sheet=0,shed=0;
function sand(dt){const q=Math.random,g2=()=>(q()+q()+q()-1.5)/1.5;
 const vp=clamp((pack.position.y-pY)/Math.max(dt,.004),-9,2),vc=clamp((card.position.y-cY)/Math.max(dt,.004),-3,3);pY=pack.position.y;cY=card.position.y;
 const on=state==='open'&&card.visible;
 if(on&&(sandOn>.002||cardSand>.002)){pack.updateMatrixWorld();card.updateMatrixWorld();const ly=(TL-.5)*PH;
  const lip=(u,dy,w)=>v1.set((u-.5)*PW*.985,ly+dy,lipZ(clamp(u,.01,.99))+w).applyMatrix4(pack.matrixWorld);
  for(const p of SPILL){const f=sm(p.d,p.d+.35,sandOn)*(.62+.24*Math.sin(W*3.1+p.ph)+.14*Math.sin(W*8.3+p.ph*3));p.acc+=f*p.r*3300*dt;   // streams swell and thin, never quite even
   for(;p.acc>1;p.acc--){lip(p.u+g2()*p.w*(.6+.6*f)+.006*Math.sin(W*2+p.ph),.012+q()*.02,.004+q()*.03);grain(v1.x,v1.y,v1.z,g2()*.085+(p.u-.5)*.12,vp-.03-q()*.16,.14+q()*.18,0,p.ph,q()*dt)}}
  for(sheet+=sandOn*650*dt;sheet>1;sheet--){const u=.04+q()*.92;lip(u,.01,.01+q()*.02);grain(v1.x,v1.y,v1.z,g2()*.05,vp-.04,.10+q()*.15,0,u*20,q()*dt)}   // a thin fall all along the edge
  // sand the card lifted slides off its face, in patches, back into the heap
  const my=Math.max(-1.45,U.mouthY.value),room=1.45-my;
  if(room>.05)for(shed+=cardSand*1500*dt*clamp(room*1.4);shed>1;shed--){const x=g2()*.9,y=my+room*(1-(1-q())**.5)*.8*(.65+.35*Math.sin(x*5.3+W*.7));v1.set(x,y,.10).applyMatrix4(card.matrixWorld);grain(v1.x,v1.y,v1.z,g2()*.05,vc*.8-q()*.25,.04+q()*.10,1,x*4,q()*dt)}
  if(my<-1.3)for(const p of DRIP){p.acc+=cardSand*(.6+.4*Math.sin(W*4+p.ph))*330*dt;for(;p.acc>1;p.acc--){v1.set(p.x+g2()*.02,-1.42,.02).applyMatrix4(card.matrixWorld);grain(v1.x,v1.y,v1.z,g2()*.03,vc-.05,.03*g2(),0,p.ph,q()*dt)}}}
 haze.position.set(0,pose.fb+((TL-.5)*PH+SANDY)*pose.ps+.25,.62);haze.visible=U.dust.value>.005;
 if(!alive&&!gL.some(l=>l>0))return void(grM.visible=false);grM.visible=true;alive=0;
 inv4.copy(pack.matrixWorld).invert();const e=inv4.elements,floor=(TL-.5)*PH+SANDY+.06,inside=pack.visible;
 for(let i=0,k=0;i<NG;i++,k+=3){if(gL[i]<=0){gS[i*2+1]=0;continue}alive++;gL[i]-=dt;const d=Math.exp(-gD[i]*dt),y=gP[k+1];
  const air=(gD[i]>2?1.5:.34)*Math.sin(y*2.3+W*2.6+gH[i]);   // neighbours drift together, so a stream bends instead of scattering
  gV[k]=(gV[k]+air*dt)*d;gV[k+1]=(gV[k+1]-6.4*dt)*d;gV[k+2]*=d;gP[k]+=gV[k]*dt;gP[k+1]+=gV[k+1]*dt;gP[k+2]+=gV[k+2]*dt;
  if(gK[i]&&inside){const x=gP[k],Y=gP[k+1],z=gP[k+2],h=e[1]*x+e[5]*Y+e[9]*z+e[13],w=e[2]*x+e[6]*Y+e[10]*z+e[14];if(h<floor&&h>floor-.5&&Math.abs(w)<.55){gL[i]=0;gS[i*2+1]=0;continue}}
  if(gP[k+1]<-5)gL[i]=0;gS[i*2+1]=clamp(gL[i]*3)*(gD[i]>2?.5:.95)}
 for(const n of['iP','iV','iS'])grM.geometry.attributes[n].needsUpdate=true}

/* the wall behind: columns of hieroglyphs with gold light moving through the carving */
const wallT=[],COL=7;
function wallArt(I){const W=1024,H=2048,c=cv(W,H),g=c.getContext('2d'),cw=W/COL,seq=k=>{const o=[],P=PHRASES,q=(k*3+I)%P.length;o.push(NAMES[I],P[q],P[(q+4)%P.length],k%2?NAMES[I]:P[(q+7)%P.length],P[(q+2)%P.length],P[(q+5)%P.length]);return o};
 g.fillStyle='#000';g.fillRect(0,0,W,H);g.fillStyle='#fff';
 for(let k=0;k<=COL;k++){g.globalAlpha=.30;g.fillRect(k*cw-1.2,0,2.4,H)}g.globalAlpha=1;
 // lay each column out first, then spread it so the last sign meets the first and the scroll never shows a join
 for(let k=0;k<COL;k++){const rows=[];let used=0;const push=r=>{if(used+r.h+16>H)return false;rows.push(r);used+=r.h+16;return true};
  fill:for(let n=0;n<9;n++)for(const w of seq(k+n)){const L=[...w];for(let i=0;i<L.length;i++){const A=SIGNS[L[i]],B=L[i+1]&&SIGNS[L[i+1]],size=(D,m)=>Math.min(m/D[0],104/D[1],.150);
    if(B&&A[0]<430&&B[0]<430&&A[1]>430&&B[1]>430){const a=size(A,50),b=size(B,50);if(!push({h:Math.max(A[1]*a,B[1]*b),d:[[A,a,.29],[B,b,.71]]}))break fill;i++}else{const a=size(A,98);if(!push({h:A[1]*a,d:[[A,a,.5]]}))break fill}}
   if(!push({h:2.5,bar:1}))break fill}
  const gap=16+(H-used)/rows.length;let y=(k*173)%H;for(const r of rows){for(const o of[0,-H]){if(r.bar){g.globalAlpha=.5;g.fillRect((k+.22)*cw,y+o,cw*.56,2.5);g.globalAlpha=1}else for(const[D,z,cx]of r.d){g.save();g.translate((k+cx)*cw,y+o+D[1]*z/2);g.scale(z,z);g.fill(new Path2D(D[2]));g.restore()}}y+=r.h+gap;if(y>=H)y-=H}}
 const t=new T.CanvasTexture(c);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
const WALL=.15;       // how visible the wall is: 0 hidden, 1 bright
const SCROLL=matchMedia('(prefers-reduced-motion:reduce)').matches?0:.011;   // screens per second, upward
const wallU={m:{value:null},t:U.t,a:U.wall,k:{value:0},c:U.col};
const wall=new T.Mesh(new T.PlaneGeometry(4.5,9),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:wallU,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+`varying vec2 v;uniform sampler2D m;uniform float t,a,k;uniform vec3 c;void main(){
  vec2 w=v-vec2(0.,t*${SCROLL.toFixed(4)});float s=texture2D(m,w).r;float g1=texture2D(m,w,3.).r,g2=texture2D(m,w,5.2).r;
  float col=floor(v.x*7.),sd=h2(vec2(col,3.)),dir=sd>.5?1.:-1.;
  float fr=fract(v.y*.75*dir+t*(.045+.04*sd)+sd*5.),run=pow(fr,6.)*smoothstep(1.,.93,fr);                 // light travelling along each column
  float br=.5+.5*fb(vec2(col*1.7+t*.12,v.y*5.-t*.10));float fl=.72+.56*ns(vec2(col*3.7,w.y*18.));
  vec2 q=(v-vec2(.5,.52))*vec2(4.5,9.);float r=length(q*vec2(1.,.62));
  float mask=smoothstep(4.0,.6,r)*(1.-.86*exp(-pow((v.y-.822)/.055,2.)-pow((v.x-.5)/.30,2.)))*(1.-.6*exp(-pow((v.y-.195)/.03,2.)-pow((v.x-.5)/.22,2.)))*mix(1.,.35,smoothstep(.25,.19,v.y));
  float wave=exp(-abs(r-k*4.6)*2.6)*step(.001,k)*(1.-k);                        // a ring of light when a pack is chosen
  float L=(.10+.22*br*fl+1.15*run+1.3*wave)*mask;vec3 gold=vec3(1.,.34,.05),hot=vec3(1.,.60,.22);
  gl_FragColor=vec4((mix(gold,hot,clamp(run+wave,0.,1.))*s*L+gold*(g1*.34*L+g2*.40*mask*(.10+.30*br+1.6*wave+.55*run*g1))+0.)*a*${WALL.toFixed(2)},1.);}`}));
wall.position.z=-2.2;wall.renderOrder=-4;S.add(wall);

const NF=96,fl=[],flM=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:2,blending:T.AdditiveBlending}),NF),flC=new T.Color(),W1=new T.Color(1,1,1),Au=new T.Color(1,.62,.22);flM.frustumCulled=false;flM.renderOrder=5;S.add(flM);
for(let i=0;i<NF;i++){const q=Math.random;fl.push({x:q()*2-1,y:q(),z:-1.6+q()*3.4,v:.035+q()*.07,a:q()*6.28,w:.7+q()*2.2,u:q()*6.28,s:.010+.020*q()**3,k:q()});flM.setColorAt(i,W1)}
function air(t){const lvl=clamp(.28+U.bg.value*.5+U.charge.value*.5+U.beam.value*.3);for(let i=0;i<NF;i++){const f=fl[i],y=(f.y+t*f.v*(1+U.charge.value*0))%1;M.position.set(f.x*2+.18*Math.sin(t*.5+f.u),(y-.5)*8.4,f.z);M.rotation.set(t*f.w+f.a,t*f.w*.7+f.u,f.a);M.scale.set(f.s,f.s*(1.3+f.k),1);M.updateMatrix();flM.setMatrixAt(i,M.matrix);
  const g=Math.abs(Math.sin(t*f.w+f.a)*Math.cos(t*f.w*.7+f.u));flC.copy(cT).lerp(f.k>.55?Au:W1,.55).multiplyScalar((.10+2.6*g**9)*lvl*sst(0,.12,y)*sst(1,.82,y));flM.setColorAt(i,flC)}flM.instanceMatrix.needsUpdate=true;flM.instanceColor.needsUpdate=true}

/* screen edge glow and the shock ring, drawn over everything */
const over=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:U.t,c:U.col,e:U.edge,r:U.ring,a:U.asp},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:NOISE+`varying vec2 p;uniform float t,e,r,a;uniform vec3 c;float bx(vec2 q,vec2 b,float k){q=abs(q)-b+k;return length(max(q,0.))+min(max(q.x,q.y),0.)-k;}
 void main(){vec2 q=p*vec2(a,1.);float d=max(0.,-bx(q,vec2(a,1.),.122));float n=.45+.9*fb(q*3.+vec2(t*.4,-t*.5));float climb=smoothstep(e*2.6-1.,e*2.6-1.9,p.y);
  float g=(exp(-d*45.)*1.1+exp(-d*12.)*.6*n)*climb*min(1.,e*3.);vec3 k=mix(c,vec3(1.),.5*exp(-d*110.))*g;
  if(r>=0.){float s=r*1.25;float w=bx(q,vec2(a,1.)*s,.13*s+.02);k+=mix(c,vec3(1.),.55)*(exp(-abs(w)*48.)*1.6+exp(-abs(w)*11.)*.4)*(1.-smoothstep(.75,1.,r));}
  gl_FragColor=vec4(k,1.);}`}));over.frustumCulled=false;over.renderOrder=50;S.add(over);

/* smoke panels: one quad under each tile and button, following its box on the page */
const panels=[];
function panel(el,k,o={}){const lin=x=>new T.Color(x),u={rc:{value:new T.Vector4()},sz:{value:new T.Vector2(1,1)},t:U.t,c:k?{value:lin(k[0])}:U.col,h:k?{value:lin(k[1])}:{value:new T.Color()},lv:{value:.4},al:{value:0},pr:{value:-1},hot:{value:0},tp:{value:new T.Vector3(0,0,0)},sd:{value:panels.length*7.3},wide:{value:o.btn?1:0},dr:U.dr};
 const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,premultipliedAlpha:true,uniforms:u,
  vertexShader:'uniform vec4 rc;uniform vec2 sz;varying vec2 q;void main(){q=position.xy*(rc.zw*.5+vec2(26.));vec2 p=(rc.xy+vec2(q.x,-q.y))/sz;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}',
  fragmentShader:NOISE+`varying vec2 q;uniform vec4 rc;uniform float t,lv,al,pr,hot,sd,wide,dr;uniform vec3 c,h,tp;
  // continuous corners, as on iOS: the curve starts 1.53 radii out and tightens gradually, instead of an arc that begins at once
  float smoothBox(vec2 p,vec2 b,float R){vec2 A=min(vec2(R*1.528665),b),e=abs(p)-b+A;if(e.x<=0.||e.y<=0.)return max(abs(p.x)-b.x,abs(p.y)-b.y);
   vec2 u=e/A;float n=pow(pow(u.x,3.26)+pow(u.y,3.26),1./3.26);return (n-1.)/max(length(pow(u/max(n,1e-4),vec2(2.26))/A),1e-4);}
  void main(){vec2 b=rc.zw*.5;float R=min(b.y*.92,mix(24.,26.,wide));float d=smoothBox(q,b,R);
   float y=(q.y+b.y)/rc.w;vec2 p=q/mix(b.y*1.05,b.y*1.5,wide)*vec2(mix(1.,.62,wide),1.)+sd;
   vec2 td=(q-tp.xy)/60.;float touch=tp.z*exp(-dot(td,td));p-=td*touch*.55;
   vec3 sm=smoke(p*mix(.85,.8,wide),t*mix(.9,.7,wide)*(1.+hot));float n=sm.x,li=sm.y;
   // body of the smoke, thick at the floor and torn at the top
   float top=y-(n-.5)*mix(1.25,1.5,wide);float dens=smoothstep(lv+.42,lv-.3,top);float curl=smoothstep(.3,.75,n);
   float low=pow(max(0.,1.-y),2.4);vec3 k=c*.010+c*dens*(.03+.72*curl*curl*li)+mix(c,h,.4)*pow(dens,2.)*low*curl*li*.55+h*sm.z*dens*.16;
   k+=c*.10*smoothstep(.6,.9,n)*(1.-y)*(1.-dens);
   k+=h*exp(-y*mix(19.,12.,wide))*(.05+1.1*n*n)*.8;k+=mix(h,vec3(1.,.9,.75),.5)*flake(q/15.+sd,t)*(.35+dens)*1.1;
   if(pr>=0.){float x=(b.x-q.x*dr)/rc.z;float w=(n-.5)*.16+.018*sin(q.y*.13+t*7.);float f=x-pr*1.08+w*min(1.,pr*8.)+.02;
    float fill=smoothstep(.012,-.02,f);k=mix(k,k*.6+c*(.3+.5*curl)+h*pow(curl,4.)*.14,fill);
    float on=smoothstep(0.,.03,pr);k+=on*(mix(h,vec3(1.),.55)*exp(-abs(f)*46.)*1.15+h*exp(-abs(f)*15.)*.4);}
   k+=mix(c,h,.5)*touch*(.12+.6*curl);k+=mix(c,h,.6)*hot*(.12+.7*curl);
   // glass: inner light on the rim, stronger at the floor, thin highlight on top
   float in_=smoothstep(.6,-.6,d);k+=mix(c,h,.35)*exp(d*.22)*mix(.03,.16,1.-y)*in_;
   float an=atan(q.x/b.x,q.y/b.y),sw=pow(.5+.5*cos(an-t*.7-sd),18.);
   vec3 rim=mix(c,mix(h,vec3(1.),.45),.35+.65*sw)*smoothstep(1.05,.15,abs(d+.55))*(.13+.42*pow(1.-clamp(y,0.,1.),2.2)+.75*sw+.6*hot);
   float gl=exp(-max(d,0.)*.13)*(1.-in_)*(.025+.35*hot+.05*max(0.,1.-y));
   vec3 outc=k*in_+rim+c*gl;float a=in_*.97;gl_FragColor=vec4(outc*al,a*al);}`}));
 m.frustumCulled=false;m.renderOrder=60;S.add(m);const P={el,u,k,lv:.4,base:o.lv??.4,m};panels.push(P);
 const box=e=>{const r=el.getBoundingClientRect();P.tx=e.clientX-r.left-r.width/2;P.ty=-(e.clientY-r.top-r.height/2)};
 el.addEventListener('pointerdown',e=>{box(e);P.t=1});el.addEventListener('pointermove',e=>{box(e);if(e.pointerType==='mouse'&&!P.t)P.hv=1});for(const v of['pointerup','pointercancel','pointerleave'])el.addEventListener(v,()=>{P.t=0;P.hv=0});return P}
const tiles=[...document.querySelectorAll('.s')].map((e,i)=>panel(e,[['#0030ff','#38b6ff'],['#6a00ff','#f06bff'],['#ff3c00','#ffb52e']][i],{lv:[.46,.4,.32][i]}));
const goP=panel($('go'),null,{btn:1,lv:.36}),hoP=panel($('hold'),null,{btn:1,lv:.3});
const pk=$('pick');SET.forEach((v,i)=>{const b=document.createElement('button'),c=cv(96,96),g=c.getContext('2d');b.id='pick-'+i;b.setAttribute('aria-label',v.pack);g.fillStyle='#fff';emblem(g,i,48,i===1?52:48,i?.31:.25);b.append(c);pk.append(b);b.onclick=()=>pick(i)});
const chips=[...pk.children].map((b,i)=>{const c=new T.Color(SET[i].col);const p=panel(b,['#'+c.getHexString(),'#'+c.clone().lerp(new T.Color(1,1,1),.35).getHexString()],{lv:.3});p.par=pk;return p});
function syncPanels(dt){const s=scr.getBoundingClientRect(),w=new T.Color(1,1,1);for(const P of panels){const a=getComputedStyle(P.el).opacity*(P.par?getComputedStyle(P.par).opacity:1);P.m.visible=a>.01;if(!P.m.visible)continue;const r=P.el.getBoundingClientRect(),u=P.u,k=1-Math.exp(-dt*7);
  u.rc.value.set(r.left-s.left+r.width/2,r.top-s.top+r.height/2,r.width,r.height);u.sz.value.set(s.width,s.height);u.al.value=a;P.lv+=(P.base-P.lv)*k*.5;u.lv.value=P.lv;u.hot.value*=Math.exp(-dt*3.2);
  const T3=u.tp.value;T3.z+=((P.t?1.15:P.hv?.45:0)-T3.z)*k;if(P.t||P.hv){T3.x+=(P.tx-T3.x)*k*2;T3.y+=(P.ty-T3.y)*k*2}
  if(!P.k)u.h.value.copy(U.col.value).lerp(w,.3)}
 hoP.u.pr.value=state==='ready'&&holdP>.001?holdP:-1}

/* ---------- sound, all synthesised ---------- */
let AC,snd=false,nb;const A={
 on(){AC??=new AudioContext();AC.resume();if(!nb){nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}},
 noise(d,f0,f1,v){if(!snd||!AC)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;s.buffer=nb;s.loop=true;f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(AC.destination);s.start();s.stop(t+d)},
 tone(f0,f1,d,v,ty='sine'){if(!snd||!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start();o.stop(t+d)}};
const buzz=n=>{try{navigator.vibrate?.(n)}catch{}};

/* ---------- timeline: runs on world time, so it can be stepped ---------- */
let tl=[],W=0;const tw=(d,f,e=out,delay=0)=>tl.push({t:-delay,d,f,e}),at=(s,f)=>tl.push({t:-s,d:0,f});
function run(dt){const L=tl;tl=[];const keep=[];for(const k of L){k.t+=dt;if(k.t<0){keep.push(k);continue}const p=k.d?Math.min(1,k.t/k.d):1;k.f(k.d?k.e(p):1);if(p<1)keep.push(k)}tl=keep.concat(tl)}
const roll=(b,v)=>{const o=b.querySelector('i:last-child');b.replaceChildren();if(o){o.className='o';b.append(o)}const n=document.createElement('i');n.className='n';n.textContent=v;b.append(n)};
const PLUS='<svg viewBox="0 0 24 24"><path d="M12 2.5 20 6v6c0 5-3.500 8-8 9.500C7.500 20 4 17 4 12V6z"/><path d="M12 8.500v7M8.500 12h7"/></svg>';
const show=(i,v)=>$(i).classList.toggle('on',v);
let state,tear,tearTo,holdP,holding,spin,shake,mode;
const pose={fl:0,pz:0,fb:-.35,sl:-.3,em:1,px:0,py:0,prx:0,pry:-.22,ps:1,cy:0,cs:1,cr:0,cz:0,hs:.6,hs2:1,hy:0,hz:0,hr:0,out:0};
const arts={ar:[],en:[]};let foils=[],busy=false;const getArt=i=>arts[lang][i]??=packArt(i);
function names(){const v=G();$('ttl').innerHTML=`<b>${of(v,'pack')}</b><span>${say('sub')(v.f)}</span>`;$('nm').firstChild.textContent=of(v,'name');$('go').lastChild.lastChild.textContent=say('go')(v.f);$('wait').textContent=say('wait')(of(v,'name'))}
// everything the page itself says, for the moment we are in
function words(){const D=document.documentElement;D.lang=lang;$('scr').dir=lang==='en'?'ltr':'rtl';U.dr.value=lang==='en'?-1:1;names();const up=state==='done'||state==='end'?3:0,v=G();
 $('hint').textContent=say('hint');$('back').textContent=say('back');$('lvl').textContent=say('lvl')(ar(up?8:7));
 const hs=$('hold').lastChild;if(up)hs.innerHTML=PLUS+say('add')(v.f);else hs.textContent=say('hold');
 document.querySelectorAll('.s').forEach((e,i)=>{e.querySelector('small').lastChild.textContent=say('st')[i];e.querySelector('em').textContent=ar('+3');e.querySelector('b').innerHTML='<i>'+ar(v.st[i]+up)+'</i>'});
 chips.forEach((c,i)=>c.el.setAttribute('aria-label',of(SET[i],'pack')));for(const b of $('lang').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.l===lang)}
function setLang(l){if(l===lang||state==='done'||busy)return;wave($('lang'),{amp:30,str:.8,trav:1.4,ant:.04});whoosh();buzz(10);lang=l;try{localStorage.setItem('nile-lang',l)}catch{}
 for(const b of $('lang').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.l===l);
 // the 3D printing changes at once, behind the wave
 const a=getArt(cur);for(const m of foils){m.material.map=a.map;m.material.normalMap=a.nor}const o=[infoTop,infoBot].map(m=>[m.material.opacity,m.visible]);info(cur);[infoTop,infoBot].forEach((m,i)=>{m.material.opacity=o[i][0];m.visible=o[i][1]});dress(cur);const n=G().r+(state==='end'?3:0);drawNum(n,n,0);
 // the page lettering steps out, changes and comes back as the crest goes by
 const E=[...document.querySelectorAll('.s small,.s b,.btn span,#nm>*,#ttl>*,#hint>*,#back>*,#tease>*')];const gone=calm===1?E.map(e=>e.animate([{opacity:1},{opacity:0}],{duration:150,fill:'forwards'})):[];
 setTimeout(()=>{gone.forEach(a=>a.cancel());words();   // always lifted, however late this runs
  if(calm===1)requestAnimationFrame(()=>document.querySelectorAll('.s small,.s b,.btn span,#nm>*,#ttl>*,#hint>*,#back>*').forEach(e=>e.animate([{opacity:0},{opacity:0,offset:.3},{opacity:1}],{duration:560,easing:'ease-out'})))},calm===1?160:0);
 [0,1,2,3].filter(i=>i!==cur).forEach((i,k)=>setTimeout(()=>{if(state==='pack'){const a=getArt(i);R.initTexture(a.map);R.initTexture(a.nor)}},1900+k*300))}
function wear(i){cur=(i+SET.length)%SET.length;loadSculpt(cur);const v=G(),a=getArt(cur);BASE.set(v.col);wallU.m.value=wallT[cur]??=wallArt(cur);for(const m of foils){m.material.map=a.map;m.material.normalMap=a.nor}info(cur);dress(cur);setCol(0);drawNum(v.r,v.r,0);
 names();
 document.querySelectorAll('.s b').forEach((b,k)=>b.innerHTML='<i>'+ar(v.st[k])+'</i>');chips.forEach((c,k)=>{c.el.classList.toggle('sel',k===cur);c.el.setAttribute('aria-pressed',k===cur);c.base=k===cur?.95:.3})}
function pick(i){i=(i+SET.length)%SET.length;if(state!=='pack'||busy||auto||i===cur)return;busy=true;getArt(i);const d=((i-cur+4)%4)<3?1:-1;buzz(10);A.noise(.45,500,2200,.14);chips[i].u.hot.value=1;tl=[];pose.py=.05;wave($('pick-'+i),{same:true,col:SET[i].col,amp:15,str:.34,trav:1.3});
 show('ttl',false);tw(1.0,p=>{pose.pry=-.28+(calm===1?d*Math.PI*2*p:0);pose.ps=1-.10*Math.sin(p*Math.PI)**2},smo);at(.36,()=>{wear(i);tw(1.5,p=>wallU.k.value=p<1?p:0,out)});at(.5,()=>show('ttl',true));at(1.0,()=>{busy=false;pose.pry=-.28})}
const next=el=>{wave(el,{col:SET[(cur+1)%SET.length].col});whoosh();wear(cur+1);reset()};
function reset(){dune?.rest();waiting=false;show('wait',false);dress(cur);tl=[];state='pack';tear=tearTo=tearV=leak=holdP=0;holding=false;shake=0;Object.assign(pose,{fl:0,pz:0,fb:-.35,em:1,sl:-.3,py:-6,prx:0,pry:-.28,ps:1,cy:0,cs:.78,cr:Math.PI,cz:0,out:0});
 evo=-1;sandOn=cardSand=0;for(const k in J)J[k].x=J[k].v=0;for(const k of['push','dust','flow','tear','open','glow','slosh','lit','charge','edge','bg','beam','trail','flash'])U[k].value=0;U.level.value=-.2;U.ring.value=-1;U.scan.value=-9;setCol(0);
 pack.visible=true;strip.forEach(s=>{s.position.set(0,0,0);s.rotation.set(0,0,0);s.visible=true});card.visible=false;hero.visible=false;num.material.uniforms.o.value=0;drawNum(G().r,G().r,0);infoTop.material.opacity=infoBot.material.opacity=0;
 for(const i of['tease','go','back','hold','stats','nm'])show(i,false);show('pick',true);busy=false;[...document.querySelectorAll('.s')].forEach((s,i)=>{s.classList.remove('up','pop');s.querySelector('b').innerHTML='<i>'+ar(G().st[i])+'</i>';tiles[i].base=[.46,.4,.32][i]});$('lvl').textContent=say('lvl')(ar(7));$('hold').lastChild.classList.remove('sw');$('hold').lastChild.textContent=say('hold');
 show('ttl',true);show('hint',true);tw(.9,p=>pose.py=mix(-6,.05,p),back)}
const cT=BASE.clone();function setCol(k){U.gold.value=k;cT.copy(BASE).lerp(GOLD,k);U.col.value.copy(cT);const s=cT.clone().convertLinearToSRGB();document.documentElement.style.setProperty('--c',[s.r,s.g,s.b].map(v=>Math.round(clamp(v)*255)).join());
 bodyMat.color.copy(cT).multiplyScalar(.45);backMat.color.copy(cT);wingM.forEach(m=>m.color.copy(cT));rimL.color.copy(cT);rimR.color.copy(cT);rimL.intensity=rimR.intensity=mix(4.5,2.6,k);spM.material.color.copy(cT).lerp(new T.Color(1,1,1),.55).multiplyScalar(1.6);
 heroM.forEach(m=>{const b=m.userData.base;m.color.copy(b).lerp(new T.Color(m.userData.up),k)})}

const startTear=()=>{if(state!=='pack'||busy)return;state='tear';show('pick',false);show('ttl',false);show('hint',false);A.noise(.5,900,2600,.12);tw(.7,p=>{pose.ps=mix(1,1.1,p);pose.pry=mix(-.28,-.06,p);pose.py=mix(.05,-.35,p)},smo)};
function open(){state='open';tearTo=1.02;buzz(30);A.noise(.7,3000,500,.32);A.tone(90,40,.8,.45);pose.cy=.55;pose.cr=0;const D_=3.6;
 tw(D_,p=>{const t=p*D_;
  const a=clamp(t/1.05),f=.28*a+.72*a*a*a;for(const s of strip){s.visible=a<1;s.position.set(f*2.6,f*3.7,f*1.2);s.rotation.z=-f*1.25;s.rotation.y=f*.9}      // torn strip keeps the speed of the pull
  U.open.value=sm(.08,.95,t)+.05*Math.sin(Math.PI*clamp((t-.45)/1.1))**2;U.glow.value=sm(.05,.8,t);pose.prx=.50*sm(.05,1.15,t);U.push.value=sm(.5,1.15,t)*(1-sm(2.35,2.75,t));
  pose.sl=mix(-.2,1.12,sm(.5,2.35,t));pose.fb=-.35-.40*sm(.4,2.3,t);pose.fl=6.6*clamp((t-1.85)/1.42)**2.25;pose.py=pose.fb-pose.fl*Math.cos(pose.prx);pose.pz=-pose.fl*Math.sin(pose.prx);   // rises through the sand, then the pack is drawn off it, straight down its own axis
  pose.em=sm(2.62,3.55,t);pose.cs=mix(.66,.92,sm(.6,3.1,t));
  U.beam.value=mix(.55,1,sm(0,.8,t))*(1-sm(1.9,3.2,t));U.trail.value=sm(2.3,3.5,t);RW.let.value=0;sandOn=sm(.55,1.35,t)*(1-sm(2.0,3.1,t));cardSand=sm(.7,1.3,t)*(1-sm(2.3,3.58,t));U.flow.value=.62*sm(.5,2.6,t);U.dust.value=sm(.7,1.6,t)*(1-sm(2.1,3.5,t));shake=.014*sm(.4,.8,t)*(1-sm(1.6,2.4,t))},lin);
 at(.45,()=>{card.visible=true});at(.55,()=>A.noise(1.9,1700,800,.15));at(3.32,()=>{pack.visible=false});
 for(let i=0;i<3;i++)at(OPEN_T+i*TEASE_GAP,()=>tease(i<2?of(G(),'tease')[i]:ar(G().r),i));at(OPEN_T+3*TEASE_GAP+.05,arrive)}
let waiting=false;
function arrive(){if(ready(cur)){if(!waiting)return reveal();waiting=false;show('wait',false);const a=pose.cr,b=calm<1?a:Math.ceil(a/(Math.PI*2)+.15)*Math.PI*2;tw(.7,p=>pose.cr=mix(a,b,p),out);at(.7,reveal);return}waiting=true;show('wait',true);at(.1,arrive)}
function tease(s,i){const el=$('tease');el.textContent=s;el.style.fontSize=i===2?'24cqw':s.length>10?'12cqw':'';show('tease',true);buzz(12);A.tone(180+i*70,120+i*60,.35,.3);A.noise(.3,600,1800,.08);
 const a=pose.cr,l=U.level.value,e=U.edge.value;if(calm===1)tw(.92,p=>pose.cr=a+Math.PI*2*p,sway);tw(.95,p=>U.slosh.value=Math.sin(p*Math.PI)*.6,lin);tw(.7,p=>{U.level.value=mix(l,[.2,.36,.56][i],p);U.edge.value=mix(e,[.4,.62,.85][i],p)});
 at(TEASE_GAP-.27,()=>show('tease',false))}
function reveal(){if(auto)demoEnd();A.tone(120,900,.75,.18,'triangle');const a=pose.cr;
 if(calm===1)tw(1.45,p=>{pose.cr=a+Math.PI*4*p;pose.cz=Math.sin(p*Math.PI)**2*.26},smo);tw(2.3,p=>{const t=p*2.3;pose.cs=mix(mix(.92,.78,sm(0,.62,t)),1.16,springy(t-.52))},lin);
 at(.62,()=>{A.noise(.9,2500,300,.4);A.tone(70,34,1.2,.6);buzz([20,30,60]);burst(50,.4,6.5);U.lit.value=0});tw(.85,p=>{U.lit.value=p;infoTop.material.opacity=infoBot.material.opacity=clamp(p*1.5-.5)},smo,.58);
 tw(.75,p=>U.ring.value=p<1?p:-1,out,.6);tw(1.7,p=>{RW.let.value=p*1.25;U.trail.value=1.15*(1-sm(.35,1,p))},lin,.62);tw(.5,p=>{U.flash.value=.8*(1-p);U.edge.value=mix(1.5,1.15,p)},out,.68);tw(1.4,p=>{U.slosh.value=1-p;U.level.value=mix(.56,.4,p)},out,.62);
 at(1.55,()=>{state='card';show('go',true);show('back',true);goP.lv=.9})}
function toUpgrade(){if(state!=='card')return;wave($('go'));state='up';goP.u.hot.value=1;show('go',false);show('back',false);whoosh();buzz(10);
 // she is already standing there when the crest uncovers her, and it rocks her as it passes
 pose.out=1;U.bg.value=1;U.edge.value=.3;num.material.uniforms.o.value=.75;num.position.y=2.05;
 at(.42,()=>{J.sp.v+=1.3;J.hp.v+=1.5;J.el.v+=2.8;J.up.v-=1.0});at(.30,()=>fount(34,-2.5,2.6));tw(1.0,p=>pose.hs2=mix(1.07,1,p),smo,.26);
 at(.34,()=>{show('nm',true);show('stats',true);show('hold',true);tiles.forEach((p,i)=>p.lv=.95+i*.1);hoP.lv=.8});at(1.0,()=>state='ready')}
const whoosh=()=>{A.noise(1.1,260,2600,.24);A.tone(70,190,.7,.22)};
let leak=0;
function finish(){if(calm===1)dune?.pulse(1);A.tone(46,30,1.1,.55);wave($('hold'),{gold:true,amp:42,str:1,trav:1.75,ant:0});whoosh();evo=0;if(sculpt[cur]){A.tone(118,46,1.25,.30,'sawtooth');A.tone(74,38,1.3,.28,'square');A.noise(1.15,520,140,.55)}state='done';holding=false;$('hold').classList.remove('dn');A.tone(60,30,1.4,.7);A.noise(1.1,3500,250,.45);[523,659,784,1046].forEach((f,i)=>at(i*.09,()=>A.tone(f,f,.9,.12,'triangle')));buzz([20,30,20,30,130]);
 burst(140,1,7.5);tw(1.2,p=>U.bg.value=mix(1,.55,p));setCol(1);U.charge.value=0;tw(1.6,p=>{RW.let.value=p*1.25;U.trail.value=1.3*(1-sm(.35,1,p))},lin);U.edge.value=.62;tw(.5,p=>shake=.07*(1-p));
 const sp_=$('hold').lastChild;sp_.classList.add('sw');hoP.u.hot.value=1.3;at(.45,()=>{sp_.innerHTML=PLUS+say('add')(G().f);sp_.classList.remove('sw')});
 for(let i=0;i<3;i++)tw(.24,p=>drawNum(G().r+i,G().r+i+1,p),i<2?lin:back,.02+i*.22);
 $('lvl').textContent=say('lvl')(ar(8));document.querySelectorAll('.s').forEach((s,i)=>{const b=G().st[i],q=s.querySelector('b');at(.55+i*.13,()=>{s.classList.add('pop','up');tiles[i].u.hot.value=1;tiles[i].lv=.95;tiles[i].base+=.07;A.tone(660+i*120,680+i*120,.2,.12)});for(let j=1;j<=3;j++)at(.5+i*.13+j*.17,()=>roll(q,ar(b+j)));at(1.15+i*.13,()=>s.classList.remove('pop'))});at(1.5,()=>state='end')}

/* ---------- input ---------- */
let ptr=null;const uAt=x=>{const r=scr.getBoundingClientRect();return((x-r.left)/r.width-.5)*VW/(PW*pose.ps)+.5};
const dot=$('dot'),dotAt=(x,y,o)=>{dot.style.transform=`translate(${x}px,${y}px)`;dot.style.opacity=o};
scr.addEventListener('pointerdown',e=>{if(auto)return;if(e.target.closest('button'))return;if(state==='pack'||state==='tear'){try{scr.setPointerCapture(e.pointerId)}catch{}ptr={x:e.clientX,b:tearTo,abs:uAt(e.clientX)<.35};startTear()}});
scr.addEventListener('pointermove',e=>{if(!ptr||state!=='tear')return;const u=uAt(e.clientX);const v=ptr.abs?u:ptr.b+Math.abs(e.clientX-ptr.x)/scr.clientWidth*1.9;if(v>tearTo+.02)A.noise(.09,2200+Math.random()*1500,1500,.16);tearTo=clamp(Math.max(tearTo,v),0,1.02)});
const up=()=>ptr=null;scr.addEventListener('pointerup',up);scr.addEventListener('pointercancel',up);
$('back').onclick=()=>{if(!auto&&state==='card')next($('back'))};
$('go').onclick=()=>{if(!auto)toUpgrade()};
const H=$('hold'),hd=()=>{if(state==='ready'){holding=true;H.classList.add('dn');A.tone(80,420,HOLD,.14,'sawtooth')}},hu=()=>{holding=false;H.classList.remove('dn')};
H.addEventListener('pointerdown',e=>{if(!auto){try{H.setPointerCapture(e.pointerId)}catch{}hd()}});for(const k of['pointerup','pointercancel'])H.addEventListener(k,()=>{if(!auto)hu()});H.addEventListener('contextmenu',e=>e.preventDefault());
H.addEventListener('click',()=>{if(state==='end'&&!auto)next($('hold'))});
{let z;const wake=()=>{document.body.classList.add('awake');clearTimeout(z);z=setTimeout(()=>document.body.classList.remove('awake'),2200)};addEventListener('pointermove',wake);addEventListener('focusin',wake)}
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='l'&&!e.metaKey&&!e.ctrlKey&&!e.altKey)setLang(lang==='en'?'ar':'en');const kk={d:'demo',r:'rst',s:'snd'}[e.key.toLowerCase()];if(kk&&!e.metaKey&&!e.ctrlKey&&!e.altKey)$(kk).click();if(e.key==='ArrowRight')pick(cur+1);if(e.key==='ArrowLeft')pick(cur-1);if(e.key==='h'||e.key==='H')document.body.classList.toggle('clean');
 if((e.key===' '||e.key==='Enter')&&!e.repeat&&!auto){if(e.target===H)hd();else if(state==='pack'&&!e.target.closest('button')){startTear();tw(.8,p=>tearTo=Math.max(tearTo,p*1.02),io,.3)}}});addEventListener('keyup',e=>{if(!auto&&(e.key===' '||e.key==='Enter'))hu()});
/* self playing take for screen recording */
let auto=false;function demo(){reset();auto=true;const w=()=>scr.clientWidth,h=()=>scr.clientHeight,X=u=>((u-.5)*PW*1.1/VW+.5)*w(),Y=()=>h()*(.5-(-.35+(TL-.5)*PH*1.1)/VH);
 at(1.5,startTear);tw(.3,p=>dotAt(X(-.04),Y(),p),out,1.6);tw(.95,p=>{tearTo=Math.max(tearTo,p*1.02);dotAt(X(p),Y()-4*p,1)},t=>t<.5?2*t*t:1-((-2*t+2)**2)/2,2);at(3,()=>dot.style.opacity=0);}
function demoEnd(){const w=()=>scr.clientWidth,h=()=>scr.clientHeight,c=2.85;at(c,()=>dotAt(w()/2,h()*.831,1));at(c+.05,()=>{goP.tx=goP.ty=0;goP.t=1});at(c+.5,()=>goP.t=0);at(c+.25,()=>{dot.style.opacity=0;toUpgrade()});at(c+2,()=>{dotAt(w()/2,h()*.895,1);hoP.tx=hoP.ty=0;hoP.t=1;hd()});at(c+2+HOLD+.15,()=>{dot.style.opacity=0;hoP.t=0});at(c+2+HOLD+4.5,()=>{auto=false;wave($('hold'),{col:SET[(cur+1)%SET.length].col});wear(cur+1);demo()})}
$('demo').onclick=()=>{demo();$('demo').blur()};$('rst').onclick=()=>{auto=false;dot.style.opacity=0;hu();reset()};
for(const b of $('lang').querySelectorAll('button'))b.onclick=()=>setLang(b.dataset.l);letterAll($('lang'));
$('snd').onclick=e=>{snd=!snd;if(snd)A.on();const b=e.currentTarget;b.classList.toggle('on',snd);b.setAttribute('aria-pressed',snd);b.title=snd?'Sound on (S)':'Sound off (S)'};

/* ---------- frame ---------- */
const q0=new T.Quaternion(),v1=new T.Vector3(),v2=new T.Vector3(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches?.25:1;
let crWas=0,idleK=1,liveK=0,tearV=0;
let dune=null;
function step(dt){waveStep(dt);if(calm===1)dune?.step(dt,state==='ready'?holdP*holdP:0);if(waiting&&calm===1)pose.cr+=dt*1.5;W+=dt;U.t.value=W;run(dt);syncPanels(dt);
 {const n=Math.max(1,Math.ceil(dt*180)),e=dt/n,was=tear;for(let i=0;i<n;i++){tearV+=(620*(tearTo-tear)-50*tearV)*e;tear+=tearV*e}if(state==='tear'&&tear>was&&tear<1){leak+=(tear-was)*620;const y=(TL-.5)*PH*pose.ps+pack.position.y;for(;leak>1;leak--){const q=Math.random();grain((tear-.5-q*q*.10)*PW*pose.ps,y-.02,.30,(Math.random()-.5)*.10+.12,-Math.random()*.12,.12+Math.random()*.12,0,3,Math.random()*dt)}}}U.tear.value=tear;if(state==='tear'){U.beam.value=.55*clamp(tear*4);U.glow.value=.25*tear;if(tearTo>.95&&tear>.93)open()}
 if(state==='ready'){holdP=clamp(holdP+(holding?dt/HOLD:-dt*1.4));const e=holdP;U.charge.value=sst(0,.1,e);U.scan.value=mix(-1.6,2.2,e);U.trail.value=e*1.15;RW.let.value=0;U.edge.value=mix(.3,1.45,e);shake=.018*e;num.material.uniforms.o.value=.75-.3*U.charge.value;if(e>=1)finish()}
 const fx=Math.sin(W*1.1)*calm,fy=Math.sin(W*1.5)*calm,ease=(k,to,v)=>k+(to-k)*(1-Math.exp(-dt*v));idleK=ease(idleK,state==='pack'?1:.25,3.5);liveK=ease(liveK,state==='card'?1:0,3);const idle=idleK;
 pack.position.set(pose.px,pose.py+fy*.05*idle,pose.pz);pack.rotation.set(pose.prx+fy*.03*idle,pose.pry+fx*.13*idle,-.015+fx*.012);pack.scale.setScalar(pose.ps);mouth.visible=U.open.value>.02;mouth.scale.set(PW/2*.91,.47*U.open.value+.01,1);
 const live=liveK;card.position.set(0,pose.cy+fy*.03*pose.em,0);card.rotation.set(live*fy*.05,pose.cr+live*fx*.2,pose.cz);
 if(pose.em<1){const e=pose.em,a=pack.rotation.x,py=pose.fb+fy*.05*idle;v1.set(0,py+Math.cos(a)*pose.sl,Math.sin(a)*pose.sl);card.position.lerp(v1,1-e);card.rotation.x+=a*(1-e);card.rotation.y+=pack.rotation.y*(1-e)}
 U.mouthY.value=pose.em<1&&card.visible?((TL-.5)*PH*pose.ps+SANDY*pose.ps-pose.sl-pose.fl)/pose.cs-pose.em*2.4:-9;const o=pose.out;card.scale.setScalar(pose.cs*(1-o*.15));
 if(o>0){card.position.z=-o*7;card.position.y-=o*2.5;if(o>.98)card.visible=false}
 // the guardian lives on the card first, then steps out of it
 card.updateMatrixWorld();v1.set(0,sculpt[cur]?.0:-.27,.1).applyMatrix4(card.matrixWorld);v2.set(0,.92+fy*.015,.2);const gl=sculpt[cur],cs=(gl?.585:.73)*pose.cs;hero.position.copy(v1).lerp(v2,o);hero.quaternion.copy(card.quaternion).slerp(q0.setFromEuler(new T.Euler(0,fx*.13,0)),o);
 const hs=mix(cs,gl?.95:1.03,o)*pose.hs2;hero.scale.set(hs,hs,hs*mix(gl?.36:.55,1,o));if(gl){gl.position.z=mix(1.17,.1,o);joints(dt,o);hero.position.y+=J.up.x*o;{const m=MODEL[G().sculpt];gl.userData.halo.position.set(...m.disc);if(!m.still)bendHead(gl.userData.halo.position,m.piv);gl.position.x=mix(m.xc??0,m.x??0,o);gl.position.y=GY-GTOP*GK+mix(m.yc??0,m.y??0,o);gl.scale.setScalar(GK*mix(m.kc??1,m.k??1,o))}};if(state!=='pack'&&state!=='tear'&&pose.cr<.1&&U.lit.value===0)hero.visible=false;else if(card.visible||o)hero.visible=U.lit.value>.01;
 const hd=hero.userData.head;hd.rotation.set(fy*.02+U.charge.value*-.06,fx*.07*o,0);const gm=gl?MODEL[G().sculpt]:{};U.cut.value=mix(gm.cut?.[0]??(gl?-1.2:-.75),gm.cut?.[1]??-1.72,o);U.mst.value=gm.mist??.75;U.fade.value=1-o;U.rng.value=mix(gm.rng?.[0]??(gl?1.25:.95),gm.rng?.[1]??(gl?1.2:.8),o);hero.updateMatrixWorld();U.inv.value.copy(hero.matrixWorld).invert();
 trails.position.set(0,mix(card.position.y,.9,o),0);trails.scale.setScalar(mix(.95,1.12,o));{const v=Math.min(9,Math.abs(pose.cr-crWas)/Math.max(dt,.004));crWas=pose.cr;const e=state==='ready'?holdP:0;RW.gust.value+=((clamp(v/7)*(1-o)+e*.35)-RW.gust.value)*(1-Math.exp(-dt*3.2));const u=RW.gust.value;RW.ph.value-=dt*(.75+2.3*u);RW.rise.value+=dt*(.10+.16*u);trails.rotation.z=.10*Math.sin(W*.6);trails.rotation.x=.12+.05*Math.sin(W*.8);trails.visible=U.trail.value>.003}
 S.environmentRotation.y=fx*.35+pose.cr*.25;S.environmentRotation.x=fy*.12;
 cam.position.x=(calm<1?0:shake)*.55*(Math.sin(W*43)+.6*Math.sin(W*71+1));cam.position.y=(calm<1?0:shake)*.55*(Math.sin(W*51+2)+.6*Math.sin(W*64));
 for(let i=0;i<NS;i++){const p=sp[i];if(p.l>0){p.l-=dt;p.b-=4.5*dt;p.a*=1-1.5*dt;p.b*=1-.8*dt;p.x+=p.a*dt;p.y+=p.b*dt;const v=Math.hypot(p.a,p.b);M.position.set(p.x,p.y,p.z);M.rotation.z=Math.atan2(p.b,p.a);const k=clamp(p.l/p.m*2)*.013*p.s;M.scale.set(k*(2+v*.9),k,1)}else M.scale.setScalar(0);M.updateMatrix();spM.setMatrixAt(i,M.matrix)}spM.instanceMatrix.needsUpdate=true;air(W*calm);sand(dt);
 const wt=state==='pack'?1:state==='tear'?.8:0;U.wall.value+=(wt-U.wall.value)*(1-Math.exp(-dt*(wt?3.2:2.4)));wall.visible=U.wall.value>.004;wall.position.x=-fx*.10;wall.rotation.y=fx*.03}

// draw everything once off the clock, so nothing has to be prepared in the middle of the show
function warm(){const v=[];S.traverse(o=>{v.push([o,o.visible]);o.visible=true});const w=wallU.m.value;for(let i=0;i<4;i++){{const a=arts[lang][i];if(a){R.initTexture(a.map);R.initTexture(a.nor)}}if(wallT[i])R.initTexture(wallT[i])}const we=waveP.enabled;waveP.enabled=waveP.grab=true;comp.render();waveP.enabled=we;v.forEach(([o,b])=>o.visible=b);wallU.m.value=w;comp.render()}
async function boot(){
 try{await Promise.race([Promise.all(['700 30px Thm','400 20px Thm','700 20px Thm'].map(f=>document.fonts.load(f,'حراس ٨'))),new Promise(r=>setTimeout(r,4000))])}catch{}
 const art=getArt(2);const bf=foil(art,0,1),bb=foil(art,0,-1);strip=[foil(art,1,1),foil(art,1,-1)];
 // the same back wall once more, drawn only where the card stands in front of it: that is how it shows through the glass
 const through=foil(art,0,-1);{const m=through.material,own=m.onBeforeCompile;m.transparent=true;m.opacity=.5;m.depthFunc=T.GreaterDepth;m.depthWrite=false;m.onBeforeCompile=(q,g)=>{own(q,g);q.fragmentShader=q.fragmentShader.replace('#include <clipping_planes_fragment>','if(vP.y<line(vP.x)-.040||u_glow<.02)discard;\n#include <clipping_planes_fragment>')};m.customProgramCacheKey=()=>'foilseen';through.renderOrder=3}
 foils=[bf,bb,through,...strip];pack.add(bb,bf,through,...strip,mouth,beams);wear(2);words();
 new ResizeObserver(size).observe(scr);size();$('msg').remove();reset();
 for(const i of[0,1,3])setTimeout(()=>{if(state!=='pack')return;const a=getArt(i);wallT[i]??=wallArt(i);R.initTexture(a.map);R.initTexture(a.nor);R.initTexture(wallT[i])},900+i*450);
 window.__app={setLang,sculpt,step,wear,pick,draw:()=>comp.render(),demo,reset,U,pose,get state(){return state}};
 warm();try{dune=dunes($('stage'),$('phone'),desert)}catch(e){console.error(e)}
 if(location.hash.startsWith('#still'))return;
 let l=performance.now(),dS=1/60,avg=16,seen=0;const lowest=Math.min(devicePixelRatio,1.25);R.setAnimationLoop(n=>{const ms=n-l;l=n;const d=Math.min(.05,ms/1000);dS=Math.abs(d-dS)<.009?dS+(d-dS)*.2:d;step(dS);comp.render();
  // too heavy for this screen: soften the resolution a little rather than drop frames
  if(ms<120){avg+=(ms-avg)*.06;if(++seen>50&&ready(cur)&&wv.t<0&&avg>22&&R.getPixelRatio()>lowest){R.setPixelRatio(Math.max(lowest,R.getPixelRatio()*.82));size();dune?.lighter();seen=0;avg=16}}})}
boot().catch(e=>{console.error(e);const m=$('msg');if(m)m.textContent='This device could not start 3D graphics. Try another browser.'});
})();
