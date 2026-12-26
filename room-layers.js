// A 4 x 4 sheet of paired room layers. Eight back walls occupy the upper
// half, eight cutouts below them sit at a second depth. UVs start bottom left.
// The designs are fictional. See docs/dqu-model.md for the rendering method.
export function drawRooms(g,r){
  const ink='#433e35',wood='#87664b',cream='#fff7df';
  function rect(x,y,w,h,c,b=0){
    g.fillStyle=c;
    if(!b)g.fillRect(x,y,w,h);
    else{g.beginPath();g.roundRect(x,y,w,h,b);g.fill()}
  }
  function oval(x,y,w,h,c,a=0){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill();
  }
  function pot(x,y,s){
    g.save();g.translate(x,y);g.scale(s,s);
    for(let j=0;j<14;j++){
      const u=r()*2-1,h=r()*33+16;
      oval(12*u,-h*.5-9,1,h*.52,'#586039',u*.62);
      oval(16*u,-h-6,3+r()*3,10,['#3d542f','#748542','#647542'][j%3],u*1.4);
    }
    rect(-10,-16,20,16,'#915234',3);rect(-12,-17,24,5,'#c88b63',2);g.restore();
  }
  function shade(x,y){
    rect(x-1,y,2,41,ink);rect(x-9,y+39,18,3,ink);
    const l=g.createRadialGradient(x,y,2,x,y,42);
    l.addColorStop(0,'#ffecaf');l.addColorStop(1,'rgba(255,214,140,0)');
    rect(x-45,y-45,90,90,l);
    rect(x-15,y-12,30,19,'#fff2b6',3);rect(x-15,y+6,30,2,'#cd9253');
  }
  function books(x,y,w){
    for(let s=0;s<w-9;){
      const h=8+r()*15,b=3+r()*4;
      rect(x+s,y-h,b,h,['#985748','#4a6759','#dbb275','#a0977d','#66534d'][r()*5|0]);
      rect(x+s,y-h+2,b,1,'#c0a982');s+=b+1.2;
    }
  }
  function picture(x,y,w){
    g.save();g.translate(x,y);g.scale(w/50,w/50);
    rect(1,3,50,60,'#0003');rect(0,0,50,60,ink);rect(2,2,46,56,cream);
    rect(6,6,38,48,'#dfd1ae');oval(15+r()*20,20,7,7,'#c36945');
    g.beginPath();g.rect(6,6,38,48);g.clip();
    for(let k=0;k<3;k++)oval(6+r()*38,44+7*k,38,14,['#8b9c8e','#527478','#2d4f4b'][k],r()-.5);
    g.restore();
  }
  for(let i=0;i<8;i++){
    g.save();g.translate(i%4*256,Math.floor(i/4)*256);
    const wash=g.createLinearGradient(0,0,0,256);
    wash.addColorStop(0,'#9c9587');wash.addColorStop(.2,['#f3e6d1','#dfded5','#dcc4b9','#e5e3ce'][i%4]);
    wash.addColorStop(.75,'#c9bda7');wash.addColorStop(1,'#938879');
    rect(0,0,256,256,wash);rect(0,10,256,5,'#fff5dc');
    rect(0,239,256,12,wood);rect(0,248,256,8,ink);
    g.save();
    if(i%2){g.translate(256,0);g.scale(-1,1)}
    const style=i%4;
    rect(201,64,46,182,wood);rect(205,68,38,178,'#554739');
    rect(208,73,32,167,'#88664e');rect(209,159,9,3,'#d7be8a');
    if(style===0||style===2){
      rect(9,54,49,192,wood);rect(12,59,43,130,ink);
      for(let j=0;j<4;j++){books(13,87+j*32,44);rect(12,87+j*32,43,3,'#b2865e')}
      rect(33,191,1,55,ink);
    }
    if(style===0){
      rect(74,95,105,65,ink);rect(77,98,99,59,i?'#21343c':'#396882');
      rect(63,184,130,57,wood);rect(61,181,134,5,'#be946a');
      for(let j=0;j<3;j++)rect(67+j*42,190,39,18,'#493929');
      pot(180,181,.53);
    }else{
      const n=style===2?2:3;
      for(let j=0;j<n;j++)picture(182-n*56+j*56,50+Math.round(r()*9),47);
      rect(13,175,181,67,style===1?'#685041':'#b89970');
      shade(163,134);pot(85,175,.74);
    }
    g.restore();
    const gr=g.createLinearGradient(0,0,256,0);
    gr.addColorStop(0,'#24190570');gr.addColorStop(.3,'#7d584000');
    gr.addColorStop(.65,'#7d584000');gr.addColorStop(1,'#24190560');rect(0,0,256,256,gr);
    g.translate(0,512);
    // Only the lower layer has transparency. The clearance above the
    // pendant keeps neighbouring tiles out of the mipmapped edge.
    const x=80+r()*92;
    rect(x,3,1.8,41,ink);oval(x,47,18,10,'#9f754f');oval(x,52,18,4,'#fff8d5');
    if(i%2){
      for(const a of [78,164]){
        rect(a-12,147,32,63,'#71503c',5);rect(a-9,151,26,24,'#af8863',3);
      }
      for(const a of [48,188])rect(a,180,7,73,ink);
      rect(36,172,170,13,wood,3);rect(36,172,170,5,'#c6976d',2);
      pot(123,172,.78);
    }else{
      const fab=['#815640','#416563','#686375','#928367'][i/2];
      rect(59,157,157,85,fab,12);
      rect(55,226,166,14,'#503c36',4);
      for(let j=0;j<3;j++){
        rect(64+j*49,161,47,42,'#fff2',6);rect(64+j*49,204,47,20,'#0002',5);
      }
      rect(49,187,22,46,fab,5);rect(207,187,22,46,fab,5);
      rect(78,177,29,27,'#c49357',4);rect(169,176,30,28,'#d4c3a6',5);
      pot(28,242,1.42);
    }
    g.restore();
  }
}

// Called inside the existing ray/box intersection. Here w and z denote
// where the view ray exits the room, t is the distance along the ray.
export const roomLayers=`
  if(far<85.){
    float pick=floor(wh(id*.173+8.13)*8.);
    vec2 cell=vec2(mod(pick,4.),3.-floor(pick*.25));
    float lod=clamp(log2(max(.001,far*.095)),0.,3.);
    vec3 art=c;
    if(t==tz){
      vec2 uv=(cell+clamp(w,.02,.98))*.25;
      art=textureLod(roomAtlas,uv,lod).rgb;
    }
    float layer=.37+.32*h2;
    if(z>layer){
      vec2 fuv=f+g*tz*layer;
      vec4 seat=textureLod(roomAtlas,(cell+clamp(fuv,.01,.99))*.25-vec2(0.,.5),lod);
      art=mix(art,seat.rgb,seat.a);
      z=mix(z,layer,seat.a);
    }
    c=mix(c,art,1.-smoothstep(50.,85.,far));
  }`;
