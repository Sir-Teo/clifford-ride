// Hongfu / Grand Tunnel, photographed just before opening in April 2017.
// Stationing is shared by the geometry, the ramp cut-outs and the rider.
import {bayStations,liningPoint,markBays} from './hongfu-bays.js';
import {tunnelFixtures} from './hongfu-fixtures.js';
import {hongfuGantry} from './hongfu-gantry.js';
import {liningMaterials,liningStrip,trackBed,roofBand,wallBand,toeBand,ledgeBand,slotBand} from './hongfu-lining.js';

const up=[0,1,0],down=[0,-1,0],white=[1,1,1];
const point=(q,o,y)=>[q.x-q.v*o,q.y+y,q.z+q.u*o];
const uv=[[0,0],[0,1],[1,1],[1,0]];
const grey=k=>[k,k,k];
function ventilator(W,q,o,compact){
  const B=W.buf('hongfuInterior',q.x,q.z),n=compact?16:24;
  const mount=(x,y,d,w,h,l,c)=>W.box('hongfuInterior',q.x+q.u*d-q.v*(o+x),q.y+y,
    q.z+q.v*d+q.u*(o+x),w,h,l,c,-q.h);
  const v=(a,r,d)=>point(q,o+r*Math.sin(a),4.18+r*Math.cos(a)).map((c,i)=>c+d*[q.u,0,q.v][i]);
  const body=(a,b,r,R,col)=>{
    for(let j=0;j<n;j++){
      const t=2*Math.PI*j/n,h=2*Math.PI*(j+1)/n;
      // Alternating pale and dark strips follow the barrel so the rolled
      // lip, interior throat and sheet metal read separately overhead.
      const k=col*(.75-.15*Math.cos(t)+.16*Math.cos(t*5)+.21*Math.sin(t*3));
      B.quad(v(t,r,a),v(h,r,a),v(h,R,b),v(t,R,b),down,uv,[k*.94,k,k*1.05]);
    }
  };
  body(-1.65,1.65,.42,.42,.4);
  body(-.31,.31,.424,.424,.47);
  const side=Math.sign(o);
  mount(side*.415,4.02,0,.137,.227,.383,'#47494e');
  mount(side*.422,4.128,0,.143,.044,.345,'#a84439');
  for(const s of [-1,1]){
    body(s*.818,s*.93,.436,.436,.16);
    body(s*.842,s*.907,.439,.439,.39);
    body(s*1.65,s*1.74,.42,.445,.86);
    body(s*1.74,s*1.74,.445,.38,.68);
    body(s*1.74,s*1.65,.38,.376,.23);
    body(s*1.65,s*1.2,.376,.36,.063);
    body(s*1.2,s*1.2,.36,0,.013);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,d=s*1.22;
      B.quad(v(a,.085,d),v(a+.34,.085,d),v(a+.6,.36,d),v(a+.24,.36,d),down,uv,grey(.095));
    }
    // Crossheads meet the bands at each end. Central hangers would
    // stop above the round barrel and leave a gap when seen from below.
    const d=s*.873;
    mount(0,4.46,d,.74,.078,.123,'#676667');
    for(const j of [-1,1]){
      mount(j*.34,4.39,d,.057,.32,.078,'#57545a');
      mount(j*.34,4.71,d,.036,.193,.051,'#aba9a4');
      mount(j*.34,4.756,d,.11,.045,.13,'#837f7a');
    }
    // Thin curved power lead over the outside shoulder of each motor.
    if(s===side)for(let k=0;k<8;k++){
      const lead=(m,delta)=>{
        const a=Math.PI*m/8;
        return v(side*(Math.PI/2-a*.7),.435+.171*Math.sin(a)+delta,-.043+.64*m/8);
      };
      B.quad(lead(k,0),lead(k,.026),lead(k+1,.026),lead(k+1,0),down,uv,grey(.039));
    }
  }
}

export function makeHongfuTunnel(W,route,compact){
  liningMaterials(W,route);
  hongfuGantry(W,route,compact);
  const {entry,exit,length,sample}=route,{box,buf,ground,lin}=W;
  const sets=new Set([0,length,entry,exit]);
  for(const {s,l} of route.parts){
    const n=Math.ceil(l/(s<entry||s>=exit?2.2:3));
    for(let i=0;i<n;i++)sets.add(s+i*l/n);
  }
  bayStations(sets);
  const lightCentre=entry+2;
  for(let s=lightCentre;s<exit;s+=8)sets.add(s);
  const stations=[...sets].sort((a,b)=>a-b).map(sample);
  function top(q,o){
    const [x,,z]=point(q,o,0);
    return ground(x,z)+1-q.y;
  }
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i],s=(a.s+b.s)/2,open=s<entry||s>=exit;
    const light=open?'white':'hongfuInterior';
    function strip(m,l,h,r,H,n,c,Y=h,V=H,scale=1){
      const B=buf(m,a.x,a.z),u=a.s*scale,v=b.s*scale;
      B.quad(liningPoint(a,l,h),liningPoint(a,r,H),liningPoint(b,r,V),liningPoint(b,l,Y),n,
        [[u,0],[u,1],[v,1],[v,0]],c);
    }
    trackBed(buf,a,b,lightCentre,open);
    const panel=liningStrip(buf,a,b,lightCentre,open);
    if(!open)panel(-2.57,4.85,2.57,4.85,down,roofBand);
    for(const j of [-1,1]){
      const normal=[j*a.v,0,-j*a.u],opposite=normal.map(v=>-v),l=j*3.2,r=j*3.6;
      // Slotted kerb, toe of the wall, narrow ledge and crown.
      panel(j*2.81,0,j*2.84,.34,normal,open?ledgeBand:toeBand);
      panel(j*2.84,.34,l,.34,up,ledgeBand);
      panel(j*2.545,.009,j*2.807,.009,up,slotBand);
      strip(light,j*2.404,.013,j*2.514,.013,up,lin('#e2e0d8'));
      if(open){
        const h=top(a,l),H=top(b,l);
        strip('plain',l,.34,l,h,normal,white,.34,H,.42);
        strip('plain',r,-.35,r,h,opposite,lin('#ece8da'),-.35,H,.42);
        strip('white',l,h,r,h,up,lin('#cbc7bc'),H,H);
        strip('metal',l-j*.01,h-.56,l-j*.01,h-.52,normal,lin('#8a857b'),H-.56,H-.52);
        // A narrow fillet joins the sloping outside face to the adjacent road.
        strip('white',r,h-1.025,j*4.1,h-1.025,up,lin('#a8a49e'),H-1.025,H-1.025);
        if(s<entry)for(const y of [.14,.32])
          strip('metal',j*3.4,h+y,j*3.4,h+y+.047,normal,lin('#476463'),H+y,H+y+.047);
      }else{
        panel(l,.33,l,4.37,normal,wallBand);
        // A chamfer returns to the ceiling above the lighting rails.
        strip(light,l,4.37,j*2.57,4.85,down,lin('#38373a'));
        strip(light,j*2.11,4.715,j*2.11,4.85,normal,lin('#29282a'));
        strip(light,j*2.11,4.715,j*2.19,4.715,down,lin('#333337'));
        if(j===1){
          // The cable tray is on the outer wall of the turn.
          strip(light,3.16,4.01,2.904,4.01,down,lin('#28292d'));
          strip(light,2.904,4.01,2.904,4.18,normal,lin('#424245'));
          strip(light,2.898,4.08,2.898,4.116,normal,lin('#565556'));
          strip(light,2.898,4.135,2.898,4.15,normal,lin('#242327'));
        }
      }
    }
    strip(light,-.065,.018,.065,.018,up,lin('#edeadf'));
  }

  // Close both exposed ends of each parapet. Cut mesh edges and the
  // road centre coincide but crossfall can leave a slit at the lip.
  for(const s of [0,length]){
    const q=sample(s),dir=s?-1:1;
    for(const j of [-1,1]){
      const a=j*3.2,b=j*3.6,H=top(q,a);
      buf('white',q.x,q.z).quad(point(q,a,-.23),point(q,a,H),
        point(q,b,H),point(q,b,-.23),[-dir*q.u,0,-dir*q.v],uv,lin('#d8d6cf'));
    }
    buf('white',q.x,q.z).quad(point(q,-3.26,-.3),point(q,3.26,-.3),
      point(q,3.26,0),point(q,-3.26,0),[dir*q.u,0,dir*q.v],uv,lin('#77746e'));
  }

  // The portal face follows the shallow arch over the five light housings.
  for(const s of [entry,exit]){
    const q=sample(s),j=s===entry?-1:1;
    // The lip must overlap the sloping returns at both outside corners.
    // Otherwise the last 25 cm of the lining can show sky from below.
    const arch=o=>Math.min(4.85-.35*(o/3.6)**2,4.85-.48*(Math.abs(o)-2.57)/.63);
    for(let i=0;i<16;i++){
      const a=-3.6+i*.45,b=a+.45,h=top(q,a),H=top(q,b);
      buf('white',q.x,q.z).quad(point(q,a,arch(a)),point(q,b,arch(b)),
        point(q,b,H),point(q,a,h),[q.u*j,0,q.v*j],uv,lin('#f8f7f0'));
    }
  }
  // Roadside rumble markings, skewed towards the direction of travel.
  const bar=(s,l,r,w,skew=0,colour='#f4f2e6')=>{
    const a=sample(s),b=sample(s+w),c=sample(s+skew),d=sample(s+skew+w);
    buf(s<entry?'white':'hongfuInterior',a.x,a.z).quad(point(a,l,.027),point(b,l,.027),
      point(d,r,.027),point(c,r,.027),up,uv,lin(colour));
  };
  for(let s=1;s<entry+147;s+=1.64)for(const j of [-1,1]){
    bar(s,.127*j,.332*j,.68,.165);
    bar(s,2.088*j,2.35*j,.68,-.165);
  }
  for(const [s,n] of [[9,2],[32,2],[53,3],[70,3],[85,4],[114,3],[151,4],[178,4],[200,3]]){
    for(let i=0;i<n;i++)for(const j of [-1,1]){
      // Thin break in the transverse paint in the middle of each lane.
      bar(s+.41*i,.383*j,1.19*j,.205);
      bar(s+.41*i,1.214*j,2.036*j,.205);
    }
  }
  markBays(W,route,bar);
  // Rust-red rectangular access hatch beside the last approach drain.
  const hatch=sample(entry-5.1);
  box('metal',...point(hatch,2.538,.012),.503,.024,1.283,'#893931',-hatch.h,Math.atan(-.05));
  for(const s of [entry-1.3,exit+.8]){
    bar(s,-2.83,2.83,.43,0,'#3e3e3f');
    const q=sample(s+.21),slope=Math.atan((sample(s+.43).y-sample(s).y)/.43);
    for(let o=-2.8;o<2.83;o+=.096)
      box('metal',...point(q,o,.035),.034,.012,.41,'#999690',-q.h,slope);
  }
  for(let s=0;s<entry;s+=2.8){
    const q=sample(s);
    for(const j of [-1,1])box('metal',...point(q,j*3.4,top(q,j*3.2)+.18),.055,.43,.052,'#475b5a',-q.h);
  }
  tunnelFixtures(W,route);
  // Fan pairs over the straight appear near z −714, −924 and −1045
  // in the December 2022 survey. None hangs over the hatched mouths.
  for(const s of [entry+59,entry+224,entry+434,entry+555])
    for(const o of [-.86,.86])ventilator(W,sample(s),o,compact);
}
