// From the shaded opening at 03:55 to the end of the International
// gallery. The return and the short stair behind the wall are inferred.
// In the gallery frame u increases north, v increases east.
export const courtDoor={x:334.6,z:-339.35,half:1.15,head:2.69};
const start=5.72,end=10.47,lip=29.15,mouth=30.1,mid=12.35;
const clamp=t=>Math.max(0,Math.min(1,t));
export const courtSill=g=>g(courtDoor.x,courtDoor.z)+.044;
export function passage(u,v){
  return u>1&&u<13.62&&v>27.83&&v<mouth;
}

function threshold(u){return -.0875*(u-mid)}
export function passageFloor(u,v,drop){
  const t=clamp((u-start)/(end-start));
  const f=u<end?0:clamp((v-lip)/(mouth-lip));
  return (.23-drop)*t+f*(threshold(u)-.23);
}

// Project the far jamb onto the short return at the foot of the
// stairs. The exterior is fully hidden until this line clears it.
const turn=11.1,corner=29.34;
export function courtVisible(u,v){
  return u>=turn||v+(mouth-v)*(turn-u)/(mid+courtDoor.half-u)<corner;
}

export function passageClear(u,v,h,drop){
  const lens=h!=null,r=lens?.11:.28;
  if(lens&&(h<passageFloor(u,v,drop)+.14||h>3.16))return false;
  if(v<27.98+r)return u>1.22+r&&u<3.76-r&&(!lens||h<2.52);
  if(u<=1.01+r||u>=13.62-r)return false;
  if(u>turn-.14-r&&u<turn+r&&v>corner-r)return false;
  if(v>29.95-r)return Math.abs(u-mid)<1.08-r&&(!lens||h<2.61-drop);
  if(u>start-.34&&u<end+.34)return v>28.08+r&&v<29.83-r;
  return true;
}

export function courtStair(W,drop,crop){
  const b=(...args)=>W.box('plain',...args),ivory='#eeeae2',beige='#b9a48a',sash='#9aadae',
    dark='#5c6065',teal='#226766',pale='#dcd6c9';
  const count=8,d=(end-start)/count,low=.23-drop;
  // One landing beyond the last stairwell window. Room 108 ends at
  // v=27.78 and the original gallery ends at v=27.83.
  for(const [a,c] of [[0,1.22],[3.76,4.49]])b((a+c)/2,0,27.83,c-a,3.3,.16,ivory);
  b(2.49,2.57,27.83,2.54,.73,.16,ivory);
  b(2.49,2.49,27.82,2.65,.092,.23,teal);
  for(const u of [1.22,3.76])b(u,0,27.83,.082,2.5,.23,teal);
  b(7.315,3.28,28.972,12.78,.12,2.286,ivory);
  b(.94,-.1,28.97,.14,3.41,2.28,ivory);
  b(13.69,-drop-.19,28.97,.14,3.5+drop,2.28,ivory);
  b(9.07,-drop-.19,27.88,9.16,3.5+drop,.107,ivory);
  b(6.105,-drop-.19,30.01,10.19,3.5+drop,.114,ivory);
  b(turn-.07,-drop-.19,(corner+30.01)/2,.14,3.5+drop,30.01-corner,ivory);
  b(turn-.07,low,corner,.145,1.08,.052,teal);
  b(12.40,2.69-drop,30.01,2.405,drop+.61,.114,ivory);
  b(13.56,-drop-.19,30.01,.12,3.5+drop,.114,ivory);
  b((1+start)/2,-.145,28.96,start-1,.145,2.26,'#e4dccc');
  for(let i=0;i<7;i++)W.plane('plain',1.29+i*.693,.002,28.97,.014,2.25,beige);
  for(let i=0;i<count;i++){
    const u=start+(i+.5)*d,y=low*(i+1)/count;
    b(u,y-.177,28.974,d+.001,.177,2.17,pale);
    b(u,y-.035,28.974,d+.002,.036,2.17,'#d1cbc2');
    for(const offset of [.047,.079,.111])W.plane('plain',u+d/2-offset,y+.003,28.974,.014,2.11,dark);
    if(!i||i===count-1)for(let k=0;k<10;k++)
      W.plane('plain',u+d/2-.165,y+.004,28.53+k*.098,.056,.098,k%2?dark:'#e2b857');
  }
  // The portico slopes across the doorway. Follow that crossfall with
  // a short bevel and place the threshold just over the outdoor paving.
  b((end+13.63)/2,low-.14,(27.918+lip)/2,13.63-end,.14,lip-27.918,pale);
  const a=[end,low,lip],c=[13.63,low,lip],point=u=>[u,threshold(u)-drop+.005,mouth+.015];
  W.buf('plain').quad(a,point(end),point(13.63),c,[0,1,0],[[0,0],[0,1],[1,1],[1,0]],W.lin('#bdbbb4'));
  for(const u of [11.224,13.476]){
    b(u,-drop-.19,30.07,.094,2.88,.2,teal);
    b(u,-drop-.18,30.168,.095,.235,.021,sash);
  }
  b(mid,2.598-drop,30.07,2.32,.093,.2,teal);
  // Continue the gallery's student prints around the turn and put
  // the exit and room numbers above opposite faces of the lintel.
  const plaque=(x,y,z,w,h,a,uv)=>W.panel('exhibit',x,y,z,w,h,a,'#fffffa',uv);
  const exit=crop(1,298,504,101),rooms=crop(513,298,510,101);
  plaque(2.49,2.666,27.744,1.41,.283,Math.PI,exit);
  plaque(2.49,2.666,27.916,1.41,.283,0,rooms);
  plaque(mid,2.774-drop,29.94,1.37,.274,Math.PI,exit);
  plaque(mid,2.774-drop,30.175,1.37,.274,0,rooms);
  for(const [u,v,h,a,i] of [[2.48,29.93,0,Math.PI,0],[7.99,27.959,low*.49,0,2],
    [12.32,27.959,low,0,5]]){
    b(u,h+1.152,v,1.623,.984,.04,'#375164');
    for(const s of [-1,1])plaque(u+s*.38,h+1.22,v+(a?-.023:.023),.696,.846,a,
      crop((i+(s+1)/2)*128,404,126,154));
  }
  // Sloping rails, return brackets and tiled skirting use the same
  // colours as the main stair in the film at 09:59 and 15:05.
  for(const s of [-1,1]){
    const v=28.974+s*.934;
    const beam=(u,y,U,Y,w,h,c)=>W.beam('metal',W.V(u,y,v),W.V(U,Y,v),w,h,c,true);
    beam(start,.881,end,low+.881,.057,.057,sash);
    for(const [u,y,t] of [[start,0,-1],[end,low,1]]){
      beam(u,y+.881,u+t*.27,y+.881,.057,.057,sash);
      b(u+t*.21,y+.789,v+s*.062,.037,.091,.168,dark);
    }
    for(let i=0;i<5;i++){
      const u=start+i*(end-start)/4;
      b(u,.821+low*i/4,v+s*.058,.037,.069,.156,dark);
    }
    for(const [u,w,h] of [[3.36,4.72,0],[11.97,3,low]]){
      if(s===1&&h===low)continue;
      b(u,h,v+s*.104,w,.132,.045,beige);
    }
  }
  for(const u of [2.49,7.84,12.35]){
    b(u,3.19,28.97,.422,.089,1.24,sash);
    W.box('glow',u,3.168,28.97,.31,.026,1.13,'#fffbe7');
  }
}
