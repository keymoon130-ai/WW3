from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
import numpy as np
np.random.seed(3); F='C:/Windows/Fonts/'; W=1920
bars=[(128,128,128),(122,113,0),(0,108,122),(0,100,0),(128,18,124),(130,14,0),(0,0,122)]
def text(T,font,idx,px,sc,sx=1.0,bold=0):
    f=ImageFont.truetype(F+font,px,index=idx); im=Image.new('L',(int(f.getlength(T))+8,px+8),0); d=ImageDraw.Draw(im); d.fontmode='1'
    d.text((2,3),T,font=f,fill=255)
    if bold: im=ImageChops.lighter(im,ImageChops.offset(im,1,0))
    im=im.crop(im.getbbox()); return im.resize((int(im.width*sc*sx),im.height*sc),Image.NEAREST)
def put(g,t,x,y):
    H=g.shape[0]; lay=Image.new('L',(W,H),0); lay.paste(t,(x,y)); a=np.asarray(lay.filter(ImageFilter.GaussianBlur(.7))).astype(float)/255
    for ch,o in ((0,1),(1,0),(2,-1)):
        m=np.roll(a,o,1); m[:,:2]=0; m[:,-2:]=a[:,-2:]; g[...,ch]=g[...,ch]*(1-m)+[228,226,214][ch]*m
def finish(g):
    H=g.shape[0]; g*=np.where(np.arange(H)%4==0,.92,1)[:,None,None]; g+=np.random.normal(0,2,(H,W,1)); return Image.fromarray(g.clip(0,255).astype('uint8'))
T='종로구 주민 여러분, 가능한 빨리 가까운 지하철역으로 이동하십시오. 대피소에 반입'
opts=[('1  굴림체','gulim.ttc',1,1.0,0),('2  돋움체 굵게','gulim.ttc',3,1.0,1),('3  바탕체','batang.ttc',1,1.0,0),('4  궁서체','batang.ttc',3,1.0,0),('5  돋움체 가로로 늘림','gulim.ttc',3,1.25,1)]
outs=[]
for n,(name,f,i,sx,b) in enumerate(opts[4:]):
    H=1080; im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im)
    low=[(0,0,122),(14,14,14),(128,18,124),(14,14,14),(0,108,122),(14,14,14),(128,128,128)]
    for k in range(7): x0,x1=k*W//7,(k+1)*W//7; d.rectangle([x0,0,x1,690],fill=bars[k]); d.rectangle([x0,690,x1,770],fill=low[k])
    d.rectangle([0,770,W,H],fill=(6,6,6))
    for k in range(8): d.rectangle([k*140,900,(k+1)*140,1000],fill=(18+k*17,)*3)
    d.rectangle([0,772,W,780],fill=(140,140,128)); d.rectangle([0,781,W,880],fill=(8,8,8)); d.rectangle([0,881,W,889],fill=(140,140,128))
    t=text('긴급 재난 방송',f,i,16,8,sx,b); x=(W-t.width)//2; d.rectangle([x-60,300,x+t.width+60,300+t.height+70],fill=(8,8,8))
    g=np.asarray(im).astype(float).copy(); put(g,t,x,335); s=text(T,f,i,16,4,1.0,1); put(g,s,90,831-s.height//2)
    v=np.clip(np.minimum(np.arange(H)/170,(H-np.arange(H))/110),0,1); g*=(.12+.88*v)[:,None,None]
    out=finish(g); out.save(f'intro-final.png'); outs.append(out)

