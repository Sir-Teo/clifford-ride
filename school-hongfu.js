// Northern exterior of the raised school field. Baidu, 2019–22, and
// the street registration are described in docs/school-garage.md.
import {MeshStandardMaterial,RepeatWrapping} from './lib/three.module.min.js';
import {cornerWall} from './school-corner.js';
import {northPalms} from './school-north-bend.js';

const west=396.55,east=406.1,end=-549.5;
// Intersect the actual southern edge of road 11. Carry a slight fall
// across the traffic lanes, meeting the paving either side at the ends.
const approach=x=>x>=west&&x<=east;
const toe=x=>-595.9+(413.5-x)*4.9/111.1+4.5*Math.hypot(1,4.9/111.1);
export function schoolEntryLift(x,z){
  if(!approach(x)||z>end||z< -591.2)return 0;
  const d=z-toe(x);
  if(d<-.05)return 0;
  const edge=Math.max(0,1-Math.min((x-west)/.65,(east-x)/.65));
  return .165+.11*Math.max(0,Math.min(1,d/.52))*Math.max(edge,1-Math.max(0,d-2.3)/2.8);
}
export const schoolEntryPlant=(x,z)=>x>west-.58&&x<east+.1&&z>=-589.21&&z<end+.42;

function tiledScreen({mats,cv,tx,buf,lin,ground,box,walls},deck){
  // Small warm-white ceramic tiles, fine grout and a few darker courses.
  const [canvas,g]=cv(128,128);
  g.fillStyle='#adaba5';g.fillRect(0,0,128,128);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const c=Math.round(236+5*Math.sin(i*37+j*14));
    g.fillStyle='rgb('+[c,c-1,c-5]+')';g.fillRect(i*16,j*16,15,15);
  }
  const map=tx(canvas);
  map.wrapS=map.wrapT=RepeatWrapping;
  mats.schoolTile=new MeshStandardMaterial({map,roughness:.75,vertexColors:true});
  // Align the small square courses across the face and the rib returns.
  let lip=deck-.133;
  const tile=(a,b,lo,hi,z,tint,Z=z)=>{
    const u=a===b?z:a,v=a===b?Z:b,uv=(x,y)=>[x*2,(y-lip)*2];
    buf('schoolTile',a,z).quad([b,lo,Z],[a,lo,z],[a,hi,z],[b,hi,Z],
      [Math.sign(Z-z),0,Math.sign(a-b)],
      [uv(v,lo),uv(u,lo),uv(u,hi),uv(v,hi)],lin(tint),0,[.76,.76,1,1]);
  };
  const pale='#e2e1d9',white='#eeece5',steel='#464d51';
  const block=(a,b,y,Y,z,depth,c,m='plain')=>box(m,(a+b)/2,y,z,b-a,Y-y,depth,c);
  // The existing bridge stairs stand just north of the eastern return.
  // The school deck stays at playing level. The screen rises above it.
  for(const [start,stop,n] of [[251.25,355.9,13],[355.9,396.4,6]]){
    // West of the courts the face stands a metre higher over the street,
    // above a level that opens towards the underpass.
    const court=start>355,w=(stop-start)/n,top=deck+(court?1.39:2.4),sill=court?deck-1.04:deck-.3;
    lip=deck-.133+(court?0:.85);
    const face=court?pale:'#c4bdad',recess='#77746b';
    // The first two bays are the rounded corner at 学院路.
    const from=court?0:2,west=start+from*w;
    if(!court)cornerWall({buf,box,ground,lin,walls},lip,top,face,white,steel);
    block(west,stop,lip,top,-580.10,.39,face);
    block(west,stop,top,top+.067,-580.1,.46,white);
    // The continuous shadow and sill pass behind the paired ribs.
    const vent=court?start+3*w:start;
    if(court){
      block(vent,stop,sill,lip,-580.09,.162,'#212525','metal');
      block(vent,stop,sill,sill+.06,-580.16,.22,'#97968a');
    }else{
      // A shaded wall set back under the tiles, with three long openings.
      block(west,stop,sill,lip,-580.19,.08,recess);
      for(const [a,b] of [[274.7,281.3],[285.4,290],[291.6,297.9]])
        block(a,b,lip-.98,lip-.02,-580.25,.05,'#2f3230');
      block(west,stop,lip-.14,lip,-580.26,.12,'#4f4e49');
    }
    for(let i=from;i<n;i++){
      const a=start+i*w,b=a+w,x=(a+b)/2;
      const low=Math.min(ground(a,-580),ground(b,-580))-.24;
      tile(a,b,lip,top,-580.304,face);
      if(court&&i<3){
        block(a,b,low,lip,-580.1,.38,pale);
        tile(a,b,low,lip,-580.3,'#cfcdc5');
      }else{
        // A dark reveal, soffit and narrow vertical divisions sit in
        // shadow below the continuous projecting band of tiles.
        // West of the courts the lower level stands open to the path.
        if(court)block(a,b,low,sill,-580.065,.224,'#aaa8a1');
        else{
          // Boards close the lower level: bare grey ones, and red
          // hoarding with dark frames in the two bays before the ramps.
          const closed=i<6?1.1+Math.max(0,1-i/5)*1.3:0,red=i===9||i===10;
          if(closed){
            block(a,b,low,low+closed,-580.17,.2,'#8d897e');
            block(a,b,low+closed,sill,-580.19,.08,recess);
          }else{
            block(a,b,low,i<11?lip:sill+.35,-580.21,.08,'#6d685e');
            if(red)block(a+.1*w,a+.8*w,low,lip-.1,-580.235,.05,'#641b2d');
            if(red)for(const k of [.3,.52])block(a+k*w,a+k*w+.9,low+.5,lip-.75,-580.25,.04,'#33343c');
          }
        }
        if(court)for(let k=1;k<5;k++)box('metal',a+w*k/5,sill,-580.184,.038,lip-sill,.043,steel);
        if(court&&i<7)for(let k=1;k<7;k++)
          block(a,b,sill+k*.128,sill+k*.128+.026,-580.214,.062,'#515455','metal');
      }
      if(!court&&i>=4||i>=3&&court){
        box('plain',a,low,-580.24,.49,top-low,.19,court?'#9e9f98':'#8b8b84');
        for(const side of [-1,1]){
          const X=a+side*.162,L=X-.1,R=X+.1,H=top+.354,white=court?'#eeece5':'#a5a29a';
          tile(L,R,low,H,-580.58,white);
          tile(R,L,low,H,-580.146,white);
          tile(L,L,low,H,-580.146,white,-580.58);
          tile(R,R,low,H,-580.58,white,-580.146);
          box('white',X,top+.354,-580.361,.212,.025,.446,pale);
        }
      }
      // Reuse the spiral from the boundary visible across 学院路.
      const base=top+(court?.55:.9);
      if(mats.gardenCoil){
        const coil=buf('gardenCoil',x,-580);
        const p=(X,t)=>[X,base+.16*Math.sin(t),-580.108+.16*Math.cos(t)];
        for(let j=0;j<10;j++){
          const t=j*Math.PI/5,T=t+Math.PI/5;
          coil.quad(p(a,t),p(b,t),p(b,T),p(a,T),[0,Math.sin((t+T)/2),Math.cos((t+T)/2)],
            [[0,j/10],[30,j/10],[30,(j+1)/10],[0,(j+1)/10]],[1,1,1]);
        }
      }
    }
    // At the join the taller court post already carries both rails.
    for(let j=from*3;j<n*3+Number(court);j++){
      const x=start+(stop-start)*j/(3*n);
      box('metal',x,top,-580.095,.05,court?1.82:1.3,.055,steel);
    }
    for(const h of [.135,.275,.407])block(west,stop,top+h,top+h+.024,-580.10,.038,steel,'metal');
    if(court){
      block(start,stop,top+1.79,top+1.82,-580.1,.04,steel,'metal');
      buf('rail',start,-580).quad([stop,top+.39,-580.1],[start,top+.39,-580.1],
        [start,top+1.8,-580.1],[stop,top+1.8,-580.1],[0,0,-1],
        [[0,0],[38,0],[38,1],[0,1]],lin('#484d4a'));
    }
  }
}

function parkingEntry({box,walls,ground,buf,lin,cv,tx,mats}){
  // The two raised islands carry tan reader cabinets and white and
  // red barrier arms. The continuation of the garage is out of sight.
  const level=(x,z)=>ground(x,z)+schoolEntryLift(x,z);
  const p=(x,z,h=0)=>[x,level(x,z)+h,z];
  function surface(q,c,m='pave'){
    buf(m,q[0][0],q[0][2]).quad(...q,[0,1,0],q.map(([x,,z])=>[x*.56,z*.56]),c);
  }
  // The generic kerb is cut at neighbouring sample points in each
  // quality profile. Join the two parts of the footway below the tiles.
  function edge(a,b,n){
    const down=([x,y,z])=>[x,ground(x,z)-.042,z];
    buf('pave',a[0],a[2]).quad(b,a,down(a),down(b),n,
      [[0,1],[1,1],[1,.8],[0,.8]],[.51,.5,.49]);
  }
  for(const [a,b] of [[391.1,west],[east,411.6]]){
    const q=(x,d)=>[x,ground(x,toe(x)+d)+.26,toe(x)+d];
    const corners=[q(a,.044),q(a,2.107),q(b,2.107),q(b,.044)];
    surface(corners,[.94,.94,.94]);
    edge(corners[3],corners[0],[0,0,-1]);
    edge(corners[1],corners[2],[0,0,1]);
  }
  const across=[west,397.2,398.71,400.4,402,403.28,404.6,405.45,east];
  for(const [i,x] of across.slice(1).entries()){
    const a=across[i],rows=X=>[-.026,.52,2.3,3.7,5.1].map(d=>toe(X)+d)
      .concat([-584.3,-582.4,-580,-577,-574,-571,-568,-565,-562,-559,-556,-553,end]);
    const r=rows(a),s=rows(x);
    for(let j=1;j<r.length;j++){
      const c=j<5?.79:j>11?.49:.638;
      const q=[p(a,r[j-1]),p(a,r[j]),p(x,s[j]),p(x,s[j-1])];
      surface(q,[c*1.28,c*1.25,c*1.2],'lane');
      if(a===west)edge(q[0],q[1],[-1,0,0]);
      if(x===east)edge(q[2],q[3],[1,0,0]);
      if(j===r.length-1)edge(q[1],q[2],[0,0,1]);
    }
  }
  // A narrow barrier island continues into a line of short posts.
  // Keep these behind the arm, clear of both private traffic lanes.
  for(let i=0;i<12;i++){
    const x=401.71,z=-582.04+i*2.32,y=level(x,z);
    box('metal',x,y-.014,z,.098,.676,.098,'#3b3e43');
    for(const h of [.22,.47])box('white',x,y+h,z,.103,.125,.103,'#c9ad5b');
  }
  walls.push([401.71,-582.04,401.71,-556.52]);
  for(let i=0;i<11;i++){
    const x=397.25+.8*i,z=toe(x)+.73;
    surface([p(x,z,.012),p(x,z+1.247,.012),p(x+.353,z+1.247,.012),p(x+.353,z,.012)],
      lin('#e7e2cf'),'white');
  }
  const gold='#d0a270',dark='#343638',cream='#eee9d9',yellow='#deae43';
  for(const x of [397.72,401.71]){
    const z=-585.45,y=level(x,z);
    box('plain',x,y-.094,z,.61,.249,4.06,yellow);
    for(const s of [-1,1]){
      for(let j=0;j<8;j++)
        box('metal',x+s*.307,y-.008,z+1.77-j*.5,.01,.168,.234,dark,0,.49);
      box('metal',x+.135*s,y,z-2.034,.119,.146,.016,dark,0,0,.34);
      box('metal',x,y+.149,z+s*1.506,.374,1.02,.406,gold);
      box('metal',x,y+1.169,z+s*1.506,.387,.035,.415,cream);
      box('metal',x,y+.892,z+s*1.506-.207,.235,.129,.018,dark);
    }
    box('metal',x,y+.14,z,.085,1.29,.085,dark);
    box('metal',x,y+1.144,z,.533,.39,.107,dark);
    box('white',x+.17,y+1.185,z-.056,.065,.032,.005,'#a1c773');
    box('white',x+1.93,y+.91,z-1.49,3.54,.103,.082,cream);
    for(let j=0;j<6;j++)
      box('white',x+.41+.565*j,y+.913,z-1.534,.24,.097,.01,'#bd3727');
    walls.push([x,z-2.03,x,z+2.03],[x,z-1.49,x+3.7,z-1.49]);
  }
  // A free-standing P with a car pictogram and chevrons facing the turn.
  const [c,g]=cv(192,256);
  g.fillStyle='#202139';g.fillRect(0,0,192,256);
  g.fillStyle='#fffcf3';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 145px serif';g.fillText('P',72,86);
  g.fillRect(106,119,62,25);g.strokeStyle='#fffcf3';g.lineWidth=6;
  g.strokeRect(117,103,40,18);
  for(const k of [111,154])g.fillRect(k,140,9,9);
  g.fillRect(16,171,160,3);
  for(let i=0;i<4;i++)for(let j=-17;j<=17;j++)
    g.fillRect(29+i*32+Math.abs(j)*.73,207+j,16,1);
  const map=tx(c);
  mats.schoolEntry=new MeshStandardMaterial({map,roughness:.74});
  const x=396.016,z=-588.01,y=ground(x,z);
  box('metal',x,y-.083,z,1.085,1.814,.185,'#282637');
  box('plain',x,y-.082,z,1.151,.21,.42,'#646660');
  buf('schoolEntry',x,z).quad([x+.53,y+.17,z-.099],[x-.53,y+.17,z-.099],
    [x-.53,y+1.71,z-.099],[x+.53,y+1.71,z-.099],[0,0,-1],
    [[0,0],[1,0],[1,1],[0,1]],[1,1,1]);
  walls.push([x-.56,z,x+.56,z]);
}

export function schoolHongfu(env,deck){
  // The palms in the south-facing 2021 panorama stand above the
  // parapet. Keep their trunks in the strip before the outer track.
  for(const [i,x] of northPalms.entries()){
    const z=-578.81;
    env.box('plain',x,deck-.056,z,1.25,.365,1.18,'#d3cfc1');
    env.box('plain',x,deck+.307,z,1.106,.017,1.04,'#605642');
    env.items?.push({x,z,y:deck+.279,k:1,s:.587+.045*Math.cos(i*1.71),
      stretch:.94+.057*Math.sin(i*2.61),c:[.88,1.16,.77],azimuth:i*1.37});
  }
  tiledScreen(env,deck);
  parkingEntry(env);
}
