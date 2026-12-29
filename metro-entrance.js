// Shiguanglu street portals. Local +v points out of the entrance. See
// docs/shiguanglu.md for the three façades and the night lighting study.
import {metroBFinish} from './metro-finishes.js';
import {bMarker,bHeader} from './metro-b-display.js';
const plum='#943651',steel='#c5cdd0',blue='#235d9b',red='#ad2130',dark='#202932';
const granite='#d0cbc1',gold='#f9bc17',white='#fff';

function lettering(g,font){
  return (word,x,y,size,color,limit)=>{
    g.fillStyle=color;
    g.font='700 '+size+'px '+font;
    g.fillText(word,x,y,limit);
  };
}

function header(ref,font){
  return {bg:red,glow:1.08,day:.32,draw(g,w,h){
    const label=lettering(g,font);
    label('市广路站',w*.16,h*.32,h*.47,white,.27*w);
    label('Shiguanglu',w*.16,h*.76,h*.28,white,.27*w);
    // Static safety message in the central dot-matrix window.
    g.fillStyle='#18221f';g.fillRect(w*.315,0,w*.35,h);
    label('乘坐扶梯请握紧扶手',w*.49,h*.33,h*.245,'#adff8f',w*.33);
    label('Hold the handrail',w*.49,h*.7,h*.213,'#adff8f',w*.33);
    g.fillStyle='#ce5822';g.fillRect(.67*w,.07*h,.115*w,.86*h);
    label('22',.727*w,.38*h,h*.57,white,.11*w);
    label('号线',.727*w,.79*h,h*.24,white,.11*w);
    g.fillStyle='#05824a';g.fillRect(.795*w,.18*h,h*.64,h*.64);
    label('←',.795*w+.32*h,.47*h,.56*h,white,.57*h);
    label(ref,w*.899,h*.51,h*.74,white,.076*w);
    label('入口',w*.963,h*.39,h*.33,white,.069*w);
    label('Entrance',w*.963,h*.72,h*.17,white,.067*w);
  }};
}

// The projecting yellow blade points towards the aperture on both faces.
// Draw it on the same sheet as the pole so it shares the night response.
function marker(ref,direction,font){
  return {glow:1.17,day:.28,draw(g,w,h){
    const label=lettering(g,font),x=direction>0?w*.25:w*.75;
    g.fillStyle=red;g.fillRect(x-w*.25,0,w*.5,h);
    [...'市广路站'].forEach((ch,i)=>label(ch,x,(.045+i*.057)*h,w*.3,white,w*.44));
    g.fillStyle=gold;g.beginPath();
    g.moveTo(x-direction*w*.25,h*.242);
    g.lineTo(x+direction*w*.75,h*.343);
    g.lineTo(x-direction*w*.25,h*.444);
    g.closePath();g.fill();
    label('地铁',x,h*.344,w*.23,dark,w*.4);
    label(ref,x,h*.51,w*.394,white,w*.45);
    label('入口',x,h*.568,w*.19,white,w*.41);
    g.fillStyle='#04618f';g.fillRect(x-w*.195,.636*h,w*.39,w*.39);
    label('22',x,h*.675,w*.275,white,w*.37);
    label('22 | 02',x,h*.771,w*.14,white,w*.45);
  }};
}

function landing(B,rail){
  // A broad granite landing, three exposed risers and a narrow tactile lead.
  B('pave',0,-.64,.55,7.22,1.1,2.28,granite);
  for(let i=0;i<3;i++)
    B('pave',0,-.64,1.875+i*.37,7.22,.995-i*.105,.37,granite);
  for(const u of [-.12,-.04,.04,.12])B('metal',u,.462,.6,.037,.018,2.12,steel);
  B('plain',0,.462,1.45,1.25,.02,.3,'#e0af44');
  // Above-ground portion only. Two swept handrails flank each comb plate.
  for(const side of [-1,1]){
    const x=side*2.17;
    B('metal',x,.441,-.96,1.51,.025,1.22,steel);
    B('metal',x,.449,-1.88,1.22,.016,.615,dark);
    for(let i=0;i<3;i++)B('plain',x,.465,-1.63-i*.219,1.22,.013,.03,gold);
    for(const u of [x-.716,x+.716]){
      B('metal',u,.465,-1.495,.164,.831,1.34,steel);
      B('metal',u,.485,-.803,.175,.717,.095,dark);
      const line=[[-.865,.503],[-.699,.647],[-.699,1.128],[-.852,1.316],
        [-2.16,1.316],[-3.92,.438]];
      for(let j=1;j<line.length;j++){
        const [v,h]=line[j-1],[V,H]=line[j];
        rail([u,h,v],[u,H,V],.174,.083,dark);
      }
      rail([u,.874,-2.12],[u,.42,-3.038],.132,.72,steel);
    }
    B('metal',side*1.216,.47,-1.38,.06,.82,.06,steel);
    rail([side*1.216,1.29,-1.34],[side*1.216,.43,-3.99],.066,.07,steel);
  }
  for(let i=0;i<3;i++)
    B('pave',0,.19,-1.42-i*.33,2.68,.258-i*.112,.33,'#b3aea6');
}

export function metroEntrance({box,beam,V,cyl,solid,sign,font,ground,mats,glassBands,night,compact=false},portal){
  const {ref,side,point:P,angle:ry,length:L}=portal;
  const y=ground(...P(0,0)),rear=Math.max(0,ground(...P(0,-L))-y);
  const exitB=ref==='B',updated=exitB||ref==='C';
  if(updated)metroBFinish(mats,night);
  const trim=updated&&mats.metroSteel?'metroSteel':'metal';
  const B=(mat,u,h,v,w,t,d,col)=>{
    const [x,z]=P(u,v);
    box(updated&&mat==='pave'?'metroGranite':mat==='metal'?trim:mat,x,y+h,z,w,t,d,col,ry);
  };
  const p=(u,h,v)=>{const [x,z]=P(u,v);return V(x,y+h,z)};
  const rail=(a,b,w,t,col,m=trim)=>beam(m,p(...a),p(...b),w,t,col);
  const text=(u,h,v,angle,w,t,style)=>{
    const [x,z]=P(u,v);
    sign('',x,y+h,z,ry+angle,w,t,compact?{...style,pixelsPerMetre:64}:style);
  };
  B('pave',0,-1.1,-L/2,7.9,1.27,L,granite);
  B('metal',0,.17,-L/2,6.75,.046,L,'#273544');
  landing(B,rail);

  // The C rail continues down to the street in metro-c-approach.js.
  if(exitB){
    const x=side*3.396;
    for(let i=0;i<10;i++)B('metal',x,.46,.21+i*.16,.033,.98,.033,steel);
    for(const h of [.56,1.42])B('metal',x,h,.928,.062,.062,1.59,steel);
    rail([x,1.453,1.69],[x,1.145,2.711],.071,.068,steel);
    B('metal',x,.146,2.69,.062,1,.062,steel);
  }

  // Sweep up over the apron. The underlights sit between adjacent ribs.
  const span=L+3.1,H=t=>4.15+rear*.55*(1-t)+(exitB?1.92:1.39)*t*t*t;
  const shell=updated&&mats.metroBlue?'metroBlue':'metal';
  const D=t=>-L-.6+span*t;
  for(let i=0;i<12;i++){
    const a=i/12,b=(i+1)/12,h=H(a),k=H(b),v=D(a),w=D(b);
    rail([0,h,v],[0,k,w+.018],7.68,.18,blue,shell);
    rail([0,h-.123,v],[0,h-.123,v+.051],7.55,.073,'#193f66',shell);
    if(exitB){
      // Flush seams between blue soffit panels. The front return rises
      // above the last sheet, with a narrow lip and exposed supports.
      for(const u of [-2.03,2.03])
        rail([u,h-.094,v],[u,k-.094,w],.014,.016,'#193c61',shell);
      if(i===11){
        B(shell,0,k+.06,w-.03,7.68,.131,.058,'#183b63');
        B(shell,0,k+.19,w-.043,7.68,.043,.122,blue);
        for(const u of [-3.61,-3.13,3.13,3.61])
          B(shell,u,k+.051,w-.004,.031,.145,.056,blue);
      }
    }
    for(const u of [-3.82,3.82])rail([u,h+.03,v],[u,k+.03,w+.018],.084,.247,blue);
    if(i%2===0&&i<10)
      B(mats.yardLamp?'yardLamp':'white',0,(h+k)/2-.155,(v+w)/2,4.32,.064,.092,white);
  }
  for(const side of [-1,1]){
    const u=side*3.58;
    B('pave',u,-.66,-L/2,.55,1.95,L,granite);
    B(mats.clubGlass?'clubGlass':'glass',u,1.29,-L/2,.09,2.75,L,[.64,.83,.94]);
    for(let i=1;i<10;i+=2)B('metal',u,1.29,-L*i/10,.088,2.74,.034,steel);
    B('metal',u,1.255,-L/2,.59,.062,L,steel);
    B('metal',u,3.98,-L/2,.14,.12,L,plum);
    for(let i=0;i<=5;i++){
      const v=-L*i/5,h=H(1-(2.5-v)/span);
      // Repeated triangular knee braces on the tall external frames.
      B('metal',side*4.096,1.19,v,.178,h-.75,.205,plum);
      B('metal',side*3.925,h+.32,v,.517,.134,.205,plum);
      B('metal',u,1.29,v,.124,h-1.3,.122,plum);
      for(const dh of [-.38,.38])
        rail([side*4.04,h-.19+dh,v],[side*3.62,h-.19,v],.164,.112,plum);
      B('metal',side*3.921,1.175,v,.54,.134,.25,plum);
    }
    glassBands(portal,side);
  }
  // Trees are visible through the far end of the stair enclosure at B.
  if(exitB){
    B('pave',0,-.32,-L,7.1,1.61,.21,granite);
    B('metal',0,1.24,-L,7.22,.068,.27,steel);
    B('metal',0,4.014,-L,7.22,.115,.18,plum);
    for(const x of [-1.79,0,1.79])B('metal',x,1.27,-L,.051,2.75,.084,steel);
    B(mats.clubGlass?'clubGlass':'glass',0,1.269,-L,7.11,2.76,.09,[.68,.83,.93]);
  }else B('plain',0,.18,-L,7.1,4.05+rear*.55,.21,'#b2b4af');
  // Original illustration in place of the yellow and blue advert at C.
  if(ref==='C'){
    text(0,2.84,-L+.123,0,6.5,2.16,{bg:'#f5c32e',glow:.48,day:.2,draw(g,w,h){
      const label=lettering(g,font),ink='#0f4a78';
      g.fillStyle=ink;
      g.fillRect(0,h*.81,w,h*.19);
      for(let i=0;i<10;i++){
        const t=.15+.32*Math.sin(i*.78)**2;
        g.fillRect(w*(.68+i*.032),h*(.82-t),.03*w,h*t);
      }
      label('漫步祈福',w*.35,h*.346,h*.372,ink,w*.61);
      label('QIFU ON FOOT',w*.35,h*.651,h*.152,ink,w*.6);
    }});
  }
  // Recessed shutter, front trim and display under the leading edge.
  for(const u of [-3.24,3.24])B('metal',u,.42,.076,.167,4.31,.211,plum);
  B('metal',0,3.573,.042,6.52,1.186,.26,plum);
  for(let i=0;i<3;i++)B('metal',0,3.61+i*.072,.18,6.31,.053,.05,steel);
  text(0,4.28,.19,0,6.28,.744,updated?bHeader(font,ref):header(ref,font));

  const u=side*3.953;
  // The dome hangs under the canopy on the marker side.
  const [x,z]=P(side*2.61,1.96);
  cyl(trim,x,y+4.575,z,.035,exitB?1.34:ref==='C'?H((L+2.56)/span)-4.6:.78,steel,8);
  cyl(exitB?trim:'white',x,y+4.38,z,.189,.223,granite,10,.109);
  cyl('metal',x,y+4.2,z,.076,.196,dark,10,.173);
  const shaft=updated?.382:.558,height=updated?5.02:5.93;
  B('metal',u,-.26,2.68,shaft,height+.26,.218,red);
  for(const face of [-1,1])
    text(u-side*.28,(height+.26)/2,2.68+face*.121,face>0?0:Math.PI,
      1.12,height-.26,updated?bMarker(font,-side*face,ref):marker(ref,-side*face,font));
  solid(...P(u,2.68),shaft,.218,ry);
  solid(...P(0,-L/2),7.8,L,ry);
}
