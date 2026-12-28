import {northFront} from './cuiyi-seventeen-north.js';
import {seventeenFront} from './cuiyi-seventeen-front.js';
import {sixteenHood,sixteenCap} from './cuiyi-sixteen-west.js';
import {porchEntry,porchNumber} from './cuiyi-porch.js';
import {courtStair,courtCanopy,courtLanterns} from './cuiyi-stairs.js';

// One atlas for mapped Qingyi addresses. The portal render uses no generated
// building numbers. The street prefix is the estate name on local signs.
export function qingyiPlates(entries,g,columns=16){
  const plates=new Map();
  g.fillStyle='#124779';g.fillRect(0,0,2048,2048);
  g.textAlign='center';g.textBaseline='middle';
  for(const [i,{qingyi:{street,address}}] of entries.entries()){
    const x=(i%columns)*128,y=Math.floor(i/columns)*128;
    const number=address.match(/(\d+)栋$/)[1];
    g.strokeStyle='#d5e8f8';g.lineWidth=2;
    g.strokeRect(x+5,y+5,118,118);
    g.fillStyle='#fff';g.font='bold 23px "Noto Sans CJK SC", sans-serif';
    g.fillText('祈福'+street,x+64,y+26,109);
    g.font='bold 79px sans-serif';g.fillText(number,x+64,y+81,103);
    const left=(x+2)/2048,right=(x+126)/2048,top=1-(y+2)/2048,bottom=1-(y+126)/2048;
    plates.set(address,[[left,bottom],[right,bottom],[right,top],[left,top]]);
  }
  return plates;
}

const uv=[[0,0],[1,0],[1,1],[0,1]];
const northNumbers=new Map([[41,['15']],[913,['11']],[915,['7']],[40,['3','1']]]);
export function qingluDoors(tops,{ground,box,buf,plates}){
  for(const {p,qingyi,cuiyi,walkup:e,lo} of tops){
    if(!e||!qingyi&&!cuiyi)continue;
    const {x,y,z,dx,dz,nx,nz,depth,grade,low,steps}=e;
    const angle=Math.atan2(-dz,dx),n=[nx,0,nz];
    const pt=(s,h,d)=>[x+dx*s+nx*d,y+h,z+dz*s+nz*d];
    const block=(s,h,d,w,H,D,c,m='plain')=>box(m,...pt(s,h,d),w,H,D,c,angle);
    const front=(material,s,h,d,w,H,c,tex=uv)=>buf(material,x,z).quad(
      pt(s-w/2,h,d),pt(s+w/2,h,d),pt(s+w/2,h+H,d),pt(s-w/2,h+H,d),n,tex,c);
    const stone='#dfd9c9',white='#f6f2e7',dark='#273732';
    const rise=lo-y;
    block(0,low-y-.15,.055,2.84,rise+y-low+3.23,.12,stone);
    const north=northFront(p,cuiyi,e);
    const tiled=sixteenHood(p,cuiyi,e)||!!seventeenFront(p,cuiyi,e)||!!north;
    if(north)for(const [j,d] of (northNumbers.get(north.owner)||[]).entries())porchNumber(buf,e,j,d);
    if(e.sill||tiled)porchEntry({buf,e,pt,front,block});
    else{
      block(0,0,.135,1.92,2.53,.1,'#354841','lobbyGlass');
      block(0,0,.206,.075,2.52,.05,dark,'metal');
      block(0,2.12,.206,1.91,.075,.05,dark,'metal');
    }
    for(const side of [-1,1]){
      const s=side*1.165;
      if(!e.sill&&!tiled)block(side*.12,.9,.24,.035,.52,.095,'#ba9864','metal');
      block(s,low-y-.1,.72,.44,y-low+2.69,1.31,white);
      block(s,low-y-.1,.72,.53,y-low+.45,1.38,stone);
      block(s,2.34,.72,.52,.095,1.36,stone);
      block(s,2.49,.71,.62,.13,1.43,white);
      block(s,1.94,1.45,.165,.27,.175,'#232623','metal');
      block(s,2.21,1.45,.225,.05,.21,'#232623','metal');
      front('lobbyGlass',s,1.972,1.543,.108,.21,[1,.81,.52]);
    }
    block(0,2.57,.72,2.98,.34,1.47,stone);
    block(0,2.92,.71,3.08,.13,1.55,white);
    if(qingyi){
      front('qingyiNumber',0,2.578,1.467,.33,.33,[1,1,1],plates.get(qingyi.address));
    }else if(courtStair(cuiyi,e)){
      const cap={buf,x,z,pt,block,n,dx,dz};
      if(tiled){
        sixteenCap(cap);
        courtLanterns(block);
      }else courtCanopy(cap);
    }else{
      buf('tile',x,z).quad(pt(-1.56,3.05,1.49),pt(1.56,3.05,1.49),pt(1.33,3.68,.02),pt(-1.33,3.68,.02),
        [nx*.394,.919,nz*.394],[[0,0],[1.6,0],[1.6,.76],[0,.76]],[1,.83,.7]);
      for(const side of [-1,1]){
        const q=[pt(side*1.56,3.05,1.49),pt(side*1.33,3.05,.02),pt(side*1.33,3.68,.02),pt(side*1.56,3.062,1.49)];
        buf('plain',x,z).quad(...q,[side*dx,0,side*dz],uv,[.76,.74,.69]);
      }
    }
    // A high foundation on the downhill side exposes a glazed landing
    // between the entrance and the first full storey.
    if(tiled&&rise>1.03){
      front('plain',0,3.67,.122,1.925,rise-.39,[.028,.03,.028]);
    }else if(rise>1.03){
      const h=qingyi?3.15:3.71;
      front('foyer',0,h,.122,1.12,rise+3-h,[.44,.49,.47]);
      block(0,rise+3,.15,1.5,.105,.31,white);
    }
    // These six sills meet the flared tiles of the street model directly.
    if(e.sill)continue;
    for(let j=0;j<steps;j++){
      const d=1.37-.26*j,Y=grade+(y-grade)*(j+1)/steps;
      block(0,low-y-.22,d/2,2.07,Y-low+.22,d,j===steps-1?white:'#aaa599');
    }
    const count=Math.ceil((depth-1.26)/.65),pad=buf('pave',x,z);
    const foot=(s,i)=>{
      const p=pt(s*.94,0,1.26+(depth-1.26)*i/count);
      p[1]=ground(p[0],p[2])+.055;
      return p;
    };
    for(let j=0;j<count;j++){
      const q=[foot(1,j),foot(-1,j),foot(-1,j+1),foot(1,j+1)];
      pad.quad(...q,[0,1,0],q.map(([a,,b])=>[a*.7,b*.7]),[.85,.78,.7]);
    }
  }
}
