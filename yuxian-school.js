// 毓贤学校. The shell is OSM outline #3 (© OpenStreetMap contributors).
// Two open courts registered to that shell from overhead imagery. Heights,
// divisions and the less visible east, south and west elevations are inferred.
// 学天下 school 83, photos 04/2024 (a8, a9): white tile, yellow spandrels,
// gridded gym windows, low lobby facing the track, deep open corridors.
export const yuxianShell=[[1025.1,228.5],[1002.4,228.9],[1003.1,267.9],[1015.2,267.7],
  [1016.3,330.5],[1081.5,329.4],[1080.1,250.4],[1025.5,251.3]];
const [A,B,C,D,E,F,G,H]=yuxianShell;
const atX=([x,z],[X,Z],u)=>[u,z+(u-x)*(Z-z)/(X-x)];
const atZ=([x,z],[X,Z],v)=>[x+(v-z)*(X-x)/(Z-z),v];
function cut(p,q){
  const r=atX(C,D,p[0]),s=atX(C,D,q[0]);
  const t=(p[1]-r[1])/(s[1]-r[1]+p[1]-q[1]);
  return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
}
const I=cut(A,H);
const J=atZ(A,H,242.9),K=atZ(F,G,242);
const nw=atX(H,G,1035.5),ne=atX(H,G,1065.8);
const sw=atX(E,F,1036.85),se=atX(E,F,1067.15);
const cross=v=>[atZ(nw,sw,v),atZ(ne,se,v-.51)];
const [a,b]=cross(262.3),[d,c]=cross(286.95),[e,f]=cross(297.05),[h,g]=cross(320.45);
export const yuxianCourts=[[a,b,c,d],[e,f,g,h]];
const floor=3.65,first=5.45,roof=first+floor*5,cap=roof+1.24;
const wing=(id,p,height=cap,floors=6)=>({id,p,height,floors});
export const yuxianPlan=[
  wing('gym',[A,B,C,I,H,J],cap,4),
  wing('west',[H,I,D,E,sw,nw],roof+2.84),
  wing('east',[ne,se,F,G]),
  wing('north',[nw,a,b,ne]),wing('middle',[d,e,f,c]),wing('south',[h,sw,se,g]),
  wing('lobby',[J,H,G,K],first+1.95,1)
];

const tile='#f4f4ee',shadow='#a9aca7',ledge='#dfdfd7',cream='#e7bf70',
  steel='#435156',dark='#263035',flashing='#c8cbca',timber='#6b4934';
const uv=(w=1,h=1)=>[[0,0],[w,0],[w,h],[0,h]];

export function yuxianSchool({buf,ground,lin,sign,fits},base){
  const lo=Math.min(base,...yuxianShell.concat([J,K]).map(p=>ground(...p)))-base-.56;
  const quad=(p,normal,col,m='plain',tex=uv())=>buf(m,p[0][0],p[0][2]).quad(...p,normal,tex,
    typeof col==='string'?lin(col):col);
  function plane(p,y,col,m='plain'){
    const points=p.map(([x,z])=>[x,y+base,z]);
    quad(points,[0,1,0],col,m,p.map(([x,z])=>[(x-1000)/2,(z-220)/2]));
  }
  function face([x,z],[X,Z]){
    const len=Math.hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len;
    const point=(u,y,v)=>[x+dx*u-dz*v,base+y,z+dz*u+dx*v];
    const normal=[-dz,0,dx],angle=Math.atan2(-dz,dx);
    function panel(l,r,y,Y,v,col,m,tex=uv((r-l)/3,(Y-y)/3)){
      quad([point(l,y,v),point(r,y,v),point(r,Y,v),point(l,Y,v)],
        l<r?normal:[dz,0,-dx],col,m,tex);
    }
    function shelf(l,r,y,v,V,col,m){
      quad([point(l,y,v),point(l,y,V),point(r,y,V),point(r,y,v)],
        [0,v<V?1:-1,0],col,m,uv((r-l)/2,Math.abs(V-v)/2));
    }
    function block(l,r,y,Y,v,V,col,m,closed=false){
      panel(l,r,y,Y,V,col,m);
      if(closed)panel(r,l,y,Y,v,col,m);
      shelf(l,r,Y,v,V,col,m);shelf(l,r,y,V,v,col,m);
      for(const [u,t,T,n] of [[l,v,V,-1],[r,V,v,1]])
        quad([point(u,y,t),point(u,y,T),point(u,Y,T),point(u,Y,t)],[dx*n,0,dz*n],col,m);
    }
    function lettering(text,u,y,v,w,h,fg){
      sign?.(text,...point(u,y,v),angle,w,h,{fg,weight:800,fill:.88,glow:.06});
    }
    function ac(u,y,v){
      if(fits)fits.push([3,...point(u,y,v),angle,1,1,[.79,.79,.74]]);
      else{
        block(u-.4,u+.4,y-.26,y+.26,v,v+.31,ledge,'metal');
        panel(u-.32,u+.13,y-.21,y+.21,v+.326,steel,'metal');
      }
    }
    function door(u,w,y=0,v=.043){
      panel(u-w/2,u+w/2,y,y+3.56,v,dark,'metal');
      for(let i=-2;i<2;i++){
        const L=u+i*w/4;
        panel(L+.055,L+w/4-.055,y+.1,y+2.62,v+.019,[.49,.52,.59],'foyer',uv());
        panel(L+.055,L+w/4-.055,y+2.72,y+3.45,v+.019,[.67,.69,.7],'foyer',uv());
      }
      for(const s of [-.17,.17])panel(u+s-.028,u+s+.028,y+.68,y+1.78,v+.045,flashing,'metal');
    }
    function parapet(height=cap){
      panel(0,len,roof,height,0,tile);
      panel(len-.005,.005,roof,height,-.19,ledge);
      shelf(0,len,height,-.19,0,flashing);
      panel(.01,len-.01,roof+.055,roof+.093,.013,shadow);
    }
    return {len,panel,shelf,block,lettering,ac,door,parapet};
  }

  // Teaching wings. The north side has ten bays and a narrow solid stair
  // end, bands of yellow under four rows, and an all-white top floor.
  function teaching(start,end,n,kind='back'){
    const {len,panel,door,parapet,ac,block}=face(start,end);
    const track=kind==='track',stair=track?8.4:0,entry=kind==='east';
    const count=(len-stair)/n;
    panel(0,len,track?first:lo,roof,0,tile);
    parapet();
    if(!track)panel(0,len,lo,.43,.018,shadow);
    for(let j=0;j<n;j++){
      const l=stair+j*count,r=l+count,m=(l+r)/2;
      if(!track){
        if(entry&&j===n-1-Math.floor(20.8/count))door(len-20.8,4);
        else panel(l+.76,r-.76,1.12,3.63,.031,[.42,.47,.5],'solarium',uv(3));
      }
      for(let i=0;i<5;i++){
        const y=first+i*floor,w=track?.46:.77;
        if(track&&i<4)panel(l+w,r-w,y+.08,y+1.52,.022,'#e9bb60');
        const shade=((i*13+j*7)%11)*.026;
        panel(l+w,r-w,y+1.48,y+3.29,.041,[.29+shade,.37+shade,.48+shade],
          'foyer',uv(track?6:7));
        panel(l+w,r-w,y+2.86,y+2.924,.061,steel,'metal');
        if(track){
          panel(l+w,r-w,y+1.48,y+2.79,.082,flashing,'rail',uv(1.7));
          block(l+w-.08,r-w+.08,y+1.355,y+1.48,.005,.228,ledge);
          const condenser=j%2?l+1:r-1;
          ac(condenser,y+.51,.045);
          panel(condenser-.54,condenser+.54,y+.169,y+.25,.398,'#878779','metal');
          panel(condenser-.45,condenser+.45,y+.23,y+.79,.064,'#a8a59c','metal');
        }else if((i+j)%3===0&&!(entry&&j>=n-7&&j<=n-3))ac(l+.58,y+.49,.038);
      }
    }
    for(let i=0;i<5;i++){
      const y=first+i*floor;
      if(track){
        for(const u of [1.62,5.81])panel(u,u+1.22,y+2.4,y+2.92,.033,[.44,.5,.5],'foyer',uv(2));
        block(.02,len-.02,y,y+.125,0,.44,ledge);
      }else panel(.03,len-.03,y,y+.096,.054,shadow);
    }
  }
  teaching(G,H,10,'track');
  teaching(D,E,10);teaching(E,F,11);teaching(F,G,13,'east');

  // The track-side sports hall has two stacked tall windows per shaft.
  // A painted fascia separates the two halls above the low service floors.
  function gym(start,end,n,kind){
    const {panel,len,parapet,door,lettering}=face(start,end);
    const side=kind==='side',front=kind==='front',join=Math.hypot(H[0]-J[0],H[1]-J[1]);
    panel(0,len,side?first:lo,roof,0,tile);parapet();
    if(side)panel(join,len,lo,first,0,tile);
    for(const y of [3.67,6.64,8.22,15.31,16.95])
      panel(side&&y<first?join+.02:.02,len-.02,y,y+.055,.017,shadow);
    const left=front?1.25:side?.35:1.4;
    const spacing=front?6.64:(len-2*left)/n;
    for(let i=0;i<n;i++){
      const u=left+spacing*(i+.5),w=front?1.58:1.75;
      for(const [y,Y] of [[8.28,15.3],[17.02,roof-.12]]){
        panel(u-w,u+w,y,Y,.038,[.27,.28,.29],'solarium',uv(2,4));
        if(front||side){
          for(let j=0;j<=4;j++){
            const x=u-w+j*w*.5;
            panel(x-.041,x+.041,y,Y,.071,steel,'metal');
          }
          for(let j=0;j<=8;j++){
            const z=y+(Y-y)*j/8;
            panel(u-w,u+w,z-.027,z+.027,.078,'#303a3d','metal');
          }
          panel(u-w-.054,u+w+.054,y-.117,y,.104,shadow);
        }
      }
      panel(u-w,u+w,15.36,16.94,.035,cream);
      panel(u-w,u+w,side&&i===0?first+.04:4.27,6.58,.034,[.47,.54,.54],'solarium',uv(2));
    }
    if(front){
      lettering('运动使人健康、快乐、聪明',len*.49,7.464,.06,len-1.5,1.55,'#8c2325');
      for(let i=0;i<6;i++)
        panel(len-2.69,len-1.36,1.1+i*3.72,1.87+i*3.72,.046,[.4,.46,.5],'foyer',uv(2));
    }
    if(!side)door(front?len-4.5:len/2,3.24);
    if(side){
      // Dark matching mullions beneath the painted gym band.
      for(let j=0;j<3;j++){
        const u=left+spacing*(j+.5);
        for(let k=-1;k<=1;k++)panel(u+k*.88-.04,u+k*.88+.04,4.33,6.59,.06,steel,'metal');
      }
    }
  }
  gym(A,B,2,'front');gym(B,C,5);gym(C,D,1);gym(H,A,3,'side');

  // Single-storey extension. A string of recessed dark doors and windows
  // faces the track beneath a white fascia. Return glazing on the east end.
  {
    const {panel,block,door,len,ac}=face(K,J);
    panel(0,len,lo,first,0,tile);
    panel(0,len,lo,.29,.023,shadow);
    for(let i=0;i<4;i++){
      const l=23.8+7*i;
      if(i===2)door(l+3.15,6.3);
      else panel(l,l+6.3,.31,3.48,.036,[.36,.39,.44],'solarium',uv(4));
    }
    door(7.37,3.49);
    // The service end rises one storey above the low glazed podium. The
    // dark return is just in front of the narrow stair windows.
    block(.17,9.03,first,9.16,-3.61,0,tile,'plain',true);
    panel(1.14,2.83,6.31,8.26,.039,'#434b50','solarium',uv(1));
    block(-.01,9.11,9.1,9.23,-3.7,.09,ledge);
    for(const u of [1.35,2.83,6.03,8.79])panel(u,u+.065,.64,8.99,.057,flashing,'metal');
    for(const u of [23.8,30.8,37.8,44.8]){
      for(let j=0;j<=4;j++){
        const X=u+j*1.575;
        panel(X-.04,X+.04,.25,3.53,.093,steel,'metal');
      }
      panel(u,u+6.3,2.52,2.615,.096,steel,'metal');
    }
    block(4.81,10.08,3.59,3.76,0,1.26,flashing,'metal');
    for(const u of [5.9,6.89,9.43,17.84,19,22.3])ac(u,4.19,.25);
    for(const u of [11.94,16.83]){
      panel(u,u+1.38,.16,3.35,.037,shadow,'metal');
      for(let i=0;i<12;i++)panel(u,u+1.38,.25+i*.25,.34+i*.25,.059,ledge,'metal');
    }
    block(.015,len-.015,3.54,first,.002,.234,tile);
    const side=face(G,K);
    side.panel(0,side.len,lo,first,0,tile);
    side.panel(.34,side.len-.34,.36,3.44,.04,[.57,.59,.65],'solarium',uv(4));
    // Terrace rail and an open timber shade over the corridor.
    for(const f of [face(K,J),side]){
      f.panel(.015,f.len-.015,first,first+1.09,-.04,steel,'rail',uv(f.len/1.52));
      f.block(.015,f.len-.015,first+1.055,first+1.115,-.09,.009,steel,'metal',true);
    }
    for(const u of [28.8,39.7])for(const v of [-5.6,-2.02])
      block(u-.082,u+.082,first,first+1.78,v-.082,v+.082,timber,'plain',true);
    for(const v of [-5.6,-2.02])
      block(28.42,40.08,first+1.69,first+1.83,v-.075,v+.075,timber,'plain',true);
    for(let j=0;j<=13;j++)
      block(28.44+j*.88,28.61+j*.88,first+1.83,first+1.95,-6.07,-1.59,timber,'plain',true);
  }

  // A courtyard has a glazed classroom side opposite a recessed open
  // gallery. Keep the soffits and rails in front of the recessed wall.
  function courtyard(p,second){
    plane(p.slice().reverse(),-.044,'#d2c7ac','pave');
    for(const [j,q] of p.entries()){
      const {len,panel,block,shelf,lettering,door,ac,parapet}=face(q,p[(j+1)%4]);
      parapet();
      shelf(.08,len-.08,-.039,.12,1.12,shadow,'pave');
      // The northern court faces the forested hill. Seen looking south,
      // classroom casements are at left, the open gallery at right.
      if(j===(second?0:1)){
        panel(0,len,lo,roof,0,tile);
        door(len*.5,3.22);
        for(let i=0;i<5;i++){
          const y=first+i*floor;
          for(let k=0;k<4;k++){
            const l=k*len/4,r=(k+1)*len/4;
            panel(l+.78,r-.78,y+1.23,y+3.29,.025,[.37,.49,.65],'foyer',uv(7));
            panel(l+.78,r-.78,y+2.91,y+2.99,.051,steel,'metal');
            if(!second){
              panel(l+.79,r-.79,y+1.24,y+1.65,.101,steel,'rail',uv(1.1));
              panel(l+.76,r-.76,y+1.65,y+1.697,.108,steel,'metal');
              panel(l+.07,l+.151,y,y+floor,.057,'#b9bab2','metal');
            }
            ac(l+1.48,y+.41,.045);
            if(k!==3)ac(r-.62,y+.41,.045);
          }
          block(.01,len-.01,y,y+.083,-.01,.26,ledge);
        }
        continue;
      }
      const span=len/3;
      panel(0,len,lo,roof,-2.05,shadow);
      block(0,.39,lo,roof,-2.05,.04,tile);
      block(len-.39,len,lo,roof,-2.05,.04,tile);
      block(.39,len-.39,lo,-.038,-2.05,0,shadow);
      for(let i=0;i<6;i++){
        const y=i?first+(i-1)*floor:0,Y=i?y+floor:first;
        for(let k=0;k<3;k++){
          const l=k*span,r=l+span;
          panel(l+1.04,l+2.31,y,y+2.62,-2.017,dark,'metal');
          panel(l+2.73,r-.78,y+.94,y+2.7,-2.017,[.23,.26,.31],'foyer',uv(4));
          shelf(l+3,l+5,Y-.267,-.69,-.81,flashing,'white');
          if(!second){
            // Service conduits and recessed lights repeat under the soffits.
            panel(l+.025,r-.02,Y-.46,Y-.34,-1.49,steel,'metal');
            panel(l+.25,l+.77,y+1.24,y+2.21,-2.01,(i+k)%3?'#853332':'#437071','metal');
            panel(l+1.34,l+2.04,y+2.68,y+2.88,-2.016,'#b3c3bf','metal');
          }
        }
        block(.39,len-.39,Y-.248,Y,-2.05,0,ledge);
        if(!i)continue;
        if(!second)panel(.41,len-.41,y+1.54,y+1.594,-.064,'#303832','metal');
        panel(.395,len-.395,y,y+1.29,.001,tile);
        panel(len-.395,.395,y,y+1.29,-.16,tile);
        shelf(.395,len-.395,y+1.29,-.16,.001,flashing);
        panel(.395,len-.395,y+1.29,y+1.56,-.082,steel,'rail',uv(len/8));
      }
      for(const x of [span,2*span])block(x-.26,x+.26,lo,roof,-.245,.295,tile,'plain',true);
      if(!second){
        if(j===2){
          lettering('文明是快乐的源泉',len/2,first+floor+.54,.047,span-.94,1,'#da882e');
          lettering('美丽源自美德',len/2,first+3*floor+.54,.047,span-1.36,1,'#da882e');
        }
        if(j===3)lettering('乐学善思，独立自信',len/2,first+3*floor+.54,.047,span-.67,.93,'#da882e');
      }
    }
  }
  yuxianCourts.forEach(courtyard);
  // Small white stair head over the central bay in the court photo.
  {
    const {len,block,panel}=face(c,d),u=len*.5;
    block(u-2.16,u+2.16,roof,roof+2.66,-4.45,-.31,tile,'plain',true);
    block(u-1.29,u+1.29,roof+2.01,roof+2.13,-.32,.46,ledge);
    panel(u-.99,u+.99,roof+1.19,roof+1.93,-.27,'#bfc2b8');
  }

  // The roof is a ring around each court, split at the connecting bridge.
  // The west section has a step where it meets the sports hall.
  plane([A,B,C,I],roof,ledge);
  const t=cut(nw,sw);
  plane([H,I,t,nw],roof,ledge);
  plane([D,E,sw,t],roof,ledge);
  for(const part of yuxianPlan.slice(2))
    plane(part.p,part.id==='lobby'?first:roof,part.id==='lobby'?shadow:ledge);
  const room=[[1021.36,287.45],[1021.47,293.92],[1029.02,293.78],[1028.91,287.31]];
  plane(room,roof+2.84,tile);
  for(let i=0;i<4;i++){
    const {panel,len,block}=face(room[i],room[(i+1)%4]);
    panel(0,len,roof,roof+2.84,0,tile);
    if(i%2===0){
      panel(1,len-1,roof+1.23,roof+2.29,.022,steel,'metal');
      for(let j=0;j<5;j++)panel(1,len-1,roof+1.32+j*.2,roof+1.38+j*.2,.052,shadow,'metal');
      block(.82,len-.82,roof+2.35,roof+2.46,0,.69,ledge);
    }
  }
  return yuxianPlan.map(s=>({...s,lo:base+lo,top:base+s.height}));
}
