// Elapsed seconds in the public videos. Resolve only when the player
// opens the link. The game never embeds or fetches the footage.
const ca='BV1ft411Q7r5',grad='BV1w4411K7jb',sport='BV1CJ41127ms';
export const filmSources={
  '#plaza2018':[ca,97],
  '#roof2018':[ca,99],
  '#grad2019':[grad,203],
  '#sports2019':[sport,218],
  '#tents2019':[sport,302],
  '#jump2019':[sport,335],
  '#buses2022':['BV1nP4y1F7Xw',145],
  '#busone2023':['BV19h4y1D7Ha',374]
};
export const roomFilms={
  ca:{1:[ca,24],2:[ca,23],3:[ca,27],4:[ca,29],5:[ca,31],6:[ca,33],7:[ca,63]},
  dance:{1:[grad,490],2:[grad,461],3:[grad,474],4:[grad,454],6:[grad,490]},
  dining:{1:[sport,222],2:[sport,243],3:[sport,226],4:[sport,282]},
  art:{1:[grad,100],2:[grad,183],6:[grad,821],7:[grad,550]},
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
