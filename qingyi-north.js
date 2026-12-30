import {meadowsSign} from './sixteen-sign.js';
// The northern 青怡路 and its 六街 junction. Dimensions are aerial fits.
import {rackAxles} from './qingyi-flatbed.js';
import {streetCastings} from './street-castings.js';
import {grassBlock} from './shan-pavers.js';
import {axialLift,axialPaving} from './qingyi-second.js';
import {eastArm} from './qingyi-east.js';
import {at} from './road-surface.js';
const x0=-314.7,z0=-277.3,n=Math.hypot(.8,225.4),tx=-.8/n,tz=-225.4/n;
const xy=(u,v)=>[x0+u*tx-v*tz,z0+u*tz+v*tx];
const north=r=>r?.i===77&&r.n==='青怡路'&&r.w===5.5&&r.c===7&&
  r.p.length===2&&r.p[0].join()==='-314.7,-277.3'&&r.p[1].join()==='-315.5,-502.7';
const sixth=r=>r?.i===78&&r.n==='青怡六街'&&r.w===5.5&&r.c===7&&
  r.p[0].join()==='-279.5,-242.9'&&r.p[1]?.join()==='-153.8,-243.4';

const rows=[
  // Side, start, pitch, number of spaces, back edge, occupied bays.
  [-1,9,3.1,4,9.42,[0,1,2,3]],
  [-1,25,3.1,6,9.42,[0,1,2,4,5]],
  [1,12.4,3.1,4,9.42,[0,1,2,3]],
  [1,31.9,3.1,4,9.42,[0,1,2,3]],
  [-1,53,3.1,8,9.42,[0,1,2,4,5,6,7]],
  [-1,80,3.1,12,9.42,[1,2,3,5,7,8,9,11]],
  [-1,128.7,3.1,10,9.42,[0,1,2,3,4,6,8,9]],
  [-1,163.2,3.1,10,9.42,[0,1,3,5,7,8,9]],
  [-1,204,3,4,9.42,[0,1,2,3]],
  [1,52.4,3.1,11,9.42,[0,1,2,3,4,5,6,8,10]],
  [1,91,6.6,4,6.47,[0,2,3]],
  [1,129,6.6,6,6.47,[0,2,4,5]],
  [1,174,6.6,3,6.47,[0,2]],
  [1,204,6.6,1,6.47,[0]]
];
const plan={xy,x0,z0,margin:()=>3.82,rows,walks:[],passages:[48.51,123.95,199.4],start:9,end:216};
const old=[-2867,-2921,-2977,-3032,-3114,-3168,-3223,-3279,-3334,-3470,-3526,-3581,-3635,-3689,
  -3800,-3855,-3910,-3964,-4128,-4184,-4267,-4322,-4378,-4459,-4514,-4568,-4623,-4677,-4732,-4870,-4925];
const replace=(x,z)=>x>=-3124&&x<=-3116&&old.includes(z);
const retained=new Map([
  [-3856,[-3258,-3821]],[-4140,[-3258,-4190]],[-4529,[-3252,-4516]],[-4630,[-3253,-4630]],
  [-4029,[-3052,-4051]],[-4789,[-3059,-4810]],[-4755,[-3233,-4733]]
]);
export function qiNorthPlan(D){
  const r=D.roads?.[77];
  if(!D.qiRim||D.qiNorth||r?.[0]!==7||r[1]!==5.5||r[4]!=='青怡路'||
    r[5]?.join()!=='-3147,-2773,-3155,-5027')return D;
  const bays=D.bays.filter(([x,z])=>!replace(x,z));
  if(D.bays.length-bays.length!==old.length)return D;
  const cars=[],paint=new Map(D.qiBays.paint);
  const palette=[[.743,.724,.69],[.355,.353,.361],[.046,.04,.044],[.44,.45,.48]];
  for(const [s,start,pitch,,far,occupied] of rows)for(const j of occupied){
    const [x,z]=xy(start+pitch*(j+.5),s*(far+3.82)/2);
    const car=[Math.round(x*10),Math.round(z*10),4,pitch>5?0:(j===1||j===4?s:-s)*157];
    if(s===1&&start===12.4&&j===0)paint.set(car,{c:[.36,.031,.026],parkModel:1});
    else if(s===1&&start===31.9&&j===3){
      car[3]=157;
      paint.set(car,{vehicle:'flatbed',axles:rackAxles,halfLength:2.65,
        c:[.731,.701,.585],parkModel:6});
    }else if(s===1&&start===31.9&&j>0){
      car[3]=-157;
      paint.set(car,{c:[.012,.012,.017],parkModel:j===1?1:6});
    }else if(s===1&&start===52.4){
      car[3]=j===3?157:-157;
      paint.set(car,{c:j===2?[.386,.023,.041]:palette[j%5===4?1:0],parkModel:[0,2,5,0,6][j%5]});
    }else if(cars.length>=old.length)paint.set(car,{c:palette[(cars.length+j)%4],parkModel:j%3});
    cars.push(car);
  }
  let used=0;
  const items=D.items.map(t=>{
    const [X,Z,k,a]=t;
    if(k===4&&replace(X,Z))return cars[used++];
    if(k>2||X< -3260||X> -3030||Z> -2850||Z< -4950)return t;
    const dx=X*.1-x0,dz=Z*.1-z0,u=dx*tx+dz*tz,v=dz*tx-dx*tz,s=Math.sign(v);
    const move=(d,w)=>{
      const [x,z]=xy(d,w*s);
      return [Math.round(x*10),Math.round(z*10),k,a];
    };
    // Tuck crowns behind the bay ends or into the wider stair recesses.
    if(k===0){
      const tree=retained.get(Z);
      if(tree)return [...tree,k,a];
    }
    if(k===2&&X===-3190&&Z===-3171)return [-3252,-3182,k,a];
    if(k===2&&X===-3242&&Z===-3173)return [-3254,-3167,k,a];
    if(k===2&&X===-3111&&Z===-4778)return [-3088,-4808,k,a];
    if(k===2&&X===-3105&&Z===-3266)return [-3048,-3309,k,a];
    if(k===0&&X===-3083&&Z===-3227)return [-3042,-3215,k,a];
    const passage=plan.passages.find(d=>Math.abs(u-d)<2.86);
    if(passage)return move(passage+(u>passage?3.44:-3.36),7.25+(u-passage)*.85);
    const row=rows.find(([side,d,p,n])=>s===side&&u>=d-.65&&u<=d+p*n+.65);
    if(!row||Math.abs(v)>row[4]+.5)return t;
    return move(u,row[4]+(k===2 ? (s>0 ? .61 : .47) : 1.09));
  });
  if(used!==old.length)return D;
  return {...D,items:items.concat(cars.slice(used)),bays,qiBays:{...D.qiBays,paint},qiNorth:{cars}};
}
export const qiNorthCut=(x,z)=>z< -286.2&&z> -493.4;
// 1:54–2:10 in the July walk shows a dark grid at the fronts of the
// stalls, plus one round cover between the table and the path.
export function qiNorthPaving(site){
  site.mats.shanPaver??=grassBlock();
  axialPaving(site,{...plan,gridEnd:86.6});
  seventhMouth(site);
}
export function qiNorthIron(r,surface,buf){
  if(north(r))streetCastings(r,surface,buf,[],[[26.52,1.49]]);
}

// The post bases flare out to a square foot. The rising faces are
// continuous so neither of the two bands floats above the passage.
export function qiNorthMarker({roads,ground,box,solid}){
  if(!north(roads[77]))return;
  for(const d of [46.72,50.30]){
    const [x,z]=xy(d,6.43),y=ground(x,z)+.117;
    const dark='#3e3530',yellow='#f1bf38';
    box('plain',x,y-.047,z,.339,.176,.339,dark);
    box('plain',x,y+.129,z,.299,.131,.299,yellow);
    box('plain',x,y+.260,z,.258,.131,.258,dark);
    box('plain',x,y+.391,z,.231,.143,.231,yellow);
    box('plain',x,y+.534,z,.21,.052,.21,dark);
    solid?.(x,z,.338,.338);
  }
}

export function seventhFlare(x,z){
  if(x< -311.1||x> -304||z< -330||z> -321)return 0;
  const a=x-x0,b=z-z0,d=a*tx+b*tz,v=b*tx-a*tz;
  if(v<3.82||v>10.30||d<44.3||d>52.4)return 0;
  return d>=46.16&&d<=50.86?.117:.124;
}

export function seventhMouth({ground,buf,lin}){
  const p=(d,v)=>{
    const [x,z]=xy(d,v);
    return [x,ground(x,z)+.124,z];
  };
  const tile=buf('shanPaver',x0,z0),col=[.83,.79,.76],lane=buf('lane',x0,z0);
  // The two quarter circles round off the blocks on either side of
  // the concrete throat. The darker corners are flush with the path.
  for(const [sign,end] of [[-1,44.30],[1,52.40]]){
    const d=48.51+sign*2.35,r=Math.abs(end-d);
    const at=(t,v)=>[t,3.82+v];
    const uv=([t,v])=>[.04+.92*Math.abs(t-end)/3.1,(v-3.82)/5.6];
    const stone=lin('#bfc1be');
    const face=(batch,coords)=>{
      const first=batch.nv;
      for(const t of coords){
        const grid=batch===tile;
        batch.v(...p(...t),0,1,0,...(grid?uv(t):t.map(q=>q*.28)),...(grid?col:stone));
      }
      batch.tri(first,first+1,first+2);
    };
    const center=at(end,r),corner=at(d,0);
    let prev=at(end,0);
    for(let i=1;i<=9;i++){
      const a=i*Math.PI/18,next=at(end-sign*r*Math.sin(a),r-r*Math.cos(a));
      face(tile,[prev,center,next]);
      face(lane,[prev,next,corner]);
      prev=next;
    }
    const q=[at(end,r),at(end,5.6),at(d,5.6),at(d,r)];
    tile.quad(...q.map(t=>p(...t)),[0,1,0],q.map(uv),col);
  }
}

// Both ends of the lamp stem and glass are enclosed by the coping
// or wider iron collars. Reuse the side rings across the six lanterns.
function lampSide(site,m,n,r,R,h,colour){
  const slope=(r-R)/h,k=1/Math.hypot(1,slope),c=site.lin(colour);
  const ring=Array.from({length:n},(_,i)=>{
    const a=i*2*Math.PI/n;
    return [Math.sin(a),Math.cos(a)];
  });
  return (x,y,z)=>{
    const b=site.details?.batch(m,x,z,site.Buf,false)??site.buf(m,x,z),base=b.nv;
    for(const [u,v] of ring){
      for(const t of [1,0]){
        const d=t?R:r;
        b.v(x+d*u,y+t*h,z+d*v,u*k,slope*k,v*k,0,t,...c);
      }
    }
    for(let i=0;i<n;i++){
      const a=base+i*2,q=base+((i+1)%n)*2;
      b.tri(a,a+1,q);b.tri(a+1,q+1,q);
    }
  };
}

export function seventhGate(site,items){
  if(!north(site.roads[77]))return;
  const {ground,box,cyl,solid}=site;
  meadowsSign(site,xy(51.43,9.27),-.59,'青怡七街');
  for(const [j,d] of [55.35,60.67,65.81,70.74,76.06,81.42].entries()){
    const [x,z]=xy(d,10.39);
    items.push({k:1,x,z,s:[.75,.69,.82,.73,.68,.79][j],azimuth:1.3*j,stretch:1.04,c:[.92,.91,.73]});
  }
  const iron='#433c34';
  const stem=lampSide(site,'metal',7,.038,.038,.215,iron);
  const tall=lampSide(site,'metal',7,.038,.038,.33,iron);
  const glass=lampSide(site,'white',5,.059,.098,.161,'#f7e8c1');
  // Light stone piers capped with three dark lanterns at the garden edge.
  for(const [d,v] of [[51.88,11.55],[45.26,12.25]]){
    const [x,z]=xy(d,v),y=ground(x,z);
    const trim='#c6bda7';
    box('plain',x,y-.12,z,.64,2.05,.64,'#e4dfcf');
    box('plain',x,y+1.93,z,.705,.093,.705,trim);
    box('plain',x,y+2.023,z,.79,.117,.79,'#f2eada');
    solid?.(x,z,.64,.64);
    // Short returns along the fronts of the gardens behind the parking.
    const sign=d>48?1:-1,end=d+sign*5.45;
    const [X,Z]=xy(end,v),base=Math.min(y,ground(X,Z));
    box('plain',(x+X)/2,base-.17,(z+Z)/2,.204,.514,5.45,'#cfc9b8');
    solid?.((x+X)/2,(z+Z)/2,.204,5.45);
    for(const h of [.42,1.38])box('metal',(x+X)/2,base+h,(z+Z)/2,.081,.05,5.45,iron);
    for(let j=0;j<27;j++){
      const [a,b]=xy(d+sign*(.375+j*.19),v);
      box('metal',a,base+.322,b,.036,1.181,.042,iron);
    }
    box('plain',X,base-.123,Z,.41,1.756,.41,'#e1ddcc');
    box('plain',X,base+1.633,Z,.502,.098,.502,trim);
    for(const s of [-1,0,1]){
      const b=y+2.14,h=s?.215:.33,t=x+s*.243;
      (s?stem:tall)(t,b,z);
      cyl('metal',t,b+h,z,.093,.068,iron,5,.061);
      glass(t,b+h+.068,z);
      cyl('metal',t,b+h+.229,z,.129,.092,iron,5,.03);
      cyl('metal',t,b+h+.321,z,.025,.057,iron,6,.007);
    }
  }
}

export function qiNorthLift(x,z){
  if(x< -327||x> -303||z> -286||z< -494)return 0;
  const a=x-x0,b=z-z0;
  return seventhFlare(x,z)||axialLift(a*tx+b*tz,b*tx-a*tz,plan);
}

// Both arms have fitted shoulders on a complete survey.
export function qiNorthTables(roads,crossings){
  const out=[];
  const table=(r,d,half,count,shoulder)=>{
    const [[a,b],[c,e]]=r.p,L=Math.hypot(c-a,e-b),tx=(c-a)/L,tz=(e-b)/L;
    const point=(u,v)=>[a+tx*(d+u)-tz*v,b+tz*(d+u)+tx*v],[x,z]=point(0,0);
    if(crossings.every(([u,v,R])=>Math.hypot(x-u,z-v)>half+R+2))
      out.push({x,z,d,r,tx,tz,half,count,point,table:true,shoulder});
  };
  if(north(roads[77]))for(const d of [13.5,109.5,211.5])table(roads[77],d,3.2,10,3.82);
  if(eastArm(roads[78])){
    const r=roads[78],d=16.5,offset=-1.9,half=4.64;
    // Centre the symmetric teeth on a representable mesh coordinate.
    const [X,z0]=at(r,d),x=Math.fround(X),z=z0+offset,point=(u,v)=>[x+u,z+v];
    if(crossings.every(([u,v,R])=>Math.hypot(x-u,z-v)>half+R+2))
      out.push({x,z,d,r,tx:1,tz:0,half,count:16,point,table:true,offset,shoulder:7.25});
  }else if(sixth(roads[78]))table(roads[78],16.5,2.14,8);
  return out;
}
