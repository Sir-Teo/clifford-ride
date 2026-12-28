// Short blue tipper parked facing the pool on 山泉居's diagonal.
// Build in metres along the slope. The cab faces decreasing station.
import {heading} from './shan-steps-plan.js';
const blue='#155796',edge='#3472a8',bed='#205184',tyre='#272625',frame='#423b33',
  rust='#785341',steel='#91989c',chrome='#c9c7bc',glass='#243541',lamp='#e5dab5';
const u=Math.cos(heading),v=-Math.sin(heading);
export const truckD=24.99,truckT=4.286,axles=[-1.872,1.556];

export function makeTipper({h,xyz,wall,box,buf,lin}){
  const D=truckD,T=truckT,[front,rear]=axles;
  const road=(s,t)=>h(D+s,T+t)+.142;
  const pitch=(road(rear,0)-road(front,0))/(rear-front);
  const bank=(road(0,.86)-road(0,-.86))/1.72;
  const height=(s,t)=>road(front,0)+(s-front)*pitch+t*bank;
  const point=(s,t,y)=>xyz(D+s,T+t,height(s,t)+y);
  const part=(s,t,y,w,d,H,c,m='metal')=>box(m,...point(s,t,y),w,H,d,c,heading,-bank,pitch);
  const [X,,Z]=point(0,0,0),B=buf('metal',X,Z);
  function face(points,n,c){
    const p=points.map(q=>point(...q)),[a,b,,d]=p;
    const [l,m,w]=b.map((x,i)=>x-a[i]),[i,j,k]=d.map((x,i)=>x-a[i]);
    const normal=[m*k-w*j,w*i-l*k,l*j-m*i],len=Math.hypot(...normal);
    const [x,y,z]=n,dot=normal[0]*(x*u-z*v)+normal[1]*y+normal[2]*(x*v+z*u);
    if(dot<0)p.reverse();
    B.quad(...p,normal.map(t=>t*(dot<0?-1:1)/len),[[0,0],[1,0],[1,1],[0,1]],lin(c));
  }
  for(const side of [-1,1]){
    wall(D-2.74,T+side*1.013,D+2.9,T+side*1.013);
    wall(D+(side>0?2.9:-2.74),T-1.013,D+(side>0?2.9:-2.74),T+1.013);
  }
  // Two chassis rails and the hydraulic cradle below the open box.
  for(const side of [-1,1]){
    part(.28,side*.51,.453,4.98,.128,.27,frame);
    part(.27,side*.814,.404,1.78,.063,.087,rust);
    part(.27,side*.814,.662,1.78,.061,.062,frame);
    for(const d of [-.545,.898])part(d,side*.814,.38,.05,.067,.47,frame);
  }
  for(const d of [front,rear]){
    part(d,0,.32,.156,1.84,.16,frame);
    part(d,0,.241,.365,.49,.317,frame);
  }
  part(.086,0,.746,1.95,1.59,.182,frame);
  part(.937,0,.935,3.885,2.012,.132,bed);
  part(.937,0,1.067,3.783,1.943,.04,'#6b5645');
  part(-1.048,0,1.023,.089,2.018,1.456,bed);
  part(-1.146,0,2.465,.281,2.02,.072,edge);
  part(2.851,0,1.045,.075,2.024,.678,bed);
  for(const t of [-.958,-.51,0,.51,.958])part(2.899,t,1.11,.038,.056,.54,blue);
  for(const y of [1.056,1.664])part(2.899,0,y,.045,2.08,.065,rust);
  part(2.736,0,.405,.146,2.046,.134,frame);
  part(2.809,0,.585,.058,.436,.178,'#214971');
  for(const side of [-1,1]){
    part(.92,side*.964,1.056,3.8,.086,.63,bed);
    part(.97,side*.964,1.676,3.892,.105,.083,'#654b3c');
    for(const t of [-.94,-.03,.897,1.82,2.75])part(t,side*1.024,1.105,.069,.049,.503,blue);
    for(let j=0;j<9;j++)part(-.87+j*.448,side*1.022,1.58,.219,.023,.054,j%2?'#962b28':chrome);
    for(const s of [-.68,.344,1.185,2.423])part(s,side*1.035,.941,.164,.08,.061,rust);
    part(2.642,side*.784,.71,.262,.39,.171,frame);
    for(const j of [-1,0,1])part(2.784,side*.784+.11*j,.75,.023,.103,.097,
      j===0?'#e69532':'#a82723');
    part(2.2,side*.802,.145,.066,.43,.584,'#3b3731');
    part(1.59,side*.838,.805,1.18,.409,.057,'#564b41');
  }

  // Forward control cab with a raked windscreen and dropped side glass.
  part(-1.987,0,.79,1.637,1.941,.713,blue);
  part(-1.989,0,.473,1.64,1.46,.398,blue);
  part(-1.235,0,1.396,.161,1.931,.977,blue);
  part(-1.92,0,2.328,1.579,1.922,.113,blue);
  part(-1.96,0,2.437,1.438,1.836,.05,edge);
  part(-2.792,0,.381,.27,1.988,.317,edge);
  part(-2.807,0,.715,.078,1.907,.364,steel);
  part(-2.846,0,.718,.062,1.135,.444,'#262831');
  for(const y of [.737,.859,1.022])part(-2.887,0,y,.04,1.208,.047,chrome);
  part(-2.91,0,.427,.082,.452,.189,'#637e9d');
  part(-2.921,0,.894,.052,.137,.088,'#973428');
  part(-2.806,0,1.192,.101,1.746,.279,'#22262a');
  face([[-2.867,-.922,1.4],[-2.867,.922,1.4],[-2.678,.903,2.364],[-2.678,-.903,2.364]],[-1,.18,0],glass);
  for(const side of [-1,1]){
    const s=side,n=[0,0,s];
    const panel=(p,t,c)=>face(p.map(([a,y])=>[a,s*t,y]),n,c);
    panel([[-2.818,1.42],[-1.231,1.42],[-1.231,2.36],[-2.646,2.36]],.964,blue);
    panel([[-2.735,1.356],[-1.514,1.766],[-1.514,2.278],[-2.585,2.278]],.98,glass);
    panel([[-1.476,1.77],[-1.262,1.77],[-1.262,2.271],[-1.476,2.271]],.98,'#303c40');
    face([[-2.868,.922*s,1.398],[-2.781,.982*s,1.394],[-2.585,.973*s,2.367],[-2.683,.903*s,2.367]],[-1,.18,s],edge);
    panel([[-2.56,1.538],[-1.702,1.827],[-1.702,1.849],[-2.56,1.598]],.983,'#455969');
    for(const d of [-2.609,-1.233])part(d,s*.973,.934,.014,.016,.499,'#173855');
    for(const t of [-.12,.12])part(-2.654+t,s*.904,.37,.042,.143,.274,blue);
    part(-2.646,s*.922,.32,.35,.199,.069,frame);
    part(-1.405,s*.994,1.512,.204,.04,.049,frame);
    part(-2.789,s*.934,1.352,.053,.48,.064,frame);
    part(-2.794,s*1.142,1.408,.125,.133,.463,'#2b2c2c');
    part(-2.72,s*1.142,1.435,.025,.121,.39,steel);
    part(-2.862,s*.763,.755,.082,.308,.214,'#a6a49a');
    for(const t of [.684,.827])part(-2.911,s*t,.789,.038,.11,.11,lamp);
    part(-2.78,s*.902,1.246,.053,.091,.156,blue);
    part(-2.868,s*.84,1.005,.051,.183,.075,'#d9ab56');
    part(-2.928,s*.721,.487,.044,.248,.094,lamp);
    part(-2.44,s*.986,.338,.46,.048,.086,frame);
    // Coloured weight marks on the door, with no registration number.
    for(const y of [1.051,1.117])for(const d of [-2.224,-1.998,-1.837])
      part(d,s*.976,y,.139,.021,.024,'#9babab');
    for(const d of [front,rear]){
      const t=s*(d===front?.838:.828),y=.391+road(d,t)-height(d,t);
      const steps=16;
      const p=(i,r,o)=>{
        const a=2*Math.PI*i/steps;
        return [d+r*Math.cos(a),t+s*o,y+r*Math.sin(a)];
      };
      for(let j=0;j<steps;j++){
        const a=(j+.5)*2*Math.PI/steps;
        const ring=(a,b,c,e,N,color)=>face([p(j,a,b),p(j+1,a,b),p(j+1,c,e),p(j,c,e)],N,color);
        const outward=[Math.cos(a),Math.sin(a),0];
        ring(.391,-.133,.391,.133,outward,tyre);
        ring(.391,.133,.23,.154,n,tyre);
        ring(.23,.154,.185,.124,n,steel);
        ring(.185,.124,.06,.14,n,j%4?'#47423c':'#292a28');
        if(d===front&&j<steps/2){
          ring(.436,.209,.517,.209,n,edge);
          ring(.517,.211,.517,.063,outward,blue);
        }
      }
      part(d,t+s*.151,y-.071,.15,.067,.142,frame);
    }
  }
}
