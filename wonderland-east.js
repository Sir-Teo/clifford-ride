// 福华路 at 名家五街. The mall's through wall stays at the back of
// the shadowed doorway. The five treads and return paving follow grade.
import {parkSign} from './wonderland-dropoff.js';

const north=-767.74565,south=-736.55652,mid=-749.25;
const lo=-757.05,hi=-741.45,topX=581,run=.42,rise=.166,foot=topX+run*5;
const taper=z=>Math.max(0,Math.min(1,(z-north)/(lo-north),(south-z)/(south-hi)));

export function eastApronLift(x,z){
  if(x<569.98||x>594.1||z<north||z>south)return 0;
  const n=x<=topX?5:Math.max(0,Math.ceil((foot-x)/run));
  return .112+rise*n*taper(z);
}

export function atEastApron({x,z,k}){
  return k<3&&x>569.9&&x<593&&z>=north&&z<=south&&
    (x<589.5||z>=lo&&z<=hi);
}

// The side returns die away into the adjoining terrace. Keep each riser
// on the very same X break as the walking surface, including on the ends.
function approach({buf,ground,lin}){
  const up=[0,1,0],east=[1,0,0],uv=[[0,0],[1,0],[1,1],[0,1]];
  const tread=lin('#b5aea1'),edge=lin('#676464'),kerb=lin('#a19c90');
  const stripe=['#cfbfaa','#a9a199','#c3baa9','#998e86'].map(c=>lin(c));
  const at=(x,z,n)=>[x,ground(x,z)+.112+n*rise*taper(z),z];
  const drop=([x,y,z])=>[x,y-.19,z];
  const tile=(x,X,z,Z,n,c)=>{
    const a=at(x,z,n),b=at(x,Z,n),d=at(X,z,n),e=at(X,Z,n);
    const m=buf('pave',x,z);
    m.quad(a,b,e,d,up,[a,b,e,d].map(([x,,z])=>[x*.5,z*.5]),c);
    if(z===north)m.quad(drop(a),a,d,drop(d),[0,0,-1],uv,kerb);
    if(Z===south)m.quad(drop(e),e,b,drop(b),[0,0,1],uv,kerb);
    if(X===594.1)m.quad(drop(e),drop(d),d,e,east,uv,kerb);
  };
  let i=0;
  for(const [a,b,count] of [[north,lo,5],[lo,hi,8],[hi,south,3]]){
    for(let j=0;j<count;j++){
      const z=a+(b-a)*j/count,Z=a+(b-a)*(j+1)/count;
      for(const t of [0,1]){
        const l=t?(z+Z)/2:z,r=t?Z:(z+Z)/2,col=stripe[i++%4];
        tile(570,575.5,l,r,5,col);
        tile(575.5,topX,l,r,5,col);
        tile(foot,587,l,r,0,col);
        tile(587,594.1,l,r,0,col);
      }
      for(let n=5;n>0;n--){
        const x=topX+(6-n)*run;
        tile(x-run,x,z,Z,n,tread);
        buf('white',x,z).quad(at(x,Z,n-1),at(x,z,n-1),at(x,z,n),at(x,Z,n),east,uv,edge);
      }
    }
  }
}

function eastSign(g,w,h){
  parkSign(g,w,h);
  g.save();g.scale(w/800,h/440);
  g.lineWidth=6;g.strokeStyle='#622735';g.fillStyle='white';
  for(const [s,x,y,size] of [['E',564,265,64],['东',603,248,31],['门',603,281,31]]){
    g.font='900 '+size+'px sans-serif';g.strokeText(s,x,y);g.fillText(s,x,y);
  }
  g.restore();
}

export function wonderlandEast(W,top){
  const {ground,buf,lin,box,solid,sign,cyl}=W;
  const red='#963b32',stone='#c8af91',black='#302928',green='#626031';
  const floor=(x,z)=>ground(x,z)+eastApronLift(x,z);
  const block=(x,y,z,w,h,d,c)=>box('plain',x,y,z,w,h,d,c);
  const window=(x,y,z,h,d,k,tint)=>{
    buf('streetWindow',x,z).quad([x,y,z+d/2],[x,y,z-d/2],[x,y+h,z-d/2],[x,y+h,z+d/2],
      [1,0,0],[[k+.003,0],[k+.997,0],[k+.997,1],[k+.003,1]],lin(tint));
  };
  approach(W);
  // The central hall is recessed relative to the shops, closed at the
  // existing mall footprint. Avoid inferring a route through the building.
  block(570.38,25,mid,.64,top-25,9.44,stone);
  window(570.73,26.6,mid,4.58,6.52,4,'#423538');
  // Keep the glass seam readable at walking height.
  for(const s of [-1,1]){
    block(570.78,26.55,mid+s*1.58,.09,4.44,.11,black);
    block(570.82,27.48,mid+s*.14,.09,1.09,.054,'#9e8a67');
  }
  block(570.77,26.55,mid,.07,4.44,.047,black);
  block(570.78,29.98,mid,.1,.12,6.55,black);
  block(570.95,31,mid,.75,1.92,6.63,'#822f2b');
  block(571.99,32.89,mid,2.67,.26,9.32,red);
  block(570.8,33.15,mid,.42,7.41,6.83,'#42505d');
  for(const s of [-1,1]){
    block(571.24,25,mid+s*3.97,1.22,7.91,1.34,stone);
    solid(571.24,mid+s*3.97,1.22,1.34);
    block(571.05,33.15,mid+s*1.15,.12,7.43,.08,black);
  }
  for(let j=0;j<5;j++)block(571.04,33.66+j*1.46,mid,.1,.08,6.87,black);
  solid(570.42,mid,.66,6.6);
  sign('动感乐园 E 东门',571.39,37.8,mid,Math.PI/2,9.2,6.41,{draw:eastSign,pixelsPerMetre:64,glow:1});
  // A dark coffee shop on the south side, olive green juice bar to
  // the north. The upper grids on either side have different rhythms.
  for(const s of [-1,1]){
    const juice=s<0,d=juice?9.55:8,z=mid+s*(4.72+d/2),c=juice?green:black;
    const y=floor(571,z)-.28;
    block(570.72,25,z,1.13,top-25,d,'#d8ac81');
    block(571.42,25,z,.42,7.44,d,c);
    solid(570.95,z,1.37,d);
    window(571.65,y+.12,z,4.12,d-.96,juice?1:3,'#817e7c');
    for(const offset of [-1,1]){
      block(571.69,y+.12,z+offset*1.17,.09,4.12,.09,c);
      block(571.73,y+1.27,z+offset*.16,.12,1.02,.078,'#b88e53');
    }
    sign(juice?'HIMAN JUICE':'STARBUCKS COFFEE',571.67,31.72,z,Math.PI/2,d-.98,.7,{fg:'#fff9df',glow:1});
    block(571.66,32.38,z,1.24,.18,d,juice?red:black);
    block(571.49,33.73,z,.44,7.68,d,red);
    block(571.68,33.92,z,.16,7.29,d-.4,'#3e383b');
    block(571.78,33.92,z,.16,7.29,.16,juice?stone:red);
    for(let j=1;j<4;j++)block(571.79,33.88+j*1.83,z,.24,juice?.32:.15,d-.34,juice?stone:red);
    // The fine grille is visible head-on. Batch it as one sheet of strips.
    if(juice)for(let j=-12;j<=12;j++){
      const u=z+j*.35;
      buf('plain',571.94,u).quad([571.94,33.92,u+.03],[571.94,33.92,u-.03],
        [571.94,41.2,u-.03],[571.94,41.2,u+.03],[1,0,0],
        [[0,0],[1,0],[1,1],[0,1]],lin('#464347'));
    }
  }
  const end=mid-4.72-9.55;
  block(570.6,25,(north+end)/2,1.1,top-25,end-north,'#d5ab80');
  solid(570.6,(north+end)/2,1.1,end-north);
  window(571.17,26.3,(north+end)/2,5.64,end-north-.34,2,'#a49e94');
  // Three café parasols, stone-edged planting and a freestanding directory.
  for(const z of [-754.95,-759.4,-743.45]){
    const x=574.02,y=floor(x,z);
    block(x,y-.09,z,.08,2.74,.08,black);
    cyl('plain',x,y+2.28,z,1.57,.46,z>mid?'#215144':'#d49a96',8,.14);
    block(x,y+.73,z,1.04,.07,1.04,'#644533');
    for(const s of [-1,1]){
      block(x,y-.1,z+s*.85,.47,.55,.46,black);
      block(x,y+.44,z+s*1.04,.47,.51,.071,black);
    }
    solid(x,z,1.04,2.16);
  }
  for(const z of [lo-1.63,hi+1.63]){
    const y=floor(581,z);
    block(580.74,y-1.17,z,5.65,1.42,3.14,'#c1ac87');
    block(580.74,y+.25,z,5.49,.55,3,'#53682d');
    block(580.36,y+.79,z,3.54,.28,2.56,'#657b3d');
    solid(580.74,z,5.65,3.14);
  }
  const x=579.86,z=hi-1,y=floor(x,z);
  block(x,y-.1,z,.47,2.35,1.57,'#4c4742');
  block(x+.24,y+.37,z,.04,1.62,1.32,'#c1b995');
  block(x+.28,y+1.18,z,.05,.16,1.4,'#716349');
  for(let j=0;j<7;j++){
    const q=z-.54+j*.18;
    block(x+.269,y+1.39,q,.01,.53,.089,j%2?'#8b8272':'#958d80');
    block(x+.269,y+.48+(j%2)*.24,q,.01,.29,.15,j%2?'#a99f7b':'#8d9c7a');
  }
  solid(x,z,.47,1.57);
}
