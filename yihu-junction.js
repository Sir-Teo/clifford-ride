// Ring Road at the south-west corner of the lake. See docs/yihu-junction.md.
import * as T from './lib/three.module.min.js';

import {stripedPost,binWheel} from './yihu-posts.js';

function small({details,Buf,buf},mat,x,z){
  return details?details.batch(mat,x,z,Buf,mat==='plain'):buf(mat,x,z);
}

export function yihuCorner(roads){
  const [a,b,c]=[5,621,330].map(i=>roads[i]);
  return a?.n==='环湖南路'&&a.w===9&&a.p[2]?.join()==='227.9,870.1'&&
    b?.n==='环湖西路'&&b.w===9&&b.p.at(-1).join()==='237.6,870.1'&&
    c?.w===5.5&&c.p[0].join()==='227.9,919.9'&&c.p[1]?.join()==='227.9,870.1';
}

// 2:1 herringbone. The second half of each paver takes its weathering
// from the same brick, including across the edge of the repeating tile.
export function herringbone(rng){
  const size=512,n=32,pitch=size/n,random=rng(36806);
  // The bump shader samples only red. Keep the colour image in sRGB.
  const chip=new Uint8Array(size*size*4),relief=new Uint8Array(size*size);
  const tone=Array.from({length:n*n},()=>[random()*.25+.865,random()*11-6]);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=Math.floor(i/pitch),y=Math.floor(j/pitch),q=(x+y)%4;
    const [v,r]=tone[(x+n-(q===1?1:0))%n+n*((y+n-(q===3?1:0))%n)];
    const u=i%pitch+.5,w=j%pitch+.5;
    const d=Math.min(q===1?pitch:u,q===0?pitch:pitch-u,q===3?pitch:w,q===2?pitch:pitch-w);
    const pit=random(),grit=(pit-.5)*27,edge=d<1?.67+.23*random():d<2?1.045:1;
    const k=4*(j*size+i);
    chip[k]=(125+r)*v*edge+grit;
    chip[k+1]=(90-r*.41)*v*edge+grit;
    chip[k+2]=(80-r*.44)*v*edge+grit;
    chip[k+3]=255;
    relief[j*size+i]=(d<1?36:d<2?152:183)+grit;
  }
  function map(pixels,format){
    const m=new T.DataTexture(pixels,size,size,format);
    m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;
    m.wrapS=m.wrapT=T.RepeatWrapping;
    m.generateMipmaps=true;m.anisotropy=8;m.needsUpdate=true;
    return m;
  }
  const brick=map(chip);
  brick.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({map:brick,bumpMap:map(relief,T.RedFormat),bumpScale:.004,
    roughness:.91,vertexColors:true});
}

// Corner between buildings 2 and 3. Each branch ends on the existing
// concrete before its yellow ridge. The short return runs to the alley.
export function yihuVerge({x,z,k}){
  if(k===4)return x===224.8&&(z===879.8||z===885.3);
  if(k>2)return false;
  // Keep the fire point and the returning walk beside the kiosk open.
  return x>=229&&x<233&&z>861&&z<866||x>244&&x<249&&z>858&&z<861;
}
const apron=[[219.8,250.6,865.6,874.6],[233.1,242.1,854.7,865.6],[225.15,230.65,874.6,879.4]];
const north=[[376.94,391.77,865.7,874.7],[381.25,386.75,874.7,877.4]];
const eastBricks=[[492.76,509.14,865.71,874.686],[498.55,504.05,874.686,876.091],
  [493.56,509.31,917.23,922.758],[498.55,504.05,915.64,917.23]];
export const eastBrick=site=>layBrick(site,eastBricks);
const south=[[377.06,390.99,917.15,922.65],[381.25,386.75,915.1,917.15]];
export function pairBrick(site){
  layBrick(site,north);
  layBrick(site,south);
}
export function yihuBrickLift(x,z){
  if(x>=492.76&&x<=509.31&&z>865&&z<923&&eastBricks.some(([l,r,a,b])=>x>=l&&x<=r&&z>=a&&z<=b))
    return yihuBrickHeight(x,z);
  if(x>=376.94&&x<=391.77){
    if(z<865.7||z>922.65)return 0;
    return (z<900?north:south).some(([l,r,a,b])=>x>=l&&x<=r&&z>=a&&z<=b)?yihuBrickHeight(x,z):0;
  }
  if(x<219.8||x>250.6||z<854.7||z>879.4)return 0;
  return apron.some(([l,r,a,b])=>x>=l&&x<=r&&z>=a&&z<=b)?yihuBrickHeight(x,z):0;
}
function yihuBrickHeight(x,z){
  if(x>376)return z>900?.164:.18-.023*Math.max(0,Math.min(1,(z-874.7)/2.7));
  return .18-.023*Math.max(0,Math.min(1,(z-874.6)/2));
}
export function layBrick({ground,buf,mats,rng},rects=apron){
  if(!mats.yihuBond)mats.yihuBond=herringbone(rng);
  const [x,X,z,Z]=rects[0],batch=buf('yihuBond',(x+X)/2,(z+Z)/2);
  for(const [l,r,a,b] of rects){
    const span=rects===apron?1.2:1;
    const cols=Math.ceil((r-l)/span),rows=Math.ceil((b-a)/span);
    // Share the colour and grade across seams between paving panels.
    const column=i=>Array.from({length:rows+1},(_,j)=>{
      const x=l+(r-l)*i/cols,z=a+(b-a)*j/rows;
      return {p:[x,ground(x,z)+yihuBrickHeight(x,z),z],uv:[(x+z)/4.66,(z-x)/4.66],
        tone:.94+.044*Math.sin(x*.66+z*.37)+.033*Math.cos(z*2.61-x)};
    });
    let left=column(0);
    for(let i=1;i<=cols;i++){
      const right=column(i);
      for(let j=0;j<rows;j++){
        const q=[left[j],left[j+1],right[j+1],right[j]];
        batch.quad(...q.map(v=>v.p),[0,1,0],q.map(v=>v.uv),[1,1,1],undefined,q.map(v=>v.tone));
      }
      left=right;
    }
  }
}

// The brickwork continues inside the access covers across the alley.
// Only their steel rims and corner plates sit above the paving.
function covers({buf,ground,lin}){
  const B=buf('plain',227.9,875.6),edge=lin('#696764'),plate=lin('#aaa8a1');
  const at=(x,z)=>[x,ground(x,z)+yihuBrickHeight(x,z)+.009,z];
  const strip=(x,z,w,d)=>B.quad(at(x,z),at(x,z+d),at(x+w,z+d),at(x+w,z),
    [0,1,0],[[0,0],[0,d],[w,d],[w,0]],edge);
  for(let i=0;i<=10;i++){
    const x=225.16+.548*i;
    strip(x-.009,875.2,.018,.8);
    if(i===10)break;
    for(const s of [1,-1]){
      const z=s>0?875.2:876;
      strip(x+.009,z+(s<0?-.018:0),.53,.018);
      for(const t of [1,-1]){
        const u=x+(t>0?.009:.539),v=z+s*.018;
        // Clip the inside corner so the plates share the near-detail
        // batch and disappear with their frames in distant views.
        B.quad(at(u,v+s*.016),at(u,v+s*.13),at(u+t*.13,v),at(u+t*.016,v),
          [0,1,0],[[0,.016],[0,.13],[.13,0],[.016,0]],plate);
      }
    }
  }
}

// The cream booth stands on the park side, inside the palm border.
export function booth({ground,box,solid},x,z){
  const y=ground(x,z);
  const part=(u,v,h,w,d,H,c,m='plain')=>box(m,x+u,y+h,z+v,w,H,d,c);
  part(0,0,-.24,1.71,1.63,.37,'#978e83');
  solid(x,z,1.62,1.54);
  part(0,0,.12,1.52,1.48,2.35,'#e3d9bd');
  for(const s of [-1,1]){
    for(const t of [-1,1])part(s*.732,t*.708,.13,.101,.104,2.43,'#fff7db');
    for(const i of [-1,1]){
      part(s*.765,i*.293,.9,.037,.548,1.29,i>0?'#496269':'#2c4245');
      part(i*.306,s*.748,.9,.566,.039,1.29,i>0?'#253a3f':'#41595b');
    }
    part(s*.797,0,.845,.11,1.36,.063,'#fbecd7');
    part(0,s*.786,.845,1.38,.11,.063,'#fbecd7');
    part(s*.796,0,2.24,.053,1.41,.046,'#897d67');
  }
  part(0,0,2.45,1.85,1.8,.097,'#9e917d');
  part(0,0,2.54,1.88,1.83,.123,'#f5e6c7');
  part(0,0,2.65,1.68,1.63,.079,'#d8caa9');
}

function alley(site){
  const {ground,box,solid,cyl,sign,buf,lin}=site;
  const ink='#24302f',chalk='#f1edda';
  // Keep a clear riding line alongside the striped posts.
  const x=228.55;
  for(let j=0;j<5;j++){
    const z=885.1+5.72*j,y=ground(x,z)+.13;
    box('plain',x,y,z,.324,.088,.324,'#635837');
    stripedPost(small(site,'metal',x,z),x,y+.088,z,.051,.095,lin(ink),lin('#ffc33a'));
  }
  const roadInk=buf('plain',x,896);
  function stripe(u,z,w,d,end=w){
    const p=[[u-w/2,z],[u-end/2,z+d],[u+end/2,z+d],[u+w/2,z]]
      .map(([a,b])=>[a,ground(a,b)+.144,b]);
    roadInk.quad(...p,[0,1,0],p.map(([a,,b])=>[a,b]),lin(chalk));
  }
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)
    stripe(x,880.845+5.72*i+.45*j,.113,.45);
  for(const s of [-1,1]){
    const X=227.9+s*1.33,z=902.82;
    for(let j=0;j<6;j++)stripe(X,z+j*.32,.125,.32);
    if(s>0)stripe(X,z-.69,.024,.69,.69);
    else stripe(X,z+1.92,.69,.69,.024);
  }
  // The alley-facing case has a broad teal header, a pale rain hood
  // and a pink notice at the south end. The text is unresolved.
  const X=223.68,Z=881.1,y=ground(X,Z),frame='#242d2a';
  for(const s of [-1,1]){
    box('metal',X,y-.13,Z+s*1.04,.118,2.269,.118,frame);
    solid(X,Z+s*1.04,.121,.121);
  }
  box('metal',X,y+.55,Z,.143,1.39,2.07,frame);
  box('metal',X,y+2.13,Z,.76,.069,2.54,'#dddace');
  const paper=buf('white',X,Z),rim='#32787d';
  for(const s of [-1,1])box('metal',X+.095,y+.679,Z+s*.927,.059,1.045,.12,rim);
  box('metal',X+.095,y+1.724,Z,.059,.184,1.974,rim);
  box('metal',X+.095,y+.583,Z,.059,.096,1.974,rim);
  const sheet=(u,h,w,H,c,offset=.084)=>{
    const point=(u,h)=>[X+offset,y+h,Z-u];
    paper.quad(point(u,h),point(u+w,h),point(u+w,h+H),point(u,h+H),
      [1,0,0],[[0,0],[w,0],[w,H],[0,H]],lin(c));
  };
  sheet(-.867,.679,1.734,1.045,'#8eaf88',.077);
  sheet(-.867,.681,.216,.312,'#ebe5d8');
  sheet(.609,1.416,.253,.301,'#dedfda');
  for(const [u,h,w,H,n,c] of [[-.862,1,.32,.715,8,'#da9b95'],[-.534,.75,.551,.963,9,'#e4e6df'],
    [.028,1.101,.559,.612,5,'#e4e3dc'],[.028,.748,.818,.338,3,'#dadfdf']]){
    sheet(u,h,w,H,c);
    for(let j=0;j<n;j++)sheet(u+.034,h+H*(.13+j*.77/n),w*(j? .78+.06*Math.sin(j*4):.55),.012,
      u<-.8?'#a26a67':'#a1abab',.092);
  }
  // Red speed disc above a blue no-parking plate at the alley mouth.
  const pole=231.54,Y=ground(pole,878);
  cyl('metal',pole,Y,878,.045,2.71,'#54605a',8);
  solid(pole,878,.11,.11);
  for(const noParking of [false,true]){
    sign('',pole,Y+(noParking?1.71:2.45),877.94,Math.PI,.652,.652,{
      streetPlate:true,glow:.035,draw(g,w,h){
        g.translate(w/2,h/2);g.scale(w,h);
        g.fillStyle='#bc3232';g.beginPath();g.arc(0,0,.49,0,Math.PI*2);g.fill();
        g.fillStyle=noParking?'#294893':'#edeada';g.beginPath();g.arc(0,0,.405,0,Math.PI*2);g.fill();
        if(noParking){g.rotate(.785);g.fillStyle='#bc3232';g.fillRect(-.47,-.049,.94,.098)}
        else {g.scale(.001,.001);g.fillStyle='#292a29';g.font='bold 446px Arial';g.fillText('20',0,22)}
      }
    });
  }
}


// White striped cones, hydrant and pair of blue bins mark the turn.
function cornerKit(site){
  const {ground,box,cyl,solid,lin}=site;
  const x=231.4,z=862.4,y=ground(x,z);
  cyl('metal',x,y,z,.138,.5,'#ad2c26',12);
  cyl('metal',x,y+.46,z,.217,.117,'#bc372b',12,.13);
  cyl('metal',x,y+.578,z,.094,.088,'#cc3f35',8);
  box('metal',x,y+.31,z,.47,.134,.135,'#9d2521');
  solid(x,z,.42,.36);
  for(const x of [231.32,232.02]){
    const z=864.51,y=ground(x,z)+.235;
    const blue='#295997',mesh=small(site,'plain',x,z);
    box('plain',x,y,z,.525,.57,.527,blue);
    box('plain',x,y+.57,z,.49,.01,.49,'#142c53');
    for(const s of [-1,1]){
      box('plain',x+s*.249,y+.57,z,.027,.205,.527,blue);
      box('plain',x,y+.57,z+s*.249,.47,.205,.029,blue);
      binWheel(mesh,x+s*.265,y+.029,z-.204,lin('#272626'));
    }
    // Lid folded back on the grass side of the hinge.
    box('plain',x,y+.541,z-.41,.55,.052,.545,'#396daf',0,-1.01);
    solid(x,z,.57,.57);
  }
  for(const [X,Z] of [[232.38,864.91],[243.1,864.88],[225.03,876.67],[230.75,876.72]]){
    const Y=ground(X,Z)+.24;
    box('plain',X,Y-.04,Z,.324,.067,.324,'#1d2330');
    const mesh=small(site,'plain',X,Z),uv=[[0,0],[1,0],[1,1],[0,1]];
    // Square pylons with diagonal bands running around the taper.
    const corners=[[1,1],[1,-1],[-1,-1],[-1,1]];
    function ring(i){
      return corners.map(([u,v])=>{
        const h=i*.103+(i&&i<5?u*v*.044:0),r=.127-.168*h;
        return [X+u*r,Y+.027+h,Z+v*r];
      });
    }
    const navy=lin('#263447'),white=lin('#ebeadc');
    let a=ring(0);
    for(let i=1;i<=5;i++){
      const b=ring(i);
      for(let j=0;j<4;j++){
        const k=(j+1)%4,[u,v]=corners[j],[t,w]=corners[k];
        mesh.quad(a[j],a[k],b[k],b[j],[(u+t)*.493,.166,(v+w)*.493],uv,i%2?navy:white);
      }
      a=b;
    }
    mesh.quad(...a,[0,1,0],uv,navy);
  }
}

export function yihuJunction(site){
  layBrick(site);
  covers(site);
  booth(site,246.81,859.49);
  cornerKit(site);
  alley(site);
  const {items,ground,box,solid}=site;
  // Shrub beds wrap around the corner into the drive below both lobbies.
  for(const [a,b] of [[205,222],[234,252]]){
    for(let x=a;x<=b;x+=1.6){
      const z=881.35+.38*Math.sin(x*.56);
      items.push({x,z,k:2,s:1.69,azimuth:x,c:[.56,.77,.54]});
      items.push({x:x+.5,z:z+.45,k:2,s:1.32,azimuth:x,c:[.94,1.13,.59]});
    }
    for(let i=0;i<3;i++){
      const x=a+1.75+i*5.68,z=883.4+.64*Math.sin(x);
      items.push({x,z,k:0,s:.85+.05*i,crown:i%2,stretch:.95,azimuth:i,c:[.8,.91,.68]});
    }
  }
  for(let j=0;j<17;j++){
    const z=877.3+.95*j;
    for(const x of [223.48,232.37]){
      if(x<225&&z>879.6&&z<882.6)continue;
      items.push({x,z,k:2,s:1.25+.21*Math.sin(j*4.71),azimuth:1.4*j,c:[.65,.91,.52]});
    }
  }
  const green=['#666e37','#76763e','#49582d'];
  // Keep both arms of the palm border but break the kerb and hedge
  // at the path to the circular garden. Set the blocks on the tangent.
  for(let j=0;j<28;j++){
    const step=j<12?10.52/12:11.1/16,t=j<12?(j+.5)*step:15.9+(j-11.5)*step;
    const x=244.82+t*.93,z=861.64-.015*t*t;
    const y=ground(x,z),length=step*Math.hypot(.93,.03*t),yaw=Math.atan2(.03*t,.93);
    box('plain',x,y-.08,z,length+.024,.197,1.012,'#968c78',yaw);
    box('hedge',x,y+.11,z,length+.06,.43,1.014,green[j%3],yaw);
    items.push({x,z:z+.07,k:2,s:.77,azimuth:j,c:j%3?[1.06,1.26,.72]:[1.24,.51,.34]});
  }
  for(const x of [249.3,256.8,266.4]){
    const z=859.16-.014*(x-244.82)**2-(x===256.8?.7:0);
    items.push({x,z,k:1,s:1.17,azimuth:x,stretch:1.2});
    solid(x,z,.27,.27);
  }
}
