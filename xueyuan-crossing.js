// East is positive in the northbound rider's view. All longitudinal
// distances here run south from 鸿福路, as in school-approach.js.
import {approachSurface} from './school-approach.js';

function approachPaint(batch,road){
  const uv=[[0,0],[0,1],[1,1],[1,0]],up=[0,1,0],white=[1,1,1];
  const point=(d,e)=>road(d,-e,.012);
  // Small patches follow both the ramp and the crossfall at the junction.
  function strip(d,D,l,r,L=l,R=r){
    const rows=Math.ceil((D-d)/.38),cols=Math.ceil(Math.max(r-l,R-L)/.48);
    const p=(i,j)=>{
      const u=i/rows,v=j/cols;
      return point(d+(D-d)*u,(l+(r-l)*v)*(1-u)+(L+(R-L)*v)*u);
    };
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)
      batch.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),up,uv,white);
  }
  // Stop bar behind the yellow table, broken outside lane and the combined
  // straight / left arrow between the first pair of cones.
  strip(17.58,17.82,.33,5.23);
  for(let i=0;i<7;i++)strip(17.9+4*i,20.05+4*i,3.24,3.355);
  strip(18.28,19.68,1.795,1.825,1.475,2.145);
  strip(19.68,21.96,1.7,1.92);
  // The turn arrow shares the shaft. Its short bevel terminates
  // flush against the shaft edge without painting over it.
  strip(19.67,19.99,.872,.9,.94,1.56);
  strip(19.99,20.32,.94,1.56,1.01,1.22);
  strip(20.32,20.92,1.01,1.22,1.49,1.7);
  strip(20.92,21.16,1.49,1.7,1.68,1.7);
  // A separate straight arrow points into the southbound channel in
  // the gap after the last divider cone and just before the island.
  strip(58.36,60.93,-2.52,-2.26);
  strip(60.93,62.36,-2.853,-1.927,-2.403,-2.377);
}

// The original advertisement changes over time. Paint a new treetop
// skyline and keep only the development and estate names on the panel.
function skyline(g,w,h){
  g.save();g.scale(w/512,h/256);
  const sky=g.createLinearGradient(0,0,0,106);
  sky.addColorStop(0,'#0d547d');sky.addColorStop(1,'#c3d9d5');
  g.fillStyle=sky;g.fillRect(0,0,512,106);
  for(let i=0;i<46;i++){
    const x=i*11.8,y=88+9*Math.cos(i*1.73)-7*Math.sin(i*.4);
    g.fillStyle=i%3?'#9baeb4':'#78949b';g.fillRect(x,y,12,126-y);
  }
  for(const [x,y] of [[132,77],[301,61],[329,43],[357,52],[431,74]]){
    g.fillStyle='#d4c7ac';g.fillRect(x,y,22,137-y);
    g.fillStyle='#5e757c';g.fillRect(x+15,y,7,137-y);
    for(let v=y+5;v<137;v+=5)g.fillRect(x+2,v,12,2);
  }
  for(let j=0;j<5;j++)for(let i=0;i<43;i++){
    g.fillStyle=['#688957','#426f4f','#346245','#20553a','#0b402d'][j];
    const y=108+9*j+9*Math.sin(i*.41+j)+4*Math.cos(i*2.7);
    g.beginPath();g.arc(i*12.6,y,12,0,2*Math.PI);g.fill();g.fillRect(i*12.6-12,y,24,256-y);
  }
  g.fillStyle='#ffedbb';g.font='bold 34px serif';g.fillText('祈福半山臻品',256,175);
  g.fillRect(84,203,121,1);g.fillRect(307,203,121,1);
  g.font='17px sans-serif';g.fillText('祈福新邨',256,204);
  g.strokeStyle='#d1bf85';g.strokeRect(9,9,494,238);g.restore();
}

export function xueyuanCrossing(env,r,y,compact){
  const {ground,buf,box,walls,sign}=env,road=approachSurface(env,r,y,compact);
  approachPaint(buf('paint',...r.p[0]),road);

  // The portable frame straddles the yellow lines immediately in front
  // of the first cone. Its blank back faces approaching riders.
  const [x,base,z]=road(16.19,0,0),ivory='#e4e0d3';
  for(const side of [-1,1]){
    const a=x+.256*side;
    box('metal',a,base-.008,z,.046,.063,.48,ivory);
    box('metal',a,base+.05,z,.036,1.001,.038,ivory);
  }
  box('metal',x,base+.565,z,.513,.48,.034,ivory);
  box('white',x,base+.61,z-.019,.447,.39,.011,'#963c33');
  box('white',x,base+.774,z-.027,.219,.052,.009,ivory);
  walls.push([x-.256,z,x+.256,z]);

  // Between the last tree and the west end of the zebra. Leave the
  // pavement on the road side open and keep the frame off the gate.
  const a=232.59,b=-578.12,Y=ground(a,b),frame='#393639';
  for(const Z of [b-2.21,b+2.21])
    box('metal',a,Y-.2,Z,.16,3.02,.125,frame);
  box('metal',a,Y+.42,b,.153,2.38,4.42,frame);
  sign('',a+.08,Y+1.61,b,Math.PI/2,4.26,2.19,
    {bg:'#0b402d',draw:skyline,glow:0,pixelsPerMetre:compact?76:132});
  walls.push([a,b-2.25,a,b+2.25]);
}
