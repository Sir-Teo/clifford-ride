import {drinkingStation} from './school-room-extras.js';
// Fitted to the strip north of the weights room, below the west end
// of the badminton floor. X and Z are estate metres. Heights start at 1F.
export const storey=3.4,topFloor=3*storey,axis=-391.77,entry=274.8;
const west=266.36,low=272.12,high=268.82,run=low-high,span=2.78;
const paper='#f3f1e9',tile='#d8d6c9',grout='#a4a499',steel='#989f9d',
  edge='#797c75',ink='#234d78',cream='#fff4d4',pine='#1a605b';
export const stairWell=(x,z)=>x>=west&&x<entry&&Math.abs(z-axis)<=span;
export const passage=(x,z)=>x>=entry&&x<=286.68&&z<=-383.15&&
  z>=axis-1.39&&(x>=283.52||z<=axis+1.39);

// Each side of the central wall has a different slope. At either end,
// the two formulae coincide, so changing sides never changes level.
export function stairY(x,z,feet){
  const half=Math.min(.5,Math.max(0,(low-x)/(run*2)));
  const fraction=z<axis?half:1-half;
  return storey*(Math.round(feet/storey-fraction)+fraction);
}
export function stairPass(x,z,h,eye){
  const lens=eye!=null,d=lens?.16:.31;
  const y=stairY(x,z,h);
  if(y<-.001||y>topFloor+.001||x<west+d||Math.abs(z-axis)>span-d)return false;
  if(x>high-d&&x<low+d&&Math.abs(z-axis)<d+.098)return false;
  if((h<.8&&z>=axis||h>topFloor-.8&&z<axis)&&x<low+d+.055)return false;
  // The drinking water stands against the south wall of every landing.
  if(x>=low&&Math.abs(x-272.79)<.33+d&&z<axis-span+.34+d)return false;
  if(x>entry-d&&Math.abs(z-axis)>(y<.2?1.39-d:y>10?1.01-d:0))return false;
  if(x>entry-d&&y>.2&&y<10)return false;
  if(!lens)return Math.abs(h-y)<.43;
  return eye>y+.14&&eye<y+3.04&&(x<entry-d||y<10||eye<y+2.21);
}
// The arrow follows the lower run around each return and through the
// corridor. A straight bearing to the foyer would cross the weights room.
export function stairReturn(x,z,h){
  if(x>=entry){
    if(x<284.55)return [285.1,axis];
    return [285.1,-382.35];
  }
  if(h<.15&&x>=low){
    if(Math.abs(z-axis)>.74)return [273.46,axis];
    return [277,axis];
  }
  if(x>=low&&z<axis+.67)return [273.46,axis+1.38];
  if(x<=high&&z>axis-.67)return [267.59,axis-1.38];
  return z>axis?[267.59,axis+1.38]:[273.46,axis-1.38];
}

function signs({art,panel,box}){
  // Numbered landings and arrows are original game wayfinding.
  art('turns',512,256,g=>{
    g.textAlign='center';g.font='bold 76px sans-serif';
    for(let j=0;j<4;j++){
      g.fillStyle=j===3?pine:ink;g.fillRect(j*128,0,128,128);
      g.fillStyle=cream;g.fillText(j+1+'F',j*128+64,91,109);
    }
    g.font='bold 39px sans-serif';
    for(const [i,t] of ['4F  羽毛球馆  Badminton','1F  大堂   Lobby'].entries()){
      g.fillStyle=i?ink:pine;g.fillRect(0,128+i*64,512,64);
      g.fillStyle=cream;g.fillText(t,256,174+i*64,491);
    }
  },true);
  return (x,y,z,yaw,n=4,d=0)=>{
    const w=n<4?.586:2.12,h=n<4?w:.282,u=n<4?n/4:0,v=n<4?.5:n===4?.25:0;
    const r=u+(n<4?.25:1),t=v+(n<4?.5:.25);
    box('plain',x-.038*Math.sin(yaw),y-.034,z-.038*Math.cos(yaw),w+.065,h+.068,.071,edge,yaw);
    panel('turns',x,y,z,w,h,yaw,paper,[[u,v],[r,v],[r,t],[u,t]]);
    if(d){
      const a=x+1.278*d*Math.cos(yaw),b=z-1.278*d*Math.sin(yaw);
      for(const s of [-1,1])box('plain',a,y+h/2-.029+s*.071,b,.231,.058,.053,pine,yaw,0,-s*d*.72);
    }
  };
}

export function northPassage({box,art,panel}){
  const b=(...q)=>box('plain',...q);
  const wall=(x,z,w,d)=>{
    b(x,0,z,w,3.31,d,paper);
    b(x,0,z,w+.02,.92,d+.02,'#e6ddcd');
    b(x,.92,z,w+.04,.076,d+.04,ink);
    b(x,0,z,w+.047,.113,d+.047,edge);
  };
  for(const [x,z,w,d] of [[285.1,-386.765,3.16,7.23],[280.74,axis,11.88,2.78]]){
    b(x,-.145,z,w,.145,d,tile);b(x,3.27,z,w,.15,d,paper);
    for(let i=1;i<w/.65;i++)b(x-w/2+i*.65,.001,z,.009,.003,d,grout);
    for(let i=1;i<d/.665;i++)b(x,.001,z+d/2-i*.665,w,.003,.009,grout);
  }
  wall(286.74,-388.155,.12,10.01);
  wall(283.46,-386.765,.12,7.23);
  wall(279.13,-390.32,8.66,.12);
  wall(280.74,-393.22,11.88,.12);
  for(const d of [-1,1]){
    b(285.1+1.04*d,.004,-387.46-.52*d,.048,.003,8.62+1.04*d,ink);
    b(279.95+.52*d,.004,axis-1.04*d,10.3+1.04*d,.003,.048,ink);
  }
  for(const [x,z] of [[285.1,-385],[285.1,-388.6],[285.1,axis],[281.45,axis],[277.48,axis]]){
    b(x,3.17,z,1.23,.11,.319,steel);
    box('glow',x,3.14,z,1.182,.038,.246,'#fffce9');
  }
  // Use the school's 21 March 2026 programme for the notices.
  // The large arrows at the two corners follow the game stair.
  art('programme',512,256,g=>{
    g.textAlign='center';
    for(const [i,msg] of ['←   羽毛球馆   4F   Badminton','大堂   1F   Lobby   →'].entries()){
      g.fillStyle=i?ink:pine;g.fillRect(0,i*64,512,64);
      g.font='bold 38px sans-serif';g.fillStyle=cream;g.fillText(msg,256,45+i*64,474);
    }
    g.fillStyle='#f6efd5';g.fillRect(0,128,512,128);
    g.fillStyle='#9a3431';g.fillRect(0,128,512,39);
    g.fillStyle=cream;g.font='bold 24px sans-serif';g.fillText('校园体验日    SHOWCASE    21.03.2026',256,156,481);
    g.fillStyle=ink;g.font='bold 23px sans-serif';
    g.fillText('08:30    4F    开幕式    Pep rally',256,194,471);
    g.fillText('09:25    1F    乐队与合唱团    Bands & choir',256,222,472);
    g.fillText('4F    羽毛球与匹克球    Badminton & pickleball',256,249,475);
  },true);
  for(const [x,z,a,v] of [[285.1,-392.94,0,.75],[286.583,axis,-Math.PI/2,.5]]){
    b(x-Math.sin(a)*.048,1.99,z-Math.cos(a)*.048,2.487,.392,.09,steel,a);
    panel('programme',x,2.036,z,2.412,.303,a,paper,[[0,v],[1,v],[1,v+.25],[0,v+.25]]);
  }
  for(const [x,z,a] of [[283.629,-386.84,Math.PI/2],[279.15,-390.479,Math.PI]]){
    b(x-Math.sin(a)*.048,1.249,z-Math.cos(a)*.048,2.725,.746,.09,'#705840',a);
    panel('programme',x,1.302,z,2.624,.638,a,paper,[[0,0],[1,0],[1,.5],[0,.5]]);
  }
  // Four banks of narrow pale windows around the turn.
  for(const x of [276.68,279.67,282.66,285.2]){
    box('outlook',x,1.17,-393.103,2.126,1.676,.039,'#ffffff');
    for(const s of [-1,0,1])b(x+s*1.055,1.126,-393.04,.047,1.775,.106,steel);
    for(const y of [1.118,2.312,2.831])b(x,y,-393.031,2.201,.061,.119,steel);
    b(x,1.098,-392.988,2.288,.067,.281,grout);
  }
}

export function sportsStair(W){
  const {box,V,beam,plane,art}=W,b=(...q)=>box('plain',...q),sign=signs(W);
  const centre=(west+entry)/2,post=(low+high)/2;
  const landing=(a,c,y)=>{
    b((a+c)/2,y-.175,axis,c-a,.175,span*2,tile);
    for(let j=-4;j<=4;j++)b((a+c)/2,y,axis+j*.61,c-a,.002,.009,grout);
    for(let j=1;j<(c-a)/.61;j++)b(a+j*.61,y,axis,.01,.002,span*2,grout);
  };
  const jamb=(h,s,gap)=>{
    const w=span-gap;
    // Keep the plaster 25 mm in front of the court wall behind it.
    b(entry+.02,h,axis+s*(span-w/2),.09,3.4,w,paper);
    if(gap)b(entry-.028,h,axis+s*(gap+.035),.104,2.52,.078,pine);
  };
  b(west-.07,0,axis,.14,topFloor+3.28,span*2,paper);
  for(const s of [-1,1])b(centre,0,axis+s*(span+.07),entry-west,topFloor+3.29,.14,paper);
  b(post,0,axis,run,topFloor+3.28,.138,paper);
  b(centre,topFloor+3.22,axis,entry-west,.14,span*2,paper);
  for(let i=0;i<=3;i++){
    const y=storey*i,gap=i===0?1.39:i===3?1.024:0;
    landing(low,entry,y);
    for(const s of [-1,1])jamb(y,s,gap);
    if(gap)b(entry+.02,y+(i===3?2.26:2.51),axis,.091,i===3?1.14:.89,gap*2,paper);
    else sign(274.718,y+1.38,axis,-Math.PI/2,i);
    b(low-.012,y,axis,.09,3.22,.194,paper);
    sign(low+.112,y+1.46,axis,Math.PI/2,i);
    sign(273.44,y+1.91,axis+span-.088,Math.PI,5,i===0?-1:1);
    sign(273.44,y+1.91,axis-span+.088,0,4,i===3?1:-1);
    drinkingStation(W,272.72,y,axis-span+.004,0);
    for(const s of [-1,1]){
      b(273.46,y+3.035,axis+s*1.41,.32,.098,1.344,steel);
      box('glow',273.46,y+3.002,axis+s*1.41,.251,.036,1.261,'#fffce9');
    }
    if(i===3)break;
    landing(west,high,y+storey/2);
    // Bright window above the return, a low tiled sill and a guard bar.
    const h=y+storey/2+.83;
    box('outlook',west+.037,h,axis,.044,2.116,4.655,'#ffffff');
    for(let k=-3;k<=3;k++)b(west+.093,h-.065,axis+k*.775,.11,2.204,.058,steel);
    for(const t of [-.058,1.39,2.084])b(west+.104,h+t,axis,.136,.064,4.714,steel);
    b(west+.161,h-.11,axis,.315,.105,4.873,grout);
    b(west+.192,h+.24,axis,.069,.062,4.753,steel);
  }
  // Black and yellow hazards, tile joints and four fine nosing grooves
  // from BV1w4411K7jb at 11:11 and 15:05. One sheet for every step.
  art('nosings',512,128,g=>{
    g.fillStyle='#d3d0c3';g.fillRect(0,0,512,128);
    for(let j=0;j<2;j++){
      g.fillStyle='#8c8c81';
      for(let i=1;i<=3;i++)g.fillRect(128*i-1,j*64,2,64);
      for(let i=0;i<4;i++)g.fillRect(0,j*64+37+i*6,512,2);
      const y=j*64+4;
      for(let i=0;i<(j?8:2);i++){
        const x=(j?149:233)+28*i;
        g.fillStyle=i%2?'#262929':'#edbf34';
        g.beginPath();g.moveTo(x,y);g.lineTo(x+28,y);g.lineTo(x+18,y+19);
        g.lineTo(x-10,y+19);g.fill();
      }
    }
  });
  for(const s of [-1,1]){
    const z=axis+1.39*s;
    if(s<0)b(low-.062,topFloor-.171,z,.124,3.394,2.72,paper);
    else b(low-.062,0,z,.124,storey-.17,2.72,paper);
    for(let j=0;j<3;j++){
      const from=storey*(j+(s>0?.5:0)),rise=storey/22;
      for(let k=0;k<11;k++){
        const x=post+s*(k-5)*.3,h=from+(k+1)*rise;
        b(x,h-.278,z,.30,.276,2.72,'#c2bfb4');
        const a=k===0||k===10?0:.5,u=s<0?a:a+.5,v=s<0?a+.5:a;
        plane('nosings',x,h,z,.3,2.704,paper,[[1,u],[1,v],[0,v],[0,u]]);
      }
      // Sloping soffit and two continuous stainless rails, with returned ends.
      const line=(z,h,t,w,col)=>{
        const at=a=>V(post+s*a,h+from+storey*(.25+a/(2*run)),z);
        beam('plain',at(-run/2),at(run/2),w,t,col);
      };
      line(z,-.195,.131,2.713,'#e9e6dc');
      for(const a of [.179,2.59]){
        const v=axis+s*a;
        line(v,1,.059,.061,steel);
        for(const i of [-1,1]){
          const h=from+1+storey*(i+1)*.25;
          b(post+i*s*(run/2+.114),h-.028,v,.271,.055,.061,steel);
          b(post+i*s*run/2,h-.126,v+(a>1?.07:-.07)*s,.045,.122,.203,edge);
        }
      }
    }
  }
}
