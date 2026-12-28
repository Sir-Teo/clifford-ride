// The two narrow western blocks on 绿怡十街. See docs/luyi-ten-west.md.
import {tenthFrame} from './luyi-ten-frame.js';

const face='#e8e7de',lip='#d4d0c2',shadow='#a5a08f';

export function westRooms(W,bay){
  const {x,e,side}=bay,{fits}=W;
  const {pane,wall,point,yaw}=tenthFrame(W,bay);
  // The shared stair and the two independent threshold positions stay
  // clear. The larger ground-floor light sits beside the existing door.
  const outer=Math.abs(e.x-x)>3;
  pane(outer?1.18:3.146,outer?4.116:6.842,.133,2.418,.037,0);
  wall(1.061,4.358,2.839,9.952,.536,face);
  wall(4.358,7.184,2.877,9.913,.109,face);
  for(let f=1;f<=3;f++){
    const h=3.1*f;
    wall(1.036,4.39,h-.263,.156,.594,lip);
    wall(1.026,4.409,h+.386,.108,.641,shadow);
    wall(1.023,4.417,h+.469,.074,.663,lip);
    pane(1.265,4.154,h+.589,h+2.636,.545,f);
    // The smaller paired windows sit back, with alternating condenser
    // shelves on the adjoining sides of the two rooms.
    wall(4.394,7.188,h+.592,.147,.205,lip);
    pane(4.569,6.946,h+.842,h+2.118,.12,f,true);
    const u=(f+(side>0?1:0))%2?4.991:6.473;
    wall(u-.526,u+.526,h+2.201,.106,.727,shadow);
    const [X,Y,Z]=point(u,h+2.637,.158);
    fits.push([3,X,Y,Z,yaw,1,1,[.799,.807,.781]]);
  }
  wall(1.059,7.173,12.193,.128,.682,shadow);
  wall(1.049,7.182,12.755,.21,.696,face);
  wall(1.04,7.192,13.069,.155,.769,lip);
}

// The left garden of 23 has a dark-framed canopy. A short rail hangs
// under the leading edge, leaving the fork of the path open behind it.
export function westLine({box,buf},g){
  if(g.x!==-46)return;
  const {x,y,z}=g,h=y+2.566,d=z-.269,q=buf('cloth',x,z);
  for(const u of [-3.648,-1.797])
    box('metal',x+u,h,d,.029,.192,.034,'#847668');
  box('metal',x-2.722,h,d,2.137,.033,.039,'#b09d86');
  const colours=[[.503,.477,.482],[.849,.787,.715],[.055,.039,.05],[.336,.033,.033]];
  for(const [j,c] of colours.entries()){
    const u=x-3.661+j*.464,v=u+.435,V=h-.614-(j%3)*.124,t=j/4;
    q.quad([u,V,d],[v,V+.046,d],[v,h,d],[u,h,d],[0,0,1],
      [[t+.004,0],[t+.246,0],[t+.246,1],[t+.004,1]],c);
  }
}
