// 千色园, two elevated mushroom roofs flanking the western colonnade.
// Align the southern cap to Wayback 13192. The north terrace is an
// estimate constrained by the existing outer fan and garden walk.
import {inside} from './world.js';
import {MeshStandardMaterial,RepeatWrapping,ShapeUtils,Vector2} from './lib/three.module.min.js';

export const mushroomSites=[
  {x:114.78,z:-276.44,r:2.69,deck:28.51,edge:[
    [105.99,-264.31],[106.29,-267],[106.57,-269.5],[106.77,-270.72],
    [106.21,-271.43],[106.13,-273.89],[106.68,-275.51],[107.64,-276.79],
    [109.06,-278.15],[111.04,-279.24],[114.84,-279.96],[117.12,-279.27],
    [117.86,-277.64],[117.73,-274.46],[114.46,-273.64],[110.88,-271.91],
    [107.46,-269.75],[107.12,-267.49],[106.73,-264.31]
  ]},
  {x:112.33,z:-239.03,r:2.79,deck:28.29,edge:[
    [106.12,-249.29],[106.55,-246.01],[106.54,-244.34],[106.54,-240.32],
    [106.58,-238.74],[106.78,-237.19],[107.07,-236.11],[108.26,-235.17],
    [109.69,-234.64],[113.09,-234.61],[115.49,-235.79],[116.27,-237.9],
    [116.14,-240.68],[114.27,-242.25],[111.02,-243.64],[109.06,-245.51],
    [106.73,-249.29]
  ]}
];

// The stone round one centre: the part of a square that lies nearer to it
// than to any neighbour, in offsets from the centre.
export function stoneCell(points,[x,y],size=24){
  let cell=[[-size,-size],[size,-size],[size,size],[-size,size]];
  for(const [a,b] of points){
    const dx=a-x,dy=b-y,h=(dx*dx+dy*dy)/2;
    if(!h||h>size*size*85/72)continue;
    const cut=[];
    for(let k=0;k<cell.length;k++){
      const [u,v]=cell[k],[U,V]=cell[(k+1)%cell.length];
      const m=u*dx+v*dy-h,n=U*dx+V*dy-h;
      if(m<=0)cut.push([u,v]);
      if(m*n<0)cut.push([u+(U-u)*m/(m-n),v+(V-v)*m/(m-n)]);
    }
    cell=cut;
  }
  return cell;
}
// Trace it with every corner rounded off.
export function stonePath(g,[x,y],cell){
  g.beginPath();
  for(let i=0;i<cell.length;i++){
    const [u,v]=cell[i],[a,b]=cell[(i+1)%cell.length];
    if(!i)g.moveTo(x+.45*(u+cell.at(-1)[0]),y+.45*(v+cell.at(-1)[1]));
    g.quadraticCurveTo(x+u,y+v,x+.45*(u+a),y+.45*(v+b));
  }
  g.closePath();
}

// Fit rounded fieldstones to neighbouring centres. Wrap at the two
// vertical edges, so the irregular pale joints continue round the bends.
function fieldstones({mats,cv,tx,rng}){
  if(mats.parkRubble)return;
  const [canvas,g]=cv(256,128),rand=rng(5284);
  g.save();g.scale(1,88/128);
  g.fillStyle='#d2cebe';g.fillRect(0,0,256,128);
  const points=[],stones=['#867263','#72635a','#756d68','#867569','#716f65','#856e5d','#817d77'];
  for(let i=0;i<16;i++)for(let j=-1;j<9;j++){
    const x=16*(i+rand()*.85),y=16*(j+rand()*.85),c=stones[Math.floor(rand()*stones.length)];
    for(let u=x-256;u<=x+256;u+=256)if(u>-36&&u<292)points.push([u,y,c]);
  }
  for(const p of points){
    const c=p[2];
    stonePath(g,p,stoneCell(points,p));
    g.fillStyle=c;g.fill();g.lineWidth=1;g.strokeStyle='#534a42';g.stroke();
  }
  for(let i=0;i<6600;i++){
    g.fillStyle=rand()<.5?'#ece3d92c':'#21190e2c';g.fillRect(rand()*256,rand()*128,rand()*3,.47+rand());
  }
  // Reserve the lower strip of the same image for the two fan-paved
  // bays. Stagger each course by half a fan and wrap the ends in U.
  g.restore();
  g.fillStyle='#b19274';g.fillRect(0,88,256,40);
  g.lineWidth=.52;
  for(let row=0;row<4;row++)for(let x=(row%2)*16;x<=272;x+=32){
    const y=104+11*row;
    for(let r=16;r>0;r-=4){
      const count=r/2;
      for(let j=0;j<count;j++){
        const a=Math.PI*(1+j/count),b=a+Math.PI/count;
        g.beginPath();g.arc(x,y,r,a,b);g.arc(x,y,r-4,b,a,true);g.closePath();
        g.fillStyle=rand()<.25?'#bc8968':rand()<.5?'#cba385':'#dbb694';
        g.fill();g.strokeStyle='#876d57';g.stroke();
      }
    }
  }
  const map=tx(canvas);map.wrapS=RepeatWrapping;
  mats.parkRubble=new MeshStandardMaterial({map,vertexColors:true,roughness:1});
}

function terrace({buf,box,walls,ground},{x,z,edge,deck}){
  const rim=buf('pave',x,z),north=z<-256,s=north?1:-1;
  const lower=buf('parkRubble',x,z),upper=buf('parkTiles',x,z),ivy=buf('hedge',x,z);
  // A slight lip on the tiled return leaves a recessed band under
  // the ivy. Horizontal courses follow the deck, even on the downhill side.
  let start=0;
  for(let i=0;i<edge.length;i++){
    const [a,b]=edge[i],[c,d]=edge[(i+1)%edge.length],len=Math.hypot(c-a,d-b);
    const normal=[s*(d-b)/len,0,s*(a-c)/len],angle=Math.atan2(c-a,d-b);
    const X=(a+c)/2,Z=(b+d)/2;
    walls.push([a,b,c,d]);
    const side=(mat,h,H,scale,L,T,v=0)=>mat.quad([a,h,b],[c,h,d],[c,H,d],[a,H,b],normal,
      [[start*scale,v],[(start+len)*scale,v],[(start+len)*scale,1],[start*scale,1]],
      [1,1,1],undefined,[L,L,T,T]);
    side(lower,deck-4.37,deck-1.46,.213,.49,1.02,43/128);
    side(upper,deck-1.46,deck,.344,.77,.98);
    box('plain',X,deck-1.50,Z,.053,.063,len+.023,'#a39883',angle);
    box('plain',X,deck-.018,Z,.112,.078,len+.046,'#ada58f',angle);
    box('hedge',X,deck+.02,Z,.417,.157+.03*Math.sin(start*9),len+.114,[.89,1,.77],angle);
    // The runners are longest on the west face, over the gap between palms.
    if(i<8)for(let j=.27;j<len-.15;j+=.41){
      const u=a+(c-a)*j/len+normal[0]*.049,v=b+(d-b)*j/len+normal[2]*.049;
      const p=(w,h)=>[u+w*(c-a)/len,deck-h,v+w*(d-b)/len];
      const fall=.18+1.41*Math.abs(Math.sin(x+11*(j+start)))**6;
      for(let h=0;h<fall;h+=.109){
        const w=.072*Math.sin(h*7),t=.144-.086*h/fall;
        ivy.quad(p(w-t,h),p(w+.021,h-.008),p(w+t,h+.091),p(w+.028,h+.165),
          normal,[[0,0],[.24,0],[.24,.21],[.07,.22]],[.91,1.14,.79]);
      }
    }
    start+=len;
  }
  // Fill the irregular terrace with triangles between the front and
  // back of the balcony. The bend by the stepped buttress is concave.
  const triangles=ShapeUtils.triangulateShape(edge.map(([a,b])=>new Vector2(a,b)),[]);
  const base=rim.nv;
  for(const [a,b] of edge)rim.v(a,deck,b,0,1,0,a*.38,b*.38,1.21,1.12,.93);
  for(const [a,b,c] of triangles)rim.tri(base+a,base+b,base+c);
  // Close the earlier low boundary against the two rounded plinths.
  const [a,b]=north?[104.78,-277.44]:[106.23,-234.69],[c,d]=edge[7];
  const h=ground(a,b);
  box('plain',(a+c)/2,h-.11,(b+d)/2,.25,1.43,Math.hypot(a-c,b-d)+.09,'#b3ac95',Math.atan2(c-a,d-b));
  walls.push([a,b,c,d]);
}

// Project cream spots onto the same curved shell as the red skin. The
// dome is a shallow segment of a sphere with a rolled lower edge.
function mushroom({buf,cyl,box,lin},{x,z,r,deck}){
  const y=deck+2.32,stem=r*.697,n=40;
  cyl('plain',x,deck-.07,z,stem+.035,.29,'#b3a478',n);
  cyl('white',x,deck+.22,z,stem,2.13,'#f3e4a9',n,stem-.028);
  cyl('plain',x,y-.077,z,r-.085,.102,'#ab8872',n,r);
  cyl('white',x,y-.028,z,r,.086,'#a03c46',n,r+.004);
  const window=(angle,w,h,H)=>{
    for(const [width,height,off,c] of [[w+.106,H+.111,stem,'#caba93'],[w,H,stem+.024,'#2f3634']])
      box('white',x+off*Math.sin(angle),deck+h+(H-height)/2,z+off*Math.cos(angle),width,height,.079,c,angle);
  };
  if(z> -256){window(-2.074,.658,.923,.673);window(-2.974,.609,.03,1.774)}
  else window(-.653,.647,.03,1.817);
  spottedCap({buf,lin},x,y,z,r);
}

// Both the mushroom buildings by the plaza and the smaller shade roofs
// above the play equipment have spots following the curve of the dome.
export function spottedCap({buf,lin},x,y,z,r,shade=false){
  const n=40,chord=shade?.98:1.16,R=r/Math.sin(chord),cy=y-R*Math.cos(chord);
  const b=buf('white',x,z),cap=lin(shade?'#b43648':'#d76162'),dot=lin(shade?'#ffe7b5':'#fff9e2');
  const vertex=(a,t,off,col)=>{
    const nx=Math.cos(a)*Math.sin(t),ny=Math.cos(t),nz=Math.sin(a)*Math.sin(t);
    return b.v(x+(R+off)*nx,cy+(R+off)*ny,z+(R+off)*nz,nx,ny,nz,0,0,...col);
  };
  const top=vertex(0,0,0,cap);
  for(let i=1;i<=12;i++)for(let j=0;j<n;j++){
    const k=vertex(j*Math.PI*2/n,i/12*chord,0,cap),next=j===n-1?k+1-n:k+1;
    if(i===1)b.tri(top,k,next);
    else b.tri(k-n,next-n,next,k-n,next,k);
  }
  for(const [t,count,radius] of shade?[[.22,3,.119],[.68,8,.234]]:[[.247,3,.219],[.626,6,.314],[.975,9,.317]]){
    for(let j=0;j<count;j++){
      const a=(j+t)*Math.PI*2/count,mid=vertex(a,t,.017,dot),size=radius*(1+.15*Math.sin(17*j));
      for(let i=0;i<14;i++){
        const v=Math.PI*i/7;
        const k=vertex(a+Math.cos(v)*size/(R*Math.sin(t)),t+Math.sin(v)*size/R,.017,dot);
        b.tri(mid,k,i===13?mid+1:k+1);
      }
    }
  }
}

// The two-pane booth, parasol and bench are free-standing along the
// north shoulder. The tiny paper in the left sash cannot be read.
function booth({box,cyl,solid,ground,buf,lin}){
  const x=104.95,z=-268.97,y=ground(x,z)+recessLift,ivory='#efe2bc',chalk='#f5f2e7',dark='#303439';
  const block=(u,h,v,w,H,d,c)=>box('white',x+u,y+h,z+v,w,H,d,c);
  block(0,-.238,0,1.34,2.459,1.46,ivory);
  block(0,2.221,0,1.56,.116,1.67,'#bbaa8c');
  block(0,2.337,0,1.42,.064,1.54,'#ccc2ab');
  block(-.678,.843,0,.062,1.154,.961,chalk);
  block(-.711,.939,0,.031,.991,.802,dark);
  block(-.735,.963,-.172,.038,.94,.367,'#495252');
  block(-.758,.936,.044,.03,.983,.054,chalk);
  block(-.764,1.231,-.18,.018,.286,.191,'#fff9ed');
  block(-.68,.141,0,.048,.469,.891,'#d6caac');
  for(const side of [-1,1]){
    block(0,.043,side*.739,.94,2.033,.03,chalk);
    block(0,1.032,side*.767,.762,.866,.034,dark);
    block(0,.127,side*.766,.794,.749,.029,'#d7c7aa');
    block(-.417,.869,side*.798,.076,.073,.105,'#988e74');
  }
  cyl('metal',x-.46,y+2.398,z-.43,.061,.14,'#ad3027',10,.049);
  block(-.688,2.112,-.073,.032,.018,1.16,'#4e4533');
  solid(x,z,1.403,1.54);
  const a=104.94,b=-275.39,h=ground(a,b)+recessLift,canopy=buf('white',a,b);
  cyl('metal',a,h-.172,b,.026,2.43,'#cec9b8',8);
  cyl('plain',a,h-.094,b,.184,.176,'#c0af95');
  const pt=(q,r,H)=>[a+r*Math.cos(q),h+H,b+r*Math.sin(q)];
  for(let i=0;i<8;i++){
    const t=i*Math.PI/4,T=t+Math.PI/4,c=lin(i%2?'#efe6cf':'#b23949');
    for(const [r,H,R,K] of [[.02,2.297,.649,2.142],[.649,2.142,1.045,1.927],[1.045,1.927,1.045,1.813]]){
      const w=Math.atan2(R-r,H-K);
      canopy.quad(pt(t,r,H),pt(T,r,H),pt(T,R,K),pt(t,R,K),
        [Math.cos(t+.393)*Math.cos(w),Math.sin(w),Math.sin(t+.393)*Math.cos(w)],
        [[0,0],[1,0],[1,1],[0,1]],c);
    }
  }
  box('plain',a+.48,h+.41,b,.361,.056,.83,'#7b6450');
  for(const s of [-1,1])box('metal',a+.48,h-.094,b+s*.292,.283,.504,.038,'#40413e');
  solid(a+.271,b,.798,.87);
}

function cycle({beam,box,cyl,solid,ground,V,buf,lin}){
  const x=106.09,z=-239.98,h=ground(x,z)+recessLift;
  const red='#bf3c24',black='#272626',silver='#d3d4c9';
  const point=([u,v,w=0])=>[x+v*.059+w,h+v,z+u];
  const rod=(p,q,w,c)=>beam('metal',V(...point(p)),V(...point(q)),w,w,c);
  const front=[-.511,.327],rear=[.511,.327],crank=[.07,.269];
  // Sweep continuous strips in the close metal batch. The street view
  // shows a bright front rim, red rear rim and longer rear mudguard.
  const wheel=buf('metal',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const p of [front,rear]){
    const rim=lin(p===front?silver:red),rubber=lin(black);
    const circle=(i,r,w=0)=>[p[0]+r*Math.cos(i*Math.PI/16),p[1]+r*Math.sin(i*Math.PI/16),w];
    for(let i=0;i<32;i++){
      const a=(i+.5)*Math.PI/16,n=[0,Math.sin(a),Math.cos(a)];
      const band=(r,w,c)=>wheel.quad(point(circle(i,r,-w)),point(circle(i,r,w)),
        point(circle(i+1,r,w)),point(circle(i+1,r,-w)),n,uv,c);
      band(.327,.021,rubber);
      for(const side of [-1,1]){
        const j=side<0?i:i+1,k=2*i+1-j;
        const edge=(t,r,w)=>point(circle(t,r,side*w));
        wheel.quad(edge(j,.327,.021),edge(k,.327,.021),edge(k,.282,0),edge(j,.282,0),
          [side,-side*.059,0],uv,rubber);
      }
      wheel.quad(point(circle(i,.282)),point(circle(i+1,.282)),point(circle(i+1,.263)),
        point(circle(i,.263)),[-1,.059,0],uv,rim);
      if(i%2===0)rod(circle(i,.27),p,.005,silver);
      if(i>=(p===front?4:1)&&i<13)band(.35,.031,lin(silver));
    }
    rod([...p,-.044],[...p,.044],.033,silver);
  }
  rod(front,[-.343,.781],.035,silver);
  rod([-.363,.724],[-.166,.49],.057,red);
  const tube=[[-.166,.49],[-.09,.442],[.007,.431],[.094,.448],[.13,.475]];
  for(let i=1;i<tube.length;i++)rod(tube[i-1],tube[i],.037,silver);
  rod([-.154,.497],crank,.018,silver);
  rod(crank,[.211,.837],.028,silver);
  rod(crank,rear,.036,silver);rod(rear,[.172,.681],.031,silver);
  for(const s of [-1,1]){
    const pedal=[.07+.093*s,.269+.107*s,.066*s];
    rod(crank,pedal,.019,silver);
    rod(pedal,[pedal[0],pedal[1],.14*s],.028,black);
    rod([-.268,1.063,.15*s],[-.227,1.066,.261*s],.03,black);
  }
  box('plain',x+.047,h+.811,z+.187,.148,.048,.217,black);
  rod([-.342,.763],[-.268,1.063],.027,silver);
  rod([-.268,1.063,-.15],[-.268,1.063,.15],.023,silver);
  for(const s of [-1,1]){
    rod([-.36,.71],[-.398,.72,.12*s],.014,black);
    rod([-.398,.72,.12*s],[-.664,.72,.12*s],.009,red);
    rod([-.398,.824,.13*s],[-.678,.824,.13*s],.019,red);
    rod([-.398,.631,.109*s],[-.647,.631,.109*s],.019,red);
    for(let j=0;j<6;j++)rod([-.398-.056*j,.824,.13*s],[-.398-.05*j,.631,.109*s],.009,red);
    rod([-.538+s*.14,.824,-.13],[-.538+s*.14,.824,.13],.016,red);
  }
  solid(x+.053,z,.448,1.64);
  // A small hood on a silver post is visible in the south palm bed.
  const px=105.91,pz=-244.29,b=ground(px,pz);
  cyl('metal',px,b-.09,pz,.034,3.56,'#8d9286',8);
  box('metal',px-.061,b+3.39,pz,.164,.104,.205,'#4a4b40');
  box('white',px-.148,b+3.407,pz,.019,.063,.123,'#f4dfbd');
  solid(px,pz,.076,.076);
}

export function mushroomGarden(W){
  fieldstones(W);paveRecess(W);
  for(const site of mushroomSites){terrace(W,site);mushroom(W,site)}
  booth(W);cycle(W);
}

// Clear the road's 26 cm pavement in both profiles.
export const recessLift=.278;
const widening=[[105.09,106.89,-276.76,-267.65],[105.74,106.62,-242.43,-237.66]];
export function courtRecess(x,z){
  return widening.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d);
}
function paveRecess({buf,ground}){
  for(const [a,b,c,d] of widening){
    const fans=buf('parkRubble',a,c);
    const cells=Math.ceil((d-c)/1.5),p=buf('pave',a,c);
    for(let i=0;i<cells;i++){
      const l=c+(d-c)*i/cells,r=c+(d-c)*(i+1)/cells;
      const quad=[[a,l],[a,r],[b,r],[b,l]].map(([x,z])=>[x,ground(x,z)+recessLift,z]);
      fans.quad(...quad,[0,1,0],quad.map(([x,,z])=>[(z-c)/8,(37-19*(x-a))/128]),
        [1,1,1],undefined,[1,1,.52,.52]);
    }
    for(const z of [c,d]){
      p.quad([a,ground(a,z),z],[b,ground(b,z),z],[b,ground(b,z)+recessLift,z],[a,ground(a,z)+recessLift,z],
        [0,0,z===c?-1:1],[[0,0],[1,0],[1,.2],[0,.2]],[1.03,.95,.88]);
    }
  }
}

// Behind the palms, trees stood in the two raised gardens. Keep
// the same seeded instances while opening the documented sightlines.
export function mushroomPlants(items,ground){
  const moves=[
    [116.6,-275.7,114.76,-281.67,1.11],[105.6,-273.9,109.95,-280.25,.98],
    [109.84,-271.1,117.24,-281.41,1.08],[105.6,-268.8,108.44,-280.06,.92],
    [105.5,-244.1,109.75,-232.58,.84],[112,-243.3,116.44,-232.41,1.15],
    [114,-242.2,118.65,-238.06,1.06],[107.7,-240.7,111.48,-231.63,1.07],
    [105.5,-236.6,106.99,-234.17,.82]
  ];
  let bed=0;
  for(const t of items){
    if(t.k>2||t.x<104||t.x>119||t.z< -280||t.z> -234.2)continue;
    if(t.k===2&&inside(mushroomSites[0].edge,t.x,t.z)){
      const i=bed++;
      t.x=110.31+i%4*.61;t.z=-278.1+Math.floor(i/4)*.72;
      t.s=.655+.041*Math.sin(i);t.y=mushroomSites[0].deck-.083;
      continue;
    }
    const entry=moves.find(([u,v])=>t.x===u&&t.z===v);
    if(entry){
      t.x=entry[2];t.z=entry[3];t.s=entry[4];continue;
    }
    if(t.k===2&&t.x===106.7){
      t.x=108.96;t.z=-277.24+(t.z+276.1)*.224;t.s=.66;t.y=mushroomSites[0].deck-.09;
    }
    if(t.k===2&&t.x===106.6){
      t.x=106.86;t.z=-244.31+(t.z+244.8)*.78;t.s=.59;t.y=mushroomSites[1].deck-.08;
    }
    if(t.k===1&&t.x>=105.4&&t.x<=107&&Math.abs(t.z+256.8)<10){
      t.x-=t.z< -256?.87:t.x>106.5?.72:.39;t.s*=.81;t.growth=1.34;
    }
  }
  // Explicit transforms keep the instance random sequence unchanged.
  for(const [x,z,s,a] of [[105.53,-266.86,.47,1.17],[105.62,-267.46,.65,2.62],
    [105.46,-245.03,.46,.64],[106.06,-243.63,.72,1.08],[106.08,-242.88,.54,1.81],
    [106.74,-235.84,.79,.32],[106.34,-236.74,.64,1.91]]){
    items.push({x,z,k:1,s,azimuth:a,stretch:1.04,c:[.94,.96,.76]},
      {x,z,k:2,s:.64,azimuth:a,stretch:.81,c:[.81,1,.74]});
  }
  items.push({k:5,x:105.49,z:-272.72,y:ground(105.49,-272.72)+recessLift,s:3.04,c:[.075,.019,.015]});
}
