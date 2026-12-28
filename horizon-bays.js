// West elevation above the existing porch of 天湖居 1–3座. Four chamfered
// windows flank two recessed balconies on each residential floor.
import {wingElevation} from './horizon-seven.js';
import {threeFace} from './horizon-three-plan.js';
const white='#f0f0ec',lip='#e5e5df',trim='#425553',glass='#b3d3cc';
const corners=[[-1.332,0],[-.957,.796],[.957,.796],[1.332,0]];
const down=[0,-1,0],up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const stacks=[-9.053,-5.359,5.359,9.053];

export function bayFront(name,p,i){
  if(name==='1座')return i===9&&p.length===12&&p[9][0]===1256.8&&p[9][1]===264.1&&
    p[10][0]===1264.9&&p[10][1]===284.5&&p[8][0]===1267.3&&p[8][1]===260;
  if(name==='2座')return i===9&&p.length===12&&p[9][0]===1273.6&&p[9][1]===297.4&&
    p[10][0]===1269&&p[10][1]===318.9&&p[11][0]===1280.1&&p[11][1]===321.2;
  return name==='3座'&&i===9&&p.length===12&&p[9][0]===1265.8&&p[9][1]===332.7&&!!threeFace(p,10);
}

// The higher windows reuse the white cells of the apartment atlas in
// compact mode. Keep the same folded silhouette and height to the crown.
export function bayWall(W,p,lo,top,compact){
  const {x,z,L,pt,panel,normal,window,plain}=wingElevation(W,p,9,lo);
  const middle=L/2,first=15.5,high=top-lo,crown=high-7.6;
  panel(0,L,6.2,high,0,white);
  panel(0,L,crown,high-1.4,.026,'#ffffff',W.buf('solarium',x,z),.026,8);
  const room=(l,r,d,D,k)=>{
    const a=pt(l,first,d),b=pt(r,first,D);
    W.buf('compactTower',x,z).quad(a,b,pt(r,crown,D),pt(l,crown,d),normal(a,b),
      [[.226,5],[.774,5],[.774,15],[.226,15]],[1.875,1.961,1.987],9*240+k);
  };
  for(const offset of stacks){
    const u=middle+offset;
    for(let k=0;k<3;k++){
      const [a,d]=corners[k],[b,D]=corners[k+1],l=u+a,r=u+b;
      if(compact){room(l,r,d+.028,D+.028,11);continue}
      for(let j=5;j<15;j++){
        const y=j*3.1;
        panel(l,r,y,y+.622,d,lip,plain,D);
        panel(l,r,y+.622,y+2.828,d,glass,window,D);
        panel(l,r,y+2.828,y+3.1,d,white,plain,D);
        panel(l,r,y+2.473,y+2.523,d+.018,trim,plain,D+.018);
      }
    }
  }
  if(compact)room(middle-3.194,middle+3.194,.037,.037,13);
  else for(let j=5;j<15;j++){
    const y=j*3.1;
    panel(middle-3.219,middle+3.219,y+.18,y+2.737,.038,'#758f90',window,.038,4);
  }
}

function baySills(W,p,base,two,one){
  const {L,pt,panel,plain,window}=wingElevation(W,p,9,base),middle=L/2;
  for(const offset of stacks){
    const u=middle+offset;
    const plate=(y,n,c)=>{
      const q=corners.map(([a,d])=>pt(u+a,y,d));
      plain.quad(...(n===up?q:q.reverse()),n,uv,W.lin(c));
    };
    plate(6.139,down,'#bab9b2');
    plate(46.5,up,white);
    for(let j=2;j<5;j++){
      const h=j*3.1;
      for(let k=0;k<3;k++){
        const [a,d]=corners[k],[b,D]=corners[k+1],l=u+a,r=u+b;
        panel(l,r,h-.061,h+.622,d,lip,plain,D);
        panel(l,r,h+.622,h+2.828,d,glass,window,D);
        panel(l,r,h+2.828,h+3.042,d,white,plain,D);
        panel(l,r,h+2.397,h+2.459,d+.023,trim,plain,D+.023);
        const f=.064/(b-a),dd=(D-d)*f;
        panel(l,l+.064,h+.622,h+2.828,d+.028,trim,plain,d+dd+.028);
        panel(r-.064,r,h+.622,h+2.828,D-dd+.028,trim,plain,D+.028);
      }
      panel(u-.971,u+.971,h+.59,h+.653,.839,trim);
    }
  }
  if(one){
    // The lowest north pair and second south pair have open side
    // lights. Preserve the thin end rail and frame in both profiles.
    for(const [i,s,h]of [[0,-1,6.2],[0,1,6.2],[1,-1,6.2],[1,1,6.2],[2,-1,9.3],[3,1,9.3]]){
      const u=middle+stacks[i],l=u+s*1.211-.276,r=l+.552;
      const d=s<0?1.216:.813,D=s<0?.813:1.216;
      for(const [a,b,c,m]of [[.746,.804,trim,plain],[.804,2.312,'#829a98',window],[2.312,2.366,trim,plain]])
        panel(l,r,h+a,h+b,d,c,m,D);
      for(const t of [0,.934])panel(l+.552*t,l+.552*(t+.066),h+.745,h+2.367,d+(D-d)*t+.009,trim,
        plain,d+(D-d)*(t+.066)+.009);
    }
    return;
  }
  if(two){
    // Two outside window cages on the south pair, one storey apart.
    for(const [i,h]of [[2,12.4],[3,9.3]]){
      const u=middle+stacks[i],l=u-.957,r=u+.957;
      for(const y of [h+.689,h+1.452,h+2.716])panel(l,r,y,y+.041,.867,trim);
      for(let k=0;k<=10;k++){
        const a=l+k*(r-l)/10;
        panel(a-.013,a+.013,h+.663,h+2.745,.863,'#8d9791');
      }
    }
    return;
  }
  // The narrow casement on the north end is visibly ajar.
  const u=middle+stacks[0]-1.332;
  for(const [y,Y,c,m]of [[6.861,6.921,trim,plain],[6.921,8.521,'#729795',window],[8.521,8.579,trim,plain]])
    panel(u-.342,u+.331,y,Y,1.082,c,m,.794);
  panel(u-.347,u-.286,6.861,8.579,1.09,trim,plain,1.064);
}

function balconies(W,p,base,two,one){
  const {x,z,L,pt,n,panel,flat,plain,window}=wingElevation(W,p,9,base);
  const mid=L/2,l=mid-3.496,r=mid+3.496;
  // The bottom balcony and its side rails are part of the lobby canopy.
  // Above it, a continuous painted pier divides two separate door bays.
  panel(mid-.133,mid+.133,6.241,46.5,1.933,white);
  for(const s of [-1,1]){
    const a=mid+s*.132;
    panel(a,a,6.241,46.5,s===1?1.933:0,'#cbcdc8',plain,s===1?0:1.933);
  }
  for(let j=2;j<15;j++){
    const y=3.1*j,Y=y+3.1;
    if(j<5){
      panel(l+.292,r-.292,y+.121,y+2.75,.039,'#728f8e',window,.039,4);
      for(const u of [-2.039,2.039])panel(mid+u-.034,mid+u+.034,y+.122,y+2.751,.076,trim);
    }
    flat(l,r,Y-.251,1.886,0,'#ccc9bf');
    panel(l,r,Y-.251,Y+.011,1.886,lip);
    panel(l-.031,r+.031,Y-.042,Y+.046,1.956,white);
    flat(l-.031,r+.031,Y+.045,0,1.954,white);
    for(const s of [-1,1]){
      const edge=s===1?r:l;
      panel(edge,edge,Y-.25,Y+.038,s===1?1.887:0,white,plain,s===1?0:1.887);
      const a=s===1?mid+.132:l,b=s===1?r:mid-.132;
      if(j>2){
        panel(a+.041,b-.041,y+.074,y+.948,1.818,'#9cbebc',window,1.818,3);
        panel(a,b,y+.926,y+1.013,1.854,trim);
        panel(edge,edge,y+.04,y+.968,s===1?1.81:0,'#98b1b1',window,s===1?0:1.81);
        if(j<7)for(const k of [1,2]){
          const u=a+(b-a)*k/3;
          panel(u-.03,u+.03,y+.051,y+.998,1.856,trim);
        }
      }
      // Fine vertical protection on some of the stacked balconies.
      if(!one&&(two?j===(s<0?4:7):(j===3&&s<0)||(j===5&&s>0)||j===6)){
        W.buf('rail',x,z).quad(pt(a,y+.975,1.877),pt(b,y+.975,1.877),pt(b,Y-.241,1.877),pt(a,Y-.241,1.877),n,
          [[0,.11],[3,.11],[3,.89],[0,.89]],W.lin('#a4aca6'));
      }
    }
  }
  // Short drying bars under the soffit with a few hanging garments.
  for(const s of [-1,1]){
    const u=mid+s*1.913,y=one?(s<0?6.2:9.3):s<0?9.3:two?12.4:6.2;
    panel(u-1.18,u+1.18,y+2.443,y+2.486,1.377,trim);
    for(const a of [-1.067,1.067])panel(u+a-.015,u+a+.015,y+2.439,y+2.882,1.38,trim);
    const colours=one?(s<0?['#b13429','#744754','#317485','#804450']:['#dddace','#516b80','#b86d49','#3a4152']):
      s<0?['#e4dcc3','#846575','#e3e2da','#677881']:
      two?['#dedfd9','#9e9996','#595552','#ecd461']:['#88a7b4','#b2a5b1','#dedfd9'];
    for(const [i,c]of colours.entries()){
      const a=u-1.078+.517*i;
      panel(a,a+.437,y+1.281+(i%3)*.188,y+2.468,1.413,c,plain,1.408+.037*(i%2));
    }
  }
}

// Planters break the lower rail of 2座. A smaller pot is visible by
// the central divider three storeys higher. The yellow cloth hangs
// behind the glass on the south half.
function planters(W,p,base){
  const {pt,L,panel,a,b}=wingElevation(W,p,9,base);
  const mid=L*.5,angle=Math.atan2(-b,a);
  const put=(m,u,y,d,w,h,l,c)=>W.box(m,...pt(mid+u,y,d),w,h,l,c,angle);
  for(const [u,y,H]of [[-2.84,6.2,1.42],[-1.62,6.2,.991],[.96,6.2,1.19],
    [2.963,6.2,1.351],[.749,15.5,1.47]]){
    put('plain',u,y+.049,1.398,.529,.37,.453,'#966348');
    put('plain',u,y+.382,1.398,.558,.077,.498,'#b28168');
    put('plain',u,y+.455,1.398,.031,H-.488,.031,'#524033');
    for(const s of [-1,1]){
      put('hedge',u+.155*s,y+H-.227,1.583+s*.16,.401,.241,.422,[1.77,1.89,.666]);
      put('hedge',u+.369*s,y+H-.351,1.681+s*.176,.213,.198,.211,[2.11,2.4,.971]);
    }
  }
  panel(mid+.72,mid+2.003,10.023,11.761,1.442,'#e3d993');
  panel(mid-2.711,mid-.272,19.761,21.128,1.508,'#bf9385');
}

// Two baskets above the south door and a pale cloth on the rail.
function boxes(W,p,base){
  const {pt,L,panel,a,b}=wingElevation(W,p,9,base),mid=L/2;
  const block=(m,u,y,d,w,h,D,c)=>W.box(m,...pt(mid+u,y,d),w,h,D,c,Math.atan2(-b,a));
  for(const u of [.793,1.873]){
    block('plain',u,16.267,1.996,.709,.176,.288,'#865d40');
    for(const s of [-1,1]){
      block('metal',u+s*.198,16.276,1.883,.027,.26,.124,trim);
      block('hedge',u+s*.131,16.416,2.01,.319,.168,.238,[1.36,1.714,.709]);
    }
  }
  panel(mid+2.317,mid+3.307,16.011,16.514,1.972,'#ddd8cb');
  // Short pale curtain behind the southern open pane.
  panel(mid+4.543,mid+6.182,10.047,11.991,.814,'#bacabb');
  for(const u of [4.624,4.776,4.934,6.041])panel(mid+u,mid+u+.062,10.046,11.99,.817,'#9dad9e');
}

export function westBalconies(W,id=1149){
  const b=W.D.buildings[id],two=id===1150,one=id===1148;
  if(b?.[1]!==17||b[3]!==(one?'1座':two?'2座':'3座'))return;
  const p=W.pts(b[4]),base=one?27.59:two?24.41:22.95;
  if(!bayFront(b[3],p,9))return;
  baySills(W,p,base,two,one);
  balconies(W,p,base,two,one);
  if(one)boxes(W,p,base);
  if(two)planters(W,p,base);
}
