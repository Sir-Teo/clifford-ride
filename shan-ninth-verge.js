// View east from the crest. Two groups of scooters share the north
// shoulder with the mature trees. Keep the two entrance fans and the
// four posts at the outer end of the walk clear.
const stations=[-1243.22,-1241.94,-1240.78,-1230.86,-1229.75,-1228.63,
  -1227.55,-1226.35,-1222.88,-1221.79,-1220.72,-1219.65,-1218.51,
  -1207,-1205.85,-1204.68,-1203.61,-1202.47,-1201.29];

// The strip north of the parked scooters leads west onto the approach
// to 5465. Keep the starts outside the patio wall and behind the trees.
export const ninthLawn=(x,z)=>x>=-1211&&x<=-1197&&z>347.4&&z<352.6;

const paint=[[.043,.045,.052],[.57,.63,.63],[.018,.127,.24],[.095,.043,.06],
  [.072,.086,.082],[.37,.33,.33],[.017,.024,.031]];
export const ninthScooters=()=>stations.map((x,i)=>({
  x,z:354.04-.117*Math.cos(i*2.57),k:5,s:.185+.076*Math.sin(i*3.48),
  c:paint[i%paint.length]
}));

// Loose waterproof covers, higher over the mirrors than the saddle.
// Draw down the hem towards the front wheel and leave the tyres exposed.
export function drape({buf,ground,lin},{x,z,s},tint){
  const B=buf('white',x,z),c=Math.cos(s),d=Math.sin(s);
  const p=(u,h,v)=>{
    const X=x+c*u-d*v,Z=z-d*u-c*v;
    return [X,ground(X,Z)+h,Z];
  };
  const uv=[[0,0],[1,0],[1,1],[0,1]],colour=lin(tint);
  function panel(a,b,C,D,side,shade){
    const [u,v,w]=b.map((q,i)=>q-a[i]),[U,V,W]=D.map((q,i)=>q-a[i]);
    const n=[v*W-w*V,w*U-u*W,u*V-v*U],len=Math.hypot(...n);
    const sign=side?side*(n[0]*c-n[2]*d):n[1];
    B.quad(a,b,C,D,n.map(q=>q*(sign<0?-1:1)/len),uv,colour,undefined,shade);
  }
  const cuts=[[-.987,.248,.16],[-.87,.624,.208],[-.67,.894,.256],[-.56,1.14,.32],
    [-.416,1.388,.40],[-.25,1.463,.398],[-.097,1.447,.39],[.09,1.193,.312],
    [.26,1.047,.284],[.46,1.002,.288],[.683,.975,.267],[.811,.926,.232],
    [.905,.649,.169],[.985,.226,.098]];
  let last;
  for(const [j,[v,h,r]] of cuts.entries()){
    const side=t=>{
      const a=j%2?.041:-.006;
      return [p(t*(r+.068+a),.177+.043*Math.sin(2.86*j+t),v),
        p(t*(r+.036+a*.58),h*.62+.077,v),p(t*r,h-.028,v)];
    };
    const row=[...side(-1),p(0,h,v),...side(1).reverse()];
    if(last)for(let k=0;k<6;k++){
      const depth=[.56,.88,1,.96,1,.88,.56],crease=j%2?.77:.97;
      const side=k<2?-1:k>3?1:0;
      panel(last[k],last[k+1],row[k+1],row[k],side,
        [depth[k],depth[k+1],depth[k+1]*crease,depth[k]*crease]);
      if(k===0||k===5){
        const a=last[k?6:0],b=row[k?6:0],low=([x,y,z])=>[x,y-.034,z];
        panel(a,b,low(b),low(a),side,[.4,.4,.29,.29]);
      }
    }
    if(j===0||j===cuts.length-1){
      const n=[-d,0,-c].map(q=>j?q:-q);
      B.quad(row[0],row[1],row[5],row[6],n,uv,colour);
      const mid=row[1].map((q,i)=>(q+row[5][i])/2);
      B.quad(row[1],row[2],row[3],mid,n,uv,colour);
      B.quad(mid,row[3],row[4],row[5],n,uv,colour);
    }
    last=row;
  }
}

// Small rectangular drain directly beside the blue bin. Follow the
// descending verge instead of sinking the downhill end of the frame.
function inlet({ground,buf,lin}){
  const x=-1198.53,z=363;
  function patch(u,v,w,l,h,c){
    const at=(a,b)=>[a,ground(a,b)+h,b];
    const a=x+u-w/2,b=z+v-l/2;
    buf('white',x,z).quad(at(a,b),at(a,b+l),at(a+w,b+l),at(a+w,b),[.077,.994,-.074],
      [[0,0],[0,1],[1,1],[1,0]],lin(c));
  }
  patch(0,0,.57,.46,.04,'#b9ae9c');
  patch(0,0,.466,.36,.048,'#39332d');
  for(let i=-4;i<=4;i++)patch(i*.048,0,.022,.36,.054,'#826e57');
}

export function ninthVerge(env){
  inlet(env);
  const items=ninthScooters();
  for(const [i,c] of [[0,'#908e88'],[2,'#be8297'],[8,'#8c969e'],[14,'#d2d5cb']])
    drape(env,items[i],c);
  // The narrow evergreen bed stays on the south side. Gaps at the
  // apartment entries correspond to the existing approach geometry.
  for(const [a,b] of [[-1235.02,-1218.47],[-1208.45,-1200.54]]){
    for(let i=0;a+.69*i<b;i++){
      const x=a+.69*i,z=359.56+.09*Math.cos(i*2.7);
      items.push({x,z,k:2,s:.77+.084*Math.sin(3.51*i),azimuth:i*2.92,
        c:i%3?[.67,.96,.63]:[.83,1.05,.67]});
    }
  }
  return items;
}
