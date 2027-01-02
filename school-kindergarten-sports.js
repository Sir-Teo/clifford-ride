import {hall} from './school-blue-plan.js';
// The 2021 school sports report shows these toys together below the
// window that reflects two yellow roofs. See docs/kindergarten.md.
export function sportsToys(W,lift){
  const z=hall.north+1.77,X=353.45,Y=W.ground(X,z)+lift;
  const gold='#ffc215',rubber='#272537',pink='#ed438d',green='#95d635';
  const batch=W.buf('plain',X,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  const quad=(a,b,c,d,n,t)=>batch.quad(a,b,c,d,n,uv,W.lin(t));
  const box=(u,y,v,w,h,d,c)=>W.box('plain',X+u,Y+y,z+v,w,h,d,c);
  // Uprights terminate inside their fittings, so only the sides show.
  function stem(u,v,lo,hi,w,d,c,top=w){
    const p=(s,t,h)=>[X+u+s*(h===hi?top:w)/2,Y+h,z+v+t*d/2];
    const tilt=Math.atan((top-w)/2/(hi-lo));
    for(const s of [-1,1]){
      quad(p(-s,s,lo),p(s,s,lo),p(s,s,hi),p(-s,s,hi),[0,0,s],c);
      quad(p(s,s,lo),p(s,-s,lo),p(s,-s,hi),p(s,s,hi),[s*Math.cos(tilt),-Math.sin(tilt),0],c);
    }
  }
  // Narrow tires and bright flat hubs. All six wheels share one batch.
  function wheel(u,v,r,w,col){
    const pt=(j,s)=>[X+u+s*w/2,Y+r+r*Math.cos(j*Math.PI/4),z+v+r*Math.sin(j*Math.PI/4)];
    for(let j=0;j<8;j++){
      const a=(j+.5)*Math.PI/4;
      quad(pt(j,-1),pt(j+1,-1),pt(j+1,1),pt(j,1),[0,Math.cos(a),Math.sin(a)],rubber);
    }
    for(const s of [-1,1])for(let j=1;j<7;j+=2)
      quad(pt(0,s),pt(s*j,s),pt(s*(j+1),s),pt(s*(j+2),s),[s,0,0],col);
  }
  for(const s of [-1,1]){
    wheel(s*.19,-.232,.097,.053,gold);
    // The forks meet the low centre of the handlebar. Its two ends
    // sweep up to the dark grips in the race and awards photographs.
    stem(s*.053,.218,.136,.522,.025,.033,gold);
    W.box('plain',X+s*.103,Y+.53,z+.218,.122,.027,.033,gold,0,0,s*.53);
    box(s*.187,.563,.218,.078,.033,.037,rubber);
    const pedal=.136+.054*s;
    stem(s*.09,.218,Math.min(.136,pedal),Math.max(.136,pedal),.014,.014,rubber);
    box(s*.118,pedal-.016,.218,.072,.032,.093,rubber);
    wheel(-.87+.103*s,-.154,.065,.045,pink);
  }
  wheel(0,.218,.136,.065,gold);
  box(0,.125,.218,.194,.022,.034,'#908b81');
  box(0,.08,-.232,.382,.037,.051,gold);
  box(0,.11,-.007,.042,.06,.469,gold);
  stem(0,-.136,.15,.315,.041,.043,gold);
  box(0,.304,-.135,.213,.042,.177,rubber);
  box(0,.328,-.225,.21,.129,.036,gold);
  box(0,.508,.218,.132,.028,.036,gold);
  box(0,.412,.218,.155,.125,.03,gold);
  // The front plate has a dark roundel and the number one.
  const badge=(u,h,d)=>[X+u,Y+h,z+.233+d];
  const mark=(w,h,d,c)=>quad(badge(-w,.476-h,d),badge(w,.476-h,d),badge(w,.476+h,d),
    badge(-w,.476+h,d),[0,0,1],c);
  const rim=i=>badge(.047*Math.sin(i*Math.PI/4),.476+.047*Math.cos(i*Math.PI/4),.002);
  for(let i=1;i<7;i+=2)quad(rim(0),rim(i+2),rim(i+1),rim(i),[0,0,1],'#943923');
  mark(.006,.029,.004,'#fff4d1');
  quad(badge(-.018,.482,.004),badge(-.006,.49,.004),badge(-.006,.505,.004),
    badge(-.018,.495,.004),[0,0,1],'#fff4d1');
  W.solid(X,z,.46,.71);
  wheel(-.87,.194,.076,.04,pink);
  box(-.87,.081,.008,.176,.037,.422,pink);
  // Pink flared collar under the grips in the awards window photo.
  stem(-.87,.194,.095,.504,.029,.031,'#e0d7ce');
  stem(-.87,.194,.504,.592,.029,.031,pink,.14);
  box(-.87,.58,.194,.35,.036,.041,pink);
  W.solid(X-.87,z,.327,.51);

  function ball(u,v,r,c,slices=8){
    const pt=(j,k)=>{
      const a=2*j*Math.PI/slices,b=(k-2)*Math.PI/4;
      return [X+u+r*Math.cos(b)*Math.sin(a),Y+r+r*Math.sin(b),z+v+r*Math.cos(b)*Math.cos(a)];
    };
    const normal=(j,k)=>{
      const a=2*j*Math.PI/slices,b=(k-2)*Math.PI/4;
      return [Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)];
    };
    // Pair neighbouring polar triangles along the quad diagonal. No
    // duplicated pole or zero-area triangle at either end of the ball.
    for(let j=0;j<slices;j+=2){
      quad(pt(0,0),pt(j+2,1),pt(j+1,1),pt(j,1),normal(j+1,.5),c);
      quad(pt(0,4),pt(j,3),pt(j+1,3),pt(j+2,3),normal(j+1,3.5),c);
    }
    for(let j=0;j<slices;j++)for(let k=1;k<3;k++)
      quad(pt(j,k),pt(j+1,k),pt(j+1,k+1),pt(j,k+1),normal(j+.5,k+.5),c);
    if(c===green){
      // The print is unreadable. Follow the two front facets to keep
      // the colour patches just outside the ball even at the crease.
      const top=pt(0,4),patch=(j,t)=>pt(j,3).map((v,i)=>top[i]+(v-top[i])*t+(i===1?.002:0));
      for(const j of [-1,0])quad(patch(j,.24),patch(j,.78),patch(j+1,.78),patch(j+1,.24),
        normal(j+.5,3.5),j?gold:'#ed4233');
      return;
    }
    // Dark seams on the basketballs, fitted to the low-poly facets.
    for(let j=0;j<slices;j++){
      const a=(j+.5)*2*Math.PI/slices;
      quad(pt(j,1.96),pt(j+1,1.96),pt(j+1,2.04),pt(j,2.04),
        [Math.sin(a),0,Math.cos(a)],'#492929');
    }
    for(const j of [0,4])for(let k=0;k<4;k++){
      const lo=Math.max(k,.05),hi=Math.min(k+1,3.95);
      quad(pt(j-.05,lo),pt(j+.05,lo),pt(j+.05,hi),pt(j-.05,hi),normal(j,k+.5),'#492929');
    }
  }
  ball(.843,-.074,.222,green,12);
  // Separate, slightly splayed grips on the 羊角球 in the awards photo.
  for(const s of [-1,1])W.box('plain',X+.843+s*.059,Y+.404,z-.074,.026,.138,.026,green,0,0,-s*.17);
  W.solid(X+.843,z-.074,.43,.43);
  // A pair of green step cups sits between the ball and the hopper.
  for(const u of [1.344,1.492])W.cyl('plain',X+u,Y,z-.083,.059,.093,'#63d889',6,.04);
  W.solid(X+1.418,z-.083,.271,.127);
  for(const [u,v] of [[1.996,-.12],[2.237,-.072]])ball(u,v,.117,'#aa5235');
  W.solid(X+2.12,z-.101,.49,.24);
}

// In the wider awards photograph the red rostrum sits in a sheltered
// bay between square piers. The 2024 view aligns this bay with the window.
// The photo does not establish the compass direction.
export function awardsBay(W,lift){
  const x=353.7,z=hall.north+.87,y=W.ground(x,z)+lift;
  const trim=W.buf('metal',x,z),leaves=W.buf('plain',x,z);
  const uv=[[0,0],[1,0],[1,1],[0,1]],cream=W.lin('#fff4d9');
  for(const [i,height,digit] of [[-1,.245,'abged'],[0,.345,'bc'],[1,.17,'abgcd']]){
    const X=x+i*.912;
    W.box('metal',X,y-.008,z,.91,height+.008,.726,'#ad1725');
    W.box('metal',X,y+height,z,.912,.024,.734,'#dc3040');
    // Paint the three small numerals directly on the risers.
    for(const [k,u,v,w,h] of [['a',0,2,2.36,.5],['g',0,0,2.36,.5],['d',0,-2,2.36,.5],
        ['b',1,1,.5,2],['c',1,-1,.5,2],['e',-1,-1,.5,2]]){
      if(!digit.includes(k))continue;
      const pt=(a,b)=>[X+.024*(u-(i?0:1)+a*w),y+height/2+.024*(v+b*h),z+.366];
      trim.quad(pt(-.5,-.5),pt(.5,-.5),pt(.5,.5),pt(-.5,.5),[0,0,1],uv,cream);
    }
  }
  W.solid(x,z,2.736,.734);
  // Broad upright crowns in low red pots at the gallery piers.
  for(const side of [-1,1]){
    const X=x+side*3.656,z=hall.north+1.26;
    W.cyl('plain',X,y-.011,z,.166,.365,'#b86653',8,.24);
    W.cyl('plain',X,y+.333,z,.252,.058,'#a95749',8);
    W.solid(X,z,.505,.505);
    for(let j=0;j<13;j++){
      const a=j*2.4+side,c=Math.cos(a),s=Math.sin(a),r=.27+.15*Math.sin(j*1.7);
      const H=.547+.42*(.42-r)/.3+.096*Math.cos(j*7);
      const p=(t,h,w)=>[X+r*t*c-w*s,y+.35+h*H,z+r*t*s+w*c];
      const tint=W.lin(['#537635','#759544','#38613a'][j%3]);
      leaves.quad(p(.04,0,.021),p(.04,0,-.021),p(.64,.81,-.096),p(.64,.81,.096),[c,0,s],uv,tint);
      leaves.quad(p(.64,.81,.096),p(.64,.81,-.096),p(1,1,-.007),p(1,1,.007),[c,0,s],uv,tint);
    }
  }
}
