// Shared by the street atlas and rotating minimap. See docs/gate-five-map.md.
let paving,beds,stone,checks,crowns,pots;
export function drawGateFive(g,s){
  if(!paving){
    // Grey apron, dropped kerb, east walk and the flared south plaza.
    paving=new Path2D('M245.3 -315H267V-310.55H281V-327H338.5V-289.5H331V-306.45H328.1Q310.43 -299.7 310.43 -293V-284H303.07V-293Q303.07 -299.7 285.4 -306.45H267V-302.5H250.3Q247.5 -302.5 247.5 -299.3V-297H245.3Z');
    paving.rect(232.6,-396,1.7,99);
    beds=new Path2D();
    beds.rect(255.15,-314.65,6.13,1.79);
    beds.rect(262.89,-314.65,3.84,1.79);
    beds.rect(259.24,-305.28,3.62,1.37);
    for(const z of [-312.15,-306.05])beds.rect(267.22,z,6.08,1.19);
    stone=new Path2D();
    for(const z of [-315,-304.21,-302.27])stone.rect(252.75,z-.45,.9,.9);
    stone.rect(255.27,-305.93,1.89,2.01);
  }
  g.fillStyle=s<1?'#dfc6a5':'#f4e5cd';g.fill(paving);
  g.fillStyle='#83b18a';g.fill(beds);
  g.fillStyle='#758481';g.fill(stone);
  if(s<2)return;
  if(!checks){
    checks=new Path2D();
    for(let x=282.25;x<338.5;x+=2.5)checks.rect(x,-327,.375,43);
    for(let z=-324;z<-284;z+=3)checks.rect(281,z-.1875,57.5,.375);
    crowns=new Path2D();
    for(const [x,z] of [[258.83,-315.92],[263.64,-315.93],[270.36,-311.75],
      [258.48,-301.66],[262.15,-301.8],[270.4,-305.25]]){
      crowns.moveTo(x+1.25,z);crowns.arc(x,z,1.25,0,Math.PI*2);
    }
  }
  g.save();g.clip(paving);
  g.fillStyle='#cb8c7759';g.fill(checks);
  g.restore();
  g.fillStyle='#c78e74';
  for(const z of [-310.55,-306.72])g.fillRect(267,z,14,.27);
  g.fillStyle='#958f84';g.fillRect(281,-320.47,57.5,.38);
  g.fillStyle='#588e67';g.fill(crowns);
}

export function drawCrossing(g,s){
  g.fillStyle='#758481';g.fillRect(234.3,-300.5,11,3.4);
  if(s<2)return;
  g.fillStyle='#fffefa';
  for(let i=0;i<10;i++)g.fillRect(234.8+i*1.04,-300.24,.55,2.88);
}

// The inner pair stands on the lower step. Keep the centre clear for
// the doors and the two low benches behind the outer pots.
export function drawPlazaEntry(g){
  if(!pots){
    pots=new Path2D();
    for(const side of [-1,1])for(const d of [4.04,6.85,9.71,12.58,15.46]){
      const x=304.5+side*d,z=d===4.04?-325.18:-324.93;
      pots.moveTo(x+.42,z);pots.arc(x,z,.42,0,2*Math.PI);
    }
  }
  g.fillStyle='#958f84';
  for(const z of [-326.5,-326])g.fillRect(301,z,7,.21);
  for(const side of [-1,1])g.fillRect(303.505+side*13.98,-326.125,1.99,.53);
  g.fillStyle='#588e67';g.fill(pots);
}
