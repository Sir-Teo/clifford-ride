import {cornerVertex,parkingShade,scooterPad} from './garden-concrete.js';

// The end of 十八街 as seen from the east. Ground points are estimates
// from the pan using the two fixed opal lamps, not surveyed utilities.
export const signBase=[-5.27,1.31];
export const lids=[[213.06,-518.19],[215.29,-518.18]];
// Distances from the closing stile and offsets out from the fence.
// The outside bend is broken into short stones, the longer side runs
// into the dropped apron without a corner across the tiled ramp.
export const grassEdge=[
  [-2.16,1.37],[-2.55,1.59],[-2.98,1.84],[-3.41,2.08],[-3.79,2.26],
  [-4.08,2.37],[-4.35,2.4],[-4.6,2.36],[-4.87,2.28],[-5.16,2.10],
  [-5.42,1.86],[-5.55,1.53],[-5.65,1.15],[-5.72,.76],[-5.76,.38],[-5.78,.04]
];
export function streetCorner({buf,ground,rng},at){
  const soil=buf('lane',214,-516),stone=buf('kerb',214,-516),r=rng(638);
  const p=(u,v,h)=>{
    const [x,z]=at(u,v);
    return [x,ground(x,z)+h,z];
  };
  function row(u,v,i){
    const t=i/15;
    const U=-2.16+(u+2.16)*t;
    const V=.04+(v-.04)*t;
    const shadow=Math.exp(-(((U+3.69)/.66)**2+((V-1.52)/.35)**2));
    const light=(.56+.57*t-.26*Math.cos(4*U)*Math.sin(V*5))*
      (1-.79*shadow)*(.81+.27*r())*(i===15?.59:1);
    return soil.v(...p(U,V,.179+.004*Math.cos(U*24+V*29)),0,1,0,U*.78,V*.78,.24*light,.256*light,.113*light);
  }
  // Sample the clipped turf on a fine enough grid to keep contact
  // shadows under the clippings and a darker seam behind each stone.
  for(let i=1;i<grassEdge.length;i++){
    const [u,v]=grassEdge[i-1],[U,V]=grassEdge[i];
    for(let side=0;side<3;side++){
      for(let j=0;j<=15;j++){
        const a=u+(U-u)*side/2,b=v+(V-v)*side/2;
        const id=row(a,b,j);
        if(side&&j)soil.tri(id-17,id-16,id,id-17,id,id-1);
      }
    }
  }
  const up=[0,1,0];
  function block([a,b],[c,d]){
    const len=Math.hypot(a-c,b-d);
    const u=(c-a)/len,v=(d-b)/len,dy=.206+.009*r();
    const angle=Math.atan2(at(c,d)[1]-at(a,b)[1],at(c,d)[0]-at(a,b)[0]);
    const normal=[Math.sin(angle),0,-Math.cos(angle)];
    const end=[Math.cos(angle),0,Math.sin(angle)];
    const section=(x,z)=>[[-.005,.099],[-.005,dy-.012],[.007,dy],[.094,dy],[.102,dy-.009],[.102,.08]]
      .map(([w,h])=>p(x-v*w,z+u*w,h));
    // The outside face in the opening frame has dark splash marks
    // up from the foot, pale chips at the crown and grime at the bonds.
    const tone=.64+r()*.34;
    const steps=[0,.046,.18,.31,.42,.54,.68,.79,.94,1];
    const color=[.414,.383,.345];
    for(const [i,t] of steps.entries()){
      const distance=.003+t*(len-.006);
      const row=section(a+distance*u,b+distance*v);
      const stain=.34+.66*r(),edge=i===0||i===steps.length-1?.45:1;
      const light=[.18*stain,.85*stain,.95,1,.82,.32];
      for(let j=0;j<5;j++){
        const n=j===2?up:j>2?normal.map(k=>-k):normal;
        const id=stone.nv;
        for(const h of [j,j+1]){
          const k=light[h]*edge*tone;
          stone.v(...row[h],...n,(a+distance)*1.15,h*.058,
            color[0]*k,color[1]*k,color[2]*k);
        }
        if(i)stone.tri(id-10,id,id+1,id-10,id+1,id-9);
      }
      if(!i||i===steps.length-1)stone.quad(row[0],row[1],row[4],row[5],
        !i?end:end.map(k=>-k),[[0,0],[0,.1],[.1,.1],[.1,0]],[.08,.071,.066]);
    }
  }
  for(let i=1;i<grassEdge.length;i++)block(grassEdge[i-1],grassEdge[i]);
  block([-2.16,.10],[-2.16,.71]);
  block([-2.16,.71],grassEdge[0]);
}

// The lids have a raised check pattern, two lifting holes and a pale
// collar. Filter the small casting details together with the surface.
export function castIron(g){
  const circle=(x,y,r,c)=>{
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  };
  // The pale repair mortar is feathered and chipped at the outer edge.
  circle(192,192,177,'#878c8e');
  for(let i=0;i<420;i++){
    const a=i*2.4,r=173+3*Math.sin(a*7)+2*Math.cos(a*23);
    circle(192+r*Math.cos(a),192+r*Math.sin(a),7+2*Math.cos(i*1.6),
      ['#888885','#8e8d88','#97958e'][i%3]);
  }
  for(let i=0;i<2350;i++){
    const a=i*2.398,r=145+34*(i%39)/39;
    circle(192+r*Math.cos(a),192+r*Math.sin(a),.7+Math.cos(i*.87)*.5,
      i%2?'#9d9e9b':'#737479');
  }
  circle(192,192,146,'#60615e');
  circle(192,192,144,'#3b3c3c');
  circle(192,192,140,'#1a1d1d');
  circle(192,192,136,'#545652');
  circle(192,192,132,'#464946');
  g.save();
  g.beginPath();g.arc(192,192,129,0,Math.PI*2);g.clip();
  for(let i=0;i<19;i++)for(let j=0;j<19;j++){
    const x=i*15+50,y=j*15+50;
    g.fillStyle='#474b4b';g.fillRect(x,y,14,14);
    g.fillStyle='#676a69';g.fillRect(x,y,13,12);
    g.fillStyle='#595e5e';g.fillRect(x,y+1,12,10);
  }
  g.restore();
  for(const x of [101,283]){
    circle(x,192,7,'#606360');circle(x,191,5.5,'#111312');
  }
  // The central casting is worn almost smooth. No inscription can
  // be resolved in the clip. Keep its low disc and two faint ridges.
  circle(192,192,42,'#4e5151');circle(192,192,39,'#595a57');
  circle(192,192,36,'#525756');
  for(const x of [179,197]){
    g.fillStyle='#5a5e5c';g.fillRect(x,181,9,22);
  }
  for(let i=0;i<4300;i++){
    const a=i*2.4,r=133*Math.sqrt((i%193)/193);
    circle(192+r*Math.cos(a),192+r*Math.sin(a),.55+.35*Math.cos(i),
      i%2?'#666962':'#494943');
  }
}

export function grating({buf,ground}){
  const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
  const point=(x,z,h=.141)=>[x,ground(x,z)+h,z];
  for(const [i,[x,z]] of lids.entries()){
    const angle=i?1.72:-.24,c=Math.cos(angle)*.468,s=Math.sin(angle)*.468;
    const p=(a,b)=>point(x+a*c-b*s,z+a*s+b*c);
    buf('laneIron',x,z).quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1),up,uv,[.95,.952,.94]);
  }
  const grate=buf('white',213,-518);
  function access(x,z,w,d,n){
    const rect=(a,b,l,r,k,h)=>{
      const p=(u,v)=>point(x+u*w,z+v*d,h);
      grate.quad(p(a,l),p(a,r),p(b,r),p(b,l),up,uv,[k*.962,k,k*.973]);
    };
    rect(-.54,.54,-.54,.54,.111,.137);
    rect(-.5,.5,-.5,.5,.021,.138);
    rect(-.471,.471,-.471,.471,.073,.139);
    if(n){
      // The long grate slots are perpendicular to the threshold.
      rect(-.43,.43,-.43,.43,.007,.14);
      for(let i=1;i<n;i++){
        const v=.86*i/n-.43;
        rect(-.432,.432,v-.019,v+.019,.108,.142);
      }
      rect(-.018,.018,-.43,.43,.088,.142);
    }else{
      // Two small square plates with keys opposite one another.
      rect(-.42,.42,-.42,.42,.058,.14);
      for(const side of [-1,1])rect(-.066,.066,side*.29,side*.37,.009,.142);
    }
  }
  access(212.35,-517.99,.226,.235,0);
  access(213.74,-517.98,.226,.235,0);
  access(212.02,-516.88,.475,.402,10);
  const a=1.518,c=Math.cos(a),s=Math.sin(a);
  const p=(u,v)=>point(211.79+u*c-v*s,-518.19+u*s+v*c,.14);
  buf('crack',214,-519).quad(p(-1,-.116),p(-1,.116),p(1,.116),p(1,-.116),up,
    [[.51,.51],[.51,.99],[.99,.99],[.99,.51]],[.71,.73,.77]);
}

// The concrete runs in two longitudinal pours, with a sawn joint at
// each three-metre panel. Interpolate the existing road triangles at
// every sample so the inlaid covers, tyres and rubber humps still fit.
export function streetConcrete({buf,ground,at},r,y,colour,items=[]){
  const shadow=parkingShade(items);
  const n=Math.ceil(r.w/2.6),span=r.w/n;
  const lane=buf('lane',...r.p[0]);
  const [,,tx,tz]=at(r,0);
  const row=d=>{
    const [x,z]=at(r,d);
    return Array.from({length:n+1},(_,i)=>{
      const w=i*span-r.w/2;
      return ground(x-tz*w,z+tx*w)+y;
    });
  };
  // Split along the original diagonal. One edge sample on each
  // side of the joint softens the falloff at grazing angles.
  const samples=[0,.004,.014,.16,.33,.486,.496,.5,.504,.514,.67,.84,.986,.996,1];
  const regular=Array.from({length:13},(_,i)=>i/12);
  let start=row(0);
  for(let d=0;d<r.len;d+=3){
    const end=Math.min(r.len,d+3),finish=row(end);
    const [x0,z0]=at(r,d);
    const corner=d>=69&&d<81;
    const steps=corner?regular:samples,count=steps.length;
    for(let k=0;k<n;k++){
      for(let i=0;i<count;i++)for(let j=0;j<count;j++){
        const a=steps[i],b=steps[j],w=(k+b)*span-r.w/2;
        const x=x0+tx*(end-d)*a-tz*w,z=z0+tz*(end-d)*a+tx*w;
        const h=start[k]*(1-Math.max(a,b))+finish[k+1]*Math.min(a,b)+
          (b<a?finish[k]*(a-b):start[k+1]*(b-a));
        const joint=Math.min(a*(end-d),(1-a)*(end-d),Math.abs(w));
        const groove=.64+.38*Math.min(1,joint/.018)-.02*Math.min(1,joint/.061);
        const patina=.92+.039*Math.sin(d*1.81+(w<0?4:0))+.018*Math.sin(x*5+z*3);
        const edge=Math.min(1,(r.w/2-Math.abs(w))/.48);
        const cover=1-.092*(1+.61*Math.cos(x*1.82+z*2.45))*Math.max(0,Math.min(1,(213-x)/7));
        // Let the surface flow across the dropped kerb into the driveway.
        const bay=corner&&(w>0||x>scooterPad[0]&&x<scooterPad[1]);
        const light=shadow(x,z)*(bay?1:.61+.39*edge);
        const t=groove*patina*light*cover;
        const id=corner?cornerVertex(lane,x,h,z,light):lane.v(x,h,z,0,1,0,x*.21,z*.21,t*colour[0]*.86,t*colour[1]*.96,t*colour[2]*1.12);
        if(i&&j)lane.tri(id-count-1,id-1,id,id-count-1,id,id-count);
      }
    }
    start=finish;
  }
}

// The last second shows a woven sun hat hanging from the near grip.
// Use the same local frame as the parked scooter (+Z towards the fork).
export function scooterHat({buf,ground,lin},{x,z,s}){
  const mesh=buf('plain',x,z),base=ground(x,z)+.13,c=Math.cos(s),d=Math.sin(s);
  const point=(u,h,v)=>[x+c*u+d*v,base+h,z-d*u+c*v];
  const normal=(u,h,v)=>[c*u+d*v,h,-d*u+c*v];
  const uv=[[0,0],[.02,0],[.02,.02],[0,.02]];
  const band=lin('#61331c'),straw=lin('#cc8c43'),edge=lin('#bd7932');
  // Slouch at the rim, a darker bound edge, and a narrow hatband
  // between the brim and the shallow, indented crown.
  const shape=[[.23,-.014],[.232,-.004],[.229,-.001]];
  for(let i=0;i<20;i++){
    const r=.225-.006*i;
    shape.push([r,.003+.017*Math.sin(i*.11)+(i%2?.0018:0)]);
  }
  const neck=shape.length;
  shape.push([.106,.027],[.103,.049],[.089,.085],[.072,.103],[.053,.104],
    [.038,.095],[0,.091]);
  const ring=(a,[r,w])=>{
    const y=r*Math.sin(a),v=r*Math.cos(a);
    // A folded lip catches the sun beside the dark band.
    const roll=.033*Math.sin(2*a+.35)*(r/.235)**2;
    return point(.234+w-.26*y+roll,.69+y-.037*Math.cos(a)*(r/.235)**2,.298+v*.89+.12*y);
  };
  for(let i=1;i<shape.length;i++){
    const [r,w]=shape[i-1],[R,W]=shape[i],length=Math.hypot(W-w,R-r);
    const out=(r-R)/length,side=(W-w)/length;
    const colour=i===neck||i===neck+1?band:i<3?edge:straw;
    for(let j=0;j<32;j++){
      const a=Math.PI*j/16,b=Math.PI*(j+1)/16,m=(a+b)/2;
      const n=normal(out,side*Math.sin(m),side*Math.cos(m));
      mesh.quad(ring(a,shape[i-1]),ring(b,shape[i-1]),ring(b,shape[i]),ring(a,shape[i]),
        n,uv,colour.map(v=>v*(.93+.08*Math.cos(j*2.7+i)+(i%2?.08:-.08))));
    }
  }
  for(const v of [.219,.364]){
    mesh.quad(point(.191,.84,v),point(.191,.84,v+.008),point(.282,1.042,.367),
      point(.282,1.042,.359),normal(1,0,0),uv,band);
  }
}
