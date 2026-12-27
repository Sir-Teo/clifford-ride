// Sloping end walls of the transport building. The corner in the October
// 2025 view has a pink diamond rainscreen with a pale diagonal return.
import {stopRailing,boardingCovers} from './transport-stop.js';
function wall(env,[x,z],[X,Z]){
  const L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L,yaw=-Math.atan2(s,c);
  const pos=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v];
  const block=(u,y,v,w,h,d,col,m='metal')=>env.box(m,...pos(u,y,v),w,h,d,col,yaw);
  function panel(a,b,y,Y,v,col,m='metal'){
    env.buf(m,x,z).quad(pos(a,y,v),pos(b,y,v),pos(b,Y,v),pos(a,Y,v),[-s,0,c],
      [[0,0],[(b-a)/3,0],[(b-a)/3,(Y-y)/3],[0,(Y-y)/3]],env.lin(col));
  }
  return {env,L,c,s,yaw,pos,block,panel,ground:u=>env.ground(x+c*u,z+s*u)};
}

// Clip half diamonds against all four edges. A small reveal exposes
// the joint behind each tile, including those along the bevel.
function clip(points,axis,limit,side){
  const q=[];
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length];
    const inside=(a[axis]-limit)*side>=0;
    if(inside)q.push(a);
    if((a[axis]-limit)*(b[axis]-limit)<0){
      const t=(limit-a[axis])/(b[axis]-a[axis]);
      q.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
    }
  }
  return q;
}
export function stationDiamonds(env,a,b,start,end,lo,hi,depth){
  const {panel,pos,s,c}=wall(env,a,b),batch=env.buf('metal',...a);
  const colours=['#edc3c9','#eac1c9','#e8bdc5','#efc4c7','#e9bfc5','#ecc4d0'];
  panel(start,end,lo,hi,depth-.026,'#877982');
  for(let i=0;lo+1.34*i<hi+1.34;i++){
    for(let j=0;j*2.1<end-start+1.1;j++){
      const u=start+2.1*j+1.05*(i%2),v=lo+1.34*i;
      let points=[[u-1.039,v],[u,v-1.327],[u+1.039,v],[u,v+1.327]];
      for(const [axis,edge,side] of [[0,start,1],[0,end,-1],[1,lo,1],[1,hi,-1]])
        points=clip(points,axis,edge,side);
      if(points.length<3)continue;
      const k=batch.nv,pink=colours[(7*i+j*11+i*j)%colours.length];
      for(const [h,y] of points){
        const band=y-lo-(h-start)*.69;
        const col=band<1.45?'#b5ccd6':band<2.4?'#e5d9dd':pink;
        batch.v(...pos(h,y,depth),-s,0,c,h,y,...env.lin(col));
      }
      for(let r=2;r<points.length;r++)batch.tri(k,k+r-1,k+r);
    }
  }
}

const dark='#202c34',silver='#adbac4',joint='#25353e',tile='#465462';
function glazed({panel,block},a,b,y,Y,columns,rows,fin=4){
  const w=(b-a)/columns,h=(Y-y)/rows;
  panel(a,b,y,Y,0,joint);
  for(let i=0;i<columns;i++){
    const u=a+i*w;
    for(let j=0;j<rows;j++){
      const v=y+j*h;
      const col=j===0?'#52778b':['#799db3','#729bb2','#7ca3b8','#769bb1'][(i+2*j+i*j)%4];
      panel(u+.024,u+w-.024,v+.024,v+h-.024,.045,col,'stationGlass');
    }
    if(i%fin===0){
      block(u+.072,y-.07,.16,.143,Y-y+.21,.39,dark);
      block(u+.071,y,.364,.129,Y-y,.045,silver);
    }
  }
}
function stripLights({block},a,b,y){
  for(let u=a+1.72;u<b;u+=3.38){
    block(u,y,-2.9,.81,.105,.27,dark);
    block(u,y-.04,-2.9,.7,.056,.19,'#fff3d8','white');
  }
}
function service({panel,block,ground},a,b,spans){
  const w=(b-a)/spans;
  for(let j=0;j<spans;j++){
    const u=a+j*w,m=u+w/2,y=ground(m);
    panel(u,u+w,y-1,37.55,0,tile,'plain');
    const g=y+.29,H=Math.min(4.97,36.75-g);
    const shutter=j%4===0;
    panel(u+.35,u+w-.35,y-.4,g+H,.024,dark);
    if(shutter){
      for(let i=0;i<21;i++)
        panel(u+.46,u+w-.46,g+(i+.04)*H/21,g+(i+.96)*H/21,.045,i%2?'#596674':'#697581');
      block(m,g+H,.076,w-.59,.26,.125,silver);
    }else{
      for(let k=0;k<4;k++){
        const l=u+.39+k*(w-.78)/4;
        panel(l+.046,l+(w-.78)/4-.046,g,g+H-.12,.053,'#3d6378','stationGlass');
      }
      block(m,g+2.67,.073,w-.79,.083,.058,dark);
      block(m,g+1.06,.085,w-.9,.05,.014,silver);
      for(const d of [-1,1])block(m+d*.16,g+.74,.098,.039,.77,.065,silver);
    }
    for(let yy=g+H+.55;yy<37.32;yy+=1.39){
      panel(u,u+w,yy,yy+.049,.025,joint);
    }
    block(u+.13,y-.6,.04,.26,37.99-y,.115,'#69767e','plain');
    block(u+.13,y+2.32,.112,.148,.58,.056,'#dbdcd6','white');
  }
}
function loadingDeck(e){
  const {panel,block}=e;
  const level=u=>e.ground(u)+.18,y=level(0);
  // Deep reveal at the kerb. These pads finish just inside the mapped
  // perimeter. Through traffic keeps the full width of the service road.
  panel(0,17.12,26.45,37.7,-6.2,'#222934','plain');
  const lane=(a,b,v,V,offset,col)=>{
    const p=(u,t)=>e.pos(u,level(u)+offset,t);
    const [x,,z]=e.pos(a,0,0);
    e.env.buf('plain',x,z).quad(
      p(a,v),p(a,V),p(b,V),p(b,v),[0,1,0],[[0,0],[0,V-v],[b-a,V-v],[b-a,0]],e.env.lin(col));
  };
  for(const [a,b] of [[0,6.55],[6.55,12.65],[12.65,17.12]])
    lane(a,b,-6.24,.05,0,'#9c9b97');
  block(8.56,35.98,-3.07,17.14,1.57,6.31,tile,'plain');
  panel(0,17.1,36.13,37.48,.104,'#4c697e','stationGlass');
  block(8.57,35.88,.04,17.14,.125,.42,silver);
  stripLights(e,0,17.1,35.89);
  for(const u of [.41,2.04,16.6]){
    block(u,y,-2.99,.71,35.99-y,6.1,'#424f58','plain');
    block(u,y+.32,.08,.55,1.11,.059,'#24272a');
    for(let i=0;i<3;i++)block(u,y+.41+i*.37,.113,.526,.136,.017,'#d6aa33','white');
  }
  for(const u of [3.35,15.85])lane(u-.05,u+.05,-4.38,0,.01,'#e6ded2');
  lane(3.35,15.85,-.17,-.08,.01,'#e1dcd1');
  // The edge projects as a cantilever over a bus-length recess.
  for(let u=3;u<16;u+=2.13)block(u,35.61,-3,.209,.37,6.14,'#58626a');
}
function west(env,t){
  const e=wall(env,t.p[0],t.p[1]),{L,panel,block}=e;
  loadingDeck(e);
  service(e,17.1,L,5);
  // Covered walkway to the hotel, centred at 19.35 m along the west wall.
  panel(16.52,22.1,37.43,43.95,0,dark);
  panel(17.46,21.25,38.55,42.28,.054,'#274052','stationGlass');
  for(const u of [16.78,21.89])block(u,37.43,.16,.42,6.54,.39,joint);
  glazed(e,0,16.52,37.55,43.9,8,3);
  glazed(e,22.1,L,37.55,43.9,16,3);
  glazed(e,0,L,43.9,t.top-.25,28,8);
  for(const v of [37.55,43.9]){
    block(L/2,v-.12,.105,L,.12,.305,dark);
    block(L/2,v,.158,L,.072,.291,silver);
  }
}
export function makeTransportSides(env,t){
  west(env,t);
  for(const i of [1,3,5]){
    const a=t.p[i],b=t.p[(i+1)%6],e=wall(env,a,b);
    const {L,panel,block}=e;
    if(i===5){
      // The tall rotated diamond field is continuous with the billboard
      // surround on the north elevation. No new commercial tenant implied.
      panel(0,L,25,37.55,0,'#43535e','plain');
      glazed(e,0,L,28.55,35.98,5,3);
      block(L/2,35.92,.23,L,.3,.64,silver);
      stationDiamonds(env,a,b,0,L,37.55,t.top-.23,.09);
    }else{
      service(e,0,L,i===1?3:8);
      if(i===1){
        glazed(e,0,L,37.55,t.top-.23,12,11);
      }else{
        glazed(e,0,L,37.55,43.9,28,3);
        stationDiamonds(env,a,b,0,L,43.9,t.top-.23,.09);
        for(const f of [.24,.5,.76]){
          block(L*f,46.05,.18,9.42,11.42,.218,dark);
          for(let n=0;n<47;n++)
            block(L*f,46.25+.232*n,.32,9.13,.125,.19,n%4?'#64727a':'#75828a');
        }
      }
      block(L/2,37.37,.091,L,.18,.31,joint);
      block(L/2,43.81,.114,L,.11,.38,silver);
    }
  }
  // Folded coping along the full four-storey roof at both ends.
  for(const i of [0,1,3,5]){
    const {block,L}=wall(env,t.p[i],t.p[(i+1)%6]);
    block(L/2,t.top-.28,0,L,.28,.36,dark);
    block(L/2,t.top-.068,.012,L,.068,.406,silver);
  }
}

// White hoops on the median between the two opposing bus roads, visible
// in both the 2022 and 2025 photographs. Each section steps down with the
// road. Keep the short gaps at the ends open for turning movements.
export function transportMedian(env,t){
  const {L,c,s,pos,block,yaw}=wall(env,t.p[2],t.p[3]);
  const v=9.68,n=27,length=(L-3.4)/n;
  const level=u=>{
    const [x,,z]=pos(u,0,v);
    return env.ground(x,z)+.29;
  };
  const pipe=env.buf('metal',...t.p[2]),light=env.lin('#ebece5'),shade=env.lin('#a9afa9');
  for(let i=0;i<=n;i++){
    const a=1.4+i*length,y=level(a);
    block(a,y-.15,v,.29,.24,.37,'#3d434a');
    block(a,y+.09,v,.093,1.01,.093,'#f2f3ed');
    block(a,y+1.1,v,.122,.066,.122,'#cdd1ce');
    block(a,y+.74,v,.099,.11,.106,'#e3ae45','white');
    if(i===n)break;
    const slope=(level(a+length)-y)/length;
    const rise=u=>y+slope*(u-a);
    const tilt=Math.atan(slope);
    for(const h of [.125,.567])
      env.box('metal',...pos(a+length/2,y+slope*length/2+h,v),
        length*Math.hypot(1,slope),.039,.045,'#d0d5d3',yaw,0,tilt);
    // Folded white strip with a shadowed back edge. The arch lies on
    // the same grade as the two horizontal rails, no staircase at joints.
    const d=(length-.124)/10,r=d*.444;
    for(let j=0;j<10;j++){
      const u=a+.062+d*(j+.5);
      let prev;
      for(let k=-1;k<=7;k++){
        const angle=Math.PI*Math.max(0,Math.min(6,k))/6;
        const offsets=[-.0175,.0175].map(g=>{
          const X=u-(r+g)*Math.cos(angle),Y=k<0||k>6?.132:.923+(r+g)*Math.sin(angle);
          return [X,rise(X)+Y];
        });
        const p=offsets.map(([x,h])=>pos(x,h,v));
        if(prev)pipe.quad(prev[0],prev[1],p[1],p[0],[-s,0,c],[[0,0],[1,0],[1,1],[0,1]],
          k<6?light:shade);
        prev=p;
      }
    }
  }
  const [x,,z]=pos(L/2,0,v);
  env.solid(x,z,L-3.65,.13,yaw);
  stopRailing({env,pos,yaw});
}

// The shuttle queue, westbound lane and white rail are separate strips
// in the 2025 photograph. Paint follows the grade, including the returns
// at either end of the line. These are local markings, not parking bays.
export function boardingPaint(env,t){
  const {pos}=wall(env,t.p[2],t.p[3]),[x,z]=t.p[2],up=[0,1,0];
  const uv=[[0,0],[0,1],[1,1],[1,0]],p=(u,v)=>{
    const [a,,b]=pos(u,0,v);
    return [a,env.ground(a,b)+.169,b];
  };
  const paint=env.buf('white',x,z);
  const line=(a,v,b,V,w,col='#d3cfc2')=>{
    const L=Math.hypot(b-a,V-v),n=Math.ceil(L/1.22),tint=env.lin(col);
    const q=(j,d)=>p(a+(b-a)*j/n-(V-v)*d/L,v+(V-v)*j/n+(b-a)*d/L);
    for(let i=0;i<n;i++){
      const wear=.91+.09*Math.sin(i*1.7+a+v);
      paint.quad(q(i,-w/2),q(i,w/2),q(i+1,w/2),q(i+1,-w/2),up,uv,tint.map(c=>c*wear));
    }
  };
  line(28,3.35,90,3.35,.123);
  line(28,.95,28,3.29,.122);
  line(90,.95,90,3.29,.122);
  line(24,7.44,87,7.44,.128);
  for(const u of [35.54,67.2]){
    line(u,5.41,u+3.42,5.41,.176);
    for(const d of [-1,1])line(u-.15,5.41,u+1.05,5.41+d*.49,.166);
  }
  for(let i=0;i<24;i++){
    const a=4.1+i*3.48;
    line(a,12.48-.008*a,a+3.39,12.48-.008*(a+3.39),.092,i%3?'#bf992f':'#c0a460');
  }
  // Short ends of the opposing city-bus stop, and the amber strip
  // against the shop-side kerb. The middle of the bay remains open.
  for(const u of [12.8,44.4])line(u,15.9-.008375*u,u,19.16-.008375*u,.113);
  line(12.8,15.9-.008375*12.8,44.4,15.9-.008375*44.4,.105);
  for(const v of [19.16,19.42])line(3,v-.025,77,v-.645,.106,v>19.2?'#d89b2d':'#d5d0c4');
  boardingCovers(paint,p,env.lin);
  for(const [u,v] of [[25.6,2.34],[32,2.73],[40.8,5.11],[65.36,2.32]]){
    const r=.389;
    env.buf('iron',x,z).quad(p(u-r,v-r),p(u-r,v+r),p(u+r,v+r),p(u+r,v-r),up,uv,[.83,.8,.78]);
  }
}

// Exit B looks over a narrow strip of paving and planting. Keep low
// greenery around the steps clear of the tactile strip and the bus lane.
export function metroBeds(env,{point:P,length:L,angle},plants){
  // Match the adjoining Exit B footway. Use metric coordinates to keep
  // the small blocks the same size on the landing and the narrow side.
  const tile=env.buf('metroBlock',...P(0,0)),up=[0,1,0];
  const pos=(u,v)=>{
    const [x,z]=P(u,v);
    return [x,env.ground(x,z)+.098,z];
  };
  const tileRow=(u,U,v,V,col)=>{
    const n=Math.ceil((V-v)/1.25),m=Math.ceil((U-u)/1.25);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=v+(V-v)*i/n,b=v+(V-v)*(i+1)/n;
      const l=u+(U-u)*j/m,r=u+(U-u)*(j+1)/m;
      const uv=[[l,a],[l,b],[r,b],[r,a]].map(([x,z])=>[x*.61,z*.61]);
      tile.quad(pos(l,a),pos(l,b),pos(r,b),pos(r,a),up,uv,env.lin(col));
    }
  };
  tileRow(-5.67,-3.86,-L-.42,2.83,'#cfcbc2');
  tileRow(-5.67,5.87,2.83,5.12,'#c7c3bc');
  tileRow(-5.67,5.87,5.12,5.27,'#a79f91');
  for(let i=0;i<4;i++){
    const [x,y,z]=pos(.078*(i-1.5),3.96);
    env.box('white',x,y+.012,z,.044,.022,2.24,'#dfb241',angle);
  }
  for(const [u,v,V] of [[-6.28,-L-.15,1.15],[4.45,-L,-2.85]]){
    const n=Math.ceil((V-v)/.68);
    for(let i=0;i<n;i++){
      const d=v+(V-v)*(i+.5)/n;
      const [x,z]=P(u+.05*Math.sin(i*2.14),d);
      plants.push({x,z,k:2,s:.64+.1*Math.sin(i*1.46),azimuth:i*2.31,
        c:i%4?[1.17,1.31,.76]:[1.55,1.58,1.06]});
    }
    const N=Math.ceil((V-v)/2.2);
    for(let i=0;i<N;i++){
      const [x,y,z]=pos(u+(u>0?.47:-.47),v+(V-v)*(i+.5)/N);
      env.box('plain',x,y-.23,z,.155,.302,(V-v)/N,'#d2cdbf',angle);
    }
  }
}

// In the hotel approach photo, a short line of striped, tapered bollards
// separates the footway from the curb. Keep every foot off the carriageway.
export function terminalApproach(env,plants){
  plants.push({x:764.25,z:-965.85,k:1,s:.66,azimuth:1.61,c:[1.14,1.26,.94]});
  for(const z of [-965.3,-959.4,-953.15,-946.36,-941.74]){
    const x=753.16+(-z-940)*.01145,y=env.ground(x,z)+.26;
    if(env.roadGap(x,z)<.36)continue;
    env.box('metal',x,y-.014,z,.417,.069,.416,'#29292c');
    for(let j=0;j<6;j++){
      const r=.152-j*.016;
      env.cyl('white',x,y+.055+j*.116,z,r,.116,j%2?'#28282b':'#efbf41',10,r-.016);
    }
    env.cyl('metal',x,y+.751,z,.056,.039,'#28282b',10);
    env.solid(x,z,.412,.415);
  }
}
