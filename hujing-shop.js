// The west-facing shop between 湖景二十六街 and 二十五街, May 2017.
// Reuse the existing shop-window atlas, cropping out its lettering.
import {east,west,north,south,shopRoof,shopLevel,treads} from './hujing-shop-plan.js';
import {martFinish} from './qianse-shopfront.js';

const midX=(west+east)/2,midZ=(north+south)/2,width=east-west,length=south-north;
const uv=[[0,0],[1,0],[1,1],[0,1]];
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
  slab(midX,4.06,south-.05,width+.21,.46,.24,rim);
  slab(midX,4.30,north+.05,width+.21,.22,.24,rim);
  for(const x of [west+.05,east-.05])slab(x,4.06,midZ,.24,.46,length-.35,rim);
  for(const [x,z] of [[-62,122],[-56.8,126.3],[-61.6,134.9]]){
    slab(x,4.395,z,.62,.27,1.57,'#c0bfb4');
    // Only the exposed top of each grille is visible from the neighbouring roofs.
    const h=y+4.674;
    W.buf('plain',x,z).quad([x-.2,h,z+.425],[x+.2,h,z+.425],[x+.2,h,z-.425],[x-.2,h,z-.425],
      [0,1,0],uv,W.lin('#898881'));
  }
  // Four groups of high panes. The corner is set back behind the white piers.
  for(const z of [north+.115,south-.115])slab(west+.31,0,z,.62,3.45,.23);
  // Narrow coping joints and high panes in the view from 二十六街.
  // Keep the backers solid. Lay the shallow finishes on the exposed face.
  const trim=W.buf('plain',midX,north);
  function panel(x,h,w,H,d,c){
    const l=x-w/2,r=x+w/2,z=north-d;
    trim.quad([r,y+h,z],[l,y+h,z],[l,y+h+H,z],[r,y+h+H,z],[0,0,-1],uv,W.lin(c));
  }
  slab(midX,4.06,north,width+.14,.24,.14);
  for(let i=1;i<60;i++)panel(midX+(width+.21)*(i/60-.5),4.30,.013,.218,.076,'#968e82');
  for(const h of [.42,1.03,1.64,2.23])
    panel(midX,h,width-.03,.024,.008,'#bfbeb7');
  for(let i=0;i<4;i++){
    const x=west+width*(i+.5)/4;
    slab(x,2.43,north-.019,3.87,.69,.04,'#635e58');
    for(let j=0;j<4;j++)panel(x+(j-1.5)*.96,2.458,.921,.616,.046,
      ['#363333','#443e39','#393633','#373332'][j]);
    const X=x-width/8+.109;
    slab(X,-.4,north-.056,.34,3.86,.121);
    // Small hooded fittings sit between panes, with a dark mounting foot.
    panel(X,2.706,.149,.277,.125,ink);
    slab(X,2.75,north-.19,.185,.165,.176,'#303237');
    slab(X,2.912,north-.19,.213,.042,.208,ink);
  }
}

function storefront(W,y){
  const print=martFinish(W,west,y,0),light=W.mats.martPearl?'martPearl':'plain';
  const part=(u,h,z,d,H,w,c=plaster,m='plain')=>W.box(m,west-u,y+h,z,d,H,w,c);
  const fin=W.buf('white',west,121.28);
  const face=(u,h,z,H,w,c,batch=fin)=>{
    const v=west-u,a=z-w/2,t=z+w/2;
    batch.quad([v,y+h,a],[v,y+h,t],[v,y+h+H,t],[v,y+h+H,a],[-1,0,0],
      uv,W.lin(c));
  };
  // Left service bay and its inset teal surround and terminal.
  part(-.31,0,121.16,.62,3.45,3.07);
  part(.018,.16,121.28,.09,2.87,1.32,'#116869','white');
  face(.065,.47,121.28,1.98,1.12,'#bdc6bf');
  face(.069,.51,121.28,1.89,.96,'#214045');
  part(.142,.56,121.28,.15,.68,.88,'#657576','white');
  face(.219,.86,121.28,.09,.5,ink);
  face(.076,1.44,121.28,.48,.58,'#8eb5c1');
  part(.16,1.22,121.28,.22,.065,.79,'#bdbeb6','white');
  face(.067,2.57,121.28,.23,.89,'#70b7a3');
  // Pale surround, upright notice and dark strip over the terminal.
  part(.163,2.99,121.28,.359,.084,1.43,'#d4ded5','white');
  // The oblique view from 二十六街 shows pale projecting sides
  // turning back under the dark recess. The cap closes both tops.
  const paint=W.lin('#d4ded5');
  for(const z of [120.72,121.84]){
    const at=(u,h,d)=>[west-u,y+h,z+d];
    for(const s of [-1,1]){
      const d=s*.03;
      const side=[at(.06,.465,d),at(.328,.775,d),at(.328,3,d),at(.06,3,d)];
      if(s>0)side.reverse();
      fin.quad(...side,[0,0,s],uv,paint);
    }
    fin.quad(at(.06,.465,-.03),at(.06,.465,.03),at(.328,.775,.03),at(.328,.775,-.03),
      [-.757,-.654,0],uv,paint);
    face(.328,.775,z,2.225,.06,'#d4ded5');
  }
  face(.01,1.31,120.294,.92,.46,'#256b5d');
  face(.019,1.39,120.294,.67,.398,'#d0d8c6');
  face(.027,1.534,120.294,.249,.232,'#709e66');
  face(.01,3.268,121.28,.139,2.58,'#494849');
  // Silver posts, narrow awnings, fluorescent strips and stocked display windows.
  const gaps=[122.7,125.72,129.67,133.07,136.69];
  for(const z of gaps)part(-.27,0,z,.7,3.47,.34,'#cac9bd');
  // A shallow fall towards the street and open triangular end brackets.
  const lamps=W.buf(light,west,midZ);
  for(const [a,b] of [[119.48,125.72],[129.67,136.8]]){
    const P=(u,z,h)=>[west-u,y+h,z];
    fin.quad(P(0,a,3.33),P(1.67,a,3.163),P(1.67,b,3.163),P(0,b,3.33),
      [-.0995,.995,0],uv,W.lin('#c7d1bc'));
    face(1.67,3.08,(a+b)/2,.083,b-a,green);
    for(const z of [a,b]){
      const rail=(u,h,U,H)=>fin.quad(P(u,z,h),P(U,z,H),P(U,z,H+.042),P(u,z,h+.042),
        [0,0,-1],uv,W.lin(green));
      rail(0,3.288,1.67,3.121);
      rail(0,2.82,1.59,3.084);
      fin.quad(P(0,z,2.82),P(.047,z,2.82),P(.047,z,3.32),P(0,z,3.32),
        [0,0,-1],uv,W.lin(green));
    }
  }
  for(let j=0;j<4;j++){
    const a=gaps[j]+.165,b=gaps[j+1]-.165,z=(a+b)/2,d=b-a,door=j===1;
    // The slab, columns and roof already close the other five sides.
    face(-.176,0,z,3.45,d,ink);
    // The shop ceiling recedes behind the transom. Stop every strip
    // inside its own pane, on the existing frosted lamp material.
    for(let i=0;i<4;i++)face(-.17,2.93-i*.127,z,.034-i*.004,d-.19-i*.29,'#fff4cd',lamps);
    if(!door){
      const p=(u,t)=>[west-u,y+3.33-u*.1-.005,z+t*(d-.54)/2];
      lamps.quad(p(.68,-1),p(.68,1),p(.78,1),p(.78,-1),[.0995,-.995,0],uv,W.lin('#ffefc2'));
    }
    if(door){
      face(-.15,.066,z,2.207,d,'#344449');
      face(-.143,.205,z,1.91,d-.43,'#29363c');
    }else for(let k=0;k<2;k++){
      const u=a+k*d/2,atlas=5+(j+k)%3*338;
      for(const [h,H,t] of [[.145,.954,301],[1.26,1.018,27]])
        print(u,h,-.146,d/2,0,H,[atlas,t,327,201],'#f6e5cb',true);
    }
    part(-.08,0,z,.192,2.939,.047,'#646d6a');
    face(-.16,2.28,z,.081,d,'#7b8077');
    face(-.135,1.1,z,.152,d,door?'#146898':'#69726d');
    if(door)for(const k of [-1,1]){
      const u=z+.158*k;
      part(.019,.749,u,.066,.73,.05,rim);
      for(const h of [.803,1.385])part(-.066,h,u,.17,.041,.041,rim);
    }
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
