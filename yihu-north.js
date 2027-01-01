// Street-facing gardens north of 12座, May 2017. The towers use the same
// canopy and bowed balconies as 12. Each garden follows its own kerb.
import {northPoint as at,northRoof,mews,bayCounts,bayPitch,curb,reach,breaks,crossings} from './yihu-north-plan.js';
import {grassBlock} from './shan-pavers.js';
import {globe} from './lakeside-verge.js';
import {crest} from './yihu-one-garden.js';
import {serviceHouse} from './yihu-utility.js';
import {trike} from './yihu-utility-court.js';

const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]],iron='#282825';
function groundPatch({ground,buf,mats},compact){
  const point=(x,z,h)=>[x,ground(x,z)+h,z];
  // Split at every change of tangent. The offset of the far edge
  // varies along 15 where the tower and carriageway diverge.
  function tile(a,b,p,q,colour,m='lane',h=.12){
    const B=buf(m,...p((a+b)/2));
    const spans=[a,...breaks.filter(s=>a<s&&s<b),b];
    for(let k=1;k<spans.length;k++){
      const s=spans[k-1],e=spans[k];
      const [x,z]=p(s),[X,Z]=q(s),step=compact?.94:.678;
      const nx=Math.ceil((e-s)/step),nz=Math.ceil(Math.hypot(x-X,z-Z)/step);
      const section=i=>{
        const t=s+(e-s)*i/nx,[a,b]=p(t),[c,d]=q(t);
        return Array.from({length:nz+1},(_,j)=>point(a+(c-a)*j/nz,b+(d-b)*j/nz,h));
      };
      let prev=section(0);
      for(let i=1;i<=nx;i++){
        const row=section(i);
        for(let j=1;j<=nz;j++){
          const poly=[prev[j-1],row[j-1],row[j],prev[j]];
          B.quad(...poly,up,poly.map(([x,,z])=>m==='yihuBond'?[(x+z)/4.66,(z-x)/4.66]:[x*.61,z*.61]),colour);
        }
        prev=row;
      }
    }
  }
  const line=d=>s=>at(s,d);
  mats.shanPaver??=grassBlock();
  for(const r of curb){
    const [a,b,d]=r,lot=mews.indexOf(r),back=s=>at(s,reach(r,s));
    const p=d<0?back:line(2.682),q=d<0?line(-2.682):back;
    if(lot<0){
      tile(a,b,p,q,[.397,.389,.365]);
      continue;
    }
    // The turf openings end at narrow red strips. Keep an empty bay
    // beside the two cars at the bend and the cart space opposite 13.
    const count=bayCounts[lot],width=bayPitch(lot);
    const B=buf('shanPaver',...at((a+b)/2,d*.663));
    // The bank at the service house crosses two steep terrain seams.
    // The last pair of rows also dips towards the fence at z=680.
    const steps=lot===3||lot===4?13:lot>=5?8:5;
    const section=s=>{
      const [x,z]=p(s),[X,Z]=q(s);
      return Array.from({length:steps+1},(_,j)=>point(x+(X-x)*j/steps,z+(Z-z)*j/steps,.12));
    };
    let last=section(a);
    for(let i=0;i<count;i++){
      const l=a+i*width+(i?.06:0),h=i<count-1?a+(i+1)*width-.06:b;
      const cols=Math.ceil((h-l)*steps/5.81);
      const stops=Array.from({length:cols+1},(_,j)=>l+(h-l)*j/cols);
      stops.push(...breaks.filter(s=>s>l&&s<h));
      stops.sort((u,v)=>u-v);
      for(const [k,s] of stops.entries()){
        if(!i&&!k)continue;
        const next=section(s),u=t=>(9+10*(t-l)/(h-l))/28;
        for(let j=0;j<steps;j++){
          const tex=uv.map(([x,y])=>[k?u(stops[k-1+x]):.25,(23+20*(j+y)/steps)/48]);
          B.quad(last[j],next[j],next[j+1],last[j+1],up,tex,k?[.59,.628,.542]:[.67,.276,.214]);
        }
        last=next;
      }
    }
  }
  tile(...crossings,line(-2.783),line(2.783),[.975,.965,.95],'yihuBond',.164);
  tile(758,775.38,z=>[726.77,z],z=>[728.55,z],[.348,.345,.316],'lane',.137);
}

function garden(W,items,s,d,n,half,yaw){
  const {ground,buf,walls,cyl}=W;
  const curb=buf('plain',...at(s,d)),bed=buf('hedge',...at(s,d));
  const rim=[.344,.32,.264],green=[.766,.878,.476];
  const slice=k=>{
    const t=-Math.cos(Math.PI*k/24),w=(n===13?1.355:.891)*Math.sqrt(Math.max(.036,1-t**6));
    const top=v=>{
      const [x,z]=at(s+t*half,d+v);
      return [x,ground(x,z)+.249,z];
    };
    const low=([x,y,z])=>[x,y-.189,z],l=top(-w),r=top(w);
    return [low(l),l,top(.145-w),top(w-.145),r,low(r)];
  };
  // Carry the dark kerb around both ends. The face normal follows
  // each short chord, particularly where the bed turns back sharply.
  const side=(a,b,c,e)=>{
    const x=b[0]-a[0],z=b[2]-a[2],l=Math.hypot(x,z);
    curb.quad(a,b,c,e,[-z/l,0,x/l],uv,[.195,.181,.159]);
  };
  let a=slice(0);
  side(a[5],a[0],a[1],a[4]);
  for(let k=1;k<=24;k++){
    const b=slice(k);
    for(const i of [0,5])walls.push([a[i][0],a[i][2],b[i][0],b[i][2]]);
    side(a[0],b[0],b[1],a[1]);
    side(b[5],a[5],a[4],b[4]);
    for(const j of [1,2,3]){
      const q=[a[j],b[j],b[j+1],a[j+1]];
      // The west tip of the 16座 bed has a worn patch past the lamp.
      if(j===2)bed.quad(...q,up,q.map(([x,,z])=>[x*.73,z*.73]),
        n===16&&k>=21?[.91,.58,.314]:green);
      else curb.quad(...q,up,uv,rim);
    }
    a=b;
  }
  side(a[0],a[5],a[4],a[1]);
  crest(W,...at(s,d-.068),n,yaw);
  for(const sign of [-1,1]){
    const [x,z]=at(s+sign*half*.682,d+.19);
    items.push({x,z,k:1,s:.984,stretch:1.06,lift:.244,azimuth:s+sign});
    const [X,Z]=at(s+sign*half*.807,d-.272),y=ground(X,Z);
    // Dark low path lights with a divided pale lens and tapered cap.
    // The body meets the lens on the same octagon. No caps inside the light or bed.
    const lamp=buf('shoreLens',X,Z),bars=buf('metal',X,Z);
    const pane=(B,a,w,r,c,lo=.541,hi=.675)=>{
      const v=(t,h)=>[X+r*Math.cos(t),y+h,Z+r*Math.sin(t)];
      B.quad(v(a+w,lo),v(a-w,lo),v(a-w,hi),v(a+w,hi),
        [Math.cos(a),0,Math.sin(a)],uv,c);
    };
    for(let j=0;j<8;j++){
      pane(bars,j*Math.PI/4,Math.PI/8,.084,[.022,.021,.018],.217,.541);
      pane(lamp,j*Math.PI/4,Math.PI/8,.084,[1,.716,.382]);
    }
    for(let j=0;j<4;j++)pane(bars,j*Math.PI/2,.108,.083,[.022,.021,.018]);
    cyl('metal',X,y+.675,Z,.091,.061,iron,8,.062);
  }
  // Pale silver-green tufted grasses at 15. Smaller lime hedges under
  // the stepped markers at 13 and 16 leave the black plates visible.
  for(let k=-5;k<=5;k++){
    // At 16 only the centre is lime. Darker clipped shrubs stand
    // between each palm and its lamp, set back from the road.
    if(n===16&&Math.abs(k)===5){
      const [x,z]=at(s+k*.919,d+.264);
      items.push({x,z,k:2,lift:.213,s:1.02,c:[.568,.744,.357]});
      continue;
    }
    // At 13 the lime border turns in around the ends of the marker.
    const [x,z]=at(s+k*(n===13?.427:.492),d-(n===13?.789-.54*(k/5)**8:.526));
    items.push({x,z,k:2,lift:.213,s:.739+.048*Math.sin(5*k),
      c:n===15?[1.411,1.174,.932]:[.927,1.101,.456]});
  }
}

function portablePosts(W){
  const {box,ground,solid}=W;
  // Portable posts at 15. The silver chain joins the amber and red
  // shafts beside the grass and stops before the drop-off opening.
  const rail=W.buf('metal',...at(110,3)),red=W.lin('#b92e26'),amber=W.lin('#e5b239');
  const pale=W.lin('#eeeae3'),darkBand=W.lin(iron);
  const rim=Array.from({length:8},(_,j)=>{
    const t=j*Math.PI/4,m=t+Math.PI/8;
    return [.044*Math.cos(t),.044*Math.sin(t),[Math.cos(m),0,Math.sin(m)]];
  });
  let hook;
  for(const [i,[s,d]] of [[98.12,3.208],[108.42,3.076],[111.912,3.076],[115.36,3.107]].entries()){
    const [x,z]=at(s,d),y=ground(x,z)+.118;
    box('plain',x,y,z,.265,.116,.266,'#b2a99a',.528);
    const ring=h=>rim.map(([u,v])=>[x+u,y+h,z+v]);
    const bands=i===1?[.32,.397,.467,.535,.589,.665,.829]:
      i===2?[.217,.307,.379,.466,.729,.799,.829]:[.339,.447,.59,.698,.829];
    let a=ring(.116);
    for(const [j,h] of bands.entries()){
      const b=ring(h),c=j%2===0?pale:i===1?(j===3?darkBand:amber):red;
      for(let k=0;k<8;k++){
        const next=(k+1)%8;
        rail.quad(a[next],a[k],b[k],b[next],rim[k][2],uv,c);
      }
      a=b;
    }
    for(let k=1;k<7;k+=2)rail.quad(a[0],a[k+2],a[k+1],a[k],up,uv,pale);
    if(i===1)hook=[x,y,z];
    if(i===2){
      const [X,Y,Z]=hook,dx=x-X,dz=z-Z,L=Math.hypot(dx,dz);
      const q=(t,h)=>[X+dx*t,Y+(y-Y)*t+.725-.62*t*(1-t)+h,Z+dz*t];
      for(let j=0;j<24;j++){
        const l=j/24,r=(j+1)/24;
        rail.quad(q(l,0),q(r,0),q(r,.022),q(l,.022),[-dz/L,0,dx/L],uv,j%2?pale:[.51,.49,.45]);
      }
    }
    solid(x,z,.202,.202);
  }
}

// The two roadside views show flared bodies and a raised panel set
// inside each lid. Close the joints with one shell above the wheels.
function bin(W,x,y,z,a,dark){
  const B=W.buf('metal',x,z),c=Math.cos(a),s=Math.sin(a);
  const panel=W.lin(dark?'#35383c':'#295696');
  const ring=(w,d,h)=>[[-w,d],[w,d],[w,-d],[-w,-d]].map(([u,v])=>
    [x+u*c+v*s,y+h,z-u*s+v*c]);
  let base=ring(.21,.228,.008);
  const course=(top,col)=>{
    for(let i=0;i<4;i++){
      const j=(i+1)%4,[X,Y,Z]=base[i];
      const dx=base[j][0]-X,dz=base[j][2]-Z,dy=top[i][1]-Y;
      const h=dz*(top[i][0]-X)-dx*(top[i][2]-Z),l=Math.hypot(dx*dy,h,dz*dy);
      B.quad(base[i],base[j],top[j],top[i],[-dz*dy/l,h/l,dx*dy/l],uv,col);
    }
    base=top;
  };
  course(ring(.238,.2575,.797),W.lin(dark?'#212832':'#244786'));
  course(ring(.268,.286,.857),panel);
  course(ring(.2165,.207,.901),panel);
  B.quad(...base,up,uv,panel);
  for(const sign of [-1,1])W.box('metal',x+sign*.222*c-.178*s,y-.005,
    z-sign*.222*s-.178*c,.068,.151,.158,iron,a);
  W.solid(x,z,.539,.572,a);
}

function details(W,items){
  const {cyl,solid,ground}=W;
  for(const [s,d] of [[6.64,6.154],[13.847,6.724],[31.784,6.922],[37.212,6.366],
    [69.92,5.87],[89.411,5.987],[120.28,5.317],[15.092,-5.414],[62.19,-5.641],
    [70.589,-5.675],[91.492,-6.615],[197.84,5.564],[211.985,-5.926]])globe(W,...at(s,d));
  for(const t of [8.64,10.17,11.71]){
    const [x,z]=at(t,4.714);
    cyl('metal',x,ground(x,z)+.089,z,.063,.878,'#8e8b81',10);
    solid(x,z,.146,.146);
  }
  portablePosts(W);
  // The two views from opposite ends show a second, staggered row.
  for(const [s,d,dark] of [[60.29,4.11],[60.95,4.16],[61.61,4.11],[62.32,4.12,true],
    [60.88,3.39],[61.55,3.37],[62.18,3.41]]){
    const [x,z]=at(s,-d),y=ground(x,z)+.12,a=s>61.88?1.98:1.802;
    bin(W,x,y,z,a,dark);
  }
  trike(W,at(26.627,5.747),1.443,'#548786');
  trike(W,at(55.41,8.859),2.994,'#225646');
  for(const [s,d,a] of [[34.482,8.131,2.067],[35.774,8.441,1.623],[38.338,8.393,1.177],
    [69.01,8.81,1.695],[92.726,8.412,1.781],[120.737,5.706,2.105],[197.131,5.665,2.662]]){
    const [x,z]=at(s,d);
    items.push({x,z,k:5,s:a,c:s<39||s>116?[.384,.034,.024]:[.026,.024,.026]});
  }
  for(const [s,d] of [[5.68,6.26],[14.85,6.36],[32.34,8.511],[70.218,9.46],[91.69,7.254],
    [15.064,-6.635],[61.71,-7.669],[72.134,-6.053],[195.028,6.889],[212.54,-7.543]]){
    const [x,z]=at(s,d);
    items.push({x,z,k:0,s:.826,crown:1,azimuth:s});
  }
}

export function yihuNorth(W,compact){
  const items=[];
  groundPatch(W,compact);
  serviceHouse(W,northRoof(W.ground),3,compact);
  garden(W,items,55.48,5.289,13,6.242,1.798);
  garden(W,items,110.49,4.044,15,6.379,2.1);
  garden(W,items,185.78,4.018,16,6.277,2.566);
  details(W,items);
  return items;
}
