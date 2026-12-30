import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {breezeKerb,breezeRoad,station,corner,cornerLift,kerbCut,bays,boxes,landings,gardenGates} from '../breeze-kerb.js';
import compact from '../data/compact.json' with {type:'json'};
import {breezePergolas,breezeStreet} from '../breeze-street.js';
import {breezePlate} from '../breeze-plate.js';
import {breezePools} from '../breeze-pools.js';
import {blocksBreezeSign} from '../breeze-signs.js';
import {zebraCrossings} from '../tactile.js';
import {speedHumps} from '../speed-humps.js';
import {obstructedParking} from '../parking-clearance.js';
import {roadIndex,roadLift,blocksTravelLane} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,r=roads[20],{roadH}=roadIndex(roads);
const estate=W.pts(D.estate[0]),cars=D.breezeKerb.cars;
const solids=[],parts=[],mesh={},signs=[];
const plants=breezeStreet({...W,buf:m=>mesh[m]??=new W.Buf(),
  box:(m,x,y,z,w,h,d)=>parts.push([x,y,z,w,h,d]),
  cyl:(m,x,y,z,r,h)=>parts.push([x,y,z,r,h,r]),
  sign:(...args)=>signs.push(args),solid:(x,z,w,d,a=0)=>solids.push([x,z,w,d,a]),
  V:(...p)=>new T.Vector3(...p),beam:(m,a,b)=>parts.push([a.x,a.y,a.z,.035,.035,a.distanceTo(b)])});
function check(x,z){
  assert.ok(W.inside(estate,x,z),[x,z].join());
  assert.ok(!breezePools.some(p=>W.inside(p,x,z)));
}
function open(x,z,pad,except){
  for(const q of cars){
    if(q===except)continue;
    const [X,Z,,A]=q,c=Math.cos(A/100),s=Math.sin(A/100),u=x-X/10,v=z-Z/10;
    assert.ok(Math.abs(u*c-v*s)>1.12+pad||Math.abs(u*s+v*c)>2.52+pad,[X,Z,x,z].join());
  }
  for(const [X,Z,w,d,a] of solids){
    const c=Math.cos(a),s=Math.sin(a),u=x-X,v=z-Z;
    assert.ok(Math.abs(u*c-v*s)>w/2+pad||Math.abs(u*s+v*c)>d/2+pad,[X,Z,x,z].join());
  }
}


test('the 迎风阁 stop, street furniture and both paired entrances stay inside Qifu',()=>{
  assert.equal(breezeKerb(D),D);
  const stale={...D,breezeKerb:null,roads:D.roads.with(22,D.roads[20])};
  assert.equal(breezeKerb(stale),stale);
  assert.ok(breezeRoad(r)&&!breezeRoad({...r,p:r.p.with(29,[0,0])}));
  for(const [a,b,s] of [...bays,...boxes,...landings])for(let d=a+.01;d<b;d+=.1){
    const p=corner(d,s*6.33),[u,t]=station(...p);
    check(...p);
    assert.ok(Math.abs(u-d)<1e-6&&Math.abs(t-s*6.33)<1e-6);
    assert.ok(!kerbCut(...p,22));
    assert.equal(cornerLift(...p),.171);
    assert.equal(cornerLift(...corner(d,s*2.8)),0);
  }
  for(const row of parts){
    const [x,,z,w,h,d]=row;
    check(x,z);
    assert.ok(row.every(Number.isFinite)&&Math.min(w,h,d)>0);
  }
  for(const b of Object.values(mesh)){
    assert.ok(b.I.slice(0,b.ni).every(i=>i<b.nv));
    for(let i=0;i<b.nv*3;i+=3){
      check(b.P[i],b.P[i+2]);
      assert.ok(Number.isFinite(b.P[i+1]));
    }
  }
  for(const [x,z,w,d,a] of solids)for(const u of [-w/2,0,w/2])for(const v of [-d/2,0,d/2]){
    const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);
    check(X,Z);
    assert.ok(!blocksBreezeSign(X,Z,.07),[X,Z].join());
    assert.ok(!W.inside(W.pts(D.buildings[1115][4]),X,Z));
  }
});

test('the shelter bin and hydrant occupy the verge, leaving the zebra and the north walk clear',()=>{
  for(const [d,t,h] of [[51.18,6.98,.903],[65.23,10.09,.844]]){
    const [x,z]=corner(d,t),y=W.ground(x,z)+cornerLift(x,z);
    assert.ok(solids.some(([X,Z])=>Math.hypot(x-X,z-Z)<.01));
    const top=parts.filter(([X,,Z])=>Math.hypot(x-X,z-Z)<.01)
      .map(([,Y,,,H])=>Y+H-y);
    assert.ok(Math.abs(Math.max(...top)-h)<.01);
  }
  for(const d of [63,67,71,74]){
    // Low bed ends before the hydrant and the opening north of the bays.
    assert.ok(parts.some(([x,,z,w,h])=>{
      const [u,t]=station(x,z)??[];
      return Math.abs(t-10.16)<.01&&h===.48&&Math.abs(u-d)<w/2&&
        Math.abs(u-65.23)>w/2+.35&&u+w/2<75.03;
    }));
  }
  for(let d=46;d<=77;d+=.1)open(...corner(d,11.47),.48);
  for(let t=6.02;t<=11.5;t+=.1)open(...corner(48.29,t),.48);
  for(let d=48.29;d<=54.87;d+=.1)open(...corner(d,6.02),.48);
  for(let t=6.02;t<=7.25;t+=.1)open(...corner(54.87,t),.48);
});

test('31 parking poses clear the kerbs, streetlamps, gate leaves and shelter',()=>{
  const blocked=obstructedParking(D.items);
  assert.equal(cars.length,31);
  for(const q of cars){
    const [x,z,,a]=q,c=Math.cos(a/100),s=Math.sin(a/100);
    assert.ok(!blocked(...q)&&!blocksTravelLane(x/10,z/10,roadH,a/100));
    for(const v of [-2.54,0,2.54])for(const u of [-1.137,0,1.137]){
      const X=x/10+u*c+v*s,Z=z/10-u*s+v*c;
      check(X,Z);open(X,Z,0,q);
      assert.ok(W.roadGap(X,Z)>.19);
      assert.equal(cornerLift(X,Z),.171);
    }
  }
  const lamps=D.items.filter(([x,z,k])=>k===3&&x>-11320&&x<-11030&&z>2430&&z<3800);
  assert.equal(lamps.length,5);
  for(const [x,z] of lamps)open(x/10,z/10,.2);
  for(const {x,z} of plants){check(x,z);open(x,z,.15)}
});

test('two-way access between the booths and all four bicycle gaps at both garden gates',()=>{
  for(let t=-24;t<=-4;t+=.125)for(const d of [-.95,0,.95])open(...corner(d,t),.46);
  for(const centre of gardenGates)for(let t=10;t<25.7;t+=.125)for(const gap of [-2.42,-.81,.81,2.42]){
    const p=corner(centre+gap,t);
    open(...p,.47);
    assert.equal(cornerLift(...p),.124);
  }
  for(const d of [14.99,59.8])for(const s of [-1,1]){
    const [x,z]=corner(d+s*1.5,-17.83);
    assert.ok(solids.some(([X,Z,w])=>Math.hypot(X-x,Z-z)<.01&&w>2.9));
  }
});

test('keep-clear notices face traffic and the two zebra landings stay open',()=>{
  const list=signs.map(s=>s[0]);
  assert.equal(list.filter(a=>a[0]==='消防通道').length,4);
  assert.equal(list.filter(a=>a[0]==='邨巴通道').length,1);
  assert.equal(signs.filter(s=>s[7]?.draw).length,3);
  for(const [label,x,,z,yaw] of signs)if(label){
    const [X,Z]=corner(station(x,z)[0],0);
    assert.ok((X-x)*Math.sin(yaw)+(Z-z)*Math.cos(yaw)>4.81);
  }
  assert.ok(zebraCrossings(roads).get(r).includes(923.78));
  for(let d=45.3;d<=49.13;d+=.1)for(const t of [-5.07,5.07]){
    const p=corner(d,t);
    open(...p,.45);
    assert.ok(!kerbCut(...p,20));
    assert.equal(cornerLift(...p),0);
  }
  const hump=speedHumps(roads,roadH,[]).find(t=>t.r===r&&t.d===910.5);
  assert.ok(hump?.table&&hump.half===3.54&&hump.count===12);
  for(const a of [-.94,.94])for(const b of [-3.54,3.54])open(...hump.point(a,b),.12);
});

test('the 迎风中街 plate faces the street with opposing 晋景路 arrows, clear of the walk',()=>{
  const [,x,y,z,a,w,h,o]=signs.find(s=>s[5]===2.85&&s[7]?.streetPlate);
  const letters=[],arrows=[];
  o.draw({save(){},restore(){},translate(){},fillRect(){},arc(){},beginPath(){},lineTo(){},fill(){},closePath(){},
    scale:(u,v)=>{if(v===1)arrows.push(u)},fillText:t=>letters.push(t.replace(/\s+/gu,' ').trim())},492,150);
  assert.deepEqual(letters,['祈 福 迎 风 中 街','QIFU YINGFENG ZHONGJIE','晋 景 路','JINJING LU','晋 景 路','JINJING LU']);
  assert.deepEqual(arrows,[-1,1]);
  const [d,t]=station(x,z);
  assert.ok(Math.sin(a)<-.999&&Math.abs(t-12.802)<.01&&Math.abs(d-25.63)<.01);
  assert.ok(y-h/2-W.ground(x,z)>2.15);
  const [X,Z]=corner(d,12.86);
  assert.ok(solids.some(([px,pz])=>Math.hypot(px-X,pz-Z)<.01));
  // Both sides of the walking line from the zebra to the southern garden.
  for(let i=gardenGates[0]-2.42;i<=47.94;i+=.1)for(const offset of [10.95,11.85]){
    const p=corner(i,offset);
    open(...p,.48);
    assert.equal(cornerLift(...p),.124);
  }
});

test('the shaded west plate keeps its turquoise face and softer night reflection',()=>{
  const material=new T.MeshStandardMaterial(),colours=[];
  let options;
  breezePlate({ground:W.ground,lin:W.lin,buf:()=>new W.Buf(),box(){},solid(){},sign(...args){
    options=args.at(-1);return {material};
  }});
  const pen=new Proxy({fillRect(){colours.push(new T.Color(this.fillStyle))}},
    {get:(o,k)=>o[k]??(()=>{})});
  options.draw(pen,678,207);
  const [blue,letter]=colours;
  assert.ok(blue.b>blue.g&&blue.g>blue.r);
  const luminance=c=>.2126*c.r+.7152*c.g+.0722*c.b;
  assert.ok(luminance(letter)>2.4*luminance(blue));
  assert.ok(blue.g>blue.b*.6&&blue.r<blue.g*.35);
  assert.ok(material.roughness>=.95&&material.color.g>=.25&&material.color.g<.4);
  assert.ok(options.day>=.26&&options.day<=.36);
  assert.equal(options.glow,.16);
  material.dispose();
});

test('Photo 2 upper lettering shares a slightly offset centre and even Latin cells',()=>{
  const o=signs.find(s=>s[5]===2.85&&s[7]?.streetPlate)[7],lines=[];
  const pen=new Proxy({fillText(text,x,y,w){
    if(y<205)lines.push({text,x,y,w,font:this.font});
  }},{get:(o,k)=>o[k]??(()=>{})});
  o.draw(pen,984,300);
  const [zh,en]=lines;
  assert.ok(zh.x>500&&zh.x<514&&zh.x===en.x);
  assert.ok(zh.y<90&&en.y>150&&en.y<175);
  for(const line of lines){
    assert.ok(line.x-line.w/2>130&&line.x+line.w/2<890);
    assert.ok(line.w>710);
  }
  assert.match(en.font,/monospace/);
  assert.deepEqual(en.text.split(/ {2}/),['QIFU','YINGFENG','ZHONGJIE']);
});

test('the two 晋景路 captions spread across the cream band outside the folded collar',()=>{
  const o=signs.find(s=>s[5]===2.85&&s[7]?.streetPlate)[7];
  const captions=[],rings=[];
  o.draw({save(){},restore(){},translate(){},fillRect(){},beginPath(){},lineTo(){},fill(){},closePath(){},scale(){},
    fillText:(word,x,y,w)=>{if(y>205)captions.push([word,x,y,w])},
    arc:(x,y,r)=>rings.push(r)},984,300);
  assert.equal(captions.length,4);
  for(let i=0;i<2;i++){
    const [zh,x,y,w]=captions[2*i],side=i?1:-1;
    const [,u,v,width]=captions[2*i+1];
    assert.ok(Math.abs(x-(i?721:263))<4);
    assert.ok(Math.abs(y-236)<4&&w>=245&&w<=270);
    assert.equal(zh.split('　　').join(''),'晋景路');
    assert.ok(side*(x-492)-w/2>45);
    assert.ok(u===x&&v>y&&width<.7*w);
  }
  assert.deepEqual(rings,[36,33.8,36,33.8]);
});

test('both zebra landings meet the pavement without a step down to grass',()=>{
  for(const side of [-1,1])for(const d of [45.7,47.4,48.8]){
    for(let k=0;k<=40;k++){
      const [x,z]=corner(d,side*(5.8+.005*k));
      assert.ok(cornerLift(x,z)||roadLift(roadH,x,z,W.roadY));
    }
  }
});

test('Photo 4 looks over the two pale cars and dark SUV towards three tall palms',()=>{
  const row=cars.filter(([x,z])=>x> -11170&&z>=3480&&z<=3550).sort((a,b)=>a[1]-b[1]);
  assert.deepEqual(row.map(q=>D.breezeKerb.paint.get(q).parkModel),[0,1,1]);
  assert.deepEqual(row.map(q=>D.breezeKerb.paint.get(q).c[0]>.8),[true,true,false]);
  assert.ok(row.every(q=>Math.sin(q[3]/100)<-.99));
  const group=plants.filter(p=>p.x> -1103&&p.k===1&&p.z>346&&p.z<358);
  const tall=group.filter(p=>!p.fanBed&&p.s*p.stretch>1.6).sort((a,b)=>a.z-b.z);
  assert.equal(tall.length,3);
  assert.equal(group.filter(p=>p.fanBed).length,4);
  assert.ok(tall.every((p,i)=>i===1||p.s*p.stretch<tall[1].s*tall[1].stretch));
});

test('the compact pool skyline retains four open trellises in order',()=>{
  const boxes=[],camera=new T.PerspectiveCamera(66,719/1280,.1,500);
  camera.position.set(-1116.3,W.ground(-1116.3,351.4)+1.58,351.4);
  camera.rotation.set(22*Math.PI/180,-89*Math.PI/180,0,'YXZ');
  camera.updateMatrixWorld();
  breezePergolas({tops:compact,box:(...a)=>boxes.push(a)});
  assert.equal(boxes.length,60);
  const centres=[];
  for(let i=0;i<60;i+=15){
    assert.equal(boxes.slice(i,i+15).filter(b=>b[6]===5.05).length,9);
    const [,x,y,z]=boxes[i+10];
    const v=new T.Vector3(x,y,z).project(camera);
    assert.ok(v.y>0&&v.y<.64);
    centres.push(v.x);
  }
  centres.sort((a,b)=>a-b);
  assert.ok(centres[0]<-.7&&centres[1]<0&&centres[2]>0&&centres[3]>.7,centres.join());
  assert.ok(centres.every(x=>Math.abs(x)<1.4));
});

test('Photo 2 collar has four dark seams around the same fold as the post',()=>{
  const faces=[],parts=[];
  let foot;
  breezePlate({ground:W.ground,lin:c=>c,box:(...b)=>parts.push(b),
    solid:(...a)=>{foot=a},sign(){},buf:()=>({quad:(...a)=>faces.push(a)})});
  const [x,z,width,depth,yaw]=foot;
  const reach=([X,,Z])=>(X-x)*Math.sin(yaw)+(Z-z)*Math.cos(yaw);
  const across=([X,,Z])=>(X-x)*Math.cos(yaw)-(Z-z)*Math.sin(yaw);
  const seams=faces.filter(q=>q[6]==='#141416');
  assert.equal(seams.length,8);
  assert.equal(new Set(seams.map(q=>q[0][1])).size,4);
  for(let i=0;i<faces.length;i+=2){
    const [a,b]=faces.slice(i,i+2);
    assert.deepEqual(a[1],b[0]);
    assert.deepEqual(a[2],b[3]);
    assert.ok(Math.abs(across(a[1]))<1e-6);
    assert.ok(reach(a[1])-reach(a[0])>.018);
    assert.ok(a[4][2]*b[4][2]<0);
    for(const q of [a,b])for(const p of q.slice(0,4)){
      assert.ok(Math.abs(across(p))<=width/2);
      assert.ok(reach(p)<=depth/2+1e-6);
    }
  }
  assert.ok(parts.length*12+faces.length*2<=120);
});

test('the folded garden leaves face the path and keep the ladder bars within their frames',()=>{
  const m=mesh.metal,gold=W.lin('#ffcd57').map(c=>Math.floor(c*32768));
  for(const d of gardenGates)for(const s of [-1,1]){
    const u=d+s*3.236,[x,z]=corner(u,19.75);
    assert.ok(solids.some(([X,Z,w,h])=>Math.hypot(X-x,Z-z)<.001&&w===.132&&h===3.05));
    let crest=0,rungs=0;
    for(let j=0;j<m.nv;j+=4){
      const [X,y,Z]=m.P.subarray(3*j,3*j+3);
      const [a,t]=station(X,Z)??[];
      if(!(Math.abs(a-u)<.06&&Math.abs(t-19.75)<1.51))continue;
      if(gold.every((v,k)=>m.C[4*j+k]===v)){
        assert.ok((u-a)*s>.028&&Math.abs(t-19.75)<.68);
        crest++;
      }else if(Math.abs(y-W.ground(x,z)-.324)<.001)rungs++;
    }
    assert.equal(crest,32);
    assert.equal(rungs,13);
  }
});
