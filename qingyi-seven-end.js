// East end of 七街1栋 above the enclosed playground. The other end
// faces an interior court. Only the avenue side is visible in the survey.
import {wallSeed} from './architecture.js';
import {dryingRack} from './diewu-elevation.js';
import {apartmentGlass} from './kangyi-walk.js';

const ring=[-1723,-3158,-1957,-3155,-1956,-3110,-1946,-3110,-1945,-3089,
  -1894,-3089,-1894,-3066,-1945,-3065,-1945,-3044,-1956,-3044,-1955,-2998,
  -1721,-3000,-1721,-3046,-1732,-3046,-1732,-3067,-1783,-3067,-1784,-3090,
  -1733,-3091,-1733,-3112,-1722,-3112];
export function sevenEnd(p,site){
  return site?.address==='七街1栋'&&site.street==='青怡七街'&&site.shape==='long'&&site.frontEdge===0&&
    p.length===20&&p.every(([x,z],i)=>x===ring[2*i]/10&&z===ring[2*i+1]/10);
}

const uv=[[0,0],[.25,0],[.25,.25],[0,.25]];
const panes=[[.086,.132,.129],[.123,.174,.177],[.085,.115,.12],[.135,.155,.131]];
const chalk=[.86,.844,.79],grey=[.46,.463,.437],reveal=[.188,.194,.182],frame=[.209,.25,.241];
export function sevenRecess(i,{L,P,n,dx,dz,hi,roof,floor,bi,buf,cx,cz,Q,fits,course,panel,env}){
  const angle=Math.atan2(-dz,dx),sill=.794,height=1.59;
  course(0,L,roof-.169,roof-.028,.148,chalk);
  course(0,L,hi+.033,hi+.265,.053,grey);
  // In both avenue angles the fine horizontal joint continues from
  // the window hood across the adjacent blind wall.
  for(let f=0;f<5;f++){
    const y=hi+f*floor+sill+height+.126;
    panel(Q,0,L,y-.028,y,.016,[.347,.351,.328]);
  }
  if(i===11||i===19)return; // broad, uninterrupted tiled panels
  const riser=(u,w)=>{
    course(u-w/2,u+w/2,hi+.047,roof-.081,w+.028,chalk,true);
    for(let f=0;f<5;f++){
      const y=hi+f*floor+.334;
      // Carry the dark band around the corners. The continuous shaft
      // fills the centre without a second hidden face under the cuff.
      const l=u-w*.64,r=u+w*.64;
      panel(Q,l,r,y,y+.032,w+.052,reveal);
      panel(Q,l,r,y+.032,y+.084,w+.052,chalk);
      for(const d of [-1,1]){
        const s=d<0?l:r,a=d<0?0:w+.052,b=d<0?w+.052:0;
        Q.quad(P(s,y,a),P(s,y,b),P(s,y+.084,b),P(s,y+.084,a),[dx*d,0,dz*d],uv,grey);
      }
    }
  };
  const unit=(u,f)=>{
    const y=hi+(f+.618)*floor;
    course(u-.526,u+.526,y-.083,y,.478,grey,true);
    course(u-.526,u+.526,y+.637,y+.706,.502,chalk,true);
    fits.push([3,...P(u,y+.298,.026),angle,1,1,[.795,.79,.732]]);
  };
  if(i===12||i===18){
    for(const f of i===12?[0,1,3]:[0,2,4])unit(L/2,f);
    return;
  }
  if(i===14||i===16){
    // The condensers face across the well. Use opposite local offsets
    // on the two returns to leave the pair of rear lights unobstructed.
    const along=d=>i===14?d:L-d;
    riser(along(1.38),.127);
    riser(along(1.65),.089);
    for(const f of i===14?[0,1,2,4]:[0,2,3])unit(along(.671),f);
    return;
  }

  const pane=(s,w,f,id,inner)=>{
    const seed=wallSeed(bi,i,id+f*64),y=hi+f*floor+sill,l=s-w/2,r=s+w/2,h=height;
    panel(Q,l-.064,r+.064,y-.062,y+h+.067,.023,reveal);
    buf(apartmentGlass(env,seed),cx,cz).quad(P(l,y,.044),P(r,y,.044),P(r,y+h,.044),
      P(l,y+h,.044),n,uv,panes[seed%4],seed);
    // A dark teal blind behind the northern ground-floor grille.
    if(i===17&&!f)for(let j=0;j<11;j++){
      const v=y+.072+j*.132;
      panel(Q,l+.02,r-.02,v,v+.096,.054,[.042,.123,.113]);
    }
    if(!inner)panel(Q,s-.028,s+.028,y,y+h,.063,frame);
    panel(Q,l,r,y+1.19,y+1.229,.068,frame);
    course(l-.085,r+.085,y+h+.065,y+h+.171,.194,chalk,true);
    course(l-.073,r+.073,y-.112,y-.036,.111,grey,true);
    fits.push([0,...P(s,y+h/2,.05),angle,w,h,frame]);
    if(!f||f===1&&i===17)fits.push([2,...P(s,y+h/2,.076),angle,w,h,grey]);
    if(inner&&f){
      const [x,,z]=P(l-.025,y),[X,,Z]=P(r+.025,y);
      const m=buf('metal',cx,cz);
      dryingRack(m,x,z,X,Z,y-.093,n,.483);
      for(const d of [.164,.324])panel(m,l+.03,r-.03,y-.151,y-.127,d,grey);
    }
  };
  if(i===15){
    const mid=L/2;
    riser(mid-.122,.098);
    riser(mid+.122,.107);
    for(let f=0;f<5;f++){
      pane(.496,.652,f,0,true);
      pane(L-.496,.652,f,1,true);
    }
  }else{
    for(let f=0;f<5;f++)pane(L/2,1.172,f,0,false);
  }
}
