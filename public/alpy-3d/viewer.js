import { terrain } from './terrain.js'
if (window.parent !== window) document.documentElement.classList.add('embedded')
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],cvs=$('#v'),pins=$('#pins'),rad=Math.PI/180;
const state={k:'D',mode:'T',view:0,track:true,iso:false,label:true,pos:1,play:false,spin:false,zoom:1,pan:[0,0],yaw:0,tilt:28};
const data={
 D:{slug:'dufourspitze',tracks:['ascent'],w:6000,h:4000,base:2500,nx:601,ny:401,range:'Monte Rosa',name:'Dufourspitze',alt:4634,coords:'45,9369° N   7,8667° E',views:[[-161,23,'Od lodowca'],[72,22,'Od Włoch'],[0,90,'Z góry']],pins:[[4405,2655,4634,'Dufourspitze'],[342,446,2883,'Monte Rosa Hütte'],[4649,2085,4608,'Nordend'],[4765,3177,4563,'Zumsteinspitze']]},
 M:{slug:'matterhorn',tracks:[],w:4000,h:3000,base:2520,nx:481,ny:361,range:'Monte Cervino',name:'Matterhorn',alt:4478,coords:'45,9764° N   7,6586° E',views:[[131,23,'Od Zermatt'],[-15,18,'Od Włoch'],[0,90,'Z góry']],pins:[[1999,1497,4478,'Matterhorn'],[3424,852,3260,'Hörnlihütte']]},
 ...terrain
};
let path, trackId, loadId=0
const hash=location.hash.slice(1)
const keys=Object.keys(data)
const initial=keys.find(k=>(data[k].slug || k)===hash || (k==='gerlach' && data[k].tracks.includes(hash))) || 'D'
const swiss=k=>k==='D'||k==='M'
const credit=$('#credits').innerHTML, footer=$('footer').innerHTML
const demCredit='<a href="https://registry.opendata.aws/copernicus-dem/" target="_blank" rel="noopener">Copernicus DEM GLO-30</a> · <a href="https://registry.opendata.aws/sentinel-2-l2a-cogs/" target="_blank" rel="noopener">Sentinel-2</a><details><summary>Źródła i prawa do danych</summary><p>Contains modified Copernicus Sentinel data 2024.</p><p>produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</p><p>Położenie szczytów © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> (ODbL).</p></details>'
for (const k of keys) {
  const button=document.createElement('button')
  button.dataset.k=k
  button.textContent=data[k].name
  $('nav').append(button)
  $('#peak').add(new Option(data[k].name,k))
}
async function resource(url) {
  const response = await fetch(new URL(url,import.meta.url))
  if (!response.ok) throw new Error('Nie udało się wczytać ' + url)
  return response
}

async function heights(k) {
  const response = await resource(k + '.bin')
  const bytes = await response.arrayBuffer()
  if (bytes.byteLength !== data[k].nx * data[k].ny * 2) throw new Error('Niepełny model terenu')
  return new Uint16Array(bytes)
}


const images={},promises={},clamp=(x,l,h)=>Math.max(l,Math.min(x,h)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const value=x=>Math.round(x).toLocaleString('fr-FR').replace(/\s/g,' ')+' m';
const on=(el,b)=>el.setAttribute('aria-pressed',String(!!b));
let draw,ready=false,anim=0,last=0,motion=0,unavailable=false;
function view(samples){
 let w=cvs.clientWidth,h=cvs.clientHeight;if(!w||!h)return;
 let a=state.yaw*rad,b=state.tilt*rad,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
 let X=[ca,sa,0],Y=[-sa*sb,ca*sb,cb],Cam=[sa*cb,-ca*cb,sb];
 let l=Infinity,r=-Infinity,t=-Infinity,d=Infinity;
 for(let p of samples){
  let x=dot(X,p),y=dot(Y,p);l=Math.min(l,x);r=Math.max(r,x);t=Math.max(t,y);d=Math.min(d,y)
 }
 let phone=w<=680,top=state.label?48:19,bot=phone?10:17,right=phone?0:54;
 let scale=Math.min((w-right)*(phone?.943:.91)/(r-l), (h-top-bot)*.968/(t-d))*state.zoom;
 let cx=(r+l)/2+(right/2-state.pan[0])/scale,cy=(d+t)/2+((top-bot)/2+state.pan[1])/scale;
 let point=p=>[w/2+(dot(p,X)-cx)*scale,h/2-(dot(p,Y)-cy)*scale];
 return {point,w,h,X,Y,Cam,scale,cx,cy}
}
function updatePins(r){
 let p=data[state.k],a=state.yaw;
 $('#compass').style.transform='rotate('+a+'deg)';$('#compass b').style.transform='rotate('+(-a)+'deg)';
 pins.replaceChildren();
 let rects=[];
 function add(q,name,type){
  let P=[q[0]-p.w/2,p.h/2-q[1],q[2]],[x,y]=r.point(P);
  if(x<0||x>r.w||y<0||y>r.h)return;
  if(type!=='now'){
   for(let j=25;j<7000;j+=27){
    let u=Math.round((q[0]+j*r.Cam[0])/p.w*(p.nx-1)),v=Math.round((q[1]-j*r.Cam[1])/p.h*(p.ny-1));
    if(u<0||v<0||u>=p.nx||v>=p.ny)break;
    if(p.z[v*p.nx+u]*.1>q[2]+j*r.Cam[2]+32)return;
   }
  }
  let box=document.createElement('span');box.className='pin '+type;box.textContent=name;box.style.top=y+'px';box.style.left=x+'px';pins.append(box);
  let u=box.offsetWidth/2,v=box.offsetHeight,shift=clamp(x,u+4,r.w-u-4)-x;
  if(rects.some(([X,Y,U])=>Math.abs(X-x)<U+u+7&&Math.abs(Y-y)<v+27)||y<v+16||(!type&&x>r.w-65&&r.w>680)){box.remove();return}
  rects.push([x,y,u]);
  if(shift){box.style.marginLeft=shift+'px';box.style.setProperty('--shift',-shift+'px')}
 }
 if(path&&state.track&&state.pos<.998){
  let q=at(state.pos);add(q,value(q[2]),'now')
 }
 if(state.label)p.pins.forEach((q,i)=>{
  const point=state.k==='gerlach' && i===1 && path ? path[0] : q
  add(point,q[3],i===0?'summit':'')
 });
}
function at(pos){
 let i=path.findIndex(q=>q[3]>=pos*10000);if(i<1)return i===0?path[0]:path.at(-1);
 let a=path[i-1],b=path[i],f=(pos*10000-a[3])/Math.max(1,b[3]-a[3]);return a.map((v,j)=>v+(b[j]-v)*f);
}
function engine(){
 const g=cvs.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'default'});
 if(!g)throw new Error('WebGL 2');
 let program=g.createProgram();
 function compile(type,src){
  let s=g.createShader(type);g.shaderSource(s,src.trim());g.compileShader(s);
  if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));
  g.attachShader(program,s)
 }
 compile(g.VERTEX_SHADER,`#version 300 es
precision highp float;
layout(location=0) in vec3 p;
layout(location=1) in float kind;
uniform vec3 X,Y,Cam;
uniform vec2 center,span;
out vec3 pos;
flat out float side;
void main(){
 pos=p;
 side=kind;
 gl_Position=vec4((vec2(dot(X,p),dot(Y,p))-center)/span,-dot(Cam,p)/13500.,1.);
}
`);compile(g.FRAGMENT_SHADER,`#version 300 es
precision highp float;
in vec3 pos;
flat in float side;
uniform vec2 size;
uniform sampler2D hills,surface,road;
uniform bool iso,route;
uniform float mark,base;
uniform int mode;
out vec4 outColor;
float contour(float stepSize,float width){
 float f=pos.z/stepSize;
 float d=abs(fract(f+.5)-.5);
 float w=clamp(fwidth(f)*width,.0008,.28);
 return 1.-smoothstep(.2*w,1.05*w,d);
}
void main(){
 vec2 uv=vec2(pos.x,-pos.y)/size+.5;
 if(side>.5){
   float dist=pos.z-base;
   vec3 col=mix(vec3(.091,.081,.075),vec3(.317,.286,.247),clamp(dist/1700.,.0,1.));
   col*=side<2.?1.05:.79;
   col+=vec3(.042,.039,.037)*contour(100.,.64);
   if(dist<45.) col=vec3(.10,.091,.084);
   if(dist>43. && dist<55.) col=vec3(.79,.65,.42);
   outColor=vec4(col,1.);return;
 }
 vec3 t=texture(surface,uv).rgb;
 float l=texture(hills,uv).r;
 vec3 col;
 if(mode==0){
   col=pow(max(t,vec3(0)),vec3(.90))*(.65+.44*l);
   col=mix(vec3(.055,.078,.099),col,1.035);
   col+=vec3(.015,.02,.036)*(1.-l);
 }else if(mode==1){
   col=mix(vec3(.119,.155,.19),vec3(1.,.951,.84),smoothstep(.04,1.,l));
 }else{
   col=t*(.54+.62*l);
   if(mode==3)col*=vec3(1.,.953,.826);
 }
 if(iso){
   float line=contour(100.,.9);
   float major=contour(500.,1.4);
   vec3 ink=mode<=1?mix(vec3(.26,.13,.03),vec3(1.,.795,.432),1.-smoothstep(.32,.68,dot(col,vec3(.333)))):vec3(.42,.12,.02);
   col=mix(col,ink,.68*max(line,major));
 }
 if(route){
   vec4 r=texture(road,uv);
   vec3 path=mix(vec3(.81,.248,.085),vec3(.93,.88,.76),step(mark+.0015,r.r/max(r.a,.0001)));
   col=mix(col,vec3(.17,.05,.01),.68*r.a);
   col=mix(col,path,clamp(r.g*1.25,0.,1.));
   col+=vec3(.16,.109,.04)*r.b;
 }
 outColor=vec4(col,1.);
}
`);g.linkProgram(program);
 if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program));
 g.useProgram(program);g.enable(g.DEPTH_TEST);g.clearColor(0,0,0,0);
 const loc={},u=name=>loc[name]??(loc[name]=g.getUniformLocation(program,name)),i=(name,x)=>g.uniform1i(u(name),x),f=(name,x)=>g.uniform1f(u(name),x);
 const T=g.TEXTURE_2D,cache={},buffers={};
 const soft=(function(){let info=g.getExtension('WEBGL_debug_renderer_info');return info&&/SwiftShader|llvmpipe/.test(g.getParameter(info.UNMASKED_RENDERER_WEBGL))})();
 function tex(key,src){
  if(cache[key])return cache[key];
  const t=g.createTexture();g.bindTexture(T,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,key==='route');
  g.texImage2D(T,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);
  g.generateMipmap(T);g.texParameteri(T,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(T,g.TEXTURE_MAG_FILTER,g.LINEAR);
  g.texParameteri(T,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(T,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  const an=g.getExtension('EXT_texture_filter_anisotropic');
  if(an&&!soft)g.texParameterf(T,an.TEXTURE_MAX_ANISOTROPY_EXT,4);
  return cache[key]=t;
 }
 function routeCanvas(){
  const c=document.createElement('canvas');c.width=innerWidth<=850?1800:3000;const p=data[state.k];c.height=Math.round(c.width*p.h/p.w);
  if(c.height>3000){c.width=Math.round(3000*p.w/p.h);c.height=3000}
  let ctx=c.getContext('2d');ctx.scale(c.width/p.w,c.height/p.h);ctx.lineJoin='round';ctx.lineCap='round';
  for(let [wid,rgb] of [[48,'0,0'],[31,'255,0'],[13,'255,255']]){
   ctx.lineWidth=wid*Math.min(1,p.w/6000);
   for(let j=1;j<path.length;j++){
    ctx.strokeStyle='rgb('+Math.round(path[j][3]*.0255)+','+rgb+')';
    ctx.beginPath();ctx.moveTo(path[j-1][0],path[j-1][1]);ctx.lineTo(path[j][0],path[j][1]);ctx.stroke()
   }
  }return c
 }
 let routeTex, drawnTrack, currentLayer;
 function mesh(p){
  // Allocate the grid and the four side walls once, without temporary JS arrays.
  const {w,h,nx,ny,z}=p, samples=[];
  const v=new Float32Array(4*(nx*ny+4*(nx+ny)));
  const ind=new Uint32Array(6*((nx-1)*(ny-1)+2*(nx+ny-2)));
  let vertex=0, index=0;
  function point(x,y,h,side){ v[vertex++]=x;v[vertex++]=y;v[vertex++]=h;v[vertex++]=side }
  function triangles(a,b,c,d,e,f){ ind[index++]=a;ind[index++]=b;ind[index++]=c;ind[index++]=d;ind[index++]=e;ind[index++]=f }
  for(let j=0;j<ny;j++)for(let a=0;a<nx;a++){
   let n=j*nx+a,x=(a/(nx-1)-.5)*w,y=(.5-j/(ny-1))*h;
   point(x,y,z[n]*.1,0);
   if(!(a%8||j%8))samples.push([x,y,z[n]*.1]);
   if(a<nx-1&&j<ny-1){
    if(Math.abs(z[n]-z[n+nx+1])<Math.abs(z[n+1]-z[n+nx]))triangles(n,n+nx,n+nx+1,n,n+nx+1,n+1);
    else triangles(n,n+nx,n+1,n+1,n+nx,n+nx+1)
   }
  }
  function wall(offset,count,step,id){
   for(let j=0;j<count;j++){
    let j0=(offset+j*step)*4,b=vertex/4;point(v[j0],v[j0+1],v[j0+2],id);point(v[j0],v[j0+1],p.base,id);
    if(j)triangles(b-2,b-1,b,b,b-1,b+1);
    if(j===0||j===count-1)samples.push([v[j0],v[j0+1],p.base]);
   }
  }
  wall(0,nx,1,1);wall((ny-1)*nx,nx,1,1);wall(0,ny,nx,2);wall(nx-1,ny,nx,2);
  let vao=g.createVertexArray();g.bindVertexArray(vao);
  function buf(target,data){g.bindBuffer(target,g.createBuffer());g.bufferData(target,data,g.STATIC_DRAW)}
  buf(g.ARRAY_BUFFER,v);buf(g.ELEMENT_ARRAY_BUFFER,ind);
  g.vertexAttribPointer(0,3,g.FLOAT,false,16,0);g.enableVertexAttribArray(0);g.vertexAttribPointer(1,1,g.FLOAT,false,16,12);g.enableVertexAttribArray(1);
  g.bindVertexArray(null);return {vao,count:ind.length,samples}
 }
 function bind(tex,name,n){g.activeTexture(g.TEXTURE0+n);g.bindTexture(T,tex);i(name,n)}
 return function draw(active){
  let k=state.k,p=data[k],m=buffers[k]??(buffers[k]=mesh(p)),r=view(m.samples);
  if(!r)return;
  const {w,h,X,Y,Cam,scale,cx,cy}=r;
  let res=Math.min(devicePixelRatio||1,2.4,2450/w,1950/h);
  if(active)res=Math.min(res,(soft?590:1510)/w,(soft?430:1150)/h);
  let W=Math.round(w*res),H=Math.round(h*res);
  if(cvs.width!==W||cvs.height!==H){cvs.width=W;cvs.height=H}
  g.viewport(0,0,W,H);g.clear(g.DEPTH_BUFFER_BIT|g.COLOR_BUFFER_BIT);
  g.uniform3fv(u('X'),X);g.uniform3fv(u('Y'),Y);g.uniform3fv(u('Cam'),Cam);
  g.uniform2f(u('center'),cx,cy);g.uniform2f(u('span'),w/(2*scale),h/(2*scale));g.uniform2f(u('size'),p.w,p.h);f('base',p.base);
  let mode=images[k+state.mode]?state.mode:'H';
  // Keep only the active surface, its hillshade and the GPS overlay on the GPU.
  if(currentLayer!==k+mode){
   currentLayer=k+mode;
   for(const key of Object.keys(cache)){
    if(key===currentLayer || key===k+'H' || key==='route')continue;
    g.deleteTexture(cache[key]);
    delete cache[key];
    delete images[key];
    delete promises[key]
   }
  }
  const a=tex(k+'H',images[k+'H']),b=tex(k+mode,images[k+mode]);
  if (drawnTrack!==trackId) {
    if(routeTex){ g.deleteTexture(routeTex); delete cache.route }
    drawnTrack=trackId
    routeTex=path ? tex('route',routeCanvas()) : null
  }
  bind(a,'hills',0);bind(b,'surface',1);
  bind(routeTex || a,'road',2);
  i('mode',!swiss(k)&&mode==='S'?2:'THNS'.indexOf(mode));i('iso',state.iso);i('route',state.track&&!!path);f('mark',state.pos);
  g.bindVertexArray(m.vao);g.drawElements(g.TRIANGLES,m.count,g.UNSIGNED_INT,0);g.bindVertexArray(null);
  updatePins(r)
 }
}

cvs.addEventListener('webglcontextlost',()=>fallback());
function setPos(p){
 state.pos=clamp(p,0,1);$('#seek').value=state.pos*1000;$('#seek').style.setProperty('--part',(100*state.pos)+'%');
 const height=value(state.pos===1||!path?data[state.k].alt:at(state.pos)[2]);
 $('#ele').textContent=height;
 $('#seek').setAttribute('aria-valuetext',Math.round(100*state.pos)+'%, '+height);
}
function play(b){state.play=b;$('#go use').setAttribute('href',b?'#pause':'#play');$('#go').setAttribute('aria-label',b?'Wstrzymaj':'Odtwórz podejście');$('#go').title=b?'Wstrzymaj':'Odtwórz podejście';request()}
function spin(b){state.spin=b;on($('#spinBtn'),b);request()}
function tick(t){
 anim=0;let dt=last?Math.min(t-last,180):0;last=t;
 if(state.spin)state.yaw+=dt*.012;
 if(state.play){setPos(state.pos+dt/26000);if(state.pos>=1)play(false)}
 let active=state.spin||state.play||t<motion;
 if(ready)draw(active);
 if(active)request();else last=0;
}
function request(moving=false){if(moving)motion=performance.now()+165;if(!anim)anim=requestAnimationFrame(tick)}
function reset(v=0){
 spin(false);state.view=v;
 [state.yaw,state.tilt]=data[state.k].views[v];state.zoom=1;state.pan=[0,0];activeView(v);request();
}
function activeView(v){all('[data-view]').forEach((q,n)=>on(q,v===n))}
const notes={T:'Zdjęcie lotnicze SWISSIMAGE na modelu terenu swissALTI3D.',H:'Cieniowana rzeźba terenu. Skala pionowa i pozioma są takie same.',N:'Szwajcarska mapa topograficzna w skali źródłowej 1 : 25 000.',S:'Atlas Siegfrieda (stan na 1900 r.) na współczesnym terenie. Dawne lodowce miały inny zasięg.'};
function texture(code){
 if(!promises[code])promises[code]=(async()=>{let img=new Image();img.src=new URL(code+'.webp',import.meta.url);await img.decode();images[code]=img})();
 return promises[code]
}
const originalLayers=all('[data-mode]').map(el=>el.textContent)
const localLayers=['Satelita','Relief','Wysokość','Nachylenie']
const configureLayers=(k,mode)=>{
  const p=data[k],legend=$('#scale')
  const info={
    T:'Zdjęcie satelitarne Sentinel-2 · '+p.date+'.',
    H:'Rzeźba terenu w świetle z północnego zachodu. Skala pionowa i pozioma są takie same.',
    N:'Kolor pokazuje wysokość terenu nad poziomem morza.',
    S:'Nachylenie powierzchni w modelu terenu. Wartości są przybliżone.'
  }
  $('#note').textContent=swiss(k)?notes[mode]:info[mode]
  legend.hidden=swiss(k)||!['N','S'].includes(mode)
  if(!legend.hidden) {
    const slope=mode==='S'
    legend.firstElementChild.textContent=slope?'0°':value(p.base+100)
    legend.lastElementChild.textContent=slope?'90°':value(p.alt)
    legend.style.setProperty('--ramp',slope?'linear-gradient(to right,#2c485d,#377880 16.7%,#b7ba83 33.3%,#efa651 50%,#c14d31 66.7%,#621f35)':'linear-gradient(to right,#2e5854,#759170 32%,#cbb98a 62%,#b3906f 85%,#fff6e0)')
  }
}
async function changeMode(mode){
 state.mode=mode;all('[data-mode]').forEach(q=>on(q,q.dataset.mode===mode));configureLayers(state.k,mode);
 if(unavailable)return;
 const k=state.k;
 try { await texture(k+mode) } catch (error) { if(k===state.k && state.mode===mode)throw error }
 request()
}
function ui(){
 for(let n of ['track','label','iso'])on($('#'+n),state[n]);
 const p=data[state.k], show=state.track && !!trackId
 $('#player').hidden=!show;$('#stage').classList.toggle('relaxed',!show)
 $('#track').hidden=!trackId
 $('#extent').textContent=[p.w,p.h].map(v=>(v/1000).toLocaleString('pl-PL')).join(' × ')+' km'
 request()
}
const defaultGuide=$('#guide').textContent
const ascentTitle=$('#leg').innerHTML
const defaultEle=$('#ele').title
function describe(k) {
 const p=data[k],original=swiss(k)
 $('#peak').value=k
 $('.sub').textContent=(original?'Alpy Pennińskie':p.range)+'  /  3D'
 $('#credits').innerHTML=original?credit:demCredit
 $('footer').innerHTML=original?footer:demCredit
 $('#attribution').textContent=original?'© swisstopo':'Copernicus'
 $('#guide').hidden=!trackId
 $('#guide').textContent=original?defaultGuide:'Odtwarzanie według dystansu GPS. Model o rozdzielczości ok. 30 m wygładza granie. Na końcu podaję wysokość szczytu. Ślad nie służy do nawigacji.'
 $('#track-label').textContent=k==='D'?'Ślad wejścia · dzień 2':k==='rysy'?'Ślad od Ganku':'Ślad podejścia'
 $('#passes').hidden=k!=='gerlach'
 for (const el of all('[data-pass]')) on(el,el.dataset.pass===trackId)
 $('#leg').innerHTML=k==='D'?ascentTitle:k==='rysy'?'Ganek <span>→</span> Wysoka <span>→</span> Rysy':k==='gerlach'?'Gerlach · '+$('#passes [aria-pressed=true]').textContent.toLowerCase():'Start GPS <span>→</span> '+p.name
 $('#ele').title=original?defaultEle:'Wysokość z modelu Copernicus DEM. Na końcu podano wysokość szczytu.'
 all('[data-k]').forEach(el=>on(el,el.dataset.k===k))
 $('h1').textContent=p.name;$('#range').textContent=p.range;$('#height').textContent=value(p.alt);$('#coords').textContent=p.coords
 all('[data-view]').forEach((q,n)=>q.textContent=p.views[n][2])
 all('[data-mode]').forEach((q,n)=>{
   q.textContent=(original?originalLayers:localLayers)[n]
   q.style.setProperty('--img','url('+new URL(k+q.dataset.mode+'-thumb.webp',import.meta.url)+')')
 })
}
async function change(k,selected){
 const current=++loadId, p=data[k], same=state.k===k&&ready
 ready=false
 if(swiss(state.k)!==swiss(k) && ['N','S'].includes(state.mode))state.mode='T'
 state.k=k;play(false);$('#seek').disabled=$('#go').disabled=true
 trackId=p.tracks.includes(selected)?selected:p.tracks[0]
 path=null
 if(selected)state.track=true
 describe(k)
 if(!same)reset()
 setPos(1);ui();pins.replaceChildren()
 if(unavailable)return fallback()
 $('#loading').hidden=false
 if(!draw)draw=engine()
 const height=p.z?null:heights(k).then(z=>p.z=z)
 const ascent=trackId?resource(trackId+'.json').then(r=>r.json()):null
 try {
   const [points]=await Promise.all([ascent,height,texture(k+'H'),changeMode(state.mode)])
   if(current!==loadId||unavailable)return
   path=points
   ready=true;$('#seek').disabled=$('#go').disabled=false
   draw(false);$('#loading').hidden=true
 } catch(error) {if(current===loadId)throw error}
}
function fallback(e){
 unavailable=true;ready=false;play(false);spin(false);$('#loading').hidden=false;
 $('#v').hidden=true;$('#guide').hidden=true;
 $('#loading').textContent='Podgląd statyczny · model 3D wymaga WebGL 2 i dostępu do danych terenu.';$('#loading').style.cssText='inset:auto 0 6px;font-size:12px;text-align:center';
 $('#stage').style.background='url('+new URL((state.k==='gerlach'&&trackId!=='gerlach-zima-2025'?trackId:state.k)+'.jpg',import.meta.url)+') center/contain no-repeat';
 for(let q of all('.opts,.views,#player,#tools,.helper,#compass,#shadow'))q.hidden=true;
 $('#stage').style.inset='10px';pins.replaceChildren()
}
function zoom(d){state.zoom=clamp(state.zoom*d,.62,5);request(true)}
all('[data-k]').forEach(el=>el.onclick=()=>{if(state.k!==el.dataset.k)change(el.dataset.k).catch(fallback)});
all('[data-mode]').forEach(el=>el.onclick=()=>changeMode(el.dataset.mode).catch(fallback));
all('[data-view]').forEach((el,n)=>el.onclick=()=>reset(n));
for(let n of ['track','label','iso'])$('#'+n).onclick=()=>{state[n]=!state[n];if(n==='track'){play(false);setPos(1)}ui()};
$('#go').onclick=()=>{if(!ready)return;if(state.pos>=.999)setPos(0);play(!state.play)};
$('#seek').oninput=e=>{if(!ready)return;play(false);setPos(+e.target.value/1000);request(true)};
$('#spinBtn').onclick=()=>{if(Math.abs(state.tilt-90)<1)state.tilt=42;spin(!state.spin);activeView(-1)};
$('#resetBtn').onclick=()=>{play(false);reset();setPos(1)};
$('#plusBtn').onclick=()=>zoom(1.25);$('#minusBtn').onclick=()=>zoom(.8);
function updateFullscreen() {
 const expanded = !!document.fullscreenElement || document.body.classList.contains('big')
 const button = $('#fullBtn')
 button.title = expanded ? 'Wyjdź z pełnego ekranu' : 'Pełny ekran'
 button.setAttribute('aria-label', button.title)
}
document.addEventListener('fullscreenchange', updateFullscreen)
$('#fullBtn').onclick = async () => {
 if (document.body.classList.contains('big')) {
  document.body.classList.remove('big')
 } else if (document.fullscreenElement) {
  await document.exitFullscreen()
 } else {
  try { await document.documentElement.requestFullscreen() }
  catch { document.body.classList.add('big'); window.scrollTo(0,0) }
 }
 updateFullscreen()
}
const pt=new Map();let start=null;
function touch(){
 let [a,b]=[...pt.values()];if(!a)return null;
 return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:[a[0],a[1],0]
}
cvs.oncontextmenu=e=>e.preventDefault();
cvs.onpointerdown=e=>{spin(false);cvs.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);start=touch()};
cvs.onpointermove=e=>{
 if(!start||!pt.has(e.pointerId))return;pt.set(e.pointerId,[e.clientX,e.clientY]);let a=touch(),dx=a[0]-start[0],dy=a[1]-start[1];
 if(pt.size>1||e.buttons&6||e.shiftKey){
  if(start[2]>5&&a[2]>5)zoom(a[2]/start[2]);
  state.pan[0]=clamp(state.pan[0]+dx,-cvs.clientWidth*state.zoom*.65,cvs.clientWidth*state.zoom*.65);
  state.pan[1]=clamp(state.pan[1]+dy,-cvs.clientHeight*state.zoom*.65,cvs.clientHeight*state.zoom*.65)
 }else{state.yaw-=dx*.38;state.tilt=clamp(state.tilt+dy*.32,4,90);activeView(-1)}
 start=a;request(true)
};
cvs.onpointerup=cvs.onpointercancel=cvs.onlostpointercapture=e=>{pt.delete(e.pointerId);start=touch();request()};
cvs.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-150,150)*.00165))},{passive:false});
cvs.onkeydown=e=>{
 let a={'ArrowLeft':[-8,0],'ArrowRight':[8,0],'ArrowUp':[0,6],'ArrowDown':[0,-6]}[e.key];
 if(a){e.preventDefault();spin(false);state.yaw+=a[0];state.tilt=clamp(state.tilt+a[1],4,90);activeView(-1);request(true)}
 if(e.key==='0')reset();if(e.key==='+'||e.key==='=')zoom(1.25);if(e.key==='-')zoom(.8)
};
new ResizeObserver(()=>{$('#helper').textContent=innerWidth<=850?'Obrót i zoom palcami':'Obracaj myszą  ·  Przesuwaj z Shift  ·  Przybliżaj kółkiem';request()}).observe(cvs);
$('#peak').onchange=event=>change(event.target.value).catch(fallback)
all('[data-pass]').forEach(el=>el.onclick=()=>{
 if(trackId!==el.dataset.pass)change('gerlach',el.dataset.pass).catch(fallback)
})
change(initial,hash).catch(fallback);
if(window.parent!==window){
 addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('big')){e.preventDefault();document.body.classList.remove('big');updateFullscreen();return}
 if(e.key==='Escape'&&!document.fullscreenElement&&/^https?:$/.test(location.protocol))window.parent.postMessage('cz-terrain-close',location.origin)})
}
