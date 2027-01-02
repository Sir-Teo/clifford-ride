import {SphereGeometry} from './lib/three.module.min.js';

// World Imagery z19, projected with the game coordinate transform.
// The west beach follows the shore of the hole in the lake surface.
const roofs=[[352.38,556.48,4.66,5.05,.48],[417.67,574.72,9.32,5.38,.209]];
export function islandShelter(x,z,pad=0){
  return roofs.some(([X,Z,w,d,a])=>{
    const c=Math.cos(a),s=Math.sin(a);
    return Math.abs((x-X)*c-(z-Z)*s)<w/2+pad&&Math.abs((x-X)*s+(z-Z)*c)<d/2+pad;
  });
}

const tau=Math.PI*2,ivory='#f5ecd8',stone='#978364';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const beachEdge=[[352,526],[342,531],[333,542],[330,555],[336,569],[347,578]];
export function beachWidth(z){
  const j=beachEdge.findIndex(([x,t],i)=>i&&z<=t);
  const [x,a]=beachEdge[j-1],[X,b]=beachEdge[j];
  return [x+(X-x)*(z-a)/(b-a),Math.min(354,352+(z-526)/12)];
}

// The sand climbs over the first two metres behind the rocks and then lies
// almost level, as in the January 2022 photograph.
export function sandHeight(x,z,ground,level){
  const a=beachWidth(Math.max(526,Math.min(578,z)))[0];
  return Math.max(ground(x,z)+.085,level+.033+Math.min(.52,(x-a)*.26));
}

// Share of the sand under moss: patchy, thicker by the trees and to the south.
export function mossAt(x,z){
  const [a,b]=beachWidth(Math.max(526,Math.min(578,z))),t=Math.max(0,Math.min(1,(x-a-1.6)/(b-a-1.6)));
  return Math.max(0,Math.min(1,.5*Math.sin(x*.62+z*.23)+.5*Math.sin(z*.47-x*.34)+.3*Math.sin(x*1.7+z*1.1)+1.1*t+0.02*(z-552)-.2));
}

export function beach(site,level){
  const {buf,lin,ground,cyl}=site;
  // The coarse terrain alternately rises above and drops below the lake
  // here. Lay sand against the slope, returning the wet edge underwater.
  const sheet=buf('plain',340,553);
  const row=(z,t)=>{
    const [a,b]=beachWidth(z),x=a+(b-a)*t;
    return [x,height(x,z),z];
  };
  const point=(z,i)=>{
    if(i>=0&&i<=16)return row(z,i/16);
    const [x,y]=row(z,i<0?0:1);
    return i<0?[x-.57,Math.min(y-.24,level-.24),z]:[x+.12,ground(x+.12,z)-.16,z];
  };
  function strip(a,b,c,d,col){
    const q=[a,b,c,d],u=b.map((v,i)=>v-a[i]),v=d.map((t,i)=>t-a[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const len=Math.hypot(...n);
    if(len<1e-6)return;
    sheet.quad(a,b,c,d,n.map(q=>q/len),q.map(([x,y,z])=>[x*.72,z*.72]),lin(col));
  }
  // The 12 m height grid splits along x+z=constant. Keep the same
  // diagonals in the sand, especially at the ridge through the south end.
  // Trim each 1 m triangle to the west and east edges of the mapped beach.
  function clip(p,edge){
    const q=[];
    p.forEach(([x,z],i)=>{
      const [X,Z]=p[(i+1)%p.length],a=edge(x,z),b=edge(X,Z);
      if(a>=0)q.push([x,z]);
      if(a*b<0)q.push([x+(X-x)*a/(a-b),z+(Z-z)*a/(a-b)]);
    });
    return q;
  }
  const height=(x,z)=>sandHeight(x,z,ground,level);
  const strand=z=>2.83+1.31*Math.cos(.133*(z-532))+.38*Math.sin(.36*z);
  const colours=['#5f5544','#8c8475','#a3a09a','#67644e'].map(lin),green=lin('#4c4c2c');
  function sand(x,z,d){
    // The dark strand pinches at the west tip, then broadens on the returns.
    const wet=Math.min(1,d/3.4),width=.54+.37*Math.min(1,Math.abs(z-554)/18);
    const line=Math.max(0,1.1-Math.abs(d-strand(z))/width);
    const shade=Math.min(1,Math.max(0,(x-345)/8))*.86;
    const grain=.057*Math.sin(x*57+Math.cos(73*z))+.052*Math.cos(.89*z+1.6*x)+.061*Math.sin(.57*x+.27*z);
    return colours[0].map((_,k)=>{
      const [damp,dry,pale,edge]=colours.map(c=>c[k]);
      const base=damp+(dry-damp)*Math.min(1,d/1.9)**1.6+(pale-dry)*wet;
      const sanded=(base+(edge-base)*shade)*(1+grain-.58*line);
      return sanded+(green[k]-sanded)*.9*mossAt(x,z);
    });
  }
  // Adjacent triangles share the grain and slope at each grid point.
  // Keep fractional shoreline cuts separate from the 25 × 53 grid.
  const grid=new Int32Array(25*53).fill(-1);
  function face(p){
    const q=clip(clip(p,(x,z)=>x-beachWidth(z)[0]),(x,z)=>beachWidth(z)[1]-x);
    if(q.length<3)return;
    const ids=q.map(([x,z])=>{
      const k=Number.isInteger(x)&&Number.isInteger(z)?(z-526)*25+x-330:-1;
      if(k>=0&&grid[k]>=0)return grid[k];
      const d=x-beachWidth(z)[0],y=height(x,z);
      const a=height(x-.74,z)-height(x+.74,z),b=height(x,z-.74)-height(x,z+.74);
      const len=Math.hypot(a,1.48,b);
      const id=sheet.v(x,y,z,a/len,1.48/len,b/len,x*.72,z*.72,...sand(x,z,d));
      if(k>=0)grid[k]=id;
      return id;
    });
    for(let i=2;i<ids.length;i++)sheet.tri(ids[0],ids[i-1],ids[i]);
  }
  for(let z=526;z<578;z++){
    for(let x=330;x<354;x++){
      face([[x,z],[x,z+1],[x+1,z]]);
      face([[x,z+1],[x+1,z+1],[x+1,z]]);
    }
    for(const i of [-1,16])strip(point(z,i),point(z+1,i),point(z+1,i+1),point(z,i+1),stone);
  }
  for(let i=0;i<16;i++){
    const a=point(578,i),b=point(578,i+1),low=([x])=>[x,ground(x,578)-.24,578];
    strip(a,low(a),low(b),b,stone);
  }
  // A narrow dark tide line runs round the pale crescent. Keep the
  // pebbles on that line and away from the water polygon's hard corners.
  const r=site.rng(578034);
  for(let j=0;j<58;j++){
    const z=531+44*r(),[a,b]=beachWidth(z),x=a+strand(z)+(r()-.5)*.87;
    if(x>b-.55)continue;
    const rad=.067+r()*.147;
    cyl('white',x,height(x,z)-rad*1.02,z,rad,rad*1.26,j%3?'#6d665b':'#8d857a',5,rad*.54);
  }
  // Keep some shade from the original scene, in the back half of the
  // clearing. The aerial leaves the entire water edge open.
  for(const [x,z,col] of [[345.9,543.7,'#9d6952'],[348.4,566.4,'#687b70']]){
    const y=height(x,z);
    cyl('white',x,y-.17,z,.049,2.83,'#967350',7);
    cyl('metal',x,y-.07,z,.17,.21,'#a59c84',9);
    const fan=buf('white',x,z);
    const P=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
    for(let j=0;j<12;j++){
      const a=tau*j/12,b=tau*(j+1)/12,m=(a+b)*.5;
      const c=lin(j%2?'#e3d5b2':col);
      fan.quad(P(a,.042,2.64),P(b,.042,2.64),P(b,1.61,2.11),P(a,1.61,2.11),
        [.32*Math.cos(m),.947,.32*Math.sin(m)],uv,c);
      fan.quad(P(a,1.61,2.11),P(b,1.61,2.11),P(b,1.61,1.98),P(a,1.61,1.98),
        [Math.cos(m),0,Math.sin(m)],uv,c);
    }
  }
  // The grove closes right behind the beach in the overhead view.
  // Give its crown edge a lower, broken layer against the bright sand.
  if(site.items){
    // The island is beyond the shrub instance range from the footpath.
    // Batch a low skirt of leaves with the bank to preserve this silhouette.
    const crown=new SphereGeometry(1,7,5);
    for(let i=0;i<46;i++){
      const z=531.9+i*1.014,x=353.34+.88*Math.sin(.54*z)+r()*.97;
      if(islandShelter(x,z,1.02))continue;
      const y=Math.max(ground(x,z),level+.14);
      const h=.79+.87*r(),w=.88+.61*r();
      site.put('hedge',crown,site.at(x,y+.19,z,r()*tau,0,0,[w,h,w*.86]),
        i%3?'#9bad8b':'#bdbe8a');
    }
    for(const z of [534.5,540.7,548.9,555,563.4,572.8,578.9]){
      site.items.push({x:357.4+r(),z,k:0,s:1.19+.42*r(),stretch:.84,
        azimuth:r()*tau,crown:0,c:[.47,.61,.48]});
    }
  }
  const light=site.mats.islandLamp=site.mats.white.clone();
  light.emissive.set(0xffc285);
  light.emissiveIntensity=0;
  site.night.push([light,.76]);
  roofs.forEach((shape,i)=>shelter(site,shape,i===0,height));
}

// In plan the little shelter has clipped corners, and the larger orange
// roof has a clear long ridge. Trim the hips and fascia to those polygons.
function shelter({ground,box,cyl,buf,lin,beam,V,solid},[x,z,w,d,yaw],small,height){
  const c=Math.cos(yaw),s=Math.sin(yaw),a=w/2,b=d/2;
  const plane=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
  const outline=small?Array.from({length:6},(_,i)=>{
    const t=tau*(i+.5)/6;
    return [a*Math.cos(t)/Math.cos(tau/12),b*Math.sin(t)];
  }):[[-a,-b],[a,-b],[a,b],[-a,b]];
  const bank=outline.map(([u,v])=>plane(u,v)).concat([[x,z]]);
  const top=Math.max(...bank.map(q=>small?height(...q):ground(...q)))+.137;
  const low=Math.min(...bank.map(q=>ground(...q)))-.16;
  const p=(u,v,h)=>{const [X,Z]=plane(u,v);return V(X,top+h,Z)};
  const eave=small?2.64:2.98,rise=small?1.21:1.57,ridge=small?0:2.31;
  const tile=buf('tile',x,z),cap='#a85742',wood='#75513d';
  const base=small?.87:.92;
  for(const [h,H,col,k] of [[low,top-low-.09,'#908170',1],[top-.09,.09,'#c9b699',1.025]]){
    if(small)cyl('plain',x,h,z,b*base*k,H,col,6);
    else box('plain',x,h,z,w*base*k,H,d*base*k,col,yaw);
  }
  // Use beam for the upright members too. Close-up box batches would
  // cull the supports from across the water and leave a floating roof.
  for(let j=0;j<outline.length;j++){
    const [u,v]=outline[j],[U,F]=outline[(j+1)%outline.length];
    const A=p(u,v,eave),B=p(U,F,eave);
    const C=p(Math.sign(U)*ridge,0,eave+rise),D=p(Math.sign(u)*ridge,0,eave+rise);
    const normal=D.clone().sub(A).cross(B.clone().sub(A)).normalize();
    const span=A.distanceTo(B),run=C.distanceTo(D),slant=Math.hypot(rise,Math.abs(u-U)<.001?a-ridge:b);
    // At the small peak and the ends of the long ridge, the two
    // upper corners coincide. Close each hip with one triangle.
    const col=lin(small?['#b99885','#dbb89d','#c99480'][j%3]:'#edad88'),k=tile.nv;
    for(const [q,u,v] of [[A,-span,0],[D,-run,2*slant],[C,run,2*slant],[B,span,0]]){
      if(!run&&q===C)continue;
      tile.v(q.x,q.y,q.z,normal.x,normal.y,normal.z,u/4.15,v/4.15,...col);
    }
    tile.tri(k,k+1,k+2);
    if(run)tile.tri(k,k+2,k+3);
    beam('white',A,D,.127,.097,cap);
    beam('plain',p(u,v,eave-.073),p(U,F,eave-.073),.108,.155,wood);
    beam('plain',p(u*.69,v*.69,eave-.165),p(U*.69,F*.69,eave-.165),.244,.26,'#604536');
    const [X,Z]=plane(u*.69,v*.69);
    for(const [h,H,W,col] of [[0,.31,.325,'#a99e8b'],[.29,eave-.43,.202,wood],[eave-.46,.19,.335,'#966d50']])
      beam('plain',V(X,top+h,Z),V(X,top+h+H,Z),W,W,col);
    solid(X,Z,.31,.31,yaw);
  }
  if(small)cyl('white',x,top+eave+rise-.02,z,.134,.219,cap,8,.053);
  else beam('white',p(-ridge-.08,0,eave+rise),p(ridge+.08,0,eave+rise),.191,.163,cap);
  for(const u of small?[0]:[-ridge,ridge]){
    const [X,Z]=plane(u,0);
    cyl('metal',X,top+eave-.175,Z,.04,rise+.15,'#51473a',6);
    cyl('islandLamp',X,top+eave-.39,Z,.121,.245,ivory,8);
  }
}
