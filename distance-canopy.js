// Distant trees keep their own species, branching pattern and dimensions.
// Bake three fixed profiles from the same fork positions used by the close
// branches. They stay still in world space when the rider looks around.
import {BufferGeometry,Float32BufferAttribute} from './lib/three.module.min.js';

export function canopyProfile({tips,W},radius,height,cluster,type,leafMat,rng){
  const palm=type===4;
  const mat=leafMat(g=>{
    for(let i=0;i<3;i++){
      const overhead=i===2,rng1=rng(310+type*11+i);
      const width=2*radius,step=124/width;
      const project=v=>[(i===1?v.z:v.x)*step+64,overhead?64+v.z*step:126-v.y*124/height];
      const depth=v=>i===0?v.z:i===1?v.x:v.y;
      g.save();g.translate(i===1?128:0,overhead?128:0);
      g.beginPath();g.rect(2,2,124,124);g.clip();
      g.lineCap='round';
      if(palm){
        if(!overhead){
          g.lineWidth=5.6;g.strokeStyle='#726753';
          g.beginPath();g.moveTo(64,128);g.lineTo(64,31);g.stroke();
        }
        for(let k=0;k<18;k++){
          const a=k*2.4,dx=Math.cos(a+(i===1?Math.PI/2:0)),dz=Math.sin(a);
          const span=(2.88+rng1()*.48)*(k<5?.77:1);
          const slope=1.1-1.49*k/18;
          const point=t=>project({x:dx*t*span,y:7.45+3.23*t*(slope-t*.68),z:dz*t*span});
          g.strokeStyle=k%2?'#55642a':'#344922';g.lineWidth=1.15;
          g.beginPath();g.moveTo(...point(0));
          for(let j=1;j<=18;j++)g.lineTo(...point(j/18));
          g.stroke();
          for(let j=1;j<30;j++)for(const side of [-1,1]){
            const t=j/30,[x,y]=point(t),[u,v]=point(t+.055),s=Math.sin(t*Math.PI)*side;
            g.strokeStyle=j%3?'#53652c':'#657334';g.lineWidth=1.36;
            g.beginPath();g.moveTo(x,y);g.lineTo(u-s*dz*6,v+(overhead?s*dx*6:5+s*2));g.stroke();
          }
        }
      }else{
        for(const [a,b,r]of W){
          g.strokeStyle=r>.13?'#584d39':'#413d2c';
          g.lineWidth=Math.max(.59,r*step*2);
          g.beginPath();g.moveTo(...project(a));g.lineTo(...project(b));g.stroke();
        }
        const order=tips.slice().sort((a,b)=>depth(a)-depth(b));
        for(const tip of order){
          const [x,y]=project(tip);
          const light=Math.min(1,Math.max(0,.36+.64*tip.y/height+.09*depth(tip)/radius));
          const s=cluster*(.71+.38*rng1())*step;
          const tier=type===3&&!overhead;
          const spread=tier?.39:.85;
          // Dark body, broken silhouette and sunlit terminal leaves.
          for(let k=0;k<46;k++){
            const a=rng1()*Math.PI*2,d=k?Math.sqrt(rng1())*s:0;
            const h=type===2&&k>12&&rng1()<.48?324:79+rng1()*19;
            const l=k?light*(14+rng1()*20):13*light;
            g.fillStyle='hsl('+h+','+(h>200?44:32+rng1()*20)+'%,'+(h>200?l+24:l)+'%)';
            g.beginPath();g.ellipse(x+d*Math.cos(a),y+d*Math.sin(a)*spread,
              k?.176*s:.75*s,k?.124*s:.69*s*spread,tier?a*.04:a,0,Math.PI*2);g.fill();
          }
        }
      }
      g.restore();
    }
  });
  const P=[],N=[],U=[],I=[],C=[];
  for(let i=0;i<3;i++){
    const top=i===2,ox=i===1?.5:0,oy=top?0:.5;
    const ry=top?height*(palm?.76:.67):0;
    // Two shallow ridges preserve volume from steep oblique views.
    for(let j=0;j<3;j++)for(let k=0;k<2;k++){
      const a=(j-1)*radius,b=k*height,d=j===1?0:-radius*.087;
      if(top)P.push(a,ry+Math.abs(d)*-.88,(1-k*2)*radius);
      else if(i===0)P.push(a,b,d);
      else P.push(d,b,a);
      const nx=top||i===0?(j-1)*.5:0,nz=i===1?(j-1)*.5:top?(.5-k)*.66:0;
      N.push(nx,1,nz);U.push(ox+j*.25,oy+k*.5);
      const shade=top?.98:.69+k*.47;
      C.push(shade,shade,shade);
    }
    for(let j=0;j<2;j++){
      const q=i*6+j*2;
      I.push(q,q+2,q+1,q+1,q+2,q+3);
    }
  }
  const geo=new BufferGeometry();
  for(const [name,arr,n]of [['position',P,3],['normal',N,3],['uv',U,2],['color',C,3]])
    geo.setAttribute(name,new Float32BufferAttribute(arr,n));
  geo.setIndex(I);
  return [geo,mat];
}

// Keep the fork that joins each limb to its leaves. At middle distance
// the three secondary limbs taper to triangle fans, without the small
// terminal twigs. These end at the same positions in both versions.
export function broadleafWood(branches, close) {
  const out = [];
  for (const segment of branches) {
    const [a,b,base,tip,level] = segment;
    if (!close) {
      if (level < 2) out.push(segment);
      else if (level === 2) out.push([a,b,base,0,level]);
    } else if (level === 1) {
      // Bow out before turning up towards the light. Keep the two ends
      // fixed so the same forks and crowns work at every distance.
      const phase = b.x*17 + b.z*11;
      const joint = a.clone().lerp(b,.47+.129*Math.sin(phase));
      const dx=b.x-a.x, dz=b.z-a.z;
      const bow=.083+.023*Math.cos(phase), side=.065*Math.sin(phase*3);
      joint.x += bow*dx-side*dz;
      joint.z += bow*dz+side*dx;
      joint.y -= .05;
      const width = base*.86;
      out.push([a,joint,base,width,level],[joint,b,width,tip,level]);
    } else out.push(segment);
  }
  return out;
}
