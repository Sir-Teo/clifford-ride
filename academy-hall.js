// Repeated teal spandrels, narrow grilles and overhanging pale roofs on
// the recreation building. See the track and corner photos in docs/academy.md.
const white='#f6f4eb',stone='#e2dfd0',plinth='#b6b5aa',sash='#aeb8b8',
  vent='#566468',teal='#368384',grey='#87979b',ink='#3b4b51';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const defaultGlass=[uv,[.78,.94,1]];
function facade(W,x,y,z,angle,glass){
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(u,v,h)=>[x+u*c+h*s,y+v,z-u*s+h*c];
  const block=(u,v,h,w,H,d,col,m='plain')=>W.box(m,...p(u,v,h),w,H,d,col,angle);
  const pane=(u,v,w,H,d,light=false)=>{
    const a=u-w/2,b=u+w/2;
    const [texture,tint]=glass&&!light?glass(u,v,angle):defaultGlass;
    W.buf(light?'lobbyGlass':'foyer',x,z).quad(p(a,v,d),p(b,v,d),p(b,v+H,d),p(a,v+H,d),
      [s,0,c],texture,tint);
  };
  const window=(u,v,w,H,n,d=.13)=>{
    block(u,v-.04,d-.048,w+.11,H+.11,.079,vent);
    pane(u,v,w,H,d);
    for(let k=1;k<n;k++)block(u+w*(k/n-.5),v,d+.018,.045,H,.049,sash,'metal');
    block(u,v+H*.68,d+.022,w,.048,.053,sash,'metal');
  };
  return {p,block,pane,window};
}

function vault(W,y){
  // Barrel roof rests on both long parapets. Sample the same arc for
  // the standing seams and flat vertical cheeks on its ends.
  const b=W.buf('white',300,-376),radius=70,limit=Math.asin(17.8/radius);
  const point=(x,a,h=0)=>[x,y+.26+(radius+h)*Math.cos(a)-radius*Math.cos(limit),
    -376+Math.sin(a)*(radius+h)];
  for(let i=0;i<20;i++){
    const a=limit*(i/10-1),d=a+limit/10,m=(a+d)/2;
    const shell=(l,r,h,col)=>b.quad(point(l,a,h),point(l,d,h),point(r,d,h),point(r,a,h),
      [0,Math.cos(m),Math.sin(m)],uv,W.lin(col));
    shell(275,324.9,0,'#ede1c2');
    for(let j=0;j<=10;j++)shell(274.94+j*4.99,275.06+j*4.99,.069,stone);
    for(const x of [275,324.9]){
      const A=point(x,a),B=point(x,d),edges=[[x,y-.04,A[2]],A,B,[x,y-.04,B[2]]];
      const sign=x>300?1:-1;
      if(sign<0)edges.reverse();
      b.quad(...edges,[sign,0,0],uv,W.lin('#dacdb0'));
    }
  }
}

// The field is elevated above the lane, obscuring the lowest part of
// the north wall. Keep each window level continuous around both corners.
function hall(W,t){
  const h=t.top-t.lo;
  for(const [x,z,ry,span,bays] of [[299.8,-397.4,Math.PI,69.6,5],
    [265,-373.95,-Math.PI/2,46.9,3],[334.6,-373.95,Math.PI/2,46.9,3]]){
    const {p,block,window}=facade(W,x,t.lo,z,ry);
    const short=bays===3,step=(span-(short?21.6:26))/bays;
    block(0,-5,.06,span,5.48,.19,plinth);
    block(0,h-.26,.47,span+.84,.23,1.18,grey);
    block(0,h-.035,.64,span+1.64,.31,1.75,white);
    for(let j=0;j<bays;j++){
      const u=(j-(bays-1)*.5)*step,w=step*.604;
      block(u,.03,.14,w+1.65,h-2.63,.32,white);
      block(u,.04,.34,w+.17,h-3.43,.117,teal);
      for(let k=0;k<5;k++)window(u,.36+k*3.22,w,1.66,8,.422);
      window(u,h-2.195,w,1.07,9);
      for(const side of [-1,1])block(u+side*(w+.13)/2,.04,.375,.14,h-3.34,.12,sash);
    }
    for(let j=0;j<=bays;j++){
      const u=(j-bays/2)*step;
      block(u,h-6,.37,.55,5.87,.77,white);
      block(u,h-6.4,.38,1.08,.85,.79,white);
      block(u,h-6.46,.45,1.24,.11,.91,stone);
      block(u,h-5.68,.46,1.36,.12,.93,white);
      block(u,h-6.05,.798,.46,.33,.058,'#e2dece');
    }
    for(const side of [-1,1]){
      const u=side*(span/2-3.48),w=3.16;
      block(u,-5,.41,7,5,.86,stone);
      block(u,0,.41,7,h+2.13,.88,white);
      block(u,.17,.87,w,h-.2,.134,teal);
      for(let k=0;k<5;k++){
        const v=.38+k*3.59;
        if(short||side===1){
          block(u,v,.946,w,1.94,.084,vent,'metal');
          for(let l=0;l<11;l++)block(u,v+l*.18,.995,w,.047,.04,sash,'metal');
        }else window(u,v,w,1.93,5,.991);
        for(let j=0;j<(short?1:2);j++)window(side*(span/2-7.9-j*2.2),v+.29,.86,.9,2);
      }
      window(u,h+.37,3.12,1.31,5,.993);
      for(const a of [-2.63,2.63])block(u+a,h-4.26,1.01,.33,6.39,.44,white);
      block(u,h+1.91,.94,8.15,.29,2.13,stone);
      block(u,h+2.2,1.05,8.51,.21,2.55,white);
      const [X,,Z]=p(u,0,.46);
      W.solid(X,Z,7,.94,ry);
    }
    W.solid(x,z,.999*span,.76,ry);
  }
  vault(W,t.top);
  for(const x of [270.7,328.9])for(const z of [-391.7,-356.3]){
    W.box('plain',x,t.top-.4,z,11.35,2.48,11.36,stone);
    W.box('white',x,t.top+2.08,z,12.42,.35,12.42,white);
    for(const a of [-1,1]){
      W.box('plain',x+1.88*a,t.top+2.4,z,1.08,2.3,1.12,white);
      W.box('metal',x+1.88*a,t.top+4.66,z,1.09,.34,1.14,vent);
      W.box('plain',x+1.88*a,t.top+5,z,1.33,.11,1.35,white);
    }
  }
}

function recreation(W,t){
  const {block,pane,window}=facade(W,304.3,t.lo,-327,0);
  const h=t.top-t.lo;
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const u=s*(10.3+6.98*i);
      block(u,3.36,.11,5.11,6.31,.28,teal);
      for(let j=0;j<3;j++)window(u,.89+3.6*j,5.1,1.88,7,.274);
      block(u-3.14,0,.14,.64,h,.52,white);
    }
    block(s*7,-.85,.51,1.51,6.32,1.12,white);
    block(s*7,4,1.1,.76,.55,.19,stone);
    block(s*3.47,.02,.86,.74,5.44,.93,white);
    block(s*6.56,-1.1,2.46,.48,1.74,4.29,stone);
    W.solid(304.3+s*6.56,-324.54,.48,4.29);
    W.box('white',304.3+24.32*s,t.top-.56,-333.5,11.11,2.16,11.26,stone);
    W.box('white',304.3+24.32*s,t.top+1.56,-333.5,11.89,.26,12.13,white);
  }
  block(0,h-.12,.31,61.8,.29,.96,white);
  block(0,3.46,.79,15.58,2.7,1.54,white);
  for(let i=-3;i<=3;i++)window(i*2.11,7.34,1.98,2.47,3,.17);
  pane(0,1.13,11.8,2.54,.12,true);
  for(let i=-4;i<=4;i++)block(i*1.44,1.13,.18,.072,2.42,.13,grey,'metal');
  for(let i=0;i<9;i++)block(0,-1.2,.52+i*.472,12.65,2.33-i*.14,.49,'#d1cabe');
  W.solid(304.3,-326.9,12,.26);
  W.sign(['体 艺 综 合 楼','RECREATION CENTER'],304.3,t.lo+4.79,-325.4,0,9.16,2.06,
    {fg:'#303745',fill:.8,glow:.52});
}

function classrooms(W,t){
  // Long window walls alternate with solid stair bays every ten metres.
  for(const s of [-1,1])for(let i=0;i<8;i++){
    const x=s<0?277.2:335.4,z=-269+i*10;
    const {block,window}=facade(W,x,t.lo,z,s*Math.PI/2);
    for(let j=0;j<5;j++){
      const y=j*3.6;
      if(j)block(0,y-.62,.1,5.26,1.5,.19,teal);
      window(0,y+.86,5.28,1.97,7,.23);
    }
    for(const u of [-2.83,2.83])block(u,0,.207,.32,18.8,.45,white);
    block(0,18.76,.29,6.1,.37,.94,white);
    for(const a of [-1,1]){
      const X=x-s*1.37,Z=z+1.23*a,h=t.top;
      W.box('plain',X,h,Z,.98,.91,1.49,stone);
      W.box('metal',X+s*.48,h+.08,Z,.055,.73,1.33,vent);
      for(let k=0;k<4;k++)W.box('metal',X+s*.522,h+.19+k*.14,Z,.05,.031,1.32,sash);
    }
  }
}
// The foyer material has a diagonal streak on its left. Shift the crop
// across a row so the streak trails off instead of restarting in every bay.
// Keep a common horizon per storey and mirror only on the opposite faces.
const poolTints=[[.78,.94,1],[.71,.85,.94],[.83,.96,.97],[.74,.91,.98],[.67,.82,.89]];
function poolGlass(u,v,angle){
  const left=.03+(u+9)*.022,right=left+.56,low=.05+.019*v,high=.8+.015*v;
  const [a,b]=angle>0?[right,left]:[left,right];
  const tint=poolTints[Math.round((u+10+v)*10)%poolTints.length];
  return [[[a,low],[b,low],[b,high],[a,high]],tint];
}

// Three-storey block south of the outdoor stand. The two survey views
// show the north return and covered approach, with the east face hidden.
function poolWing(W,t){
  if(!t)return;
  const {lo,top}=t;
  for(const [x,z,angle,L] of [[391,-203.5,Math.PI/2,21],[383,-203.5,-Math.PI/2,21],
    [387,-193,0,8],[387,-214,Math.PI,8]]){
    const {block,window,pane}=facade(W,x,lo,z,angle,poolGlass);
    const west=x===383,east=x===391,north=z===-214;
    block(0,-.45,.026,L,.67,.075,plinth);
    block(0,top-lo-.39,.08,L+.36,.23,.46,stone);
    block(0,top-lo-.18,.09,L+.58,.18,.49,white);
    for(let f=0;f<3;f++){
      const y=f*3.6;
      block(0,y+3.42,.052,L,.138,.119,stone);
      if(north){
        // The steps of the stand end two metres short of this crosswall.
        if(f===0)window(-1.65,y+1.49,1.54,.72,3);
        continue;
      }
      const bays=west?[-7.94,-4.53,-1.12,2.29]:east?[-7.78,-3.89,0,3.89,7.78]:[-1.74,1.74];
      for(const u of bays){
        if(west&&!f&&u===-4.53)continue;
        const width=L===8?1.69:east?2.15:1.95;
        window(u,y+1.04,width,1.69,4);
        block(u,y+.91,.116,width+.23,.109,.31,stone);
      }
    }
    if(north){
      for(const u of [-2.74,2.74]){
        block(u,0,.142,.095,top-lo-.29,.118,grey,'metal');
        for(let j=0;j<5;j++)block(u,j*2.19+.5,.073,.19,.074,.25,sash,'metal');
      }
    }
    if(west){
      // Enclosed stairs behind the tall slot facing the pool.
      block(6.52,0,.08,3.39,9.98,.22,white);
      for(let j=0;j<5;j++){
        window(6.52,.96+j*1.81,1.64,1.36,3,.246);
        block(6.52,.78+j*1.81,.24,1.94,.115,.27,stone);
      }
      const door=-4.53;
      block(door,-.13,.109,2.39,2.79,.24,ink);
      pane(door,.015,2.16,2.5,.248,true);
      block(door,0,.275,.065,2.55,.085,sash,'metal');
      block(door,2.07,.28,2.21,.068,.086,sash,'metal');
      for(const s of [-1,1]){
        block(door+s*.117,.85,.32,.045,.46,.16,stone,'metal');
        block(door+s*1.73,-.46,1.32,.13,3.44,.13,white);
      }
      block(door,-.49,.83,3.72,.5,1.76,plinth);
      block(door,-.49,1.875,3.72,.36,.33,stone);
      block(door,2.96,.82,4.08,.14,1.73,stone);
      block(door,3.10,.82,4.2,.085,1.88,white);
      for(const s of [-1,1])W.solid(381.68,z+door+s*1.73,.13,.13);
    }
  }
}

export function makeAcademyHall(W){
  const top=i=>W.tops.find(t=>t.academy===i);
  hall(W,top(5773));recreation(W,top(5774));classrooms(W,top(5776));
  // Pale rectangular cap on the small wing beside the spectator stand.
  poolWing(W,top(5778));
  const h=top(5778)?.top;
  if(h!==undefined){
    // h is the parapet crest. The flat roof sits 95 cm below it.
    W.box('white',388.8,h-.98,-198.9,3.16,2.36,9.21,stone);
    W.box('white',388.8,h+1.38,-198.9,3.53,.17,9.55,white);
    W.box('white',383.17,h-.98,-203.5,.30,1.30,21.1,white);
  }
}
