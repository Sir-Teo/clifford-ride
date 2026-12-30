// The two white buildings near 二十五街 and the verges down to 一街.
// Coordinates and evidence in docs/lakeview-east.md.
import {hujingStrip} from './hujing-shelter.js';
import {fifteenCorner} from './hujing-fifteen.js';
import {eastRoofs} from './lakeview-east-plan.js';
import {lakeviewCrosswalks} from './lakeview-crosswalks.js';

const enamel='#eeeae1',grey='#999890',skirt='#89877f',glass='#38515a',white='#ebede5',
  dark='#424342',iron='#575a59',frame='#bcc2bf',shutter='#66635c';
const base=(ground)=>ground(123.74,146.2)+.86;
function north({ground,box,solid},roof){
  const h=roof.top-7.14;
  // Blank tiled return, except for the small vents and the dark strip
  // visible above the line of cars. Keep the overhang off the next roof.
  box('plain',127.865,h-1.1,123.1,9.43,7.85,15.3,white);
  solid(127.865,123.1,9.43,15.3);
  for(const dy of [1.12,3.15,5.21,6.55])
    box('plain',123.139,h+dy,123.1,.03,.025,15.31,'#b2b3ab');
  for(const [w,d,y,H,col] of [[9.64,15.53,6.52,.24,skirt],[9.87,15.74,6.76,.26,enamel],
    [9.06,14.94,7.02,.12,grey]])box('plain',127.865,h+y,123.1,w,H,d,col);
  box('plain',127.89,h-1.1,115.428,9.06,1.26,.066,skirt);
  for(const [x,y,w,H] of [[126.35,1.19,3.06,.7],[126.28,4.72,.95,.59],[129,4.72,.95,.59]]){
    box('foyer',x,h+y,115.39,w,H,.125,glass);
    box('plain',x,h+y+H,115.207,w+.34,.101,.62,grey);
    box('metal',x,h+y,115.307,.043,H,.07,frame);
    box('plain',x,h+y-.097,115.327,w+.19,.098,.31,enamel);
  }
  for(const x of [123.66,131.49]){
    box('metal',x,h-.6,115.32,.095,7.13,.109,'#c7bfaf');
    for(let i=0;i<6;i++)box('metal',x,h+.53+i,115.31,.128,.045,.138,iron);
  }
  for(let i=0;i<10;i++)box('metal',124.04,h+.42+i*.072,115.403,.52,.058,.089,grey);
  for(let j=0;j<10;j++){
    const z=115.82+1.52*j;
    box('hedge',122.46,ground(122.46,z)-.09,z,1.19,.92+.033*Math.cos(j),1.53,'#d9dfcc');
  }
  solid(122.46,122.66,1.19,15.21);
}

function works(W,compact){
  const {box,beam,V,solid}=W,h=base(W.ground);
  const part=(x,y,z,w,H,d,c,m='plain',pitch=0)=>box(m,x,h+y,z,w,H,d,c,0,0,pitch);
  const rod=(x,y,z,X,Y,Z,w,c=iron)=>beam('metal',V(x,h+y,z),V(X,h+Y,Z),w,w,c);
  function window(x,y,z,w,H){
    part(x,y,z,.091,H,w,frame);
    for(const side of [-1,1])part(x-.027,y+.054,z+side*w*.244,.09,H-.11,w*.45,glass,'foyer');
  }
  function gable(x,z,w,d,peak,fall){
    const pitch=Math.atan2(fall,w/2);
    for(const side of [-1,1]){
      part(x+w*side*.25,peak-fall*.5-.092,z,Math.hypot(w*.5,fall)+.021,.094,d,'#92928e','metal',-side*pitch);
      for(const end of [-1,1]){
        const Z=z+end*(d*.5-.039);
        rod(x,peak-.083,Z,x+side*w*.5,peak-fall-.083,Z,.143,frame);
        for(let i=0;i<6;i++){
          const r=(i+.5)/6;
          part(x+side*w*r/4,peak-fall-.14,Z-end*.24,w/12+.017,.116+fall*(1-r),.105,grey);
        }
      }
    }
  }
  // North vent stack and the lower cross-braced wing behind it.
  part(125.51,-.96,137.22,3.54,5.85,5.6,white);
  part(125.51,4.89,137.22,4.17,.19,6.24,enamel);
  part(125.51,5.08,137.22,3.94,.073,6.02,grey);
  part(123.707,1.55,137.29,.085,3.2,2.18,shutter);
  for(let k=0;k<29;k++)part(123.648,1.57+.109*k,137.29,.108,.04,2.19,'#a19c92','metal',.45);
  part(123.614,1.55,137.29,.08,3.2,.066,frame);
  part(129.48,-.8,136.82,4.54,3.83,4.8,'#cdd0cb','metal');
  gable(129.5,136.73,5.19,5.66,3.58,.58);
  part(127.09,0,134.38,1.61,2.42,.23,dark);
  part(127.24,2.42,134.03,1.98,.146,1.12,skirt);
  part(129.35,1.17,134.36,1.48,1.17,.114,glass,'foyer');
  part(129.36,1.17,134.286,.04,1.17,.061,frame);
  for(const x of [128.34,130.51,131.59])part(x,0,134.394,.046,3.1,.066,frame);
  // The upper corrugated floor projects over the glass double door.
  part(128.9,-.85,146.51,8.92,6.84,14.7,'#d8d9d6','metal');
  part(124.09,3.05,146.51,.724,2.94,14.7,'#d5d8d5','metal');
  part(124.07,2.945,146.51,1.03,.112,14.9,iron,'metal');
  gable(128.54,146.51,10.48,15.71,6.73,.74);
  for(let i=0;i<=7;i++){
    const z=139.23+i*2.08;
    part(123.717,3.06,z,.059,2.94,.05,frame,'metal');
    part(124.418,0,z,.06,2.98,.05,frame,'metal');
    if(i%2===1)rod(123.6,2.93,z,124.45,2.53,z,.052);
    if(i===7)break;
    if([1,3,4,6].includes(i))window(123.67,4.14,z+1.04,1.72,.95);
    if([1,5].includes(i))part(123.696,5.58,z+1,.106,.191,.58,iron);
    for(const upper of [false,true]){
      if(upper?[1,3,4,6].includes(i):i>=4)continue;
      const x=upper?123.692:124.395,y=upper?3.1:.08;
      for(const dir of [-1,1])rod(x,y,z+1.04-dir,x,y+2.81,z+1.04+dir,.028,frame);
    }
  }
  window(124.38,.012,150.69,1.98,2.31);
  for(const side of [-1,1])part(124.268,1.03,150.69+.11*side,.104,.178,.047,white,'metal');
  // Both plaques are legible as blue rectangles only. Indicate the
  // light rows on the paint without inventing a tenant or street number.
  for(const [x,z] of [[124.315,149.01],[123.6,154.01]]){
    part(x,1.31,z,.077,.39,.535,'#234176');
    for(let i=0;i<3;i++)part(x-.042,1.39+i*.084,z,.01,.013,i===2?.211:.373,'#acc1d6');
  }
  part(124.31,.97,150.69,.048,.04,1.906,frame,'metal');
  part(123.85,.008,150.69,.79,.018,1.94,'#86392e');
  // The short white south bay and orange screen close the row.
  part(127.65,-.67,155.48,7.82,6.13,3.34,white);
  part(127.65,5.46,155.48,8.42,.19,3.91,'#ae7763');
  part(123.68,0,155.38,.18,2.65,2.43,dark);
  part(123.24,2.64,155.38,1.16,.19,3.18,grey);
  part(123.04,0,156.91,1.72,2.36,.111,'#b85a28');
  if(!compact)for(let i=0;i<14;i++)part(123.04,.08+i*.155,156.84,1.7,.032,.075,'#dd7636');
  solid(125.51,137.22,3.54,5.6);
  solid(129.48,136.82,4.54,4.8);
  solid(128.9,146.51,8.92,14.7);
  solid(127.65,155.48,7.82,3.34);
  // Slab, two flights and the bent return of the white handrail.
  part(127.27,-1.64,143.83,11.43,1.64,26.68,'#9e9d96');
  // The landing carries all 54 tiles. Only their top faces are visible.
  const tiles=W.buf('plain',124,132),stone=['#aba99f','#a3a194'].map(c=>W.lin(c));
  for(let i=0;i<9;i++){
    const z=130.57+i*.453;
    for(let j=0;j<6;j++){
      const x=121.96+j*.826;
      const tile=[[x-.4025,h+.016,z-.219],[x-.4025,h+.016,z+.219],
        [x+.4025,h+.016,z+.219],[x+.4025,h+.016,z-.219]];
      tiles.quad(...tile,[0,1,0],tile.map(([X,,Z])=>[X,Z]),stone[(i+j)%4?0:1]);
    }
  }
  part(127.16,-.02,132.47,1.06,.04,3.75,'#92938c');
  part(124.12,-.04,147.12,.42,.059,4.85,'#999892');
  for(let i=0;i<5;i++)part(124.394,.92,144.97+i*.82,.026,.064,.051,iron);
  for(const z of [144.74,148.86,152.99])part(124.34,.02,z,.065,2.86,.054,frame,'metal');
  solid(127.27,143.83,11.43,26.68);
  for(const [z,w,count] of [[132.48,1.69,5],[150.74,2.54,4]]){
    const drop=(h-W.ground(120.1,z)-.22)/count;
    for(let i=0;i<count;i++)part(121.56-.285*(i+.5),-1.96,z,.293,1.96-drop*(i+1),w,grey);
    solid(121.56-.285*count/2,z,.285*count,w);
    if(z<140)continue;
    for(const side of [-1,1]){
      const Z=z+side*(w/2-.046);
      // Four posts across the landing and one on each visible tread.
      // Seat every base plate inside the concrete, clear of the nosing.
      const bend=121.63,end=121.56-.285*(count-.5);
      for(let i=-3;i<=count;i++){
        const x=i<=0?bend-.38*i:121.56-.285*(i-.5);
        const foot=-Math.max(0,i)*drop;
        const top=.94-count*drop*Math.max(0,bend-x)/(bend-end);
        part(x,foot,Z,.091,.024,.087,enamel,'metal');
        part(x,foot+.024,Z,.038,top-foot-.024,.038,enamel,'metal');
      }
      rod(122.77,.94,Z,bend,.94,Z,.059,enamel);
      rod(bend,.94,Z,end,.94-drop*count,Z,.056,enamel);
    }
  }
  part(121.22,-1.33,139.34,.79,1.29,10.47,'#b3c0a2','hedge');
  part(122.66,-.13,139.34,2.12,.68,10.47,'#ffff9b','hedge');
  for(const z of [153.02,156.02]){
    part(122.96,0,z,.6,.54,.62,'#88614b');
    W.cyl('hedge',122.96,h+.41,z,.518,1.13,'#cedca3',8,.25);
  }
}

// A square booth stands on the west corner at 26th Street. Another
// opens towards the small yellow box at the far end of the road.
function booth(W,x,z,north){
  const {box,solid,ground,sign}=W,y=ground(x,z)+.26;
  box('plain',x,y-.35,z,1.81,.465,1.96,skirt);
  box('plain',x,y+.11,z,1.58,2.24,1.72,enamel);
  for(const side of [-1,1]){
    const X=x+side*.805,Z=z+side*.874;
    box('plain',X,y+.244,z,.058,.62,1.36,'#d3d0c4');
    box('plain',x,y+.244,Z,1.22,.62,.059,'#d3d0c4');
    box('plain',X,y+.944,z,.097,.065,1.78,white);
    box('plain',x,y+.944,Z,1.67,.065,.084,white);
    for(const dir of [-1,1]){
      box('foyer',X,y+1.031,z+.33*dir,.05,1.084,.602,glass);
      box('foyer',x+.312*dir,y+1.031,Z,.568,1.084,.05,glass);
      box('plain',X,y+.116,z+.786*dir,.097,2.2,.119,white);
    }
  }
  box('plain',x,y+2.284,z,1.97,.21,2.096,north?'#b8b19e':white);
  for(let i=0;i<6;i++)box('plain',x,y+2.49+i*.076,z,1.88-i*.145,.078,2-i*.145,north?'#635f58':'#c6c2b9');
  solid(x,z,1.81,1.96);
  if(!north)return;
  // A blue ahead-only disk over a 20 sign across the mouth of the lane.
  const X=110.22,Z=109.53,h=ground(X,Z)+.26;
  W.cyl('metal',X,h-.21,Z,.042,2.77,iron);
  for(const [dy,c,fg] of [[1.71,'#ac3428','#202328'],[2.31,'#1d5086','#f5f3ed']]){
    sign('',X+.053,h+dy,Z,Math.PI/2,.564,.564,{glow:.06,pixelsPerMetre:168,draw(g,w,h){
      g.fillStyle=c;g.beginPath();g.arc(w/2,h/2,w*.498,0,2*Math.PI);g.fill();
      if(dy<2){
        g.fillStyle='white';g.beginPath();g.arc(w/2,h/2,w*.395,0,2*Math.PI);g.fill();
        g.font='bold '+w*.468+'px sans-serif';g.fillStyle=fg;g.fillText('20',w*.5,h*.535);
      }else{
        g.strokeStyle=fg;g.lineWidth=w*.107;g.beginPath();g.moveTo(.5*w,.845*h);g.lineTo(.5*w,.246*h);
        g.moveTo(.265*w,.45*h);g.lineTo(.5*w,.193*h);g.lineTo(.735*w,.45*h);g.stroke();
      }
    }});
  }
  solid(X,Z,.114,.114);
}

// A low box hedge and two wider bands climb to the tan rail below the
// palms. The upper planting changes from green to wine-red in patches.
function bank({ground,box,solid,buf,lin,beam,V}){
  const slope=buf('hedge',125,217),up=[0,1,0];
  const high=z=>ground(122,z)+3.74+.174*Math.cos(z*.084);
  const at=(d,h,z)=>[121.96+d,ground(122,z)+h,z];
  const profile=[[0,.67],[.65,.67],[3.81,1.97],[7.42,3.74],[10.2,3.71]];
  for(let i=0;i<38;i++){
    const z=158.2+i*3.2,Z=z+3.2;
    const top=(z,i)=>i<2?at(...profile[i],z):i===2?at(3.81,1.97+.18*Math.sin(z*.127),z):
      [121.96+profile[i][0],high(z),z];
    for(let j=1;j<profile.length;j++){
      const red=j===3&&(i>=14&&i<=22||i>=28&&i<=31);
      const tint=red?[1.43,.256,.574]:j===2?[1.21,1.12,.74]:[.624,.768,.665];
      const normal=j===2||j===3?[-.43,.9,0]:up;
      slope.quad(top(z,j-1),top(Z,j-1),top(Z,j),top(z,j),normal,
        [[j,0],[j,.958],[j+1,.958],[j+1,0]],tint);
    }
    box('hedge',122.28,ground(122,z+1.6)-.18,z+1.6,.755,.833,3.22,'#cddbb9');
    const h=high(z),H=high(Z);
    box('metal',129.45,h-.18,z,.089,1.19,.092,'#c39861');
    for(const k of [.3,.96])
      beam('metal',V(129.45,h+k,z),V(129.45,H+k,Z),.084,.086,'#bd935e');
    const a=top(z,4),b=top(Z,4),toe=([x,,z])=>[x,ground(x,z)-.27,z];
    buf('plain',132,z).quad(toe(b),toe(a),a,b,[1,0,0],
      [[0,0],[1,0],[1,1],[0,1]],lin('#8e877c'));
    // Close both ends, including the exposed edge beside the steps.
    if(i===0||i===37){
      const s=i?Z:z;
      for(let j=1;j<profile.length;j++){
        let a=top(s,j-1),b=top(s,j);
        if(!i)[a,b]=[b,a];
        buf('plain',122,s).quad(toe(a),toe(b),b,a,[0,0,i?1:-1],
          [[0,0],[1,0],[1,1],[0,1]],lin('#918879'));
      }
    }
  }
  solid(127.06,219,10.2,121.6);
}

// Most of the wall behind the scooters is hidden by the tree row.
// The short return points back towards the 26th Street booth.
function scooterWall({ground,box,solid}){
  for(let i=0;i<8;i++){
    const z=120.87+2.86*i,y=ground(107.59,z);
    box('plain',107.59,y-.18,z,.194,2.56,2.861,'#dcd9cc');
    box('plain',107.59,y+2.38,z,.291,.077,2.87,'#a9a597');
    box('plain',107.59,y-.09,z-1.4,.31,2.64,.27,'#e4dfcf');
    box('hedge',107.91,y-.06,z,.46,.39,2.866,'#9dbe87');
  }
  solid(107.71,130.88,.7,22.88);
}

// The planting at the bottom is clipped. Shorter hanging shoots allow
// the pale coping and patches of iron fence to show through.
function eastVerge({ground,box,solid,cyl},compact){
  for(const [a,b] of [[373,431],[452,474],[542,689],[706,840.5]]){
    const n=Math.ceil((b-a)/3.2),d=(b-a)/n;
    for(let i=0;i<n;i++){
      const z=a+(i+.5)*d,x=123.88+.0028*(z-344),y=ground(x,z);
      const top=2.41+.13*Math.sin(.18*z),tall=z>763;
      box('plain',x,y-.47,z,.49,top+.47,d+.02,'#dbd7ca');
      box('plain',x,y+top,z,.63,.108,d+.023,'#e0ddcf');
      box('plain',x,y-.28,z-d/2,.65,top+1.62,.51,'#d6d3c4');
      box('plain',x,y+top+1.34,z-d/2,.69,.116,.582,white);
      const count=compact?8:16;
      for(let k=1;k<count;k++){
        box('metal',x,y+top+.08,z+d*(k/count-.5),.054,1.13,compact?.052:.031,'#30483e');
      }
      for(const h of [.21,1.11])box('metal',x,y+top+h,z,.073,.052,d,iron);
      box('hedge',x-1.01,y-.18,z,1.32,1.39+.059*Math.sin(z),d+.019,'#a1b281');
      const m=compact?4:7;
      for(let j=0;j<m;j++){
        const Z=z+d*((j+.5)/m-.5),h=2.46+.8*Math.sin(Z*.31)+.32*Math.sin(Z*2.7)+(tall?.49:0);
        cyl('hedge',x-.39,y+.7,Z,.28+d/(m*3),h-.55,
          ['#81995f','#768858','#91a56d'][(j+i)%3],6,.32+d/(m*5));
      }
    }
    solid(123.12+.0028*((a+b)/2-344),(a+b)/2,1.92,b-a);
  }
}

// The little yellow hatched corner is clear of the crossing on First
// Street. Keep the cord on its short side to leave room to turn.
function firstStreet({ground,box,cyl,solid,beam,V,buf,lin}){
  const x=110.37,z=845.25,w=3.09,d=2.07,yellow=lin('#daa840');
  const pt=(u,v)=>[x+u,ground(x+u,z+v)+.164,z+v];
  const stroke=(a,b,c,e)=>{
    const L=Math.hypot(a-c,b-e),u=(b-e)*.046/L,v=(c-a)*.046/L;
    const p=[pt(a+u,b+v),pt(c+u,e+v),pt(c-u,e-v),pt(a-u,b-v)];
    buf('plain',x,z).quad(...p,[0,1,0],p.map(([X,,Z])=>[X,Z]),yellow);
  };
  for(const t of [0,1]){
    stroke(0,t*d,w,t*d);
    stroke(t*w,0,t*w,d);
    for(let j=1;j<10;j++){
      const p=(w+d)*j/10,a=Math.max(0,p-d),b=Math.min(w,p);
      stroke(a,t?d-p+a:p-a,b,t?d-p+b:p-b);
    }
  }
  const cone=(X,Z,col)=>{
    const h=ground(X,Z)+.155;
    box('plain',X,h,Z,.396,.057,.394,dark);
    for(let i=0;i<5;i++)cyl('plain',X,h+.057+.118*i,Z,.161-.024*i,.118,i%2?white:col,10,.137-.024*i);
    solid(X,Z,.365,.365);
    return V(X,h+.58,Z);
  };
  const a=cone(110.52,845.53,'#273955'),b=cone(110.52,847.08,'#273955');
  const mid=V(a.x,(a.y+b.y)*.5-.166,(a.z+b.z)*.5);
  for(const p of [a,b])beam('plain',p,mid,.021,.021,white);
  cone(113.12,845.49,'#9a332b');
  for(const [X,Z,c] of [[111.14,844.56,'#284c82'],[110.85,109.58,'#35403e']]){
    const y=ground(X,Z)+.22;
    box('plain',X,y,Z,.528,.85,.564,c);
    box('metal',X,y+.85,Z,.561,.074,.6,iron);
    solid(X,Z,.528,.564);
  }
}

export function lakeviewEast(W,compact){
  const [first,second]=eastRoofs(W.ground);
  W.tops.push(first,second);
  north(W,first);
  works(W,compact);
  booth(W,109.23,119.28,true);
  booth(W,123.44,850.36,false);
  scooterWall(W);
  bank(W);
  eastVerge(W,compact);
  lakeviewCrosswalks(W);
  firstStreet(W);
  fifteenCorner(W,compact);
  // The rubber strip is just beyond the bins, across 十二街 only.
  const lane=W.roads[667];
  if(lane?.n==='湖景十二街'&&lane.p.at(-1)?.join()==='116.5,512.3')
    hujingStrip(W,lane,106.92);
}
