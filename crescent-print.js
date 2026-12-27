// A small sheet for all the food posters and lit shop panes. Shapes and
// colours suggest the photographs, with no invented offers or fine print.
import {MeshStandardMaterial} from './lib/three.module.min.js';
const posters=['#842928','#296343','#a55026','#52352d','#997542','#541815'];
const cols=4,rows=2,dx=192,dy=256;
export function shopPrint({mats,cv,tx,night}){
  if(!mats||mats.clubPosters||!cv)return;
  const [c,g]=cv(cols*dx,rows*dy);
  let seed=347;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function dot(x,y,w,h,color){
    g.fillStyle=color;
    g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI);g.fill();
  }
  for(let i=0;i<cols*rows;i++){
    g.save();
    g.translate((i%cols)*dx,Math.floor(i/cols)*dy);
    g.beginPath();g.rect(0,0,dx,dy);g.clip();
    g.fillStyle=posters[i]||'#33332e';g.fillRect(0,0,dx,dy);
    if(i<6){
      for(let j=0;j<160;j++)dot(r()*dx,r()*dy,3+r()*22,3+r()*15,'rgba(12,10,8,.036)');
      const X=dx*.5,Y=dy*(i%2?.53:.49);
      dot(X,Y+8,83,61,'rgba(0,0,0,.29)');
      dot(X,Y,83,62,i%3?'#e8dfcd':'#27201d');
      dot(X,Y,69,51,i%3?'#cda481':'#7c3820');
      for(let j=0;j<125;j++){
        const a=r()*Math.PI*2,R=Math.sqrt(r());
        dot(X+R*60*Math.cos(a),Y+45*R*Math.sin(a),r()*10+3,r()*6+3,
          ['#954222','#713023','#44572e','#b26834','#dca365','#c34a2e'][r()*6|0]);
      }
      for(let j=0;j<42;j++)dot(X+(r()-.5)*85,Y+(r()-.5)*58,1.54,.82,'#f6dfbc');
      g.fillStyle='#f2dea8';
      for(let j=0;j<25;j++)g.fillRect(24+j*6,22+r()*6,2+r()*4,6+r()*25);
      for(let j=0;j<5;j++)g.fillRect(25,197+j*8,58+86*r(),2.4);
      g.strokeStyle='#e5c798';g.lineWidth=1.45;g.strokeRect(8,8,dx-16,dy-16);
    }else{
      // Aisles, ceiling reflections and shelves behind the thin aluminium.
      for(let j=0;j<4;j++){
        g.fillStyle=i===6?'#ddd9bb':'#b58851';
        g.fillRect(60-j*29,63-j*19,72+j*52,3.18+j*.9);
      }
      for(let j=0;j<4;j++){
        for(let k=0;k<20;k++){
          const h=7+r()*11;
          g.fillStyle=['#987351','#9a4d37','#51574b','#d7bd8f','#222f2d'][Math.floor(r()*5)];
          g.fillRect(6+k*9,140+j*24-h,7.5,h);
        }
        g.fillStyle='#756455';g.fillRect(1,140+j*24,191,3);
      }
      g.fillStyle=i===6?'rgba(25,42,48,.34)':'rgba(25,35,37,.62)';g.fillRect(0,0,dx,dy);
      g.fillStyle='rgba(112,142,151,.19)';g.fillRect(14,0,31,dy);
    }
    g.restore();
  }
  const map=tx(c);
  mats.clubPosters=new MeshStandardMaterial({map,vertexColors:true,roughness:.46,
    emissiveMap:map,emissive:0xffeedc,emissiveIntensity:0});
  night.push([mats.clubPosters,.58]);
}
export function printPane(W,p,u,y,d,w,h,i){
  const U=(i%cols+.02)/cols,V=1-(Math.floor(i/cols)+.98)/rows,A=U+.96/cols,B=V+.96/rows;
  const a=p(u+w/2,y,d),b=p(u-w/2,y,d);
  W.buf('clubPosters',a[0],a[2]).quad(a,b,p(u-w/2,y+h,d),p(u+w/2,y+h,d),
    [(a[2]-b[2])/w,0,(b[0]-a[0])/w],[[U,V],[A,V],[A,B],[U,B]],W.lin('#ffffff'));
}
