import {makeLanding,landingPlants} from './shan-landing.js';
import {makeShanUtility} from './shan-utility.js';

// Two tree-fringed rectangles at the west ends of rows w2 and w8.
// The northern front resolves on road 13. On the southern building only
// the flat roof, raised pale edges and a projecting hood resolve clearly.
// One low storey, entrance and openings remain estimates. No use,
// street number or residential units are assigned to these buildings.
export const shanAncillary=[
  {x:-1288,z:41.6,width:13.2,depth:16.6},
  {x:-1258,z:337.3,width:12.9,depth:16.4}
].map(s=>({...s,p:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
  [s.x+u*s.width/2,s.z+v*s.depth/2])}));

export function ancillaryBlocked({x,z,k,s=1}){
  const radius=k===0?6.25*s:k===1?3.11*s:k===2?s:k===4?3.4:.46;
  for(const t of shanAncillary){
    const u=x-t.x,v=z-t.z;
    if(Math.hypot(Math.max(0,Math.abs(u)-t.width/2),Math.max(0,Math.abs(v)-t.depth/2))<radius+.36)
      return true;
    if(t===shanAncillary[1]){
      const du=Math.max(0,Math.abs(u-1.5)-1.59),dv=Math.max(0,t.depth/2-v,v-16);
      if(Math.hypot(du,dv)<radius+.08)return true;
    }else if(Math.abs(u+3.45)<radius+1.55&&Math.abs(v-t.depth/2-1)<radius+1.35)return true;
  }
  return false;
}

const render='#e9e5db',cap='#f6f2e6',stone='#b9af9f',frame='#d2d2c9',ink='#495450';

export function makeShanAncillary(env){
  const {ground,box,tops,walls}=env;
  for(const [index,s] of shanAncillary.entries()){
    if(!index){makeShanUtility(env,s);continue}
    const {x,z,width,depth,p}=s,a=width/2,b=depth/2;
    const grade=(u,v)=>ground(x+u,z+v);
    const levels=[];
    for(let i=0;i<4;i++){
      const [u,v]=p[i],[U,V]=p[(i+1)%4];
      walls.push([u,v,U,V]);
      for(let j=0;j<12;j++)levels.push(ground(u+(U-u)*j/12,v+(V-v)*j/12));
    }
    const lo=Math.min(...levels)-.42,base=Math.max(...levels)+.15,h=3.12;
    const block=(u,y,v,w,H,d,c,m='plain')=>box(m,x+u,base+y,z+v,w,H,d,c);
    tops.push({shanAncillary:s,p,st:3,name:'',floors:1,lo:base,top:base+h+.46});

    // The southern rectangle straddles a steep corner of the hill. Run
    // the masonry to grade without adding a second tier of windows.
    block(0,lo-base,0,width,base-lo,depth,stone,'pave');
    block(0,0,0,width,h,depth,render);
    block(0,-.086,0,width+.038,.112,depth+.038,'#c9c0ad');
    block(0,h-.14,0,width+.046,.17,depth+.046,'#d6d2c6');
    block(0,h+.03,0,width-.29,.038,depth-.29,'#746f62','white');

    // Local wall coordinates. The end parapets return into the side
    // walls and a shallow coping shades the joints and roof surface.
    for(const side of [-1,1])for(const end of [false,true]){
      const half=end?a:b,face=end?b:a;
      const strip=(u,y,out,w,H,d,c,m='plain')=>{
        const q=side*(face+out);
        if(end)block(u,y,q,w,H,d,c,m);
        else block(q,y,u,d,H,w,c,m);
      };
      strip(0,h+.03,-.093,2*half-(end?0:.38),.36,.19,render);
      strip(0,h+.39,-.1,2*half+(end?.032:-.43),.07,.239,cap);
      // Exposed plinth on the low sides. Horizontal joints and narrow
      // buttresses break the five-metre drop into short masonry panels.
      for(let j=1;j<=5;j++)
        strip(0,-.932*j,.006,2*half-.08,.044,.023,'#948d7d');
      for(const u of [-half*.45,0,half*.45]){
        if(end&&side>0&&Math.abs(u-1.5)<1.65)continue;
        const bottom=(end?grade(u,side*face):grade(side*face,u))-base-.26;
        if(bottom> -1.35)continue;
        strip(u,bottom,.069,.41,-.13-bottom,.159,'#b9b19e');
        strip(u,-.156,.081,.456,.078,.18,'#d8d5c8');
      }
      for(const u of [-half+.45,half-.45]){
        strip(u,lo-base,.038,.27,h-.14+base-lo,.088,'#d6cbb6');
      }
      const centres=end?(side>0?[-3.75,-.985,4.751]:[-3.45,0,3.45]):[-5,0,5];
      for(const u of centres){
        strip(u,1.46,.021,2.21,1.04,.047,ink,'metal');
        strip(u,1.51,.054,2.11,.94,.03,'#547171','foyer');
        strip(u,2.142,.086,2.11,.033,.05,frame,'metal');
        for(let j=-4;j<=4;j++)strip(u+j*.236,1.51,.145,.022,.941,.024,'#8b918c','metal');
        for(const y of [1.67,2.27])strip(u,y,.137,2.122,.035,.042,'#848780','metal');
        for(const du of [-1.065,-.355,.355,1.065])
          strip(u+du,1.48,.082,.046,.99,.05,frame,'metal');
        strip(u,1.41,.093,2.29,.09,.217,cap);
        strip(u,2.49,.073,2.25,.075,.177,frame);
      }
      if(!end){
        const v=side*(b-1.48);
        strip(v,grade(side*a,v)-base-.13,.082,.098,
          base+h-grade(side*a,v)+.13,.094,'#b6b3a8','metal');
      }
    }

    makeLanding(env,s,base,h);
  }
  return landingPlants();
}
