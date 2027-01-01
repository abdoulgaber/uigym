/* The desert outside the phone. At rest it is only the picture on the page; while the phone trembles or a pulse
   rolls out of it, this draws the same picture with the sand moving. Units are centimetres of the Blender scene. */
(window.NILE ??= {}).dunes = (() => {
const VS=`#version 300 es
in vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}`;
const LIB=`uniform float T,amp;const vec2 HB=vec2(3.575,7.48);
float R(float t){return t<=0.?-9.:13.*(1.-exp(-1.45*t))+2.2*t;}
float late(float y){return mix(.10,.56,smoothstep(-7.5,7.5,y));}   // the wave inside the phone starts at the button, so the sand starts there too
float h1(float n){return fract(sin(n*127.1)*43758.5453);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D m;uniform vec2 view;uniform vec3 shake;uniform float hold,tm;uniform vec3 gold;${LIB}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=v*view;vec2 q=abs(p)-HB+1.12;float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-1.12;
 vec2 n=normalize(p-clamp(p,-HB+1.12,HB-1.12)+1e-4);float near=clamp(p.y,-7.48,7.48);
 float out_=smoothstep(-.02,.25,sd),e=max(sd,0.);
 float wob=(ns(p*.42+3.)-.5)*1.5+(ns(p*1.3)-.5)*.5,tau=T-late(near),r=R(tau),x=e+wob*smoothstep(0.,2.5,e)-r;
 float fall=amp*exp(-1.15*max(tau,0.))/(1.+e*.05)*smoothstep(0.,.20,tau)*smoothstep(0.,.9,e+.25);
 // one tall ridge, steep in front and long behind, then two smaller ones
 float w=x>0.?.42:.95,g0=exp(-x*x/(w*w)),x1=x+2.3,g1=exp(-x1*x1/.55),x2=x+4.1,g2=exp(-x2*x2/.7);
 float H=(g0+.42*g1+.2*g2)*fall,S=(-2.*x/(w*w)*g0-.42*2.*x1/.55*g1-.2*2.*x2/.7*g2)*fall;
 float env=clamp(H*2.2,0.,1.);
 vec2 mv=n*min(H*.42,e*.5);                                                                                  // carried outward
 vec2 gr=vec2(ns(p*26.+tm*5.),ns(p*26.+40.-tm*5.))-.5;mv+=gr*min(.15*env,e*.4);                              // grains slide past each other on the ridge
 float tr=hold*exp(-e*1.1);mv+=(vec2(h2(floor(p*30.)+floor(tm*26.)),h2(floor(p*30.)+floor(tm*26.)+9.))-.5)*.055*tr;   // and dance beside the trembling phone
 mv*=out_;float k=smoothstep(1.2,0.,sd);mv+=(shake.xy+shake.z*vec2(-p.y,p.x))*k;
 vec2 u=(p-mv)/vec2(21.36,8.9)*.5+.5;vec3 c=texture(m,vec2(u.x,1.-u.y),-.6).rgb;
 float l=-S*dot(n,normalize(vec2(-.62,.78)));                                                      // the same low sun, from the upper left
 c*=1.+out_*clamp(l*.60,-.60,.55);c+=c*gold*out_*(.55*g0+.16*g1)*fall*.72;
 c+=vec3(1.,.8,.45)*out_*step(.985,h2(floor(p*48.)))*env*.30;
 o=vec4(c,1.);}`;
const PV=`#version 300 es
uniform vec2 view;uniform float px,shade;out float al;out float tone;${LIB}
void main(){float i=float(gl_VertexID);float a=h1(i+.3),b=h1(i+7.7),c=h1(i+13.1),d=h1(i+21.9);
 float per=a*44.24;vec2 s,n;if(per<14.96){s=vec2(3.575,per-7.48);n=vec2(1,0);}else if(per<29.92){s=vec2(-3.575,per-22.44);n=vec2(-1,0);}else if(per<37.08){s=vec2(per-33.5,7.48);n=vec2(0,1);}else{s=vec2(per-40.66,-7.48);n=vec2(0,-1);}
 n=normalize(n+vec2(b-.5,c-.5)*.9);float D=.1+13.*pow(d,1.25);float lo=0.,hi=3.;for(int k=0;k<11;k++){float m=(lo+hi)*.5;if(R(m)<D)lo=m;else hi=m;}
 float t=T-late(s.y)-lo-.05*b,f=amp*exp(-.95*lo)*(.35+.9*c*c),V=5.2*f,g=13.,life=2.*V/g;float z=V*t-.5*g*t*t;
 bool on=t>0.&&t<life&&amp>0.;vec2 p=s+n*D+n*t*(1.2+3.4*a)*f;p+=shade>.5?vec2(.62,-.55)*z:vec2(0.,.10)*z;
 gl_Position=on?vec4(p/view,0.,1.):vec4(9.);gl_PointSize=px*(.038+.034*b*b)*(1.+z*.45);al=smoothstep(0.,.05,t)*smoothstep(life,life-.05,t);tone=c;}`;
const PF=`#version 300 es
precision highp float;in float al,tone;out vec4 o;uniform float shade;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=al*smoothstep(1.,.5,r);
 o=shade>.5?vec4(vec3(.10,.05,.01)*.38*a,.38*a):vec4(mix(vec3(.72,.47,.22),vec3(1.,.83,.55),tone)*(1.05-.35*(q.y-q.x*.3))*a,a);}`;
return function dunes(stage,phone,src){
 const cv=document.createElement('canvas');cv.id='dune';cv.setAttribute('aria-hidden','true');const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return null;
 const mk=(a,b)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const c={};return{p,u:n=>c[n]??=gl.getUniformLocation(p,n)}};
 const A=mk(VS,FS),B=mk(PV,PF),bf=gl.createBuffer(),va=gl.createVertexArray(),ve=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 let ready=false,T=-1,amp=0,hold=0,tm=0,shown=false,sc=1;const im=new Image();im.onload=async()=>{try{await im.decode()}catch{}const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);ready=true;draw(0,0,0)};im.src=src;
 stage.prepend(cv);
 function draw(x,y,r){const W=Math.min(innerWidth,stage.clientWidth),H=innerHeight,k=Math.min(devicePixelRatio,1.5)*sc,w=Math.round(W*k),h=Math.round(H*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;cv.style.width=W+'px';cv.style.height=H+'px'}
  const vx=8.9*W/H,cm=H/17.8;gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.useProgram(A.p);gl.bindVertexArray(va);gl.uniform2f(A.u('view'),vx,8.9);gl.uniform1f(A.u('T'),T);gl.uniform1f(A.u('amp'),amp);gl.uniform1f(A.u('hold'),hold);gl.uniform1f(A.u('tm'),tm%60);gl.uniform3f(A.u('shake'),x/cm,-y/cm,-r);gl.uniform3f(A.u('gold'),1,.62,.18);gl.drawArrays(gl.TRIANGLES,0,3);
  if(amp>0){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(B.p);gl.bindVertexArray(ve);gl.uniform2f(B.u('view'),vx,8.9);gl.uniform1f(B.u('T'),T);gl.uniform1f(B.u('amp'),amp);gl.uniform1f(B.u('px'),h/17.8);for(const s of[1,0]){gl.uniform1f(B.u('shade'),s);gl.drawArrays(gl.POINTS,0,9000)}}}
 return{pulse(a=1){T=0;amp=a},rest(){T=-1;amp=0;hold=0},lighter(){sc=Math.max(.6,sc*.8)},
  step(dt,charge){tm+=dt;hold+=(charge-hold)*(1-Math.exp(-dt*9));if(hold<.002&&!charge)hold=0;if(T>=0){T+=dt;if(T>3.4){T=-1;amp=0}}
   const big=innerWidth>620,go=T>=0||hold>0;if(!go){if(shown){shown=false;cv.style.opacity=0;phone.style.transform=''}return}
   // the phone: a tremble that builds while held, one hard knock, then a ringing that dies away
   const u=innerHeight/900,K=T>=0?Math.exp(-T*3.1)*Math.min(1,T*30)*amp:0,a=(hold*1.25+K*6.2)*u,x=a*(.62*Math.sin(tm*151)+.38*Math.sin(tm*97+1)),y=a*(.62*Math.sin(tm*131+2)+.38*Math.sin(tm*83))-(T>=0?7*u*amp*Math.exp(-T*7)*Math.sin(Math.min(T*16,Math.PI)):0),r=a*.0011*Math.sin(tm*113+.5);
   phone.style.transform=`translate(calc(-50% + ${x.toFixed(2)}px),calc(-50% + ${y.toFixed(2)}px)) rotate(${r.toFixed(5)}rad)${big?'':` scale(${(1+(Math.abs(x)+Math.abs(y))*.0062+Math.abs(r)*2.4).toFixed(4)})`}`;   // full screen on a phone: never show an edge
   if(!ready||!big)return;if(!shown){shown=true;cv.style.opacity=1}draw(x,y,r)}}}
})();
