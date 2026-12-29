// Elapsed seconds in the public videos. Resolve only when the player
// opens the link. The game never embeds or fetches the footage.
const ca='BV1ft411Q7r5',grad='BV1w4411K7jb',sport='BV1CJ41127ms';
export const filmSources={
  '#flag2018':[ca,3],
  '#plaza2018':[ca,97],
  '#roof2018':[ca,99],
  '#palms2018':[ca,102],
  '#stool2018':[ca,106],
  '#play2018':[ca,109],
  '#rise2019':[grad,86],
  '#plaza2019':[grad,120],
  '#grad2019':[grad,203],
  '#sideline2019':[grad,235],
  '#north2019':[sport,42],
  '#pitch2019':[sport,70],
  '#skipping2019':[sport,157],
  '#twin2019':[sport,161],
  '#sports2019':[sport,218],
  '#tents2019':[sport,302],
  '#jump2019':[sport,335],
  '#buses2022':['BV1nP4y1F7Xw',145],
  '#buswest2023':['BV19h4y1D7Ha',76],
  '#busone2023':['BV19h4y1D7Ha',374]
};
export const roomFilms={
  stage:{1:[grad,26],2:[grad,196],6:[grad,65]},
  arena:{2:[ca,113],3:[ca,115]},
  fitness:{7:[grad,750],8:[grad,557],9:[grad,559],10:[grad,621]},
  hall:{7:[grad,529],8:[grad,759]},
  shelves:{1:[grad,203],2:[grad,203],3:[grad,204],4:[grad,204],5:[grad,205],6:[grad,730]},
  well:{1:[grad,206],2:[grad,207],3:[grad,213],4:[grad,212],5:[grad,214],6:[grad,755]},
  ca:{1:[ca,24],2:[ca,23],3:[ca,27],4:[ca,29],5:[ca,31],6:[ca,33],7:[ca,63],8:[ca,22],9:[ca,21]},
  dance:{1:[grad,490],2:[grad,461],3:[grad,474],4:[grad,454],6:[grad,490]},
  dining:{1:[sport,222],2:[sport,243],3:[sport,226],4:[sport,282]},
  art:{1:[grad,100],2:[grad,183],6:[grad,821],7:[grad,550]},
  science:{12:['BV1n3XeBtEWA',127],13:['BV1n3XeBtEWA',131]},
  robotics:{5:['BV1n3XeBtEWA',33]}
};
export function setFilmSource(link,source,zh){
  link.hidden=!source;
  if(!source){
    link.removeAttribute('href');
    link.textContent='';
    return;
  }
  const [video,t]=source;
  link.href='https://www.bilibili.com/video/'+video+'/?t='+t;
  link.textContent=(zh?'哔哩哔哩':'Bilibili')+' · '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+' ↗';
}
