// Looking south from 鸿福路. Fit the four wrapped panels between the
// two existing trees. A single transparent sign carries all the lettering.
const labels=['人民有信仰','国家有力量','民族有希望','不忘初心 牢记使命'];
export function hongfuColumns({ground,box,solid,sign}){
  const x=-184.72,z=-585.02,a=Math.atan(1.4/8.8),c=Math.cos(a),s=Math.sin(a);
  const heights=labels.map((t,i)=>{
    const d=1.22*(1.5-i),X=x+c*d,Z=z-s*d,y=ground(X,Z);
    box('plain',X,y-.35,Z,.435,4.02,.32,'#d27954',a);
    solid(X,Z,.435,.32,a);
    return y;
  });
  const base=Math.min(...heights),height=3+Math.max(...heights)-base;
  sign('',x-.17*s,base+.47+height/2,z-.17*c,Math.PI+a,4.88,height,{
    glow:0,pixelsPerMetre:72,draw(g,w,h){
      g.fillStyle='#fff6dc';
      g.font='600 '+w*.063+'px sans-serif';
      labels.forEach((text,i)=>{
        const top=(base+height-heights[i]-(i===3?2.76:2.25))*h/height;
        [...text].forEach((ch,j)=>g.fillText(ch,w*(i+.5)/4,top+j*.335*h/height));
      });
    }
  });
}
