"""Random-access neural compression of one scanned material.

  python tools/ntc/train.py SRC_DIR NAME OUT.ntc [--size 4096] [--minutes 8]

Eight channels (albedo, height, normal xy, roughness, occlusion) are fitted
together. A mip level has two grids of 4-bit latents. The sharpest level (two
in an 8K scan) has them at a quarter and an eighth of its size, 1.25 bits a
texel. It is only seen from under a metre. The levels below have a half and a
quarter, 5 bits. Two small networks per material, one for each kind, turn the
latents around a texel into its eight values. A 128 texel page decodes on its
own, so the ride fetches and decodes the pages on screen and nothing else.
The idea follows Vaidyanathan et al., Random-Access Neural Compression of
Material Textures (2023). Network, grids and file format here are our own.
"""
import argparse,glob,json,struct,sys,time
import numpy as np,torch
import torch.nn.functional as F
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
PAGE,CH,IN,WIDTH=128,4,32,32

def load(folder,name,size):
    def read(tag,mode):
        f=[p for p in glob.glob(f'{folder}/{name}_{tag}.*')][0]
        im=Image.open(f)
        if mode=='L' and im.mode.startswith('I'):
            a=np.asarray(im,np.float32);a=a/65535
        else:
            a=np.asarray(im.convert(mode),np.float32)/255
        if a.shape[0]!=size:
            k=a.shape[0]//size
            assert a.shape[0]==size*k and a.shape[0]==a.shape[1],a.shape
            a=a.reshape(size,k,size,k,-1).mean((1,3)).squeeze()
        return a
    d,n,arm,h=read('diff','RGB'),read('nor','RGB'),read('arm','RGB'),read('disp','L')
    if h.ndim==3:h=h[...,0]
    lo,hi=np.percentile(h[::4,::4],[.1,99.9]);h=np.clip((h-lo)/max(hi-lo,1e-5),0,1).astype(np.float32)
    lin=np.where(d<.04045,d/12.92,((d+.055)/1.055)**2.4)
    # linear albedo, height, normal xy in -1..1, roughness, occlusion
    return torch.from_numpy(np.concatenate([lin,h[...,None],n[...,:2]*2-1,arm[...,1:2],arm[...,:1]],-1).transpose(2,0,1).copy())

def down(x):
    """Halve. Slopes lost by averaging normals come back as roughness."""
    y=F.avg_pool2d(x[None],2)[0]
    spread=(F.avg_pool2d((x[4:6]**2)[None],2)[0]-y[4:6]**2).clamp(min=0).sum(0)
    y[6]=(y[6]**4+.5*spread).clamp(0,1)**.25
    return y
enc=lambda x:torch.cat([x[:3].clamp(0,1).sqrt(),x[3:4],x[4:6]*.5+.5,x[6:]])   # what the atlas stores

def basis(t,k,n,lead=None):
    """Main directions of the k x k blocks of a level, as a convolution."""
    c,s,_=t.shape;y=torch.randint(0,s-k,(12000,));x=torch.randint(0,s-k,(12000,));r=torch.arange(k)
    b=t[:,(y[:,None]+r)[:,:,None],(x[:,None]+r)[:,None]].permute(1,0,2,3).reshape(-1,c*k*k)
    if lead is not None:                    # leave out what the fine grid already carries
        fine=b@lead.T;b=b-fine@torch.linalg.lstsq(fine,b).solution
    _,_,v=torch.linalg.svd(b-b.mean(0),full_matrices=False);v=v[:n]
    return v/((b@v.T).std(0)[:,None]*5+1e-6)
class Encoder(torch.nn.Module):
    """Writes the latents of any patch. It starts as a projection on the main
    directions of the scan and learns the rest on samples. It then does the
    whole scan in one pass. A few steps on each page follow."""
    def __init__(s,t,k,wide=32):
        super().__init__();C=torch.nn.Conv2d;s.k=k
        s.p=C(8,CH,k,k);s.q=C(8,CH,2*k,2*k);s.a=C(8,wide,k,k);s.b=C(wide,wide,3);s.hi=C(wide,CH,1);s.lo=C(wide,CH,2,2)
        # Without a fixed spread the latents grow to beat the rounding and end
        # up stuck at their two limits.
        s.nh,s.nl=(torch.nn.BatchNorm2d(CH,affine=False,momentum=.03) for _ in range(2))
        with torch.no_grad():
            s.p.weight.copy_(basis(t,k,CH).view(CH,8,k,k));s.q.weight.copy_(basis(t,2*k,CH).view(CH,8,2*k,2*k))
            for l in(s.hi,s.lo):l.weight.mul_(.05);l.bias.zero_()
    def forward(s,x):
        # x has one cell of rim. The grids come out without it.
        k=s.k;y=F.leaky_relu(s.a(x),.1);z=F.leaky_relu(s.b(y),.1)+y[:,:,1:-1,1:-1];x=x[:,:,k:-k,k:-k]
        return s.nh(s.p(x)+s.hi(z))/4.4+.5,s.nl(s.q(x)+s.lo(z))/4.4+.5
soft=lambda v:v.clamp(0,1)+.02*(v-v.detach())   # a way back for values past the end

def axis(k,size=PAGE):
    u=(torch.arange(size)+.5)/k-.5;i=torch.floor(u);return (i.long()+1),u-i
def crop(g,k,x,y):
    """Latents of one page with one more row around it. Scans repeat."""
    n,s=PAGE//k,g.shape[-1];r=torch.arange(-1,n+1)
    return g[:,(y*n+r)[:,None]%s,(x*n+r)[None]%s]
def features(h,l,level,k,size=PAGE):
    b=h.shape[0];(i,fx),(j,gx)=axis(k,size),axis(2*k,size)
    H=[h[:,:,i+a][:,:,:,i+c] for a in(0,1) for c in(0,1)]
    wx=gx.view(1,1,1,-1);wy=gx.view(1,1,-1,1)
    L=(l[:,:,j][:,:,:,j]*(1-wx)+l[:,:,j][:,:,:,j+1]*wx)*(1-wy)+(l[:,:,j+1][:,:,:,j]*(1-wx)+l[:,:,j+1][:,:,:,j+1]*wx)*wy
    one=torch.ones(b,1,size,size);X=lambda f:f.view(1,1,1,-1)*one;Y=lambda f:f.view(1,1,-1,1)*one
    w=2*np.pi;pe=[X(fx)*2-1,Y(fx)*2-1,X(torch.sin(w*fx)),Y(torch.sin(w*fx)),X(torch.cos(w*fx)),Y(torch.cos(w*fx)),
        X(torch.sin(w*gx)),Y(torch.sin(w*gx)),X(torch.cos(w*gx)),Y(torch.cos(w*gx)),(level.view(-1,1,1,1)/8)*one,one]
    return torch.cat([t*2-1 for t in H]+[L*2-1]+pe,1)
class Net(torch.nn.Module):
    def __init__(s):
        super().__init__();s.a=torch.nn.Linear(IN,WIDTH);s.b=torch.nn.Linear(WIDTH,WIDTH);s.c=torch.nn.Linear(WIDTH,8)
    def forward(s,x):
        x=x.permute(0,2,3,1);x=F.leaky_relu(s.a(x),.1);x=F.leaky_relu(s.b(x),.1);return s.c(x).permute(0,3,1,2)
def quant(x):return torch.round(x.clamp(0,1)*15)/15

def main():
    p=argparse.ArgumentParser();p.add_argument('src');p.add_argument('name');p.add_argument('out');p.add_argument('--size',type=int,default=4096)
    p.add_argument('--minutes',type=float,default=8);p.add_argument('--least',type=int,default=900);p.add_argument('--settle',type=float,default=4);p.add_argument('--rounds',type=int,default=8);p.add_argument('--metres',type=float,default=2);p.add_argument('--relief',type=float,default=.01)
    a=p.parse_args();torch.manual_seed(7);torch.set_num_threads(2);torch.set_flush_denormal(True)
    x=load(a.src,a.name,a.size).float();mean=x[:3].mean((1,2)).tolist();rough=float(x[6].mean());open_=float(x[7].mean());mips=[]
    while True:
        mips.append(enc(x))
        if x.shape[-1]==PAGE:break
        x=down(x)
    del x
    # Work in units of one standard deviation times what the eye makes of it,
    # so colour and slope take the latents before noise in the roughness.
    big=torch.cat([mips[min(k,len(mips)-1)].reshape(8,-1)[:,::7] for k in(1,2)],1);mid=big.mean(1);dev=big.std(1)+2e-3;del big
    dev=dev/(torch.tensor([1.5,1.5,1.5,.8,1.,1.,.5,.5])*(dev/dev.mean())**.5)
    for k in range(len(mips)):mips[k]=(mips[k]-mid.view(-1,1,1))/dev.view(-1,1,1)
    rng=np.random.default_rng(5);coarse=2 if a.size>4096 else 1;nets=[];G=[]
    def patch(t,x,y,n):
        r,s=torch.arange(n),t.shape[-1];return t[:,((y+r)%s)[:,None],((x+r)%s)[None]]
    for kind,(k,levels) in enumerate(((4,range(0,coarse)),(2,range(coarse,len(mips))))):
        net,coder=Net(),Encoder(mips[levels[0]],k);opt=torch.optim.Adam([*net.parameters(),*coder.parameters()],3e-3)
        p=np.array([mips[m].shape[-1]**2 for m in levels],float)**.35;p/=p.sum()
        # Patches of 16 cells. The latents carry one cell of rim and the
        # encoder needs more, so a patch is cut five cells wider all round.
        Z,rim,B=16*k,5*k,128//k**2;t0=time.time();step=0;span=a.minutes*60*(.35,.65)[kind]
        while True:
            f=min((time.time()-t0)/span,step/a.least)     # a busy machine takes longer
            if f>=1:break
            lr=min(1,step/50)*(3e-3*(1-f)**1.3+3e-5)
            for g in opt.param_groups:g['lr']=lr
            m=rng.choice(levels,B,p=p);cut=lambda v:int(rng.integers(mips[v].shape[-1]//(2*k)))*2*k
            x=torch.stack([patch(mips[v],cut(v)-rim,cut(v)-rim,Z+2*rim) for v in m])
            h,l=coder(x);h,l=soft(h[:,:,3:-3,3:-3]),soft(l[:,:,1:-1,1:-1])
            if f<.1:hq,lq=h,l
            elif f<.3:hq,lq=h+(torch.rand_like(h)-.5)/15,l+(torch.rand_like(l)-.5)/15
            else:hq,lq=h+(quant(h)-h).detach(),l+(quant(l)-l).detach()
            y=net(features(hq,lq,torch.tensor(m,dtype=torch.float32),k,Z))
            loss=((y-x[:,:,rim:-rim,rim:-rim])**2).mean();opt.zero_grad();loss.backward();opt.step();step+=1
            if step%400==0:print(f'kind {kind} {step} {time.time()-t0:.0f}s loss {loss.item():.4f}',flush=True)
        coder.eval()
        with torch.no_grad():                      # every page in one pass, in strips
            for v in levels:
                t=mips[v];s=t.shape[-1];hs=[];ls=[]
                for y in range(0,s,128):
                    h,l=coder(t[:,(torch.arange(y-k,y+128+k)%s)][:,:,torch.arange(-k,s+k)%s][None]);hs.append(h[0].clamp(0,1));ls.append(l[0].clamp(0,1))
                G.append([torch.cat(hs,1),torch.cat(ls,1)])
        # Then settle the latents of each page against the finished network.
        for q in net.parameters():q.requires_grad_(False)
        nets.append(net)
        todo=[(m,X,Y) for m in levels for Y in range(mips[m].shape[-1]//PAGE) for X in range(mips[m].shape[-1]//PAGE)]
        rng.shuffle(todo);t1=time.time();fixed=0;n=PAGE//k
        for i in range(0,len(todo),4):
            if time.time()-t1>a.settle*60*(.3,.7)[kind]:break
            group=todo[i:i+4];h=torch.stack([crop(G[m][0],k,X,Y) for m,X,Y in group]).requires_grad_();l=torch.stack([crop(G[m][1],2*k,X,Y) for m,X,Y in group]).requires_grad_()
            T=torch.stack([mips[m][:,Y*PAGE:(Y+1)*PAGE,X*PAGE:(X+1)*PAGE] for m,X,Y in group]);level=torch.tensor([float(q[0]) for q in group]);o=torch.optim.Adam([h,l],.015)
            for r in range(a.rounds):
                y=net(features(h+(quant(h)-h).detach(),l+(quant(l)-l).detach(),level,k));loss=((y-T)**2).mean();o.zero_grad();(loss*len(group)).backward()
                for g in(h.grad,l.grad):g[:,:,[0,-1]]=0;g[:,:,:,[0,-1]]=0
                o.step()
            for (m,X,Y),hh,ll in zip(group,h.detach(),l.detach()):
                G[m][0][:,Y*n:Y*n+n,X*n:X*n+n]=hh[:,1:-1,1:-1].clamp(0,1);q=n//2;G[m][1][:,Y*q:Y*q+q,X*q:X*q+q]=ll[:,1:-1,1:-1].clamp(0,1)
            fixed+=len(group)
        print(f'kind {kind}: {step} steps, settled {fixed} of {len(todo)} pages',flush=True)
    # Measure pages as the ride will decode them, in the units it stores.
    report={};D,N=dev.view(-1,1,1),mid.view(-1,1,1)
    with torch.no_grad():
        for m,t in enumerate(mips):
            k=4 if m<coarse else 2;net=nets[m>=coarse];n=t.shape[-1]//PAGE;e=torch.zeros(8);c=0;pages=[(X,Y) for Y in range(n) for X in range(n)]
            if len(pages)>64:pages=[pages[i] for i in rng.choice(len(pages),64,replace=False)]
            for X,Y in pages:
                y=net(features(quant(crop(G[m][0],k,X,Y))[None],quant(crop(G[m][1],2*k,X,Y))[None],torch.tensor([float(m)]),k))[0]*D+N
                y=torch.round(y.clamp(0,1)*255)/255;e+=((y-t[:,Y*PAGE:(Y+1)*PAGE,X*PAGE:(X+1)*PAGE]*D-N)**2).mean((1,2));c+=1
            e/=c;db=lambda v:round(float(-10*torch.log10(v.mean()+1e-9)),1)
            report[m]={'albedo':db(e[:3]),'height':db(e[3:4]),'normal':db(e[4:6]),'rough':db(e[6:7]),'ao':db(e[7:8]),'all':db(e)}
        blob=bytearray()
        for m,t in enumerate(mips):
            k=4 if m<coarse else 2;n=t.shape[-1]//PAGE;g=min(n,k);q=[torch.round(v.clamp(0,1)*15).byte().numpy() for v in G[m]]
            for gy in range(0,n,g):
                for gx in range(0,n,g):
                    for Y in range(gy,gy+g):
                        for X in range(gx,gx+g):
                            for v,r in zip(q,(k,2*k)):
                                s=PAGE//r;v=v[:,Y*s:(Y+1)*s,X*s:(X+1)*s].transpose(1,2,0).reshape(-1);blob+=(v[::2]|v[1::2]<<4).tobytes()
        weights=b''
        for net in nets:
            net.c.weight.mul_(dev[:,None]);net.c.bias.mul_(dev).add_(mid)      # the ride gets stored units
            weights+=b''.join(p.detach().numpy().astype('<f2').tobytes() for l in(net.a,net.b,net.c) for p in(l.weight,l.bias))
    head=json.dumps({'name':a.name,'size':a.size,'levels':len(mips),'coarse':coarse,'metres':a.metres,'relief':a.relief,
        'mean':[round(v,5) for v in mean],'rough':round(rough,4),'open':round(open_,4),'psnr':report,'weights':len(weights)}).encode();head+=b' '*(-len(head)%4)
    with open(a.out,'wb') as f:f.write(b'NTC2'+struct.pack('<I',len(head))+head+weights+blob)
    for m in report:print(m,json.dumps(report[m]))
    print(f'done {len(blob)/2**20:.2f} MB')
if __name__=='__main__':main()
