// Nine roofs north of 湖景二十六街. Three successive overhead views
// show the same offset south hip, most clearly on roofs 4 and 9.
// The flat centre is an L pointing towards the south-east.
import {hujingNorth} from './hujing-site.js';
import {Vector3} from './lib/three.module.min.js';

const eave=[[-5.36,-4.49],[5.36,-4.49],[5.36,5.15],[-.34,5.15],[-.34,4.46],[-5.36,4.46]];
const lip=[[-3.37,-3.1],[2.83,-3.1],[2.83,1.58],[1.08,1.58],[1.08,-.09],[-3.37,-.09]];
const open='#62534b',pale='#d6d4c1',slate='#898a88',sand='#bca891';
const finish=[
  [pale,pale], [sand,'#806658'], [slate,slate],
  [open,open], ['#a7a7a1','#c9c3ac'], [open,'#635c55'],
  ['#baa084','#916f5f'], ['#5b5854','#785d51'], [open,open]
];

export function hujingNorthRoof({x,z,index},base,{buf,lin},block){
  const clay=['#9b6653','#b68664','#ab7961'][index%3],trim='#e5dbca';
  const low=6.23,high=7.42,floor=7.18;
  const point=([u,v],y)=>[x+u,base+y,z+v];
  const a=new Vector3(),b=new Vector3();
  function face(mat,p,c,uv){
    a.set(p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]);
    b.set(p[3][0]-p[0][0],p[3][1]-p[0][1],p[3][2]-p[0][2]);
    const tex=uv??[[0,0],[0,a.length()],[b.length(),a.length()],[b.length(),0]];
    buf(mat,x,z).quad(...p,a.cross(b).normalize().toArray(),tex,typeof c==='string'?lin(c):c);
  }
  const tile=[.51+.023*(index%4),.32+.02*(index%3),.302];
  for(let i=0;i<6;i++){
    const j=(i+1)%6,A=eave[i],B=eave[j],C=lip[i],D=lip[j];
    const roof=[point(A,low),point(C,high),point(D,high),point(B,low)];
    // Run the lines of tile up each pitch. The two short legs flank
    // the diagonal crease above the entrance balcony.
    const axis=i%2?2:0,depth=i%2?0:1;
    const run=Math.hypot(C[depth]-A[depth],high-low);
    const uv=roof.map((p,n)=>[(p[axis]-(axis?z:x))/2.37,(n===1||n===2?run:0)/2.37]);
    face('tile',roof,tile,uv);
    face('white',[point(A,6.09),point(A,low),point(B,low),point(B,6.09)],trim);
    face('plain',[point(C,floor),point(D,floor),point(D,high),point(C,high)],'#98806e');
    const edge=(P,Q,y,w,H,c)=>{
      block('plain',(P[0]+Q[0])/2,y,(P[1]+Q[1])/2,Math.abs(P[0]-Q[0])||w,
        H,Math.abs(P[1]-Q[1])||w,c);
    };
    edge(C,D,high-.053,.118,.093,trim);
    // A slim ridge cap follows the join between two sloped planes.
    const dr=C[0]-A[0],ds=C[1]-A[1],K=.069/Math.hypot(dr,ds);
    const p=(P,y,k)=>point([P[0]-k*ds*K,P[1]+k*dr*K],y);
    for(const k of [-1,1])face('plain',[p(A,low+.007,k),p(A,low+.074,0),
      p(C,high+.074,0),p(C,high+.007,k)],clay);
  }

  // Soffits under both projecting eaves and the re-entrant corner.
  block('plain',0,6.061,0,10.712,.033,8.913,trim);
  block('plain',2.51,6.061,4.8,5.69,.033,.69,trim);
  const [west,east]=finish[index];
  const deck=(l,r,t,B,y,c,m='plain')=>{
    const p=[[l,t],[l,B],[r,B],[r,t]];
    face(m,p.map(p=>point(p,y)),c,p.map(([u,v])=>[u/2.6,(v+3.1)/4.68]));
  };
  // A bright L-shaped cover appears on the westernmost building in
  // the latest imagery. The older views show a darker exposed surface.
  const paint=index===0||index===2?'hujingSheet':'plain';
  deck(-3.37,1.08,-3.1,-.09,floor,west,paint);
  deck(1.08,2.83,-3.1,1.58,floor,east,paint);
  if([0,2,4,7].includes(index)){
    for(const x of [-2.64,-1.86,-1.08,-.3,.48])
      block('metal',x,floor,-1.59,.035,.028,2.99,index===0?'#faf7ef':'#b6b7b2');
  }
  if(index===5||index===4||index===1){
    const u=index===4?-2.09:-1.47;
    block('plain',u,floor,-1.7,1.74,.18,1.88,trim);
    block('metal',u,floor+.18,-1.7,1.54,.032,1.67,index===4?'#68665c':'#9e9784');
  }
}

// The formal elevations face north onto 绿怡南路. The three-storey
// section and shutter details are inferred from the Lianjia street view.
export function hujingNorthHouse({box,ground,tops,walls,fits,buf,lin},s){
  const {x,z,index,p}=s,edge=p.map(([a,b])=>ground(a,b));
  const base=Math.max(...edge)+.16,low=Math.min(...edge)-.27;
  const plaster=['#e8e7e2','#edebe6','#e1e2de'][index%3],cream='#faf9f3';
  const bronze='#403c34',rail='#57524c',stone='#cbc6ba',clay='#97513d';
  function b(mat,u,y,v,w,h,d,col,angle=0,pitch=0,roll=0){
    box(mat,x+u,base+y,z+v,w,h,d,col,angle,pitch,roll);
  }
  const trim=(u,y,v,w,h,d,c=cream)=>b('plain',u,y,v,w,h,d,c);
  const iron=(u,y,v,w,h,d,c=rail)=>b('metal',u,y,v,w,h,d,c);
  b('pave',0,low-base,0,10.22,base-low+.04,8.72,'#e4e2dc');
  trim(0,.04,0,10.2,9.05,8.7,plaster);
  trim(0,2.92,0,10.31,.153,8.81,stone);
  for(const [y,w,h] of [[3.065,.09,.078],[8.746,.056,.096],[8.979,.132,.136],[9.115,.236,.073]])
    trim(0,y,0,10.2+2*w,h,8.7+2*w,y===8.746?stone:cream);

  // Double rake moulding with outlines at two different depths. The
  // massive outer pediment and the small canopy use the same joinery.
  function gable(v,rear,y,width,rise,centre=0){
    const a=width/2,B=buf('plain',x,z),col=lin(plaster);
    for(const [depth,normal] of [[v,-1],[rear,1]]){
      const i=B.nv;
      for(const [u,h] of [[-a,0],[0,rise],[a,0]])
        B.v(x+centre+u,base+y+h,z+depth,0,0,normal,u,h,...col);
      if(normal<0)B.tri(i,i+1,i+2);
      else B.tri(i,i+2,i+1);
    }
    const rake=(h,t,front,w,c)=>{
      for(const side of [-1,1])b('plain',centre+side*a*.5,y+rise*.5+h-t*.5,front+w*.5,
        Math.hypot(a,rise)+.059,t,w,c,0,0,-side*Math.atan2(rise,a));
    };
    rake(0,.128,v-.035,rear-v+.059,cream);
    rake(.093,.069,v-.056,rear-v+.086,clay);
    rake(-.17,.056,v-.037,.069,stone);
    if(width>4)rake(-.257,.092,v-.074,.114,'#e9e7dc');
    // Individual overlapping tiles along the red verge. The two halves
    // meet under a small cap at the apex.
    const count=Math.ceil(a/.253),slope=Math.atan2(rise,a);
    for(const side of [-1,1]){
      for(let i=0;i<count;i++){
        const t=(i+.5)/count;
        b('plain',centre+side*t*a,y+rise*(1-t)+.085,v-.048,
          Math.hypot(a,rise)/count-.014,.038,.093,i%4===1?'#a66950':'#91543d',
          0,0,-side*slope);
      }
    }
    trim(centre,y+rise+.023,v-.048,.127,.12,.165,'#984c34');
    trim(centre,y-.054,(v+rear)/2,width+.142,.105,rear-v+.149,cream);
  }
  // Two ridge caps appear at almost the same height in the street
  // photograph, offset by about one shutter and a half in projection.
  gable(-4.615,-3.54,9.21,7.08,1.51,-.791);
  gable(-4.899,-4.564,9.236,4.98,1.426);
  gable(-5.19,-4.635,2.852,2.91,.586);
  trim(0,2.636,-4.85,2.575,.174,.646,stone);
  trim(0,2.561,-4.865,2.321,.078,.592);
  trim(0,2.834,-4.753,2.84,.036,.849);

  // Reverse the horizontal order on north and west walls while keeping
  // the bottom edge at v=0 for the recessed room behind each window.
  const facing=(P,side)=>side<0?[P[1],P[0],P[3],P[2]]:P;
  function pane(u,v,y,w,h,id,side){
    const seed=1187+index*87+id;
    const tint=['#48615e','#536965','#465451','#6b7367'][seed%4];
    iron(u,y,v,w,h,.086,bronze);
    const h0=base+y+.062,h1=base+y+h-.062,a=x+u-w/2+.056,A=x+u+w/2-.056,Z=z+v+.048*side;
    const P=[[a,h0,Z],[A,h0,Z],[A,h1,Z],[a,h1,Z]];
    buf('dquPane',x,z).quad(...facing(P,side),[0,0,side],[[.002,.002],[.248,.002],[.248,.248],[.002,.248]],lin(tint),seed);
    iron(u,y,v+.066*side,.057,h,.03,bronze);
  }
  // Dark twin leaves with a grid of bronze glazing bars.
  trim(0,.07,-4.447,2.12,2.59,.197,stone);
  pane(0,-4.6,.098,1.696,2.32,39,-1);
  for(const a of [-1,1]){
    trim(a*.93,.075,-4.62,.145,2.497,.176);
    trim(a*1.182,0,-4.492,.34,9.227,.292,plaster);
    trim(a*1.041,3.33,-4.656,.065,5.873,.095);
    iron(a*.419,.135,-4.679,.034,2.235,.039,'#988869');
    iron(a*.074,1.025,-4.71,.031,.43,.073,'#bfaa81');
    iron(a*1.186,1.7,-4.7,.076,.243,.154);
    iron(a*1.186,1.788,-4.8,.125,.178,.123,'#6c7165');
    iron(a*1.186,1.966,-4.8,.167,.056,.164,bronze);
    iron(a*1.186,1.998,-4.8,.066,.08,.074,bronze);
    trim(a*4.89,0,-4.418,.358,8.802,.157);
  }
  for(const y of [.67,1.17,1.689,2.155])iron(0,y,-4.681,1.605,.039,.041,'#897551');
  trim(0,2.426,-4.623,2.114,.133,.263);
  // The small plaque is deliberately unnumbered. No unit-level match.
  iron(-1.174,1.36,-4.654,.242,.158,.03,'#305184');
  for(let j=0;j<3;j++){
    const y=j*3+.886;
    for(const side of [-1,1]){
      const u=side*3.119;
      trim(u,y-.097,-4.42,1.95,.092,.213,stone);
      trim(u,y+1.53,-4.411,2.664,.083,.193);
      pane(u,-4.41,y,1.588,1.548,j*6+side,-1);
      if(j){
        trim(u,y-.996,-4.386,1.376,.788,.111,plaster);
        for(const h of [-.988,-.292])trim(u,y+h,-4.451,1.412,.077,.083,'#e0ddd6');
        for(const a of [-1,1])trim(u+.663*a,y-.911,-4.451,.078,.619,.08,cream);
      }
      for(const hand of [-1,1]){
        const t=u+hand*1.053;
        trim(t,y,-4.39,.497,1.548,.121);
        trim(t,y+.039,-4.452,.424,1.463,.025,'#928c7d');
        for(let i=1;i<=16;i++)
          trim(t,y+i*.091,-4.479,.423,i===8?.071:.031,.049,i===8?cream:'#c3bead');
      }
      // Simpler rear and side elevations. Only the northern wall and
      // fragments of the side walls can be resolved in the photograph.
      pane(u,4.4,y,1.935,1.574,j*6+side+29,1);
      trim(u,y-.088,4.457,2.11,.112,.255,stone);
      for(const v of [-2.31,1.819]){
        trim(side*5.122,y-.079,v,.204,1.649,1.502);
        iron(side*5.231,y,v,.069,1.427,1.322,'#485550');
        const X=x+side*5.269,a=base+y+.052,A=a+1.323;
        const P=[[X,a,z+v+.611],[X,a,z+v-.611],[X,A,z+v-.611],[X,A,z+v+.611]];
        buf('dquPane',x,z).quad(...facing(P,side),[side,0,0],[[.002,.002],[.248,.002],[.248,.248],[.002,.248]],lin('#566965'),1194+index*87+42+j*5+side+(v>0?1:0));
        iron(side*5.285,y,v,.05,1.427,.044);
        trim(side*5.182,y-.101,v,.306,.08,1.612,stone);
      }
      if(j&&fits)fits.push([3,x+side*5.108,base+y,z-.24,side*Math.PI/2,1,1,[.86,.85,.81]]);
      if(!j)trim(side*5.024,0,4.406,.104,9.089,.119,'#c7c6bf');
    }
    if(j)pane(0,-4.392,y-.12,.81,1.49,20+j,-1);
    pane(0,4.396,y,.916,1.286,25+j,1);
  }
  // A second, darker reveal in the narrow central panel. Shallow
  // divisions on the transom are visible from the crossing.
  for(const y of [3.767,6.767]){
    iron(0,y+1.016,-4.462,.762,.044,.054,'#635744');
    trim(0,y+1.476,-4.463,.986,.093,.234,stone);
  }
  for(const side of [-1,1])trim(side*.708,3.244,-4.515,.543,6.032,.403,cream);
  for(const y of [3.104,8.974])trim(0,y,-4.562,2.903,.129,.379);
  hujingNorthRoof(s,base+3,{buf,lin},(mat,u,y,...args)=>b(mat,u,y+3,...args));
  if([0,2,7].includes(index)){
    // The thin open frames project above the cornice of the next two
    // buildings on the right in the street view.
    for(const u of [-3.19,.899])for(const v of [-2.873,-.276])
      iron(u,10.18,v,.071,.925,.067);
    for(const v of [-2.879,-.263])iron(-1.145,11.086,v,4.298,.074,.08);
    for(let i=0;i<=6;i++)iron(-3.188+i*.681,11.159,-1.567,.074,.062,2.822);
  }
  b('pave',0,low-base,-4.544,2.245,base-low+.067,.413,'#e5ddd0');
  const rise=Math.max(.02,(base-ground(x,z-5.39))/4);
  for(let j=0;j<3;j++){
    const v=z-4.846-.226*j,y=base-rise*j;
    const bottom=ground(x,v)-.17;
    box('pave',x,bottom,v,2.245,Math.max(.034,y-bottom),.252,'#e8e2d8');
  }
  // Close the side passage between the neighbouring buildings. Let
  // the wider breaks between each group of three remain open.
  if(index%3!==2){
    const l=x+5.076,r=hujingNorth[index+1].x-5.076,v=z-1.14;
    for(const X of [l+.055,r-.055]){
      const h=ground(X,v);
      box('plain',X,h-.18,v,.178,2.172,.198,stone);
      box('plain',X,h+1.984,v,.231,.092,.24,cream);
    }
    const y=ground(l,v),Y=ground(r,v);
    buf('walkupIron',x,z).quad([l,y-.041,v],[l,y+1.908,v],[r,Y+1.908,v],[r,Y-.041,v],
      [0,0,-1],[[0,0],[0,1],[1,1],[1,0]],lin('#393835'));
    walls.push([l,v,r,v]);
  }
  for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
  tops.push({hujingNorth:s,st:0,name:'',p,lo:base,top:base+11.32,floors:3});
}
