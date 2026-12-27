// The two carved figures on the west shore of 活力花园. The adult and
// calf have different head profiles and trunk gestures in the garden photo.
const tau=2*Math.PI;
const {sin,cos}=Math;

// Longitudinal sections [forward, height, side, pitch°, radius, half width].
// Carry the same skin over the shoulder, forehead and the whole trunk.
const body=[
  [-1.35,1.38,0,0,.045,.06],[-1.29,1.38,0,0,.35,.34],
  [-1.08,1.39,0,0,.51,.5],[-.75,1.44,0,0,.62,.595],
  [-.37,1.45,0,0,.69,.67],[.08,1.46,0,0,.68,.675],
  [.4,1.52,0,0,.63,.615],[.64,1.59,0,0,.585,.555]
];
const raised=[
  [.85,1.79,0,3,.58,.518],[1.04,2.005,0,8,.581,.51],
  [1.27,2.15,0,10,.507,.46],[1.465,2.22,0,8,.377,.364],
  [1.61,2.24,0,8,.26,.263],[1.81,2.29,.008,19,.208,.206],
  [2.005,2.41,.015,43,.178,.176],[2.128,2.66,.02,73,.148,.148],
  [2.173,2.98,.032,85,.129,.13],[2.191,3.32,.024,89,.112,.113],
  [2.21,3.61,0,80,.094,.095],[2.29,3.82,-.028,55,.082,.082],
  [2.417,3.919,-.041,23,.089,.091],[2.485,3.928,-.042,4,.096,.098]
];
const curled=[
  [.84,1.675,0,0,.592,.535],[1.07,1.744,0,0,.613,.51],
  [1.325,1.765,0,-3,.554,.47],[1.523,1.72,0,-12,.435,.375],
  [1.685,1.631,0,-32,.27,.27],[1.839,1.47,.006,-55,.216,.205],
  [1.982,1.21,.017,-70,.175,.17],[2.049,.919,.04,-83,.132,.135],
  [2.041,.706,.058,-105,.116,.115],[1.941,.583,.067,-152,.104,.103],
  [1.797,.575,.064,-196,.09,.091],[1.699,.686,.048,-240,.082,.08],
  [1.698,.795,.025,-285,.088,.089]
];

// Cubic interpolation in the plane of a section or along its path.
function sample(p,t,closed=false){
  const i=Math.floor(t),f=t-i,n=p.length;
  const at=j=>p[closed?(j+n)%n:Math.min(n-1,Math.max(0,j))];
  const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);
  return b.map((v,k)=>v+.5*f*(c[k]-a[k]+f*(2*a[k]-5*v+4*c[k]-d[k]+
    f*(3*(v-c[k])+d[k]-a[k]))));
}

export function elephant({buf,lin},x,z,angle,scale,baseHeight=20){
  const b=buf('white',x,z),ca=cos(angle),sa=sin(angle),adult=scale>.9;
  const stone=lin('#b2aca3'),dark=lin('#929592'),eye=lin('#54534e');
  // Smooth normals from the two neighbouring rings. The ear sheets use
  // the same stitching with the radius running out toward the rolled rim.
  function mesh(rows,color,sign=1){
    const n=rows[0].length,k=b.nv;
    for(let i=0;i<rows.length;i++)for(let j=0;j<n;j++){
      const [u,y,v,shade=1]=rows[i][j];
      const a=rows[i][(j+n-1)%n],c=rows[i][(j+1)%n];
      const d=rows[i?i-1:i][j],e=rows[i+1<rows.length?i+1:i][j];
      const X=c[0]-a[0],Y=c[1]-a[1],Z=c[2]-a[2];
      const U=e[0]-d[0],V=e[1]-d[1],W=e[2]-d[2];
      const l=Y*W-Z*V,m=Z*U-X*W,r=X*V-Y*U,f=sign/Math.hypot(l,m,r);
      // Warmer sheltered edges in the stone, paler raised carving.
      const grain=cos(18*u+7*v)*cos(23*y)+.62*sin(34*y-11*v+9*u);
      const tint=shade*(.81+.156*m*f+.076*grain)*(.615+.385*Math.min(1,Math.abs(y)*2.6));
      b.v(x+(ca*u-sa*v)*scale,baseHeight+y*scale,z+(sa*u+ca*v)*scale,
        (ca*l-sa*r)*f,m*f,(sa*l+ca*r)*f,0,0,...color.map(q=>q*tint));
      if(i){
        const s=k+i*n+j,t=k+i*n+(j+1)%n;
        if(sign>0)b.tri(s,s-n,t,t,s-n,t-n);
        else b.tri(s,t,s-n,t,t-n,s-n);
      }
    }
    // Small end caps at the trunk recess, rump, nail beds and tail tip.
    const end=k+(rows.length-1)*n;
    for(let j=1;j<n-1;j++){
      if(sign<0)b.tri(k,k+j,k+j+1,end,end+j+1,end+j);
      else b.tri(k,k+j+1,k+j,end,end+j,end+j+1);
    }
  }
  function sweep(section,n=12,steps=2,col=stone,trunk=false){
    const rows=[],last=(section.length-1)*steps;
    for(let i=0;i<=last;i++){
      const [u,y,v,p,r,w]=sample(section,i/steps);
      const a=p*tau/360;
      const fold=trunk&&i>steps*13?.5+.5*cos(i*Math.PI):0;
      rows.push(Array.from({length:n},(_,j)=>{
        const t=tau*j/n;
        const neck=trunk&&i>steps*7&&i<steps*11?
          Math.max(0,-cos(t))*(.5+.5*cos(i*2.46+t)):0;
        const s=cos(t)*(r-.006*fold-.016*neck);
        return [u-s*sin(a),y+s*cos(a),v+(w-.006*fold)*sin(t),1-.153*fold-.174*neck];
      }));
    }
    if(trunk){
      const [u,y,v,p,r,w]=section.at(-1),a=p*tau/360;
      // Turn the lip into a recessed end instead of an open tube.
      for(const [d,k,c] of [[.009,.74,.84],[-.023,.55,.42],[-.04,.012,.15]])
        rows.push(Array.from({length:n},(_,j)=>{
          const t=tau*j/n,s=cos(t)*r*k;
          return [u-s*sin(a)+d*cos(a),y+s*cos(a)+d*sin(a),v+w*k*sin(t),c];
        }));
    }
    mesh(rows,col);
  }
  sweep([...body,...(adult?raised:curled)],24,7,stone,true);

  for(const side of [-1,1]){
    // Slightly staggered planted feet, flared pads and convex knees.
    for(const front of [false,true]){
      const q=front?.51:-.92,step=(front?.045:-.132)*side;
      const section=[
        [-.042,.218,.199,0],[.051,.222,.214,0],[.105,.209,.19,0],
        [.15,.18,.171,-.023],[.18,.187,.18,-.02],[.34,.17,.16,-.024],[.51,.19,.178,front?-.018:-.058],
        [.74,.229,.207,front?-.031:.016],[.97,.235,.233,front?.01:.069],
        [1.21,.337,.277,front?-.04:.04],[1.47,.393,.31,front?-.09:.093],
        [1.73,.245,.202,front?-.14:.1],[1.86,.09,.09,front?-.18:.17]
      ].map(([y,r,w,off])=>[q+off+step*Math.max(0,1-y),y,side*(.355-.05*y),90,r,w]);
      sweep(section,14);
      for(const dz of [-.081,0,.081]){
        const u=q+step+.215-Math.abs(dz)*.22,v=side*.355+dz;
        sweep([[u,.002,v,90,.021,.04],[u-.008,.068,v,90,.025,.044],
          [u-.021,.105,v,90,.014,.018],[u-.03,.112,v,90,.006,.005]],7,1);
      }
    }
    // Scalloped, cupped ear. Fan pleats run from the temple to the free
    // edge, with a thick rolled top crest and a thinner folded lower lobe.
    const outline=[[1.064,2.218],[.836,2.271],[.52,2.227],[.208,2.183],
      [.194,1.978],[.107,1.814],[.283,1.709],[.451,1.614],[.624,1.327],
      [.785,1.531],[.92,1.766],[.987,1.98]];
    const fan=[];
    for(const [r,lip,tint] of [[.025,0,.8],[.3,-.023,.77],[.56,0,.89],[.78,.032,.94],
      [.887,.055,1],[.96,.081,1.07],[1,.044,.96],[.986,-.021,.68],[.915,-.109,.62],[.72,-.24,.57]]){
      fan.push(Array.from({length:36},(_,i)=>{
        const [p,h]=sample(outline,i/3,true),u=.96+(p-.96)*r;
        const y=2.125+(h-2.125)*r-(adult?0:.207);
        const pleat=.021*r*Math.sin(i*1.7+r*.79);
        return [u,y,side*(.505+.223*(1.065-u)+lip+pleat+(i<11?.054*r:0)),tint+1.8*pleat];
      }));
    }
    mesh(fan,stone,-side);
    const u=adult?1.315:1.348,y=adult?2.358:1.853;
    const v=adult?.401:.448;
    sweep([[-.085,-.02,.003],[-.047,0,.028],[0,.012,.033],[.044,.007,.024],[.079,-.01,.003]]
      .map(([a,h,r])=>[u+a,y+h,side*(v-a*.32),0,r,r]),10,2,eye);
    sweep([[-.123,.013,.014],[-.065,.045,.03],[.006,.062,.039],[.1,.056,.029],[.14,.014,.008]]
      .map(([a,h,r])=>[u+a,y+h,side*(v-.026-a*.36),0,r,r]),10);
    // Both figures have slender tusks in the same carved stone.
    const start=adult?1.452:1.399,base=adult?2.032:1.573;
    sweep([[0,0,.316,.08],[.153,-.047,.338,.059],[.369,-.067,.368,.036],
      [.54,-.053,.356,.017],[.625,-.02,.347,.003]]
      .map(([a,h,d,r])=>[start+a,base+h,side*d,0,r,r]),10);
  }
  sweep([[-1.21,1.638,0,-115,.068,.068],[-1.365,1.29,.061,-95,.039,.039],
    [-1.369,.81,.122,-81,.031,.031],[-1.341,.643,.173,-84,.053,.045],
    [-1.319,.532,.171,-76,.006,.006]],9,3,dark);

  // The uneven sandstone ledge projects a little further at water level.
  const ledge=[];
  for(const [y,f,t] of [[-.73,1,.41],[-.19,1.03,.66],[-.15,1.027,.73],[-.086,1,.88],[-.025,.96,.95],
    [0,.89,1],[.003,.67,.99],[.002,.001,.81]]){
    ledge.push(Array.from({length:42},(_,j)=>{
      const a=tau*j/42+angle,d=f*(2.072+.184*cos(3*a)+.105*cos(6*a)+.129*sin(11*a)+.052*cos(19*a));
      const rough=.073*cos(17*a)+.035*sin(8*a);
      const u=d*cos(a),v=d*.946*sin(a);
      const foot=Math.hypot(Math.min(Math.abs(u+.92),Math.abs(u-.51)),Math.abs(v)-.355);
      const crack=Math.max(0,Math.cos(11*a+.54*y))**11;
      const shade=.91+.136*cos(5*a)+.14*sin(13*a)-.42*crack*f-.58*Math.max(0,1.17-foot*2);
      return [u,y+f**6*(.035*sin(5*a)+rough),v,t*shade];
    }));
  }
  mesh(ledge,lin('#cba987'),-1);
}
