// The west-facing shop between 湖景二十六街 and 二十五街, May 2017.
// Reuse the existing shop-window atlas, cropping out its lettering.
import {east,west,north,south,shopRoof,shopLevel,treads} from './hujing-shop-plan.js';
import {martFinish} from './qianse-shopfront.js';

const midX=(west+east)/2,midZ=(north+south)/2,width=east-west,length=south-north;
const plaster='#eeeae1',rim='#ccc6ba',ink='#292e30',green='#225f56';

function shell(W,y){
  const {box,ground,tops,walls}=W,roof=shopRoof(ground);
  tops.push(roof);
  roof.p.forEach((p,i)=>walls.push([...p,...roof.p[(i+1)%4]]));
  const slab=(x,h,z,w,d,l,c=plaster)=>box('plain',x,y+h,z,w,d,l,c);
  slab(midX+.31,-.62,midZ,width-.62,4.65,length);
  slab(west+.31,-.62,midZ,.62,.62,length,'#9c988d');
  for(const [a,b,drop] of treads){
    slab((a+b)/2,-.62,midZ,b-a,.572-drop,length,'#928879');
    slab((a+b)/2,-drop-.048,midZ,b-a,.048,length,drop?'#d3c6b0':'#e0d5bf');
  }
  // Side faces meet the planted verge. Enter from the shallow west steps.
  for(const z of [north,south])walls.push([west,z,treads[0][0],z]);
  // Main roof, parapet and pale service fittings visible on the dark membrane.
  slab(midX,3.45,midZ,width+.14,.61,length+.14);
  slab(midX,4.06,midZ,width+.12,.335,length+.12,'#696762');
  for(const z of [north+.05,south-.05])slab(midX,4.06,z,width+.21,.46,.24,rim);
  for(const x of [west+.05,east-.05])slab(x,4.06,midZ,.24,.46,length-.35,rim);
  for(const [x,z] of [[-62,122],[-56.8,126.3],[-61.6,134.9]]){
    slab(x,4.395,z,.62,.27,1.57,'#c0bfb4');
    slab(x,4.665,z,.4,.022,.85,'#898881');
  }
  // Four groups of high panes. The corner is set back behind the white piers.
  for(const z of [north+.115,south-.115])slab(west+.31,0,z,.62,3.45,.23);
  for(const h of [.42,1.03,1.64,2.23,3.32])
    slab(midX,h,north-.009,width-.03,.024,.026,'#bfbeb7');
  for(let i=0;i<4;i++){
    const x=west+width*(i+.5)/4;
    slab(x,2.43,north-.019,3.87,.69,.04,'#535252');
    slab(x,2.46,north-.047,3.82,.606,.024,'#323536');
    for(const u of [-.96,0,.96])slab(x+u,2.454,north-.067,.042,.626,.036,'#858480');
    const X=x-width/8+.109;
    slab(X,-.4,north-.056,.217,3.86,.121);
    slab(X,2.81,north-.162,.112,.174,.13,ink);
  }
}

function storefront(W,y){
  const print=martFinish(W,west,y,0),light=W.mats.martPearl?'martPearl':'plain';
  const part=(u,h,z,d,H,w,c=plaster,m='plain')=>W.box(m,west-u,y+h,z,d,H,w,c);
  const face=(u,h,z,H,w,c)=>{
    const v=west-u,b=W.buf('plain',west,z),a=z-w/2,t=z+w/2;
    b.quad([v,y+h,a],[v,y+h,t],[v,y+h+H,t],[v,y+h+H,a],[-1,0,0],
      [[0,0],[1,0],[1,1],[0,1]],W.lin(c));
  };
  // Left service bay and its inset teal surround and terminal.
  part(-.31,0,121.16,.62,3.45,3.07);
  part(.018,.16,121.28,.09,2.87,1.32,'#116869');
  face(.065,.47,121.28,1.98,1.12,'#bdc6bf');
  face(.069,.51,121.28,1.89,.96,'#214045');
  part(.142,.56,121.28,.15,.68,.88,'#657576');
  face(.219,.86,121.28,.09,.5,ink);
  face(.076,1.44,121.28,.48,.58,'#8eb5c1');
  part(.16,1.22,121.28,.22,.065,.79,'#bdbeb6');
  face(.067,2.57,121.28,.23,.89,'#70b7a3');
  // Silver posts, narrow awnings, fluorescent strips and stocked display windows.
  const gaps=[122.7,125.72,129.67,133.07,136.69];
  for(const z of gaps)part(-.27,0,z,.7,3.47,.34,'#cac9bd');
  for(const [a,b] of [[119.48,125.72],[129.67,136.8]]){
    part(.81,3.18,(a+b)/2,1.72,.085,b-a,green);
    part(1.643,3.08,(a+b)/2,.084,.15,b-a,'#194d48');
  }
  for(let j=0;j<4;j++){
    const a=gaps[j]+.165,b=gaps[j+1]-.165,z=(a+b)/2,d=b-a,door=j===1;
    part(-.398,0,z,.444,3.45,d,ink);
    part(-.137,2.93,z,.084,.048,d-.19,'#fff4cd',light);
    if(!door)part(.73,3.139,z,.106,.044,d-.54,'#ffefc2',light);
    if(door){
      face(-.15,.066,z,2.207,d,'#344449');
      face(-.143,.205,z,1.91,d-.43,'#29363c');
    }else for(let k=0;k<2;k++){
      const u=a+k*d/2,atlas=5+(j+k)%3*338;
      for(const [h,H,t] of [[.145,.954,301],[1.26,1.018,27]])
        print(u,h,-.146,d/2,0,H,[atlas,t,327,201],'#f6e5cb',true);
    }
    part(-.05,0,z,.117,2.655,.047,'#646d6a');
    part(-.05,2.28,z,.118,.081,d,'#7b8077');
    part(-.05,1.1,z,.12,.152,d,door?'#146898':'#69726d');
    if(door)for(const k of [-1,1])part(.019,.749,z+.158*k,.066,.73,.05,rim);
  }
  // The colour blocks can be distinguished in the panoramas. The lettering cannot.
  part(.12,3.02,127.69,.277,1.36,3.94,'#115584');
  for(const [j,c] of ['#8fae52','#c84a68','#eeab35'].entries())
    face(.27,j===1?3.69:3.57,127.1+j*.59,.45,.48,c);
  face(.27,3.24,127.69,.075,1.92,'#cfdbce');
  for(const [z,c] of [[125.72,'#65834a'],[129.67,'#be3e58']]){
    part(.113,.2,z,.083,1.98,.59,c);
    for(let j=0;j<4;j++)face(.157,.49+j*.334,z,.25,.51,'#ece0ca');
  }
  for(const [i,c] of ['#dbad44','#bc4430','#dc8e3f'].entries()){
    part(.156,.022,124.15+i*.45,.348,.512,.44,c);
    face(.334,.17,124.15+i*.45,.132,.301,'#f1ddac');
  }
}

function poster({box,solid,ground,buf,lin}){
  const x=-73.1,z=121.3,y=ground(x,z),a=-2.21;
  const frame=(u,h,w,H,d,c)=>box('plain',x+Math.sin(a)*u,y+h,z+Math.cos(a)*u,w,H,d,c,a);
  frame(0,-.025,.104,.82,.104,ink);
  frame(0,.71,1.12,1.606,.148,ink);
  // Preserve the poster’s warm print and diagonal highlight without
  // guessing the advertised product or typesetting illegible words.
  const b=buf('plain',x,z),sn=Math.sin(a),cs=Math.cos(a);
  function band(left,right,h,H,col,layer=0,slope=0){
    const v=.08+.005*layer;
    const at=(u,d)=>[x+sn*v+cs*u,y+d+slope*u,z+cs*v-sn*u];
    b.quad(at(left,h),at(right,h),at(right,h+H),at(left,h+H),
      [sn,0,cs],[[0,0],[1,0],[1,1],[0,1]],lin(col));
  }
  band(-.51,.51,.77,1.49,'#8c1f26');
  band(-.505,.505,1.39,.86,'#eeb662',1);
  band(-.498,.496,1.413,.18,'#d76b30',2,-.22);
  band(-.19,.196,1.512,.453,'#a73222',3,.11);
  band(-.099,.084,1.94,.118,'#f9de89',4,.11);
  band(-.388,.388,1.04,.121,'#eab94a',1);
  for(const h of [.938,1.237])band(-.435,.435,h,.018,'#fccd78',1);
  solid(x,z,1.11,.156,a);
}

export function hujingShop(W){
  const y=shopLevel(W.ground);
  shell(W,y);
  storefront(W,y);
  poster(W);
}
