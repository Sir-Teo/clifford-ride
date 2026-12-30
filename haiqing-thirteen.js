// Number 13, facing the western turn of 457. U increases eastward.
// Two canted bays per wing, each with its own window treatments.
// The narrow condenser stack between them breaks up the long elevation.
const iron='#544e49',rail='#969796',alloy='#dfded4';
const mint=[.197,.351,.317],lace=[.137,.218,.221];
export function thirteenGlass(side,outer,f,original){
  if(side<0&&(f===4||f===1)||side>0&&f===5)return mint;
  if(side<0&&outer&&(f===2||f===3)||side>0&&f===3)return lace;
  return original;
}

export function casement(quad,side,outer,mid,w,b,f){
  // The projecting edge is hinged on the front corner. The fixed lower
  // light, transom and rear mullions stay behind the open sash.
  if(!f||side>0&&f!==3&&f!==5||side<0&&f===4&&!outer)return;
  const d=outer?1:-1,u=mid+d*(w*.5-.387),y=f*2.95+.7;
  const swing=f===1||f===3?.337:.198;
  const z=b+.514,reach=Math.sqrt(.537**2-swing**2);
  const p=(l,h,t)=>[side*(u+d*l*reach),y+h,z+l*swing+t];
  const frame=(l,r,h,H,c,t)=>{
    const q=[p(l,h,t),p(r,h,t),p(r,H,t),p(l,H,t)];
    quad('metal',side*d>0?q:q.reverse(),c);
  };
  frame(0,1,0,1.39,alloy,0);
  frame(.061,.94,.044,1.346,outer?'#99b4ac':'#57787b',.011);
  frame(.949,.989,.491,.765,iron,.022);
}

// A hanging sheet bends over the rail and hangs below the slab. The
// coloured panels suggest the fades and folds in the photograph.
function cover(quad,x,y,d,span,length,palette,cols){
  const rows=palette.length,at=(i,j)=>{
    const t=i/cols-.5,h=j/rows;
    return [x+span*t,y+1.066-length*h-.058*Math.cos(Math.PI*t),
      d(t*span)+.023+.038*(i%2)+.026*h+.03*Math.sin(Math.PI*j*.91)];
  };
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const colors=palette[j];
    quad('white',[at(i,j+1),at(i+1,j+1),at(i+1,j),at(i,j)],colors[i%colors.length]);
  }
  for(let i=0;i<cols;i++){
    const p=at(i,0),q=at(i+1,0),back=([u,h,z])=>[u,h+.014,z-.161];
    quad('white',[p,q,back(q),back(p)],palette[0][0]);
  }
}

const sage=[['#bcc39b','#b8bf9b'],['#c2c8aa','#d5d6b5'],['#b3bc97','#adba96']];
const rose=[['#e1b0d1','#eac4da'],['#e6bddc','#dbaece'],['#e3adc7','#e3bad2'],
  ['#ebccde','#e5bacf'],['#e0accb','#e8bed3']];
const stripe=[['#b3d9aa','#d2dfaa'],['#744858','#9d6358','#835465'],['#ecdfcc','#d6c1dd','#daa8b3'],
  ['#9abdc6','#f2ded1'],['#e3d7db','#eacfdc']];
const wash=[
  // Left of the entrance, then right. The terrace above has no ceiling.
  [[2,0],[1,0,3,1,0],[0,2,1,3],[1,2,0,3,1]],
  [[1,0,3,2,1,0],[3,1,0,2,1,0],[0,2],[1,0,1,3]]
];
const shades=['#dec776','#742633','#a6d1c5','#e4ded0','#2f394c','#9d5054','#484442','#d2ae9a'];
export function hanging({quad,block},x,h,z,w,items,off,palette=shades){
  block(x,h,z,w,.031,.029,iron,'metal');
  for(const t of [-1,1])block(x+t*(w/2-.093),h,z,.023,.378,.027,iron,'metal');
  for(let k=0;k<items.length;k++){
    const tile=items[k],l=x+(k-(items.length-1)/2)*.457;
    const top=h+.024,foot=h-(tile===1?.973:tile===2?.554:.736);
    const p=(i,H)=>[l+i*.234,H,z+.03*Math.sin(k*2)+(i===0?.049:0)+(top-H)*.078];
    for(const i of [-1,0]){
      const u=tile*.25+(i+1)*.125;
      quad('cloth',[p(i,foot),p(i+1,foot),p(i+1,top),p(i,top)],palette[(off+k)%palette.length],
        [[u+.001,0],[u+.124,0],[u+.124,1],[u+.001,1]]);
    }
  }
}

function sprays({quad,block},x,y,z,w,n){
  block(x,y+.526,z,w,.377,.252,'#806b55');
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5),a=.5*(i%2),s=.25*(i%3);
    const tip=y+1.25+.23*Math.sin(4*i);
    const p=(t,h)=>[u+.26*t,h,z+.117+.09*Math.cos(i)*t+(h-y-1)*.22];
    quad('dquFoliage',[p(-1,y+.802),p(1,y+.802),p(1,tip),p(-1,tip)],
      [.96,1.06,.73],[[s+.004,a+.004],[s+.246,a+.004],[s+.246,a+.496],[s+.004,a+.496]]);
  }
}

export function thirteenWing(local,s,side,x,w,level){
  const {block,fits,point,quad}=local;
  const b=s.depth/2,u=side*(s.half+(s.width/2-s.half)*.7085);
  const d=t=>b+1.56-.292*(2*t/w)**2;
  for(let f=1;f<=5;f++){
    const y=f*2.95,h=y+.912;
    block(u,h-.083,b+.223,.963,.083,.45,'#b5b1a4');
    fits.push([3,...point(u,h+.35,b+.011),Math.atan2(s.fx,s.fz),1,1,[.855,.846,.786]]);
    // Shallow round light set into the soffit.
    const p=(i,r,H)=>[x+r*Math.cos(i*Math.PI/4),y-H,b+.692+r*Math.sin(i*Math.PI/4)];
    for(let j=0;j<8;j++){
      quad('metal',[p(j,.145,.198),p(j+1,.145,.198),p(j+1,.101,.232),p(j,.101,.232)],iron);
      if(j%2===0)quad('white',[p(j,.101,.232),p(j+1,.101,.232),
        p(j+2,.101,.232),p(j,0,.232)],'#ded4aa');
    }
    if(f<5)hanging(local,x+(side<0?(f===1?-.69:.39):.047),y+2.382,b+.952,
      side<0&&f===1?1.72:2.813,wash[side>0?1:0][f-1],side<0&&f===1?7:(f*3+side+1)%8);
  }
  if(side>0){
    sprays(local,x+.63,5.9,b+1.115,1.27,9);
    return;
  }
  cover(quad,x-.14,2.95,t=>d(t-.14),1.92,.839,sage,9);
  cover(quad,x-.855,5.9,t=>d(t-.855),1.284,1.531,stripe,7);
  cover(quad,x+.502,5.9,t=>d(t+.502),1.437,1.597,rose,8);
  sprays(local,x-1.399,5.9,b+1.132,.64,5);
  sprays(local,x+.831,14.75,b+1.258,1.667,16);
  sprays(local,x+1.475,14.75,b+.648,.523,7);
  // Open patio frame under the western bays, entirely behind the fence.
  const l=-s.width/2+.37,r=x+1.431,z=b+1.746;
  for(const t of [l,r]){
    block(t,level,z,.059,2.567-level,.053,iron,'metal');
    block(t,2.532,b+.876,.063,.061,1.748,rail,'metal');
  }
  for(const t of [z,z-.164,z-.87])block((l+r)/2,2.532,t,r-l,.073,.068,rail,'metal');
  hanging(local,l+1.028,2.154,z-.164,1.63,[2,0,2],1);
  cover(quad,l+2.403,1.486,()=>z-.147,.975,1.783,rose,5);
  cover(quad,l+3.642,1.486,()=>z-.147,.982,1.877,stripe,5);
  // Short blue and yellow cover draped over a second, lower stand.
  for(const t of [-.652,.652])block(x+t,level,z,.034,1.088-level,.034,iron,'metal');
  block(x,1.072,z,1.442,.042,.036,rail,'metal');
  cover(quad,x,.037,()=>z,1.422,.471,[['#d0af34','#e9bb49'],['#76764b','#be9b4a'],
    ['#4d7697','#365c87']],9);
}
