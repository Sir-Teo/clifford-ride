// Exits A, B and C have matching sign layouts. All graphics are drawn in the two existing
// sign sheets, including the small train pictogram and split code capsule.
const ivory='#fff5e8',red='#a02c30',black='#1d2121';
function symbols(g,w,h,font){
  const rect=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x*w,y*h,W*w,H*h)};
  const text=(t,x,y,H,W,c=ivory)=>{
    g.font='700 '+(h*H)+'px '+font;
    g.fillStyle=c;g.fillText(t,x*w,y*h,W*w);
  };
  const shape=(points,c)=>{
    g.fillStyle=c;g.beginPath();
    for(const [x,y] of points)g.lineTo(x*w,y*h);
    g.closePath();g.fill();
  };
  function fork(x,y,W,H,c){
    for(const s of [-1,1])
      shape([[.03,1],[.03,.46],[.12,.22],[.4,0],[.57,0],[.31,.25],[.21,.5],[.21,1]]
        .map(([a,b])=>[x+s*a*W,y+b*H]),c);
    text('广州地铁',x,y+1.23*H,.24*H,W*1.4,c);
  }
  const code=(x,y,W,H)=>{
    shape([[0,.23],[.1,0],[.9,0],[1,.23],[1,.77],[.9,1],[.1,1],[0,.77]].map(
      ([a,b])=>[x+W*a,y+H*b]),ivory);
    rect(x+W*.486,y,.028*W,H,black);
    text('22',x+W*.25,y+H*.51,H*.61,W*.43,black);
    text('02',x+W*.75,y+H*.51,H*.61,W*.43,black);
  };
  return {rect,text,shape,fork,code};
}

export function bHeader(font,ref='B'){
  return {bg:'#28262c',glow:1.03,day:.23,draw(g,w,h){
    const {rect,text,fork,code,shape}=symbols(g,w,h,font);
    rect(.009,.054,.982,.89,red);
    fork(.058,.16,.044,.51,ivory);
    text('市广路站',.186,.345,.407,.179);
    text('Shiguanglu',.186,.727,.228,.172);
    code(.28,.382,.051,.227);
    // The position and colours of the message panel follow the photo.
    // This safety reminder is an illustration, independent of live service.
    rect(.343,.054,.362,.89,'#333632');
    for(let j=0;j<36;j++)rect(.343+j*.01,.054,.002,.89,'#2a2e2a');
    text('乘坐扶梯请握紧扶手',.524,.36,.194,.335,'#bbf881');
    text('Hold the handrail',.524,.652,.154,.327,'#bbf881');
    rect(.719,.212,.095,.57,'#c06627');
    text('22',.747,.49,.431,.05);
    text('号线',.791,.406,.146,.037);
    text('Line 22',.791,.617,.103,.04);
    rect(.827,.264,.04,.507,'#086340');
    rect(.831,.302,.023,.425,ivory);rect(.833,.344,.021,.342,'#086340');
    shape([[.835,.51],[.847,.41],[.847,.48],[.861,.48],[.861,.54],[.847,.54],[.847,.61]],ivory);
    text(ref,.895,.53,.608,.048);
    text('入口',.955,.386,.254,.061);
    text('Entrance',.955,.702,.148,.063);
  }};
}

export function bMarker(font,direction,ref='B'){
  return {glow:.94,day:.26,draw(g,w,h){
    const {rect,text,shape,fork,code}=symbols(g,w,h,font),x=direction>0?.25:.75;
    rect(x-.171,0,.342,1,red);
    [...'市广路站'].forEach((t,i)=>text(t,x,.045+.048*i,.044,.245));
    const edge=x-direction*.171;
    shape([[edge,.211],[x+direction*.515,.284],[edge,.353]],'#733a17');
    shape([[edge,.205],[x+direction*.515,.278],[edge,.345]],'#f4b204');
    fork(x,.242,.124,.046,black);
    text(ref,x,.41,.059,.235);
    text('入口',x,.452,.024,.234);
    // White rail pictogram on a blue tile, above the station code.
    rect(x-.116,.512,.232,.052,ivory);
    rect(x-.105,.514,.21,.048,'#0a5177');
    rect(x-.064,.52,.128,.026,ivory);
    rect(x-.048,.523,.096,.014,'#0a5177');
    for(const s of [-1,1]){
      rect(x+s*.039-.01,.54,.02,.004,'#0a5177');
      shape([[x+s*.051,.545],[x+s*.081,.556],[x+s*.059,.556],[x+s*.033,.545]],ivory);
    }
    code(x-.13,.59,.26,.031);
  }};
}
