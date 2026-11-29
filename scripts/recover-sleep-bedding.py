"""Extract bedding foreground candidates from exact existing painted furniture."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops
import hashlib, json
BASE=Path("assets/visual/staging/2026-11-27-b/room/furniture")
OUT=Path("assets/visual/staging/2026-11-29-sleep-bedding")
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def blob(p):
    b=p.read_bytes()
    return hashlib.sha1(b"blob "+str(len(b)).encode()+bytes([0])+b).hexdigest()
def main():
    OUT.mkdir(parents=True, exist_ok=True); records=[]
    # Normalized traces of the existing blanket, not new furniture artwork.
    specs=[
        ("futon","eb43b1eaee1319f974bae992f5ab6e8e72adbee6",353,288,[(65,96),(85,95),(120,104),(167,111),(205,120),(244,131),(282,147),(265,181),(249,210),(230,247),(202,258),(169,255),(132,244),(89,232),(49,221),(12,208),(7,197),(18,174),(36,144),(50,121)]),
        ("single-bed","0e8bd73b1a05a18862837488816d81a75d4ef5d1",382,303,[(40,140),(70,127),(104,119),(134,116),(171,121),(207,131),(245,149),(263,164),(253,192),(237,221),(213,241),(181,246),(146,235),(111,224),(72,207),(38,188),(26,168)])
    ]
    for name,pin,rw,rh,poly in specs:
        p=BASE/(name+".webp"); assert blob(p)==pin,(p,blob(p))
        im=Image.open(p).convert("RGBA"); w,h=im.size
        mask=Image.new("L",(w*4,h*4));d=ImageDraw.Draw(mask)
        d.polygon([(round(x/rw*w*4),round(y/rh*h*4)) for x,y in poly],fill=255)
        mask=mask.resize((w,h),Image.Resampling.LANCZOS)
        alpha=ImageChops.multiply(mask,im.getchannel("A"))
        im.putalpha(alpha)
        assert alpha.getextrema()[0]==0 and alpha.getextrema()[1]>=245
        dst=OUT/(name+"-blanket-foreground.webp")
        im.save(dst,lossless=True,method=6)
        records.append(dict(file=dst.name,source=str(p),source_git_blob=pin,source_sha256=sha(p),sha256=sha(dst),size=[w,h],status="candidate; confirm exact blanket edges, head anchor and occlusion in actual room"))
    (OUT/"manifest.json").write_text(json.dumps(records,indent=2)+"\n")
if __name__=="__main__":main()
