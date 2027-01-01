import test from 'node:test';
import assert from 'node:assert/strict';
import {lowerWestY} from '../academy-site.js';
import {walkX,bays,westArcade,firstBay,pitch} from '../academy-arcade.js';
import {lin} from '../mesh-buffer.js';
import {groundStart} from '../campus-grounds.js';
import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import {rng} from '../world.js';
import {courtPassage} from '../dorm-passage.js';

function arcade(compact){
  const lamps=new Map(),cords=[],rims=[];
  westArcade({compact,lin,ground:()=>lowerWestY,box(){},solid(){},
    cyl(m,x,y,z,r,h,c,n){
      if(x!==walkX)return;
      if(!lamps.has(z))lamps.set(z,[]);
      lamps.get(z).push({y,h,n});
    },
    buf:(m,x,z)=>({quad(a,b,c,d,n){
      if(m!=='white')return;
      if(x<walkX-1.8)cords.push([a,b,c,d]);
      if(x===walkX&&n[1]===0&&c[1]-a[1]>.3&&Math.abs(a[0]-walkX)<.45)rims.push([z,a,b,c,d]);
    }})});
  return {lamps,cords,rims};
}

test('court-side cords stay outside the columns and the low dome sections meet the trim',()=>{
  const {lamps,cords}=arcade(true);
  assert.ok(cords.length>0&&cords.length*2<=160);
  for(const q of cords)for(const [x,y] of q){
    assert.ok(x<walkX-1.78&&y>lowerWestY+.8);
    if(y>lowerWestY+3.98)assert.ok(x>=walkX-1.935,'fixed under the side beam');
  }
  assert.equal(lamps.size,bays+1);
  for(const parts of lamps.values()){
    assert.ok(parts.reduce((n,p)=>n+p.n,0)<=36);
    parts.sort((a,b)=>a.y-b.y);
    assert.ok(parts[0].y>lowerWestY+3);
    for(let i=1;i<parts.length;i++)assert.ok(parts[i-1].y+parts[i-1].h+.0001>=parts[i].y);
  }
});

test('each deep skylight has a continuous open bore in both profiles',()=>{
  for(const compact of [true,false]){
    const {rims}=arcade(compact);
    assert.equal(rims.length,10*(compact?24:32));
    for(const [z,...q] of rims)for(const [x,,v] of q)
      assert.ok(Math.abs(Math.hypot(x-walkX,v-z)-.445)<1e-6);
  }
});

test('crossbeams meet the ceiling and side beams with a lighter centre under each lamp',()=>{
  for(const compact of [true,false]){
    const beams=new Map();
    westArcade({compact,lin,ground:()=>lowerWestY,box(){},solid(){},cyl(){},
      buf:(m,x,z)=>({quad(a,b,c,d,n,uv,col,seed,shade){
        if(m!=='white'||x!==walkX||Math.abs(a[1]-lowerWestY-3.987)>.00001)return;
        if(!beams.has(z))beams.set(z,[]);
        beams.get(z).push(n.join());
        for(const [i,p] of [a,b,c,d].entries()){
          const side=Math.abs(p[0]-walkX),high=p[1]>a[1];
          assert.ok(side===0||Math.abs(side-1.457)<.00001);
          assert.ok(Math.abs(Math.abs(p[2]-z)-.2675)<.00001);
          if(high)assert.ok(Math.abs(p[1]-lowerWestY-4.336)<.00001);
          const shaded=n[1]?side>0:high;
          assert.equal(shade[i],shaded?.72:1);
        }
      }})});
    assert.equal(beams.size,bays+1);
    for(let i=0;i<=bays;i++)assert.deepEqual(beams.get(firstBay+i*pitch).sort(),
      ['0,-1,0','0,-1,0','0,0,-1','0,0,1']);
  }
});

test('the arcade roof covers every bay except the ten shaded openings',()=>{
  for(const compact of [true,false]){
    let roof=0,edges=0,walls=0;
    westArcade({compact,lin,ground:()=>lowerWestY,box(){},solid(){},cyl(){},
      buf:m=>({quad(a,b,c,d,n,uv,col,seed,shade){
        if(m!=='white')return;
        // The colour buffer stores each linear channel in units of 1/32768.
        if(shade)assert.ok(Math.max(...col)*Math.max(...shade)<2);
        if(n[1]===1){
          const area=(p,q)=>(p[2]-a[2])*(q[0]-a[0])-(p[0]-a[0])*(q[2]-a[2]);
          roof+=(area(b,c)+area(c,d))/2;
        }
        if(Math.abs(b[2]-a[2])>74)edges++;
        if(c[1]-a[1]>.3&&Math.abs(a[0]-walkX)<.45){
          assert.ok(shade[2]>shade[0]);
          walls++;
        }
      }})});
    const n=compact?24:32,hole=n*.445**2*Math.sin(2*Math.PI/n)/2;
    assert.ok(Math.abs(roof-(bays*pitch*3.72-10*hole))<1e-6);
    assert.equal(edges,2);
    assert.equal(walls,10*n);
  }
});

test('Photo 1 shows the near columns, first skylight and the two lamps between openings',()=>{
  const {x,z,h,photo}=groundStart('#campus/skylights');
  const cam=new PerspectiveCamera(62,photo.aspect,.1,300);
  cam.zoom=photo.zoom;
  cam.position.set(x,lowerWestY+1.62,z);
  cam.rotation.set(photo.tilt,-h,0,'YXZ');
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const project=(x,y,z)=>new Vector3(x,y,z).project(cam);
  for(const compact of [true,false]){
    const {lamps,rims}=arcade(compact);
    const centres=[...new Set(rims.map(([z])=>z))];
    for(let j=1;j<centres.length;j++){
      const left=centres[j-1],right=centres[j];
      assert.equal([...lamps.keys()].filter(z=>z>left&&z<right).length,2);
    }
    const bay=firstBay+17*pitch;
    // Compare visible silhouette extrema. The right column is partially
    // cropped in the supplied 1536 × 2048 frame.
    for(const [s,left,foot] of [[-1,133,1690],[1,1407,1710]]){
      const n=compact?16:20;
      const row=Array.from({length:n},(_,i)=>{
        const t=i*2*Math.PI/n;
        return project(walkX+1.56*s+.218*Math.sin(t),lowerWestY+.013,bay+.218*Math.cos(t));
      });
      assert.ok(Math.abs(Math.min(...row.map(p=>768*(1+p.x)))-left)<10);
      assert.ok(Math.abs(Math.max(...row.map(p=>1024*(1-p.y)))-foot)<20);
    }
    const rim=project(walkX,rims[0][1][1],centres[8]);
    assert.ok(Math.hypot(768*(1+rim.x)-841,1024*(1-rim.y)-290)<32);
  }
});

test('both planted rows, ten roof openings and dorm through walk use the existing material budget',()=>{
  for(const compact of [true,false]){
    const mats={vergeSprays:{},white:{clone:()=>({})}},sizes=[];
    const g=new Proxy({},{get:()=>()=>g});
    let tris=0;
    const site={compact,lin,rng,mats,ground:()=>lowerWestY,box(){tris+=12},solid(){},
      cv(w,h){sizes.push(w*h);return [{},g]},tx(){},speck(){},cyl(...p){tris+=4*p[7]},
      buf(){return {quad(){tris+=2}}}};
    westArcade(site);
    // The clipped hedges are now rounded and close to the soil, which
    // costs about 6,000 triangles over the 74 m run.
    assert.ok(tris>18900&&tris<=(compact?25400:26900),String(tris));
    assert.equal(sizes.length,2);
    assert.ok(sizes[0]+sizes[1]<=640000);
    tris=0;
    courtPassage(site);
    assert.equal(sizes.length,2);
    assert.ok(tris>400&&tris<500,String(tris));
  }
});
test('the two court-side bins sit beside shafts and leave the same aisle in both profiles',()=>{
  for(const compact of [true,false]){
    const stops=[],boxes=[],panels=[];
    westArcade({compact,lin,ground:()=>lowerWestY,box:(...a)=>boxes.push(a),
      solid:(...a)=>stops.push(a),cyl(){},
      buf:m=>({quad:(...q)=>{if(m==='metal')panels.push(q)}})});
    const bins=stops.filter(([x,z,w,d])=>w===.53&&d===.516);
    assert.equal(bins.length,2);
    for(const [x,z,w,d] of bins){
      const bay=(z-firstBay)/pitch;
      assert.ok(x+w/2<walkX-1.33&&x-w/2>walkX-1.95);
      assert.ok((bay%1)*pitch>d/2+.218,'clears the column');
      assert.ok(boxes.some(([m,u,h,v,W,H,D])=>m==='metal'&&x===u&&z===v&&
        W===w&&D===d&&h>lowerWestY+.9));
      const faces=panels.filter(([[u,h,v]])=>Math.abs(v-z)<.25&&Math.abs(u-x)<.25);
      assert.equal(faces.filter(([a,b,c])=>c[1]-a[1]>.55).length,21);
      assert.ok(faces.every(q=>q.slice(0,4).flat().every(Number.isFinite)));
    }
  }
});
