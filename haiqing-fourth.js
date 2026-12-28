// Row D, directly south of walk 468. The exposed service wall faces
// drive 457 to the west. Local +U is west and +V is north.
import {frondBed} from './haiqing-fronds.js';

export const fourth=s=>s.index===41&&s.row==='D'&&s.type==='M'&&s.dir===-1&&
  s.lane?.i===468&&s.lane.c===9&&s.width===22&&s.depth===16.1&&
  Math.abs(s.x+766.37)<.03&&Math.abs(s.z-255.48)<.03;

const ivory='#eae9e1',silver='#c9ceca',stone='#afa79b',iron='#575955';

export function fourthEnd({block,quad,point,windowBay,fits,ground,buf,rng},s){
  const a=s.width/2,b=s.depth/2,c=a-2.1;
  const side=(u,v,V,y,h,col,m='metal')=>
    quad(m,[[u,y,V],[u,y,v],[u,y+h,v],[u,y+h,V]],col);
  const front=(u,U,v,y,h,col)=>
    quad('metal',[[u,y,v],[U,y,v],[U,y+h,v],[u,y+h,v]],col);
  const street=Math.atan2(s.fz,-s.fx),door=Math.atan2(s.fx,s.fz);
  const unit=(u,v,h,occupied=true,onFront=false)=>{
    block(u+(onFront?0:.211),h-.084,v+(onFront?.211:0),
      onFront?1.013:.438,.084,onFront?.438:1.013,stone);
    if(occupied)fits.push([3,...point(u+(onFront?0:.012),h+.35,v+(onFront?.012:0)),
      onFront?door:street,1,1,[.891,.89,.84]]);
  };

  // The north corner has a blank face. Its double row of air
  // conditioners wraps onto the narrower wall facing the walk.
  for(const k of [-1,1]){
    const l=k>0?4.973:-b,r=k>0?b:-4.973;
    block(a+.066,s.foundation,(l+r)/2,.135,17.643-s.foundation,r-l,ivory);
    for(let i=1;i<=5;i++)side(a+.139,l,r,i*2.95,.021,'#bcb9ae');
    for(const d of [1.626,1.792])
      block(c+.094,s.foundation,k*d,.093,17.626-s.foundation,.093,ivory,'metal');
  }
  for(let i=0;i<6;i++){
    const y=i*2.95;
    for(const k of [-1,1]){
      // Paired lights facing the avenue and a narrower sash on the
      // return. Behind both, the smaller grille spans the utility room.
      const v=k*2.874;
      windowBay(a,y+.794,v,1.42,1.421,2,silver,2);
      windowBay(a-.746,y+.794,k*1.9,1.158,1.42,2,silver,-k);
      windowBay(c,y+.738,k*.744,1.20,1.365,2,silver,2);
      const linked=k>0?i===5||i===4||i===1:i!==3;
      unit(a,k*4.329,y+1.676,linked);
      if(i<2||i===5){
        const l=k*.744-.625;
        for(let n=0;n<=8;n++)side(c+.148,l+.156*n,l+.156*n+.017,y+.66,1.483,iron);
        for(const h of [.674,1.116,2.122])side(c+.159,l,l+1.271,y+h,.031,iron);
      }
      for(const h of [1.094,1.828])side(c+.145,k*1.708-.173,k*1.708+.173,y+h,.046,iron);
      if(i===5||i===1)unit(c,k*.742,y+2.184,i!==1||k<0);
    }
    // The uneven stack on the rear wing leaves a vacant projection
    // under the high compressor. Traces of rain run down its sides.
    const Y=y+(i===4?1.075:1.72);
    unit(a+.14,-5.862,Y,i!==2);
    if(i===4||i===3||i===1)unit(a+.14,-5.862,Y+(i===4?-.64:.797),false);
    for(const v of [-6.288,-5.44])side(a+.143,v-.027,v+.029,y,.055+Y-y,'#c6c6ba','plain');
    if(i>0){
      const h=y+.615;
      unit(10.206,b,h,i>1,true);
      unit(10.206,b,h+.866,i!==3,true);
      for(const v of [.52,1.38])front(10.668,10.697,b+.034,y+v,.697,iron);
    }
    // One of the two side lights swings out at the top of the shaft.
    if(i!==5&&i!==3)continue;
    const v=2.177,u=a+.036,U=u+.435,V=v+.474;
    const sash=(l,r,h,H,col,m='metal')=>{
      const p=(t,Y)=>[u+(U-u)*t,y+Y,v+(V-v)*t];
      quad(m,[p(r,h),p(l,h),p(l,H),p(r,H)],col);
    };
    sash(0,1,.795,.85,silver);
    sash(0,1,2.163,2.214,silver);
    for(const t of [0,.94])sash(t,t+.06,.85,2.163,silver);
    sash(.06,.94,.85,2.163,'#728c8c','white');
  }

  // The highest balcony on the walk side has a row of pots
  // behind a metal drying frame.
  block(5.014,14.876,b+1.066,2.377,.662,.369,'#725341');
  block(5.014,15.5,b+1.066,2.452,.091,.435,'#a48268');
  for(const u of [3.832,6.196])block(u,14.866,b+1.265,.034,1.769,.034,iron,'metal');
  for(let j=0;j<3;j++)block(5.014,16.608,b+.266+j*.5,2.42,.036,.037,iron,'metal');
  for(const u of [3.832,6.196])block(u,16.603,b+.639,.044,.041,1.328,iron,'metal');
  for(let j=0;j<24;j++){
    const u=4.048+j*.087,d=b+1.094+.143*Math.cos(6.84*j);
    const z=.156*Math.sin(2.56*j),w=.169*Math.cos(2.56*j),h=15.765+.301*Math.abs(Math.cos(j));
    const n=j%4/4;
    quad('dquFoliage',[[u-w,15.518,d-z],[u+w,15.518,d+z],[u+w,h,d+z],[u-w,h,d-z]],
      j%4?[.917,1.247,.846]:[2.711,.739,.487],[[n+.002,.501],[n+.248,.501],[n+.248,.998],[n+.002,.998]]);
  }

  // Low planting against the recessed centre. Taper before the
  // existing row of flowering shrubs beside the south wall.
  const plant=frondBed(buf('dquFoliage',s.x,s.z),ground,rng(s.seed+522));
  plant(-778.381,244.103,.857,.69);
  plant(-778.637,248.33,.824,.712);
  plant(-777.724,267.574,.987,.741);
  for(let i=0;i<8;i++){
    const v=-1.65+i*1.196,u=a+.58+Math.sin(i)*.118;
    const [x,y,z]=point(u,0,v);
    block(u,ground(x,z)-y-.135,v,1.07,.63+.118*Math.sin(i*2.27),1.49,
      [.74,.973,.586],'hedge');
  }
}

// A dark slatted screen runs to the white corner pier. The low cover
// behind it is only visible on the western half of the rear elevation.
export function fourthRear({block,quad,point,walls},s){
  const a=s.width/2-.271,b=-s.depth/2,g=b-3.24;
  const y=.109,w=a-.058;
  block(w/2+.058,s.foundation,(b+g)/2,w,y-s.foundation,b-g,'#c3b49f');
  function fence(u,v,U,V){
    const x=point(u,0,v),X=point(U,0,V),d=Math.hypot(U-u,V-v);
    walls.push([x[0],x[2],X[0],X[2]]);
    const n=Math.ceil(d/.115);
    const strip=(l,r,h,H,col,o=0)=>{
      const p=(t,y)=>[u+t*(U-u)+o*(v-V)/d,y,v+t*(V-v)+o*(U-u)/d];
      quad('plain',[p(l,h),p(r,h),p(r,H),p(l,H)],col);
    };
    block((u+U)/2,s.foundation,(v+V)/2,u===U?.16:d,y+.221-s.foundation,v===V?.16:d,stone);
    for(let i=0;i<n;i++)strip(i/n,(i+.86)/n,y+.216,y+1.428,i%3?'#583e34':'#674b3c');
    for(const h of [.386,1.239,1.378])strip(0,1,y+h,y+h+.073,'#402f29',.019);
  }
  fence(a,b,a,g);
  fence(a,g,.058,g);
  fence(.058,g,.058,b+1.678);
  block(a,s.foundation,g,.454,y+1.622-s.foundation,.454,ivory);
  block(a,y+.256,g,.509,.071,.509,stone);
  block(a,y+1.462,g,.504,.075,.504,stone);
  block(a,y+1.62,g,.582,.144,.582,ivory);

  // Return around the central recess, under the first balcony.
  const r=a-.316,l=.314,z=g+.574;
  const cover=(u,v)=>[u,2.622+(v-b)*.084,v];
  quad('foyer',[cover(l,b),cover(r,b),cover(r,z),cover(l,z)],'#9faead');
  block((l+r)/2,cover(l,z)[1]-.069,z,r-l,.091,.091,silver,'metal');
  for(let i=0;i<10;i++){
    const u=l+(r-l)*i/9;
    block(u,y,z,.058,cover(u,z)[1]-y,.058,silver,'metal');
    const H=v=>cover(u,v)[1];
    quad('metal',[[u,H(b)-.056,b],[u,H(z)-.056,z],[u,H(z)+.025,z],[u,H(b)+.025,b]],ivory);
  }
  for(const u of [1.156,2.396]){
    block(u,2.197,z+.368,.018,.251,.018,iron,'metal');
    block(u,1.955,z+.368,.227,.278,.226,'#b64132');
    block(u,1.927,z+.368,.128,.049,.132,'#c39b52','metal');
  }
}
