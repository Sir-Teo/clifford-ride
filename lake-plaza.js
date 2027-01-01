// Esri World Imagery, level 19. Distances in metres from the existing
// landing. d runs southeast towards 环湖南路 and u northeast across it.
import {waterMat} from './world.js';
import {pierTop} from './lake-pier.js';
const k=Math.SQRT1_2;
export const plazaPoint=(d,u)=>[562+(d+u)*k,795+(d-u)*k];
const local=(x,z)=>[(x+z-1357)*k,(x-z+233)*k];
export {local as plazaStation};
const clamp=t=>Math.min(1,Math.max(0,t));

// The square roof and the jetty share a frame rotated 45 degrees.
// Carry the platform across to the pedestrian path on both flanks.
const sill=14-11*k,left=-6.975+k,right=5.375+k;
const sections=[
  [2.78,-7.43,8.62],[4.65,-10.89,11.01],[5.59,-13.23,11.42],
  [sill,-13.23,11.42],[7.04,-13.23,11.12],[9.61,-9.44,8.21],
  [11.18,-8.04,7.92],[14.55,-8.04,7.92],[15.7,-7.23,7.92],
  [17.89,-5.95,7.92],[20.8,-5.61,6.11],[24.4,-5.53,6.36],
  [28.9,-6.61,7.29],[34.66,-6.93,7.31],[37.1,-6.04,6.81],
  [38.72,-4.68,5.03],[40.31,-4.22,4.37]
];
// Side branches reach the two small red roofs visible under the crowns.
// Each row here runs across the plaza, with d giving the two edges.
const west=[[-23.05,8.94,9.02],[-19.58,8.94,11.85],[-15.65,8.97,12.06],[-11.17,10.01,13.24],[-8.04,11.18,14.55]];
const east=[[7.92,14.55,17.89],[11.91,15.31,18.38],[14.63,15.48,18.48],[16.26,16.23,19.14],[17.94,19.02,19.11]];
function inside(rows,d,u,m){
  if(d<rows[0][0]-m||d>rows.at(-1)[0]+m)return false;
  for(let i=1;i<rows.length;i++){
    const [D,L,R]=rows[i];
    if(d>D&&i<rows.length-1)continue;
    const [a,l,r]=rows[i-1],t=clamp((d-a)/(D-a));
    return u>=l+t*(L-l)-m&&u<=r+t*(R-r)+m;
  }
  return false;
}

export function onLakePlaza(x,z,margin=0){
  if(x<550||x>599||z<785||z>834)return false;
  const [d,u]=local(x,z);
  if(d<sill-margin&&u>left+margin&&u<right-margin)return false;
  return inside(sections,d,u,margin)||inside(east,u,d,margin)||inside(west,u,d,margin);
}

export function lakePlazaLift(x,z,ground,level,y=ground(x,z)){
  const [d,u]=local(x,z);
  const outer=u<0?-left:right;
  const ramp=clamp((11.63-d)/(11.63-sill))*clamp((11.1-Math.abs(u))/(11.1-outer));
  const approach=.13+.125*clamp((d-37.6)/2.71);
  return approach+ramp*(level+pierTop-y-approach);
}

// Keep only the low shoreline planting outside the entrances. Surveyed
// street trees, separate from the lake items, use onLakePlaza directly.
export function clearLandingTrees(items,first){
  for(let i=items.length-1;i>=first;i--){
    const {x,z,k,s}=items[i];
    if(k>2||x<540||x>600||z<778||z>833)continue;
    const [d,u]=local(x,z);
    const margin=k===0&&s>1.2?2.76:1.14;
    if(onLakePlaza(x,z,margin)||d>=-10.5&&d<sill&&Math.abs(u)<8.2)items.splice(i,1);
  }
}

function paving({buf,ground,lin},level){
  const mesh=buf('pave',574,805),kerb=buf('plain',574,805);
  const sand=lin('#cbd3ed'),apron=lin('#c4cbe0'),band=lin('#adb3c3'),rim=lin('#b9bfc8');
  // Follow the 12 m terrain mesh with small panels. Use the same
  // paving grain on both sides of the basin and across the junctions.
  function strip(a,b,flip){
    const [d,l,r]=a,[D,L,R]=b;
    const n=Math.ceil(Math.max(r-l,R-L)/1.38),m=Math.ceil((D-d)/1.11);
    const tint=j=>j===1||j===n+4?rim:j===2||j===n+3?band:flip?apron:sand;
    // One pale course closes the edge at the street, on the same grade.
    const street=!flip&&D===sections.at(-1)[0];
    const row=(i,lip=false)=>{
      const f=street&&i===m-1?1-.48/(D-d):i/m,t=d+f*(D-d),x=l+f*(L-l),X=r+f*(R-r);
      const w=Math.min(.33,.36*(X-x));
      return [x,x+w*.4,x+w,...Array.from({length:n-1},(_,j)=>x+w+(X-x-2*w)*(j+1)/n),
        X-w,X-w*.4,X].map((u,j)=>{
        const [A,B]=flip?[u,t]:[t,u];
        // Share both rows and columns, splitting only at colour seams.
        const [X,Z]=plazaPoint(A,B),y=ground(X,Z);
        const p=[X,y+lakePlazaLift(X,Z,ground,level,y),Z],vertex=c=>mesh.v(...p,0,1,0,A*.82,B*.82,...c);
        const before=lip?rim:tint(j||1),after=lip?rim:tint(Math.min(n+4,j+1)),id=vertex(before);
        return [p,id,before===after?id:vertex(after),y-.08];
      });
    };
    const low=([p,,,y])=>[p[0],y,p[2]];
    const face=(a,b,normal)=>kerb.quad(a[0],b[0],low(b),low(a),normal,[[0,0],[1,0],[1,1],[0,1]],rim);
    const endFace=(points,normal)=>{
      for(let i=1;i<points.length;i++)face(points[i-1],points[i],normal);
    };
    let prev=row(0);
    if(!flip&&d===sections[0][0])endFace(prev,[-k,0,-k]);
    for(let i=1;i<=m;i++){
      const lip=street&&i===m;
      if(lip)prev=row(i-1,true);
      const next=row(i,lip);
      for(let j=1;j<next.length;j++){
        const a=prev[j-1][2],b=prev[j][1],c=next[j][1],d=next[j-1][2];
        if(flip)mesh.tri(a,b,c,a,c,d);
        else mesh.tri(a,d,c,a,c,b);
      }
      for(const j of [0,next.length-1]){
        const [a,b]=(j>0)!==flip?[prev[j],next[j]]:[next[j],prev[j]];
        const dx=b[0][0]-a[0][0],dz=b[0][2]-a[0][2],len=Math.hypot(dx,dz);
        face(a,b,[dz/len,0,-dx/len]);
      }
      prev=next;
    }
    if(street)endFace(prev.reverse(),[k,0,k]);
  }
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i];
    if(b[0]>sill)strip(a,b,false);
    else {
      strip([a[0],a[1],left],[b[0],b[1],left],false);
      strip([a[0],right,a[2]],[b[0],right,b[2]],false);
    }
  }
  for(const branch of [west,east])for(let i=1;i<branch.length;i++)strip(branch[i-1],branch[i],true);
}

// The 2017 road views resolve two straight shoulders and a round
// projection at the near end. Separate the semicircle from the long
// rectangle so the water never spans either reentrant corner.
const arc=Array.from({length:13},(_,i)=>[27.1+1.33*Math.sin(i*Math.PI/12),-1.33*Math.cos(i*Math.PI/12)]);
const outline=[[10.95,-1.86],[27.1,-1.86],...arc,[27.1,1.86],[10.95,1.86]];
export {outline as reflectingRim};
function reflectingPool({buf,mats,walls,lin,box,cyl},level){
  const h=level+.46;
  if(waterMat){
    const water=mats.lakeInset=waterMat.clone();
    water.color.setHex(0x1b465f);
    water.envMapIntensity=.89;
    water.normalScale.multiplyScalar(.46);
  }
  const B=buf('lakeInset',575,808),stone=buf('plain',575,808);
  const points=outline.map(([d,u])=>plazaPoint(d,u));
  // Extrude one stepped, mitred coping around the rounded end. Keep
  // the wall registered to the outside of the projecting stone lip.
  const count=points.length;
  const normals=points.map(([x,z],i)=>{
    const [X,Z]=points[(i+1)%count],len=Math.hypot(X-x,Z-z);
    return [(z-Z)/len,(X-x)/len];
  });
  const colours=['#806c5a','#ae9179','#ccb8a2','#e1d6c5','#315267','#56483f'].map(lin);
  // The dark projecting foot disappears into the rising plaza at the arch.
  // Stay inside the upper lip and carry the blue lining just below the water.
  const profile=[[.215,-.52],[.215,-.217,5],[.17,-.186,0],[.17,.15,0],
    [.221,.15,1],[.221,.229,2],[-.206,.229,3],[-.206,.15,2],[-.206,-.04,4]];
  const edges=points.map(([x,z],i)=>{
    const [a,b]=normals[(i+count-1)%count],[u,v]=normals[i],w=1+a*u+b*v;
    return profile.map(([r,y])=>[x+r*(a+u)/w,h+y,z+r*(b+v)/w]);
  });
  const vertex=([x,z])=>B.v(x,h,z,0,1,0,x/4,z/4,1,1,1);
  const first=B.nv;
  for(const i of [0,1,count-2,count-1])vertex(points[i]);
  B.tri(first,first+1,first+2,first,first+2,first+3);
  const centre=B.nv;
  vertex(plazaPoint(27.1,0));
  for(let i=0;i<arc.length;i++){
    vertex(points[2+i]);
    if(i)B.tri(centre,centre+i,centre+i+1);
  }
  for(let i=0;i<count;i++){
    const j=(i+1)%count;
    const start=edges[i],end=edges[j],[u,v]=normals[i];
    const [a,,b]=start[4],[A,,E]=end[4];
    walls.push([a,b,A,E]);

    for(let m=i===count-1?3:1;m<profile.length;m++){
      const [r,y]=profile[m-1],[R,Y,id]=profile[m];
      // Only the upper face shows the individual capstones.
      const pieces=m===6&&(i===0||i===count-2)?14:1;
      const len=Math.hypot(R-r,Y-y),w=(Y-y)/len;
      const normal=[u*w,(r-R)/len,v*w];
      const p=start[m-1],q=start[m],P=end[m-1],Q=end[m];
      const at=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t);
      for(let k=0;k<pieces;k++){
        const tint=1-.045*((i+k)%3);
        const points=pieces===1?[p,P,Q,q]:[at(p,P,k/pieces),at(p,P,(k+1)/pieces),
          at(q,Q,(k+1)/pieces),at(q,Q,k/pieces)];
        stone.quad(...points,normal,points.map(([x,y,z])=>[(x+z)*.61,y+x-z]),
          colours[id],undefined,m===3?[1,1,.65,.65]:pieces===1?undefined:[tint,tint,tint,tint]);
      }
    }
  }
  // Rear wall with two blue-green panels and a short projecting lip.
  // The little metal fitting is visible near the middle, with no jet.
  const slab=(d,u,y,width,height,depth,c)=>{
    const [x,z]=plazaPoint(d,u);
    box('plain',x,h+y,z,width,height,depth,c,Math.PI/4);
  };
  slab(11.5,0,-.1,1.46,1.48,1.32,'#ad927c');
  slab(11.5,0,1.38,1.64,.099,1.49,'#eadbca');
  // In the road view a patterned blue course supports each wing.
  // Return its ends into the centre block and the inside of the rim.
  const face=(d,u,y)=>{
    const [x,z]=plazaPoint(d,u);
    return [x,h+y,z];
  };
  const facing=(a,b,c,d,col,n=[k,0,k],shade)=>stone.quad(a,b,c,d,n,[[0,0],[1,0],[1,1],[0,1]],col,undefined,shade);
  const tile=lin('#44779a'),diamond=lin('#c3dfde'),panel=lin('#457974');
  // A light centre inset above the lip and a narrow dark recess on it.
  facing(face(12.167,-.165,.91),face(12.167,.165,.91),
    face(12.167,.165,1.135),face(12.167,-.165,1.135),lin('#d6cab6'));
  facing(face(12.413,-.074,.866),face(12.413,.074,.866),
    face(12.413,.074,.951),face(12.413,-.074,.951),lin('#544c40'));
  // Run both wings into the pier. Only three faces show below the cap.
  const wing=lin('#ad927c');
  for(const s of [-1,1]){
    const a=.728*s,b=1.835*s;
    const wall=(d,u,D,U,n)=>{
      if(s<0)[d,u,D,U]=[D,U,d,u];
      facing(face(d,u,-.06),face(D,U,-.06),face(D,U,.635),face(d,u,.635),wing,n,[1,1,.64,.64]);
    };
    wall(11.833,a,11.833,b,[k,0,k]);
    wall(11,b,11,a,[-k,0,-k]);
    wall(11.833,b,11,b,[s*k,0,-s*k]);
  }
  for(const side of [-1,1]){
    slab(11.42,side*1.29,.635,1.14,.08,.95,'#e2d0ba');
    const u=side*.44;
    facing(face(12.167,u-.255,.919),face(12.167,u+.255,.919),
      face(12.167,u+.255,1.329),face(12.167,u-.255,1.329),panel);
    const x=side*1.215;
    facing(face(11.837,x-.49,-.06),face(11.837,x+.49,-.06),
      face(11.837,x+.49,.21),face(11.837,x-.49,.21),tile);
    for(let j=0;j<6;j++){
      const a=x+(j-2.5)*.16;
      facing(face(11.841,a-.074,.103),face(11.841,a,.029),
        face(11.841,a+.074,.103),face(11.841,a,.177),diamond);
    }
  }
  slab(12.27,0,.866,.412,.085,.281,'#bda992');
  const [x,z]=plazaPoint(20.3,0);
  cyl('metal',x,h-.08,z,.104,.16,'#463e34',8);
  cyl('metal',x,h+.08,z,.044,.15,'#857869',6);
}

// The aerial shows broad crowns on both sides, with the low red roofs
// still visible above the two side entrances.
function borders({items}){
  if(!items)return;
  const plant=(d,u,s,stretch,k,c,azimuth)=>{
    const [x,z]=plazaPoint(d,u);
    if(!onLakePlaza(x,z,.52))items.push({x,z,s,stretch,k,c,crown:0,azimuth});
  };
  const green=[.49,.61,.51];
  for(const [d,u,s] of [[17.85,-10.82,1.12],[22.56,-9.52,1.51],
      [29.34,-10.02,1.12],[22.35,11.61,1.21],[29.03,10.22,1.13]]){
    plant(d,u,s,1.04,0,green,d+u);
  }
  for(const side of [-1,1]){
    for(let i=0;i<26;i++){
      const d=19.38+i*.655+.23*side;
      const edge=side<0?7.14:7.92;
      const u=(edge+.62*Math.cos(.36*d)+.37*Math.cos(3.2*i))*side;
      plant(d,u,.78+.24*Math.cos(i*1.6),.84,2,i%4?green:[.79,.81,.55],i*2.5);
    }
  }
}

export function lakePlaza(site,level){
  paving(site,level);
  reflectingPool(site,level);
  borders(site);
}
