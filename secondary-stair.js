// North entrance in the 2019 film, 02:04, and switchback in the CA
// film, 00:15–17. Only the landing and part of a run are in shot.
// Local +x points west. Distances d run south from the exterior sill.
export const highX=306.75,highZ=-284,rise=3.6,hallDepth=8;
export const highY=g=>g(highX,-284.1)+.045;
const start=2.34,count=11,tread=.30,end=start+count*tread,step=rise/(count*2);
const middle=5,back=7.82;
export function stairY(x,d){
  // The centre of each tread sits half a tile past its riser.
  // Offset toward the higher end on the two opposing runs.
  const advance=(d<middle?.5:-.5)*tread;
  const k=Math.max(0,Math.min(1,(x-start+advance)/(end-start)));
  return (d<middle?k:2-k)*rise/2;
}
// The return flight is beside the first, divided by a solid wall.
// Only the full-width landing at the west end connects the two.
export function stairPass(x,d,eye){
  const camera=eye!=null,r=camera?.14:.295;
  if(d<.54)return Math.abs(x)<(camera?.83:.662)&&(!camera||eye>.12&&eye<2.34);
  if(camera&&(eye<stairY(x,d)+.14||eye>stairY(x,d)+3.09))return false;
  if(d>hallDepth-.49)return Math.abs(x)<(camera?.8:.642)&&(!camera||eye<rise+2.43);
  if(x< -start+r||x>back-r||x<end+r+.09&&Math.abs(d-middle)<r+.098)return false;
  if(x>start-r&&(d<2.55+r||d>7.45-r))return false;
  return true;
}

// Lower the view on the descent. At the divider the two slopes have
// opposite signs, so ease to level before reaching the window.
export function stairPitch(x,z,h){
  const u=highX-x,d=z-highZ;
  if(u<.85||u>6.62||d<2.45||d>7.52)return 0;
  const k=Math.max(0,Math.min(1,(u-.85)/2,(6.62-u)/1.64));
  const direction=Math.sin(h)*Math.max(-1,Math.min(1,(d-middle)*1.8));
  return k*direction*(direction>0?.11:.296);
}

// Route the small return compass via the bend, not across the divider.
// Coordinates are relative to the upper corridor's threshold.
export function stairsBack(x,z){
  const d=hallDepth-z;
  if(d<2.55)return [0,hallDepth+.28];
  if(d<4.89){
    if(x>1.41)return [0,hallDepth-3.77];
    return [0,hallDepth+.28];
  }
  if(x>6.09)return [6.7,hallDepth-3.77];
  if(d<7.07)return [6.7,hallDepth-6.23];
  return [0,hallDepth-6.23];
}

const plaster='#f1efea',skirt='#c6b197',alloy='#adb5b5',tile='#efe9dc',joint='#9e998c';
const yellow='#fae030',black='#161818';
function signs(g){
  g.fillStyle=yellow;g.fillRect(0,0,512,128);
  g.fillStyle=black;g.fillRect(6,4,244,120);
  g.textAlign='center';g.fillStyle=yellow;g.font='bold 65px sans-serif';
  g.fillText('注 意',128,63);
  g.font='bold 39px sans-serif';g.fillText('CAUTION',128,110,223);
  g.fillStyle=black;g.font='bold 50px sans-serif';g.fillText('小心台阶',383,58);
  g.font='bold 28px sans-serif';g.fillText('WATCH YOUR STEP',383,98,235);
  for(let i=0;i<2;i++){
    const y=128+i*96;
    g.fillStyle=i?'#12694e':'#195867';g.fillRect(0,y,512,96);
    g.fillStyle='#fffceb';g.font='bold 55px sans-serif';
    g.fillText(i?'←  出口  EXIT':'教室  2F  →',256,y+67);
  }
}
const region=(x,y,w,h)=>{
  const l=(x+1)/512,r=(x+w-1)/512,b=1-(y+h-1)/320,t=1-(y+1)/320;
  return [[l,b],[r,b],[r,t],[l,t]];
};
export function secondaryStair(W){
  const {box,beam,plane,panel,V}=W;
  const b=(x,y,d,w,h,l,c=plaster,m='plain')=>box(m,x,y,-d,w,h,l,c);
  W.art('directions',512,320,signs,true);
  // A shallow tiled lobby and a separate landing on the next floor.
  for(const upper of [false,true]){
    const a=upper?5.09:0,e=upper?8:4.91,h=upper?rise:0,len=e-a,d=(a+e)/2;
    b(0,h-.14,d,4.68,.14,len,tile);
    b(0,h+3.28,d,4.86,.16,len);
    b(-2.43,h-.14,d,.18,3.54,len);
    b(-2.319,h,d,.046,.15,len,skirt);
    const l=upper?.55:2.55,z=upper?7.725:1.275;
    b(2.43,h-.14,z,.18,3.54,l);
    b(2.32,h,z,.047,.15,l,skirt);
    for(let i=-4;i<=4;i++)b(i*.49,h+.003,d,.008,.002,len,joint);
    for(let i=a+.49;i<e;i+=.49)b(0,h+.003,i,4.66,.002,.009,joint);
    for(const z of upper?[6.52]:[1.15,3.74]){
      b(0,h+3.198,z,1.89,.082,.256,alloy);
      for(const s of [-1,1])b(0,h+3.17,z+.056*s,1.73,.032,.079,'#fffbea','glow');
    }
    // Wayfinding on both faces of the stair core.
    const s=upper?-1:1;
    b(0,h+1.492,5-s*.121,1.914,.39,.08,'#b9b5a9','metal');
    panel('directions',0,h+1.514,-5+s*.164,1.861,.347,upper?Math.PI:0,'#ffffff',region(0,upper?224:128,512,96));
    b(.26,h,5-s*.104,5.2,.148,.04,skirt);
  }
  b(1.555,-.16,5,8.17,7.27,.18);
  // Interior pair of sidelights, flush with the exterior transom.
  for(const s of [-1,1]){
    b(1.665*s,-.14,.118,1.374,2.61,.15);
    b(1.572*s,.215,.22,1.122,2.079,.056,'#728c90');
    for(const h of [.22,.85,2.26])b(1.57*s,h,.27,1.17,.055,.056,alloy,'metal');
    b(.997*s,0,.103,.108,2.46,.35,alloy,'metal');
  }
  b(0,2.409,.104,4.88,.99,.2);
  b(0,2.412,.082,2.1,.066,.418,alloy,'metal');
  // Half landing and its bright bank of frosted lights.
  b((back+end)/2,1.633,5,back-end,.167,4.91,tile);
  for(let i=1;i<5;i++)b(end+i*.436,1.8,5,.009,.002,4.9,joint);
  for(let i=-4;i<=4;i++)b(6.73,1.8,5+i*.49,2.18,.002,.009,joint);
  b(back+.094,1.5,5,.188,5.69,5.24);
  b(back-.03,1.782,5,.065,.159,4.87,skirt);
  W.mats.daylight=W.mats.glow.clone();
  panel('daylight',back-.061,2.725,-5,3.82,2.588,-Math.PI/2,'#d1e5ea');
  for(let j=-3;j<=3;j++)b(back-.095,2.688,5+j*.632,.08,2.67,.048,alloy,'metal');
  for(let j=0;j<4;j++)b(back-.098,2.695+j*.87,5,.081,.047,3.84,alloy,'metal');
  b(back-.117,2.623,5,.299,.076,3.99,skirt);
  b(5.09,6.88,5,5.53,.18,5.12);
  b(2.25,3.41,3.77,.18,3.58,2.51);
  // A low green exit panel and socket are just above the skirting
  // in the corridor shot at 00:17. An extra plate faces the stairs.
  b(-2.296,.251,3.76,.071,.148,.619,alloy,'metal');
  panel('directions',-2.256,.27,-3.76,.586,.111,Math.PI/2,'#ffffff',region(0,224,512,96));
  b(-2.314,3.866,6.86,.052,.115,.115);
  for(const dz of [-.019,.019])b(-2.285,3.922,6.86+dz,.008,.016,.009,black);
  for(const side of [-1,1]){
    const up=side===1,sign=up?-1:1,low=up?rise/2:0;
    const x=up?end:start,d=5+side*1.225;
    const axis=i=>x+sign*i*tread;
    b(5.09,-.14,5+side*2.54,5.52,7.22,.18);
    b(6.73,1.782,5+side*2.423,2.18,.16,.054,skirt);
    // The film shows a metal wall rail on short brackets, tile joints
    // and a narrow diagonal marking in the middle of each riser.
    for(const s of [-1,1]){
      const z=d+s*1.134;
      const line=(m,h,w,l,c)=>beam(m,V(x,low+h,-z),V(axis(count),low+1.8+h,-z),w,l,c);
      line('plain',.093,.056,.181,skirt);
      line('metal',1.012,.052,.052,alloy);
      for(const j of [1,5,10]){
        b(axis(j),low+j*step+.888,z,.031,.132,.031,alloy,'metal');
        b(axis(j),low+j*step+.881,z+.05*s,.034,.031,.113,alloy,'metal');
      }
    }
    for(let j=0;j<count;j++){
      const u=axis(j+.5),h=low+j*step;
      b(u,h-.27,d,tread,.27+step,2.36,tile);
      b(axis(j),h+step-.014,d,.016,.015,2.35,joint);
      for(let k=-3;k<=3;k++){
        if(j===1&&Math.abs(k)<2)continue;
        plane('plain',u,h+step+.001,-d-k*.324,tread,.006,joint);
        panel('plain',axis(j)-sign*.002,h,-d-k*.324,.006,step,-sign*Math.PI/2,joint);
      }
      const a=axis(j)-sign*.004;
      if(j===1){
        panel('directions',a,h,-d,.798,step,-sign*Math.PI/2,'#ffffff',region(0,0,256,128));
        const uv=region(256,0,256,128);
        plane('directions',u,h+step+.004,-d,tread,.798,'#ffffff',sign<0?[uv[3],uv[0],uv[1],uv[2]]:[uv[1],uv[2],uv[3],uv[0]]);
      }else{
        panel('glow',a,h,-d,.066,step,-sign*Math.PI/2,yellow);
        const p=(u,v)=>[a-sign*.002,h+v,-d+u*sign];
        W.buf('glow').quad(p(-.033,.018),p(.033,.086),p(.033,step),p(-.033,.096),[-sign,0,0],[[0,0],[1,0],[1,1],[0,1]],W.lin(black));
      }
    }
  }
}
