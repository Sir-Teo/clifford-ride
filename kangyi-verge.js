import {gardenFront,serviceFront} from './kangyi-third.js';
import {dquPlants} from './dqu-plants.js';

// The stone piers on the two sides of the entrance are taller than
// those supporting the garden fence. Keep the foliage below the iron.
const uv=(w=1,h=1,l=0,b=0)=>[[l,b],[l+w,b],[l+w,b+h],[l,b+h]];
const up=[0,1,0],cream=[.8,.771,.704],coping=[.592,.548,.46],iron=[.026,.025,.021];

export function kangyiVerge(entry,{front:wall,ground,roadGap,indoors,items,blocked,buf,walls,rng}){
  if(entry.gardenDepth)entry={...entry,depth:entry.gardenDepth};
  if(wall){
    const side=serviceFront(wall);
    if(side)kangyiVerge(side,{ground,roadGap,indoors,items,blocked,buf,walls,rng});
    entry=gardenFront(wall,entry);
  }
  const {x,z,dx,dz,nx,nz,bay,width,depth}=entry;
  const point=(s,y,d)=>[x+dx*s+nx*d,y,z+dz*s+nz*d];
  const normal=(s,d,h=0)=>[dx*s+nx*d,h,dz*s+nz*d];
  const at=(s,d)=>[x+dx*s+nx*d,z+dz*s+nz*d];
  const grade=(s,d)=>ground(...at(s,d));
  const end=(bay+.5)*width-.25,start=1.665;
  const seed=Math.round(x*7807+z*821),r=rng(seed);
  const masonry=buf('plain',x,z),ironwork=buf('walkupIron',x,z);
  const hedge=buf('hedge',x,z),spray=buf('dquFoliage',x,z);
  const front=normal(0,1);

  // A few streets have existing trees or cars between the building
  // and the kerb. Preserve the trunks, underplanting and parking.
  const clearances=[];
  for(const item of items){
    if(Math.abs(item[0]-10*x)>160||Math.abs(item[1]-10*z)>160)continue;
    const a=item[0]/10,b=item[1]/10,k=item[2];
    if(blocked({x:a,z:b,k}))continue;
    const s=(a-x)*dx+(b-z)*dz,d=(a-x)*nx+(b-z)*nz;
    if(d<0||d>6)continue;
    if(k===4){
      const u=Math.sin(item[3]/100),v=Math.cos(item[3]/100);
      const l=Math.abs(u*dx+v*dz),w=Math.abs(u*nx+v*nz);
      clearances.push([s,d,2.6*l+1.2*w,2.6*w+1.2*l]);
    }else{
      const radius=k===2?.34:k===3?.18:.372;
      clearances.push([s,d,radius,radius]);
    }
  }

  for(const side of [-1,1]){
    let limit=entry.sides?entry.sides[side<0?0:1]:end;
    while(limit>start+1&&roadGap(...at(entry.sides?side*limit:limit,entry.probe??1.95))<.46)limit-=.5;
    if(limit<=start+1)continue;
    const count=Math.max(1,Math.round((limit-start)/3.12)),step=(limit-start)/count;
    const obstacles=clearances.filter(([s,,w])=>s*side+w>=start-.28&&s*side-w<=limit+.28);
    const clearance=Math.min(depth+.53,...obstacles.map(([,d,,h])=>d-h));
    const D=Math.max(1.295,Math.min(2.32,depth-.705,clearance-.275));
    const green=[.66+r()*.193,.495+r()*.161,.735+r()*.226];
    const ht=.482+r()*.171;
    const runs=[],leaves=rng(seed+side*1039);
    let previous=false,flowered=false;

    function pier(s,gate){
      const y=grade(s,D),h=gate?1.988:1.584,w=gate?.203:.167;
      // Straight shaft, projecting plinth, moulded cornice and sloped weather cap.
      const tier=(a,b,W,V,tint)=>{
        const rise=b-a,d=W-V,l=Math.hypot(rise,d);
        for(const k of [-1,1]){
          masonry.quad(point(s-W,y+a,D+k*W),point(s+W,y+a,D+k*W),
            point(s+V,y+b,D+k*V),point(s-V,y+b,D+k*V),normal(0,k*rise/l,d/l),uv(.14,(b-a)/3),tint);
          masonry.quad(point(s+k*W,y+a,D-W),point(s+k*W,y+a,D+W),
            point(s+k*V,y+b,D+V),point(s+k*V,y+b,D-V),normal(k*rise/l,0,d/l),uv(.14,(b-a)/3),tint);
        }
      };
      tier(-.223,h,w,w,cream);
      if(gate){
        tier(-.17,.571,w+.05,w+.05,cream);
        tier(.571,.632,w+.05,w,coping);
        // Unlettered recessed panels on the taller posts.
        for(const [a,t,c] of [[.142,.006,coping],[.115,.011,cream]]){
          const p=(offset,H)=>point(s+offset,y+H,D+w+t);
          masonry.quad(p(-a,.846-a),p(a,.846-a),p(a,1.675+a),p(-a,1.675+a),front,uv(.1,.33),c);
        }
      }
      tier(h,h+.049,w,w+.054,coping);
      tier(h+.049,h+.13,w+.054,w+.054,cream);
      const tip=gate?.058:w+.054,H=y+h+(gate?.255:.13);
      if(gate)tier(h+.13,h+.255,w+.054,tip,cream);
      masonry.quad(point(s-tip,H,D-tip),point(s+tip,H,D-tip),point(s+tip,H,D+tip),
        point(s-tip,H,D+tip),up,uv(.18,.18),cream);
      if(!gate&&!flowered&&r()<.22){
        dquPlants({s,y:H,d:D,w:.87,point,buf,x,z,dx,dz,rng,trailing:false,seed:seed+Math.round(s*117)});
        flowered=true;
      }
    }

    for(let i=0;i<count;i++){
      const l=start+i*step,L=start+(i+1)*step,a=side*l,b=side*L;
      const gap=Math.min(...obstacles.filter(([s,,w])=>s*side+w>l-.275&&s*side-w<L+.275)
        .map(([,d,,h])=>d-h));
      const clear=[a,(a+b)*.5,b].every(s=>!indoors(...at(s,D+.35))&&roadGap(...at(s,D))>.62);
      if(!clear||gap<D+.245){previous=false;continue}
      if(!previous)pier(a,!i);
      pier(b,false);
      previous=true;
      walls.push([...at(a,D),...at(b,D)]);
      const h=grade(a,D),H=grade(b,D);
      const panel=(out,y,Y,c,m=masonry,tex=uv(step/3,(Y-y)/3))=>m.quad(
        point(a,h+y,D+out),point(b,H+y,D+out),point(b,H+Y,D+out),point(a,h+Y,D+out),
        normal(0,Math.sign(out)||1),tex,c);
      for(const k of [-1,1])panel(k*.099,-.18,.539,cream);
      panel(.105,.471,.532,coping);
      masonry.quad(point(a,h+.539,D-.099),point(b,H+.539,D-.099),point(b,H+.539,D+.099),
        point(a,h+.539,D+.099),up,uv(step/3,.067),coping);
      panel(0,.532,1.527,iron,ironwork,uv(step/1.175));
      if(i===0){
        // Short returns close the garden against the plaster beside the
        // door. They stop at the masonry, clear of the porch columns.
        const back=grade(a,.003),n=normal(-side,0);
        for(const u of [a-.077,a+.077]){
          masonry.quad(point(u,back-.17,.003),point(u,h-.17,D),point(u,h+.539,D),
            point(u,back+.539,.003),normal(Math.sign(u-a),0),uv(D/3,.24),cream);
        }
        masonry.quad(point(a-.077,back+.539,.003),point(a-.077,h+.539,D),
          point(a+.077,h+.539,D),point(a+.077,back+.539,.003),up,uv(D/3,.05),coping);
        ironwork.quad(point(a,back+.534,.003),point(a,h+.534,D),point(a,h+1.527,D),
          point(a,back+1.527,.003),n,uv(D/1.175),iron);
        walls.push([...at(a,.003),...at(a,D)]);
      }
      if(!i&&r()<.3){
        for(let j=0;j<7;j++)panel(-.078,.571+j*.134,.697+j*.134,[.183,.093,.049]);
      }

      // Rounded, clipped hedge with new shoots along the top edge. Leave
      // room between the foliage, trees, path and paved carriageway.
      if(gap<D+.805||[a,b].some(s=>roadGap(...at(s,D+.77))<.31))continue;
      if(runs.at(-1)?.[1]===l)runs.at(-1)[1]=L;
      else runs.push([l,L]);
    }

    gardenHedge({runs,point,normal,grade,hedge,spray,r,leaves,side,D,ht,green});
  }
}

// Use the same rounded section on interrupted garden runs along 3rd Street.
// These sit in front of the existing fence posts and follow their terrain.
export function kangyiStreetHedge({buf,ground,rng},a,b,nx,nz){
  const [x,z]=a,length=Math.hypot(b[0]-x,b[1]-z);
  const dx=(b[0]-x)/length,dz=(b[1]-z)/length;
  const point=(s,h,d)=>[x+dx*s+nx*d,h,z+dz*s+nz*d];
  const normal=(u,v,h=0)=>[dx*u+nx*v,h,dz*u+nz*v];
  const grade=(s,d)=>ground(x+dx*s+nx*d,z+dz*s+nz*d);
  const seed=Math.round(x*771+z*133),r=rng(seed);
  gardenHedge({runs:[[0,length]],point,normal,grade,hedge:buf('hedge',x,z),
    spray:buf('dquFoliage',x,z),r,leaves:rng(seed+195),side:1,D:0,ht:.43+r()*.32,
    green:[.58+r()*.249,.41+r()*.164,.61+r()*.18]});
}

function gardenHedge({runs,point,normal,grade,hedge,spray,r,leaves,side,D,ht,green}){
  // Continue the foliage at rail joins. Each ring follows the terrain,
  // with a smaller rounded cross-section at each free end of the hedge.
  for(const [a,b] of runs){
    const length=b-a,steps=Math.max(4,Math.round(length/.75));
    const edge=[[.197,-.124,-.66,-.746],[.151,ht-.13,-.969,.247],
      [.275,ht-.013,-.275,.961],[.607,ht,.213,.977],
      [.746,ht-.118,.896,.444],[.734,.165,.981,-.194],[.651,-.113,.78,-.625]];
    let last;
    for(let j=-1;j<=steps+1;j++){
      const end=j===-1||j===steps+1,k=j<0?-side:side,scale=end?.66:1;
      const u=j<0?0:j>steps?length:.116+(length-.232)*j/steps;
      const s=side*(a+u),y=grade(s,D+.46),jitter=r()*.058-.029;
      const ring=hedge.nv;
      let v=0;
      for(const [i,[o,h,n,d]] of edge.entries()){
        if(i)v+=Math.hypot(o-edge[i-1][0],h-edge[i-1][1]);
        const q=end?normal(k*.8,n*.6,d*.6):normal(0,n,d);
        const light=(.844+r()*.35)*(h<0?.22:h<.2?.519:1);
        hedge.v(...point(s,y+(h+jitter)*scale,D+.46+(o-.46)*scale+jitter*.54),...q,
          u*.946,v,green[0]*light,green[1]*light,green[2]*light);
        if(last!==undefined&&i)hedge.tri(last+i-1,last+i,ring+i,ring+i,ring+i-1,last+i-1);
      }
      if(end){
        // Project the end face across the width of the hedge, avoiding
        // a zero-width strip of the repeating texture at the cap.
        const cap=hedge.nv;
        for(const [i,[o,h]] of edge.entries()){
          const tint=h<0?.26:h<.2?.52:.851;
          hedge.v(...point(s,y+(h+jitter)*scale,D+.46+(o-.46)*scale+jitter*.54),
            ...normal(k,0),o*scale,h*scale,...green.map(c=>c*tint));
          if(i>=2)hedge.tri(cap,cap+i-1,cap+i);
        }
      }
      last=ring;
    }
    const tips=Math.round(length*8.35);
    for(let j=0;j<tips;j++){
      const u=.112+(j+leaves())/tips*(length-.224),s=side*(a+u),leafy=leaves()>.36;
      const y=grade(s,D+.46)+(leafy?ht-.138:.105+leaves()*.147);
      const d=D+(leafy?.451+leaves()*.202:.715);
      const w=.105+leaves()*.064,lean=(leaves()-.5)*.412,rise=.202+leaves()*.118;
      const tile=leaves()<.051?Math.floor(leaves()*4):4+Math.floor(leaves()*4),v=tile<4?.505:.005;
      const turn=(leaves()-.5)*1.72;
      const p=(sign,q)=>point(s+lean*q+sign*w*Math.cos(turn),y+rise*q,
        d+.065*q+sign*w*Math.sin(turn));
      spray.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),normal(-Math.sin(turn),Math.cos(turn)),
        uv(.244,.49,(tile%4)*.25+.003,v),[.894,.721,.764],undefined,[.36,.38,1,1]);
    }
  }
}
