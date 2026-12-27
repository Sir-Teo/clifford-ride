// 祈福 A区 + B区. Observed finish pairs (north then south), in site
// index order. One line per frontage. See docs/terrace-roofs.md.
//   . typical clay, r red, d weathered, a faded, g grey, k charcoal
//   p pale cover, b buff cover, s steel grey cover
const a=[
  /* A01N */ 'rd dd ad ad aa aa aa pb bp kk aa aa aa aa .d rd r. .d r. r. aa aa kk',
  /* A01S */ '.. dd aa dd pp aa da aa da dd pp aa pp ad aa aa aa aa aa aa',
  /* A02N */ 'dk ra aa ad db ab aa ab ap aa aa aa aa aa aa aa dk a. a. dd aa aa a. g. aa aa a. a. aa bg .. dd da',
  /* A02S */ 'dd aa dd kk dd aa aa aa aa aa da .d aa aa aa ar aa aa .. aa pp gk gk rr aa a. a. da da d. aa',
  /* A03N */ 'rr .a .d ra .a da aa r. da d. d. aa rr .d rr rr rr rr .. ra r. da aa a. pp r. d. ar r. pp aa aa ra aa',
  /* A03S */ 'ra ra .a ra ra da .a ra da aa .r rr rr .a .r ar aa aa bp ad bs .. ar aa rr aa .a aa .a aa ar aa aa aa ra aa aa aa ra aa rd rr',
  /* A04N */ '.a aa ra aa ad pp aa aa aa aa ra dd ra rd aa rr r. aa aa bb .a rd a. ra ra rr da .a .a rr aa r. .d aa r. ra .d r. aa aa .. dr dr',
  /* A04S */ 'aa aa aa aa ar d. aa aa aa aa aa pp .r aa .a .a .r ra aa aa aa a. aa ar rr ar pp aa ar dd ar aa dr',
  /* A05N */ 'rr ar rd ra d. dr .r aa ra dd aa aa ka da ps aa ad da pa pp aa dd dd d. .. dr rr dr .r',
  /* A05S */ 'bb dr aa pp aa aa aa aa dr da dr dr .r .r dr .r .r rr ar rr rd rd .r .a aa rr rr rr ad aa ra pp',
  /* A06N */ 'r. ra aa .. a. ra .g ra ra ra .a ra rr .. dr .a rr dd dd ra dd dr rd rd rr rr .. aa d. dr dr da dr dr g. d. d. dr dr dk',
  /* A06S */ '.s ra rr aa rr ad a. rr .a .. ra aa dr .a sp pp ab aa aa a. .r .r aa ra .g ra sk kk pp aa kk dk bp da dd dd pp .a aa',
  /* A07N */ 'ra rr aa aa pp aa aa da rd aa ar rd ra r. .a ra a. gk .. pb .. .. .a .. dr rr pp .a pp pp .a dd d. dd dr dr d. dd da da d. dd',
  /* A07S */ 'pg pp a. dr aa aa aa ap aa aa pp aa ab dd rd dr .. .a .a .r .r .a .. .. kk .. dd rr pp aa pp ar ad ar ar ar .d dr rd .a d. dd dr .d a. dd aa d.',
  /* A08N */ 'aa .d .. d. d. dd d. .. d. d. .. .. aa pp .. d. .. .. .a .. .d dd rr .r .r .. dr .d dd d. d. ds d. .d rd r. ak pp a. rd aa d. .. d. d. r. .. dd dd dd dr dd',
  /* A08S */ '.. .. ar rr dr aa da .r dk dd kk .d d. dd aa kk ra aa pp .a .r .r d. aa d. aa a. gg dk .. bg d. d. kk .. aa dd dk dd .d rd dp d. dd dd dd',
  /* A09N */ 'r. .. aa r. ra a. a. a. r. r. ad aa dk a. .. d. dd dd dd ad pp .. d. .a rr rd a. a. aa aa r. aa kk .d r. a. dk d. dd d. dd dd kk sp dd',
  /* A09S */ 'd. gd .. a. ra aa pp pp aa aa .a da pp a. a. ar .r rr aa .r rr dr rr .a d. ad .k d. dd d. .. ad da r. dk .d aa ad ar aa aa d. ad dd ad dd dd dd pp dd',
  /* A10N */ 'dr .a .a da .. dd d. .d ad pp .. dr dr .. d. .. dd pp .. .d d. dr dr aa pp aa .a aa aa pp a. dk .a .d .d aa gg .. .a ad .. d. dd dd d. pp dd dr',
  /* A10S */ 'dd pp pk pp aa a. a. pp .a dp kk .. .r da dr dr dd d. gr .. aa bp dp .a dd .. aa dd .d r. .. gg b. d. dd .d pp .. .d dr ra',
  /* A11N */ 'ab sg sd ad pb .d dd dd dd dd .a kk dd dd dd aa bk d. d. dd dd br dd dd dd dd dd dd d. dd dd dd dd .d dd dd ap dk',
  /* A11S */ 'pp aa .a ab r. .r aa bp pp pp ad aa dd aa d. dd dg a. .. dd d. dd dd .r dd dd .r pp gs pp aa aa rr .. d. bp pp kk .d kd kd dk dd dd d.',
  /* A12N */ 'dd .. .. d. .. d. .. .k dk .a pb ad pp .. .d .r dr dd dd dr dd sg ds .a dd d. pp a. ds bs dd dd dd dd .. dd dd dd pa pp dd dd dd .d dd aa',
  /* A12S */ 'ad pp .r .r rr .r dd d. aa pp kk .d dd d. .d a. a. a. rr .d dd bd dd kd dr dd .d rd dd .d pp d. dd dd dd dd dr dd da dd',
  /* A13N */ 'ar dr .. pb r. dd d. d. d. d. dr d. d. dr ra .r ra dd rr rd gs .d dd gd dd d. dd dd d. dd ag dd dd dr dd dd kd dd d. dr dd d. dr dd',
  /* A13S */ '.a .d rr .r rr dd ar ar rr ad ar rd da da .a .a rr aa pp d. sa dr .d ra da d. .. d. .r .r .d dd .r ar gk dk kk pp .k dd dr da .r dr dr .r dr .r dr dr da',
].join('').replaceAll(' ','');

const b=[
  /* B01N */ 'd. .. rr aa pp aa dr da aa pp dd a. aa ab aa .d rr bb dr',
  /* B01S */ '.. d. dd dd dd a. dr rd .a .. ad pp ag rk ad ad ad pb aa ra',
  /* B02N */ 'r. .. .. .a pd ad gg aa aa pp d. .k rr pp ab ar pd rr aa dr rr rd',
  /* B02S */ 'ar rr .. r. .d ar ar aa ar ar ad kk .. aa pp pb sk aa a. ad a. ar ar dd d. aa pp ad',
  /* B03N */ 'aa da da rr ra rr rr r. d. .a sp da .. .a aa ad aa pp ar aa pp a. rr aa aa aa r. rr a. aa sp r.',
  /* B03S */ 'rr da aa aa dr rr ar da ra ar aa aa pp da .. pb .a pp rr rr ar rr dd rr dd rd ar rd .. aa a. dd dd gg .a rr rr da aa a. .. aa',
  /* B04N */ 'rr aa aa .a ra dd dk dk dd dd dr dr dr dd dd dp a. pp dk dd dd dd dd dd dd d. dd dd dd dr rd rd .a rr rd d. dd dr dr dr rr dd',
  /* B04S */ 'dr .d .r a. aa dk rr rr .r ar .a .r rr rr pp ar aa gk d. .r .d dr dr aa pp pp aa dd .d gd pp aa rr dr dr .r d. aa aa rr aa aa',
  /* B05N */ '.r rr .. .. pd dd dd dr d. dd dd d. dd da .a .d .d .. .a pb rr dd dd dk da pp dd dd kd dd dd r. pp .r .d da pb aa ad dd dd ar',
  /* B05S */ 'g. da .d .a aa ar dd rr .r dd .d .r .r dd .. dd .. .. dd .. dd d. .. .. kk .a .. dd .r aa pk dk rd rd .. aa pp aa dd d. .r rd dd aa dd d. r.',
  /* B06N */ 'a. aa .a aa kk r. ar a. dk a. aa ad ag aa a. pp aa a. a. ad a. ad ad a. ad .k ag a. dd a. ad a. a. ad pb bk aa ad as ad ag dk ag ag ps',
  /* B06S */ 'a. d. dk ad a. a. aa pb a. .d ad d. aa pp d. dd ad .d a. aa dd aa ad a. a. aa .k dk dk ad pb ad ad ad pp ps gb ak ak pk ag ad ad gd ad',
  /* B07N */ 'd. dd dd dd .r d. pp da dd dd dr dd dd dd da dr .. d. dr dr dr dd .r dr dr .r kk gg kd dd dd dr dd dd dd dd dd aa d. dd gg dd',
  /* B07S */ 'dr gr dd .g dd dd .d .r aa aa .d dd dd .r dr dr dk ga dr dr dd da dd dr pp sp kd kd dd pp .. dr aa dd dr dr .r dd dr dr dr r.',
  /* B08N */ 'a. pp d. aa .r .d .d .. .. .. dd .. dr ss d. ad rd dd .d .d aa aa .d .. a. pp pp pp pb aa .. ad ad ra dd dk da aa ad ad a. .a',
  /* B08S */ '.. aa .a aa dd .. rr dd dd aa a. pp gd dk a. ar dd dd .d ps dd kk .d ad aa dk dd a. ad a. .d ad',
  /* B09N */ '.. r. .d rd dd .d dd rd dd ad .d dd gg gk a. dk a. ps a. a. aa kk aa ad a. a. a. pb .. a. aa r.',
  /* B09S */ 'rd a. pp .. a. ad .d rr pp pp ad a. aa pb bb ad a. bd pp ad a. ad ad ad sd a. aa ad',
  /* B10N */ 'dr .a dd dd dr pd .. dd pp dd kk dd kd .r bb rr .d dd pp .. .. aa ad .r kd rr .r rr',
  /* B10S */ '.d dr .r dd kd d. dd .r a. .. aa dk pp kd r. rd sd dd .d .a a. d.',
  /* B11N */ 'dk .a .a aa .d a. d. r. dd dd kk rr dd kk ar .d rr pp rd gs ad ar',
  /* B11S */ 'aa aa .a dd .. kk .a aa .d dd ar ad dd dd pp dd .r r. dd rr rd kd',
].join('').replaceAll(' ','');

// Mirrored frontages swap the local front and back slopes. House hand
// only mirrors the door and should never change this compass bearing.
export function terraceRoof(s,sign){
  return (s.district==='A'?a:b)[2*s.index+(s.side*sign>0?1:0)];
}

// Compact dark patches clear of roof edges, present in multiple views.
// Coordinates are [east, south] in metres from the individual ridge centre.
const aHatches={
  10:[-.6,2.8],29:[-.6,-1.1],72:[0,2.2],74:[0,-3.0],114:[1.1,2.2],187:[-.8,2.8],
  194:[.3,2.2],204:[1.1,1.9],233:[-.8,-1.1],260:[-.8,-.8],267:[-.8,1.9],274:[.3,2.8],
  275:[-.3,3.0],296:[-1.1,-3.0],342:[.6,2.2],348:[-.3,1.4],380:[.6,.8],389:[-1.1,-2.5],
  410:[0,1.7],413:[0,2.2],439:[-1.1,-.8],445:[-1.1,-1.1],446:[-.6,-.8],447:[-.6,-.8],
  449:[0,-.8],461:[.8,-2.5],486:[0,-.8],495:[-1.1,1.4],499:[-1.1,.8],506:[.3,.8],
  516:[-1.4,.8],522:[.6,2.5],523:[.3,.8],525:[-.6,1.7],538:[-1.4,2.8],546:[1.1,-3.0],
  549:[-.6,-1.7],553:[-.8,-1.4],574:[1.1,-1.4],597:[.3,1.9],605:[-1.4,2.2],619:[-1.4,1.4],
  624:[-.6,.8],660:[-1.4,-2.2],673:[-.6,-1.7],685:[-.8,-1.4],686:[-1.1,1.7],689:[.8,1.7],
  690:[.3,1.1],698:[-1.1,1.9],713:[-.3,1.7],774:[-.8,1.9],787:[1.1,1.1],789:[-1.4,1.9],
  793:[1.4,-2.5],794:[.8,2.5],798:[.6,1.7],803:[.3,2.2],840:[-1.1,-.8],861:[0,1.4],
  874:[0,1.4],879:[-.8,1.1],884:[1.1,1.9],897:[-.3,2.8],898:[1.1,1.9],947:[-.6,2.2],
  957:[0,2.5],961:[-.3,2.8],966:[.3,2.5],972:[.3,2.8],983:[-2.2,3.0],1010:[-1.1,.8],
};
const bHatches={
  14:[1.1,-1.4],63:[-.6,-.8],65:[-1.4,-.8],91:[0,-.8],186:[.3,2.5],191:[0,1.9],
  206:[-.8,2.2],238:[.3,-.8],239:[-.8,-1.1],281:[-.3,1.1],285:[0,2.5],286:[.6,-1.7],
  362:[.6,-1.4],373:[-1.1,-.8],387:[-1.4,-1.1],393:[-1.1,-1.7],397:[-1.1,3.0],401:[-.3,-2.2],
  417:[-.3,-1.9],418:[0,1.9],437:[-.3,1.4],452:[-1.1,3.0],458:[.8,3.0],485:[-1.1,-1.7],
  512:[0,-.8],562:[-1.1,-3.0],580:[1.7,-1.4],612:[-.3,-1.7],655:[-.8,2.8],
};

export function terraceHatch(s){
  return (s.district==='A'?aHatches:bHatches)[s.index];
}
