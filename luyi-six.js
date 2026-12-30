// 绿怡五街 has the opposite parking side from 六街. See docs/luyi-six.md.
import {courtServices} from './cuiyi-south-details.js';
import {endGarden,southWing} from './luyi-seven.js';
import {canopy} from './luyi-courts.js';
import {westDetail} from './luyi-west-detail.js';

const white=[.84,.85,.829],silver=[.448,.478,.525],ink=[.018,.019,.024],
  red=[.32,.016,.021],grey=[.111,.129,.147],blue=[.023,.046,.125],yellow=[.967,.688,.015];
const north=[
  [-110.3,0,silver],[-102.57,2,grey],[-88.4,2,yellow,1],[-81.2,0,ink,1],[-74,0,silver,1],
  [-59.6,0,grey,1],[-52.4,0,white,1],[-43.25,2,blue],[-34.1,0,ink,1],[-26.9,0,silver,1],
  [-19.7,0,white,1],[-12.5,0,grey,1],[-3.5,0,white],[10.9,1,grey],[23.5,0,ink,1],
  [31.8,0,white],[37.6,1,ink],[46.45,2,silver],[52.25,0,grey],[60.75,0,ink],
  [66.55,1,red],[77.1,0,silver],[84.38,2,yellow]
];
const south=[
  [-110.25,2,silver],[-104.45,0,white],[-95.65,0,ink,1],[-88.4,0,grey,1],[-79.4,1,silver],
  [-66.8,0,blue,1],[-57.8,0,white],[-44.35,2,grey],[-38.55,0,white],[-30.5,0,silver,1],
  [-23.3,0,ink,1],[-16.1,0,white,1],[-3.5,2,ink],[10.9,0,grey],[19.9,0,blue,1],
  [31.85,2,white],[37.65,0,ink],[48.3,1,grey],[54.1,0,silver],[65.45,0,white],[84.38,0,silver]
];

function parking(s,fifth){
  const items=(fifth?north:south).map(([x,parkModel,c,narrow],j)=>{
    // In the tight 7.2 m intervals an oblique pose leaves both walks open.
    const yaw=(narrow?.609:fifth&&x>82?1.048:1.135)+.012*(j%3-1);
    const d=x< -109?3.966:narrow?3.807:x>83?3.64:x< -12?3.65:3.455;
    return {x,z:s.axis(x)+(fifth?-d:d),s:fifth?yaw:-yaw,k:4,parkModel,c};
  });
  if(!fifth){
    // Continue the northern canopy through the open garden between
    // the groups of houses, with gaps at the gates and green bin.
    for(const [j,x] of [-17,-5.54,5.1,16.3,28.6,36.51,44.38,58.13,66.4,80.32].entries())
      items.push({x,z:s.axis(x)-3.145,k:0,s:.969+.067*(j%3),crown:1,
        stretch:1.167+.057*(j%4),azimuth:2.3*j,c:[.657,.736,.521]});
    for(const [x,c] of [[74.08,ink],[75.28,red],[76.51,red]])
      items.push({x,z:s.axis(x)+4.54,k:5,s:-.27,c});
  }
  return items;
}

export function sixDetails(W,s,arches){
  const fifth=s.i===587;
  for(const g of arches){
    if(g.right<92)continue;
    const wall=fifth?(g.north?-58:-43.4):g.north?-91.3:-76.3;
    const cap=endGarden(W,g,wall,false,!fifth&&g.north?1.32:undefined);
    if(g.north||fifth)westDetail(W,cap,fifth);
    if(!g.north){
      southWing(W,g,wall,!fifth);
      laundry(W,g,wall,fifth);
    }else if(!fifth){
      canopy(W,g,g.left+.27,g.x-1.26,false);
      canopy(W,g,g.x+1.26,g.right-.23,false);
      // A second line above the shallow awning, visible behind the arrow.
      rail(W.box,91.31,g.base+1.997,wall,1.67,['#363037','#363238','#dcdbcc','#88222a','#909293']);
    }
  }
  if(fifth)flowerBorder(W);
  courtServices(W,s,fifth?[[92.92,-.32]]:[[91.43,1.046]], [62.92],fifth?1:-1);
  return parking(s,fifth);
}

// Looking into the last ground-floor garden on Sixth, the gold tops
// hang between two wall units. Fifth has a short rail one floor higher.
function laundry({box,fits},g,z,fifth){
  const x=91.739,base=g.base,h=base+(fifth?3.1:0);
  const charcoal='#303734';
  box('plain',x,base+.188,z-.031,3.89,2.49,.155,'#ebe7da');
  box('lobbyGlass',x,base+.397,z-.141,3.315,2.089,.09,'#193735');
  for(const d of [-1.64,-.31,.31,1.64])
    box('metal',x+d,base+.385,z-.212,.054,2.111,.085,charcoal);
  for(const sign of [-1,1]){
    const a=x+sign*1.746;
    if(!fifth||sign===-1){
      box('plain',a,base+1.91,z-.3,.937,.108,.626,'#bcb8aa');
      fits.push([3,a,base+2.294,z-.17,Math.PI,1,1,[.79,.77,.726]]);
    }
  }
  if(!fifth){
    // The green screen turns behind the taller clipped corner shrub.
    box('plain',g.right+.54,g.base-.14,z-.313,1.11,1.42,.057,g.screen);
    box('hedge',g.right+.094,g.base+.178,g.z-.481,.824,.592,.695,[.49,.647,.314],.67);
  }
  const colors=fifth?['#eff0e9','#d6d0c0','#545d6d','#3a3741']:
    ['#352e45','#8990a0','#dddcd8','#f2c127','#ebbb30','#ffc835','#293345'];
  rail(box,x,h,z,-.928,colors,!fifth);
}

function rail(box,x,h,wall,offset,colors,low=false){
  const z=wall+offset;
  for(const d of [-1,1])
    box('metal',x+d*1.746,h+2.37,z-.5*offset,.027,.04,Math.abs(offset),'#303734');
  // South-facing view on Sixth. Three small gold tops hang together
  // toward the east. The loaded line dips below the two brackets.
  for(const side of [-1,1])
    box('metal',x+.893*side,h+(low?2.32:2.395),z,1.79,.017,.019,'#aeafaa',0,0,low?.084*side:0);
  for(const [j,color] of colors.entries()){
    const d=(j-(colors.length-1)*.5)*(low?.44:.513);
    const u=x+d,y=h+(low?.084*Math.abs(d)-.15:0);
    const small=low&&j>=3&&j<=5;
    for(const side of [-1,1]){
      box('metal',u+.089*side,y+2.328,z,.216,.013,.016,'#a3a295',0,0,-.59*side);
      box('white',u+(small?.142:.192)*side,y+2.074,z+.001,.114,small?.182:.239,.077,color,0,.064*side,.19*side);
    }
    const n=small?2:3,H=small?.47:.678-.061*(j%3);
    for(let k=0;k<n;k++)
      box('white',u+.114*(k-(n-1)*.5),y+2.286-H,z,.129,H,.041,
        color,k%2?.147:-.147,.027*(j-2));
  }
}

// Pink foliage follows the rounded verge south of the western entrance.
function flowerBorder({ground,box}){
  for(let j=0;j<29;j++){
    const a=Math.min(j,12)*.123,x=-119.58+5.14*(1-Math.cos(a))+Math.max(0,j-12)*.473,
      z=-37.56-5.48*Math.sin(a)-.024*Math.max(0,j-12),y=ground(x,z);
    box('hedge',x,y-.072,z,.815,.542,.818,[.367,.371,.161],a);
    for(let k=0;k<5;k++){
      const q=2.4*k+1.3*j,X=x+.358*Math.sin(q),Z=z+.336*Math.cos(q);
      box('hedge',X,y+.292+.08*Math.sin(q),Z,.255,.547,.253,
        k%2?[.79,.174,.267]:[.632,.093,.144],q,.694);
    }
  }
}
