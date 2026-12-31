// The large and small turning circles on 青怡路. Dimensions are derived
// from the overhead relative to the mapped road, see docs/qingyi-circle.md.
import {kettleBorder} from './qingyi-borders.js';
import {qiNorthMarker,seventhGate} from './qingyi-north.js';
const tau=Math.PI*2;
const plaza={x:-314.5,z:-242.45,inner:24.1,outer:33.05,bays:60};
const north={x:-315.55,z:-521.8,inner:9.15,outer:16.9,bays:22};
const polar=({x,z},r,a)=>[x+r*Math.cos(a),z+r*Math.sin(a)];
const up=[0,1,0];
const cuts=[2,42,70],seats=[117,204];

// Between the clipped border and the first row of radial parking. Keep
// a shoulder clear of both seating enclosures and the sides of each cut.
export function qingyiFoot(x,z){
  const dx=x-plaza.x,dz=z-plaza.z,r2=dx*dx+dz*dz;
  if(r2>plaza.inner**2||r2<15.51**2)return false;
  if(r2<18.52**2){
    const sector=(Math.atan2(dz,dx)*96/tau+96)%96;
    return cuts.some(i=>sector>i+.46&&sector<i+1.54);
  }
  if(r2>20**2)for(const degrees of seats){
    const a=degrees*tau/360;
    if((dx-22.04*Math.cos(a))**2+(dz-22.04*Math.sin(a))**2<2.04**2)return false;
  }
  return true;
}

// Share vertices along the circumference as well as between the rings.
// Local X points towards the photographer, Z towards the tilted spout.
function lathe(b,profile,n,origin,tilt=0){
  const c=Math.cos(tilt),s=Math.sin(tilt),base=b.nv;
  for(let j=0;j<profile.length;j++){
    const [r,h,col]=profile[j],before=profile[Math.max(0,j-1)],after=profile[Math.min(j+1,profile.length-1)];
    // Finish each cup floor and the lid with one shared centre. The
    // previous tiny open rings let daylight through the metal.
    if(!r){
      const k=b.v(origin[0],origin[1]+c*h,origin[2]+s*h,0,c,s,0,0,...col.map(v=>v*.76));
      for(let i=0;i<n;i++)b.tri(k-n+i,k,k-n+(i+1)%n);
      break;
    }
    const dr=after[0]-before[0],dh=after[1]-before[1],l=Math.hypot(dr,dh);
    for(let i=0;i<n;i++){
      const a=i*tau/n,u=Math.cos(a),v=Math.sin(a),k=base+j*n+i;
      const patina=.76+.09*Math.sin(i*5+j*2)+.065*Math.sin(i*1.7+j*3.42);
      b.v(origin[0]+u*r,origin[1]+c*h-s*v*r,origin[2]+s*h+c*v*r,
        u*dh/l,(-c*dr-s*v*dh)/l,(-s*dr+c*v*dh)/l,0,0,...col.map(v=>v*patina));
      if(j){
        const m=i+1===n?k-n+1:k+1;
        b.tri(k-n,k,m,m,m-n,k-n);
      }
    }
  }
}

// Bend a round section along a centre line in the YZ plane. End tangents
// turn down at the spout and return to the neck at both ends of the handle.
function tube(b,origin,line,colour,n=8){
  const base=b.nv;
  for(let j=0;j<line.length;j++){
    const [z,y,r]=line[j],a=line[Math.max(j-1,0)],e=line[Math.min(j+1,line.length-1)];
    const t=Math.atan2(e[1]-a[1],e[0]-a[0]);
    for(let i=0;i<n;i++){
      const x=Math.cos(i*tau/n),v=Math.sin(i*tau/n),ny=Math.cos(t)*v,nz=-Math.sin(t)*v;
      const k=base+j*n+i,m=i+1===n?k-n+1:k+1;
      b.v(origin[0]+x*r,origin[1]+y+ny*r,origin[2]+z+nz*r,x,ny,nz,0,0,...colour);
      // Around the tube the section runs X to Y, unlike the XZ lathe.
      if(j)b.tri(k-n,m,k,m,k-n,m-n);
    }
  }
}

// Raised lines follow each tapered surface. The two sides of each strip
// share vertices along the bends. Wind the faces outwards, including on
// the cups where the old ribbons only showed from inside the metal.
function relief(b,[x,y,z],tilt,col){
  const s=Math.sin(tilt),c=Math.cos(tilt);
  return (line,width,vertical=false)=>{
    const base=b.nv;
    for(const [angle,r,h] of line){
      for(const side of [-1,1]){
        const a=angle+(vertical?0:side*width/r),u=Math.cos(a),v=Math.sin(a);
        const H=h+(vertical?side*width:0);
        b.v(x+r*u,y+c*H-s*r*v,z+s*H+c*r*v,u,-s*v,c*v,0,0,...col);
      }
      const i=b.nv-4;
      if(i>=base){
        if(vertical)b.tri(i,i+1,i+3,i,i+3,i+2);
        else b.tri(i,i+2,i+3,i,i+3,i+1);
      }
    }
  };
}

function kettle({buf,lin,cyl},y){
  const {x,z}=plaza,b=buf('metal',x,z);
  const bronze=lin('#694937'),gold=lin('#aa8158'),black=lin('#342722'),rim=lin('#73503c');
  cyl('plain',x,y-.11,z,.91,1.2,'#efe8d7',24);
  cyl('white',x,y+1.09,z,.93,.067,'#fffae5',24);
  // A small loop is visible to the right of the sloping foot on the cap.
  cyl('metal',x,y+1.15,z,.29,.159,'#755635',12,.17);
  tube(b,[x,y+1.222,z-.5],Array.from({length:11},(_,i)=>
    [-.073*Math.cos(i*tau/10),.073*Math.sin(i*tau/10),.016]),gold,5);
  const p=[x,y+1.32,z];
  lathe(b,[
    [.16,.01,black],[.531,.01,black],[.536,.045,rim],[.491,.068,black],[.57,.079,bronze],[.712,.22,black],[.766,.486,bronze],
    [.78,.508,gold],[.74,.537,black],[.563,.614,rim],[.429,.82,bronze],
    [.373,1.18,rim],[.338,1.86,bronze],[.364,2.012,black],[.396,2.057,gold],
    [.374,2.093,black],[.414,2.124,black],[.427,2.223,bronze],[.375,2.284,gold],
    [.23,2.412,bronze],[.144,2.691,bronze],[.082,2.788,black],[.113,2.818,gold],
    [.067,2.854,bronze],[.087,2.914,gold],[.044,2.948,black],[.064,3.029,bronze],[0,3.076,gold]
  ],22,p,.334);
  const band=relief(b,p,.334,gold);
  // The lip and lower cup borders repeat the small chevrons visible
  // around the belly. Keep their high and low points on the taper.
  const trim=(draw,r,h,R,H,w)=>draw(Array.from({length:25},(_,i)=>
    [i*tau/24,i%2?R:r,i%2?H:h]),w,true);
  trim(band,.739,.277,.761,.381,.018);
  trim(band,.429,2.161,.435,2.223,.011);
  for(let i=0;i<8;i++)for(const side of [-1,1]){
    const a=i*tau/8,d=side*tau/16;
    band([[a,.45,.819],[a+d,.392,1.18],[a+2*d,.37,1.52],
      [a+3*d,.353,1.86],[a+3.39*d,.377,1.99]],.014);
  }
  tube(b,p,[[.725,1.52,.259],[.92,1.673,.226],[1.123,1.799,.179],
    [1.327,1.86,.137],[1.528,1.873,.108],[1.704,1.831,.079],[1.782,1.78,.047]],bronze);
  // Small studs on both sides of the curved spout. Use the same metal
  // batch and follow the diminishing radius towards the mouth.
  for(const side of [-1,1])for(const [z,h,r] of [[1.123,1.799,.179],
    [1.327,1.86,.137],[1.528,1.873,.108],[1.704,1.831,.079]]){
    const k=b.nv,d=r*.19;
    for(const [u,v] of [[0,-d],[d,0],[0,d],[-d,0]])
      b.v(x+side*(r+.004),p[1]+h+u,p[2]+z+v*side,side,0,0,0,0,...gold);
    b.tri(k,k+1,k+2,k,k+2,k+3);
  }
  tube(b,p,[[.409,1.982,.042],[.204,2.15,.039],[.09,2.17,.034],
    [-.055,2.097,.035],[-.171,2.009,.032],[-.259,2.058,.041],[-.312,1.88,.036],
    [-.33,1.61,.036],[-.266,1.38,.043],[-.126,1.175,.044],[-.08,1.03,.054],
    [-.139,.822,.067]],rim,6);

  // Five cups can be distinguished in the west-facing photograph.
  // Keep the far centre open instead of assuming another behind the pot.
  for(const [dx,dz] of [[.9,4.49],[1.64,3.17],[-.99,2.67],[1.08,-2.08],[-1.37,-3.26]]){
    const X=x+dx,Z=z+dz;
    cyl('plain',X,y-.066,Z,.358,.295,'#ede7d3',12);
    lathe(b,[[.252,.217,black],[.329,.262,bronze],[.424,.82,rim],
      [.459,.88,black],[.451,.918,gold],[.397,.918,rim],[.341,.7,black],[0,.647,black]],
      16,[X,y,Z]);
    // Crossed ribs over the flared part of the cups.
    const rib=relief(b,[X,y,Z],0,gold);
    trim(rib,.341,.276,.349,.333,.009);
    for(let i=0;i<12;i++)for(const side of [-1,1]){
      const a=i*tau/12;
      rib([[a,.362,.382],[a+.335*side,.403,.593],[a+.67*side,.437,.801]],.012);
    }
  }
}

function fountain(site){
  const {ground,buf,lin,walls,box}=site;
  const {x,z}=plaza,n=96;
  const level=Math.max(...Array.from({length:n},(_,i)=>ground(...polar(plaza,15,i*tau/n))))+.19;
  const tile=buf('plain',x,z),pool=buf('yueWater',x,z),hedge=buf('hedge',x,z);
  const wall=lin('#c8bfac'),cap=lin('#f4eeda'),blue=lin('#62a6b1'),water=lin('#397687');
  const P=(r,h,a)=>{
    const [x,z]=polar(plaza,r,a);
    return [x,h,z];
  };
  const edge=(a,r,d)=>Math.max(ground(...polar(plaza,r,a))+d,level+d-.73);
  const burgundy=[.75,.124,.34],green=[.87,.77,.68];
  // The ground photograph shows the bare track on the east. Earlier
  // aerial releases show breaks through the hedge down to the pool.
  const soil=lin('#f0bf81'),track=buf('lane',x,z);
  const worn=(u,d)=>19.53+d+.067*Math.sin(7*u)+.048*Math.sin(29*u);
  const border=kettleBorder(site,x,z);
  const beds=[[15.36,17.11,.81,burgundy],[17.11,18.05,.44,green]];
  for(let i=0;i<n;i++){
    const a=i*tau/n,t=(i+1)*tau/n,m=(a+t)/2,out=[Math.cos(m),0,Math.sin(m)];
    const section=(b,r,R,h,H,col,N=up)=>{
      const pt=(r,h,u)=>P(r,typeof h==='number'?level+h:h(u),u);
      const q=[pt(r,h,a),pt(r,h,t),pt(R,H,t),pt(R,H,a)];
      const uv=q.map(([x,y,z],j)=>{
        if(b===pool)return [x/7,z/7];
        if(b===hedge&&r===R)return [((j===1||j===2)?i+1:i)*.625,y*.64];
        return [(x+y)*.52,(z+y)*.52];
      });
      const shade=b===hedge&&r===R?[.39,.39,.91,.91]:undefined;
      b.quad(...q,N,uv,col,undefined,shade);
    };
    section(pool,.73,13.42,0,0,water);
    section(pool,13.42,14.49,0,0,water.map(v=>v*.78));
    section(tile,14.46,14.46,-.06,.176,blue,[-out[0],0,-out[2]]);
    section(tile,14.46,15.03,.176,.176,cap);
    section(tile,15.03,15.03,.176,-1.38,wall,out);
    // An uneven grass edge and a level crossing at each spoke. Ground
    // falls towards the east, so sample each corner of the apron.
    const spoke=cuts.includes(i-i%2);
    function strip(inner,outer,colour){
      const q=[[a,inner],[t,inner],[t,outer],[a,outer]].map(([u,r])=>{
        const d=typeof r==='number'?r:r(u);
        return P(d,ground(...polar(plaza,d,u))+.026,u);
      });
      track.quad(...q,up,q.map(([x,,z])=>[x*.29,z*.29]),colour);
    }
    // The bare patch flares into the track below the green notice.
    // Widen the shared edge of the existing strips at the eastern gap.
    const flare=u=>Math.max(0,1-Math.abs(u*96/tau-3.3)/2.5);
    const inner=u=>worn(u,-.294+.071*Math.cos(13*u)-.36*flare(u));
    strip(inner,u=>worn(u,.294+.044*Math.cos(17*u)+.17*flare(u)),soil);
    if(spoke){
      strip(14.98,inner,soil);
      if(i%2===0){
        const end=a+2*tau/n;
        const lip=angle=>polar(plaza,15.04,angle);
        walls.push([...polar(plaza,18.05,a),...lip(a)],[...lip(a),...lip(end)],
          [...lip(end),...polar(plaza,18.05,end)]);
      }
      for(const [r,R,h,col] of beds){
        const side=i%2?1:-1,u=side>0?t:a;
        const base=ground(...polar(plaza,r,u))-.09,top=edge(u,(r+R)/2,h);
        const q=[P(r,base,u),P(R,base,u),P(R,top,u),P(r,top,u)];
        hedge.quad(...q,[side*Math.sin(u),0,-side*Math.cos(u)],[[0,0],[1,0],[1,.5],[0,.5]],col);
      }
      continue;
    }
    // Concentric clipped borders. The higher foliage is inside the lime
    // hedge. Sink both beds into the bank on the lower side of the plot.
    for(const [r,R,h,col] of beds){
      const high=u=>edge(u,(r+R)/2,h+.041*Math.sin(45*u)+.036*Math.sin(19*u));
      section(hedge,R,R,u=>ground(...polar(plaza,R,u))-.055,high,col,out);
      section(hedge,r,R,high,high,col);
      border(a,t,high,r===15.36);
      if(r===15.36)section(hedge,r,r,u=>ground(...polar(plaza,r,u))-.055,high,col,[-out[0],0,-out[2]]);
    }
    if(i%2===0)walls.push([...polar(plaza,18.05,a),...polar(plaza,18.05,a+2*tau/n)]);
  }
  // The photographed notice is to the left of the opening when
  // looking west. Keep it on the planted side of the collision ring.
  const a=.342,[X,Z]=polar(plaza,17.89,a),h=edge(a,17.58,.772),yaw=Math.PI/2-a;
  box('white',X,h-.6,Z,.073,.963,.075,'#ececd8',yaw);
  const [u,v]=polar(plaza,17.94,a),[U,V]=polar(plaza,17.959,a);
  box('metal',u,h,v,.707,.491,.031,'#277c5c',yaw);
  site.sign?.(['警示','','','Warning','',''],U,h+.245,V,yaw,.704,.49,
    {bg:'#217657',fg:'#f7f4db',pixelsPerMetre:220,glow:.075,fill:.89,draw:warningLines});
  kettle(site,level);
  plazaSeats(site);
}

// Only the two headings are legible enough to transcribe reliably.
function warningLines(g,w,h){
  g.strokeStyle=g.fillStyle='#eff3cf';
  g.lineWidth=.016*h;
  g.strokeRect(0,0,w,h);
  for(const y of [.246,.38,.725,.838,.933]){
    const start=y>.9?.45:.05;
    for(let i=start;i<.93;i+=.034)
      g.fillRect(i*w,h*y,.027*w,(y<.4?.037:.022)*h);
  }
}

// Residential listings place tables and seats on the main square. The
// two clusters sit in gaps in the parked cars, outside the entire track.
function plazaSeats({ground,box,cyl,walls}){
  const stone='#ddd6c6',base='#b8ac99',wood='#876044';
  for(const degrees of seats){
    const a=degrees*tau/360,[x,z]=polar(plaza,22.04,a),c=Math.cos(a),s=Math.sin(a);
    const row=(u,v)=>[x+u*c-v*s,z+u*s+v*c],y=ground(x,z);
    cyl('white',x,y-.066,z,.272,.207,base,10,.186);
    cyl('white',x,y+.121,z,.148,.534,stone,10);
    cyl('white',x,y+.638,z,.512,.122,stone,18);
    for(const side of [-1,1])for(const axis of [0,1]){
      const [X,Z]=row(axis?0:side*.911,axis?side*.911:0),Y=ground(X,Z);
      const yaw=-a+axis*Math.PI/2;
      box('plain',X,Y-.072,Z,.301,.424,.386,base,yaw);
      box('white',X,Y+.332,Z,.408,.064,.532,stone,yaw);
      for(const d of [-.116,0,.116]){
        const [p,q]=row(axis?0:side*.911+d,axis?side*.911+d:0);
        box('metal',p,Y+.396,q,.102,.048,.496,wood,yaw);
      }
    }
    const ring=[[-1.11,-1.11],[1.11,-1.11],[1.11,1.11],[-1.11,1.11]].map(t=>row(...t));
    ring.forEach((p,i)=>walls.push([...p,...ring[(i+1)%4]]));
  }
}

function parking({patch,rng,ground,lin,buf,D},items,circle){
  const {inner,bays}=circle;
  const random=rng(bays*19);
  // On the north loop the parking surface now joins the road mesh.
  if(circle!==north||!D?.qiTurn)paintApron({buf,ground,patch},circle);
  const colours=['#d3d0bd','#5b6060','#241e23','#ab9e96','#dedfda','#742d24','#e2e3dc'];
  for(let i=0;i<bays;i++){
    // Leave gaps along the axes of the approaches.
    const a=(i+.5)*tau/bays;
    if(Math.abs(Math.sin(2*a))<.16||random()<.26)continue;
    const [X,Z]=polar(circle,inner+2.84+.19*random(),a);
    const s=Math.PI/2-a+(random()<.67?0:Math.PI);
    const c=lin(colours[Math.floor(random()*colours.length)]);
    items.push({x:X,z:Z,k:4,s,c,parkModel:[0,1,2,0,1,4][i%6]});
  }
}
function paintApron({buf,ground,patch},circle){
  const {x,z,inner,outer,bays}=circle;
  // A small mask suppresses grass inside the parking apron. Use the same
  // concrete and aggregate texture as the lane for the tyre surface.
  patch(x-outer,z-outer,x+outer,z+outer,2,(g,w)=>{
    const r=w/2;
    g.fillStyle='#56534e';
    g.beginPath();g.arc(r,r,r,0,tau);g.arc(r,r,inner+.08,0,tau,true);g.fill('evenodd');
  },.01);
  const lane=buf('lane',x,z),kerb=buf('kerb',x,z);
  const point=(a,r,lift)=>{
    const [x,z]=polar(circle,r,a);
    return [x,ground(x,z)+lift,z];
  };
  for(let i=0;i<bays;i++){
    const a=i*tau/bays,e=(i+1)*tau/bays;
    const ring=(b,u,v,r,s,h,col)=>{
      const q=[point(u,r,h),point(v,r,h),point(v,s,h),point(u,s,h)];
      b.quad(...q,up,q.map(([x,,z])=>[x*.21,z*.21]),col);
    };
    const shade=.55+.053*Math.sin(i*8.1);
    for(let k=0;k<3;k++){
      const r=inner+(outer-inner)*k/3,s=inner+(outer-inner)*(k+1)/3;
      ring(lane,a,e,r,s,.055,[shade,shade,.975*shade]);
      if(k<2)ring(kerb,a-.048/r,a+.048/r,r+(k===0?.17:0),
        Math.min(s,inner+5.43),.073,[1.05,1.03,.91]);
    }
    ring(kerb,a,e,inner,inner+.16,.072,[.51,.46,.4]);
  }
}

// The enlarged westward view resolves a narrow opening either side
// of the two broad lights in each recess. See docs/qingyi-fifth.md.
function sixthStreet({tops,box,ground,D,walls}){
  for(const [name,x,z] of [['六街7栋',-353.1,-220.2],['六街10栋',-352.9,-261.2]]){
    const block=tops.find(t=>t.name===name&&t.floors===5&&t.p.length===16&&
      t.p.some(([u,v])=>u===x&&v===z));
    if(!block)continue;
    const {p,lo,top,qingyi}=block;
    // Sort the four eastern corners by depth into the paired wings. This
    // also accepts the opposite winding used by the compact roof list.
    const east=p.filter(([u,v])=>u>x-.24).sort((a,b)=>b[1]-a[1]);
    if(east.length!==4)continue;
    const recess=Math.max(...p.filter(([u,v])=>u<x-.24).map(([u])=>u));
    const mid=(east[1][1]+east[2][1])/2;
    const wall=(X,v,width,colour)=>{
      const y=Math.min(lo,ground(X,v))-.15;
      box('plain',X+.027,y,v,.114,top-y-.012,width,colour);
      box('plain',X+.116,top-.246,v,.292,.189,width+.12,'#faf8ef');
      box('white',X+.101,top-.443,v,.232,.089,width+.05,'#c9c5bb');
      box('plain',X+.115,lo+5.97,v,.274,.217,width+.04,'#e7e4d9');
    };
    // The fitted compact shells already have their solid end walls
    // and cornices. Cover the old atlas only on an unfitted roof.
    if(!qingyi&&!D?.qiRim){
      for(const i of [0,2]){
        const [u,v]=east[i],[a,b]=east[i+1];
        wall(Math.max(u,a),(v+b)/2,v-b,'#eae7df');
      }
      wall(recess,mid,east[1][1]-east[2][1],'#d6d1c7');
    }
    for(const d of [-1.736,-.194,.166,1.772])
      box('white',recess+.167,lo-.21,mid+d,.14,top-lo-.78,.116,'#d1cdbf');
    for(let i=0;i<5;i++){
      const y=lo+3.1*i+.761;
      for(const d of [-2.322,-.957,.957,2.322]){
        const thin=Math.abs(d)>2,w=thin?.435:.883;
        box('white',recess+.131,y,mid+d,.089,1.535,w+.096,'#26312f');
        box('foyer',recess+.179,y+.066,mid+d,.042,1.411,w,'#37464a');
        box('metal',recess+.209,y+1.214,mid+d,.032,.049,w,'#252827');
        box('plain',recess+.157,y-.076,mid+d,.31,.093,w+.171,'#c9c2b5');
      }
      for(const d of [-1.736,1.772])
        box('metal',recess+.176,y+.48,mid+d,.176,.063,.162,'#aaa497');
    }
    if(D?.qiRim&&name==='六街10栋'&&recess===-356.5&&mid===-268.1)
      recessDeck({box,walls,ground},recess,lo,mid);
  }
}

// At the viewer's left in the north building's cut, a pale plinth
// supports the low rail and a dark, shallow shelter. The green enclosure
// is visible below. Local coordinates increase towards the kettle and south.
function recessDeck({box,walls,ground},x,y,z){
  const pale='#e9e6df',iron='#373835',stone='#c0bbae';
  const slab=(mat,u,h,v,w,H,d,c)=>box(mat,x+u,y+h,z+v,w,H,d,c);
  const base=ground(x+1,z+1.73)-y-.31;
  slab('plain',.688,base,1.761,1.38,2.956-base,2.54,pale);
  slab('plain',.706,2.85,1.762,1.467,.116,2.587,stone);
  slab('plain',.722,2.966,1.762,1.509,.116,2.602,pale);
  for(const h of [3.13,3.877,3.995]){
    slab('metal',1.321,h,1.733,.055,.042,2.41,iron);
    slab('metal',.691,h,.535,1.227,.042,.055,iron);
  }
  for(let j=0;j<=12;j++)slab('metal',1.321,3.112,.544+j*.198,.028,.914,.027,iron);
  for(let j=0;j<6;j++)slab('metal',.106+j*.201,3.112,.535,.027,.914,.028,iron);
  for(const v of [.541,2.911])slab('metal',1.328,3.067,v,.052,2.492,.051,iron);
  slab('metal',.737,5.556,1.729,1.555,.057,2.544,'#484b47');
  slab('metal',1.475,5.497,1.729,.077,.094,2.547,iron);
  slab('metal',.334,base,-.063,.674,1.494-base,1.084,'#345040');
  slab('metal',.349,1.487,-.063,.729,.052,1.131,'#405c49');
  for(const v of [-.327,.205])slab('metal',.677,.084,v,.021,1.338,.503,'#3d604a');
  // The terrace and adjacent enclosure form one continuous footprint.
  const line=[[0,-.605],[.672,-.605],[.672,.49],[1.378,.49],[1.378,3.1]];
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i];
    walls.push([x+a,z+b,x+c,z+d]);
  }
}

export function qingyiCircle(site,items,previous=()=>false){
  const {roads}=site;
  if(roads[68]?.n!=='青怡路'||roads[68].p[0].join()!=='-314.4,-207.6')return previous;
  sixthStreet(site);
  qiNorthMarker(site);
  seventhGate(site,items);
  fountain(site);
  parking(site,items,plaza);
  const small=roads[90]?.n==='青怡路'&&roads[90].p[0].join()==='-315.5,-502.7';
  if(small)parking(site,items,north);
  // Two groups of palms flank the side walls of the west approach.
  for(const [x,z,s] of [[-354.8,-241.9,1.31],[-358.2,-242.7,1.14],[-370,-242.8,1.15],
    [-355.9,-255.3,1.28],[-359.2,-254.7,1.09],[-366.8,-254.8,.96],[-348.9,-263.2,1.34]])
    items.push({k:1,x,z,s,azimuth:x*z,stretch:1.08,c:[.89,.9,.77]});
  return t=>{
    if(t.k<=2&&t.x> -348&&t.x< -281){
      if((t.x-plaza.x)**2+(t.z-plaza.z)**2<plaza.outer**2)return true;
      const d=(t.x-north.x)**2+(t.z-north.z)**2;
      if(small&&d<north.outer**2&&d>(north.inner-.9)**2)return true;
    }
    return previous(t);
  };
}
