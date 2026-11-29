"""Prepare missing dynamic-display and surface-mask art from existing Pawradise assets.
No catalogue changes, save migration or runtime activation.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops
import numpy as np
import hashlib, json

BASE=Path("assets/visual/staging/2026-11-27-b/room/shells")
BOARD=Path("assets/visual/painted/home/furniture/board.webp")
OUT=Path("assets/visual/staging/2026-11-29-interactive-room")
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def load(p,digest,size):
    raw=p.read_bytes()
    blob=hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()
    if digest.startswith('git:'):
        assert blob==digest[4:], (str(p),blob)
    else:
        assert sha(p)==digest, f"Unexpected source bytes: {p}"
    im=Image.open(p).convert("RGBA")
    assert im.size==size, (p,im.size)
    return im
def write(im,name,source,notes,records):
    p=OUT/name
    im.save(p,lossless=True,method=6)
    with Image.open(p) as f:
        assert f.mode=="RGBA" and f.size==im.size and f.getchannel("A").getextrema()==(0,255)
    records.append(dict(file=name,size=list(im.size),sha256=sha(p),source=str(source),source_sha256=sha(source),status="candidate; visual and runtime acceptance outstanding",note=notes))
def blank_board(im):
    # Preserve the hand-painted frame. Compose an empty content surface from
    # an unobstructed cork sample in the same existing picture.
    T=np.asarray(im.crop((259,42,355,121)).convert("RGB")).astype(float)
    th,tw=T.shape[:2];w,h=426,305
    acc=np.zeros((h,w,3));weights=np.zeros((h,w))
    rng=np.random.default_rng(2911);stepx=tw-18;stepy=th-18
    gy=np.minimum(np.arange(th)+1,th-np.arange(th))
    gx=np.minimum(np.arange(tw)+1,tw-np.arange(tw))
    mask=np.minimum(1,gy/18)[:,None]*np.minimum(1,gx/18)[None,:]
    for y in range(-stepy,h,stepy):
        for x in range(-stepx,w,stepx):
            t=T.copy()
            if rng.integers(2):t=t[:,::-1]
            if rng.integers(2):t=t[::-1]
            x0=max(0,x);x1=min(w,x+tw);y0=max(0,y);y1=min(h,y+th)
            if x0>=x1 or y0>=y1:continue
            sl=(slice(y0-y,y1-y),slice(x0-x,x1-x));m=mask[sl]
            acc[y0:y1,x0:x1]+=t[sl]*m[:,:,None];weights[y0:y1,x0:x1]+=m
    assert weights.min()>0
    c=acc/weights[:,:,None]
    yy,xx=np.mgrid[0:h,0:w]
    dist=np.minimum.reduce([xx,w-1-xx,yy,h-1-yy])
    c*= (1-.22*np.exp(-dist/8))[:,:,None]
    im.alpha_composite(Image.fromarray(np.clip(c,0,255).astype("uint8")).convert("RGBA"),(36,36))
    return im
def mask_image(im,polygons,holes=()):
    scale=4;w,h=im.size
    m=Image.new("L",(w*scale,h*scale));d=ImageDraw.Draw(m)
    for p in polygons:d.polygon([(x*scale,y*scale) for x,y in p],fill=255)
    for p in holes:d.polygon([(x*scale,y*scale) for x,y in p],fill=0)
    a=m.resize(im.size,Image.Resampling.LANCZOS)
    # The finish mask carries geometric coverage, not the source\u2019s opacity.
    # The source is composited separately at render time. Limit the mask to
    # visible source pixels without multiplying source alpha a second time.
    source_alpha=im.getchannel("A")
    support=source_alpha.point(lambda value:255 if value>=128 else 0)
    a=ImageChops.multiply(a,support)
    out=Image.new("RGBA",im.size,(255,255,255,0));out.putalpha(a)
    solid=a.histogram()[255]
    assert w*h*.01<solid<w*h*.9, (im.size,source_alpha.getextrema(),solid)
    return out
def main():
    OUT.mkdir(parents=True,exist_ok=True);rec=[]
    b=load(BOARD,"4f9104b723ddeb70d709a3f7b127444e40c32c561bdbfd5211f9131b0bf1dd37",(497,377))
    write(blank_board(b),"blank-cork-board.webp",BOARD,"Empty dynamic notice/memory content surface: interior rectangle [36,36,462,341]. Retain original decorated board unless editor supports dynamic items.",rec)
    # Pixel-space candidate traces on the exact staged shell files.
    # These masks are not walkability polygons or replacement floor art.
    # The solid floor / baseboard boundary is slightly inset to preserve trim.
    specs=[
      ("starter","1e35109dc36a9a447226bb7c567310168f898c47cbe912940e1d2d505259a343",(421,466),[(218,213),(30,344),(208,435),(389,314)]),
      ("side-extension","2bff13322f8be086acd26c8b64008d3d4a24e637a0e45d927a243c277ebc3a86",(677,516),[(459,215),(32,357),(201,484),(647,334)]),
      ("l-shaped-extension","3d5739d3adebd4d35496992ab7452b07e0268b70c91ae788ba1328b7c8745a5d",(690,522),[(386,213),(32,391),(188,489),(379,381),(500,455),(654,358)]),
      ("balcony","d5950d42896ac362a768f99aee87d039fc8ef586458be4e8f609d63fbb8bdd16",(492,430),[(292,181),(34,293),(221,393),(254,374),(254,280),(272,266),(286,277),(286,303),(434,240)])
    ]
    for name,digest,size,poly in specs:
        p=BASE/(name+".webp");im=load(p,digest,size)
        write(mask_image(im,[poly]),name+"-floor-mask.webp",p,"Candidate visible floor finish mask, preserve wall/trim and front occlusion; trace must be checked against native rendered shell.",rec)
    p=BASE/"starter.webp";im=load(p,specs[0][1],specs[0][2])
    # Right wall panel does not include timber uprights or baseboards.
    write(mask_image(im,[[(223,43),(389,135),(389,302),(223,199)]]),"starter-right-wall-mask.webp",p,"Candidate paintable right wall surface; preserve beams and skirting.",rec)
    (OUT/"manifest.json").write_text(json.dumps(rec,indent=2)+"\n")
if __name__=="__main__":main()
