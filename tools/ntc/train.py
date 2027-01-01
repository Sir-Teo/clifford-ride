"""Random-access neural compression of one scanned material.

  python tools/ntc/train.py SRC_DIR NAME OUT.ntc [--size 4096] [--minutes 8]

Eight channels (albedo, height, normal xy, roughness, occlusion) are fitted
together. Every mip level has two grids of 4-bit latents, at a quarter and an
eighth of its size. One small network per material turns the latents around a
texel into its eight values. Any 128 texel page decodes on its own from about
2.5 kB, so the ride fetches and decodes the pages on screen and nothing else.
The idea follows Vaidyanathan et al., Random-Access Neural Compression of
Material Textures (2023). Network, grids and file format here are our own.
"""
import argparse,glob,json,struct,sys,time
import numpy as np,torch
import torch.nn.functional as F
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
PAGE,GROUP,CH,IN,WIDTH=128,4,4,32,32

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
    def __init__(s,t,wide=32):
        super().__init__();C=torch.nn.Conv2d
        s.p=C(8,CH,4,4);s.q=C(8,CH,8,8);s.a=C(8,wide,4,4);s.b=C(wide,wide,3);s.hi=C(wide,CH,1);s.lo=C(wide,CH,2,2)
        with torch.no_grad():
            s.p.weight.copy_(basis(t,4,CH).view(CH,8,4,4));s.q.weight.copy_(basis(t,8,CH).view(CH,8,8,8))
            s.p.bias.fill_(.5);s.q.bias.fill_(.5)
            for l in(s.hi,s.lo):l.weight.mul_(.05);l.bias.zero_()
    def forward(s,x):
        # x has four texels of rim. The grids come out without it.
        y=F.leaky_relu(s.a(x),.1);z=F.leaky_relu(s.b(y),.1)+y[:,:,1:-1,1:-1];x=x[:,:,4:-4,4:-4]
        return s.p(x)+s.hi(z),s.q(x)+s.lo(z)
soft=lambda v:v.clamp(0,1)+.02*(v-v.detach())   # a way back for values past the end

def axis(k,size=PAGE):
    u=(torch.arange(size)+.5)/k-.5;i=torch.floor(u);return (i.long()+1),u-i
HI,LO=axis(4),axis(8)
def crop(g,k,x,y):
    """Latents of one page with one more row around it. Scans repeat."""
    n,s=PAGE//k,g.shape[-1];r=torch.arange(-1,n+1)
    return g[:,(y*n+r)[:,None]%s,(x*n+r)[None]%s]
def features(h,l,level,size=PAGE):
    b=h.shape[0];(i,fx),(j,gx)=(HI,LO) if size==PAGE else (axis(4,size),axis(8,size))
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
    p.add_argument('--minutes',type=float,default=8);p.add_argument('--settle',type=float,default=4);p.add_argument('--rounds',type=int,default=8);p.add_argument('--metres',type=float,default=2);p.add_argument('--relief',type=float,default=.01)
    a=p.parse_args();torch.manual_seed(7);torch.set_num_threads(2);torch.set_flush_denormal(True)
    x=load(a.src,a.name,a.size).float();mean=x[:3].mean((1,2)).tolist();rough=float(x[6].mean());mips=[]
    while True:
        mips.append(enc(x))
        if x.shape[-1]==PAGE:break
        x=down(x)
    del x
    big=torch.cat([mips[min(k,len(mips)-1)].reshape(8,-1)[:,::7] for k in(0,1)],1);mid=big.mean(1);dev=big.std(1)+1e-3;del big
    norm=lambda v:(v-mid.view(-1,1,1))/dev.view(-1,1,1)
    for k in range(len(mips)):mips[k]=norm(mips[k])
    net,coder=Net(),Encoder(mips[0]);opt=torch.optim.Adam([*net.parameters(),*coder.parameters()],3e-3)
    w=(torch.tensor([1.3,1.3,1.3,.7,1.,1.,.6,.5])*(dev/dev.mean())**.7).view(1,8,1,1)
    p=np.array([t.shape[-1]**2 for t in mips],float)**.35;p/=p.sum();rng=np.random.default_rng(5)
    def patch(t,x,y,n):
        r,s=torch.arange(n),t.shape[-1];return t[:,((y+r)%s)[:,None],((x+r)%s)[None]]
    # Learn on patches of 64 texels. The latents carry one cell of rim, so
    # each patch is cut 20 texels wider on every side.
    Z,rim,B=64,20,8;t0=time.time();step=0;span=a.minutes*60
    while True:
        f=(time.time()-t0)/span
        if f>=1:break
        lr=min(1,step/50)*(4e-3*(1-f)**1.2+5e-5)
        for g in opt.param_groups:g['lr']=lr
        m=rng.choice(len(mips),B,p=p);at=[(int(rng.integers(mips[k].shape[-1]//8))*8,int(rng.integers(mips[k].shape[-1]//8))*8) for k in m]
        x=torch.stack([patch(mips[k],X-rim,Y-rim,Z+2*rim) for k,(X,Y) in zip(m,at)])
        h,_=coder(x[:,:,4:-4,4:-4])
        h=h[:,:,2:-2,2:-2]
        # The coarse grid starts on a multiple of eight, 8 texels out.
        _,l=coder(x[:,:,8:-8,8:-8]);h,l=soft(h),soft(l)
        if f<.1:hq,lq=h,l
        elif f<.35:hq,lq=h+(torch.rand_like(h)-.5)/15,l+(torch.rand_like(l)-.5)/15
        else:hq,lq=h+(quant(h)-h).detach(),l+(quant(l)-l).detach()
        y=net(features(hq,lq,torch.tensor(m,dtype=torch.float32),Z))
        loss=((y-x[:,:,rim:-rim,rim:-rim])**2*w).mean();opt.zero_grad();loss.backward();opt.step();step+=1
        if step%100==0:print(f'{step} {time.time()-t0:.0f}s loss {loss.item():.5f}',flush=True)
    G=[]
    with torch.no_grad():                      # every page in one pass, in strips
        for t in mips:
            s=t.shape[-1];hs=[];ls=[]
            for y in range(0,s,128):
                x=t[:,(torch.arange(y-4,y+128+4)%s)][:,:,torch.arange(-4,s+4)%s][None]
                h,l=coder(x);hs.append(h[0].clamp(0,1));ls.append(l[0].clamp(0,1))
            G.append([torch.cat(hs,1),torch.cat(ls,1)])
    # Then settle the latents of each page against the finished network.
    for q in net.parameters():q.requires_grad_(False)
    todo=[(m,X,Y) for m,t in enumerate(mips) for Y in range(t.shape[-1]//PAGE) for X in range(t.shape[-1]//PAGE)]
    rng.shuffle(todo);t1=time.time();fixed=0
    for i in range(0,len(todo),4):
        if time.time()-t1>a.settle*60:break
        group=todo[i:i+4];h=torch.stack([crop(G[m][0],4,X,Y) for m,X,Y in group]).requires_grad_();l=torch.stack([crop(G[m][1],8,X,Y) for m,X,Y in group]).requires_grad_()
        T=torch.stack([mips[m][:,Y*PAGE:(Y+1)*PAGE,X*PAGE:(X+1)*PAGE] for m,X,Y in group]);level=torch.tensor([float(q[0]) for q in group])
        o=torch.optim.Adam([h,l],.02)
        for k in range(a.rounds):
            y=net(features(h+(quant(h)-h).detach(),l+(quant(l)-l).detach(),level))
            loss=((y-T)**2*w).mean();o.zero_grad();(loss*len(group)).backward()
            h.grad[:,:,[0,-1]]=0;h.grad[:,:,:,[0,-1]]=0;l.grad[:,:,[0,-1]]=0;l.grad[:,:,:,[0,-1]]=0;o.step()
        for (m,X,Y),hh,ll in zip(group,h.detach(),l.detach()):
            G[m][0][:,Y*32:Y*32+32,X*32:X*32+32]=hh[:,1:-1,1:-1].clamp(0,1);G[m][1][:,Y*16:Y*16+16,X*16:X*16+16]=ll[:,1:-1,1:-1].clamp(0,1)
        fixed+=len(group)
    print(f'settled {fixed} of {len(todo)} pages in {time.time()-t1:.0f}s',flush=True)
    # Measure every page as the ride will decode it.
    report={};groups=[]
    with torch.no_grad():
        for m,t in enumerate(mips):
            n=t.shape[-1]//PAGE;e=torch.zeros(8);c=0;pages=[(X,Y) for Y in range(n) for X in range(n)]
            if len(pages)>64:pages=[pages[i] for i in rng.choice(len(pages),64,replace=False)]
            for X,Y in pages:
                y=net(features(quant(crop(G[m][0],4,X,Y))[None],quant(crop(G[m][1],8,X,Y))[None],torch.tensor([float(m)])))[0]*dev.view(-1,1,1)+mid.view(-1,1,1)
                y=torch.round(y.clamp(0,1)*255)/255;e+=((y-t[:,Y*PAGE:(Y+1)*PAGE,X*PAGE:(X+1)*PAGE]*dev.view(-1,1,1)-mid.view(-1,1,1))**2).mean((1,2));c+=1
            e/=c;db=lambda v:round(float(-10*torch.log10(v.mean()+1e-9)),1)
            report[m]={'albedo':db(e[:3]),'height':db(e[3:4]),'normal':db(e[4:6]),'rough':db(e[6:7]),'ao':db(e[7:8]),'all':db(e)}
        offsets=[];blob=bytearray()
        for m,t in enumerate(mips):
            n=t.shape[-1]//PAGE;q=[torch.round(g.clamp(0,1)*15).byte().numpy() for g in G[m]]
            for gy in range(0,n,GROUP):
                for gx in range(0,n,GROUP):
                    offsets.append(len(blob))
                    for Y in range(gy,min(n,gy+GROUP)):
                        for X in range(gx,min(n,gx+GROUP)):
                            for g,k in zip(q,(4,8)):
                                s=PAGE//k;v=g[:,Y*s:(Y+1)*s,X*s:(X+1)*s].transpose(1,2,0).reshape(-1)
                                blob+=(v[::2]|v[1::2]<<4).tobytes()
        net.c.weight.mul_(dev[:,None]);net.c.bias.mul_(dev).add_(mid)   # the ride gets stored units
        weights=b''.join(p.detach().numpy().astype('<f2').tobytes() for l in(net.a,net.b,net.c) for p in(l.weight,l.bias))
    head=json.dumps({'name':a.name,'size':a.size,'page':PAGE,'group':GROUP,'levels':len(mips),'width':WIDTH,'metres':a.metres,'relief':a.relief,
        'mean':[round(v,5) for v in mean],'rough':round(rough,4),'psnr':report,'weights':len(weights)}).encode();head+=b' '*(-len(head)%4)
    with open(a.out,'wb') as f:f.write(b'NTC1'+struct.pack('<I',len(head))+head+weights+blob)
    print(json.dumps(report[0]),json.dumps(report[1]),json.dumps(report[3]),f'{step} steps, {len(blob)/2**20:.2f} MB')
if __name__=='__main__':main()
