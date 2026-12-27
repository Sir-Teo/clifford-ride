// Rebuild just the corner diagram in layout.html. Coordinates in the model
// are metres east and south. Ten SVG units equal one metre on both axes.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as G from '../garden-lane.js';
import {grassEdge,lids} from '../garden-corner.js';
import {luyiCars} from '../luyi-verge.js';
import {garageOpenings} from '../school-garage.js';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
W.setData(JSON.parse(read('../data/world.json')));
W.prepRoads();

const C=G.COURT,fenceX=G.gardenFenceX;
const n=v=>Number(v.toFixed(2)),X=x=>n(10*(x-187)),Y=z=>n(10*(z+550));
const point=([x,z])=>X(x)+','+Y(z);
const path=(points,close=false)=>'M'+points.map(point).join(' ')+(close?'Z':'');
const turn=(x,z)=>n(Math.atan2(z,x)*180/Math.PI);
const at=G.courtPoint;
const box=(x,z,w,d)=>[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]];
const visible=([x,z])=>x>=184&&x<=258&&z>=-553&&z<=-494;
const spaces=[...G.gardenSpaces,...luyiCars().filter(t=>t.z< -535)].filter(t=>visible([t.x,t.z]));
assert(spaces.length);
const gateAngle=turn(-C.dz,C.dx);
assert(Math.abs(Math.hypot(C.dx,C.dz)-1)<1e-5);
const parts=[];
const draw=line=>parts.push(line);
const line=(p,stroke,width,extra='')=>draw(`<path d="${path(p)}" fill="none" stroke="${stroke}" stroke-width="${width}" ${extra}/>`);
const plate=(p,fill,extra='')=>draw(`<path d="${path(p,true)}" fill="${fill}" ${extra}/>`);
const label=(x,z,txt,angle=0,sz=21,color='#193f39')=>draw(`<text text-anchor="middle" dominant-baseline="central" transform="translate(${point([x,z])}) rotate(${angle})" font-size="${sz}" fill="${color}">${txt}</text>`);
draw(`<svg id="cornerMap" viewBox="0 0 680 530" data-x="${X(C.x)}" data-y="${Y(C.z)}" data-angle="${gateAngle}" role="img" tabindex="0" aria-labelledby="cornerTitle cornerDesc">
<title id="cornerTitle">18th Street • 绿怡花园十八街</title>
<desc id="cornerDesc">North is up. The courtyard gate faces the junction. Cars sit at different angles between the villa and the fence along Xueyuan Road. Use arrow keys to measure from the gate.</desc>
<rect width="680" height="530" fill="#dce4cc"/>`);
// Garage and driveway across the road. Use the same wall and ramp mouths
// as school-garage.js. Retain the service road's bends at the junction.
plate(box(257,-524,5.7,30),'#aaa99c','stroke="#646960" stroke-width="2"');
for(const [a,b] of garageOpenings)if(b>-550&&a< -497){
  plate([[245,a],[254.3,a],[254.3,b],[245,b]],'#eee6cf');
  line([[251.3,a],[254.3,a],[254.3,b],[251.3,b]],'#646960',3);
  label(252.4,(a+b)/2,'车库出口',-90,18);
}
const cross=W.roads.find(r=>r.n==='绿怡花园十八街');
const main=W.roads.find(r=>r.n==='学院路');
const east=cross.p.reduce((a,b)=>a[0]>b[0]?a:b);
const west=cross.p.reduce((a,b)=>a[0]<b[0]?a:b);
const service=W.roads.find(r=>!r.n&&r.p.some(([x,z])=>Math.hypot(x-east[0],z-east[1])<.2));
const roads=[main,cross,service];
for(const outer of [true,false])for(const r of roads){
  line(r.p,outer?'#aab1a1':r===main?'#fffaf0':'#faf5e9',r.w*10+(outer?2.6:0));
}
line(main.p,'#b5ada0',1.8,'stroke-dasharray="17 12"');
for(const [l,r,a,b] of G.gardenAprons)plate([[l,a],[l,b],[r,b],[r,a]],'#c5baa9');
plate([[223.61,-550],[226.16,-550],[226.32,-538.73],[223.77,-538.73]],'#c5baa9');
plate([at(2.17,0),at(-2.17,0),at(-2.17,1.38),at(2.17,1.38)],'#e6cbb7');
plate([at(-2.16,0),...grassEdge.map(p=>at(...p))],'#8fa66d');
for(const [x,z] of lids)
  draw(`<circle cx="${X(x)}" cy="${Y(z)}" r="3.7" fill="#6e7777"/>`);
plate([at(2.17,0),at(4.7,0),
  at(4.7,.59),at(3.7,1.25),at(2.17,1.25)],'#8fa66d');
for(const {x,z,s} of G.gardenScooters)
  draw(`<rect transform="translate(${point([x,z])}) rotate(${turn(Math.sin(s),Math.cos(s))})" x="-8" y="-3" width="16" height="6" rx="2" fill="#465353"/>`);
const [X0,Z0]=W.at(cross,70.5);
for(let i=0;i<8;i++)plate(box(X0,Z0-1.75+i*.5,.175,.25),i%2?'#edbd4e':'#393b3f');
const mx=main.p.findIndex(p=>p[1]>-524);
const [ax,az]=main.p[mx-1],[bx,bz]=main.p[mx];
const midX=ax+(bx-ax)*(-524-az)/(bz-az);
draw('<g text-anchor="middle" dominant-baseline="central" font-weight="600">');
draw('<g stroke="#fffaf0" stroke-width="6">');
label(midX,-524,'学院路 · Xueyuan Rd',turn(bx-ax,bz-az)-180,23);
draw('</g>');
label(195.1,(cross.p[0][1]+cross.p.at(-1)[1])/2+1.49,'十八街 · 18th St',turn(east[0]-west[0],east[1]-west[1]),17);
for(const v of G.villas.filter(v=>v.p.some(visible))){
  const {x,z,edge,width,feature,p}=v;
  if(!feature){
    plate(box(x,(edge+z)/2,1.35,Math.abs(edge-z)/2),'#f3ead7');
    for(const s of [-1,1])line([[x+s*1.46,edge],[x+s*(width/2-.08),edge]],'#7d9670',7);
  }
  plate(p,feature?'#b74d2d':'#d6a281','stroke="#8c5b48" stroke-width="2"');
  // The hip lines indicate roof orientation without changing the footprint.
  const center=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  if(p.length===6){
    const [a,b,c,d,e,f]=p;
    const g=[e[0],b[1]],peak=center(center(a,b),center(f,g));
    const shoulder=center(center(c,d),center(g,e));
    for(const q of [[a,peak,b],[f,peak,g],[c,shoulder,d],[g,shoulder,e]])
      line(q,'#875840',1.5,'opacity=".68"');
    line([c,g],'#875840',1.5);
    continue;
  }
  const [a,b,c,d]=p;
  const ends=Math.hypot(a[0]-b[0],a[1]-b[1])>Math.hypot(a[0]-d[0],a[1]-d[1])?[a,d,b,c]:[a,b,d,c];
  const m=center(ends[0],ends[1]),o=center(ends[2],ends[3]),hip=(q,r)=>q.map((v,i)=>.7*v+.3*r[i]);
  const u=hip(m,o),v0=hip(o,m);
  for(const q of [[ends[0],u,ends[1]],[ends[2],v0,ends[3]],[u,v0]])line(q,'#875840',1.5,'opacity=".68"');
}
for(const t of G.gardenTrees.filter(t=>t.k===0&&visible([t.x,t.z])))draw(`<circle cx="${X(t.x)}" cy="${Y(t.z)}" r="${n(t.s*13)}" fill="#92aa78" stroke="#7b9566"/>`);
for(const {x,z,s,parkModel,vehicle,c} of spaces){
  const a=turn(Math.sin(s),Math.cos(s));
  const fill=vehicle==='green4x4'?'#27554b':parkModel===3?'#ed9a40':c[0]>c[1]*2?'#9a413a':
    c[0]<.14?'#232831':c[0]<.43?'#80868c':parkModel===6?'#171d23':parkModel===2?'#878e96':'#faf9f4';
  const L=vehicle==='green4x4'?26.76:parkModel===6?26.65:parkModel===1?23.65:22;
  draw(`<g transform="translate(${point([x,z])}) rotate(${a})">
<rect x="${-L}" y="-9" width="${2*L}" height="18" rx="4" fill="${fill}" stroke="#44515a" stroke-width="1.35"/>
<path d="M8 -7L14 -6V6L8 7ZM-11 -7L-15 -6V6L-11 7Z" fill="#3a5058"/>
<path class="parkingAxis" d="M-26 0H26" stroke="#245496" stroke-width="4"/></g>`);
}
draw('<g class="parkingAxis">');
for(const {x,z,s} of spaces.filter(t=>t.vehicle||t.x>220)){
  const diff=(turn(Math.sin(s),Math.cos(s))-gateAngle+540)%180;
  const delta=n(Math.min(diff,180-diff));
  const [dx,dz]=x<fenceX(z)-6?[.4,-2.99]:[-4.95,0];
  draw(`<g transform="translate(${point([x+dx,z+dz])})"><rect x="-34" y="-15" width="68" height="30" rx="6" fill="#245496"/><text font-size="20" fill="white">${delta.toFixed(1)}°</text></g>`);
}
draw('</g>');
const fence=Array.from({length:54},(_,i)=>[fenceX(-550+i),-550+i]);
line(fence,'#234941',3.2);
line(fence,'#234941',6,'stroke-dasharray="5 35"');
const u=C.width/2;
plate([at(-u,-C.depth),at(u,-C.depth),at(u,0),at(-u,0)],'#f2cfa3');
for(const s of [-1,1])line([at(s*u,-C.depth),at(s*u,0),at(2.17*s,0)],'#94543b',3.2);
line([at(-2.17,0),at(2.17,0)],'#103f37',5);
const v=G.villas.find(v=>v.feature);
assert(v);
label(v.x,Math.min(v.z,-500.6),'2号',0,25,'white');
label(...at(0,-C.depth/2),'庭院',0,18);
draw(`<g transform="translate(${point(at(0,0))}) rotate(${gateAngle})" class="gateAxis">
<path d="M-12 0H134" stroke="white" stroke-width="6"/>
<path d="M-12 0H134" stroke="#b44119" stroke-width="3" stroke-dasharray="8 4"/>
<path d="M140 0L122 8V-8Z" fill="#b44119"/></g>
<g id="cornerRuler" visibility="hidden" stroke="#a64021" fill="#fffef4" stroke-width="3"><line stroke-dasharray="8 4"/><circle r="6"/></g>
<circle cx="${X(C.x)}" cy="${Y(C.z)}" r="6.5" fill="#a64021" stroke="white" stroke-width="2"/>
<g fill="#173d36" transform="translate(32 30)"><rect x="-19" y="-16" width="38" height="66" rx="4" fill="#fffef4" fill-opacity=".92"/><text y="0" font-size="20">N</text><path d="M0 12L10 43L0 38L-10 43Z"/></g>
<g transform="translate(16 475)"><rect width="124" height="44" rx="5" fill="#fffdf3" fill-opacity=".92"/>
<text x="62" y="16" font-size="18" fill="#173d36">10 m</text><path stroke="#173d36" stroke-width="3" fill="none" d="M12 27v7h100v-7"/></g></g></svg>`);
const html=read('../layout.html');
const start='<!-- garden-plan:start -->',end='<!-- garden-plan:end -->';
const body=parts.join('\n');
assert(!/NaN|undefined|Infinity/.test(body));
assert(html.includes(start)&&html.includes(end));
writeFileSync(new URL('../layout.html',import.meta.url),html.slice(0,html.indexOf(start)+start.length)+'\n'+body+'\n'+html.slice(html.indexOf(end)));
console.log('Updated layout.html:',spaces.length,'cars.',gateAngle,'degrees from east.');
