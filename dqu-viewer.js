import {nurseryRow} from './dqu-nursery.js';
import {drawingRatio} from './graphics.js';
// Interactive single-building study. The ride and the study share site,
// surface, facade, fitting and entrance builders. Render only on change.
import * as T from './lib/three.module.min.js';
import * as W from './world.js';
import {fetchAsset} from './loading.js';
import {funingCourt} from './dqu-funing.js';
import {archCourt,threeStoreyD} from './dqu-courts.js';
import {dquSiteIndex} from './dqu-site.js';
import {dquBuilding} from './dqu-elevation.js';
import {makeDquDoors} from './landmarks.js';
import {fittingModels} from './fittings.js';
import {ensureRoundRect} from './canvas-compat.js';

ensureRoundRect();
const byId=id=>document.getElementById(id),canvas=document.querySelector('canvas'),
  stage=document.querySelector('main'),select=byId('record');
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
const small=matchMedia('(pointer:coarse)').matches||navigator.deviceMemory<=4;
const gl=renderer.getContext();
const maxSize=Math.min(renderer.capabilities.maxTextureSize,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.07,190);
const sun=new T.DirectionalLight(),sky=new T.HemisphereLight(),fill=new T.DirectionalLight(),
  lamp=new T.PointLight(0xffc07a,0,5.4);
sun.castShadow=true;
sun.shadow.mapSize.setScalar(Math.min(maxSize,small?1024:2048));
Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:2,far:82});
sun.shadow.normalBias=.015;sun.shadow.bias=-.00014;
scene.add(sun,sun.target,sky,fill,fill.target,lamp);
const [data]=await Promise.all([fetchAsset('./data/world.json',r=>r.json()),W.loadTextures(small)]);
W.setData(data);W.prepRoads();W.makeMaterials({singleBuilding:true});
const plans=Array.from(dquSiteIndex(W.D,W).values());
const fittings=fittingModels(),deck=new T.MeshStandardMaterial({vertexColors:true,roughness:.85});
deck.map=W.photoTex('grass',191,.12,.55);
let group,site,bottom,index,view=0,azimuth,elevation,distance,zoom,scheduled=false;
let sunMode=0;
const focus=new T.Vector3();
function request(){
  if(scheduled)return;
  scheduled=true;
  requestAnimationFrame(()=>{
    scheduled=false;
    const {nx,nz}=site.door;
    const a=azimuth+Math.atan2(nx,nz),dist=distance*zoom;
    cam.position.set(Math.sin(a)*Math.cos(elevation),Math.sin(elevation),Math.cos(a)*Math.cos(elevation))
      .multiplyScalar(dist).add(focus);
    cam.lookAt(focus);
    renderer.render(scene,cam);
    byId('loading').hidden=true;
  });
}
function centre(s,y,out){
  return anchor(s+(site.fronts?site.edges[site.frontEdge].length/4:0),y,out);
}
function anchor(s,y,out){
  const {x,z,nx,nz,dx,dz}=site.door;
  return new T.Vector3(x+dx*s+nx*out,y,z+dz*s+nz*out);
}
function lighting(i){
  sunMode=i;
  const {base,door}=site;
  stage.className=['','dusk','dark'][i];
  const level=[0,.43,1][i];
  for(const [m,k,day=0] of W.night)m.emissiveIntensity=day+(k-day)*level;
  W.roomLight.value=[.21,.12,.005][i];
  sun.position.copy(anchor(i===1?-28:22,base+[31,15,26][i],20));
  sun.color.set([0xfff0da,0xffb16c,0xaac5ff][i]);
  sun.intensity=[3.24,2.94,.44][i];
  sky.color.set([0xe7f4ff,0xffdfcf,0xa5bdeb][i]);
  sky.groundColor.set([0xd9c4a8,0xe6b384,0x736e6c][i]);
  sky.intensity=[1.64,1.1,.41][i];
  fill.position.copy(anchor(-12,base+19,-24));fill.color.set(0xdaeeff);
  fill.intensity=[1.18,.63,.18][i];
  sun.target.position.copy(anchor(0,base+6,-5));fill.target.position.copy(sun.target.position);
  lamp.position.copy(anchor(0,door.y+2.14,door.gardenDepth?door.gardenDepth+.09:1.82));
  lamp.intensity=level*4;
  renderer.toneMappingExposure=[1.06,1.15,1.42][i];
  for(const b of document.querySelectorAll('[data-sun]'))b.setAttribute('aria-pressed',+b.dataset.sun===i);
  request();
}
function compose(){
  const {door,base,span}=site,w=door.width,three=threeStoreyD(site);
  const e=site.edges.find(e=>e.kind==='side');
  const hand=e?Math.sign(-e.dz*door.dx+e.dx*door.dz):1;
  azimuth=[.45*hand,.09,-.34,.68,Math.PI+.36][view];
  elevation=[.26,.045,.07,1.08,.18][view];
  zoom=1;
  const tan=Math.tan(cam.fov*Math.PI/360);
  if(view===1||view===2){
    const gate=view===1;
    focus.copy(gate?anchor(0,door.y+1.62,door.gardenDepth?.98:.6):anchor(door.dx>0?w:-w,base+(three?5.19:7.53),.42));
    const size=gate?Math.max(5,6.4/cam.aspect):Math.max(5.6,6.5/cam.aspect);
    distance=size*.5/tan+(gate?1:.8);
  }else{
    focus.copy(centre(0,base+(view===3?(three?8.7:10.95):4.68),-3.55));
    // Fit the actual section between the controls, accounting for
    // perspective and the depth of the garden at the near corners.
    const half=span/2;
    const points=[];
    for(const sign of [-1,1]){
      for(const d of [-11.2,4.1])for(const y of [bottom-base,0])points.push(centre(sign*(half+.64),base+y,d));
      for(const d of [-10.7,1.28])points.push(centre(sign*half,base+(three?10.03:13.13),d));
      if(!three)for(const d of [-8.6,-.6])points.push(centre(sign*2.45,base+14.92,d));
    }
    const yaw=azimuth+Math.atan2(door.nx,door.nz);
    const axis=new T.Vector3(Math.sin(yaw)*Math.cos(elevation),Math.sin(elevation),Math.cos(yaw)*Math.cos(elevation));
    const right=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
    const up=new T.Vector3().crossVectors(axis,right);
    const safeH=1-Math.min(.54,(innerWidth<=760?132:174)/stage.clientHeight);
    distance=0;
    for(const p of points){
      p.sub(focus);
      const fit=Math.max(Math.abs(p.dot(up))/safeH,Math.abs(p.dot(right))/(cam.aspect*.91));
      distance=Math.max(distance,p.dot(axis)+fit/tan);
    }
  }
  for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',+b.dataset.view===view);
  request();
}

function mountFits(rows){
  const mx=new T.Matrix4(),c=new T.Color();
  [fittings.win,fittings.bare,fittings.pots,fittings.ac].forEach(([g,m],kind)=>{
    const parts=rows.filter(p=>p[0]===kind);
    if(!parts.length)return;
    const mesh=new T.InstancedMesh(g,m,parts.length);
    parts.forEach(([,x,y,z,yaw,w,h,rgb],i)=>{
      mx.makeRotationY(yaw).scale(new T.Vector3(w,h,1)).setPosition(x,y,z);
      mesh.setMatrixAt(i,mx);mesh.setColorAt(i,c.fromArray(rgb));
    });
    mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
  });
}

// A small cutaway of the actual terrain supports the stairs, including
// thresholds with a metre of fall. All four edges return to a level base.
function plinth(){
  const x=site.span/2+.64,rows=32,cols=40,positions=[],colours=[],indices=[];
  const uvs=[];
  function pt(s,d,y,c){
    const p=centre(s,0,d);
    positions.push(p.x,y??W.ground(p.x,p.z),p.z);
    const edge=Math.max(Math.abs(s)-site.span/2,d,-10.6-d);
    const ao=.67+.33*Math.min(1,Math.max(0,edge)*1.5);
    uvs.push(s*.42,d*.42);colours.push(...c.map(v=>v*ao));
    return colours.length/3-1;
  }
  const rim=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const s=x*(2*i/cols-1),d=-11.2+15.3*j/rows;
    const k=pt(s,d,null,d>3.6?[.33,.34,.31]:[.22,.31,.177]);
    if(j&&i)indices.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1);
    if(j===0)rim[i]=k;
    else if(i===cols)rim[cols+j]=k;
    else if(j===rows)rim[cols+rows+cols-i]=k;
    else if(i===0)rim[cols*2+rows+rows-j]=k;
  }
  // The western end of the new row falls more than two metres. Keep
  // the cutaway base below the lowest point on the actual plinth rim.
  bottom=Math.min(site.base-2.35,...rim.map(k=>positions[k*3+1]-.27));
  const top=indices.length;
  for(let j=0;j<rim.length;j++){
    const k=positions.length/3;
    for(const b of [rim[j],rim[(j+1)%rim.length]]){
      for(const y of [positions[b*3+1],bottom]){
        positions.push(positions[b*3],y,positions[b*3+2]);colours.push(.36,.342,.295);uvs.push(positions[b*3]*.32+positions[b*3+2]*.32,y*.32);
      }
    }
    indices.push(k,k+2,k+3,k,k+3,k+1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  g.setIndex(indices);g.computeVertexNormals();
  g.addGroup(0,top,0);g.addGroup(top,indices.length-top,1);
  const mesh=new T.Mesh(g,[deck,W.mats.kerb]);mesh.receiveShadow=true;group.add(mesh);
}

const label=t=>t.estimate?'Estimate '+t.estimate:'№ '+t.members.join(' + ');

function choose(i){
  index=(i+plans.length)%plans.length;
  site=plans[index];select.value=index;
  const {base,door,street,members,span}=site;
  if(group){
    scene.remove(group);
    for(const mesh of group.children){
      if(mesh.isInstancedMesh)mesh.dispose();else mesh.geometry.dispose();
    }
  }
  group=new T.Group();scene.add(group);plinth();
  const fits=[];
  dquBuilding(site,{bi:members[0],base,lo:bottom+.03,buf:W.buf,fits,rng:W.rng,lin:W.lin});
  makeDquDoors([{dqu:site}],[]);
  W.flush(group);mountFits(fits);
  byId('street').textContent=(street||'South edge')+' · '+(index+1)+' / '+plans.length;
  const facts=[['Frontage',span.toFixed(1)+' m'],['Storeys',threeStoreyD(site)?'3':'4'],['Entrance steps',site.fronts?site.fronts.map(f=>f.door.steps).join(' / '):door.steps],
    ['Garden wall',archCourt(site)?'Iron railings':door.gardenDepth?'Frosted glass':'Open approach']];
  byId('facts').innerHTML=facts.map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('');
  byId('details').textContent=label(site)+' · '+facts.map(p=>p.join(' ')).join(' · ');
  byId('sources').textContent=site.fronts?'Paired entrances on Twenty-first Street and the rear lane appear in May 2017 views. Each pair shares a roof outline. Positions and heights are estimates.':
    nurseryRow(site)&&site.estimate?'This section is estimated from the roof line and May 2017 street views by 福宁路. Its exact entrance and address are unknown.':
    nurseryRow(site)||funingCourt(site)?'The May 2017 views by 福宁路 show projecting box balconies and narrow stair windows. Heights and finishes are estimates.':
    archCourt(site)?'May 2017 street views show paired arches below an upper terrace. The roof heights and finishes are estimates.':
    site.estimate?'This section is estimated from the roof line. Its exact entrance and address are unknown.':
    site.fallback?'The entrance faces open ground. No facing street appears on the map.':
    members.length>1?'These paired outlines share a modelled entrance. The original map retains both records.':'The entrance serves a single mapped outline.';
  document.querySelector('polygon.sel')?.classList.remove('sel');
  byId('m'+index).classList.add('sel');
  byId('marker').setAttribute('cx',site.cx);byId('marker').setAttribute('cy',site.cz);
  lighting(sunMode);compose();
}

const pts=p=>p.map(a=>a.join(',')).join(' ');
byId('entrances').textContent=plans.length+' entrances · '+plans.filter(t=>t.estimate).length+' estimated';
byId('map').innerHTML=W.roads.filter(r=>r.c<=9&&r.p.some(([x,z])=>x>800&&x<1400&&z>-110&&z<230))
 .map(r=>'<polyline fill="none" stroke="#fff" points="'+pts(r.p)+'" stroke-width="'+r.w+'"/>').join('')+
 plans.map((t,i)=>'<polygon class="'+(t.estimate?'estimated':'')+'" id="m'+i+'" data-i="'+i+'" points="'+pts(t.p)+'"><title>'+label(t)+'</title></polygon>').join('')+
 '<circle id="marker" r="16"/>';
for(const [i,t] of plans.entries())select.add(new Option(label(t),i));
select.onchange=()=>choose(+select.value);
byId('map').onclick=e=>{if(e.target.dataset.i!==undefined){choose(+e.target.dataset.i);if(!picker.hidden)backToModel()}};
byId('prev').onclick=()=>choose(index-1);byId('next').onclick=()=>choose(index+1);
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{view=+b.dataset.view;compose()};
for(const b of document.querySelectorAll('[data-sun]'))b.onclick=()=>lighting(+b.dataset.sun);
// Switch the content of the existing sidebar. The model stays interactive.
const picker=byId('picker'),notes=byId('notes');
let previous;
function inspect(section,button){
  previous=button;
  if(section===picker)picker.querySelector('section').append(byId('map'));
  section.hidden=false;
  section.parentElement.scrollTop=0;
  section.querySelector('button').focus({preventScroll:true});
}
function backToModel(){
  if(!picker.hidden)document.querySelector('.map').prepend(byId('map'));
  picker.hidden=notes.hidden=true;
  previous?.focus();
}
for(const [section,button] of [[picker,byId('browse')],[notes,byId('info')]]){
  button.onclick=()=>inspect(section,button);
  section.querySelector('button').onclick=backToModel;
}
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&(!picker.hidden||!notes.hidden))backToModel();
});
byId('reset').onclick=compose;
function magnify(f){
  zoom=Math.max(view===0||view===4?.32:view===3?.4:.41,Math.min(1.72,zoom*f));request();
}
byId('smaller').onclick=()=>magnify(1.16);byId('larger').onclick=()=>magnify(1/1.16);
function orbit(dx,dy){
  azimuth-=dx;
  if(view===1||view===2)azimuth=Math.min(.96,Math.max(-.96,azimuth));
  elevation=Math.max(view===1?-.065:view===2?-.72:.035,Math.min(1.52,elevation+dy));request();
}
const pointers=new Map();
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId);
canvas.onpointermove=e=>{
  const old=pointers.get(e.pointerId);
  if(!old)return;
  const other=[...pointers.values()].find(p=>p.pointerId!==e.pointerId);
  if(other){
    const gap=p=>Math.hypot(other.clientX-p.clientX,other.clientY-p.clientY);
    magnify(Math.max(1,gap(old))/Math.max(1,gap(e)));
  }else orbit((e.clientX-old.clientX)*.009,(e.clientY-old.clientY)*.007);
  pointers.set(e.pointerId,e);
};
canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(Math.max(-.3,Math.min(.3,e.deltaY*.0017))))};
canvas.onkeydown=e=>{
  if(e.key==='+'||e.key==='=')magnify(.87);
  else if(e.key==='-')magnify(1.15);
  else if(e.key.startsWith('Arrow'))orbit(e.key==='ArrowLeft'?.14:e.key==='ArrowRight'?-.14:0,
    e.key==='ArrowUp'?.1:e.key==='ArrowDown'?-.1:0);
  else return;
  e.preventDefault();
};
function resize(){
  const {clientWidth:w,clientHeight:h}=stage;
  if(!w||!h)return;
  renderer.setDrawingBufferSize(w,h,drawingRatio(w,h,devicePixelRatio,small,maxSize));
  cam.aspect=w/h;cam.updateProjectionMatrix();
  if(site)compose();
}
resize();
const requested=location.hash.slice(1).toUpperCase()||'1210';
choose(Math.max(0,plans.findIndex(t=>t.estimate?t.estimate===requested:t.members.includes(Number(requested)))));
new ResizeObserver(resize).observe(stage);
