// South of 绿怡南路. The later overheads show two rows at right angles
// to the old parallel spaces. Keep the masonry box around the mast.
// See docs/fuyi-court.md, docs/fuyi-wayfinding.md and docs/fuyi-board.md.
import {paintRect} from './road-markings.js';
import {villaRoad} from './fuyi-verge.js';
import {streetCastings} from './street-castings.js';
import {at} from './road-surface.js';

const median=z=>-484.89+(z-100)*.0028;
export const courtTower=[median(153),153],exitTower=[median(380),380],villaTower=[median(586),586];
const medianEnd=748.27;
// At the two villa drives the southbound road runs straight along
// x = -491.8 before easing east. Keep 2 cm on its actual asphalt,
// covering the thin strip of lowered sidewalk at the joint.
const westJoint=z=>z<498.4?3.35:Math.max(3.35,median(z)+491.8-4.68-Math.max(0,z-523.2)*.9/316.5);
// One character per bay. Dots mark gaps in occupancy, not a route.
// The clear space at the north end meets the school zebra.
const blocks=[
  [113.15,'wbwws.wwsdw.w','ww.d..s..w.ww'],
  [159.18,'swbw.swww.sdwww.w','.s.wd..sw.w...b.s'],
  [204.19,'ww..w.s','wds..ww'],
  [239.15,'w.s.wwb.w.d.www.s.bww..wwwsd..w.swdw..','..w..sw.d.w.s.ww.b.dww.s.ws..swdw.w..d'],
  [366.95,'s.w','w.s'],
  [386.2,'w...ds','s.w.d.'],
  [405.82,'s.ww...ds.w..wswws..w.wws.b..d.sw','.wd....s.ws...swd.w.s.db.ws.swds.'],
  [502.15,'d.w.ww','.w.s..'],
  [535.05,'.wd','..w'],
  // Continue the final bar of that row. The break in front of
  // the garden gate accommodates the plinth and the clipped beds.
  [542.88,'w.ds...d..s...','w..s...bdw.s..'],
  [592.35,'wd.....swb','w...s..w..'],
  [618.45,'..w','...'],
  [634.25,'dwsws.','..w..s'],
  [649.91,'..d.....w','.w..d..w.'],
  // A broad open turn between two clipped islands. The yellow car
  // faces out beside the wine-red SUV, near the two iron covers.
  [673.4,'..yrw.d.s.ws.dw....','..dw.wd.s...w..d.w.'],
  [734.07,'d..s.','w...d']
];
const tones={y:[.935,.736,.039],r:[.467,.022,.014],w:[.72,.71,.662],s:[.324,.346,.34],b:[.064,.119,.224],d:[.034,.036,.041]};
const pitch=2.61;
const stopBays=[[649,1503,1545],[224,168,195],[649,1548,1578],[649,1590,1602],[224,111,159]];
const shoulders=[[649,996,1212],[224,498,729],[649,1233,1365],[224,294,480],[649,1398,1419],...stopBays];

// Full kerbs divide the total road length into nearly 1.5 m spans.
// Snap the four corners to the exact 3 m paving stations. Otherwise
// the pavement falls short at one end and covers the bay at the other.
export function stopKerbs(r,n){
  if(r.n!=='福怡路')return;
  let ds;
  for(const [id,a,b] of stopBays)if(id===r.i&&b<r.len){
    ds??=Array.from({length:n+1},(_,j)=>r.len*j/n);
    for(const d of [a,a+3,b-3,b])ds[Math.round(n*d/r.len)]=d;
  }
  // The gate apron south of the silver car ends on this 3 m station.
  if(ds&&r.i===649&&r.len>1608)ds[Math.round(n*1608/r.len)]=1608;
  return ds;
}
const western=z=>z>620?-491.8+(z-523.2)*.9/316.5:-492.9+Math.max(0,z-115.7)*.7/237.6;
const eastern=z=>z>620?-474.9+(z-839.6)*.9/316.4:-476.9+(z-90.2)*.7/264.5;
const left=[[129.1,'w'],[135.3,'s'],[141.5,'d'],[147.7,'w'],[160.1,'d'],[172.5,'s'],[178.7,'s'],[184.9,'d'],[197.3,'w'],
  [205.8,'s'],[216.7,'w'],[244.4,'s'],[250.6,'b'],[256.8,'w'],[269.2,'d'],[275.4,'w'],
  [281.6,'w'],[294,'s'],[300.2,'s'],[312.6,'b'],[318.8,'w'],[331.2,'s'],[388.2,'s'],[395.8,'d'],
  [411.8,'w'],[430.4,'s'],[448.9,'d'],[455.1,'w'],[461.3,'s'],[467.5,'d'],[484.7,'w'],[636.05,'s'],[642.25,'d'],[648.45,'r'],[663.65,'w'],
  [681.2,'w'],[687.4,'s'],[698.6,'s'],[723.18,'s']];
const right=[[117.2,'s'],[123.4,'w'],[129.6,'d'],[142,'w'],[166.8,'s'],
  [213.2,'w'],[219.4,'d'],[247.7,'w'],[253.9,'d'],[260.1,'w'],[266.3,'s'],[278.7,'w'],
  [284.9,'d'],[291.1,'w'],[297.3,'b'],[303.5,'s'],[322.1,'w'],[328.3,'s'],[334.5,'w'],[369.4,'w'],[388.9,'s'],
  [412.4,'w'],[431.0,'s'],[449.6,'w'],[455.8,'d'],[462,'s'],[474.4,'w'],[486.8,'s'],[540.1,'s'],[664.85,'s'],
  [686.14,'d'],[692.34,'s'],[698.54,'w'],[706.64,'d'],[721.75,'w']];
const lamps=new Map([
  [1029,[-4876,1094]],[1669,[-4875,1571]],[1836,[-4819,1576]],
  [1349,[-4994,1349]],[1989,[-4992,1989]],[1196,[-4819,1095]],[1515,[-4703,1515]],
  [2155,[-4701,2155]],[2795,[-4699,2795]],[2629,[-4990,2629]],[3269,[-4988,3269]],
  [2309,[-4873,2241]],[2476,[-4816,2483]],[2949,[-4871,2953]],[3116,[-4815,3109]],
  [3589,[-4870,3632]],[3909,[-4987,3909]],
  [4075,[-4695,4075]],[4715,[-4694,4715]],[5355,[-4693,5355]],[4549,[-4984,4549]],
  [4396,[-4814,4384]],[5036,[-4812,5035]],[4229,[-4868,4228]],[4869,[-4866,4854]]
]);

export function courtPlan(D){
  if(!D.fuyiSchool||D.fuyiCourt||D.roads[649]?.[5]?.slice(-2).join()!=='-4909,8397'||
    D.roads[224]?.[5]?.slice(0,2).join()!=='-4749,8396'||D.roads[461]?.[5]?.slice(0,4).join()!=='-4929,1157,-5116,1175'||
    D.roads[476]?.[5]?.slice(0,4).join()!=='-4758,4983,-5155,4984'||
    D.roads[477]?.[5]?.slice(-4).join()!=='-5155,5233,-4758,5232'||
    D.roads[461][5].slice(-6).join()!=='-5058,3547,-4922,3533,-4762,3547')return D;
  const paint=new Map(D.qiBays.paint),cars=[],line=[];
  function car(x,z,angle,colour,i){
    const t=[Math.round(x*10),Math.round(z*10),4,angle];
    cars.push(t);
    paint.set(t,{parkModel:colour==='y'?6:[0,2,1,4,5,0,6,1][i%8],c:tones[colour]});
    return t;
  }
  // Add the southern rows after the original roster to keep model
  // and colour assignments north of the 403 m table unchanged.
  const blocksEnd=[405,542,618,649,673,Infinity],slotsEnd=[405,620,620,650,675,Infinity];
  let villa,third,stopCar,gap;
  for(const section of blocksEnd.keys()){
    if(section===5)gap=cars.length;
    if(section===3)third=cars.length;
    if(section===2)villa=cars.length;
    for(const [start,...sides] of blocks)for(const s of [-1,1]){
      if(blocksEnd.findIndex(end=>start<=end)!==section)continue;
      const row=sides[+(s>0)];
      for(let j=0;j<row.length;j++){
        if(row[j]==='.')continue;
        const z=start+(j+.5)*pitch;
        const end=section===5&&(row[j]==='y'||row[j]==='r'||start===734.07&&!j);
        const t=car(median(z)+s*2.76,z,(end||j%4===1?157:-157)*s,row[j],cars.length);
        if(section===5&&row[j]==='r')paint.set(t,{parkModel:1,c:[.211,.023,.033]});
      }
    }
    for(const [s,slots] of [[-1,left],[1,right]])for(const [z,c] of slots){
      if(slotsEnd.findIndex(end=>z<=end)!==section)continue;
      const x=(s<0?western:eastern)(z)+s*5.04;
      const t=car(x,z,s<0?0:314,c,cars.length);
      if(s>0&&z===664.85)stopCar=t;
      if(s<0&&z===698.6)paint.get(t).silverCover=true;
      if(z>620)paint.get(t).parkModel=c==='d'?1:0;
      line.push(t);
    }
  }
  let n=0,used=0,reused=0,seen=0;
  const items=D.items.map(t=>{
    const [x,z,k,a]=t;
    // Clearing the spurious gate zebra would expose an old car on its
    // approach. Use the template here without consuming a paint draw.
    if(k===4&&x===-5080&&z===1199)return cars[n++];
    if(k===1&&x===-5028&&z===6365)return [-5051,z,k,a];
    // Fit the two stop approaches. Keep each vegetation draw, clear
    // the noticeboard and leave room for the low clipped columns.
    if(z>6750&&z<=7482){
      if(k===4&&x>=-4876&&x<=-4715){
        const q=cars[gap+seen++];
        if(!q)return t;
        paint.get(q).samplePaint=true;
        return q;
      }
      if(k===3){
        if(x===-4861&&z===6789)return [-4983,6801,k,0];
        if(x===-4804&&z===6956)return [-4683,6949,k,314];
        if(x===-4699&&z===7275)return [-4700,7318,k,314];
        if(x===-4859&&z===7429)return [-4964,7462,k,0];
      }
      if(k<3&&x>=-4840&&x<=-4820)return [k===0?-4636:x< -4830?-4658:-4650,z,k,a];
      if(k<3&&x>=-4681&&x<=-4668&&z<7290)return [k===2?-4646:-4654,z,k,a];
      if(k<3&&x>=-5000&&x<=-4980&&z<7350)return [k===2?-5015:-5009,z,k,a];
    }
    if(z>=6500&&z<=6750){
      if(k===4&&x===-4717&&z===6628){
        paint.get(stopCar).samplePaint=true;
        return stopCar;
      }
      if(k===3&&x===-4701&&z===6635)return [-4687,6596,k,a];
      if(k<3&&x>=-4682&&x<=-4670&&z<6700)return [k===2?-4643:-4657,z,k,a];
      if(k<3&&x>=-4840&&x<=-4820)return [k===2?-5017:-5051,z,k,a];
      if(k<3&&x===-5008&&z===6527)return [x,6515,k,a];
      if(k<3&&x>=-5000&&x<=-4980&&z>6540)return [k===2?-5014:-5009,z,k,a];
    }
    if(z>6204&&z<=6540){
      if(k===4&&x>=-4878&&x<=-4717){
        const q=cars[third+reused++];paint.get(q).samplePaint=true;
        return q;
      }
      if(k===3&&x===-4806&&z===6316)return [-4701,z,k,314];
      if(k===3&&x===-4966&&z===6469)return [-4984,6573,k,0];
      if(k<3&&x> -5001&&x< -4980&&z>6300)
        return k===2?[-5016,z,k,a]:[-5008,z===6456?6440:z,k,a];
    }
    if(z>5440&&z<=6540&&x>=-4880&&x<=-4718){
      if(k===4){
        const q=cars[villa+used++];paint.get(q).samplePaint=true;
        return q;
      }
      if(k===3&&z===5676)return [-4702,z,k,314];
      if(k===3&&z===6149)return [-4968,z,k,0];
      // Move the superseded median trees into the double bank on
      // the 康怡居 side. Retain the original foliage draws.
      if(k<3&&x< -4800)return [k===2?(x< -4836?-4652:-4643):-4658,z,k,a];
    }
    if(z<970||z>5440||x< -5050||x> -4670)return t;
    if(k===4&&(z<=4052?x>=-4891&&x<=-4885||x>=-4731&&x<=-4726:
      x>=-4883&&x<=-4881||x>=-4723&&x<=-4720)){
      const q=cars[n++];paint.get(q).samplePaint=true;
      return q;
    }
    if(k===3&&lamps.has(z))return [...lamps.get(z),k,a];
    // Keep the mature outer trees. Move planted templates from the
    // former wide median to the green banks either side of the road.
    if(k<3){
      // Preserve the mature banks, clearing the kiosk's projecting
      // lid and the signed footway on the west side of the exit.
      if(x===-5024&&z===3479)return [-5041,3469,k,a];
      if(x===-5010&&z===3481)return [-5011,3465,k,a];
      if(x===-4981&&z===3602)return [-5012,3629,k,a];
      if(x===-4829&&z===5061)return [-4629,z,k,a];
      if(x===-4989&&z===5379)return [-5024,z,k,a];
      if(x> -4890&&x< -4800){
        if(k<2)return [-4669,z,k,a];
        // Keep all three hedge strips off the one-way mouth at 461.
        return [x< -4850?-4661:-4646,z,k,a];
      }
      if(x===-4691&&z===5058)return [-4651,z,k,a];
      if(x> -4710)return [x+14,z,k,a];
      if(x>=-4990&&x< -4980&&z>=4053&&(z<4920||z>5250))return [x-18,z,k,a];
      if(x< -4990&&x> -5020&&z>=1210)return [x-(z===2467?19:14),z,k,a];
      if(x===-5042&&z===1104)return [-5075,1082,k,a];
      if(x===-5000&&z===1073)return [x,z,1,a];
    }
    return t;
  });
  if(n!==49||used!==6||reused!==6||seen!==11||!paint.get(stopCar).samplePaint)return D;
  items.push(...cars.slice(n,villa),...cars.slice(villa+used,third),...cars.slice(third+reused,gap).filter(t=>t!==stopCar),...cars.slice(gap+seen));
  return {...D,items,qiBays:{...D.qiBays,paint},fuyiCourt:{cars,line}};
}

// Low planted joints above the pale central line in the overheads.
// Break the narrow bed where a matching pair of spaces is unoccupied.
export function courtBeds({box,ground}){
  for(const [start,a,b] of blocks)for(let i=0;i<a.length;i++){
    if(a[i]==='.'&&b[i]==='.')continue;
    const z=start+(i+.5)*pitch,x=median(z);
    box('hedge',x,ground(x,z)+.075,z,.281,.229,pitch-.024,[.47,.64,.273]);
  }
}

export function courtCut(r,x,z){
  if(r.i===461&&x> -497.1&&z>344)return true;
  if((r.i===476||r.i===477)&&x> -496.6)return true;
  // Below the bus stops the east road has drifted past x -480.
  return z>108&&z<medianEnd&&(z<349||z>359)&&(r.i===649&&x> -489||r.i===224&&x<(z>675?-479:-480));
}
export function courtStep(i,d){
  for(const [id,a,b] of shoulders)if(i===id&&d>a&&d<b)return 1.64*Math.min(1,(d-a)/3,(b-d)/3);
  return 0;
}
export function courtLift(x,z){
  if(z<106||z>medianEnd||x< -501||x> -466)return 0;
  if(Math.abs(z-505.37)<=1.855&&Math.abs(x+466.96)<=.577)return .258;
  const v=x-median(z);
  if(v<3.35&&v> -westJoint(z)&&z>=107)return .148;
  const o=v<0?western(z)-x:x-eastern(z);
  if(o<4.69)return 0;
  const step=v<0?courtStep(649,873.04+z):courtStep(224,839.6-z);
  if(step&&o<=4.7+step)return .148;
  if(step&&o<=6.8+step)return .26;
  return 0;
}

export function courtPaving({ground,buf,lin,mats},r,surface){
  const up=[0,1,0],stone=lin('#b9b7ac'),white=lin('#e8e3d8');
  const p=(x,z,h)=>[x,ground(x,z)+h,z];
  const slab=(b,pts,c)=>b.quad(...pts,up,pts.map(([x,,z])=>[x*.31,z*.31]),c);
  for(const [id,a,b] of shoulders)if(r.i===id){
    const B=buf('lane',...r.p[0]);
    function corner(d,o){
      const [x,z,tx,tz]=at(r,d);
      return p(x-tz*o,z+tx*o,.148);
    }
    for(let d=a;d<b;d+=3)slab(B,[corner(d,4.67),corner(d,4.7+courtStep(id,d)),
      corner(d+3,4.7+courtStep(id,d+3)),corner(d+3,4.67)],stone);
  }
  if(r.i!==649)return;
  // The covers form a triangle in the western carriageway. The
  // smaller grate is at the corner of the 461 turn.
  if(surface)streetCastings(r,surface,buf,[[1221.09,4.26]],mats.laneIron?
    [[1217.85,2.96],[1219.67,-.96],[1223.05,1.33]]:[]);
  if(surface&&villaRoad(r)){
    // Two kerb ticks bracket the second table. The last fits between
    // drains on either side of a joint in the concrete.
    for(const d of [1474.24,1485.24])paintRect(buf('paint',...at(r,d)),surface,d-.053,d+.053,3.1,4.68);
    streetCastings(r,surface,buf,[[1484.69,4.38],[1485.79,4.38]],
      mats.laneIron?[[1458.34,2.45],[1478.35,.12],[1492.11,2.15],[1507.36,.32],
        [1554.09,-3.63],[1553.13,1.14],[1590.62,1.27],[1602.14,.08]]:[]);
  }
  const point=(v,z,h)=>p(median(z)+v,z,h);
  function bar(v,V,z){
    const B=buf('plain',median(z)+v,z),q=(x,d)=>point(x,z+d,.168);
    for(let j=0;j<3;j++){
      const a=v+(V-v)*j/3,b=v+(V-v)*(j+1)/3;
      slab(B,[q(a,.039),q(b,.039),q(b,-.039),q(a,-.039)],white);
    }
  }
  // Continue the crossing across the flat median, up to the last
  // stripe painted on each carriageway. Leave the 2017 posts north.
  // At z 628.9 only the east half and the median have visible bars.
  for(const z of [230.5,358.6,527.8,628.9])for(let j=-3;j<=3;j++){
    const stripe=buf('plain',median(z),z);
    const a=j*.95-.225,b=j*.95+.225;
    slab(stripe,[point(a,z+1.6,.162),point(b,z+1.6,.162),point(b,z-1.6,.162),point(a,z-1.6,.162)],lin('#c7c3b9'));
  }
  for(let z=107;z<medianEnd;z+=1.98){
    const Z=Math.min(medianEnd,z+1.98),B=buf('lane',median(z),z);
    slab(B,[point(-westJoint(Z),Z,.148),point(0,Z,.148),point(0,z,.148),point(-westJoint(z),z,.148)],stone);
    slab(B,[point(0,Z,.148),point(3.35,Z,.148),point(3.35,z,.148),point(0,z,.148)],stone);
  }
  for(const [start,row] of blocks)for(let j=0;j<=row.length;j++)
    for(const s of [-1,1]){
      if((start===542.88||start===618.45||start===649.91||start===673.4)&&!j)continue;
      const z=start+j*pitch;
      if((s<0?[211.46,337.46,478.46,577.46,607.46,715.46]:[241.1,421.1,535.1,601.1,634.1,742.1]).every(h=>Math.abs(h-z)>1.22))bar(s*.28,s*5.22,z);
    }
  for(const [s,slots] of [[-1,left],[1,right]]){
    const zs=new Set();
    for(const [z] of slots)for(const d of [-3.1,3.1])zs.add(Math.round((z+d)*10)/10);
    for(const z of zs)bar(s*11.9,s*14.05,z);
  }
}
