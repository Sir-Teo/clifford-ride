// Street side of the teaching block by the pool, over the 福荫路 hedge.
// Baidu drive, 2 May 2017: a deep eave on flared piers, condensers on
// small ledges and a door with steps in the middle bay.
// Counts and sizes are fitted. See docs/school-back-north.md.
const white='#f1f2ee',shade='#cfd5d4',stone='#bdc0b9',silver='#b8c4c6';
const uv=[[0,0],[1,0],[1,1],[0,1]];

export function eastElevation(W,t){
  const {box,buf,ground,lin,fits}=W,X=396.5,Z=-307.75,top=t.top,fh=(top-t.lo-1)/6;
  const quad=(m,a,b,c,d,n,col,tones)=>buf(m,X,(a[2]+c[2])/2).quad(a,b,c,d,n,uv,lin(col),undefined,tones);
  // Main eave between the stair towers, then a pair of shorter ones.
  for(const [a,b,y,r] of [[Z-20.6,Z+20.6,top+.1,1.9],[Z-28.9,Z-20.7,top-.28,1.45],[Z+20.7,Z+28.9,top-.28,1.45]]){
    const o=X+r,i=X+.5;
    quad('white',[i,y-.22,a],[o,y+.1,a],[o,y+.1,b],[i,y-.22,b],[.1,-1,0],shade,[.62,.9,.9,.62]);
    quad('white',[o,y+.1,b],[o,y+.1,a],[o,y+.25,a],[o,y+.25,b],[1,0,0],white);
    quad('white',[i,y+.31,a],[i,y+.31,b],[o,y+.25,b],[o,y+.25,a],[.03,1,0],'#d9dbd5');
    for(const [z,d] of [[a,-1],[b,1]]){
      const q=[[i,y-.22,z],[o,y+.1,z],[o,y+.25,z],[i,y+.31,z]];
      quad('white',...(d>0?q.reverse():q),[0,0,d],shade);
    }
  }
  // Each pier widens into the eave.
  for(const u of [-8.8,0,8.8])for(const s of [-1,1]){
    const z=Z-u-s*2.98,l=z-.3,r=z+.3,y=top-2.7,h=top-.1,a=X+.49,b=X+1.5;
    quad('white',[a,y,r],[a,y,l],[b,h,l],[b,h,r],[.95,-.3,0],white,[.95,.95,.8,.8]);
    for(const [v,d] of [[l,-1],[r,1]]){
      const q=[[a,y,v],[a,h,v],[b,h,v],[b,h-.02,v]];
      quad('white',...(d<0?q:q.reverse()),[0,0,d],shade);
    }
  }
  // Two condensers share a ledge under the small windows of most floors,
  // with the pipes gathered in a white duct at the edge of the bay.
  for(const s of [-1,1]){
    const z=Z+s*18.3;
    box('white',X+.12,t.lo-.3,z,.11,fh*5.6,.13,'#e3e4de');
    for(let j=0;j<6;j++){
      const y=t.lo+j*fh+.34;
      if((j*3+(s>0?1:0))%5===4)continue;
      box('plain',X+.33,y-.09,z-.02,.62,.09,2.15,'#dcdcd4');
      for(const d of [-.52,.52]){
        if(j===5&&d*s>0)continue;
        if(fits)fits.push([3,X+.05,y+.28,z+d,Math.PI/2,.92,.92,(j+s)%3?[.84,.84,.81]:[.68,.67,.62]]);
      }
      // A thin rust run below the drip end of the ledge.
      quad('white',[X+.066,y-1.02,z+.84],[X+.066,y-1.02,z+.74],[X+.066,y-.09,z+.71],[X+.066,y-.09,z+.87],[1,0,0],'#d9d6cb');
    }
  }
  // Rainwater pipes beside the towers.
  for(const z of [Z-20.9,Z+20.9]){
    box('white',X+.24,ground(X+.3,z)-.1,z,.12,top-ground(X+.3,z)-.1,.12,'#e6e6e0');
    for(let j=0;j<6;j++)box('metal',X+.25,t.lo+1.1+j*fh,z,.16,.05,.2,stone);
  }
  // Garden door. A flat hood, glazed leaves and steps down to the verge.
  const base=t.lo+.12,d=X+.62;
  box('white',X+.5,base+2.62,Z,1.35,.16,4.5,white);
  quad('foyer',[d,base,Z+1.55],[d,base,Z-1.55],[d,base+2.62,Z-1.55],[d,base+2.62,Z+1.55],[1,0,0],'#566a6e');
  for(const v of [-1.58,-.79,0,.79,1.58])box('metal',d+.02,base,Z+v,.06,2.62,v===0?.11:.06,silver);
  for(const h of [0,.96,2.08,2.56])box('metal',d+.02,base+h,Z,.05,.06,3.16,silver);
  for(const s of [-1,1]){
    box('white',X+.42,base-.9,Z+s*1.85,.7,3.52,.5,white);
    box('metal',d+.07,base+.86,Z+s*.13,.04,.34,.03,'#dcdedb');
  }
  const foot=ground(398.1,Z),n=Math.max(1,Math.ceil((base-foot)/.16));
  for(let i=0;i<n;i++)box('plain',X+.35+i*.1,foot-.3,Z,.7+i*.2,base-i*(base-foot)/n-foot+.28,3.9,i%2?'#c5c3b9':'#cdcbc1');
}
