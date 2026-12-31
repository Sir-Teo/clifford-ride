import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {academyLift} from '../academy-site.js';
import {galleryPair,galleryTiles,galleryFittings} from '../academy-gallery.js';
import {galleryGarden} from '../academy-lawn.js';

W.setData(data);
W.prepRoads();
const lift=(x,z)=>academyLift(x,z,W.ground);
const close=(x,y,epsilon=.0001)=>assert.ok(Math.abs(x-y)<epsilon,x+' vs '+y);

test('the five west fittings sit under straight beam spans and have closed lower faces',()=>{
  const top=W.ground(307.65,-152.45)+3.63,faces=[];
  galleryFittings({...W,box(){},buf:()=>({quad:(...args)=>faces.push(args)})},top);
  assert.equal(faces.length*2,80);
  for(let i=1;i<6;i++){
    const [[a,b]]=galleryPair(-1,i,true),[[c,d]]=galleryPair(-1,i+1,true);
    const x=(a+c)/2,z=(b+d)/2;
    const group=faces.filter(([[u,,v]])=>Math.hypot(x-u,z-v)<.1);
    assert.equal(group.length,8);
    const rim=new Set(),base=new Set();
    for(const [A,B,C,D,n] of group)for(const [u,h,v] of [A,B,C,D]){
      assert.ok(h<=top&&h>top-.1);
      if(n[1]===-1)base.add([u,h,v].join());
      else if(h<top)rim.add([u,h,v].join());
      else close(Math.hypot(x-u,z-v),.078);
    }
    assert.equal(rim.size,6);
    assert.deepEqual(base,rim);
  }
});

test('Lower Elementary gallery risers follow the walking step without covering the drain',()=>{
  for(const s of [-1,1]){
    let ends=0;
    galleryTiles({...W,buf:()=>({quad(a,b,c,d,n){
      if(n[1])return;
      if(Math.abs(n[0]+s)<.0001)ends++;
      for(let i=0;i<=10;i++){
        const x=a[0]+(b[0]-a[0])*i/10,z=a[2]+(b[2]-a[2])*i/10;
        // The half-step should lie on the exposed edge, including the
        // oblique cut at the first pair and both folds near the portal.
        close(lift(x,z),.17,.008);
        assert.ok(Math.hypot(x-307.65,z+152.45)>20.36+.366);
        close(lift(x+.25*n[0],z+.25*n[2]),.116);
      }
    }})},s,true);
    assert.equal(ends,6);
    const centre=i=>{
      const [[x,z],[u,v]]=galleryPair(s,i,true);
      return [(x+u)/2,(z+v)/2];
    };
    for(let i=0;i<6;i++){
      const [x,z]=centre(i),[u,v]=centre(i+1);
      for(let t=0;t<=1;t+=.025)close(lift(x+(u-x)*t,z+(v-z)*t),.224);
    }
    // From the last pair, descend behind the outer pier. Walk across
    // the gable without a second step on the classroom approach.
    const [x,z]=centre(6);
    let last=.224;
    for(let i=0;i<=300;i++){
      const h=lift(x+(307.65-x)*i/300,z+(-130.65-z)*i/300);
      assert.ok(Math.abs(h-last)<.01);
      last=h;
    }
    close(last,.116);
  }
});

test('Turf beneath the southwest palm clears the actual paving triangles',()=>{
  // Same grid and diagonal as the 88 × 65 m courtyard patch.
  function pavement(x,z){
    const X=(x-254)*30/88,Z=(z+190)*22/65;
    const i=Math.floor(X),j=Math.floor(Z),u=X-i,v=Z-j;
    const y=(a,b)=>W.ground(254+(i+a)*88/30,-190+(j+b)*65/22);
    return .116+(u+v<1?(1-u-v)*y(0,0)+u*y(1,0)+v*y(0,1):
      (u+v-1)*y(1,1)+(1-v)*y(1,0)+(1-u)*y(0,1));
  }
  let area=0;
  galleryGarden({...W,solid(){},buf:m=>({quad(a,b,c,d,n){
    if(m!=='hedge'||n[1]!==1)return;
    area+=Math.abs((b[0]-a[0])*(d[2]-a[2])-(b[2]-a[2])*(d[0]-a[0]));
    for(const p of [b,d])for(let i=0;i<=12;i++)for(let j=0;j<=12-i;j++){
      const [x,y,z]=a.map((q,k)=>q+((p[k]-q)*i+(c[k]-q)*j)/12);
      assert.ok(y>pavement(x,z)+.003,[x,y,z]);
    }
  }})},286.68,-132.52,-1,1);
  close(area,4.3*6.08,.01);
});
