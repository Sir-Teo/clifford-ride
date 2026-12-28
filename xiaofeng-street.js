// 晓峰园 frontage, viewed from the southern loop. See docs/xiaofeng-street.md.
import {benchPoint,bays,courtRows,spacing} from './xiaofeng-parking.js';
const up=[0,1,0],ivory=[.88,.85,.768],uv=[[0,0],[1,0],[1,1],[0,1]];
const iron='#292b2b';
function parking(W){
  const {ground,buf}=W;
  const point=(d,t,h)=>{
    const [x,z]=benchPoint(d,t);
    return [x,ground(x,z)+h,z];
  };
  // Both shoulders share the road's mitres. A separate back edge closes
  // the pavement against the hillside, including the triangular islands.
  function strip(a,b,c,e,h,mat,tone){
    const steps=Math.ceil((b-a)/.56),cols=Math.ceil((e-c)/.59);
    const B=buf(mat,...benchPoint((a+b)/2,(c+e)/2));
    const p=(i,j)=>point(a+(b-a)*i/steps,c+(e-c)*j/cols,h);
    for(let j=0;j<cols;j++)for(let i=0;i<steps;i++){
      const q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      B.quad(...q,up,q.map(([x,,z])=>[x*.643,z*.643]),tone);
    }
  }
  const pave=(a,b,c,e)=>strip(a,b,c,e,.171,'lane',[.353,.326,.314]);
  for(const [a,b,s] of bays){
    pave(a,b,Math.min(3.76*s,9.594*s),Math.max(3.76*s,9.594*s));
    const start=s>0?9.52:-9.718;
    strip(a,b,start,start+.198,.278,'plain',[.461,.436,.387]);
    for(let j=0;j<Math.ceil(b-a);j++){
      const d=a+(j+.5)*(b-a)/Math.ceil(b-a),[x,z]=benchPoint(d,s*9.624);
      const [X,Z]=benchPoint(d+.1,s*9.624);
      W.box('plain',x,ground(x,z)-.131,z,1.056,.396,.182,'#afa394',Math.atan2(z-Z,X-x));
    }
  }
  for(const [a,s,cars] of courtRows){
    for(let j=0;j<=cars.length;j++){
      const d=a+j*spacing+(j?j===cars.length?-.057:0:.057);
      const c=s>0?4.092:-9.447;
      strip(d-.047,d+.047,c,c+5.355,.187,'plain',ivory);
    }
  }
  // Red-brown forecourt linking the existing glazed booth to the road.
  strip(118.45,140.08,-9.38,-3.761,.171,'lane',[.301,.192,.151]);
  // Drains and round inspection lids at the crossing and opposite row.
  for(const [d,t] of [[119.2,2.72],[123.39,-3.13],[130.21,3.34],[153.72,2.76],[194.67,-3.099],
    [226.07,1.52],[230.42,-1.29],[235.68,1.147],[247.29,2.951]]){
    const [x,z]=benchPoint(d,t),B=buf('metal',x,z);
    for(const [r,h,c] of [[.408,.177,'#736f64'],[.364,.184,'#282b2a'],[.34,.191,'#55514b']]){
      const q=j=>point(d+Math.cos(j*Math.PI/9)*r,t+Math.sin(j*Math.PI/9)*r,h);
      const centre=point(d,t,h);
      for(let j=0;j<18;j+=2)B.quad(centre,q(j+2),q(j+1),q(j),up,uv,W.lin(c));
    }
    for(let j=-2;j<=2;j++)strip(d-.233,d+.233,t+.098*j-.017,t+.098*j+.017,.195,'metal',[.041,.039,.033]);
  }
  for(const d of [122.176,158.237,218.11,245.71]){
    strip(d-.362,d+.362,-3.743,-3.253,.174,'metal',[.052,.054,.056]);
    for(let j=-5;j<=5;j++){
      const a=d+.062*j;
      strip(a-.019,a+.019,-3.701,-3.289,.183,'metal',[.223,.219,.186]);
    }
  }
}

function entrance(W,items){
  const {ground,box,cyl,solid}=W;
  const plant=(x,z,s)=>items.push({x,z,k:2,lift:.156,s,c:[.631,.739,.244]});
  // The low clipped island has rounded ends on each side of the guard.
  for(const [a,b,z] of [[-624.01,-622.65,854.14],[-617.61,-613.334,856.14],[-639.94,-632.5,857.85]]){
    const y=ground((a+b)/2,z);
    if(b-a<2){
      box('plain',(a+b)/2,y-.308,z,b-a+.277,.659,1.912,'#c8b399');
      box('hedge',(a+b)/2,y+.344,z,b-a+.179,.424,1.79,'#517029');
      solid((a+b)/2,z,b-a+.2,1.8);
    }
    for(let x=a;x<=b;x+=.61)plant(x,z,.98);
  }
  // Round planting accents, a drop-off post and yellow corner guards.
  for(const [d,t] of [[117.914,-4.13],[140.12,-4.3],[158.94,-4.15],[159.48,-4.46],
    [229.03,4.13],[230.39,4.36],[244.92,4.29],[245.51,4.13]]){
    const [x,z]=benchPoint(d,t),y=ground(x,z)+.188;
    cyl('metal',x,y-.154,z,.133,.247,iron,10);
    for(let j=0;j<6;j++)cyl('metal',x,y+.094+.113*j,z,.063,.116,j%2?iron:'#e3ab29',8);
    cyl('metal',x,y+.779,z,.071,.048,'#c6c4a5',8);
    solid(x,z,.149,.149);
  }
  for(const s of [-1,1]){
    // Standard, blue circular no-parking sign beside the left branch.
    const x=-617.23,z=855.138,y=ground(x,z);
    if(s<0){
      cyl('metal',x,y-.114,z,.042,2.898,'#838980',9);
      solid(x,z,.101,.101);
    }
    const B=W.buf('metal',x,z),p=(u,v,d)=>[x+s*u,y+2.65+v,z+s*d];
    for(const [r,h,colour] of [[.337,.078,'#b83327'],[.274,.086,'#214877']]){
      const q=j=>p(r*Math.cos(j*Math.PI/12),r*Math.sin(j*Math.PI/12),h);
      for(let i=0;i<24;i+=2)B.quad(p(0,0,h),q(i),q(i+1),q(i+2),[0,0,s],uv,W.lin(colour));
    }
    B.quad(p(-.243,.19,.095),p(.19,-.243,.095),p(.24,-.19,.095),p(-.191,.244,.095),
      [0,0,s],uv,W.lin('#d33a28'));
  }
  // The two tall bins are beside the next break in the north verge.
  for(const [i,c] of ['#164a91','#33383b'].entries()){
    const [x,z]=benchPoint(244.783-i*.737,5.717),y=ground(x,z);
    box('plain',x,y+.071,z,.517,.879,.567,c,.346);
    box('plain',x,y+.921,z,.597,.092,.615,c,.346);
    box('plain',x+.094,y+.702,z+.261,.143,.097,.048,'#b2c2bd',.346);
    solid(x,z,.529,.555);
  }
  // A low garden edge follows both parking rows. Break at the access
  // paths to keep the lobby walks and north-side paths unobstructed.
  for(const [a,b,s] of bays){
    for(let d=a+.36;d<b;d+=.838){
      const [x,z]=benchPoint(d,s*10.373);
      if(s<0&&(Math.abs(x+665.3)<3.04||Math.abs(x+628)<4.4||Math.abs(x+591.5)<3.1))continue;
      plant(x,z,.858+.132*Math.sin(d*3));
    }
  }
  for(const [d,s] of [[105,1],[118,1],[132,1],[146,1],[164,1],[186,1],[198,1],[217,1],[229,1],
    [251,1],[113,-1],[146,-1],[155,-1],[178,-1],[184,-1],[203,-1],[220,-1],[242,-1]]){
    const [x,z]=benchPoint(d,s*11.32);
    items.push({x,z,k:0,s:.842+.103*Math.sin(d*.861),crown:1,azimuth:d,stretch:1.019});
  }
}

export function xiaofengStreet(W){
  const plants=[];
  parking(W);entrance(W,plants);
  return plants;
}
