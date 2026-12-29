// Inside corner of 609 and 612. The Baidu trail is several metres
// west of the mapped road. Anchor both tangents to the rendered kerbs.
import {kerbFrame} from './kerb-frame.js';
const axis=[[-318.3,-682.97]];
for(let i=0;i<=13;i++){
  const a=(i/13-1)*1.97;
  axis.push([-308.67+3.23*Math.cos(a),-683.06+3.23*Math.sin(a)]);
}
axis.push([-305.12,-633.35]);
export const wardWalk=kerbFrame(axis);
wardWalk.length=wardWalk.spans.reduce((d,r)=>d+r.l,0);
const width=.98,apron=4.55,begin=8,end=16;
const level=s=>.147+.081*Math.min(1,s/1.7,(wardWalk.length-s)/1.7);
export function wardLift(x,z){
  if(x< -319||x> -300||z< -691||z> -633)return 0;
  const p=wardWalk.station(x,z,-width,width);
  if(p)return level(p[0]);
  if(z< -681&&x> -313){
    const q=wardWalk.station(x,z,width,apron);
    if(q&&q[0]>=begin&&q[0]<=end)return .125;
  }
  return 0;
}

// Keep the same tree instances behind the footway. In the 2019 south
// view the lawn, rather than the red path, carries the tree trunks.
export function wardTrees(items){
  for(const t of items)if(t.k<=2&&t.x> -320&&t.x< -297&&t.z>=-695&&t.z<=-633){
    if(t.k===2){
      if(t.z< -680&&t.z> -688){
        t.z+=3.18;
        if(t.x> -307)t.x-=1.35;
      }
      else if(t.x> -306.5&&t.z>=-680)t.x-=2.7;
      continue;
    }
    if(t.x===-308.9&&t.z===-694.5)t.x=-316;
    if(t.x===-297.9&&t.z===-689.2){t.x=-297.1;t.z=-681;}
    if(t.x===-316.8&&t.z===-683.6)t.z=-680.95;
    else if(t.x===-309.9&&t.z===-686)t.z=-682.9;
    else if(t.x>=-305.3&&t.x<=-305)t.x-=2.65;
    else if(t.x===-306.5&&t.z===-635.4)t.z-=2.08;
  }
}

export function hospitalWalk({buf,ground,lin,sign,solid,box}){
  const lane=buf('lane',-307,-686),cement=lin('#c7ccd2');
  const base=buf('pave',-305,-678),edge=buf('plain',-305,-678);
  const up=[0,1,0],tile=lin('#ce9082'),guide=lin('#dbaf63');
  const bands=[lin('#dba231'),lin('#353636')];
  const point=(s,d,h)=>{
    const [x,z]=wardWalk.point(s,d);
    return [x,ground(x,z)+level(s)+h,z];
  };
  const quad=(mesh,q,color,n=up)=>mesh.quad(...q,n,q.map(([x,,z])=>[x/2,z/2]),color);
  let index=0;
  for(const {s,l,u,v} of wardWalk.spans){
    const count=Math.ceil(l/.82);
    for(let i=0;i<count;i++){
      const a=s+i*l/count,b=s+(i+1)*l/count;
      const strip=(mesh,d,D,h,c)=>quad(mesh,[point(a,d,h),point(b,d,h),point(b,D,h),point(a,D,h)],c);
      strip(base,-width,.81,0,tile);
      // Cover the wedge between the two straight cuts. Lap the apron
      // under the road so the original asphalt receives the paint.
      if(b>begin&&a<end){
        const from=Math.max(a,begin),to=Math.min(b,end);
        const P=(s,d)=>{
          const [x,z]=wardWalk.point(s,d);
          return [x,ground(x,z)+.125,z];
        };
        quad(lane,[P(from,.92),P(to,.92),P(to,apron),P(from,apron)],cement);
      }
      if(a<18){
        strip(edge,-.22,.11,.008,guide);
        for(let j=0;j<3;j++)strip(edge,-.17+j*.102,-.14+j*.102,.014,bands[0]);
      }
      const color=bands[index++%2];
      strip(edge,.81,width,0,color);
      quad(edge,[point(a,width,0),point(b,width,0),point(b,width,-.19),point(a,width,-.19)],color,[v,0,-u]);
      quad(edge,[point(a,-width,0),point(a,-width,-.27),point(b,-width,-.27),point(b,-width,0)],tile,[-v,0,u]);
    }
  }
  // Freestanding directory opposite the lawn. Only the legible
  // destinations and arrows from the west-facing panel are reproduced.
  const x=-308.65,z=-694.56,h=ground(x,z),yaw=-.43;
  box('plain',x,h-.03,z,.89,2.12,.18,'#523832',yaw);
  solid(x,z,.89,.18,yaw);
  sign('',x+.1*Math.sin(yaw),h+1.12,z+.1*Math.cos(yaw),yaw,.79,1.84,{
    pixelsPerMetre:112,glow:0,bg:'#ece7db',draw(g,w,H){
      g.fillStyle='#ece7db';g.fillRect(0,0,w,H);
      g.fillStyle='#503931';g.fillRect(0,0,w,.14*H);
      g.textAlign='center';g.textBaseline='middle';
      g.font='bold '+w*.165+'px sans-serif';g.fillStyle='#fff9ed';
      g.fillText('祈 福 医 院',w*.5,H*.07);
      g.fillStyle='#3e322e';
      for(const [i,text] of ['← 1号楼','→ 2号楼','← 3号楼'].entries()){
        g.fillText(text,.48*w,(.28+i*.28)*H);
        if(i<2)g.fillRect(.1*w,(.418+i*.28)*H,.8*w,1);
      }
    }
  });
}
