// 绿怡十街 · see docs/luyi-ten.md for the May 2017 camera stations.
import {westDigits,westLine} from './luyi-ten-west.js';
import {tenth,tenthAxis as road} from './luyi-streets.js';

const cream='#e9e8dd',edge='#c4bfb1',iron='#3c3e39';
function entrance({box,fits},g){
  const {x,z,north,y,base}=g,s=north?1:-1;
  // The stair in the wider east block sits back behind two wings.
  const recess=x>35?1.89:0;
  const wall=(north?-222.852:-208.001)-x*.004-s*recess;
  const at=(material,u,h,d,w,H,D,tint)=>box(material,x+u,base+h,wall+s*d,w,H,D,tint);
  at('plain',0,-.318,.141,1.928,12.792,.544,cream);
  at('lobbyGlass',0,.019,.433,1.101,12.04,.064,'#304642');
  for(const side of [-1,1]){
    at('plain',side*.781,-.272,.456,.463,12.766,.135,cream);
    at('metal',side*.533,.028,.469,.04,11.926,.035,iron);
    // On the narrow western fronts the condensers belong over the
    // recessed service windows. The eastern wings flank this stair.
    if(x< -40)continue;
    for(let j=1;j<4;j++){
      const u=side*1.62,h=3.1*j+1.85;
      at('plain',u,h-.11,.263,1.012,.111,.674,edge);
      fits.push([3,x+u,base+h+.326,wall+s*.209,north?0:Math.PI,1,1,[.802,.811,.785]]);
    }
  }
  for(let j=1;j<8;j++)at('metal',0,j*1.497,.478,1.093,.073,.043,iron);
  at('plain',0,12.347,.161,2.17,.208,.933,cream);

  // Both rectangular mouldings return down the fanlight surround.
  const trim=(u,v,w,h,d,tint)=>box('plain',x+u,y+v,z+s*(.031+d/2),w,h,d,tint);
  trim(0,3.146,.238,.295,.142,'#f1eee6');
  trim(0,3.247,2.461,.071,.073,edge);
  for(const side of [-1,1]){
    trim(side*1.182,2.501,.071,.774,.079,edge);
    trim(side*1.074,2.429,.553,.069,.081,'#f8f6e9');
    trim(side*1.074,2.269,.492,.041,.053,edge);
  }
}

function drying({box},g){
  // Two lines of garments under the canopy east of the eighth north arch.
  const {x,z,y}=g;
  const cloth=['#253649','#635b66','#b19e83','#aa302d','#ebe4dd','#262f49'];
  for(let j=0;j<2;j++){
    const X=x+7.1+3.5*j,Z=z-.326-.311*j;
    box('metal',X,y+2.533,Z,3.09,.031,.037,iron);
    for(let i=0;i<6;i++){
      const u=X+(i-2.5)*.472,H=.586+((i*7+j)%4)*.077;
      box('metal',u,y+2.413,Z,.022,.125,.022,iron);
      box('plain',u,y+2.422-H,Z,.384,H,.051,cloth[(i+j)%6],.06*(i%3-1));
    }
  }
}
function eastCorner({box,cyl,ground},g){
  // The south corner garden has a long horizontal sunshade, red hanging
  // lanterns, tall dark mesh and a narrow clipped hedge along the glass.
  const {x,z}=g;
  const a=x+1.497,b=91.49,m=(a+b)*.5,y=ground(m,z);
  const w=b-a;
  box('courtScreen',m,y+2.895,z+.721,w,.051,1.91,'#909f97');
  for(let j=0;j<=9;j++){
    const X=a+w*j/9;
    box('metal',X,y+2.842,z+.719,.053,.087,2.061,'#d7d6cc');
    if(j%3===0)box('metal',X,y+.659,z+.1,.077,2.237,.091,iron);
    if(j===9)continue;
    const u=X+w/18;
    box('hedge',u,ground(u,z)-.039,z-.296,w/9+.032,.391,.379,[.478,.66,.279]);
  }
  for(const X of [a+.983,b-2.527]){
    cyl('metal',X,y+2.503,z+.24,.012,.391,iron,6);
    for(const [h,r,H,c] of [[2.431,.096,.08,'#cda44a'],[2.135,.168,.31,'#98261a'],
      [2.067,.084,.071,'#cda44a'],[1.927,.025,.143,'#a12a24']])
      cyl('plain',X,y+h,z+.24,r,H,c,9);
  }
}
// Pale tiled court behind frameless panels on the approach to the
// middle pair. The adjacent entrance has a low timber drying frame.
function tileBed({box,ground},g){
  const x=g.x-6.1,z=g.z-1.183;
  const colors=['#d7d5c7','#ad937c','#c0a48b','#959891'];
  for(let i=0;i<12;i++)for(let j=0;j<4;j++){
    const X=x+.469*(i-5.5),Z=z+.429*(j-1.5);
    box('plain',X,ground(X,Z)-.076,Z,.463,.15,.423,colors[(i*3+j+j*i)%4]);
  }
}
export function tenthDetails(site,gates){
  for(const g of gates){
    entrance(site,g);
    westDigits(site,g);
    westLine(site,g);
    if(g.x===20.8)drying(site,g);
    if(g.x===80.1)eastCorner(site,g);
    if(g.x===-23.6)tileBed(site,g);
  }
}

// Carry the existing northern verge away from the old centreline.
// The two gateway rows have different party lines and clearances.
export function tenthTrees(items){
  for(const t of items){
    const {x,z,k}=t;
    if(x< -122||x>92||z< -222||z> -208||k!==0&&k!==2)continue;
    if(x>88){
      t.x=x===91.4?87.38:85.7;t.z=road(t.x)-3.034;continue;
    }
    if(z> -212){
      if(x< -108){
        t.x=x< -116?-120.63:-109.22;
        t.z=x< -116?-208.33:-209.6-(x+116)*.19;
      }else if(k===0){
        t.x=x===79.2?76.43:x;
        t.z=road(t.x)+7.11;
      }else t.z=road(t.x)+6.96;
      continue;
    }
    if(x< -118&&z< -218)continue;
    const gate=tenth.north.find(x0=>Math.abs(x-x0)<1.56);
    if(gate!==undefined)t.x=gate+(x<gate?-1:1)*(k===0?2.4:1.61);
    if(x===-119.3)t.x=-117.42;
    t.z=road(t.x)-(k===0?3.04:2.87);
  }
}

// The photographed trunks stand against the garden walls on the south.
// Both detail levels use these positions instead of the generic apron line.
export function tenthShade(){
  return [-99.6,-85.3,-70.42,-55.9,-41.16,-26.38,-12.53,2.97,18.41,24.82].map(x=>({
    x,z:road(x)+6.064,k:0,s:.912,crown:1,azimuth:x*.45,stretch:1.114,c:[.707,.828,.657]
  }));
}

const white=[.88,.87,.83],silver=[.51,.53,.52],ink=[.025,.029,.031];
export function tenthLane(){
  const cars=[
    [-111.6,2,white],[-95.54,0,[.41,.021,.018]],[-81.32,2,white],
    [-67.26,0,silver],[-53,0,white],[-35.83,2,ink],[-29.43,0,silver],
    [-16.2,0,ink],[-9.12,2,white],[5.92,0,silver],[15.51,0,white],
    [29.1,0,ink],[39.51,0,silver],[45.24,0,white],[61.83,1,silver],[72.48,0,ink]
  ];
  const items=cars.map(([x,parkModel,c],i)=>({
    x,z:road(x)+(x< -42?3.614:3.691),s:(i%4===0?Math.PI:0)-1.018+.021*(i%3-1),k:4,parkModel,c
  }));
  for(const [x,s,c] of [[-78.88,.89,ink],[-86.11,1.12,ink],[-13.28,1.11,[.083,.092,.112]],
    [48.79,1.4,ink],[75.92,1.07,[.47,.039,.061]]])
    items.push({x,z:road(x)+4.65,k:5,s,c});
  for(const [x,s] of [[39.1,.94],[47.23,1.19],[53.57,1.03],[62.25,1.13],
    [66.55,.98],[72.15,1.1],[75.93,1.17]]){
    items.push({x,z:road(x)-3.08,k:0,s,crown:1,azimuth:x,stretch:1.13,c:[.84,.97,.78]});
  }
  return items;
}
