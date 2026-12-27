import {southIsland} from './gate-median.js';
import {roadProfile} from './road-wear.js';

// 祈福大道 entrance, viewed from both sides. See docs/gate-approach.md.
// Keep the travel lanes on their surveyed centre lines. The concrete widens
// beyond those lines and reaches the smaller openings on either side.
const north=-556,south=-517;
export function onGateApron(x,z){
  return z>=north&&z<=south&&x>=-168&&x<=-110;
}
export function gateTrees(){
  // Dense broad crowns behind the outer bays. Use explicit rotations so
  // this row does not change the seeded trees in the rest of the estate.
  return [[-171,-558],[-169.4,-551],[-172,-545],[-170.5,-536],[-171,-527],
    [-170.5,-519],[-168.6,-512],[-109,-525],[-106.2,-533],[-105,-546],
    [-108.6,-552],[-105,-559]].map(([x,z],i)=>({
      x,z,k:0,s:1.22+.13*Math.cos(5*i),crown:i%2,azimuth:i*2.37
    })).concat([
      {x:-140.37,z:-516.1,k:1,s:.51,azimuth:.96},
      {x:-140.94,z:-512.1,k:1,s:.46,azimuth:1.88}
    ]);
}

const up=[0,1,0],silver='#bac1bf',charcoal='#252c2f',white='#f0f0e9';
export const gateSurface=.206;
export function gatePaving({buf,ground}){
  const concrete=buf('lane',-139,-529);
  const at=(x,z)=>[x,ground(x,z)+gateSurface,z];
  // The terrain grade changes at z = -544 and -532. Keep the concrete
  // on the same grade as the two road ribbons and use the same filtered
  // slab seams across the full width of the forecourt.
  const xs=[-168,-158,-146,-134,-130,-122,-110];
  const zs=[north,-550,-544,-538,-532,-526,-520,south];
  const seed=roadProfile({w:58},0,true);
  for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
    const x=xs[i],z=zs[j],a=xs[i-1],b=zs[j-1];
    const p=[at(a,b),at(a,z),at(x,z),at(x,b)];
    concrete.quad(...p,up,p.map(([x,,z])=>[x+139,z-north]),[.74,.75,.76],seed);
  }
  // Close the exposed edges at the bordering verges.
  const edge=(x,z,u,v,n)=>{
    const a=at(x,z),b=at(u,v);
    concrete.quad(a,b,[u,b[1]-.35,v],[x,a[1]-.35,z],n,
      [[0,0],[1,0],[1,.1],[0,.1]],[.63,.6,.56]);
  };
  for(const x of [-168,-110])for(let j=1;j<zs.length;j++)
    edge(x,zs[j-1],x,zs[j],[x===-168?-1:1,0,0]);
  for(const z of [north,south])for(let i=1;i<xs.length;i++)
    edge(xs[i-1],z,xs[i],z,[0,0,z===north?-1:1]);
}

// Broad inbound vehicles and scooters used to clip the pier at x = -158.
// Ease those tracks east for the duration of the approach, then back onto
// the normal street alignment before the first parking row.
export function gateLane(x,z){
  if(x< -157.5||x> -155.1||z< -556||z> -512)return x;
  const f=Math.min(1,(z+556)/14,(-512-z)/10);
  return x+f*f*(3-2*f)*1.72;
}

// The generated lamp immediately beside the west pier overlapped the
// masonry. Move its base back to the verge. The approach lamp and the one
// beside the exit also return to the uninterrupted portion of pavement.
export function clearGateLamps(items){
  for(const p of items)if(p.k===3){
    if(p.x===-159.1&&p.z===-527.6)p.z=-514;
    if(p.x===-124.7&&p.z===-518.5)p.z=-514;
    if(p.x===-150.6&&p.z===-559.7)p.z=-563.5;
  }
}

// Chamfered hedge with a striped plinth. Each half ends at the same width
// as the supporting pier, keeping both through lanes clear.
function bed({ground,lin,buf,walls},x,z,w,d,striped=true){
  const rim=buf('kerb',x,z),leaf=buf('hedge',x,z),r=Math.min(.65,w*.38,d*.42);
  const path=[];
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2,dx=j===0||j===3?1:-1,dz=j<2?1:-1;
    const cx=x+dx*(w/2-r),cz=z+dz*(d/2-r);
    for(let k=0;k<4;k++){
      const angle=a+k*Math.PI/6;
      path.push([cx+r*Math.cos(angle),cz+r*Math.sin(angle)]);
    }
  }
  const point=([u,v],h)=>[u,ground(u,v)+gateSurface+h,v];
  const colors=[lin('#edb72e'),lin('#272a2b')];
  let count=0;
  for(let i=0;i<path.length;i++){
    const a=path[i],b=path[(i+1)%path.length];
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    const normal=[dz/l,0,-dx/l],n=Math.ceil(l/.45);
    walls.push([...a,...b]);
    let p=a;
    for(let k=1;k<=n;k++){
      const q=[a[0]+dx*k/n,a[1]+dz*k/n];
      const uv=[[0,0],[0,.28],[l/n,.28],[l/n,0]];
      rim.quad(point(p,-.13),point(p,.14),point(q,.14),point(q,-.13),
        normal,uv,striped?colors[count++%2]:lin('#77766e'));
      p=q;
    }
    const top=t=>point([x+(t[0]-x)*.96,z+(t[1]-z)*.96],.65);
    leaf.quad(point(a,.14),top(a),top(b),point(b,.14),normal,
      [[0,0],[0,.42],[l*.86,.42],[l*.86,0]],[.8,.87,.55]);
    // Fan the crown into a low ridge. Every triangle uses the local
    // terrain so the planting can follow the incline below the roundabout.
    const c=point([x,z],.68),u=leaf.nv;
    for(const [X,Y,Z] of [top(a),c,top(b)])leaf.v(X,Y,Z,0,1,0,X*.73,Z*.73,1.27,1.38,.83);
    leaf.tri(u,u+1,u+2);
  }
}

function reader({ground,box,cyl,beam,V,sign},x,z,dir){
  const y=ground(x,z)+gateSurface;
  // Facing the incoming traffic. The camera hood and optical window sit
  // below the green indicator on the stainless steel enclosure.
  box('metal',x,y+.1,z,.43,1.12,.39,'#83908f');
  box('metal',x,y+1.22,z,.47,.09,.42,silver);
  box('metal',x,y+.67,z+dir*.2,.34,.48,.04,charcoal);
  box('metal',x,y+.72,z+dir*.232,.2,.16,.034,'#465763');
  box('metal',x,y+.89,z+dir*.27,.31,.025,.13,silver);
  sign('● ● ● ●',x,y+1.04,z+dir*.224,dir===1?0:Math.PI,.326,.093,
    {fg:'#4dff86',bg:'#112427',glow:2,day:.9,pixelsPerMetre:240});
  // Raised arms permit uninterrupted travel. The slanted arm sits beside
  // the lintel rather than penetrating the grille overhead.
  const shaft=x+dir*.18;
  const end=t=>V(shaft+dir*.48*t,y+1.08+3.24*t,z-dir*.32);
  for(let i=0;i<8;i++)beam('metal',end(i/8),end((i+1)/8),.081,.107,i%2?'#c43934':white);
  box('metal',shaft,y+.98,z-dir*.252,.2,.2,.28,charcoal);
  const lensZ=z+dir*1.5;
  cyl('metal',x,y+.13,lensZ,.034,1.5,silver,8);
  box('metal',x,y+1.56,lensZ,.13,.112,.3,charcoal);
  box('metal',x,y+1.67,lensZ+dir*.04,.18,.036,.41,white);
}

// Blue and white striped square tapers at the lane mouths.
function cone({ground,box,buf,lin,walls},x,z){
  const y=ground(x,z)+gateSurface,paint=buf('white',x,z);
  box('metal',x,y,z,.42,.07,.42,charcoal);
  for(const [nx,nz] of [[0,-1],[1,0],[0,1],[-1,0]]){
    const p=(s,t)=>{
      const r=.16-.113*t;
      return [x+(nx+s*nz)*r,y+.07+.64*t,z+(nz-s*nx)*r];
    };
    const a=p(-1,0),b=p(1,0);
    walls.push([a[0],a[2],b[0],b[2]]);
    for(let i=0;i<8;i++){
      const level=(k,s)=>k===0||k===8?k/8:(k+s*.41)/8;
      const at=(s,k)=>p(s,level(k,s));
      paint.quad(at(-1,i),at(1,i),at(1,i+1),at(-1,i+1),[nx*.98,.17,nz*.98],
        [[0,0],[1,0],[1,1],[0,1]],lin(i===0||i===7?charcoal:i%2?'#315482':white));
    }
  }
  box('metal',x,y+.708,z,.096,.032,.096,charcoal);
}

export function gateApproach(kit){
  const {ground,box,plants,sign}=kit;
  gatePaving(kit);
  southIsland(kit);
  // Separate beds ahead of and behind the tower. The planted strip in
  // the north panorama ends well before the small hedge at the doors.
  for(const dir of [-1,1]){
    bed(kit,-139,-529+dir*3.34,5.44,1.65);
    for(const x of [-158,-120.6])bed(kit,x,-529+dir*2.48,1.73,1.79);
  }
  // Split the long bed at the grade changes below the roundabout.
  for(const z of [-553,-547,-541]){
    bed(kit,-142.7,z,8.6,5.98,false);
    for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
      const x=-142.7+i*.89,v=z+j*1.16;
      plants.push([x,v,ground(x,v)+.74,.76,[1.39,.24,.85]]);
    }
  }
  for(const [x,dir] of [[-149.38,-1],[-143.89,-1],[-123.37,1],[-115.2,1]]){
    const z=-529+dir*3.45;
    bed(kit,x,z,.86,4.65);
    reader(kit,x,z,dir);
  }
  // The small yellow board is on the west return beside the booth.
  // Its blue parking symbol can be made out but the rates cannot.
  sign('P',-141.46,ground(-139,-529)+1.54,-530.73,-Math.PI/2,.73,.8,
    {bg:'#d7ac32',glow:.13,draw(g,w,h){
      g.fillStyle='#e7c347';g.fillRect(0,0,w,h);
      g.fillStyle='#224871';g.fillRect(0,0,.4*w,.4*h);
      g.font='bold '+h*.33+'px sans-serif';g.fillStyle=white;g.fillText('P',w*.2,h*.21);
      g.fillStyle='#695736';
      for(let j=0;j<6;j++)g.fillRect(w*.12,h*(.49+j*.079),w*(.7+.08*(j%2)),h*.023);
    }});
  const y=ground(-149.38,-535.35);
  box('metal',-149.38,y+.27,-535.35,.052,2.22,.052,silver);
  box('metal',-149.38,y+1.36,-535.35,.69,1.32,.045,silver);
  sign('',-149.38,y+2.02,-535.38,Math.PI,.652,1.28,
    {bg:'#17407c',glow:.23,draw(g,w,h){
      g.fillStyle=white;
      g.font='bold '+.158*h+'px sans-serif';
      for(const [i,text] of ['业主通道','凭证通行'].entries())
        [...text].forEach((ch,j)=>g.fillText(ch,w*(.69-i*.38),h*(.124+.177*j)));
      g.strokeStyle=white;g.lineWidth=.021*h;g.beginPath();
      g.moveTo(.62*w,.784*h);g.lineTo(.35*w,.92*h);
      g.lineTo(.35*w,.817*h);g.moveTo(.35*w,.92*h);g.lineTo(.55*w,.92*h);g.stroke();
    }});
  for(const x of [-158,-149.7,-120.6])cone(kit,x,x===-149.7?-535.66:-532.67);
}

// A thin bronze grid with a circular centre motif, visible from both
// approaches. The top and bottom stiles of each bay meet at the ring.
export function gateGrille({box,buf,lin},x,y,z,w){
  const bronze='#25272a',trim=buf('metal',x,z),glass=buf('mainGateGlass',x,z);
  const uv=[[0,0],[0,1],[1,1],[1,0]];
  for(const s of [-1,1]){
    const v=z+s*1.12;
    // Both views show the distant bars through the green transom.
    const panel=(u,h)=>[x+u,y+h,v-s*.056];
    const half=w/2;
    glass.quad(panel(-half,4.05),panel(-half,4.88),panel(half,4.88),panel(half,4.05),
      [0,0,s],uv,lin('#386769'),undefined,[.98,.51,.51,.98]);
    // The split piers have two thin antenna stays and a square bracket
    // at the crown. Draw each once, from the adjoining inner span.
    if(w>12){
      const post=x+Math.sign(x+139)*w/2;
      for(const d of [-.27,.27])
        box('metal',post+d,y+7.14,z+s*1.68,.052,1.63,.19,silver);
      for(let j=0;j<3;j++)
        box('metal',post,y+8.03+j*.213,z+s*1.677,.54,.154,.11,bronze);
    }
    for(const [h,d] of [[3.97,.11],[4.41,.07],[4.85,.12]])
      box('metal',x,y+h,v,w,d,.14,bronze);
    for(const dx of [0,-.79,.79,-w/2+1.34,w/2-1.34,-w/2+1.92,w/2-1.92])
      box('metal',x+dx,y+4.07,v,.078,.79,.122,bronze);
    for(let i=0;i<20;i++){
      const pt=(k,r)=>[x+r*Math.cos(Math.PI*k/10),y+4.465+r*Math.sin(Math.PI*k/10),v+s*.074];
      trim.quad(pt(i,.329),pt(i+1,.329),pt(i+1,.377),pt(i,.377),[0,0,s],uv,lin(bronze));
    }
    // Two perpendicular ties return to the inner lintel.
    for(const dx of [-w*.25,w*.25])
      box('metal',x+dx,y+3.99,z+s*.55,.086,.12,1.15,bronze);
  }
}

// A flag on each side of the tower in the 2019 street view. Work in
// thirtieths of the fly for the five stars, on the same folds as the field.
export function gateFlag({buf,lin,cyl},x,y,z){
  cyl('metal',x,y+7.55,z,.036,2.64,silver,8,.023);
  const cloth=buf('white',x,z),red=lin('#cf2020'),gold=lin('#ffd74c');
  const point=(u,v,offset=0)=>[x-.066*u,y+10.1-.066*v-.075*u/30,
    z+.16*Math.sin(.34*u-.016*v)*Math.min(1,u/7)+offset];
  const vtx=(u,v,c,offset=0)=>{
    const a=.824*Math.cos(.34*u-.016*v),d=Math.hypot(a,1);
    return cloth.v(...point(u,v,offset),a/d,0,1/d,0,0,...c);
  };
  for(let i=0;i<30;i++){
    const a=vtx(i,0,red),b=vtx(i,20,red),c=vtx(i+1,20,red),d=vtx(i+1,0,red);
    cloth.tri(a,b,c,c,d,a);
  }
  for(const s of [-1,1])for(const [cx,cy,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
    const a=r===3?-Math.PI/2:Math.atan2(5-cy,5-cx);
    const centre=vtx(cx,cy,gold,.029*s);
    for(let i=0;i<=10;i++){
      const t=a+i*Math.PI/5,k=i%2===0?r:r*.382;
      const m=vtx(cx+k*Math.cos(t),cy+k*Math.sin(t),gold,.029*s);
      if(i)cloth.tri(centre,m-1,m);
    }
  }
}
