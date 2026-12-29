// 湖畔豪庭, looking west across 环湖西路. See docs/lakeview-verge.md.
import {parkingNotice} from './fuyi-span.js';
import {fitHupan} from './hupan-site.js';

export const vergeSpan=[745,832];
const mid=778.5,iron='#313131',white='#efece3';
export function vergeItems(row){
  const [x,z,k,a]=row;
  // Keep the old plants in survey order. Leave room for the pedestrian
  // route, the two portable signs and the continuous grass shoulder.
  if(z<7450||z>8320)return row;
  if(k===1&&x>=2306&&x<=2307)return [2264,z===7775?7747:z,k,a];
  if(k===2&&x>=2295&&x<=2296)return [Math.abs(z-7785)<52?2280:2241,z,k,a];
  if(x===2292&&z===7625&&k===0)return [2247,z,k,a];
  if(x===2342&&z===7759&&k===4)return [x,7883,k,a];
  return row;
}

function boundary(W,site){
  const {box,ground}=W,{z,pitch,base,deck}=fitHupan(site,ground);
  const top=base+deck+1.76;
  // A darker planted backing above the pale stone band and alternating
  // square piers. The existing garden wall still supports the raised lot.
  const a=z-pitch/2,b=z+pitch/2;
  for(let i=0;i<3;i++){
    const t=a+i*pitch/3,u=t+pitch/6,y=ground(222.9,u);
    const h=top-y;
    box('hedge',222.88,y-.16,u,1.15,Math.min(2.13,h-.58),pitch/3+.02,'#87a567');
    box('hedge',222.22,top-.789,u,.225,.773,pitch/3+.015,'#91a86b');
    box('white',222.2,top-.864,u,.31,.092,pitch/3+.015,'#d5cfbc');
    for(const h of [.68,.1])box('metal',222.36,top-h,u,.035,.043,pitch/3,iron);
    const rail=W.buf('metal',222,u),tint=W.lin(iron);
    for(let j=1;j<20;j++){
      const Z=t+j*pitch/60;
      const p=(dz,h)=>[222.36,top-h,Z+dz];
      rail.quad(p(-.016,.76),p(-.016,.025),p(.016,.025),p(.016,.76),
        [1,0,0],[[0,0],[0,1],[1,1],[1,0]],tint);
    }
  }
  for(let j=0;j<4;j++){
    if(j===3&&!site.end)continue;
    const t=j===3?b:a+j*pitch/3,y=ground(222,t);
    const Y=top+(j%3===0?.54:.19);
    box('white',222.23,y-.14,t,.47,Y-y+.14,.42,white);
    box('white',222.23,Y,t,.56,.135,.52,'#cecabb');
    box('white',222.23,Y+.135,t,.67,.068,.61,white);
  }
}

export function southVerge(W,compact,leaf){
  const {D,box,ground,cyl,solid,sign}=W;
  const sites=D.hupan.sites.filter(s=>s.front===-1&&(s.group===4&&s.j>=3||s.group===5&&s.j<=3));
  for(const s of sites)boundary(W,s);
  for(const dir of [-1,1]){
    // Show both iron leaves folded back. In May 2017 the leaves meet
    // across this gap. Opening them keeps the existing walk connected.
    const z=mid+dir*1.69,y=ground(223,z);
    for(const h of [.15,1.66,1.84])box('metal',223.03,y+h,z,1.68,.057,.081,iron);
    for(let j=0;j<14;j++)box('metal',222.23+j*.123,y+.085,z,.037,1.846,.047,iron);
    solid(223.03,z,1.68,.081);

    const t=mid+dir*4.1,x=227.95,Y=ground(x,t);
    for(let i=0;i<(compact?20:34);i++){
      const a=i*2.399,r=.58+(i%5)*.176;
      leaf(W,x,Y+.38,t,a,1.01-r*.54,r,.137,i%3?[.49,.74,.22]:[.74,.91,.49]);
    }
    for(let i=0;i<6;i++)leaf(W,x,Y-.02,t,i*1.047,.74,.25,.146,[.65,.84,.36]);
    // Short red and yellow-green underplanting along the curved edge.
    for(let i=0;i<26;i++){
      const a=i*.073-.89,u=x+.97*Math.cos(a),v=t+1.47*Math.sin(a);
      for(let j=0;j<(compact?2:4);j++)
        leaf(W,u,ground(u,v),v,j*1.59+i,.23+.08*Math.cos(i+j),.18,.092,
          (i%8<4?[1.2,.25,.18]:[1.32,1.58,.42]));
    }
    // The pair of nearly flush round covers at the mouth of the gap.
    const u=226.98+dir*.11,v=mid+dir*.57;
    cyl('iron',u,ground(u,v)-.058,v,.309,.074,'#695f51',14);
  }
  for(const z of [765.2,819.7]){
    const x=229.65,y=ground(x,z);
    for(const t of [-.47,.47])box('metal',x,y-.055,z+t,.032,.958,.038,'#bcbcb5');
    box('metal',x,y+.579,z,.033,.603,.919,'#203963');
    sign('',x+.024,y+.88,z,Math.PI/2,.92,.604,
      {draw:parkingNotice,streetPlate:true,pixelsPerMetre:198,glow:.044});
  }
}
