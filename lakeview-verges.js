import {clippedHedge} from './street-hedge.js';
// The 2017 Hujing Road corners and the approach to the fire station.
// Keep the street objects separate from the roof and apartment surveys.
const red='#ad352b',white='#e6e1d4',iron='#333b38',green='#185a4b';
export function stationItems(){
  const items=[];
  for(let i=0;i<10;i++){
    const x=-456.7+i*5.37;
    items.push({x,z:854.95+.1*Math.cos(i),k:0,s:.82+.077*Math.sin(i*4),
      stretch:1.22,azimuth:2.17*i,crown:i%2,c:[.85,.93,.76]});
  }
  for(const [x,z,s] of [[-464.14,872.9,.93],[-464.8,884.65,1.04],[-463.3,899.24,.86]]){
    items.push({x,z,k:0,s,stretch:1.06,c:[.8,.86,.68]});
  }
  return items;
}
export function stationEdge({x,z,k}){
  return k<3&&x>=-469&&x<=-404&&z>=853.6&&z<=864||
    k<3&&x>=-468.6&&x<=-458.5&&z>861&&z<900;
}
export function hydrant(e,x,z,y){
  const Y=e.ground(x,z)+y;
  const post=(h,r,H,c=red,t=r)=>e.cyl('metal',x,Y+h,z,r,H,c,12,t);
  post(-.05,.176,.12,iron);post(.07,.129,.57);post(.6,.176,.062);
  post(.662,.155,.125,red,.066);post(.787,.051,.057,iron);
  e.box('metal',x,Y+.403,z,.47,.125,.134,red);
  for(const side of [-1,1]){
    e.box('metal',x+side*.211,Y+.384,z,.07,.162,.161,'#8c2621');
    e.box('metal',x+side*.253,Y+.433,z,.017,.061,.061,iron);
  }
  e.solid(x,z,.42,.29);
}

export function hydrantCoupling(W,x,y,z){
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  // Capped road-facing coupling and square operating nut.
  const pipe=W.buf('metal',x,z),red=W.lin('#992928'),face=[0,0,-1];
  const rim=(a,r,d)=>[x+r*Math.cos(a),y+.467+r*Math.sin(a),z-d];
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,b=a+Math.PI/5;
    pipe.quad(rim(a,.109,.185),rim(b,.109,.185),rim(b,.109,.05),rim(a,.109,.05),
      [Math.cos((a+b)/2),Math.sin((a+b)/2),0],uv,red);
    pipe.quad(rim(a,.109,.185),rim(a,.019,.185),rim(b,.019,.185),rim(b,.109,.185),face,uv,red);
  }
  W.box('metal',x,y+.438,z-.196,.058,.058,.038,'#692525');
}

export function stationVerge(e){
  const {ground,box,cyl,buf,lin,sign,solid}=e;
  const surface=(x,z,h)=>[x,ground(x,z)+h,z];
  const strip=(x,X,z,Z,h,m,c)=>{
    const n=Math.ceil((X-x)/1.55),l=Math.ceil((Z-z)/1.55);
    const v=(i,j)=>{
      const a=x+(X-x)*i/n,b=z+(Z-z)*j/l;
      return surface(a,b,h??stationReturn(a,b));
    };
    for(let i=0;i<n;i++)for(let j=0;j<l;j++){
      const quad=[v(i,j),v(i,j+1),v(i+1,j+1),v(i+1,j)];
      buf(m,x,z).quad(...quad,[0,1,0],quad.map(([a,,b])=>[a*.57,b*.57]),lin(c));
    }
  };
  // Lower the return from the ring pavement to the tree walk.
  strip(-466.5,-459,856.11,857.9,null,'pave','#bdb099');
  strip(-459,-408,856.11,858.23,.097,'pave','#bdb099');
  // Bring the low tree walk up to the street pavement at its east end.
  strip(-408,-405,856.11,858.23,null,'pave','#bdb099');
  strip(-405,-404,856.11,858.23,.26,'pave','#bdb099');
  strip(-468,-459,857.9,884.26,null,'lane','#c3bbb0');
  strip(-468,-459,884.26,899.88,.103,'lane','#c1b8ae');
  for(let j=0;j<53;j++){
    const x=-458.5+j;
    box('plain',...surface(x,858.32,-.09),1,.42,.185,'#a7a8a1',0,0,-.056);
    box('metal',...surface(x,858.11,.103),1,.049,.054,'#36658c',0,0,-.056);
  }
  // Street plate and red standpipe just behind the approach table.
  hydrant(e,-454.52,854.63,.25);
  const x=-448.68,z=854.39,y=ground(x,z)+.25;
  cyl('metal',x,y,z,.048,3.45,iron);
  box('metal',x-.66,y+3.34,z,1.36,.064,.071,iron);
  for(const u of [-1.15,-.27])box('metal',x+u,y+3.01,z,.037,.33,.047,iron);
  box('metal',x-.68,y+2.12,z,1.48,.94,.105,iron);
  for(const [u,w,a,b] of [[-.363,.74,'湖景','LAKEVIEW'],[-1.07,.642,'1','STREET']]){
    sign([a,b],x+u,y+2.59,z-.056,Math.PI,w,.834,{fg:white,bg:green,fill:.83,glow:.18,streetPlate:true});
  }
  solid(x,z,.119,.119);
  for(let j=0;j<2;j++){
    const X=-463.45+j*.61;
    box('plain',...surface(X,875.76,.08),.54,.84,.58,j?'#265692':'#2c4145');
    box('metal',...surface(X,875.76,.92),.58,.075,.62,iron);
    solid(X,875.76,.54,.58);
  }
  // White shelter on the west promenade, outside the open forecourt.
  const X=-465.12,Z=880.41,Y=ground(X,Z)+.09;
  for(const side of [-1,1]){
    box('metal',X+.59,Y,Z+side*1.81,.089,2.48,.086,white);
    box('metal',X+.31,Y+.045,Z+side*1.42,.066,.38,.089,iron);
    solid(X+.59,Z+side*1.81,.12,.11);
    box('metal',X+side*.5,Y+2.47,Z,1.05,.073,4.3,white,0,0,-side*.185);
  }
  for(const u of [.1,.26,.42])box('plain',X+u,Y+.414,Z,.14,.057,3.55,'#77543f');
  solid(X+.26,Z,.48,3.55);
  // Orange retractable entry case and the flagstaff behind it.
  box('metal',-459.09,ground(-459,893.2),893.2,.61,1.72,.77,'#b36633');
  solid(-459.09,893.2,.61,.77);
  cyl('metal',-457.4,ground(-457.4,889.85),889.85,.082,9.54,'#aeb2b5',10,.046);
  solid(-457.4,889.85,.175,.175);
}

function stationReturn(x,z){
  if(x>=-408)return .097+.163*Math.min(1,(x+408)/3);
  const west=Math.max(0,(-466.5-x)/1.5)*Math.min(1,Math.max(0,(865-z)/3));
  const north=Math.max(0,(857.9-z)/1.79)*Math.min(1,(-459-x)/1.5);
  return .094+.166*Math.max(west,north);
}
export function streetEdgeLift(x,z){
  if(z>=856.11&&z<=899.88&&x>=(z<857.9?-466.5:-468)&&x< -459)return z>=884.26?.103:stationReturn(x,z);
  if(z>=856.11&&z<858.23&&x>=-459&&x<=-404)return x< -408?.097:stationReturn(x,z);
  return 0;
}

// Mature climbing plants above a clipped border. Leave the existing
// gateway gaps and every mapped road clear along the eastern boundary.
export function lakeviewItems(){
  return [
    [119.01,326.36,4,[.016,.045,.111]], [119.04,319.48,3,[.82,.83,.85]],
    [113.08,337.13,1,[.021,.024,.03]], [119.52,505.17,6,[.025,.033,.036]],
    [119.53,519.6,3,[.88,.87,.83]], [119.57,526.1,1,[.022,.026,.03]]
  ].map(([x,z,parkModel,c],i)=>({x,z,k:4,s:(i>2?Math.PI:0)+.012*Math.cos(i*3),parkModel,c}));
}
export function lakeviewVerge(e){
  const {box,ground,cyl,solid}=e;
  for(const [start,n] of [[312,56],[477,59]]){
    for(let j=0;j<n;j++){
      const z=start+j,x=123.88+.0028*(z-344);
      const y=ground(x,z);
      const h=3.51+.16*Math.sin(j*.16);
      box('plain',x,y-.33,z,.59,h+.33,1.002,'#b9b3a3');
      box('plain',x,y+h,z,.75,.124,1.003,'#ded9c7');
      if(j%6===0){
        box('plain',x,y-.23,z,.76,h+.54,.67,'#d0cfc1');
        box('plain',x,y+h+.31,z,.82,.109,.76,white);
      }
      for(let i=0;i<3;i++){
        const Z=z+(i-1)*.33;
        const u=1.77+1.14*Math.sin(j*.419)+.52*Math.cos(j*.92+i*.83);
        const H=Math.min(h+.092,Math.max(1.66,u+(start<400?1.31:0)));
        cyl('hedge',x-.377,y-.07,Z,.34,H,['#9aa178','#868e68','#849264'][(j+i)%3],7,.315);
        cyl('hedge',x-1.13,y-.12,Z,.66,1.49+.051*Math.cos(j*5+i),
          ['#91a26c','#96a677','#899e6a'][i],7,.52);
      }
    }
    const X=123.88+.0028*(start+n/2-344);
    solid(X-.71,start+(n-1)/2,2.15,n);
  }
  // The clipped strip in 4_8 and 4_9 has a clear bay for the red
  // hydrant. Keep the whole sidewalk on the east side of this strip.
  for(const [a,b] of [[483.76,499.08],[500.43,506.71]]){
    clippedHedge(e,()=>109.91,a,b,1.05,.741,[.52,.78,.36]);
    solid(109.91,(a+b)/2,1.05,b-a);
  }
  hydrant(e,109.99,499.75,.015);
  // May 2017, 09004800011705030935327229B tile 4_7. The two
  // hinged lids match their bins. Both fronts face the lane.
  for(const [i,c] of ['#3d5c8a','#164988'].entries()){
    const x=110.19-i*.66,z=507.26,y=ground(x,z)+.025;
    box('plain',x,y,z,.54,.81,.57,c);
    box('metal',x,y+.79,z,.606,.064,.646,c);
    box('metal',x,y+.854,z,.45,.034,.51,i?'#245492':'#54739b');
    box('metal',x,y+.421,z+.287,.29,.283,.012,i?'#205294':'#294876');
    for(const d of [-1,1])box('metal',x+d*.246,y-.026,z-.232,.078,.15,.15,iron);
    solid(x,z,.56,.61);
  }
}
