// South court and the two red roofs visible from 环湖南路. See
// docs/lake-access.md for the May 2017 views and the limits of the fit.
import {kerbstone} from './road-wear.js';
import {grassBlock} from './shan-pavers.js';
import {bakeGardenLight} from './garden-lighting.js';
import {SphereGeometry} from './lib/three.module.min.js';

const entry=329.3,westBay=325.73,eastBay=332.87;
const cream='#f3dcab',ochre='#d2ac76',foot='#9b7454',terra='#ac5235',iron='#353634';

// Keep the surveyed car and street lamp. The parking spaces here are
// nose-out and the roadway light stands beside the palm at the end.
export function southLakeEntry(t){
  const {x,z,k}=t;
  if(z<859.8||z>867||x<323.8||x>335)return;
  if(k===4&&x===329.1&&z===866.7){t.x=westBay;t.z=862.85;t.s=0}
  if(k===3&&x===329.4&&z===865.1)t.x=323.12;
  if(k<3)t.x=x<entry?323.48-(x-323.8)*.63:335.12+(335-x)*.63;
}

// The near saddle roof is open below a cream triangular gable. The long
// shelter has a hipped end and a ridge parallel to the sand court.
function roof({box,beam,V,buf,lin},x,y,z,w,d,h,hip){
  const tile=buf('tile',x,z),plaster=buf('plain',x,z);
  const a=w/2,b=d/2,r=b-hip;
  const point=(u,v,H=0)=>[x+u,y+H,z+v];
  const sloping=(p,q)=>beam('plain',V(...p),V(...q),.144,.132,terra);
  const face=(mesh,p,n,col)=>{
    const first=mesh.nv;
    const l=Math.hypot(...n),N=n.map(v=>v/l);
    for(const [u,Y,v] of p)mesh.v(u,Y,v,...N,(n[0]?v:u)/2.25,(Y-y)*1.16,...col);
    mesh.tri(first,first+1,first+2);
    if(p.length===4)mesh.tri(first,first+2,first+3);
  };
  for(const s of [-1,1]){
    const L=point(-a,s*b),R=point(a,s*b),tip=point(0,s*r,h);
    face(tile,[point(s*a,-s*b),point(0,-s*r,h),point(0,s*r,h),point(s*a,s*b)],[s*h,a,0],[.94,.9,.84]);
    const end=s===1?[L,R,tip]:[R,L,tip];
    if(hip)face(tile,end,[0,hip,s*h],[.91,.87,.81]);
    else face(plaster,end,[0,0,s],lin(cream));
    for(const e of [L,R])sloping(e,tip);
    box('plain',x+s*(a-.08),y-.18,z,.16,.18,d,ochre);
    box('plain',x,y-.18,z+s*(b-.08),w,.18,.16,cream);
  }
  sloping(point(0,-r,h+.036),point(0,r,h+.036));
  box('plain',x,y-.19,z,w-.26,.145,d-.26,'#b6925d');
}

// The west view shows a splayed foot below the narrow square shaft.
// Join each course to the next and leave the buried end open.
function pier(mesh,x,y,z,eave,colours){
  const section=(r,h)=>[[x-r,h,z+r],[x+r,h,z+r],[x+r,h,z-r],[x-r,h,z-r]];
  const uv=[[0,0],[1,0],[1,1],[0,1]],sides=[[0,1],[1,0],[0,-1],[-1,0]];
  let bottom=section(.3495,y-.195);
  const course=(r,h,c)=>{
    const top=section(r,h);
    const dy=h-bottom[0][1],dr=bottom[0][2]-top[0][2],len=Math.hypot(dy,dr);
    for(let j=0;j<4;j++){
      const k=(j+1)%4,[u,v]=sides[j];
      mesh.quad(bottom[j],bottom[k],top[k],top[j],[u*dy/len,dr/len,v*dy/len],uv,colours[c]);
    }
    bottom=top;
  };
  course(.3495,y+.183,0);
  course(.2635,y+.303,1);
  course(.218,y+.385,2);
  course(.218,eave-.688,2);
  course(.3315,eave-.614,1);
  course(.3315,eave-.526,2);
  mesh.quad(...bottom,[0,1,0],uv,colours[2]);
}

function shelters(site,lights,stone){
  const colours=[foot,ochre,cream].map(site.lin);
  const {ground,solid,box,cyl,mats}=site;
  const lens=mats.lakeDownlight?'lakeDownlight':'white';
  for(const court of [false,true]){
    const x=court?336.95:329.9,z=court?835.55:818.3;
    const dx=court?2.18:2.76,dz=court?4.19:2.44;
    const eave=ground(x,z)+3.52;
    roof(site,x,eave,z,court?6.41:7.96,court?10.38:7.43,court?1.54:1.56,court?2.98:0);
    for(const s of [-1,1]){
      const X=x+s*dx;
      box('plain',X,eave-.526,z,.467,.338,dz*2+.46,cream);
      box('plain',x,eave-.531,z+s*dz,dx*2+.46,.34,.467,cream);
      for(const v of court?[-dz,-1.93,1.93,dz]:[-dz,dz]){
        const Z=z+v,y=ground(X,Z)+.114;
        pier(stone,X,y,Z,eave,colours);
        // Pale shades on the west row only. See docs/pavilion-lamps.md.
        if(court&&s<0){
          const h=eave-1.12;
          box('metal',X-.238,h-.074,Z,.052,.25,.113,iron);
          box('metal',X-.346,h+.023,Z,.204,.049,.081,iron);
          box(lens,X-.418,h+.072,Z,.139,.154,.139,'#ffefca');
          lights.push([X-.418,h+.148,Z]);
        }
        solid(X,Z,.70,.70);
      }
      // The raised sitting edges leave a clear crossing to the sand.
      const seat=(x,z,w,d)=>{
        const y=ground(x,z);
        box('plain',x,y-.047,z,w,.538,d,ochre);
        box('plain',x,y+.491,z,w+.058,.075,d+.058,foot);
        solid(x,z,w+.058,d+.058);
      };
      if(court){
        seat(x,z+s*dz,dx*2-.64,.495);
        for(const j of [-1,1])seat(X,z+j*3.055,.495,1.552);
      }else seat(X,z,.514,dz*2-.64);
      cyl('metal',x,eave-.264,z+s*1.35,.193,.081,iron,12);
      cyl(lens,x,eave-.28,z+s*1.35,.157,.018,'#ffefca',12);
      lights.push([x,eave-.34,z+s*1.35]);
    }
  }
}

const centre=z=>329.2+.7*(870.2-z)/47.4;
const rise=z=>.114+.022*Math.max(0,Math.min(1,(830-z)/3))+
  .04*Math.max(0,Math.min(1,(z-862)/3.64));
const half=1.435,back=860.16,front=865.61,lip=865.46,gutter=866.13;
export function courtEntryLift(x,z){
  if(z<815.209||z>gutter+.001||x<324||x>340)return 0;
  if(z<823.93)return x>=326.439&&x<=333.361?rise(z):0;
  if(x>=334.079&&x<=339.821&&z>=830.799&&z<=840.301)return .114;
  if(z>=834.369&&z<=836.731&&x>=centre(z)&&x<=334.08)return .114;
  if(z>=lip-.001&&x>=westBay-half-.001&&x<=eastBay+half+.001)return .164;
  const offset=x-centre(z),gap=Math.abs(offset)-1.22;
  if(gap<=.001)return rise(z);
  if(z<back-.001||z>front+.001)return 0;
  const edge=Math.abs(x-entry)-(eastBay-entry-half);
  if(edge>2*half+.001)return 0;
  if(edge>=-.001)return .15;
  if(z<863.649)return 0;
  return .15+(rise(z)-.15)*edge/(edge-gap);
}

// The pale flagstones meet the original footpath, including the straight
// ride from the western branch through the side shelter towards the net.
function paving({ground},stone){
  const point=(x,z)=>[x,ground(x,z)+rise(z),z];
  const edge=[.42,.29,.19],sand=[.86,.76,.58];
  // Each row supplies both bands and the next slab's leading edge.
  function strip(start,stop,step,row,arm=false){
    let a=row(start);
    for(let z=start;z<stop;z+=step){
      const b=row(Math.min(stop,z+step));
      for(let i=0;i<3;i++){
        const p=[a[i],b[i],b[i+1],a[i+1]];
        stone.quad(...p,[0,1,0],p.map(([u,,v])=>[u*.68,v*.68]),i===1||arm&&i===2?sand:edge);
      }
      a=b;
    }
  }
  function terrace(x,X,z,Z){
    const xs=[x,x+.276,X-.276,X];
    strip(z,Z,1.27,v=>xs.map(u=>point(u,v)));
  }
  terrace(326.44,333.36,815.21,823.93);
  terrace(334.08,339.82,830.8,840.3);
  // Follow the 70 cm drift of path 718 between the roof and the street.
  const cols=[-1.22,-.944,.944,1.22];
  const row=z=>cols.map(o=>point(centre(z)+o,z));
  for(const [start,stop] of [[823.93,834.37],[834.37,836.73],[836.73,865.65]])
    strip(start,stop,1.19,row,start===834.37);
  for(const [z,Z,c] of [[834.37,834.64,edge],[834.64,836.46,sand],[836.46,836.73,edge]]){
    const p=[point(centre(z)+1.22,z),point(centre(Z)+1.22,Z),point(334.08,Z),point(334.08,z)];
    stone.quad(...p,[0,1,0],p.map(([u,,v])=>[u*.68,v*.68]),c);
  }
}

export function shoreLamp({cyl,solid,beam,V,mats,put,at,ground},lights){
  const glass=new SphereGeometry(.167,10,7),lens=mats.lakeDownlight?'lakeDownlight':'white';
  return function lamp(x,z,arms){
    const y=ground(x,z),top=y+(arms?4.51:2.97);
    cyl('metal',x,y-.09,z,.158,.56,iron,10,.111);
    cyl('metal',x,y+.47,z,.079,top-y-.47,iron,10,.054);
    solid(x,z,.31,.31);
    lights.push([x,top,z]);
    const bulb=(X,h,Z)=>{
      cyl('metal',X,h-.12,Z,.066,.126,iron,8,.11);
      put(lens,glass,at(X,h+.136,Z),'#ffedc8');
    };
    bulb(x,top,z);
    if(arms)for(const s of [-1,1])for(const t of [-1,1]){
      const u=.433*s,v=.433*t;
      beam('metal',V(x,top-.47,z),V(x+u*.73,top-.38,z+v*.73),.051,.052,iron);
      beam('metal',V(x+u*.73,top-.38,z+v*.73),V(x+u,top-.179,z+v),.051,.052,iron);
      bulb(x+u,top-.15,z+v);
    }
  }
}

// The grass block tile already includes the two dotted paint lines.
function grassBay({buf,ground,mats},x){
  mats.shanPaver??=grassBlock();
  const point=(u,z,h=.15)=>[u,ground(u,z)+h,z];
  const l=x-half,r=x+half;
  const p=[point(l,back),point(l,front),point(r,front),point(r,back)];
  const uv=[[0,0],[0,1],[1,1],[1,0]];
  buf('shanPaver',x,back).quad(...p,[0,1,0],uv,[.84,.88,.81]);
  const edge=buf('plain',x,back),down=([u,y,z])=>[u,y-.21,z];
  for(const [a,b,n] of [[0,1,[-1,0,0]],[2,3,[1,0,0]]])
    edge.quad(p[a],down(p[a]),down(p[b]),p[b],n,uv,[.31,.29,.23]);
  // Return the two narrow strips of pavement to the sloping flagstones.
  const row=z=>x<entry?[point(r,z),point(centre(z)-1.22,z,rise(z))]:
    [point(centre(z)+1.22,z,rise(z)),point(l,z)];
  const [a,b]=row(863.65),[c,d]=row(front),q=[a,c,d,b];
  buf('pave',x,front).quad(...q,[0,1,0],q.map(([u,,v])=>[u*.45,v*.45]),[.64,.63,.58]);
}

function entrance(site,lights){
  const {ground,box,solid,items}=site,lamp=shoreLamp(site,lights);
  lamp(335.68,861.35,true);
  lamp(332.03,846.01,false);
  lamp(327.43,832.15,false);
  for(const x of [westBay,eastBay]){
    const y=ground(x,862.86);
    // The line of pale dots and clipped palm beds come
    // from the parked-car side of the 2017 panorama.
    grassBay(site,x);
    box('hedge',x,y-.064,859.72,3.07,.821,.91,'#93a958');
    const u=x+Math.sign(x-entry)*2.06;
    box('hedge',u,y-.056,862.25,1.21,.764,4.67,'#8c9e53');
    box('plain',u,y-.105,864.65,1.32,.44,.181,'#b6b19b');
    for(let j=0;j<3;j++)
      box('plain',u,y+.17+j*.134,865.24,.515,.134,.36,j===1?'#332e2b':'#e0ae32');
    solid(u,865.24,.51,.36);
  }
  // A continuous lip separates the grass blocks from the short stones
  // across the gutter. The kerb shader draws the joints in one strip.
  const kerb=site.buf('kerb',entry,front);
  for(const [z,Z,count,tone] of [[lip,front,1,.53],[front,gutter,22,.62]]){
    const point=(x,v)=>[x,ground(x,v)+.164,v];
    const a=westBay-half,b=eastBay+half;
    kerb.quad(point(a,z),point(a,Z),point(b,Z),point(b,z),[0,1,0],
      [[0,.15],[0,.33],[count,.33],[count,.15]],[tone,tone,tone*.94],kerbstone);
  }
  if(items)items.push({x:eastBay,z:862.85,s:0,k:4,parkModel:1,c:[.12,.145,.17]});
}

export function lakeAccess(site){
  const {buf,mats}=site,lights=[];
  // The lake renderer already prepares a lit finish for the west path.
  // Bake only the new vertices so the earlier lookout keeps its lamps.
  const live=mats.lakePave&&mats.lakeStone;
  const flags=buf(live?'lakePave':'pave',330,835);
  const stone=live&&buf('lakeStone',330,835),first=flags.nv,base=stone&&stone.nv;
  const box=(m,...p)=>site.box(m==='plain'?'lakeStone':m,...p);
  shelters(live?{...site,box}:site,lights,stone||buf('plain',330,835));
  paving(site,flags);
  entrance(site,lights);
  if(live)for(const [mesh,start] of [[flags,first],[stone,base]]){
    bakeGardenLight(mesh,lights,start);
  }
}
