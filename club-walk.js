// Raised shopping walks and metro escalator above the club pool, estimated
// from the Huacheng terrace photo and the poolside reverse view.
import * as T from './lib/three.module.min.js';
import {upperWalk,lowerWalk,surface,strip,walkTop as top} from './club-water.js';
import {clubFrog} from './club-frog.js';

const cream='#f5f1e7',steel='#c6c7bf',slate='#444a4a';
const v=(...p)=>new T.Vector3(...p);
const tileUV=[[0,0],[1,0],[1,1],[0,1]];
const rect=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];
export const opening=[[761.53,-835.8],[766.47,-835.8],[766.47,-825.24],[761.53,-825.24]];

// The pale, charcoal and speckled grey triangular pavers share diagonal
// seams. Bake a repeating sheet with mipmaps so the small cuts disappear
// cleanly at distance.
function pavement(){
  const n=512,data=new Uint8Array(n*n*4);
  let seed=5345;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const cuts=Array.from({length:16*16*2},()=>rnd());
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i>>5,y=j>>5,u=(i%32+.5)/32,w=(j%32+.5)/32;
    const d=(x+y)%2?u+w-1:u-w;
    const r=cuts[(x*16+y)*2+(d>0?1:0)];
    const l=(r<.22?139:r<.61?193:222)+(rnd()-.5)*22;
    const seam=Math.min(u,1-u,w,1-w,Math.abs(d))<.018;
    const c=Math.round(l*(seam?.87:1)),k=(i+j*n)*4;
    data[k]=c;data[k+1]=c;data[k+2]=c-3;data[k+3]=255;
  }
  const map=new T.DataTexture(data,n,n);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.anisotropy=8;map.generateMipmaps=true;map.needsUpdate=true;
  return new T.MeshStandardMaterial({map,vertexColors:true,roughness:.79});
}

function promenade(env,p){
  const {box,buf,lin}=env,north=p===upperWalk;
  surface(env,'clubPavers',p,top,'#ffffff',north?[opening]:[],8.96);
  strip(env,'plain',p,37.43,top,cream);
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],[x,z]=a;
    // The terrace is a solid podium at road level. Manual riders can
    // leave the road here, especially behind the south wing.
    env.walls?.push([...a,...b]);
    const L=Math.hypot(b[0]-x,b[1]-z),dx=(b[0]-x)/L,dz=(b[1]-z)/L;
    const yaw=Math.atan2(-dz,dx);
    // Positive depth faces into the terrace.
    const at=(u,y,d)=>[x+dx*u-dz*d,y,z+dz*u+dx*d];
    const block=(m,c,u,y,d,w,h,t)=>box(m,...at(u,y,d),w,h,t,c,yaw);
    const slab=(c,y,d,h,t)=>block('plain',c,L/2,y,d,L,h,t);
    const panel=(mat,c,l,r,y,Y,d)=>buf(mat,x,z).quad(at(l,y,d),at(r,y,d),at(r,Y,d),at(l,Y,d),
      [dz,0,-dx],tileUV,lin(c));
    const arcade=north?i===9:i===0;
    // Recess alternate two-leaf doors behind the continuous soffit.
    if(arcade){
      slab('#c1b9ac',31.68,1.61,6.1,.18);
      slab('#c8bfb0',37.44,.85,.25,1.7);
      const n=Math.round(L/5.16),pitch=L/n;
      for(let j=0;j<=n;j++){
        const u=.29+j*(L-.58)/n;
        block('plain',cream,u,33.18,.39,.54,4.32,.71);
        block('plain','#aaa296',u,33.2,.39,.62,.32,.77);
        if(j===n)break;
        const mid=(j+.5)*pitch;
        const half=pitch*.41;
        panel('metal','#212f33',mid-half,mid+half,33.25,36.75,1.50);
        for(let k=-2;k<2;k++){
          const centre=mid+(k+.5)*half/2;
          panel('foyer',j%3===1?'#b0c9c7':'#97b9bb',centre-half*.24,centre+half*.24,
            j%3===1?33.33:33.99,36.06,1.475);
          panel('metal','#436568',centre-half*.24,centre+half*.24,36.14,36.65,1.475);
        }
        if(j%3===1)for(const s of [-1,1])
          block('metal',steel,mid+s*.12,34.23,1.43,.032,.63,.04);
        block('white','#f7edd7',mid,37.401,.83,.66,.05,.19);
      }
      for(const end of [0,L])block('plain',cream,end,31.68,.85,.12,6.04,1.7);
    }else{
      strip(env,'plain',[a,b],31.46,37.43,'#e7e4dc',false);
      slab('#98978e',31.42,.045,2.46,.16);
      slab('#c2bdb5',36.02,.028,.068,.098);
    }
    if(north&&i<=1)continue; // meets the hall
    slab('#918d86',37.52,.05,.087,.16);
    slab(cream,38.32,.062,.149,.29);
    function railing(l,r){
      const n=Math.ceil((r-l)/1.65),mid=(r+l)/2;
      block('plain','#e6ddca',mid,top-.03,.186,r-l,.245,.362);
      block('metal',steel,mid,top+1.182,.165,r-l,.057,.073);
      block('metal',slate,mid,top+.005,.534,r-l,.011,.086);
      for(let j=0;j<=n;j++){
        const u=l+j*(r-l)/n;
        block('metal',steel,u,top+.204,.166,.049,.991,.062);
        if(j<n)panel('clubGlass','#aadbcf',u+.03,u+(r-l)/n-.03,top+.261,top+1.173,.166);
      }
    }
    if(!north&&i===0){
      railing(0,14);railing(15.52,L);
    }else railing(0,L);
  }
}

function lawn(env,x,z,w,d,base,y){
  const p=rect(x-w/2,z-d/2,x+w/2,z+d/2);
  strip(env,'white',p,base,y,'#476332');
  surface(env,'hedge',p,y,'#e8e4db',[],1.14);
}

// Green roof, outward leaning glazing, descending paired flights and
// directional metro sign. The floor is cut away inside the balustrades.
function entrance(env){
  const {buf,lin,box,beam}=env;
  const brace=(a,b,r,c=cream,m='white')=>beam(m,v(...a),v(...b),r,r,c);
  const glass=(a,b,c,d,n)=>buf('clubGlass',764,-830).quad(a,b,c,d,n,tileUV,lin('#9ed8ce'));
  strip(env,'metal',opening,33.6,top,'#515e5c');
  box('hedge',764,top-.23,-835.51,4.84,.95,.47,[1.38,1.25,1.05]);
  // Darker stone apron around the entrance with a pair of inlaid bands.
  const apron=w=>rect(760.5-w,-836.2-w,767.5+w,-822.84+w);
  for(const [a,b,c] of [[.71,.64,'#b9b7af'],[.64,.52,slate],[.52,.45,'#c3bdae'],[.45,0,slate]])
    surface(env,'white',apron(a),top+.016,c,[apron(b)]);
  for(const s of [-1,1]){
    const x=764+2.67*s,X=764+3.04*s;
    box('plain',x,top,-829.5,.4,.54,12.54,cream);
    const side=z=>[x,top+.48,z],roof=z=>[X,42.38,z];
    for(let j=0;j<=6;j++){
      const z=-823.43-2.04*j;
      brace(side(z),roof(z),j%2?.043:.141,j%2?steel:cream);
      if(j<6)glass(side(z),side(z-2.04),roof(z-2.04),roof(z),[.994*s,-.112,0]);
      if(j%2===0)brace(roof(z),[764,42.38,z],.15);
    }
    brace(side(-826.55),roof(-827.51),.123);
    brace(side(-831.59),roof(-832.69),.123);
    brace([764+2.3*s,top,-823.52],[764+2.4*s,42.32,-823.52],.122);
  }
  glass([761.33,top,-835.67],[766.67,top,-835.67],[767.04,42.38,-835.67],
    [760.96,42.38,-835.67],[0,0,-1]);
  box('plain',764,42.32,-829.5,6.64,.33,13.41,cream);
  lawn(env,764,-829.5,6.19,12.94,42.643,42.80);
  for(const s of [-1,1]){
    box('white',764+3.22*s,42.63,-829.5,.207,.196,13.41,cream);
    box('white',764,42.637,-829.5+6.592*s,6.24,.189,.231,cream);
  }
  for(const x of [762.82,765.18]){
    // The first and last metre are flat landings.
    box('metal',x,top-.01,-824.65,1.96,.024,1.54,steel);
    box('metal',x,33.69,-835,1.96,.18,1.73,steel);
    for(let j=0;j<26;j++){
      const z=-825.42-.35*j,y=top-.178*j;
      box('metal',x,y-.245,z,1.96,.222,.358,'#727872');
      box('metal',x,y-.028,z+.153,1.92,.017,.034,'#e1bb59');
    }
    for(const d of [-1,1]){
      const X=x+d*1.04;
      const a=[X,top-.07,-825.21],b=[X,33.76,-834.31];
      const A=[X,top+.95,-825.21],B=[X,34.78,-834.31];
      glass(a,b,B,A,[d,0,0]);
      brace(a,b,.17,steel,'metal');brace(A,B,.089,'#202723','metal');
      const t=[X,top+.95,-824.32],u=[X,top+.72,-824.07];
      brace(A,t,.09,slate);brace(t,u,.09,slate);brace(u,[X,top,-824.07],.09,slate);
      glass(a,A,t,[X,top,-824.32],[d,0,0]);
    }
  }
  metroSigns(env);
  clubFrog(env);
}

function metroSigns({sign,box}){
  // Painted Guangzhou metro mark seen through the glazing.
  const logo=(g,w,h)=>{
    g.fillStyle='#b51f29';g.beginPath();g.roundRect(0,0,w,h,w*.13);g.fill();
    g.fillStyle='#f2c339';
    for(const s of [-1,1]){
      g.save();g.translate(w*.5,0);g.scale(w*s,h);g.beginPath();
      g.moveTo(.021,.896);g.lineTo(.156,.896);g.bezierCurveTo(.152,.41,.16,.32,.37,.09);
      g.lineTo(.205,.09);g.bezierCurveTo(.009,.37,.021,.48,.021,.896);g.fill();g.restore();
    }
  };
  sign('',767.012,41.08,-825.11,Math.PI/2,1.23,1.23,{draw:logo,glow:.37});
  sign('通往地铁站',766.954,40.265,-825.11,Math.PI/2,1.44,.309,{fg:'#ffffff',fill:.97});
  box('metal',764,41.6,-823.51,4.46,.8,.135,'#2c3738');
  sign('',762.28,42,-823.406,0,.62,.62,{draw:logo,glow:.4});
  sign('通往地铁站  ↓',764.36,42,-823.402,0,3.12,.526,{fg:'#f6f2e4',fill:.92});
}

// The compact terrace keeps the actual opening, leaning sides and green
// roof. Two inclined ribbons replace the individual treads under glass.
export function compactEntrance(env){
  const {buf,mats,lin}=env;
  ensureClubGlass(mats);
  const panel=(m,a,b,c,d,n,tint)=>buf(m,764,-830).quad(a,b,c,d,n,tileUV,lin(tint));
  const roof=rect(760.68,-836.205,767.32,-822.795);
  const apron=rect(760.5,-836.2,767.5,-822.84);
  surface(env,'metal',rect(759.86,-836.84,768.14,-822.2),top+.016,slate,[apron]);
  surface(env,'white',roof,42.32,cream);
  strip(env,'white',roof,42.32,42.8,cream);
  surface(env,'white',roof,42.8,cream);
  surface(env,'white',rect(760.905,-835.97,767.095,-823.03),42.81,'#659441');
  strip(env,'metal',opening,33.6,top,slate);
  surface(env,'metal',opening,33.605,slate);
  surface(env,'metal',rect(761.72,-835.78,766.28,-834.3),33.76,steel);
  for(const side of [-1,1]){
    const x=764+2.67*side,X=764+3.04*side;
    const foot=z=>[x,top+.48,z],head=z=>[X,42.32,z],normal=[side*.994,-.112,0];
    panel('clubGlass',foot(-823.43),foot(-835.67),head(-835.67),head(-823.43),normal,'#9ed8ce');
    strip(env,'white',[[x,-823.43],[x,-835.67]],top,top+.49,cream,false);
    for(let i=0;i<=6;i++){
      const z=-823.43-i*2.04;
      const post=(p,d)=>[p[0]+side*.032,p[1],p[2]+d];
      panel('white',post(foot(z),-.063),post(foot(z),.063),post(head(z),.063),post(head(z),-.063),normal,cream);
    }
    for(const z of [-826.55,-831.59]){
      const p=foot(z),q=head(z-1.01);
      panel('white',p,foot(z+.134),head(z-.876),q,normal,cream);
    }
    const lane=764+1.18*side;
    surface(env,'metal',rect(lane-.98,-825.24,lane+.98,-823.88),top+.02,steel);
    panel('metal',[lane-1.04,top,-825.24],[lane+1.04,top,-825.24],
      [lane+1.04,33.76,-834.31],[lane-1.04,33.76,-834.31],[0,.888,-.462],'#727872');
    for(const d of [-1,1]){
      const a=lane+d*1.04;
      // Flat landing, then a single continuous dark handrail down the flight.
      const edge=(z,y,w=0)=>[a+w,y,z];
      const rail=(z,y,t,h)=>panel('metal',edge(z,y,-.053),edge(z,y,.053),
        edge(t,h,.053),edge(t,h,-.053),[0,1,0],'#202723');
      panel('clubGlass',edge(-825.24,top),edge(-825.24,top+.96),edge(-834.31,34.72),
        edge(-834.31,33.76),[d,0,0],'#9ed8ce');
      rail(-825.24,top+.96,-834.31,34.72);
      rail(-824.07,top+.96,-825.24,top+.96);
      panel('metal',edge(-824.07,top,-.053),edge(-824.07,top,.053),
        edge(-824.07,top+.96,.053),edge(-824.07,top+.96,-.053),[0,0,1],'#202723');
    }
  }
  panel('clubGlass',[761.33,top,-835.67],[766.67,top,-835.67],[767.04,42.32,-835.67],
    [760.96,42.32,-835.67],[0,0,-1],'#9ed8ce');
  metroSigns(env);
  clubFrog(env);
}

// Two small groups of cream octagons on the north-east apron appear in
// successive aerials. Table tops, backrests and shade folds are inferred.
function parasol({buf,lin,box,cyl},x,z,yaw){
  const b=buf('white',x,z),peak=top+3.57,r=2.45;
  const rim=(j,y)=>[x+r*Math.cos(yaw+j*Math.PI/4),y,z+r*Math.sin(yaw+j*Math.PI/4)];
  for(let j=0;j<8;j++){
    const t=yaw+(j+.5)*Math.PI/4,d=[Math.cos(t),0,Math.sin(t)];
    const a=rim(j,top+2.68),c=rim(j+1,top+2.68);
    const n=[d[0]*.366,.931,d[2]*.366],k=b.nv;
    const tint=lin(j%2?'#ede9d9':'#faf5ed');
    for(const p of [a,c,[x,peak,z]])b.v(...p,...n,0,0,...tint);
    b.tri(k,k+1,k+2);
    b.quad(a,c,rim(j+1,top+2.55),rim(j,top+2.55),d,tileUV,lin('#e4dfd1'));
  }
  cyl('metal',x,top,z,.053,3.63,slate,10);
  cyl('metal',x,top,z,.29,.09,slate,10);
  cyl('plain',x,top+.72,z,.715,.075,'#c2aa88',20);
  for(let j=0;j<4;j++){
    const a=yaw+j*Math.PI/2;
    const seat=(r,y,w,h,d,c)=>box('metal',x+Math.sin(a)*r,top+y,z+Math.cos(a)*r,w,h,d,c,a);
    seat(1.13,.405,.55,.066,.51,'#a78b68');
    seat(1.357,.47,.56,.43,.053,'#9b7452');
    seat(1.13,0,.083,.41,.083,slate);
    seat(1.13,0,.412,.035,.39,slate);
  }
}

// Planter centres and dimensions. The last three optional numbers offset
// and scale the trunk to open the view onto the metro sign.
export const walkBeds=[[771.2,-831.58,4.45,8.4,.54,-2.17,.52],[749.46,-837.29,9.8,5.87],
    [735.56,-846.26,5.48,6.3],[729.73,-776.25,10,2.3]];

// The station portals also need clear glazing when the compact renderer
// omits the promenades and pool.
export function ensureClubGlass(mats){
  mats.clubGlass??=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:.15,metalness:.12,transparent:true,opacity:.237,depthWrite:false});
}

export function clubWalk(env){
  const {mats,box,cyl}=env;
  mats.clubPavers??=pavement();
  ensureClubGlass(mats);
  promenade(env,upperWalk);promenade(env,lowerWalk);
  entrance(env);
  for(const [x,z,yaw] of [[760,-845.26,.42],[765.74,-842.93,.21],[759.72,-839.65,.67],
    [737.88,-853.26,.07],[743.69,-852.12,.34]])parasol(env,x,z,yaw);
  const plants=[];
  for(const [x,z,w,d,dx=0,dz=0,s=.67] of walkBeds){
    box('plain',x,top-.01,z,w,.535,d,cream);
    lawn(env,x,z,w-.47,d-.47,top+.516,top+.602);
    const X=x+dx,Z=z+dz;
    plants.push({x:X,z:Z,y:top+.576,k:0,s,c:[1.33,1.25,1.02]});
    for(let i=0;i<3;i++){
      const a=i*Math.PI*2/3;
      env.beam('plain',v(X+.76*Math.cos(a),top+.59,Z+.76*Math.sin(a)),
        v(X,top+1.64,Z),.048,.048,'#b39b74');
    }
    const n=Math.floor((w-1)*1.13);
    for(let i=0;i<=n;i++)for(const j of [-1,1])
      plants.push({x:x+(i/n-.5)*(w-1.2),z:z+j*(d/2-.57),y:top+.575,k:2,
        s:.78+.14*Math.sin(i*4+j),c:[1.17,1.33,1.05]});
    cyl('metal',x+w*.5+.22,top,z+.5,.048,2.78,'#777e7a',8);
    cyl('white',x+w*.5+.22,top+2.78,z+.5,.292,.157,'#ebe7d9',16);
  }
  return plants;
}
