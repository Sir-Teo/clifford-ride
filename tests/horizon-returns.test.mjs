import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {returnFace,gardenReturn} from '../horizon-returns.js';
import {serviceWalk} from '../horizon-service.js';
import {serviceAxis as s,serviceEnd as end,serviceHalf as w,
  passage as p,northStation,serviceHeight} from '../horizon-north.js';
import {parkLift,parkClears} from '../horizon-parking.js';
import {lobbyIndex} from '../tower-entry.js';
import {shoreEntries} from '../shore-towers.js';
import {segmentDistance} from '../navigation.js';

W.setData(raw);
W.prepRoads();
const {ground,lin,D}=W;
const zone=W.pts(D.zones[14][3]),estate=W.pts(D.estate[0]);
const entries=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)});
const full=lobbyIndex(D,W.roads,W);
const ids=[1144,1145,1146,1147];
const blocks=ids.map(i=>W.pts(raw.buildings[i][4]));
function inside(x,z){
  assert.ok(W.inside(zone,x,z)&&W.inside(estate,x,z));
}
function check(a,b,c,d,n){
  for(const [x,y,z] of [a,b,c,d]){
    inside(x,z);
    assert.ok(Number.isFinite(y));
  }
  const v=p=>new T.Vector3(...p);
  for(const [q,r] of [[b,c],[c,d]])
    assert.ok(v(q).sub(v(a)).cross(v(r).sub(v(a))).dot(v(n))>1e-8,[a,b,c,d,n].join());
}

test('only the paired street fronts and garden returns of 1–3 and 5–13 replace stock tower walls',()=>{
  const fitted=entries.filter(t=>t.p.some((_,i)=>returnFace(t.name,t.p,i)));
  assert.deepEqual(fitted.map(t=>t.name),['9座','8座','10座','12座','11座','13座','1座','3座','2座','6座','7座','5座']);
  // The paired street fronts and both sides of 7 have separate
  // footprint checks in horizon-pair and horizon-seven.
  for(const [j,t] of fitted.slice(2,6).entries()){
    const {name,p,lobby,lo}=t;
    assert.deepEqual(p,blocks[j]);
    assert.equal(lobby.edge,full(ids[j],p,lo).edge);
    const plan=p.map((_,i)=>returnFace(name,p,i));
    assert.deepEqual(plan.filter(Boolean),[
      ['grille','slot','grille','service','hall','hall','service'],['joint','grille','hall','hall','grille','slot'],
      ['slot','grille','hall','hall','grille','joint'],['slot','slot','grille','hall','hall','grille']
    ][j]);
    assert.equal(plan[lobby.edge],undefined);
    const changed=p.slice();
    changed[[11,8,4,7][j]]=[0,0];
    if(j===2)changed[8]=[0,0];
    for(const [i,[x,z]] of p.entries()){
      const [X,Z]=p[(i+1)%p.length];
      for(let k=0;k<=96;k++)inside(x+(X-x)*k/96,z+(Z-z)*k/96);
      assert.equal(returnFace(name,changed,i),undefined);
      assert.equal(returnFace(name,p.toReversed(),i),undefined);
    }
  }
});

for(const mobile of [false,true])test('both window families meet the crown, compact='+mobile,()=>{
  for(const {p,name,lo,top} of entries.filter(t=>t.floors===17&&!t.lobby.east?.shift)){
    const court=name==='6座'&&returnFace(name,p,10)==='court'?2:name==='5座'&&returnFace(name,p,7)==='court'?1:0;
    const garage=name==='7座'&&returnFace(name,p,7)==='arcade'||name==='5座'&&returnFace(name,p,5)==='arcade';
    let edge,tris=0,crowns=0,louvres=0,bays=0,cells=0,masks=0;
    const buf=m=>({quad(a,b,c,d,n,uv,rgb,id){
      check(a,b,c,d,n);
      assert.ok(uv.flat().every(Number.isFinite)&&rgb.every(Number.isFinite));
      for(const [x,y,z] of [a,b,c,d]){
        assert.ok(y<=top+1e-5);
        const narrow=name==='1座'&&edge===9?[5,2.58]:name==='1座'&&edge===8?[5,3.24]:name==='3座'&&edge===9?[5,4.16]:name==='3座'&&edge===10?[13.44,4.62]:name==='5座'&&edge===5?[12.70,4.97]:name==='6座'&&edge===8?[12.52,4.78]:name==='5座'&&edge===7?[12.59,4.84]:
          name==='10座'&&edge===8?[5.14,4.03]:name==='13座'?(edge===10?[3.17,2.20]:[3.58,2.64]):[5,5];
        assert.ok(W.roadGap(x,z)>narrow[y<lo+4?0:1]);
      }
      if(m==='rail'){
        assert.ok(mobile&&uv.every(([u,v])=>u>=0&&u<=2&&v>.12&&v<.88));
        assert.equal(uv[0][0],uv[1][0]);
        assert.ok(uv[3][0]>uv[1][0]);
        masks++;
      }
      if(m==='compactTower'){
        assert.ok(mobile&&uv.every(([u,v])=>u>=0&&u<=(garage||court||['vent','rampScreen'].includes(returnFace(name,p,edge))?3:1)&&v>=5&&v<=20));
        if((id&15)===11)bays++;
        else assert.equal(id&15,13);
        cells++;
      }
      if(m==='solarium'){
        crowns++;
        assert.ok(Math.abs(c[1]-a[1]-6.2)<.001);
      }
      if(m==='foyer'&&n[0]&&c[1]-a[1]>2)bays++;
      if(n[1]>.5&&n[1]<.6)louvres++;
      tris+=2;
    }});
    for(let i=0;i<p.length;i++){
      edge=i;
      const ok=gardenReturn({ground,lin,buf},name,p,i,lo,top,mobile);
      assert.equal(ok,!!returnFace(name,p,i));
    }
    if(name==='3座'&&returnFace(name,p,10)==='arcade'){
      assert.equal(crowns,6);
      assert.equal(cells,mobile?25:0);
      assert.equal(bays,mobile?18:200);
      assert.equal(tris,mobile?78:1720);
    }else if((name==='1座'||name==='2座')&&returnFace(name,p,9)==='balconies'){
      assert.equal(crowns,6);
      assert.equal(cells,mobile?24:0);
      assert.equal(bays,mobile?18:190);
      assert.equal(tris,mobile?72:1604);
    }else if(garage||court){
      const joint=court?2:0;
      assert.equal(crowns,garage?5:court*2);
      assert.equal(cells,mobile?(garage?13:court*6):0);
      const sharedSills=garage&&name==='7座'&&!mobile?10*2:0;
      assert.equal(tris,(mobile?24:486)*(court||1)+joint+(garage?(mobile?30:538):0)-sharedSills);
    }else if(['10座','11座','12座','13座'].includes(name)){
      const groups=2;
      assert.equal(crowns,name==='10座'?7:name==='13座'?6:5);
      assert.equal(louvres,(mobile?3:48)*groups);
      if(mobile){
        assert.equal(masks,{'10座':6,'11座':11,'12座':11,'13座':11}[name]);
        assert.equal(cells,name==='10座'?25:name==='13座'?21:19);
        assert.equal(bays,groups*3);
        assert.ok(tris<=220*groups,String(tris));
      }else assert.ok(bays>=36*groups&&tris<2700*groups);
    }else assert.equal(tris,0);
  }
});

test('the thin concrete approach reaches the service sill with tyre support in both directions',()=>{
  const items=[],walls=[],points=[];
  const buf=()=>({quad(a,b,c,d,n){
    check(a,b,c,d,n);
    for(const [x,,z] of [a,b,c,d])assert.ok(blocks.every(q=>!W.inside(q,x,z)));
    if(n[1]===1)points.push(...a,...b,...c,...a,...c,...d);
  }});
  serviceWalk({buf,walls,ground,lin},items);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const mesh=new T.Mesh(g),ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  assert.equal(walls.length,2);
  const el=entries.find(t=>t.name==='11座'&&t.floors===17);
  assert.ok(Math.abs(serviceHeight(s,end,ground)-(el.lo-3.81))<.02);
  assert.ok(segmentDistance(...p(s,end),el.p[4],el.p[5])<.05);
  assert.ok(D.items.some(([x,z,k])=>x===14376&&z===2981&&k===0));
  assert.ok(!D.items.some(([x,z,k])=>x===14399&&z===2990&&k===0));
  for(const {x,z} of items){
    inside(x,z);
    assert.ok(Math.abs(northStation(x,z)[0]-s)>w+.46);
    assert.ok(blocks.every(q=>!W.inside(q,x,z)));
  }
  for(const u of [-w+.03,-.25,0,.25,w-.03]){
    for(let d=3.38;d<end-.012;d+=.06){
      const [x,z]=p(s+u,d),h=ground(x,z)+parkLift(x,z,ground);
      assert.ok(parkClears({x,z,k:0}));
      assert.ok(h-ground(x,z)>.13&&h-ground(x,z)<.61);
      assert.ok(Math.abs(serviceHeight(s+u,d+.01,ground)-h)<.0018);
      ray.ray.origin.set(x,55,z);
      const y=ray.intersectObject(mesh)[0]?.point.y;
      assert.ok(Math.abs(h-y)<.025,[x,z,h,y].join());
      if(Math.abs(u)<=.25)
        assert.ok(walls.every(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))>.64));
    }
  }
});
