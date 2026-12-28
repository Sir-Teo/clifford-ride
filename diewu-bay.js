// Residential service windows at the east end of the lane between
// 蝶舞十街 and 蝶舞九街. See docs/diewu-middle.md for camera positions.
export function endWindows(edge,L,hi,{band,face,trim}){
  const shade=[.354,.365,.352],metal=[.23,.249,.237],light=[.825,.829,.803];
  const panes=[[.057,.097,.092],[.062,.127,.111],[.1,.162,.149]];
  function window(u,y,w,h,tint,cage){
    const l=u-w/2,r=u+w/2;
    band(l-.07,r+.07,y-.098,y+h+.057,.075,light);
    face(l,r,y,y+h,.083,tint);
    face(u-.027,u+.027,y,y+h,.098,trim);
    band(l-.105,r+.105,y-.12,y-.038,.177,shade);
    band(l-.179,r+.179,y+h+.044,y+h+.156,.311,trim);
    if(!cage)return;
    for(let j=0;j<=8;j++)face(l+j*w/8-.012,l+j*w/8+.012,y-.05,y+h,.23,metal);
    for(const dy of [0,.29,h-.235,h])face(l-.06,r+.06,y+dy-.022,y+dy+.022,.236,shade);
  }
  function condenser(x,y){
    band(x-.08,x+.67,y-.085,y,.438,metal);
    band(x,x+.61,y,y+.459,.368,light);
    for(let j=0;j<7;j++)face(x+.045,x+.511,y+.059+.052*j,y+.084+.052*j,.376,shade);
  }
  if(edge===103||edge===111){
    const u=edge===103?.19:L-.82;
    for(let f=0;f<5;f++)if(edge===103||f===4)condenser(u,hi+3.1*f+2.077);
    for(let f=1;f<=5;f++)face(.015,L-.02,hi+f*3.1,hi+f*3.1+.021,.023,shade);
  }else if(edge===105||edge===109){
    // The short outer walls have a broad pale panel under the coping.
    const top=hi+18.6;
    band(.034,L-.034,top-2.71,top-.24,.112,light);
    for(const y of [-2.76,-1.96,-.215,.15,.56])band(-.039,L+.039,top+y,top+y+.086,.237,trim);
  }else if(edge===17||edge===107){
    // The broader cut-outs on the twin plans carry windows either side of a
    // condenser shelf. Two pale downpipes follow the east return.
    for(const u of [L-.61,L-.43,1.91])band(u-.049,u+.049,hi-.36,hi+18.67,.183,shade);
    for(let f=0;f<6;f++){
      const y=hi+3.1*f;
      window(1.083,y+.756,1.194,1.528,panes[(f+2)%3],f<3);
      window(L-1.65,y+.873,1.223,1.54,panes[(f+1)%3],f<3);
      if(f<3)condenser(2.19,y+1.34);
    }
  }else if(edge===15){
    condenser(.956,hi+2.73);
    for(let f=0;f<4;f++)face(.06,L-.067,hi+f*4.65,hi+f*4.65+.027,.014,shade);
  }else if(edge===9){
    // Two narrow columns tucked in the central recess. Keep a service
    // riser between the grilles and one near the south return.
    for(const u of [.055,L*.49])band(u-.039,u+.039,hi-.26,hi+18.67,.301,shade);
    for(let f=0;f<6;f++){
      const y=hi+3.1*f;
      window(.802,y+.897,.917,1.45,panes[(f+1)%3],f<2);
      window(L-.756,y+1.004,1.06,1.353,panes[f%3],f<3);
      if(f<3)condenser(f%2?.441:L-.988,y+.385);
    }
  }else{
    // Both broad wings have one stack near their inner corner.
    const u=edge===7?L-1.348:1.362;
    for(let f=0;f<6;f++){
      const y=hi+f*3.1;
      window(u,y+.727,1.228,1.796,panes[(f+edge)%3],false);
      if(f===0||f===2)condenser(edge===7?u-1.56:u+.866,y+1.569);
    }
  }
}
