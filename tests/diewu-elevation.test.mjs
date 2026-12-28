import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Buf,pts,inside} from '../world.js';
import {diewuSite} from '../diewu-site.js';
import {walkupPlan,walkupPanels,walkupTrim} from '../diewu-elevation.js';

const {buildings}=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
const blocks=[];
for(const [bi,b] of buildings.entries()){
  const site=diewuSite(b);
  if(!site)continue;
  const p=pts(b[4]);
  if(p.reduce((area,[x,z],i)=>{
    const [u,v]=p[(i+1)%p.length];
    return area+x*v-z*u;
  },0)>0)p.reverse();
  blocks.push({bi,site,p});
}

test('each candidate stair interrupts one entire column and leaves the corner bays free',()=>{
  let options=0;
  for(const {site,p} of blocks){
    for(const edge of site.frontEdges){
      const [x,z]=p[edge],[u,v]=p[(edge+1)%p.length];
      const length=Math.hypot(u-x,v-z),count=Math.round(length/3.4);
      const margin=length>9?1:0;
      for(let bay=margin;bay<count-margin;bay++){
        const walls=walkupPlan(p,site,{edge,bay});
        const cells=walls.flatMap(w=>w.cells);
        assert.equal(cells.filter(c=>c==='stair').length,1);
        assert.equal(walls[edge].cells[bay],'stair');
        assert.ok(cells.includes('balcony')&&cells.includes('bay'));
        for(const w of walls){
          if(w.long)assert.ok(w.cells[0]==='bay'&&w.cells.at(-1)==='bay');
          if(w.emblem)assert.ok(w.cells.every(c=>c==='solid'));
        }
        options++;
      }
    }
  }
  assert.ok(options>500);
});

test('the projected windows and balcony stacks stay clear of the wings and adjoining blocks',()=>{
  let probes=0;
  for(const {p,site,bi} of blocks){
    const other=blocks.filter(({site:s})=>Math.abs(s.cx-site.cx)<46&&Math.abs(s.cz-site.cz)<40);
    for(const [i,w] of walkupPlan(p,site,null).entries()){
      const [x,z]=p[i],[X,Z]=p[(i+1)%p.length];
      const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L;
      for(const [q,c] of w.cells.entries()){
        if(c!=='bay'&&c!=='balcony')continue;
        for(const t of [.04,.25,.5,.75,.96])for(const d of [.12,c==='bay'?.99:1.36]){
          const u=L*(q+t)/w.cells.length;
          assert.ok(!other.some(o=>inside(o.p,x+dx*u-dz*d,z+dz*u+dx*d)),bi+' edge '+i);
          probes++;
        }
      }
    }
  }
  assert.ok(probes>10000);
});

test('six occupied levels with no atlas doors, all 66 northern blocks have a butterfly on a blank wall',()=>{
  const materials=new Map(),buf=name=>{
    if(!materials.has(name))materials.set(name,new Buf());
    return materials.get(name);
  };
  let butterflies=0,pediments=0,stairs=0,eighth=0,service=0,southern=0,eastern=0,slots=0,second=0,rows=0,upper=0;
  const total=()=>Array.from(materials.values()).reduce((n,m)=>n+m.ni/3,0);
  for(const {bi,p,site} of blocks){
    const before=total(),edge=site.frontEdge,bay=Math.floor(site.width/6.8);
    const walls=walkupPlan(p,site,{edge,bay});
    assert.equal(walls.some(w=>w.emblem),site.side==='north');
    for(const [i,w] of walls.entries()){
      if(w.emblem)butterflies++;
      if(w.pediment)pediments++;
      if(w.sideDoor!==-1)stairs++;
      const detail={a:p[i],b:p[(i+1)%p.length],top:18.6,hi:0,par:1,
        trim:[1,1,1],tint:[.98,.9,.93],Q:buf('plain'),buf,cx:site.cx,cz:site.cz,bi};
      let panels=0;
      walkupPanels(w,detail,{quad(a,b,c,d,n,uv,col,seed){
        panels++;
        assert.equal(uv[0][1]%1,.25);
        assert.equal(uv[2][1]-uv[0][1],.75);
        assert.ok(Math.abs(c[1]-a[1]-9.3)<1e-6);
        assert.ok(Number.isInteger(seed));
      }},i);
      assert.equal(panels,w.cells.filter(c=>c==='window'||c==='balcony').length*2);
      const start=w.utility||w.pocket?total():0;
      const mark=w.southern||w.endBay||site.upper&&w.pocket?total():0;
      walkupTrim(w,detail);
      if(site.upper&&(w.endBay||w.pocket))upper+=total()-mark;
      else if(w.endBay)rows+=total()-mark;
      if(w.southern){
        if(bi>=953)eastern+=total()-mark;
        else southern+=total()-mark;
      }
      if(site.slotRow&&w.pocket&&site.roadIndex===492)second+=total()-start;
      else if(site.slotRow&&w.pocket)slots+=total()-start;
      else if(!site.upper&&(w.utility||w.pocket))service+=total()-start;
    }
    if(site.roadIndex===485)eighth+=total()-before;
  }
  assert.deepEqual([stairs,butterflies,pediments],[156,227,75]);
  assert.equal(buf('foyer').nv,156*5*4);
  let triangles=0;
  for(const [name,b] of materials){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite),name);
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    triangles+=b.ni/3;
  }
  // Separate the ten new 八街 courts and end grilles from the original rows.
  assert.ok(triangles-eighth-service-southern-eastern-slots-second-rows-upper<79000);
  assert.ok(eastern>1170&&eastern<1660,eastern+' triangles along the eastern screens');
  assert.ok(southern>1420&&southern<1690,southern+' triangles along the south wall');
  assert.ok(upper>2400&&upper<4200,upper+' triangles along Fifth and Seventh');
  assert.ok(rows>1360&&rows<2200,rows+' triangles on the two ends of the row');
  assert.ok(second>1400&&second<1800,second+' triangles in the Second Street recesses');
  assert.ok(slots>640&&slots<880,slots+' triangles in the service recess by First Street');
  assert.ok(service>2600&&service<2750,service);
  assert.ok(eighth<10650,eighth+' triangles on 八街');
  assert.ok(triangles-service-southern-eastern-slots-second-rows-upper<89650,triangles+' triangles');
});
