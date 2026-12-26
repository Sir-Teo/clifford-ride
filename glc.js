// A white Mercedes-Benz GLC 350 with the sloping roof and rear quarter
// window of the GLC Coupé. Dimensions are in metres, forward along +Z.
import * as T from './lib/three.module.min.js';
import {glcWheels} from './glc-wheels.js';
import {rearBadge,plateCaps} from './rear-trim.js';

export function glc350(add){
  const V=(x,y,z)=>new T.Vector3(x,y,z),pi=Math.PI;
  const pad=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),c);
  const oval=(x,y,z,w,h,d,c)=>add(new T.SphereGeometry(1,24,12).scale(w,h,d).translate(x,y,z),c);
  function line(pts,r,c){
    const path=new T.CatmullRomCurve3(pts.map(q=>V(...q)));
    add(new T.TubeGeometry(path,Math.max(3,2*pts.length),r,6),c);
  }
  function skin(m,n,point,c){
    const pos=[],idx=[],geo=new T.BufferGeometry();
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      pos.push(...point(i/m,j/n));
      const k=j*(m+1)+i;
      if(i&&j)idx.push(k-m-2,k-m-1,k,k-m-2,k,k-1);
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setIndex(idx);geo.computeVertexNormals();add(geo,c);
  }
  const sequence=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const lerp=(a,b,t)=>a+t*(b-a);
  function sample(key,z){
    const i=key.findIndex(a=>a[0]>=z);
    if(i<=0)return key[i<0?key.length-1:0].slice(1);
    const a=key[i-1],b=key[i];
    return a.slice(1).map((q,j)=>lerp(q,b[j+1],(z-a[0])/(b[0]-a[0])));
  }
  // Stations from the rear hatch crease to the nose. Shoulder width,
  // belt height and crown of the bonnet vary independently.
  const stations=[[-2.36,.595,.93,1.017],[-2.315,.76,1.002,1.046],[-2.17,.89,1.03,1.095],
    [-1.87,.936,1.036,1.115],[-1.46,.951,1.026,1.098],[-.76,.932,.998,1.07],
    [.34,.916,.974,1.026],[1.07,.934,.957,1.032],[1.48,.946,.925,1.015],
    [1.95,.912,.884,.977],[2.20,.844,.845,.93],[2.312,.701,.789,.884],[2.36,.51,.759,.859]];
  const wheel=1.4365;
  const arch=z=>{
    const d=Math.abs(Math.abs(z)-wheel);
    return d<.424?.372+Math.sqrt(.424**2-d*d):.23+.066*(Math.abs(z)>1.95);
  };
  const sideAt=(z,y)=>{
    const [w,h]=sample(stations,z);
    return w-.046*(1-Math.min(1,y/.57))+.008*Math.sin(9*y)-.02*Math.exp(-(((y-h+.071)/.046)**2));
  };
  // Recess the floor between the axles, above the bottom of the sills.
  pad(0,.271,0,1.35,.108,3.96,'rubber');
  for(const side of [-1,1]){
    const at=(z,y,offset=0)=>[side*(sideAt(z,y)+offset),y,z];
    skin(144,12,(u,v)=>{
      const z=lerp(-2.36,2.36,u),h=sample(stations,z)[1];
      return at(z,lerp(arch(z),h,v));
    },'paint');
    skin(144,12,(u,v)=>{
      const z=lerp(-2.36,2.36,u),[w,h,H]=sample(stations,z);
      const a=v*pi/2;
      return [side*sideAt(z,h)*Math.cos(a),h+(H-h)*Math.sin(a),z];
    },'paint');
    for(const end of [-wheel,wheel]){
      const arc=r=>sequence(38,t=>at(end+Math.cos(pi*t)*r,.372+r*Math.sin(pi*t),.009));
      const a=arc(.432);
      a.unshift(at(end+.432,.255));a.push(at(end-.432,.254));
      line(a,.031,'dark');
      line(arc(.459),.012,'paint');
      skin(40,1,(u,v)=>{
        const z=end+Math.cos(u*pi)*.421;
        return at(z,.372+.421*Math.sin(u*pi),-.219*v);
      },'rubber');
    }
    pad(side*.894,.261,0,.089,.112,2.023,'dark');
    pad(side*.941,.274,0,.009,.028,1.945,'chrome');
    line(sequence(28,t=>{const z=lerp(-1.94,1.99,t);return at(z,sample(stations,z)[1]-.054,.005)}),.009,'paint');
    for(const [a,b,c] of [[-1.54,-1.218,-.97],[-.286,-.314,-.33],[1.016,.948,.895]]){
      const low=a<-1?.74:.31;
      line([at(a,sample(stations,a)[1],.005),at(b,.876,.003),at(c,low,.006)],.004,'dark');
    }
    for(const z of [-1.045,.012]){
      const Y=sample(stations,z)[1]-.126;
      oval(...at(z,Y,.006),.024,.027,.116,'dark');
      oval(...at(z,Y+.004,.023),.026,.018,.104,'chrome');
    }
  }
  // Coupe greenhouse. The outer boundary is shared by the C pillars,
  // the privacy glass and the bright trim surrounding both side windows.
  const roof=[[-2.135,.79,1.096,1.105],[-1.94,.806,1.14,1.185],
    [-1.465,.785,1.364,1.452],[-1.092,.717,1.493,1.559],[-.674,.685,1.552,1.612],
    [-.265,.68,1.557,1.618],[.19,.691,1.526,1.598],[.455,.711,1.468,1.545],
    [.734,.764,1.322,1.411],[1.175,.842,1.012,1.043]];
  function cap(z,t){
    const [w,h,H]=sample(roof,z);
    return [w*t,H-(H-h)*Math.abs(t)**2.3,z];
  }
  function flank(z,t,side,lift=0){
    const [w,h]=sample(roof,z),[W,L]=sample(stations,z);
    return [side*(lerp(W-.04,w,t)+.017*Math.sin(t*pi)+lift),lerp(L+.026,h,t),z];
  }
  for(const [a,b,c] of [[-2.135,-1.97,'paint'],[-1.97,-1.016,'glass'],[-1.016,.392,'paint'],[.392,1.175,'glass']]){
    skin(26,12,(u,v)=>cap(lerp(a,b,u),v*2-1),c);
    if(c==='glass')for(const sign of [-1,1])line(sequence(16,u=>cap(lerp(a,b,u),sign)),.031,'paint');
  }
  skin(14,8,(u,v)=>{
    const [x,y,z]=cap(lerp(-.825,.315,u),lerp(-.825,.825,v));
    return [x,y+.004,z];
  },'glass');
  for(const side of [-1,1]){
    skin(66,8,(u,v)=>flank(lerp(-2.135,1.175,u),v,side),'paint');
    const windowEdge=(t,h)=>{
      const z=lerp(-1.629+.32*h,1.065-.694*h,t);
      const b=.085+.233*(1-t)**5+.054*t;
      return flank(z,lerp(b,.939,h),side,.012);
    };
    skin(54,8,windowEdge,'glass');
    for(const h of [0,1])line(sequence(38,t=>windowEdge(t,h)),.014,'chrome');
    for(const t of [0,1])line(sequence(7,h=>windowEdge(t,h)),.015,'chrome');
    for(const [z0,z1,w] of [[-.31,-.233,.061],[-1.185,-1.035,.026]]){
      skin(3,7,(u,v)=>flank(lerp(z0,z1,v)+w*(2*u-1),lerp(.128,.955,v),side,.019),'black');
    }
    line([[side*.84,1.06,.854],[side*.946,1.083,.782],[side*1.008,1.11,.762]],.026,'black');
    oval(side*.996,1.146,.759,.116,.069,.095,'paint');
    oval(side*1.009,1.139,.701,.101,.055,.048,'glass');
    oval(side*1.021,1.128,.827,.085,.008,.027,'lamp');
  }
  // Front valance, lower intakes, twin bars and the central roundel.
  for(const s of [-1,1]){
    const z=s*2.36;
    const [,h,H]=sample(stations,z);
    const bumper=(u,t)=>{
      const crown=h+(H-h)*Math.sqrt(Math.max(0,1-u*u));
      const y=lerp(arch(z),crown,t);
      return [u*sideAt(z,Math.min(y,h)),y,z];
    };
    skin(48,14,(u,t)=>bumper(u*2-1,t),'paint');
    skin(12,22,(u,t)=>{
      const a=s*lerp(1.89,2.36,t);
      return [(2*u-1)*sideAt(a,arch(a)),arch(a),a];
    },'dark');
    if(s>0){
      oval(0,.347,z*.974,.812,.117,.103,'paint');
      oval(0,.266,z*.97,.765,.078,.112,'dark');
    }
  }
  oval(0,.605,2.363,.584,.242,.038,'chrome');
  oval(0,.605,2.37,.565,.222,.039,'dark');
  for(const y of [.548,.654])pad(0,y,2.41,1.066,.027,.014,'chrome');
  for(let i=-6;i<=6;i++)pad(i*.064,.316,2.37,.018,.1,.02,'black');
  const emblem=(y,z,r)=>{
    const sign=Math.sign(z);
    add(new T.TorusGeometry(r,.085*r,8,48).translate(0,y,z),'chrome');
    for(let j=0;j<3;j++){
      const q=j*2*pi/3;
      const spoke=new T.ConeGeometry(.124*r,r,6);
      add(spoke.translate(0,r/2,0).rotateZ(q).translate(0,y,z+.004*sign),'chrome');
    }
  };
  oval(0,.612,2.422,.143,.143,.018,'black');
  emblem(.612,2.45,.124);
  // Follow the lens around the tail corner. Each station sets the position
  // of the outer glass, bottom and top edges. Sink both tips under the paint.
  const cuts=[[.325,-2.353,.891,.927],[.342,-2.384,.878,.948],
    [.36,-2.396,.855,.963],[.414,-2.399,.825,.966],[.505,-2.399,.82,.966],
    [.587,-2.397,.815,.965],[.635,-2.386,.803,.964],[.73,-2.36,.799,.962],
    [.765,-2.349,.803,.96],[.818,-2.306,.818,.958],[.88,-2.227,.836,.956],
    [.9,-2.167,.85,.955],[.916,-2.101,.873,.955],[.923,-2.05,.91,.949],
    [.885,-2.037,.922,.94]];
  // Add a cubic midpoint to every span. Both the surround and the inset
  // strips follow these samples, including the turn onto the rear wing.
  const lens=cuts.flatMap((p,i)=>{
    if(i===cuts.length-1)return [p];
    const a=cuts[i-1]??p,q=cuts[i+1],b=cuts[i+2]??q;
    return [p,p.map((v,j)=>(9*(v+q[j])-a[j]-b[j])/16)];
  });
  function rearLamp(s){
    const at=(i,t,d)=>{
      const [x,z,lo,hi]=lens[i];
      const [a,b]=lens[Math.max(0,i-1)],[A,B]=lens[Math.min(lens.length-1,i+1)];
      const k=d/Math.hypot(A-a,B-b);
      return [s*(x+k*(B-b)),lerp(lo,hi,t),z-k*(A-a)];
    };
    const rim=[[0,-.045],[0,-.01],[.06,-.003],[.26,0],[.62,.002],[.94,-.002],[1,-.009],[1,-.045]];
    skin(lens.length-1,rim.length-1,(u,v)=>
      at(Math.round(u*(lens.length-1)),...rim[Math.round(v*(rim.length-1))]),'red');
    // Taper both light guides and the pale reversing strip into the ends.
    for(const [h,width,n,finish] of [[.18,.036,24,'amber'],[.8,.036,24,'amber'],[.49,.064,20,'lamp']]){
      skin(n,1,(u,v)=>at(2+Math.round(u*n),
        h+(2*v-1)*width*(.25+.75*Math.sin(u*pi)),.0038),finish);
    }
    line([[.587*s,.797,-2.36],...sequence(5,t=>at(10,t,.005)),[.587*s,.966,-2.354]],.003,'dark');
  }
  oval(0,1.044,-2.256,.728,.033,.128,'paint');
  emblem(.928,-2.374,.069);
  // On the C253 the script sits below the left lens. The plate belongs
  // in the lower valance, leaving a continuous shut line across the lid.
  rearBadge(add,'GLC 350',.409,.727,-2.36,.248,.028);
  const corner=s=>sequence(6,t=>[s*(.444+.144*Math.cos(t*pi/2)),
    .797-.142*Math.sin(t*pi/2),-2.361]);
  line([...corner(1),[0,.654,-2.361],...corner(-1).reverse()],.0025,'dark');
  const apron=[[0,.542,.197,-2.398],[.326,.542,.201,-2.398],[.412,.527,.206,-2.396],
    [.464,.483,.21,-2.385],[.541,.391,.213,-2.369],[.613,.372,.219,-2.358],
    [.746,.371,.245,-2.333],[.821,.389,.3,-2.261]];
  pad(0,.407,-2.4,.483,.164,.016,'black');
  pad(0,.407,-2.412,.447,.129,.009,'plate');
  plateCaps(add,.407,-2.4165);
  pad(0,.499,-2.407,.496,.022,.027,'dark');
  pad(0,.465,2.426,.442,.125,.015,'plate');
  for(const s of [-1,1]){
    skin(apron.length-1,4,(u,v)=>{
      const [x,top,bottom,z]=apron[Math.round(u*(apron.length-1))];
      const [height,depth]=[[bottom,.099],[bottom+.02,0],[top-.018,0],[top,.007],[top,.087]][4*v];
      return [x*s,height,z+depth];
    },'dark');
    pad(.124*s,.487,-2.412,.079,.007,.009,'lamp');
    rearLamp(s);
    const f=t=>[s*(.476+.409*t),.754+.077*t,2.366-.282*t**2];
    line(sequence(13,f),.072,'glass');
    line(sequence(13,t=>{const [x,y,z]=f(t);return [x+s*t*.034,y+.042,z+.055]}),.012,'lamp');
    for(const t of [.28,.63]){
      const [x,y,z]=f(t);
      oval(x,y,z+.058,.044,.035,.025,'lamp');
    }
    oval(.575*s,.286,-2.368,.133,.052,.024,'chrome');
    oval(.575*s,.286,-2.381,.104,.034,.024,'black');
    add(new T.SphereGeometry(1,12,6).scale(.093,.013,.011).rotateY(-s*.271)
      .translate(.672*s,.452,-2.342),'red');
    line([[.61*s,.348,2.342],[.72*s,.382,2.275],[.78*s,.426,2.232]],.066,'black');
  }
  // Rear wiper, narrow third brake lamp and rooftop fin.
  line([[0,1.182,-1.952],[.237,1.212,-1.915],[.517,1.226,-1.87]],.01,'rubber');
  pad(0,1.549,-1.063,.487,.015,.026,'red');
  oval(0,1.587,-.859,.032,.082,.105,'paint');
  glcWheels(add);
}
