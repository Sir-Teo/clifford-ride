// Parked two-wheelers in the planted court by the southern school zebra.
// The 2017 street panoramas show the colours and accessories. The counts,
// headings and spacing fit the two available half-bays in academy-front.
import * as T from './lib/three.module.min.js';
import {clippedHedge} from './street-hedge.js';

const rubber='#202124',saddle='#332e30',alloy='#bec5c8',frame='#424550',
  red='#bd2330',amber='#efa036',ivory='#efeee5',sky='#c0d9ed',pi=Math.PI;
const parked=[
  // x, z, yaw, paint, accessories
  [248.08,-102.76,1.42,'#d287aa',{case:ivory}],
  [250.41,-102.76,1.68,'#303e4d',{case:'#592736'}],
  [248.02,-103.59,1.69,'#2f9acf',{bike:true}],
  [249.49,-104.42,1.48,'#8e2733',{helmet:true}],
  [248.10,-95.42,1.37,'#283142',{}],
  [250.36,-95.49,1.57,'#494950',{case:'#333135'}],
  [249.48,-94.61,1.71,'#8d3340',{shade:true}],
  [249.14,-93.76,1.48,'#932236',{case:ivory}]
];

function wheels(r,t){
  return {r,t,tyre:new T.TorusGeometry(r-t,t,6,20),rim:new T.TorusGeometry(r-2*t,.012,4,20)};
}

function cycle(W,[x,z,yaw,paint,options],parts){
  const {bike}=options,c=Math.cos(yaw),s=Math.sin(yaw),axle=bike?.534:.594;
  const floor=v=>W.ground(x+s*v,z+c*v)+(options.lift??.143);
  const base=(floor(axle)+floor(-axle))*.5,slope=(floor(axle)-floor(-axle))/(2*axle);
  // Both tyres touch the sloping grass blocks. u is lateral, v is forward.
  const p=(u,h,v)=>[x+c*u+s*v,base+h+slope*v,z-s*u+c*v];
  const rod=(a,b,w,colour,d=w)=>W.beam('metal',W.V(...p(...a)),W.V(...p(...b)),w,d,colour);
  const box=(u,h,v,w,H,l,col)=>W.box('metal',...p(u,h,v),w,H,l,col,yaw);
  const shape=(geom,u,h,v,col,rotate=0,roll=0,scale)=>
    W.put('metal',geom,W.at(...p(u,h,v),yaw+rotate,0,roll,scale),col);
  const {ball,lamp,hub}=parts;
  const oval=(u,h,v,w,H,l,col)=>shape(w<.08?lamp:ball,u,h,v,col,0,0,[w,H,l]);
  const disc=(h,v,r,len,col)=>shape(hub,0,h,v,col,0,pi/2,[r,len,r]);

  // Form the panels between rounded sections. Each row sets the height,
  // centre along the frame, two radii and paint of the band below it.
  function panels(rows,facets=12){
    const out=W.buf('metal',x,z);
    for(let i=1;i<rows.length;i++){
      const [h,v,w,l,col]=rows[i],[h0,v0,w0,l0]=rows[i-1],start=out.nv,colour=W.lin(col);
      for(let j=0;j<facets;j++){
        const a=j*2*pi/facets,sn=Math.sin(a),cs=Math.cos(a);
        const u0=sn*w0,z0=v0+cs*l0,u=sn*w,Z=v+cs*l;
        // Smooth around each ring and crease only where two bands meet.
        const n=W.V(cs*(w+w0),0,-sn*(l+l0)).cross(W.V(u-u0,h-h0,Z-z0)).normalize();
        const normal=[c*n.x+s*n.z,n.y,c*n.z-s*n.x];
        out.v(...p(u0,h0,z0),...normal,0,0,...colour);
        out.v(...p(u,h,Z),...normal,0,0,...colour);
      }
      for(let j=0;j<facets;j++){
        const A=start+2*j,B=start+2*((j+1)%facets);
        out.tri(A,B,B+1);out.tri(A,B+1,A+1);
      }
    }
    for(const side of [-1,1]){
      const [h,v,w,l,col]=side>0?rows.at(-1):rows[0];
      const start=out.nv,colour=W.lin(col??rows[1][4]);
      for(let j=0;j<facets;j++){
        const a=j*side*2*pi/facets;
        out.v(...p(w*Math.sin(a),h,v+l*Math.cos(a)),0,side,0,0,0,...colour);
        if(j>1)out.tri(start,start+j-1,start+j);
      }
    }
  }

  const {r,t,tyre,rim}=bike?parts.bicycle:parts.scooter,spokes=bike?8:4;
  for(const end of [-1,1]){
    const v=axle*end;
    shape(tyre,0,r,v,rubber,pi/2);
    shape(rim,0,r,v,alloy,pi/2);
    disc(r,v,bike?.033:.087,bike?.094:.138,frame);
    disc(r,v,bike?.016:.037,bike?.136:.169,alloy);
    for(let i=0;i<spokes;i++){
      const a=pi*i/spokes,A=(r-2*t)*Math.cos(a),B=(r-2*t)*Math.sin(a);
      rod([0,r+A,v+B],[0,r-A,v-B],bike?.006:.02,alloy);
    }
    for(const d of [-1,1]){
      const u=d*(bike?.06:.08);
      rod([u,r,v],[u,bike?.72:.595,end*(bike?.429:.496)],bike?.022:.044,alloy);
      if(end<0)rod([u,r,v],[u*.65,.29,-.079],bike?.021:.059,frame);
    }
    const guard=a=>[0,r+(r+.047)*Math.cos(a),v+(r+.047)*Math.sin(a)];
    for(let i=-3;i<3;i++)rod(guard(i*.35),guard((i+1)*.35),bike?.055:.142,bike?alloy:paint,.025);
  }

  rod([-.032,.274,-.163],[-.194,.01,-.228],.02,frame);
  if(bike){
    rod([0,.28,-.079],[0,.878,-.229],.042,paint);
    rod([0,.28,-.079],[0,.359,.22],.055,paint);
    rod([0,.359,.22],[0,.691,.437],.055,paint);
    rod([0,.626,.459],[0,1.034,.35],.035,alloy);
    oval(0,.887,-.206,.101,.043,.155,saddle);
    box(0,.704,-.543,.184,.026,.381,frame);
    disc(.286,-.079,.079,.023,alloy);
    for(const d of [-1,1]){
      rod([.06*d,.286,-.079],[.06*d,.286,-.079+.149*d],.019,alloy);
      box(.107*d,.274,-.079+.149*d,.094,.028,.065,rubber);
      rod([0,1.012,.352],[.245*d,1.076,.307],.022,alloy);
      rod([.231*d,1.075,.325],[.254*d,1.071,.215],.035,rubber);
    }
    // Light wire basket in front of the handlebars.
    box(0,.714,.551,.264,.021,.206,frame);
    for(const d of [-1,1]){
      for(const h of [.803,.908]){
        box(.13*d,h,.551,.012,.012,.214,frame);
        box(0,h,.551+.101*d,.251,.012,.012,frame);
      }
      for(let i=-2;i<=2;i++){
        box(i*.064,.729,.551+.1*d,.008,.182,.008,frame);
        if(Math.abs(i)<2)box(.127*d,.729,.551+i*.05,.008,.182,.008,frame);
      }
    }
  }else{
    panels([[.171,.029,.113,.449],[.231,.029,.187,.493,paint],[.285,.029,.185,.51,rubber],
      [.288,.029,.005,.036,rubber]]);
    panels([[.307,-.242,.131,.466],[.448,-.353,.225,.45,paint],[.53,-.371,.222,.441,paint],
      [.56,-.371,.216,.428,alloy],[.662,-.345,.173,.386,paint],[.664,-.33,.02,.04,frame]]);
    panels([[.621,-.345,.153,.338],[.674,-.345,.189,.371,frame],[.743,-.36,.174,.349,saddle],
      [.772,-.37,.122,.271,saddle],[.78,-.37,.005,.015,saddle]]);
    panels([[.248,.344,.154,.167],[.56,.466,.212,.147,paint],[.723,.467,.192,.159,paint],
      [.841,.427,.09,.089,paint],[.943,.42,.058,.061,alloy]]);
    oval(0,.933,.426,.169,.092,.115,paint);
    oval(0,.94,.508,.107,.069,.053,ivory);
    for(const d of [-1,1]){
      rod([0,.945,.433],[d*.257,.948,.367],.028,alloy);
      rod([d*.224,.95,.373],[d*.337,.952,.335],.043,rubber);
      rod([d*.161,.952,.412],[d*.253,1.135,.437],.015,alloy);
      oval(d*.259,1.145,.438,.074,.054,.033,frame);
      oval(d*.259,1.145,.415,.068,.046,.019,sky);
      oval(d*.154,.68,.552,.036,.05,.025,amber);
      oval(d*.114,.516,-.74,.033,.032,.03,amber);
      rod([d*.116,.621,-.604],[d*.14,.719,-.801],.026,alloy);
    }
    for(const d of [-1,1])box(d*.14,.71,-.796,.026,.04,.182,alloy);
    for(let i=0;i<4;i++)box(0,.714,-.865+i*.048,.276,.029,.022,alloy);
    oval(0,.582,-.779,.099,.047,.043,red);
    box(0,.325,-.844,.175,.108,.024,frame);
    box(0,.338,-.858,.156,.084,.01,options.case?amber:ivory);
    if(options.case){
      panels([[.743,-.793,.149,.118],[.856,-.793,.219,.166,options.case],
        [.874,-.793,.221,.164,frame],[.945,-.793,.203,.147,options.case],
        [.991,-.793,.129,.099,options.case],[.996,-.793,.005,.004,options.case]]);
      oval(0,.905,-.942,.118,.024,.02,red);
      box(0,.843,-.961,.032,.038,.009,frame);
    }
    if(options.helmet){
      oval(-.243,1.144,.422,.146,.153,.164,'#f6bc37');
      oval(-.243,1.127,.343,.144,.072,.113,frame);
    }
    if(options.shade)parasol(W,p,rod,oval,x,z);
  }
  const width=bike?.44:.586,length=bike?1.70:1.82;
  W.solid(x,z,Math.abs(s)*length+Math.abs(c)*width,Math.abs(c)*length+Math.abs(s)*width);
}

function parasol(W,p,rod,oval,x,z){
  const cloth=W.buf('white',x,z);
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  // Blue fabric stretched across eight ribs on a tilted handlebar stem.
  const point=(a,r,h)=>[r*Math.sin(a),h+.28*r*Math.cos(a),.047+r*Math.cos(a)];
  const centre=point(0,0,1.932);
  rod([0,.955,.403],centre,.037,alloy);
  for(let i=0;i<8;i++){
    const a=i*pi/4,b=a+pi/4,col=W.lin(i%2?'#31539b':'#254384');
    const A=point(a,.405,1.887),B=point(b,.405,1.887);
    const C=point(a,.744,1.69),D=point(b,.744,1.69);
    rod(centre,A,.011,frame);rod(A,C,.011,frame);
    rod([0,1.543,.191],A,.009,alloy);
    for(const corners of [[point(a,.012,1.932),point(b,.012,1.932),B,A],[A,B,D,C]]){
      const q=corners.map(v=>p(...v));
      const n=W.V(...q[3]).sub(W.V(...q[0])).cross(W.V(...q[1]).sub(W.V(...q[0]))).normalize();
      // Reverse the perimeter for the sunlit side, keeping the ribs below.
      cloth.quad(...q.reverse(),n.toArray(),uv,col);
      cloth.quad(...q.reverse(),n.negate().toArray(),uv,col,undefined,[.63,.63,.63,.63]);
    }
  }
  oval(0,1.94,.047,.035,.052,.035,frame);
}

// Any other row of parked scooters and bicycles, in the same form as above.
export function parkedCycles(W,list){
  // Share only during the bake. Small mirrors and signals need fewer rings.
  const parts={ball:new T.SphereGeometry(1,10,6),lamp:new T.SphereGeometry(1,8,4),
    hub:new T.CylinderGeometry(1,1,1,10),scooter:wheels(.226,.055),bicycle:wheels(.315,.022)};
  for(const item of list)cycle(W,item,parts);
}

export function schoolScooterBays(W){
  parkedCycles(W,parked);
  clippedHedge(W,()=>253.79,-106.74,-50.26,.69,.66,[.542,.765,.44]);
}
