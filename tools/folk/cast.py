# cast.py : who is who. Everybody here is invented: ages, builds and clothes
# are choices, not anybody's likeness.
A={'*eyes/@-eye-epicanthus-in':.45,'nose/nose-scale-depth-decr':.25,'nose/nose-width2-incr':.25,'mouth/mouth-upperlip-volume-decr':.7,'mouth/mouth-lowerlip-volume-decr':.6,'mouth/mouth-trans-backward':.35,'mouth/mouth-angles-up':.22,'mouth/mouth-scale-vert-decr':.15}
def crop(col='#1b1714',**k):return dict(style='crop',col=col,len=.046,side=.018,n=700,w=.014,seg=3,sweep=.5,mix=0)|k
def polo(col,**k):return dict(type='polo',col=col,v=.040,vw=.019,sleeve=.215,hem=-.11,neck=(.012,-.055),ease=.022,hang=.8)|k
def tee(col,**k):return dict(type='tee',col=col,sleeve=.20,hem=-.11,neck=(.010,-.050),ease=.022,hang=.78)|k
def shirt(col,**k):return dict(type='shirt',col=col,v=.062,vw=.026,sleeve=.215,hem=-.13,neck=(.012,-.055),ease=.026,hang=.82,knit=.5)|k
def track(col,**k):return dict(type='jacket',col=col,sleeve=.50,hem=-.06,neck=(.016,-.030),ease=.030,hang=.8,sease=.018)|k
def slacks(col,**k):return dict(col=col,ease=.010,waist=.07)|k
def jeans(col='#33455f',**k):return dict(col=col,ease=.008,waist=.07,weave='denim',backpocket=1,knit=.5)|k
BOWL=[33,31,24,8,-8,-10,-26,-34,-38]
CAST=[
 # men
 dict(id='student',sex='m',age=20,stature=1.74,weight=.40,muscle=.5,height=.55,seed=3,shape=A|{'head/head-oval':.3},beard=.3,
  hair=crop(len=.066,side=.026,sweep=.9,lift=.32,line=BOWL,n=720,fringe=1),top=tee('#94a097',pattern='plain',mel=.10),bottom=jeans('#353f4d'),shoes=('shoes05',)),
 dict(id='courier',sex='m',age=27,stature=1.70,weight=.44,muscle=.62,height=.45,seed=23,tone=[.43,.262,.165],shape=A|{'head/head-square':.25},
  hair=crop(len=.036,side=.014,sweep=.3),top=polo('#c8661c',collar='#3a3d42',sleeve=.21,pipe='#ffffff'),bottom=slacks('#33373d',stripe='#c8661c',elastic=1),shoes=('shoes02',)),
 dict(id='office',sex='m',age=33,stature=1.72,weight=.52,muscle=.45,height=.5,seed=31,shape=A|{'head/head-oval':.4},glasses='culturalibre_doc_ock_glasses' if 0 else None,
  hair=dict(style='back',col='#1c1816',len=.085,side=.022,n=560,w=.014,seg=4,part=.035,mix=.02,line=[41,39,27,8,-6,-4,-22,-32,-36]),
  top=shirt('#c9d8e6',tuck=1,sleeve=.215),bottom=slacks('#2b303a',belt='#1e1a18',crease=1),shoes=('shoes01',dict(dye='#1b1a1b',contrast=.5))),
 dict(id='dad',sex='m',age=42,stature=1.70,weight=.62,muscle=.5,height=.5,seed=11,shape=A|{'head/head-round':.35},
  hair=crop(mix=.05),top=polo('#3f5f7a',pattern='stripe',col2='#dfe3e2',w=.05,duty=.3,collar='#2c445a'),bottom=slacks('#4b4a45',backpocket=1),shoes=('shoes05',)),
 dict(id='guard',simas='office',sex='m',age=46,stature=1.70,weight=.52,muscle=.45,height=.5,seed=41,tone=[.44,.27,.172],shape=A|{'head/head-square':.35},
  hair=crop('#26211e',len=.034,side=.014,mix=.14,sweep=.3),top=shirt('#8fb0cf',type='guard',pocket=1,tuck=1,button='#c7d3de'),bottom=slacks('#1f2737',belt='#15171b',crease=1),shoes=('shoes01',dict(dye='#1b1a1b',contrast=.5))),
 dict(id='shop',sex='m',age=54,stature=1.66,weight=.76,muscle=.45,height=.42,seed=47,tone=[.45,.28,.18],shape=A|{'head/head-fat-incr':.3},
  hair=crop('#231e1b',len=.032,side=.014,mix=.16,line=[52,54,40,12,-4,-4,-22,-32,-36]),top=tee('#8d8a7d',pattern='plain',hem=-.13,mel=.12),bottom=slacks('#6a6250',end=.50,ease=.022,elastic=1),shoes=('slippers',dict(col='#31405a'))),
 dict(id='retiree',sex='m',age=68,stature=1.66,weight=.54,muscle=.42,height=.45,seed=53,tone=[.47,.297,.195],stoop=.02,shape=A,glasses='spamrakuen_sagerfrogs_glasses_02',frame='#2a2523',
  hair=crop('#4a4642',n=680,w=.018,len=.046,side=.02,mix=.62,grey='#c9c6c0',scalp=.72,low=3,sweep=.7,line=[54,56,42,12,-4,-4,-22,-32,-36]),top=shirt('#cfc8b2',pattern='check',col2='#8b9a92',w=.024,pocket=1),bottom=slacks('#5d5a50',crease=1),shoes=('shoes02',)),
 dict(id='grandpa',sex='m',age=79,stature=1.61,weight=.36,muscle=.35,height=.4,seed=59,tone=[.45,.285,.185],stoop=.06,shape=A,
  hair=crop('#a9a59e',len=.036,side=.018,mix=.8,grey='#dedbd5',scalp=.6,low=1,n=620,w=.021,line=[60,62,48,16,-2,-4,-22,-32,-36]),top=shirt('#b9c3c4',hem=-.15,ease=.032),bottom=slacks('#3f444b',ease=.02),shoes=('shoes01',dict(dye='#3a2f29',contrast=.5))),
 # women
 dict(id='teashop',sex='f',age=21,stature=1.60,weight=.40,muscle=.45,height=.5,seed=61,shape=A|{'head/head-oval':.3},lips=.5,
  hair=dict(style='tail',full=.7,col='#2a1d17',len=.3,n=430,w=.016,seg=5,tail=.25,tie=(0,.035,-.118),line=[44,41,30,10,-4,-2,-18,-28,-32]),top=tee('#d9b9a6',ease=.026),bottom=jeans('#5b7390',ease=.012),shoes=('shoes04',)),
 dict(id='jogger',sex='f',age=29,stature=1.63,weight=.38,muscle=.58,height=.55,seed=67,shape=A,
  hair=dict(style='tail',full=.7,col='#1c1614',len=.3,n=430,w=.016,seg=5,tail=.23,tie=(0,.055,-.11),line=[46,43,31,10,-4,-2,-18,-28,-32]),top=tee('#3d8c89',ease=.016,hem=-.09,pattern='plain'),bottom=slacks('#24272e',ease=.005,stripe='#8fa3a8',elastic=1),shoes=('shoes05',)),
 dict(id='teacher',sex='f',age=32,stature=1.62,weight=.44,muscle=.45,height=.52,seed=71,shape=A,lips=.45,glasses='toigo_round_glasses_leopard' if 0 else 'spamrakuen_sagerfrogs_glasses_01',frame='#3a2f2a',
  hair=dict(style='long',full=.62,col='#211813',len=.27,n=430,w=.019,seg=6,part=.030,under=1,line=[46,42,30,10,-6,-4,-20,-30,-34]),top=shirt('#e8e2d6',type='blouse',hem=-.10,v=.10,vw=.040),bottom=slacks('#4b5566',ease=.016,crease=1),shoes=('toigo_flats',dict(dye='#2c2724',contrast=.12))),
 dict(id='mum',sex='f',age=37,stature=1.60,weight=.50,muscle=.42,height=.48,seed=73,shape=A|{'head/head-round':.3},lips=.3,
  hair=dict(style='bob',full=.62,col='#1f1714',len=.19,n=430,w=.018,seg=5,part=-.032,under=1,line=[46,42,30,10,-6,-4,-20,-30,-34]),top=tee('#e4e2dc',pattern='stripe',col2='#33445c',w=.020,duty=.35,ease=.026),bottom=jeans('#31405a',ease=.012),shoes=('shoes04',)),
 dict(id='dance',sex='f',age=45,stature=1.61,weight=.46,muscle=.52,height=.5,seed=79,shape=A,lips=.4,
  hair=dict(style='bun',full=.7,col='#1f1715',len=.2,n=430,w=.016,seg=5,tie=(0,.045,-.112),line=[46,43,31,10,-4,-2,-18,-28,-32]),top=tee('#8c3b4c',ease=.022),bottom=slacks('#1e2026',ease=.022,elastic=1),shoes=('toigo_mj_cloth_shoes',dict(dye='#26252c',contrast=.4))),
 dict(id='auntie',sex='f',age=57,stature=1.56,weight=.64,muscle=.42,height=.42,seed=83,tone=[.50,.325,.222],shape=A|{'head/head-round':.3},
  hair=dict(style='perm',full=.35,col='#2a211d',len=.064,n=470,w=.018,seg=4,mix=.12,curl=1.,line=[44,41,29,9,-6,-4,-20,-30,-34]),top=shirt('#5d4a63',type='blouse',pattern='floral',cols=['#c98a92','#d9b38a','#8fa98c','#5f7a62'],hem=-.14,ease=.034,v=.07),bottom=slacks('#2c2c33',ease=.02,elastic=1),shoes=('toigo_mj_cloth_shoes',dict(dye='#26252c',contrast=.4))),
 dict(id='granny',sex='f',age=70,stature=1.53,weight=.58,muscle=.4,height=.4,seed=89,tone=[.48,.315,.218],stoop=.03,shape=A,
  hair=dict(style='perm',full=.35,col='#55504b',len=.058,n=470,w=.017,seg=4,mix=.6,grey='#c5c1ba',curl=1.,scalp=.8,line=[46,43,30,9,-6,-4,-20,-30,-34]),top=shirt('#7f8f86',type='blouse',pattern='floral',cols=['#d8cdb4','#b0695f','#e2d9c8','#4f6657'],hem=-.14,ease=.034,v=.06),bottom=slacks('#3a3338',ease=.024,elastic=1),shoes=('toigo_mj_cloth_shoes',dict(dye='#26252c',contrast=.4))),
 dict(id='nainai',sex='f',age=80,stature=1.48,weight=.42,muscle=.35,height=.35,seed=97,tone=[.46,.30,.205],stoop=.075,shape=A,
  hair=dict(style='bob',full=.62,col='#8f8b85',len=.13,n=430,w=.018,seg=4,part=.030,under=1,mix=.75,grey='#dcd9d3',scalp=.6,line=[48,45,31,9,-6,-4,-20,-30,-34]),top=shirt('#8a6f7c',type='blouse',hem=-.15,ease=.034,v=.05,sleeve=.50,sease=.02),bottom=slacks('#45464d',ease=.026,elastic=1),shoes=('toigo_mj_cloth_shoes',dict(dye='#26252c',contrast=.4))),
 dict(id='cleaner',sex='f',age=55,stature=1.57,weight=.52,muscle=.5,height=.44,seed=101,tone=[.45,.285,.185],shape=A,
  hair=dict(style='bun',full=.7,col='#2b2320',len=.2,n=300,w=.016,seg=5,mix=.15,tie=(0,-.01,-.115),line=[44,41,30,10,-4,-2,-18,-28,-32]),hat=dict(col='#d2b477',straw=1,brim=.095,ribbon='#4a5a52'),
  top=shirt('#d7702a',hem=-.15,ease=.036,sleeve=.50,sease=.022,pocket=1,band='#d9dad2'),bottom=slacks('#3a4250',ease=.022),shoes=('shoes01',dict(dye='#3b3f46',contrast=.5))),
 # children, in school tracksuits and day clothes
 dict(id='boy',sex='m',age=10.5,stature=1.42,weight=.50,muscle=.45,height=.5,seed=103,pupil=1,tone=[.53,.345,.235],shape=A,beard=0,
  hair=crop(len=.055,side=.022,line=BOWL,sweep=.4,fringe=1),top=polo('#e8e9e6',collar='#2f4f86',hem=-.10,ease=.026),bottom=slacks('#2b4272',stripe='#f0f0ec',elastic=1,ease=.018),shoes=('shoes05',)),
 dict(id='girl',sex='f',age=10,stature=1.40,weight=.44,muscle=.42,height=.5,seed=107,pupil=1,tone=[.57,.38,.265],shape=A,
  hair=dict(style='tail',full=.7,col='#1d1613',len=.3,n=430,w=.015,seg=5,tail=.2,tie=(0,.05,-.112),line=[44,41,30,10,-4,-2,-18,-28,-32]),top=track('#e6e8e8',yoke='#2f4f86',yokey=.10,stripe='#2f4f86',pipe='#2f4f86'),bottom=slacks('#2b4272',stripe='#f0f0ec',elastic=1,ease=.018),shoes=('shoes05',)),
 dict(id='teen',sex='m',age=15,stature=1.66,weight=.38,muscle=.45,height=.5,seed=109,pupil=1,tone=[.51,.33,.22],shape=A,beard=0,glasses='spamrakuen_sagerfrogs_glasses_01',frame='#1d1d20',
  hair=crop(len=.06,side=.026,line=BOWL,sweep=.7,fringe=1),top=track('#e6e8e8',yoke='#2f4f86',yokey=.10,stripe='#2f4f86',pipe='#2f4f86'),bottom=slacks('#2b4272',stripe='#f0f0ec',elastic=1,ease=.018),shoes=('shoes05',)),
]
for c in CAST:
    if c.get('glasses') is None:c.pop('glasses',None)
