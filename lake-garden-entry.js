// 环湖北路 at the east end of the bridge. See docs/lake-garden-entry.md.
// The dark English panel reads down, with upright characters beside it.
function lettering(g,w,h){
  g.fillStyle='#14849a';
  g.fillRect(w*.635,0,w*.365,h);
  g.fillStyle='#fffcf2';
  g.font='bold '+Math.round(w*.223)+'px sans-serif';
  [...'烧烤园'].forEach((c,i)=>g.fillText(c,w*.815,h*(.255+.236*i)));
  g.translate(w*.31,h*.537);
  g.rotate(Math.PI/2);
  g.font='bold '+Math.round(w*.272)+'px sans-serif';
  g.fillText('BBQ Garden',0,0,h*.834);
}

export function gardenEntry({ground,box,cyl,sign,solid}){
  const x=549.92,z=593.41,y=ground(x,z)+.142,a=.315,C=Math.cos(a),S=Math.sin(a);
  const wall='#e6dfca',trim='#fff8e2',glass='#344957';
  const at=(u,v)=>[x+C*u+S*v,z-S*u+C*v];
  function part(u,v,b,w,h,d,color,m='plain'){
    const [X,Z]=at(u,v);
    box(m,X,y+b,Z,w,h,d,color,a);
  }
  // Moulded guard cabin, glazed door towards the bridge, side window
  // facing the avenue. The beacon and notices remain unlit.
  part(0,0,-.56,1.66,.61,1.77,'#aaa394');
  part(0,0,.04,1.43,2.32,1.55,wall);
  solid(x,z,1.66,1.77,a);
  part(0,0,2.32,1.64,.105,1.73,'#968c78');
  part(0,0,2.425,1.56,.136,1.68,'#cdc5ad');
  cyl('metal',x,y+2.561,z,.088,.122,'#a92627',8);
  part(-.08,.79,.109,.93,2.07,.053,'#a8977a');
  part(-.08,.82,.14,.868,2.01,.031,trim);
  part(-.08,.842,.98,.667,1.01,.024,glass,'metal');
  part(-.08,.862,1.652,.39,.225,.024,'#953337');
  part(.269,.871,.894,.122,.042,.045,'#574e41','metal');
  part(.736,0,.869,.059,1.21,1.06,trim);
  part(.772,0,.952,.025,1.051,.938,glass,'metal');
  part(.788,0,.942,.026,1.09,.049,trim);
  for(const b of [.213,.737,.828])part(.742,0,b,.078,.062,1.12,'#cabea0');
  const [u,v]=at(.537,.79);
  sign?.('55',u,y+2.131,v,a,.253,.162,{fg:'#97322c',fill:.94,glow:0});

  const X=546.88,Z=595.18,h=ground(X,Z),angle=.917;
  box('metal',X,h-.19,Z,.094,2.128,.083,'#324353',angle);
  box('plain',X,h+.419,Z,.755,1.41,.082,'#182753',angle);
  sign?.('',X+.043*Math.sin(angle),h+1.124,Z+.043*Math.cos(angle),angle,.748,1.4,
    {bg:'#172856',glow:0,draw:lettering,pixelsPerMetre:156});
  box('plain',X-.108,h+1.731,Z+.144,.354,.354,.096,'#2f7884',angle,0,Math.PI/4);
  solid(X,Z,.755,.09,angle);
}
