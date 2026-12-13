from PIL import Image
import math, base64, io
N=32
img=Image.new('RGBA',(N,N),(0,0,0,0)); px=img.load()
def hexc(h,a=255): h=h.lstrip('#'); return (int(h[0:2],16),int(h[2:4],16),int(h[4:6],16),a)
def inpoly(x,y,pts):
    c=False; n=len(pts)
    for i in range(n):
        ax,ay=pts[i]; bx,by=pts[(i+1)%n]
        if (ay>y)!=(by>y) and x < (bx-ax)*(y-ay)/(by-ay)+ax: c=not c
    return c
shield=[(4,3),(27,3),(27,15),(24,22),(16,30),(8,22),(4,15)]
inner=[(6,5),(25,5),(25,15),(22.5,21),(16,28),(9.5,21),(6,15)]
for y in range(N):
    for x in range(N):
        cx,cy=x+0.5,y+0.5
        if inpoly(cx,cy,shield):
            px[x,y]=hexc('#e0b040') if not inpoly(cx,cy,inner) else hexc('#2a2232' if (x+y)%7 else '#241e2c')
# gold rim shading
for y in range(N):
    for x in range(N):
        if px[x,y]==hexc('#e0b040') and (x>16 or y>18): px[x,y]=hexc('#b07a20')
for x in range(5,27): px[x,3]=hexc('#fff0a0')
# inner bevel highlight on left
for y in range(6,16): px[7,y]=hexc('#3a3046')
# flame behind sword (inside shield, lower part)
def flame(cx,base,top,w,col):
    for y in range(top,base+1):
        t=(y-top)/max(1,(base-top))
        half=w*math.sin(min(1,t*1.15)*math.pi/2)
        for x in range(int(cx-half),int(math.ceil(cx+half))+1):
            if 0<=x<N and inpoly(x+0.5,y+0.5,inner): px[x,y]=hexc(col)
flame(16,26,8,7.5,'#c02810'); flame(12,25,12,3.2,'#c02810'); flame(20.5,25,11,3.2,'#c02810')
flame(16,26,11,5.2,'#f06a18'); flame(12.5,25,15,2.2,'#f06a18'); flame(20,25,14,2.2,'#f06a18')
flame(16,26,15,3.2,'#ffb030'); flame(16,26,19,1.8,'#fff0a0')
# sword: blade, guard, grip, pommel
for y in range(5,22):
    px[15,y]=hexc('#e8ecf4'); px[16,y]=hexc('#9aa0b0')
px[15,4]=hexc('#ffffff'); px[16,4]=hexc('#c8ccd8')
for x in range(11,21): px[x,21]=hexc('#ffd860' if x<16 else '#c89020')
px[10,21]=hexc('#c89020'); px[21,21]=hexc('#8a5a10')
for y in range(22,25): px[15,y]=hexc('#6a3a1a'); px[16,y]=hexc('#4a2810')
for x in (14,15,16,17): px[x,25]=hexc('#ffd860' if x<16 else '#c89020')
px[15,26]=hexc('#c89020'); px[16,26]=hexc('#8a5a10')
# dark edge so the blade and hilt read against the fire
for y in range(5,27):
    for x in (14,17):
        if y not in (21,25) or x in (14,17) and y in (25,): pass
for y in range(5,21): px[14,y]=hexc('#1a1016'); px[17,y]=hexc('#1a1016')
for x in range(10,22): px[x,20]=hexc('#1a1016') if x not in (15,16) else px[x,20]
for x in range(10,22): px[x,22]=hexc('#1a1016') if x not in (15,16) else px[x,22]
for y in range(22,27): px[14,y]=hexc('#1a1016'); px[17,y]=hexc('#1a1016')
px[13,25]=hexc('#1a1016'); px[18,25]=hexc('#1a1016')
for x in (14,15,16,17): px[x,27]=hexc('#1a1016')
# dark outline around everything
src=img.copy(); sp=src.load()
for y in range(N):
    for x in range(N):
        if sp[x,y][3]==0 and any(0<=x+dx<N and 0<=y+dy<N and sp[x+dx,y+dy][3]>0 for dx,dy in ((1,0),(-1,0),(0,1),(0,-1))):
            px[x,y]=hexc('#0c080a')
img.save('favicon32.png')
img.resize((180,180),Image.NEAREST).save('favicon180.png')
img.resize((256,256),Image.NEAREST).save('shots/favicon_preview.png')
b=io.BytesIO(); img.resize((64,64),Image.NEAREST).save(b,'PNG'); open('favicon64.b64','w').write(base64.b64encode(b.getvalue()).decode())
b=io.BytesIO(); img.save(b,'PNG'); open('favicon32.b64','w').write(base64.b64encode(b.getvalue()).decode())
b=io.BytesIO(); img.resize((180,180),Image.NEAREST).save(b,'PNG'); open('favicon180.b64','w').write(base64.b64encode(b.getvalue()).decode())
print('ok')
