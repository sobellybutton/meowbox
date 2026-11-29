"""Recover individual temple art from the existing, checksum-pinned atlas."""
from pathlib import Path
from collections import deque
from PIL import Image
import argparse, hashlib, json

SOURCE=Path("assets/visual/staging/2026-11-27-production-sources/temple-modular-ritual-props.webp")
HASHES={"3297b0d124109d29484ac73c29d3be073bf7dc64db329d20318c1ed164e774d6","e6672b53c14713decb9b76399b193577e268b5b24579d235d654b2c14e6e8a48"}
OUT=Path("assets/visual/staging/2026-11-29-recovered-temple")
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def neighbors(i,w,h):
    x=i%w
    return (j for j in (i-1 if x else -1,i+1 if x<w-1 else -1,i-w,i+w) if 0<=j<w*h)
def extract(im,box):
    crop=im.crop(box).convert("RGBA");w,h=crop.size
    pale=bytearray(min(r,g,b)>218 and max(r,g,b)-min(r,g,b)<30 for r,g,b,a in crop.getdata())
    seen=bytearray(w*h);q=deque()
    for i in list(range(w))+list(range((h-1)*w,h*w))+list(range(0,w*h,w))+list(range(w-1,w*h,w)):
        if pale[i] and not seen[i]:seen[i]=1;q.append(i)
    while q:
        i=q.popleft()
        for j in neighbors(i,w,h):
            if pale[j] and not seen[j]:seen[j]=1;q.append(j)
    visited=bytearray(w*h);biggest=[]
    for i in range(w*h):
        if seen[i] or visited[i]:continue
        group=[];q.append(i);visited[i]=1
        while q:
            j=q.popleft();group.append(j)
            for k in neighbors(j,w,h):
                if not seen[k] and not visited[k]:visited[k]=1;q.append(k)
        if len(group)>len(biggest):biggest=group
    alpha=bytearray(w*h)
    for i in biggest:alpha[i]=255
    crop.putalpha(Image.frombytes("L",(w,h),bytes(alpha)))
    return crop.crop(crop.getbbox())
def main():
    p=argparse.ArgumentParser();p.add_argument("--source",type=Path,default=SOURCE);p.add_argument("--out",type=Path,default=OUT);args=p.parse_args()
    h=digest(args.source)
    if h not in HASHES:raise SystemExit("Unrecognized source hash: "+h)
    im=Image.open(args.source).convert("RGB")
    assert im.size==(1536,1024)
    # The neighboring atlas bouquet overlaps the lower stone edge. Exclude it.
    specs=[("guanyin-altar-module",(0,0,685,575),"Static shrine; baked incense burner and lanterns must not be duplicated."),("incense-supply-counter",(673,35,1066,440),"Static supply counter; mask or use separate dynamic incense stock at runtime.")]
    args.out.mkdir(parents=True,exist_ok=True);records=[]
    for name,box,note in specs:
        out=args.out/(name+".webp");item=extract(im,box)
        assert item.getchannel("A").getextrema()==(0,255) and item.width>300 and item.height>300
        item.save(out,lossless=True,method=6)
        with Image.open(out) as saved:assert saved.size==item.size and saved.mode=="RGBA"
        records.append({"file":out.name,"source_sha256":h,"crop":list(box),"size":list(item.size),"sha256":digest(out),"status":"staging candidate; gameplay acceptance outstanding","note":note})
    (args.out/"manifest.json").write_text(json.dumps(records,indent=2)+"\n")
if __name__=="__main__":main()
