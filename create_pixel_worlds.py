"""Produces five deterministic 2D pixel-art parallax matte paintings and 16px tilesets.
All imagery drawn at native 480x270 or 16x16: no external art dependencies.
"""
from PIL import Image, ImageDraw
from pathlib import Path
import math,random
root=Path(__file__).parent
bgs=root/'assets/backgrounds'; tiles=root/'assets/tilesets'
bgs.mkdir(exist_ok=True,parents=True);tiles.mkdir(exist_ok=True,parents=True)
S=2; W=480;H=270
palettes={
'pueblo':['#071c31','#133e4c','#235d55','#38825e','#63a674','#b0c582','#e5c574'],
'colmado':['#15182c','#30283a','#594351','#775951','#a77958','#d29b68','#ffce84'],
'monte':['#081b29','#103833','#195046','#28674b','#3e8053','#69a666','#b9cb79'],
'rio':['#102940','#155466','#297778','#348b7d','#5cae8a','#8dc19c','#bbd9bc'],
'montana':['#12182e','#2e3658','#424e71','#667997','#819bb2','#a7b6bf','#e3d8bc']
}

def seed(i):return random.Random(800+i)

def leaf_blob(d,x,y,r,p,rng,light=False):
    # Tiny squared clusters forming actual sprite-like bush silhouettes.
    darkest,deep,mid,hi=p
    for _ in range(int(r*r*.17)):
        xx=x+rng.randrange(-r,r+1); yy=y+rng.randrange(-r//2,r//2+1)
        if (xx-x)**2/(r*r)+(yy-y)**2/(max(1,r/2)**2)>1.2:continue
        n=rng.random(); c=hi if n>.91 and light else (mid if n>.58 else deep if n>.19 else darkest)
        s=rng.choice([2,3,4,5,6]); d.rectangle((xx,yy,xx+s,yy+s-1),fill=c)
    for _ in range(max(2,r//3)):
        xx=x+rng.randrange(-r,r+1);yy=y+rng.randrange(-r//2,r//3+1)
        d.line((xx,yy,xx+rng.randint(2,5),yy),fill=hi if light else mid,width=1)

def mountain(d,rng,scale,baseY,color,light):
    x=-50
    while x<W+75:
        w=rng.randint(int(90*scale),int(170*scale));h=rng.randint(int(55*scale),int(120*scale))
        d.polygon([(x,baseY),(x+w*.52,baseY-h),(x+w,baseY)],fill=color)
        d.polygon([(x+w*.52,baseY-h),(x+w*.4,baseY-h*.66),(x+w*.57,baseY-h*.73),(x+w*.67,baseY-h*.53)],fill=light)
        x+=int(w*.71)

def tree(d,rng,x,y,scale,cols,leaves=True):
    tr=max(3,int(8*scale)); height=int(85*scale); top=y-height
    d.polygon([(x-tr,y),(x-tr//2,top+16),(x-23*scale,top+10),(x-27*scale,top-6),(x-16*scale,top+5),(x,top+24),(x+9*scale,top-4),(x+24*scale,top-13),(x+23*scale,top+1),(x+tr//2,top+31),(x+tr,y)],fill=cols[0])
    d.line((x-tr//3,y-8,x-1,top+26),fill=cols[1],width=max(1,int(2*scale)))
    d.line((x+tr//3,y-22,x+tr//3,top+37),fill=cols[2],width=1)
    if leaves:
        for ox,oy,rad in [(-26,-20,33),(0,-37,39),(30,-25,34),(-4,-18,40)]:
            leaf_blob(d,int(x+ox*scale),int(top+oy*scale),int(rad*scale),cols[3:],rng,True)

def draw_backdrop(key,idx):
    rng=seed(idx)
    pal=palettes[key]
    im=Image.new('RGB',(W,H),pal[0]);d=ImageDraw.Draw(im)
    if key=='colmado':
        for y in range(H):
            d.line((0,y,W,y),fill=pal[2] if y<35 else pal[1] if y<H-34 else '#302c39')
        for x in range(0,W,12):d.line((x,25,x,H-26),fill='#433544',width=1)
        d.rectangle((0,4,W,17),fill='#211a2b');d.rectangle((0,17,W,21),fill='#795747')
        # Fluorescent lights
        for x in range(55,480,180):
            d.rectangle((x,21,x+89,27),fill='#291c31');d.rectangle((x+5,22,x+84,24),fill='#e5cf9a')
        for a in range(0,480,114):
            d.rectangle((a,67,a+106,239),fill='#221e30',outline='#aa7154',width=3)
            for shelf_y in (102,141,181,218):
                d.rectangle((a+7,shelf_y,a+98,shelf_y+5),fill='#b57b51')
                for j in range(9):
                    x=a+11+j*10
                    col=['#d88869','#e5c47a','#5eaa92','#8cb2ae','#dd555c','#795ba2'][rng.randrange(6)]
                    ht=rng.randint(12,25)
                    d.rectangle((x,shelf_y-ht,x+6,shelf_y),fill=col,outline='#2e2738')
                    d.rectangle((x+2,shelf_y-ht+2,x+3,shelf_y-ht+5),fill='#dfedc7')
        d.rectangle((10,226,470,270),fill='#7a5f60');
        for x in range(0,W,24):d.line((x,227,x,H),fill='#57404d',width=1)
        for y in range(227,H,16):d.line((0,y,W,y),fill='#b08970',width=1)
        # neon band
        d.rectangle((211,31,305,63),fill='#251e35',outline='#c6855c',width=3)
        d.rectangle((217,38,300,41),fill='#f2db8a');d.rectangle((219,47,295,49),fill='#9ac7b1')
    else:
        # chunky banded sky haze
        for y in range(H):
            f=y/H; c=pal[max(0,min(len(pal)-1,int(f*6.0)))]
            d.line((0,y,W,y),fill=c)
        if key=='pueblo':
            mountain(d,rng,.9,176,'#1f6667','#3b8680')
            mountain(d,rng,.6,205,'#285b5c','#3a766e')
            d.rectangle((0,204,W,H),fill='#28655b')
            for x in range(-35,520,54):
                w=rng.randrange(28,58);h=rng.randrange(40,84);base=239
                c=rng.choice(['#b47864','#ac9172','#5e8d8d','#cb996b','#8b8f86'])
                d.rectangle((x,base-h,x+w,base),fill='#192f3d')
                d.rectangle((x+3,base-h+3,x+w-3,base-2),fill=c)
                d.polygon([(x-3,base-h+4),(x+w//2,base-h-12),(x+w+4,base-h+4)],fill='#6d4451')
                d.line((x,base-h+2,x+w,base-h+2),fill='#d99d7c',width=2)
                for j in range(2):
                    px=x+7+j*18;py=base-h+18
                    d.rectangle((px,py,px+11,py+17),fill='#223343',outline='#e4b77f')
                    d.rectangle((px+3,py+4,px+7,py+7),fill='#f7d487')
        if key=='monte':
            mountain(d,rng,.75,185,'#285c4f','#47846a')
            # atmospheric luminous clearing center
            for i in range(85,0,-5):
                c=['#34795c','#428c63','#4c9b72'][min(2,(85-i)//30)]
                d.ellipse((270-i,139-i*.4,270+i,193+i*.7),fill=c)
            for x in range(-20,550,43):
                tree(d,rng,x+rng.randrange(-9,10),235,.68,['#1d3836','#52715c','#536846','#0b3a36','#155b46','#246c50','#57865c'],True)
            for x in (-30,98,438):tree(d,rng,x,258,1.45,['#182a30','#4b5144','#5b6750','#10382f','#205a3f','#30744a','#6b9d55'],True)
        if key=='rio':
            mountain(d,rng,.8,179,'#326b73','#568e8b')
            for x in range(-40,560,60):tree(d,rng,x,223,.75,['#2b5150','#5b6e54','#487760','#164947','#2b6959','#43896c','#76b68c'],True)
            d.rectangle((0,228,W,270),fill='#1b6470')
            for _ in range(150):
                x=rng.randrange(W);y=rng.randrange(230,H);d.line((x,y,x+rng.randrange(2,11),y),fill=rng.choice(['#368b8f','#58a7a5','#93cfbd']))
        if key=='montana':
            mountain(d,rng,1.2,210,'#374566','#8192aa')
            mountain(d,rng,.72,237,'#293e56','#647791')
            for x in range(0,W,23):
                h=rng.randint(18,59);d.polygon([(x-14,237),(x,237-h),(x+13,237)],fill='#192d40')
                d.rectangle((x-2,238-h//2,x+2,255),fill='#23384b')
            d.rectangle((0,248,W,H),fill='#26384b')
        if key in ('monte','rio'):
            # leaf curtains and dangling vines on dark canopy
            d.rectangle((0,0,W,9),fill='#0c302e')
            for x in range(-24,520,23):
                leaf_blob(d,x+rng.randint(-4,6),5,rng.randint(12,21),['#0a2b30','#155443','#267451','#3c8c59'],rng,True)
                if rng.random()<.46:
                    xx=x+rng.randint(0,14);y2=rng.randrange(21,62)
                    d.line((xx,7,xx-2,y2),fill='#316e49',width=2)
                    for y3 in range(17,y2,9):d.line((xx-3,y3,xx+2,y3+3),fill='#4d8b54',width=1)
        if key=='pueblo':
            for x in range(-40,560,110):
                tree(d,rng,x,250,.55,['#263c3c','#516455','#687c54','#20513b','#276f48','#468a51','#a7ba5c'],True)
    # Common foreground haze and crisp fireflies for jungle / river
    if key in ('monte','rio'):
        for i in range(55):
            x=rng.randrange(W); y=rng.randrange(23,240)
            d.rectangle((x,y,x+1,y+1),fill=rng.choice(['#b9dd78','#f2db7c','#a4d9be']))
    # Pixelate presentation at fixed 2x grid. Stays crisp when Canvas nearest-neighbor.
    big=im.resize((W*S,H*S),Image.Resampling.NEAREST)
    big.save(bgs/f'{key}.png',optimize=True)
    print(key,'background',big.size)

def make_tiles(name,idx):
    rng=seed(idx+10)
    colors={
        'pueblo':['#15232c','#293844','#62514c','#88664c','#92aa62','#c4d27b','#5fae65'],
        'colmado':['#201b2a','#3b3340','#6d5556','#a17c65','#aea07a','#ddd2a2','#c8a07c'],
        'monte':['#120e20','#24232d','#403a3e','#64574b','#548c48','#8dc65c','#b8de79'],
        'rio':['#0d2131','#194457','#42616a','#657d74','#4f9f67','#7bc88a','#b4e29a'],
        'montana':['#12192e','#2e354a','#536176','#82929b','#779a81','#b0c4b3','#dbe2c6'],
    }[name]
    atl=Image.new('RGBA',(16*14,16*3),(0,0,0,0));d=ImageDraw.Draw(atl)
    for row in range(3):
      for col in range(14):
        x0=16*col;y0=16*row
        # stable different rocky shapes per cell
        d.rectangle((x0,y0,x0+15,y0+15),fill=colors[0] if col in (2,3,10) else colors[1])
        for j in range(28):
            x=rng.randrange(16);y=rng.randrange(16)
            c=rng.choice(colors[1:4]);w=rng.randrange(1,5);h=rng.randrange(1,3)
            d.rectangle((x0+x,y0+y,x0+min(15,x+w),y0+min(15,y+h)),fill=c)
        # irregular stone boundaries, outline separates rocks
        for j in range(4):
            cx=rng.randrange(0,16);cy=rng.randrange(3,16)
            d.line((x0+max(0,cx-5),y0+cy,x0+cx,y0+max(0,cy-3),x0+min(15,cx+5),y0+cy),fill=colors[0],width=1)
            d.line((x0+cx,y0+cy+1,x0+min(15,cx+3),y0+cy+1),fill=colors[3],width=1)
        if col==3 or col==0 or col in (4,5,6,7,8,9,12,13):
            d.rectangle((x0,y0,x0+15,y0+2),fill=colors[4])
            for _ in range(8):
                x=rng.randrange(16);h=rng.randint(2,6)
                d.line((x0+x,y0+2,x0+x,y0-h+3),fill=colors[rng.choice([4,5,6])],width=1)
            for _ in range(6):
                x=rng.randrange(16);y=rng.randint(0,3);d.point((x0+x,y0+y),fill=colors[6])
        if col==10:
            d.rectangle((x0,y0,x0+15,y0+3),fill=colors[6]);d.rectangle((x0,y0+4,x0+15,y0+5),fill=colors[2]);d.rectangle((x0+2,y0+9,x0+13,y0+11),fill=colors[3])
        if col==2:
            d.line((x0+3,y0+2,x0+7,y0+8,x0+4,y0+13),fill=colors[0],width=1)
        if col==1:
            for _ in range(5):
                xx=x0+rng.randrange(16);yy=y0+rng.randrange(16);d.rectangle((xx,yy,xx+1,yy+1),fill=colors[2])
    atl.save(tiles/f'{name}.png',optimize=True)
    print(name,'tiles',atl.size)

for idx,key in enumerate(palettes):
    draw_backdrop(key,idx);make_tiles(key,idx)
