import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf} from '../world.js';
import {kangyiStair,stairSetback} from '../kangyi-stair.js';

const hi=16.39,top=hi+18.6,par=1;
const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,`${a} differs from ${b}`);

// The rectangular plan on 康怡三街 and the wider indented front beside
// it face slightly west of north. Measure both in their own wall frame.
function geometry(count,length,bearing){
  const x=-232.2,z=653.35,dx=Math.cos(bearing),dz=Math.sin(bearing);
  const edge=u=>[x+dx*u,z+dz*u];
  const cells={},buf=m=>cells[m]??=new Buf();
  kangyiStair({cells:Array(count),sideDoor:(count-1)/2},{
    a:edge(-length/2),b:edge(length/2),hi,top,par,Q:buf('plain'),buf,cx:x,cz:z,
    bi:count===5?993:996,tint:[.9,.9,.9],trim:[1,1,1]
  });
  const faces=[];
  for(const [mat,b] of Object.entries(cells)){
    for(let i=0;i<b.nv;i+=4){
      const points=[];
      for(let j=i;j<i+4;j++){
        const X=b.P[3*j]-x,Z=b.P[3*j+2]-z;
        points.push([X*dx+Z*dz,b.P[3*j+1],Z*dx-X*dz]);
      }
      const [xs,ys,ds]=[0,1,2].map(k=>points.map(p=>p[k]));
      faces.push({mat,x0:Math.min(...xs),x1:Math.max(...xs),
        y0:Math.min(...ys),y1:Math.max(...ys),d0:Math.min(...ds),d1:Math.max(...ds)});
    }
    for(let k=0;k<b.ni;k+=3){
      const [i,j,l]=b.I.subarray(k,k+3);
      const delta=v=>[0,1,2].map(t=>b.P[3*v+t]-b.P[3*i+t]);
      const [a,b0,c]=delta(j),[d,e,f]=delta(l),[u,v,w]=b.N.subarray(4*i,4*i+3);
      assert.ok((b0*f-c*e)*u+(c*d-a*f)*v+(a*e-b0*d)*w>0,mat+' has a reversed or flat face');
    }
  }
  return faces;
}

for(const [count,length,yaw] of [[5,18.301,Math.PI-.0109],[7,22.602,Math.PI-.0133]]){
  const faces=geometry(count,length,yaw),half=length/(count*2);
  test(count+'-bay stair light meets the tiled porch and has four continuous landing intervals',()=>{
    const glass=faces.filter(f=>f.mat==='foyer');
    assert.equal(glass.length,5);
    let bottom=hi+3.32;
    for(const [j,section] of glass.entries()){
      near(section.x0,-section.x1);
      assert.ok(section.x1/half>.4&&section.x1/half<.55);
      assert.ok(section.d1<-.15);
      near(section.y0,bottom);
      if(j<4)near(section.y1-bottom,3.1);
      bottom=section.y1;
    }
    assert.ok(faces.some(f=>f.mat==='metal'&&f.x0<0&&f.x1>0&&f.x1-f.x0<.1&&
      f.d0>glass[0].d1&&f.y0<=hi+3.321&&f.y1>=bottom-.001),'central mullion');
    const base=faces.find(f=>f.y0<hi+.001);
    near(base.d0,0);near(base.x0,-half);near(base.x1,half);near(base.y1,glass[0].y0);
  });
  test(count+'-bay lowered roof closes the notch at the deck and both wing returns',()=>{
    const deck=top+par-3.1;
    const floor=faces.find(f=>Math.abs(f.y0-deck)<.001&&Math.abs(f.y1-deck)<.001);
    near(floor.x0,-half);near(floor.x1,half);near(floor.d0,-stairSetback);
    const upright=faces.filter(f=>f.y1>deck+.001);
    assert.equal(upright.length,3);
    for(const f of upright){
      near(f.y0,deck);near(f.y1,top+par);near(f.d0,-stairSetback);
      if(f.x1-f.x0<.001){near(Math.abs(f.x0),half);near(f.d1,0)}
      else{near(f.x0,-half);near(f.x1,half);near(f.d1,-stairSetback)}
    }
    assert.ok(faces.every(f=>f.x0>=-half-.001&&f.x1<=half+.001));
  });
}
