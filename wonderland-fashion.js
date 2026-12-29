// The unnumbered stair north of Gate 3. The lit sign is a directory,
// not evidence that any of the listed brands occupy this particular row.
import {fashionStair as s} from './wonderland-west-plan.js';
import {Vector3} from './lib/three.module.min.js';

function directory(g,w,h){
  g.scale(w/920,h/128);
  const grad=g.createLinearGradient(0,0,920,128);
  grad.addColorStop(0,'#a93762');grad.addColorStop(.4,'#50316d');grad.addColorStop(1,'#342449');
  g.fillStyle=grad;g.fillRect(0,0,920,128);
  const text=(str,x,y,k)=>{
    g.fillStyle='#fff6ef';g.font='bold '+k+'px sans-serif';g.fillText(str,x,y);
  };
  text('潮流服饰',146,48,51);text('Fashion',164,96,35);
  text('ochirly     adidas     Nike     JACK & JONES',560,43,25);
  text('海澜之家          LILANZ 利郎',560,89,25);
  text('↑',870,60,85);
}

export function fashionEntrance({buf,box,ground,lin,beam,solid,sign,canopyLamps},{block,facade,point,yaw,head}){
  const {x,z,run,rise,count,half:r}=s, end=x+run*count;
  const height=(a,b,n)=>ground(a,b)+.082+rise*n;
  const uv=[[0,0],[1,0],[1,1],[0,1]],B=buf('plain',x,z);
  const v=(a,n,side)=>[a,height(a,z+r*side,n),z+r*side];
  const tread=(a,b,n,c)=>B.quad(v(a,n,1),v(b,n,1),v(b,n,-1),v(a,n,-1),[0,1,0],uv,lin(c));
  for(let a=241.02;a<x;a+=2)tread(a,Math.min(a+2,x),0,'#c4bfb6');
  for(let n=0;n<count;n++){
    const a=x+n*run;
    B.quad(v(a,n,-1),v(a,n,1),v(a,n+1,1),v(a,n+1,-1),[-1,0,0],uv,lin('#544f48'));
    tread(a,a+run,n+1,'#8e8882');
  }
  tread(end,259.67,count,'#c7bbab');

  // Two walkable lanes share a top landing. The handrails end before it.
  const stone='#decaad',metal='#948c7d';
  for(const side of [-1,1]){
    // Return to the existing wall-side pavement around the end of each bed.
    const join=(a,d)=>[a,height(a,z+d*side,0),z+d*side];
    const corners=[join(251,r),join(254.2,r),join(254.2,8.2),join(251,8.2)];
    B.quad(...(side===1?corners.reverse():corners),[0,1,0],uv,lin('#c4bfb6'));
    const q=z+.23*side,rail=(n,h)=>{
      const a=x+n*run;
      return new Vector3(a,height(a,q,n)+h,q);
    };
    for(const h of [.55,.93])beam('metal',rail(.25,h),rail(count,h),.06,.06,metal);
    for(const n of [.5,4,8,12]){
      const a=x+n*run;
      box('metal',a,height(a,q,n)-.06,q,.064,1,.064,metal,0);
    }
    const bed=z+side*(r+.61);
    const y=height(x,bed,0)-.32,H=height(end,bed,count)-y+.2;
    box('plain',256.38,y,bed,6.22,H,1.2,stone,0);
    box('hedge',256.5,y+H,bed,5.87,.58,.92,'#47713d',0);
    solid(256.38,bed,6.22,1.2);
    // Sloping inner cheek of each raised bed.
    beam('plain',new Vector3(x,y+.57,z+side*r),new Vector3(end,y+H+.09,z+side*r),.29,.23,stone);
  }
  solid((x+end)/2,z,end-x,.52);

  // The panorama resolves the threshold but not what is behind the doors.
  const y=height(259,z,count),dark='#342d2b';
  solid(259.28,z,.76,2*r);
  block(z,y-.49,.17,11.37,head-y+.49,.33,dark);
  block(z,y-.14,.4,8.4,head-y+.14,.14,'#191e22');
  facade('foyer',z+.74,y-.13,.49,6.58,head-y-.05,uv,[.24,.28,.29]);
  for(const d of [-1.64,0,1.64])block(z+.74+d,y-.05,.55,.09,head-y+.02,.1,dark);
  for(const side of [-1,1])block(z+side*4.41,y-.55,.59,.46,head-y+.55,1.08,stone);
  block(z-3.25,y-.23,.54,1.8,head-y+.23,.19,'#862e40');
  for(let i=0;i<3;i++)for(const d of [-.42,.42])
    block(z-3.25+d,y+.41+i*.81,.66,.71,.61,.04,'#e6d6c8');
  block(z,head-.36,1.02,11.42,.34,2.05,dark);
  for(const d of [-3,-1,1,3]){
    block(z+d,head-.389,1.62,.2,.035,.14,'#ffdfa1','goldScreen');
    if(Math.abs(d)===1){
      const [u,h,v]=point(z+d,head-.41,1.62);
      canopyLamps?.push({x:u,z:v,h:h-ground(u,v)});
    }
  }
  block(z-1.08,head-.34,2.04,11.42,1.52,.22,'#822d40');
  sign('潮流服饰',...point(z-1.08,head+.42,2.17),yaw,11.28,1.37,
    {bg:'#422765',draw:directory,pixelsPerMetre:65,glow:.65});
}
