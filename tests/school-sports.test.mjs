import test from 'node:test';
import assert from 'node:assert/strict';
import {offDeck} from '../school-corner.js';
import {trimPanel} from '../detail.js';
import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import {gardenLook,gardenView,portraitBalcony} from '../garden-lane.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {makeAcademyHall} from '../academy-hall.js';
import {gymDoorZ} from '../school-apron.js';
import {schoolDeckHeight} from '../school-garage.js';
import {createDeck} from '../campus-deck.js';
import {landmarkLook} from '../photo-views.js';
import {makeSchoolSports,roadMast,courtPaint,schoolSportsPlan,jumpSurface} from '../school-sports.js';

W.setData(data);W.prepRoads();
const deck=schoolDeckHeight(W.ground);
const mats={},night=[],walls=[],boxes=[],poles=[],nets=[],westTrim=[],beams=[],patches=[];
const stand=[];
const env={ground:W.ground,lin:W.lin,mats,night,walls,
  box:(...a)=>boxes.push(a),cyl:(...a)=>poles.push(a),beam:(...a)=>beams.push(a),
  buf:(m,x)=>({quad:(...a)=>{
    const faces=m==='white'&&x<254?westTrim:m==='schoolCord'?nets:stand;
    faces.push([m,...a]);
  }}),cv:()=>[{}, {fillRect(){}}],tx:c=>c,
  patch(x,z,X,Z,res,draw,lift){
    const ovals=[],paints=[],yy=[];
    const context=new Proxy({roundRect:(...a)=>ovals.push(a),fillRect:(...a)=>{if(a[2]>7)paints.push(a)}},
      {get:(o,k)=>o[k]??(()=>{})});
    draw(context,X-x,Z-z);
    patches.push({x,z,X,Z,ovals,paints,yy,lift,res});
    return {geometry:{attributes:{position:{count:4,setY:(i,y)=>yy[i]=y}},computeBoundingSphere(){}}};
  },speck(){}};
const old=makeSchoolSports(env,W.D);

test('southward field photograph aligns with the goal and the penalty area',()=>{
  const {x,z,p,yaw,d,fov,focus}=landmarkLook('#southbend',W.ground);
  const camera=new PerspectiveCamera(fov,1080/782,.05,1000);
  const aim=new Vector3(x,W.ground(x,z)+focus,z);
  camera.position.set(Math.sin(yaw)*Math.cos(p),Math.sin(p),Math.cos(yaw)*Math.cos(p)).multiplyScalar(d).add(aim);
  camera.lookAt(aim);camera.updateMatrixWorld();
  const goal=schoolSportsPlan(W.D).goals.find(g=>g.dz===1);
  for(const [w,dz,u,v] of [[goal.half,0,485,425],[-goal.half,0,569,425],
    [20.16,-16.5,221,505],[-20.16,-16.5,824,505],[0,-11,525,473]]){
    const q=new Vector3(goal.x+w,deck,goal.z+dz).project(camera);
    assert.ok(Math.hypot((q.x+1)*540-u,(1-q.y)*391-v)<5);
  }
  // In the 1080 × 782 account photo ten transitions are visible from
  // the goal towards midfield. Project the actual canvas rectangles.
  const light=patches[0].paints.filter(([, ,w,d])=>w===72&&d===4);
  assert.equal(light.length,13);
  const edges=light.flatMap(([,z,,d])=>[z,z+d]).reverse();
  for(const [i,v] of [435,451,471,493,519,548,582,623,671,731].entries()){
    const p=new Vector3(goal.x,deck,-491.5+edges[i]).project(camera);
    assert.ok(Math.abs((1-p.y)*391-v)<5);
  }
});

test('three takeoff boards face two landings between lane eight and the divider',()=>{
  const strip=patches[3],{jumps,masts}=schoolSportsPlan(W.D);
  assert.deepEqual([strip.x,strip.z,strip.X,strip.Z],jumpSurface);
  assert.deepEqual(strip.yy,Array(4).fill(deck));
  assert.ok(strip.x>=patches[0].X&&strip.X<355.53);
  const boards=boxes.filter(([,x,,,w,h,d])=>x>strip.x&&x<strip.X&&d===.206&&w===1.17);
  assert.equal(boards.length,3);
  assert.equal(jumps.length,2);
  assert.ok(jumps[0].finish<jumps[1].z-jumps[1].d/2);
  for(const {x,z,w,d,lanes,finish} of jumps){
    assert.ok(x-w/2>strip.x&&x+w/2<strip.X&&z-d/2>strip.z&&finish<=strip.Z);
    assert.equal(boards.filter(([,X,,Z])=>Math.abs(X-x)<w/2&&Z>z+d/2&&Z<finish).length,lanes);
    // Each rim turns from an outer wall over a flat cap and a bevel
    // to the sand. Check the four sides and the projection on the slope.
    const inset=([X,,Z])=>Math.min(w/2-Math.abs(X-x),d/2-Math.abs(Z-z));
    const edges=stand.filter(([m,a])=>m==='plain'&&inset(a)>-1e-5&&inset(a)<.155);
    assert.equal(edges.length,16);
    assert.equal(edges.filter(([,,,,,n])=>n[1]>.999).length,4);
    const bevels=edges.filter(([,,,,,n])=>n[1]>0&&n[1]<.999);
    assert.equal(bevels.length,4);
    for(const [,a,b,c,e,n,[u,v,,t]] of edges){
      for(const p of [a,b,c,e])assert.ok(p[1]<deck+.06&&inset(p)>=-1e-5&&inset(p)<.155);
      assert.ok(Math.abs((v[0]-u[0])*(t[1]-u[1])-(v[1]-u[1])*(t[0]-u[0]))>1e-6);
      if(n[1]>0&&n[1]<.999)assert.ok(a[1]>c[1]&&Math.abs(inset(c)-.154)<1e-5);
    }
  }
  assert.ok(masts.every(([x])=>x+.29<strip.x||x-.29>strip.X));
});

test('white stand booths flank the display and the pennants stay behind the top row',()=>{
  const {westBanks}=schoolSportsPlan(W.D);
  const band=boxes.find(([,x,,z,w,,d])=>x>256&&x<257&&z===-491.5&&d>9);
  assert.ok(band&&band[2]>deck+3.2&&band[2]+band[5]<deck+4.76);
  for(const {x,w,booth,side,start,end} of westBanks){
    assert.equal(booth-side*2.25,-491.5+side*4.5);
    const pair=boxes.filter(([m,X,,Z,,,d])=>m==='metal'&&X===x+w/2&&Math.abs(Z-booth)<2.25&&d>1);
    assert.equal(pair.length,2);
    const flags=westTrim.filter(([,a])=>a[2]>=start&&a[2]<=end);
    assert.ok(flags.length>=24&&flags.length%2===0);
    const colours=new Set();
    for(const [,a,b,c,d,n,,rgb] of flags){
      for(const [X,Y,Z] of [a,b,c,d])assert.ok(X>253.45&&X<253.9&&Y>deck+3.4&&Y<deck+5.5&&Z>start&&Z<end+.35);
      assert.ok(Math.abs(Math.hypot(...n)-1)<1e-6);
      colours.add(rgb.join());
    }
    assert.ok(colours.size>=4);
  }
});

test('the south return encloses ten steps and the booth fittings face along the stand',()=>{
  const {westBanks}=schoolSportsPlan(W.D);
  const end=westBanks[1].end;
  for(const [,a,b,c,d,n] of stand){
    assert.ok([a,b,c,d,n].flat().every(Number.isFinite));
    const A=new Vector3(...a),B=new Vector3(...b),D=new Vector3(...d);
    assert.ok(B.sub(A).cross(D.sub(A)).normalize().dot(new Vector3(...n))>.9999);
  }
  // The exercise yard further east has white tops too.
  const tops=stand.filter(([m,a,,,,n])=>m==='white'&&n[1]===1&&a[2]>end-2.3&&a[0]<260);
  assert.equal(tops.length,10);
  for(const [,a,,c] of tops){
    assert.ok(Math.abs(c[2]-(end-.2))<1e-6);
    const wallHeight=deck+1.16+(257.225-c[0])*1.85/3.505;
    assert.ok(a[1]<wallHeight-.65);
  }
  for(const {booth} of westBanks)for(const t of [-1,1]){
    const face=stand.find(([m,a,,,,n])=>m==='white'&&n[2]===t&&Math.abs(a[2]-booth)<1);
    assert.ok(face&&face[1][1]>deck+3.59);
  }
});

test('each step above an adjoining seat has a closed end facing the row',()=>{
  for(const {stairs,outer,side} of schoolSportsPlan(W.D).westBanks){
    for(const z of [stairs,outer])for(const sign of [-1,1]){
      const sides=stand.filter(([m,a,,,,n])=>m==='white'&&n[2]===sign&&
        Math.abs(a[2]-z-sign)<1e-6&&a[0]>253.72&&a[0]<257.6);
      assert.equal(sides.length,z===outer&&sign===side?1:5);
      for(const [i,[,a,,c]] of sides.entries()){
        assert.ok(Math.abs(c[1]-deck-.205-.37*i)<1e-6);
        assert.ok(Math.abs(Math.max(a[0],c[0])-257.575+.7*i)<1e-6);
        assert.ok(Math.abs(Math.abs(c[0]-a[0])-.35)<1e-6);
      }
    }
  }
});

test('both sides of the low wall remain walkable and the bins have deck collisions',()=>{
  const deckWalk=createDeck(W);
  const bins=boxes.filter(([m,x,,z,w])=>m==='metal'&&x===254.06&&z>-433&&w===.51);
  assert.equal(bins.length,2);
  for(const clear of [deckWalk.clear,deckWalk.safe]){
    for(const [,x,,z] of bins)assert.ok(!clear(x,z));
    for(let z=-435;z<-419;z+=.1)for(const x of [252.5,258])assert.ok(clear(x,z));
    for(let z=-432.6;z<-421;z+=.1){
      assert.ok(!clear(253.61,z));
      assert.ok(clear(254.8,z));
    }
    for(let x=252.5;x<=258;x+=.1)assert.ok(clear(x,-420));
  }
});

test('court paint follows the surveyed rectangles at reduced texture density',async()=>{
  const {MeshStandardMaterial}=await import('../lib/three.module.min.js');
  const keys=new Set();
  for(const east of [true,false]){
    const courts=schoolSportsPlan(W.D).courts.filter(q=>q.east===east);
    const material=new MeshStandardMaterial();
    const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment>'};
    courtPaint({material},courts);
    material.onBeforeCompile(shader);
    keys.add(material.customProgramCacheKey());
    for(const {x,z,w,d} of courts){
      assert.ok(shader.fragmentShader.includes([x,z,w/2,d/2].map(n=>n.toFixed(3)).join(',')));
    }
    assert.ok(shader.fragmentShader.includes('fwidth(playPoint)'));
    assert.ok(shader.fragmentShader.includes('#include <map_fragment>'));
    assert.ok(shader.vertexShader.includes('playPoint=position.xz'));
    material.dispose();
  }
  assert.equal(keys.size,2);
  const pixels=patches.slice(1).reduce((s,{res,x,z,X,Z})=>s+Math.round((X-x)*res)*Math.round((Z-z)*res),0);
  assert.ok(pixels<220000);
});

test('only matched school sports tuples are replaced, stale plans are inert',()=>{
  assert.deepEqual([...old],[['track',259,-578,352,-405],['courts',358,-580,395,-412],['courts',341,-388,392,-339]]);
  assert.equal(W.D.sport.filter(t=>old.has(t)).length,3);
  const areas=data.areas.slice();
  areas[75]=structuredClone(areas[75]);areas[75][1][1]++;
  for(const stale of [{},{...data,areas},{...data,sport:data.sport.slice(0,0)}])
    assert.equal(makeSchoolSports({},stale).size,0);
});

test('eight lanes on a 400 m oval surround six netted goal frames',()=>{
  const [pitch,east,south]=patches;
  for(const s of [pitch,east])assert.deepEqual(s.yy,Array(4).fill(deck));
  assert.equal(south.yy.length,0);
  const lines=[...new Set(pitch.ovals.map(o=>o[4]))];
  assert.equal(lines.length,9);
  const lap=2*(pitch.Z-pitch.z-(pitch.X-pitch.x))+2*Math.PI*(lines[8]+.3);
  assert.ok(Math.abs(lap-400)<1e-6);
  // Two long sprint extensions and curved turf run-off beyond the goal.
  assert.equal(pitch.paints.filter(([x,z,w,d])=>d>130&&w>8&&w<9).length,2);
  assert.ok(pitch.paints.some(([x,z,w,d])=>w===76&&z+d===86.5));
  assert.ok((pitch.X-pitch.x)*(pitch.Z-pitch.z)*pitch.res**2<580000);
  // Leave out the roof drains on the two booths.
  const posts=poles.filter(([m,,y])=>m==='white'&&y<deck+2.5);
  assert.equal(posts.filter(([, , , , ,h])=>h===2.44).length,4);
  assert.equal(posts.filter(([, , , , ,h])=>h===2).length,8);
  for(const [,x,y,z] of posts){
    assert.equal(y,deck);
    assert.ok(nets.some(([,p])=>p[0]===x&&p[1]===y&&p[2]===z));
  }
});

test('single sheets of court tape follow the mesh across the middle of all three nets',()=>{
  const courts=schoolSportsPlan(W.D).courts.filter(q=>q.kind!=='basketball');
  assert.equal(courts.length,3);
  for(const {kind,x,z,w,d} of courts){
    const tennis=kind==='tennis',axis=tennis?2:0,center=tennis?z:x;
    const onNet=a=>tennis?a[0]===x:a[2]===z;
    const mesh=nets.filter(([,a])=>onNet(a));
    assert.equal(mesh.length,4);
    const l=tennis?d/2+.5:w/2+.6;
    for(const end of [center-l,center+l]){
      assert.ok(boxes.some(([m,X,Y,Z,width,,depth])=>m==='metal'&&Y===deck&&width===.092&&depth===.092&&
        onNet([X,Y,Z])&&[X,Y,Z][axis]===end));
    }
    for(const [j,[,a,b,c,e,,uv]] of mesh.entries()){
      assert.ok(Math.abs(a[axis]-center-(j-2)*l/2)<1e-6);
      if(j){assert.deepEqual(a,mesh[j-1][2]);assert.deepEqual(e,mesh[j-1][3])}
      assert.ok(Number.isInteger(uv[1][0]*8));
      const same=(p,q)=>p.every((v,i)=>v===q[i]);
      const tape=stand.filter(([m,p,q,r,t])=>m==='white'&&(same(t,a)&&same(r,b)||same(p,a)&&same(q,b)));
      assert.equal(tape.length,1);
      const [,u,v]=tape[0];
      const height=t=>deck+(tennis?.915+.155*t*t:2.4+.03*t*t);
      assert.ok(Math.abs(u[1]-height(j/2-1))<1e-6&&Math.abs(v[1]-height((j-1)/2))<1e-6);
      assert.equal(Math.abs(tape[0][5][2-axis]),1);
    }
  }
});

test('the goal mesh follows the sloping sides and meets a continuous three-sided base',()=>{
  for(const {x,z,dx,dz,half,d,h} of schoolSportsPlan(W.D).goals){
    const along=([X,,Z])=>dx*(X-x)+dz*(Z-z);
    const across=([X,,Z])=>dx*(Z-z)-dz*(X-x);
    const inside=p=>Math.abs(across(p))<half+.03&&along(p)>=0&&along(p)<d+.03;
    const rails=stand.filter(([m,a])=>m==='metal'&&inside(a)&&a[1]<=deck+.05);
    assert.equal(rails.length,9);
    const top=rails.filter(([,,,,,n])=>n[1]>.999);
    assert.equal(top.length,3);
    for(let i=1;i<3;i++){
      assert.deepEqual(top[i-1][2],top[i][1]);
      assert.deepEqual(top[i-1][3],top[i][4]);
    }
    const sides=nets.filter(([,a])=>inside(a)&&along(a)===0&&a[1]===deck);
    assert.equal(sides.length,2);
    for(const [,,b,c,,,uv] of sides){
      assert.ok(Math.abs(uv[2][0]/uv[1][0]-along(c)/along(b))<1e-6);
      const joins=nets.filter(([,p,q,r,t])=>across(p)!==across(q)&&
        [r,t].some(v=>v.every((value,i)=>Math.abs(value-c[i])<1e-6)));
      assert.equal(joins.length,2);
      for(const [,p,,,,,texture] of joins){
        assert.equal(p[1]===deck+h?uv[2][0]:uv[2][1],texture[2][1]);
      }
    }
  }
});

test('full-size nets dip behind a level crossbar with matching roof and back seams',()=>{
  for(const {x,z,dz,h,half,d} of schoolSportsPlan(W.D).goals.filter(g=>g.dz)){
    const seam=z+dz*d*.52;
    const strips=nets.filter(([,a,b,c,e])=>c[2]===seam&&e[2]===seam&&a[0]!==b[0]);
    const roof=strips.filter(([,a])=>a[2]===z);
    const back=strips.filter(([,a])=>a[2]===z+dz*d);
    assert.equal(roof.length,4);
    assert.equal(back.length,4);
    for(const [i,[,a,b,c,e,,uv]] of roof.entries()){
      assert.equal(a[1],deck+h);
      assert.equal(b[1],deck+h);
      assert.deepEqual([c,e],back[i].slice(3,5));
      if(i)assert.deepEqual(e,roof[i-1][3]);
      assert.equal(uv[1][0],back[i][6][1][0]);
      for(const [X,Y] of [e,c]){
        const dip=.32*(1-((X-x)/half)**2);
        assert.ok(Math.abs(Y-(deck+h-dip))<1e-6);
      }
    }
  }
});

const mastLenses=(x,z)=>stand.filter(([m,a])=>m==='schoolFlood'&&Math.abs(a[0]-x)<1&&Math.abs(a[2]-z)<2);
test('one east-facing 9 by 5 display and six mast arrays share a night material',()=>{
  const panels=westTrim.filter(([m,a,b,c])=>m==='white'&&a[2]-b[2]===9&&Math.abs(c[1]-b[1]-5)<1e-6);
  assert.equal(panels.length,1);
  const [,a,b,c,d,n]=panels[0];
  assert.ok(a[0]>252.91&&n[0]===1&&a[1]===b[1]&&c[1]===d[1]);
  assert.equal((a[2]+b[2])/2,-491.5);
  const masts=poles.filter(([, , , , ,h])=>h>17);
  assert.equal(masts.length,6);
  for(const [,x,y,z] of masts){
    assert.ok(Math.abs(y-deck)<.05);
    const lamps=mastLenses(x,z);
    assert.equal(lamps.length,20); // Two lenses under each of ten hoods.
    const rows=[...new Set(lamps.map(([,a])=>a[1]))].sort((a,b)=>a-b);
    assert.equal(rows.length,2);
    const aim=rows.map(h=>{
      const row=lamps.filter(([,a])=>a[1]===h);
      assert.equal(row.length,10);
      for(const [,a,,,,n] of row){
        assert.ok(a[1]>y+23&&n[0]*(305.5-x)>0&&n[1]<0);
        assert.ok(Math.abs(a[0]-305.5)<Math.abs(x-305.5));
      }
      return row[0][5][1];
    });
    assert.ok(aim[0]<aim[1]);
    const heads=stand.filter(([,a])=>Math.abs(a[0]-x)<1&&Math.abs(a[2]-z)<2&&a[1]>y+23);
    assert.equal(heads.length,80);
    const shell=heads.filter(([m])=>m==='metal');
    assert.equal(shell.length,60);
    for(const [,a,b,c,d] of shell)assert.ok(trimPanel(a,b,c,d));
  }
  assert.equal(night.length,1);assert.equal(night[0][0],mats.schoolFlood);
});

test('every basketball board is on its mapped court and all anchors clear nearby fittings and roads',()=>{
  // The clear boards now share the net material. Read the actual four
  // corners, excluding twine panels which always have varying UVs.
  const panels=nets.filter(([,a,b,c,d,n,uv])=>uv.every(([u,v])=>u===1/128&&v===1/128));
  const boards=panels.map(([m,a,b,c,d,n])=>{
    assert.ok(Math.abs(Math.abs(a[0]-b[0])-1.8)<1e-6);
    assert.ok(Math.abs(c[1]-a[1]-1.05)<1e-6);
    assert.equal(a[2],c[2]);
    assert.equal(Math.abs(n[2]),1);
    return [m,(a[0]+b[0])/2,a[1],a[2]];
  });
  assert.equal(boards.length,25);
  for(const [,p,kind] of data.areas.slice(67,84)){
    const xs=p.filter((_,i)=>!(i%2)),zs=p.filter((_,i)=>i%2);
    const inside=boards.filter(([,x,,z])=>10*x>Math.min(...xs)&&10*x<Math.max(...xs)&&10*z>Math.min(...zs)&&10*z<Math.max(...zs));
    assert.equal(inside.length,kind!=='basketball'?0:Math.max(...zs)-Math.min(...zs)<150?1:2);
    for(const [,x,y,z] of inside)assert.ok(Math.abs(y-2.9-(z< -400?deck:W.ground(x,z)+patches[2].lift))<1e-6);
  }
  const bases=boxes.filter(([, , , ,w,h,d])=>w===.51&&[.16,.065,.026].includes(h)&&d===.56);
  assert.equal(bases.filter(b=>b[5]===.16).length,14);
  assert.equal(bases.filter(b=>b[5]===.065).length,2);
  assert.ok(!bases.some(b=>b[5]===.026));
  for(const q of schoolSportsPlan(W.D).courts.filter(q=>!q.east&&!q.half)){
    for(const s of [-1,1]){
      const post=q.z-s*(q.d/2+.49),y=W.ground(q.x,q.z)+.085;
      const feet=stand.filter(([m,a])=>m==='metal'&&Math.abs(a[0]-q.x)<.26&&
        Math.abs(a[2]-post)<.281&&Math.abs(a[1]-y-.005)<1e-6);
      assert.equal(feet.length,2);
      for(const [,a,b,c,d,n] of feet){
        assert.equal(n[1],1);
        for(const [x,,z] of [a,b,c,d]){
          assert.ok(Math.abs(x-q.x)>.15&&Math.abs(x-q.x)<.256&&Math.abs(z-post)<.281);
          assert.ok(W.roadGap(x,z)>1);
        }
      }
      bases.push(['metal',q.x,y,post]);
    }
  }
  // The three tubular practice supports enter the pavement directly.
  for(const q of schoolSportsPlan(W.D).courts.filter(q=>q.half)){
    const post=q.z-q.d/2-.49;
    assert.ok(walls.some(([x,z,X,Z])=>Math.abs((x+X)/2-q.x)<1e-6&&z===post&&Z===post));
    assert.ok(stand.some(([m,a])=>m==='metal'&&Math.abs(a[0]-q.x)<.11&&Math.abs(a[2]-post)<.11&&
      Math.abs(a[1]-W.ground(q.x,post)-.075)<.001));
    bases.push(['metal',q.x,0,post]);
  }
  assert.equal(bases.length,boards.length);
  for(const a of bases)for(const b of bases)if(a!==b)
    assert.ok(Math.abs(a[1]-b[1])>.51||Math.abs(a[3]-b[3])>.56);
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
    for(const u of [x-w/2,x+w/2])for(const v of [z-d/2,z+d/2])assert.ok(W.roadGap(u,v)>1);
  }
  for(const [,a,b] of beams)assert.ok(a.distanceTo(b)>.01);
  for(const [m,...q] of nets){
    assert.equal(m,'schoolCord');assert.ok(q.flat(2).every(Number.isFinite));
    assert.ok(Math.abs(Math.hypot(...q[4])-1)<1e-6);
  }
  assert.ok(walls.flat().every(Number.isFinite));
});

test('west lights rise behind the risers and frame the two views across the pitch',()=>{
  const west=poles.filter(([,x,,,,height])=>height>17&&x<305.5).sort((a,b)=>a[3]-b[3]);
  assert.equal(west.length,3);
  for(const [i,[,x,,z,r,h]] of west.entries()){
    // The northern mast stands inside the rounded corner of the deck.
    assert.ok(i?x-r>251.2&&x+r<253.47:x===265.3&&!offDeck(x,z));
    assert.ok(z>-580&&z< -404&&h>24&&h<27);
  }
  for(const [hash,index,u,v] of [['#schoolfield',0,416,639],['#schoolside',2,251,552]]){
    const {x,z,d,p,yaw,focus,fov}=gardenLook(hash),y=W.ground(x,z)+focus;
    const camera=new PerspectiveCamera(fov,4/3,.1,9000);
    camera.position.set(x+Math.sin(yaw)*Math.cos(p)*d,y+Math.sin(p)*d,z+Math.cos(yaw)*Math.cos(p)*d);
    camera.lookAt(x,y,z);camera.updateMatrixWorld();
    const [,X,,Z]=west[index];
    const lights=mastLenses(X,Z);
    const height=lights.reduce((sum,[,a,,c])=>sum+(a[1]+c[1])/2,0)/lights.length;
    const q=new Vector3(X,height,Z).project(camera);
    // The street circles put the northern mast a little further back.
    assert.ok(Math.hypot((1+q.x)*640-u,(1-q.y)*480-v)<(index?24:40),[(1+q.x)*640-u,(1-q.y)*480-v].join());
  }
});

test('the 05:29 pair beside the tents shares a single upright and retains both backboards',()=>{
  const x=370.225,z=-462.6,deckWalk=createDeck(W);
  const columns=boxes.filter(([m,,,,w,h,d])=>m==='metal'&&w===.205&&d===.205&&h>3.7);
  assert.equal(columns.length,1);
  assert.equal(columns[0][1],x);
  assert.equal(columns[0][3],z);
  const arms=beams.filter(([,a])=>a.x===x&&a.z===z);
  assert.equal(arms.length,2);
  for(const board of [-464.7,-460.5]){
    const arm=arms.find(([,,b])=>Math.abs(b.z-board)<.001);
    assert.ok(arm&&arm[1].y===arm[2].y);
    assert.ok(boxes.some(([,u,,v,w])=>u===arm[2].x&&v===arm[2].z&&w===1.8));
  }
  assert.ok(!deckWalk.safe(x,z)&&!deckWalk.clear(x,z));
  for(const side of [-1,1])assert.ok(deckWalk.safe(x+side*.8,z));
});

test('the 08:39 pair has an open trestle opposite a single bent post, with both rims over their keys',()=>{
  const close=(a,b)=>Math.abs(a-b)<.001;
  for(const q of schoolSportsPlan(W.D).courts.filter(q=>q.kind==='basketball')){
    const {x,z,d,east,half}=q;
    for(const s of half?[1]:[1,-1]){
      const line=z-s*d/2,post=line-s*.49,ring=line+s*1.575;
      const y=east?deck:W.ground(x,z)+.085;
      const legs=beams.filter(([,a,b])=>Math.abs(a.x-x)<.25&&Math.abs(a.z-post)<.28&&
        close(a.y,y)&&b.y-y>2.8);
      assert.equal(legs.length,east||half?0:4);
      for(const [,a,b] of legs.filter(([,a,b])=>a.z!==b.z)){
        const foot=stand.find(([m,p,,r])=>m==='metal'&&close(p[1],y+.005)&&
          close((p[0]+r[0])/2,a.x)&&close((p[2]+r[2])/2,a.z));
        assert.ok(foot);
        const tie=a.clone().lerp(b,.58/(b.y-y));
        assert.ok(stand.some(([m,p,r])=>m==='metal'&&[p,r].some(v=>
          close(v[0],tie.x)&&close(v[1],tie.y)&&Math.abs(v[2]-tie.z)<.017)));
      }
      const panels=nets.filter(([,a])=>close(a[1],y+3.05)&&
        close(Math.hypot(a[0]-x,a[2]-ring),.225));
      assert.equal(panels.length,12);
      for(const [i,[,,b,c,d,,uv]] of panels.entries()){
        const next=panels[(i+1)%panels.length];
        assert.equal(next[1],b);
        assert.equal(next[4],c);
        assert.deepEqual(uv[2],[.25,half?.375:1]);
        assert.ok(close(c[1],y+(half?2.89:2.67)));
        assert.ok(close(Math.hypot(c[0]-x,c[2]-ring),half?.151:.123));
        if(half){
          const lower=nets.find(([,a,b])=>a.every((u,i)=>close(u,d[i]))&&b.every((u,i)=>close(u,c[i])));
          assert.ok(lower&&close(lower[3][1],y+2.67));
          assert.ok(close(Math.hypot(lower[3][0]-x,lower[3][2]-ring),.123));
          assert.ok(lower[7][0]>lower[7][1]*4);
          assert.deepEqual(lower[6][2],[.25,.625]);
        }
      }
      if(half)assert.ok(stand.some(([m,a,b])=>m==='metal'&&close(a[2],line)&&
        close(b[2],line)&&close(a[1],y+2.565)&&close(b[1],y+3.035)));
      if(east||half){
        const tube=stand.filter(([m,a])=>m==='metal'&&close(a[1],y-.01)&&
          close(Math.hypot(a[0]-x,a[2]-post),east?.087:.106));
        const paired=east&&Math.abs(x-370.225)<.1&&Math.abs(line+462.6)<1;
        assert.equal(tube.length,paired?0:half?8:6);
        for(const [,a,b,,,n] of tube){
          assert.ok((a[0]-x)*n[0]+(a[2]-post)*n[2]>0);
          const sloping=stand.find(([,p])=>p===b);
          const arm=stand.find(([,p])=>p===sloping[2]);
          const radius=Math.hypot(a[0]-x,a[2]-post);
          // Distances from both mitres to the 45° centre line.
          for(const [u,h,v] of [b,arm[1]]){
            const off=(h-y-2.565-s*(v-post))*Math.SQRT1_2;
            assert.ok(Math.abs(Math.hypot(u-x,off)-radius)<1e-7);
          }
          assert.ok(Math.abs(Math.hypot(arm[1][0]-x,arm[1][1]-y-3.035)-radius)<1e-7);
        }
      }
    }
  }
});

test('the separate ring light on 学院路 sits above the garage in the balcony portrait',()=>{
  const {x,z,height}=roadMast,foot=W.ground(x,z)+.24;
  const lenses=boxes.filter(([m,X,,Z])=>m==='schoolFlood'&&Math.hypot(X-x,Z-z)<1.4);
  assert.equal(lenses.length,8);
  for(const [,X,Y,Z] of lenses){
    assert.ok(Math.abs(Math.hypot(X-x,Z-z)-1.31)<1e-6);
    assert.ok(Math.abs(Y-foot-height)<.03);
  }
  assert.ok(poles.some(([,X,Y,Z,r,h])=>x===X&&z===Z&&r===.48&&Y<W.ground(x,z)&&Y+h>foot));
  const {yaw,p,d}=gardenView,aspect=9/16,adjust=portraitBalcony(aspect);
  const cam=new PerspectiveCamera(adjust.fov,aspect,.05,1000);
  cam.position.set(gardenView.x+Math.sin(yaw)*Math.cos(p)*d,
    W.ground(gardenView.x,gardenView.z)+Math.sin(p)*d,
    gardenView.z+Math.cos(yaw)*Math.cos(p)*d);
  cam.rotation.set(-p-adjust.pitch,yaw+adjust.yaw,0,'YXZ');
  cam.updateMatrixWorld();
  const q=new Vector3(x,foot+height,z).project(cam);
  const u=360*(1+q.x),v=640*(1-q.y);
  assert.ok(q.z<1&&Math.hypot(u-539,v-361)<55,[u,v].join(','));
});

test('western lane stencils use a single small atlas and compose with court lighting',async()=>{
  const {trackPaint}=await import('../school-sports.js');
  const {MeshStandardMaterial,Texture}=await import('../lib/three.module.min.js');
  const m=new MeshStandardMaterial(),digits=[],texture=new Texture();
  let freed=false;
  texture.addEventListener('dispose',()=>freed=true);
  const base=m.customProgramCacheKey();
  trackPaint({material:m},{
    cv(w,h){
      assert.ok(w*h<=24576);
      return [{},{fillText:(...args)=>digits.push(args),clearRect(){}}];
    },
    tx:()=>texture
  });
  assert.equal(digits.length,8);
  for(const [i,[n,x,y]] of digits.entries()){
    assert.equal(n,i+1);
    assert.equal(x,24+i*48);
    assert.ok(y>0&&y<64);
  }
  const {lightCourt}=await import('../court-lighting.js');
  const {PlaneGeometry}=await import('../lib/three.module.min.js');
  const lamps=[];
  lightCourt({material:m,geometry:new PlaneGeometry(1,1)},lamps,[[253.1,-510.5]],24.5,.92);
  assert.equal(lamps[0][0],m);
  const program={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment>\n#include <emissivemap_fragment>'};
  m.onBeforeCompile(program);
  assert.equal(program.uniforms.trackDigits.value,texture);
  assert.notEqual(m.customProgramCacheKey(),base);
  assert.ok(program.fragmentShader.includes('stripe=trackInk'));
  assert.ok(program.fragmentShader.includes('vec2(32.,52.5)-p'),'64 × 105 m football rectangle');
  assert.ok(program.fragmentShader.includes('spotM-9.15'));
  assert.ok(program.fragmentShader.includes('gap.y-16.5'));
  assert.ok(program.fragmentShader.includes('endM=68.500'));
  assert.ok(program.fragmentShader.includes('totalEmissiveRadiance*=vCourtBeam'));
  m.dispose();
  assert.ok(freed);
});

for(const compact of [true,false])test('the upper street sign spans the three west bays above the entrance, compact='+compact,()=>{
  const outline=W.D.buildings[5773][4],lo=31,top=lo+22.6;
  const hall={academy:5773,floors:6,p:W.pts(outline),lo,top};
  const glass=[],front=[],signs=[],sills=[],noop=()=>{};
  makeAcademyHall({compact,D:W.D,tops:[hall],lin:W.lin,ground:W.ground,
    solid:noop,cyl:noop,patch:noop,sign:(...a)=>signs.push(a),
    box:(m,x,y,z,w,h,d)=>{
      if(Math.abs(z-gymDoorZ)<.01&&w>18&&x<265)sills.push({x,y,w,h,d});
    },
    buf:m=>({quad(a,b,c,d,n){
      if(n[0]>-.99||a[0]<263||a[0]>=265)return;
      const pane={y:a[1],top:c[1],u:(a[2]+b[2])/2-gymDoorZ,w:b[2]-a[2]};
      if(m==='foyer')glass.push(pane);
      if(m==='metal')front.push(pane);
    }})});
  const [,x,y,z,angle,w,h,paint]=signs.find(([,x,y])=>y>top-5);
  assert.equal(z,gymDoorZ);
  assert.equal(angle,-Math.PI/2);
  assert.ok(sills.some(q=>q.w>w&&q.x-q.d/2>x&&q.x-q.d/2-x<.06&&q.y<y-h/2&&q.y+q.h>y+h/2));
  const words=[];
  paint.draw({fillText:s=>words.push(s),translate:noop,beginPath:noop,arc:noop,fill:noop,fillRect:noop},600,35);
  assert.equal(words.slice(0,6).join(''),'体艺综合楼RECREATION CENTER');
  assert.ok(w*h*paint.pixelsPerMetre**2<22000);
  const bays=glass.filter(q=>q.w>5);
  assert.equal(bays.filter(q=>q.y>y+h/2).length,3);
  assert.ok(bays.every(q=>q.y>y+h/2||q.top<y-h/2));
  for(const s of [-1,1]){
    assert.equal(glass.filter(q=>q.u*s>17&&q.w<1.4).length,6);
    assert.equal(front.filter(q=>q.u*s>0&&q.top-q.y>10).length,2);
  }
});
