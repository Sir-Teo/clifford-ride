// A white Mercedes-Benz GLC 350 with the sloping roof and rear quarter
// window of the GLC Coupé. Dimensions are in metres, forward along +Z.
import * as T from './lib/three.module.min.js';
import {glcWheels} from './glc-wheels.js';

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
    oval(0,.347,z*.974,.812,.117,.103,'paint');
    oval(0,.266,z*.97,.765,.078,.112,'dark');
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
  // Rear lamps round the tail corners. Fine horizontal LED bands sit
  // within a deeper ruby lens. The pale lower edge carries twin exhausts.
  oval(0,1.044,-2.256,.728,.033,.128,'paint');
  pad(0,.614,-2.365,.481,.164,.016,'dark');
  pad(0,.614,-2.376,.447,.129,.009,'plate');
  pad(0,.739,-2.369,.64,.019,.028,'chrome');
  emblem(.928,-2.374,.069);
  pad(0,.465,2.426,.442,.125,.015,'plate');
  for(const s of [-1,1]){
    const tail=t=>[s*(.322+.574*t),.885+.048*t-.035*Math.sin(pi*t),-2.37+.254*t**3];
    const f=t=>[s*(.476+.409*t),.754+.077*t,2.366-.282*t**2];
    line(sequence(13,tail),.073,'red');
    line(sequence(13,f),.072,'glass');
    for(const h of [-.022,.022])
      line(sequence(14,t=>{const [x,y,z]=tail(t);return [x+.045*s*t,y+h,z-.067+.02*t]}),.01,'amber');
    line(sequence(13,t=>{const [x,y,z]=f(t);return [x+s*t*.034,y+.042,z+.055]}),.012,'lamp');
    for(const t of [.28,.63]){
      const [x,y,z]=f(t);
      oval(x,y,z+.058,.044,.035,.025,'lamp');
    }
    oval(.575*s,.286,-2.368,.133,.052,.024,'chrome');
    oval(.575*s,.286,-2.381,.104,.034,.024,'black');
    oval(.691*s,.452,-2.318,.115,.013,.027,'red');
    line([[.61*s,.348,2.342],[.72*s,.382,2.275],[.78*s,.426,2.232]],.066,'black');
  }
  // Rear wiper, narrow third brake lamp and rooftop fin.
  line([[0,1.182,-1.952],[.237,1.212,-1.915],[.517,1.226,-1.87]],.01,'rubber');
  pad(0,1.549,-1.063,.487,.015,.026,'red');
  oval(0,1.587,-.859,.032,.082,.105,'paint');
  glcWheels(add);
}
