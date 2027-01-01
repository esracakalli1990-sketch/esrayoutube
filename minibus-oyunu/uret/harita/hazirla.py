"""Ham harita verisinden (Overture Maps / OpenStreetMap, ODbL) oyunun gerçek hat verisini üretir.
Kullanım: python hazirla.py <veri klasörü> <çıktı.js>
Koordinat: x doğu, z güney (metre), başlangıç O. Yükseklik uydu ölçümünden, 35 m yumuşatılmış."""
import sys,time,json,math,gzip,base64,random,collections
import numpy as np,shapely,pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import Point,LineString,Polygon,MultiPolygon,box
from shapely.ops import unary_union,substring,nearest_points
from shapely.strtree import STRtree
V,CIK=sys.argv[1].rstrip('/')+'/',sys.argv[2]
O=(28.9307,41.0034);KX=111320*math.cos(math.radians(41.02));KY=111132
def m(x,y):return((x-O[0])*KX,-(y-O[1])*KY)
def mg(g):return shapely.transform(shapely.force_2d(g),lambda a:np.column_stack([(a[:,0]-O[0])*KX,-(a[:,1]-O[1])*KY]))
tablo=lambda ad:pq.read_table(V+ad+'.parquet').to_pylist()
ad_=lambda x:(x['names'] or {}).get('primary')
poli=lambda g:[p for p in(getattr(g,'geoms',[g])) if p.geom_type=='Polygon' and p.area>.3]+[q for p in getattr(g,'geoms',[]) if p.geom_type in('MultiPolygon','GeometryCollection') for q in poli(p)]

# --- rota: Kocamustafapaşa-Yusufpaşa gidiş ve dönüş parçaları
R=json.load(open(V+'rota.json'));SON=Point(m(28.9476,41.0098))
tum={k:LineString([m(*p) for i,p in enumerate(v) if not i or p!=v[i-1]]) for k,v in R.items()}
g,d=tum['gidiş'],tum['dönüş'];gid=substring(g,0,g.project(SON)+25);don=substring(d,d.project(SON)-25,d.length)
rota=[gid,don];hat=unary_union(rota);print('gidiş',round(gid.length),'dönüş',round(don.length),'uçlar arası',round(Point(gid.coords[-1]).distance(Point(don.coords[0]))))
GOR=hat.buffer(105);SUR=hat.buffer(42)

# --- yükseklik ızgarası
oku=lambda f:np.frombuffer(gzip.open(V+f).read(),'>i2').reshape(3601,3601)
H=np.vstack([oku('N41E028.hgt.gz'),oku('N40E028.hgt.gz')[1:200]]).astype(float)
b=GOR.bounds;A=10;x0,z0=math.floor(b[0]/100)*100-100,math.floor(b[1]/100)*100-100;nx,nz=int((b[2]-x0)//A+21),int((b[3]-z0)//A+21)
def ham(x,z):
  lon,lat=x/KX+O[0],-z/KY+O[1];u=(lon-28)*3600;v=(42-lat)*3600;i,j=int(v),int(u);a,c=v-i,u-j
  return H[i,j]*(1-a)*(1-c)+H[i+1,j]*a*(1-c)+H[i,j+1]*(1-a)*c+H[i+1,j+1]*a*c
pay=12;Y=np.array([[ham(x0+(i-pay)*A,z0+(k-pay)*A) for i in range(nx+2*pay)] for k in range(nz+2*pay)])
ck=np.exp(-.5*(np.arange(-pay,pay+1)*A/35)**2);ck/=ck.sum()
Y=np.apply_along_axis(lambda r:np.convolve(r,ck,'valid'),1,Y);Y=np.apply_along_axis(lambda r:np.convolve(r,ck,'valid'),0,Y);TAB=math.floor(Y.min());Y=Y-TAB
def yuk(x,z):
  u=(x-x0)/A;v=(z-z0)/A;i,k=int(u),int(v);a,c=u-i,v-k;return float(Y[k,i]*(1-a)*(1-c)+Y[k,i+1]*a*(1-c)+Y[k+1,i]*(1-a)*c+Y[k+1,i+1]*a*c)
for ad,l in zip(('gidiş','dönüş'),rota):
  h=[yuk(*l.interpolate(s).coords[0]) for s in range(0,int(l.length),10)];e=[abs(a-b)/10 for a,b in zip(h,h[1:])];print(ad,'yükseklik',round(h[0]),'->',round(h[-1]),'en az/çok',round(min(h)),round(max(h)),'en dik %',round(max(e)*100,1))

# --- binalar
H42=hat.buffer(4.2).simplify(.2)
binalar=[]
for q in tablo('building'):
  for p in poli(mg(wkb.loads(q['geometry']))):
    if p.area>12 and GOR.intersects(p.centroid) and q['class']!='roof':
      p=p.simplify(.35);p=p if p.is_valid else p.buffer(0)
      if p.distance(hat)<4.2:p=p.difference(H42)      # veride caddeye taşan köşeler: yol en az 8,4 m açık kalır
      for p in poli(p):binalar.append(dict(p=shapely.geometry.polygon.orient(Polygon(p.exterior),1),tip=q['class'],kat=q['num_floors'],h=q['height'],ad=ad_(q),alt=q['subtype']))
bp=[b['p'] for b in binalar];BT=STRtree(bp);print('bina',len(bp))
BU=unary_union([p.buffer(.05) for p in bp])

# --- yollar
GEN={'primary':10.5,'secondary':9,'tertiary':8.4,'unclassified':7,'residential':6.4,'living_street':5,'service':4.2,'trunk':11}
yollar=[];tram=[]
for x in tablo('segment'):
  g=mg(wkb.loads(x['geometry']))
  if not g.intersects(GOR):continue
  if x['subtype']=='rail':
    if x['class']=='tram':tram.append(g)
    continue
  if x['class'] not in GEN or any('is_tunnel' in (f['values'] or []) for f in x['road_flags'] or []):continue
  if any((l['value'] or 0)<0 for l in x['level_rules'] or []):continue
  tek=any(k['access_type']=='denied' and (k['when'] or {}).get('heading') and not (k['when'] or {}).get('mode') for k in x['access_restrictions'] or [])
  w=GEN[x['class']];w=w if not tek else {'tertiary':7,'residential':5.2,'secondary':8.5}.get(x['class'],w)
  yollar.append(dict(g=g,s=x['class'],ad=ad_(x) or '',tek=tek,w=w))
yakinBina=lambda g,u:any(bp[i].distance(g)<u for i in BT.query(g.buffer(u)))
def aralik(x,z,nx_,nz_,en=16):   # noktadan verilen yöne ilk binaya uzaklık
  l=LineString([(x,z),(x+nx_*en,z+nz_*en)]);u=en
  for i in BT.query(l):
    k=l.intersection(bp[i])
    if not k.is_empty:u=min(u,Point(x,z).distance(k))
  return u
rtampon=hat.buffer(4);alan=[];cep=[];dar=[]
for y in yollar:
  g=y['g'];y['rota']=g.intersection(rtampon).length>min(g.length*.7,25);n=max(1,int(g.length/5));y['or']=[]
  for i in range(n+1):
    s=g.length*i/n;p=g.interpolate(s);q=g.interpolate(min(g.length,s+1)) if s<g.length-.5 else p;r=p if s<g.length-.5 else g.interpolate(max(0,s-1));dx,dz=q.x-r.x,q.y-r.y;u=math.hypot(dx,dz) or 1;dx/=u;dz/=u
    sol,sag=aralik(p.x,p.y,dz,-dx),aralik(p.x,p.y,-dz,dx);y['or'].append((p.x,p.y,dx,dz,sol,sag))
    if y['rota']:dar.append(sol+sag)
  for (ax,az,*_,s0,g0),(bx,bz,dx,dz,s1,g1) in zip(y['or'],y['or'][1:]):
    yr=y['w']/2;k=1.5 if y['rota'] else 1;L=max(1.6,min(yr,min(s0,s1)-k));Rr=max(1.6,min(yr,min(g0,g1)-k))
    if y['rota']:L,Rr=max(L,2.3),max(Rr,2.3)
    nx_,nz_=-dz,dx;alan.append(Polygon([(ax-nx_*L,az-nz_*L),(bx-nx_*L,bz-nz_*L),(bx+nx_*Rr,bz+nz_*Rr),(ax+nx_*Rr,az+nz_*Rr)]).buffer(.6,join_style=1))
  alan.append(Point(g.coords[0]).buffer(min(2.6,y['w']/2)));alan.append(Point(g.coords[-1]).buffer(min(2.6,y['w']/2)))
print('rotada iki bina arası açıklık (m) en dar / %10 / ortanca:',[round(float(np.percentile(dar,q)),1) for q in(0,10,50)])
yol=unary_union(alan).difference(BU.buffer(.9))
# binaya giren bölümde bile minibüs geçebilsin
yol=yol.union(hat.buffer(2.4).difference(BU.buffer(.25)))
yol=yol.buffer(1.5,join_style=1).buffer(-3,join_style=1).buffer(1.5,join_style=1)
yol=yol.buffer(5,join_style=1).buffer(-5,join_style=1).difference(BU.buffer(.5))
kopuk=[round(l.difference(yol.buffer(.01)).length,1) for l in rota];print('rotanın yol dışında kalan uzunluğu',kopuk)
kose=Point(gid.coords[-1]),Point(don.coords[0])

# --- kavşaklar, park cepleri ve park etmiş arabalar
uc=collections.Counter()
for y in yollar:
  for c in(y['g'].coords[0],y['g'].coords[-1]):uc[(round(c[0]),round(c[1]))]+=1
kav=[Point(k) for k,n in uc.items() if n>2];KT=STRtree(kav)
alt=[(mg(wkb.loads(q['geometry'])),q) for q in tablo('infrastructure')];alt=[(g if g.geom_type=='Point' else g.representative_point(),q) for g,q in alt if g.intersects(GOR)]
duraklar=[(g,ad_(q)) for g,q in alt if q['class']=='bus_stop' and g.distance(hat)<16]
gecit=[g for g,q in alt if q['class']=='crossing' and g.distance(hat)<14];lam=[g for g,q in alt if q['class']=='traffic_signals' and g.distance(hat)<30]
uzakta=lambda p,L,u:all(p.distance(q)>u for q in L)
HB=hat.buffer(1.6);shapely.prepare(HB);shapely.prepare(SUR);shapely.prepare(GOR);rnd=random.Random(34);arac=[];PK=[]
for y in yollar:
  if y['s'] in('primary','service'):continue
  ol=8.5 if y['rota'] else 6.8;say=0;yan=1 if y['tek'] else rnd.choice([1,-1]);yari=y['w']/2
  s=7;g=y['g'];boy=5.3
  if g.distance(SUR)>0:continue
  while s<g.length-7:
    i=min(len(y['or'])-1,int(round(s/g.length*(len(y['or'])-1))));_,_,_,_,sol,sag=y['or'][i];p=g.interpolate(s);a,b_=g.interpolate(s-2),g.interpolate(s+2);dx,dz=b_.x-a.x,b_.y-a.y;u=math.hypot(dx,dz) or 1;dx/=u;dz/=u;ac=sag if yan>0 else sol;s+=boy+rnd.uniform(.2,.9)
    if ac<yari+2+1.25 or rnd.random()<(.25 if y['rota'] else .3):continue
    if not uzakta(p,kav,13) or not uzakta(p,gecit,8) or not uzakta(p,[q for q,_ in duraklar],15):continue
    of=yan*(yari+1.0);c=(p.x-dz*of,p.y+dx*of);k=Polygon([(c[0]+dx*e*2.3-dz*f*.95,c[1]+dz*e*2.3+dx*f*.95) for e,f in((1,1),(1,-1),(-1,-1),(-1,1))])
    if k.centroid.distance(SUR)>0 or yakinBina(k,.35) or any(k.buffer(.3).intersects(q) for q in PK[-40:]) or k.distance(HB)<.9:continue
    PK.append(k);yn=1 if y['tek'] or yan>0 else -1;arac.append([round(c[0],2),round(c[1],2),round(math.atan2(dx*yn,dz*yn),3)]);cep.append(k.buffer(.55,join_style=2))
yol=yol.union(unary_union(cep).difference(BU.buffer(.8)));yol=yol.buffer(.8,join_style=1).buffer(-.8,join_style=1);print('park etmiş araç',len(arac))

yol=yol.simplify(.1).buffer(0)
# --- tramvay yolu, yeşil alan, kaldırım, avlu
TR=unary_union(tram) if tram else Polygon();kes=unary_union([y['g'].buffer(y['w']/2+1) for y in yollar if y['s']!='primary'] or [Polygon()])
ray=TR.buffer(1.75,cap_style=2).buffer(1.2).buffer(-1.2).difference(kes).difference(unary_union([g.buffer(3.2) for g in gecit] or [Polygon()])).intersection(GOR);ray=MultiPolygon([p for p in poli(ray) if p.area>12]);yol=yol.difference(ray)
BOS=unary_union([p.buffer(.04,join_style=2) for p in bp])
sade=lambda g:MultiPolygon(poli(g))
yesil=unary_union([mg(wkb.loads(q['geometry'])).buffer(0) for q in tablo('land_use') if q['class'] in('park','grass','garden','cemetery','grave_yard','flowerbed','playground')]).difference(yol.buffer(1.6)).difference(BOS).intersection(GOR)
GOR=GOR.simplify(.5);yesil=sade(yesil.simplify(.25));yol=sade(yol.intersection(GOR));kald=yol.buffer(4.2).simplify(.5).union(yol).difference(yol).difference(BOS).difference(ray).intersection(GOR);kald=kald.difference(yesil);kald=sade(kald);avlu=GOR.difference(yol).difference(kald).difference(BOS).difference(ray).difference(yesil)
print('alan m²',{k:round(v.area) for k,v in dict(yol=yol,kaldırım=kald,yeşil=yesil,avlu=avlu,ray=ray).items()})

# --- karelere bölüp üçgenle
KARE=100;HUC=10;parca=collections.defaultdict(lambda:{'k':{},'b':[]})
def ucgenle(ad,geo):
  L=[w for k in range(int(b1//HUC),int(b3//HUC)+1) for w in poli(geo.intersection(box(b0-9,k*HUC,b2+9,(k+1)*HUC)))];T=STRtree(L);n=0
  for a in range(int(b0//HUC),int(b2//HUC)+1):
    for c in range(int(b1//HUC),int(b3//HUC)+1):
      hc=box(a*HUC,c*HUC,(a+1)*HUC,(c+1)*HUC);px,pz=math.floor(a*HUC/KARE),math.floor(c*HUC/KARE);X,Z=px*KARE,pz*KARE;q=None
      for i in T.query(hc):
        for s in poli(L[i].intersection(hc)) if L[i].bounds[1]>=c*HUC-.01 and L[i].bounds[3]<=(c+1)*HUC+.01 else []:
          s=shapely.set_precision(s,.05)
          for s in poli(s):
            if s.area<.1:continue
            for t in shapely.constrained_delaunay_triangles(s).geoms:
              if t.area<.003:continue
              co=list(shapely.geometry.polygon.orient(t,-1).exterior.coords)[:3];q=q if q is not None else parca[px,pz]['k'].setdefault(ad,[{},[],[]])
              for x,z in co:
                k=(round((x-X)*20),round((z-Z)*20))
                if k not in q[0]:q[0][k]=len(q[1]);q[1].append(k)
                q[2].append(q[0][k])
              n+=1
  print(' ',ad,'üçgen',n)
b0,b1,b2,b3=GOR.bounds
for ad,g in(('y',yol),('k',kald),('c',yesil),('a',avlu),('r',ray)):ucgenle(ad,g)
# bordür: yolun kenarı (iki yanda da), 8 m'de bir bölünür
def bolun(l,en):
  n=max(1,int(l.length/en));o=[]
  c=list(l.coords)
  for p,q in zip(c,c[1:]):
    u=math.dist(p,q);k=max(1,math.ceil(u/en));o+=[(p[0]+(q[0]-p[0])*i/k,p[1]+(q[1]-p[1])*i/k) for i in range(k)]
  return o+[c[-1]]
ic=GOR.buffer(-.5)
for p in poli(yol):
  for r in[p.exterior,*p.interiors]:
    c=bolun(r,8);ters=r.is_ccw==(r is p.exterior)   # yol, çizginin solunda kalsın
    c=c if ters else c[::-1]
    for (ax,az),(bx,bz) in zip(c,c[1:]):
      if not ic.contains(Point((ax+bx)/2,(az+bz)/2)) or math.dist((ax,az),(bx,bz))<.05:continue
      k=math.floor((ax+bx)/2/KARE),math.floor((az+bz)/2/KARE);parca[k]['b'].append([round(v*20) for v in(ax-k[0]*KARE,az-k[1]*KARE,bx-k[0]*KARE,bz-k[1]*KARE)])

# --- dükkân türleri: gerçek işyeri türü, uydurma ad yok, marka yok
TUR={'pharmacy_and_drug_store':'ECZANE','restaurant':'LOKANTA','casual_eatery':'LOKANTA','fast_food_restaurant':'DÖNER','cafe':'KAFE','coffee_shop':'KAFE','food_and_beverage_store':'MARKET','convenience_store':'BAKKAL','hardware_home_and_garden_store':'NALBUR','personal_or_beauty_service':'KUAFÖR','fashion_and_apparel_store':'GİYİM','real_estate_service':'EMLAK','electronics_store':'TELEFON','bank_or_credit_union':'BANKA','hotel':'OTEL','lodging':'OTEL','dental_clinic':'DİŞ KLİNİĞİ','diagnostics_imaging_or_lab_service':'LABORATUVAR','outpatient_care_facility':'MEDİKAL','health_care':'MEDİKAL','medical_service':'MEDİKAL','flowers_and_gifts_store':'ÇİÇEKÇİ','books_music_and_video_store':'KIRTASİYE','printing_service':'KIRTASİYE','vision_or_eye_care_clinic':'OPTİK','vehicle_parts_store':'OTO YEDEK','automotive_service':'OTO TAMİR','laundry_service':'KURU TEMİZLEME','jewelry_store':'KUYUMCU','specialty_store':'TUHAFİYE','department_store':'MARKET','personal_care_and_beauty_store':'KUAFÖR','travel_service':'SEYAHAT','financial_service':'DÖVİZ','shopping':'TUHAFİYE','animal_or_pet_service':'PETŞOP'}
ADLAR=sorted(set(TUR.values())|{'FIRIN','KASAP','BERBER','ÇAY OCAĞI','KURUYEMİŞ','TERZİ','KUYUMCU'})
yer=[(Point(m(*wkb.loads(q['geometry']).coords[0])),TUR[q['basic_category']]) for q in tablo('place') if q['basic_category'] in TUR];yer=[(p,t) for p,t in yer if GOR.contains(p)];YT=STRtree([p for p,_ in yer]);print('eşleşen işyeri',len(yer))
ana=unary_union([y['g'] for y in yollar if y['rota']]);yolk=unary_union([y['g'] for y in yollar if y['s']!='service'])

# --- bina kaydı: [tip, kat, renk tohumu, taban, [x,z,...], kenar kodları, {kenar:[dükkân türleri]}]
# kenar kodu: 0 komşuya dayalı, 1 arka/yan duvar, 2 sokağa bakan, 3 altı dükkân
cb=[];dukn=0
for i,b in enumerate(binalar):
  p=b['p'];c=list(p.exterior.coords);r=random.Random(round(p.centroid.x*7)+round(p.centroid.y)*9973);kod=[];duk={};u=p.distance(hat)
  for j,(s,e) in enumerate(zip(c,c[1:])):
    L=math.dist(s,e)
    if L<.3:kod.append(1);continue
    dx,dz=(e[0]-s[0])/L,(e[1]-s[1])/L;nx_,nz_=dz,-dx;mx,mz=(s[0]+e[0])/2,(s[1]+e[1])/2
    if any(bp[k].contains(Point(mx+nx_*.8,mz+nz_*.8)) for k in BT.query(Point(mx+nx_*.8,mz+nz_*.8)) if k!=i):kod.append(0);continue
    l=LineString([(mx+nx_*.3,mz+nz_*.3),(mx+nx_*13,mz+nz_*13)]);k=l.intersection(yolk);eng=any(bp[q].intersects(l) for q in BT.query(l) if q!=i)
    on=l.intersects(ana) or (LineString([(mx,mz),(mx+nx_*22,mz+nz_*22)]).intersects(ana) and not eng)
    if (k.is_empty or eng) and not on:kod.append(1);continue
    f=LineString([s,e]);yk=[yer[q][1] for q in YT.query(f.buffer(11)) if yer[q][0].distance(f)<11]
    dk=L>3 and b['tip'] not in('mosque','church','school','hospital','university') and (r.random()<(.96 if on else .0) or (yk and r.random()<.6));kod.append(3 if dk else 2)
    if dk:
      n=max(1,round(L/5.2));t=[];r.shuffle(yk)
      for q in range(n):t.append(ADLAR.index(yk.pop() if yk else r.choice(['BAKKAL','BERBER','KASAP','TERZİ','FIRIN','LOKANTA','KUAFÖR','EMLAK','NALBUR','ÇAY OCAĞI','KURUYEMİŞ','GİYİM','MARKET','TUHAFİYE'])))
      duk[j]=t;dukn+=n
  A_=p.area;kat=b['kat'] or (round(b['h']/3.1) if b['h'] else None)
  if not kat:kat=1+(r.random()<.5) if A_<38 else r.choice([2,3,3,4]) if A_<75 else r.choice([4,4,5,5,6]) if A_<330 else r.choice([5,5,6,6,7]) if A_<1500 else r.choice([4,5,5,6])
  t={'mosque':1,'church':2}.get(b['tip'],3 if b['tip'] in('school','hospital','university') or b['alt']=='education' else 0)
  cb.append([t,int(kat),r.randrange(1000),round(min(yuk(*q) for q in c),2),[round(v,2) for q in c[:-1] for v in q],''.join(map(str,kod)),duk,1 if u<34 else 0])
print('dükkân',dukn,'yakın bina',sum(q[7] for q in cb),'tip',collections.Counter(q[0] for q in cb))

# --- uçtaki kapatmalar: güzergâhtan 42 m ötede yol kapalı
kap=[];kenar=SUR.boundary
for y in yollar:
  k=y['g'].intersection(kenar)
  for p in([k] if k.geom_type=='Point' else getattr(k,'geoms',[])):
    if p.geom_type!='Point':continue
    s=y['g'].project(p);a,b_=y['g'].interpolate(max(0,s-1)),y['g'].interpolate(min(y['g'].length,s+1));u=a.distance(b_) or 1;dx,dz=(b_.x-a.x)/u,(b_.y-a.y)/u;kap.append([round(p.x,1),round(p.y,1),round(dx,3),round(dz,3),round(y['w']/2+2.5,1)])
duvar=[bolun(LineString(r.simplify(.8).coords),60) for p in poli(SUR) for r in[p.exterior,*p.interiors]]
# --- ağaç, lamba, ışık, geçit, durak
agac=[mg(wkb.loads(q['geometry'])) for q in tablo('land') if q['class']=='tree'];agac=[(g.x,g.y) for g in agac if GOR.contains(g) and not yakinBina(g,1) and yol.distance(g)>.6];ger=len(agac);r=random.Random(7)
for p in poli(yesil.buffer(-1.6)):
  for _ in range(min(60,int(p.area/85)+1)):
    a=Point(r.uniform(p.bounds[0],p.bounds[2]),r.uniform(p.bounds[1],p.bounds[3]))
    if p.contains(a) and all(math.dist(a.coords[0],q)>4.5 for q in agac):agac.append((a.x,a.y))
parkA=len(agac)-ger;lamba=[];yk2=yol.boundary;Y55=yol.intersection(hat.buffer(25)).buffer(.55);Y10=yol.intersection(hat.buffer(25)).buffer(1)
for l in rota:
  s=12;tk=1
  while s<l.length-8:
    p=l.interpolate(s);a,b_=l.interpolate(s-1),l.interpolate(s+1);u=a.distance(b_);dx,dz=(b_.x-a.x)/u,(b_.y-a.y)/u;s+=26;tk=-tk
    for y_ in(tk,-tk):
      q=LineString([(p.x,p.y),(p.x-dz*18*y_,p.y+dx*18*y_)]).difference(Y55)
      if q.is_empty:continue
      c=Point(min((e for e in getattr(q,'geoms',[q])),key=lambda e:e.distance(p)).coords[0])
      if yakinBina(c,.35) or not uzakta(c,kav,6) or any(math.dist((c.x,c.y),k[:2])<15 for k in lamba):continue
      lamba.append([round(c.x,2),round(c.y,2),round(dz*y_,3),round(-dx*y_,3)]);break
for l in rota:    # geniş kaldırıma seyrek ağaç (tahmini)
  s=20
  while s<l.length-10:
    p=l.interpolate(s);a,b_=l.interpolate(s-1),l.interpolate(s+1);u=a.distance(b_);dx,dz=(b_.x-a.x)/u,(b_.y-a.y)/u;s+=11
    for y_ in(1,-1):
      q=LineString([(p.x,p.y),(p.x-dz*16*y_,p.y+dx*16*y_)]).difference(Y10)
      if q.is_empty:continue
      c=Point(min((e for e in getattr(q,'geoms',[q])),key=lambda e:e.distance(p)).coords[0])
      if not yakinBina(c,2.6) and uzakta(c,kav,10) and uzakta(c,[q for q,_ in duraklar],7) and not ray.contains(c) and all(math.dist((c.x,c.y),k[:2])>3.5 for k in lamba) and all(math.dist((c.x,c.y),k)>7 for k in agac):agac.append((c.x,c.y))
print('ağaç gerçek',ger,'parkta',parkA,'toplam',len(agac),'lamba',len(lamba))
# binasız uzun cepheler: bahçe duvarı ve ardına ağaç (tahmini)
bahce=[];KY_=yol.union(ray);say=0
for l in rota:
  for y_ in(1,-1):
    z=[]
    for s in[*range(6,int(l.length)-5,4),None]:
      c=None
      if s is not None:
        p=l.interpolate(s);a,b_=l.interpolate(s-1),l.interpolate(s+1);u=a.distance(b_);dx,dz=(b_.x-a.x)/u,(b_.y-a.y)/u;nx_,nz_=-dz*y_,dx*y_
        q=LineString([(p.x,p.y),(p.x+nx_*20,p.y+nz_*20)]).difference(KY_);L_=getattr(q,'geoms',[q])
        if not q.is_empty:
          e=min(L_,key=lambda e:e.distance(p))
          if e.length>9:
            w=(e.coords[0][0]+nx_*3.4,e.coords[0][1]+nz_*3.4);w2=(e.coords[0][0]+nx_*9,e.coords[0][1]+nz_*9)
            if not yakinBina(LineString([w,w2]),.5) and not yesil.intersects(Point(w2)) and uzakta(Point(w),kav,7):
              c=w;t_=(w[0]+nx_*r.uniform(2.5,5),w[1]+nz_*r.uniform(2.5,5))
              if s%8==2 and not yakinBina(Point(t_),2.2) and KY_.distance(Point(t_))>2:agac.append(t_);say+=1
      if c and (not z or math.dist(z[-1],c)<9):z.append(c)
      else:
        if len(z)>2:bahce.append([round(v,2) for q in LineString(z).simplify(.25).coords for v in q])
        z=[c] if c else []
print('bahçe duvarı',len(bahce),'ağaç',say)
def yakinyol(p,f=lambda y:True):
  y=min((y for y in yollar if f(y)),key=lambda y:y['g'].distance(p));s=y['g'].project(p);a,b_=y['g'].interpolate(max(0,s-1)),y['g'].interpolate(min(y['g'].length,s+1));u=a.distance(b_) or 1;q=y['g'].interpolate(s);return y,q,(b_.x-a.x)/u,(b_.y-a.y)/u
gc=[]
for p in gecit:
  y,q,dx,dz=yakinyol(p)
  l=LineString([(q.x-dz*-12,q.y+dx*-12),(q.x-dz*12,q.y+dx*12)]).intersection(yol)
  l=min((e for e in getattr(l,'geoms',[l]) if e.length>2),key=lambda e:e.distance(q),default=None)
  if l is not None and all(math.dist((q.x,q.y),k[4:])>5 for k in gc):gc.append([*(round(v,2) for c in(l.coords[0],l.coords[-1]) for v in c),q.x,q.y])
gc=[k[:4] for k in gc];isik=[]
for p in lam:
  y,q,dx,dz=yakinyol(p);l=LineString([(q.x,q.y),(q.x-dz*14,q.y+dx*14)]).difference(Y55)
  if l.is_empty or any(math.dist((q.x,q.y),k[5:])<9 for k in isik):continue
  c=min(getattr(l,'geoms',[l]),key=lambda e:e.distance(q)).coords[0];isik.append([round(c[0],2),round(c[1],2),round(dx,3),round(dz,3),len(isik)%2,q.x,q.y])
isik=[k[:5] for k in isik]
sd=[]
for p,ad in duraklar:
  q=nearest_points(p,yk2)[1];l=min(rota,key=lambda l:l.distance(p));s=l.project(p);a,b_=l.interpolate(max(0,s-1)),l.interpolate(min(l.length,s+1));u=a.distance(b_);dx,dz=(b_.x-a.x)/u,(b_.y-a.y)/u
  c=l.interpolate(s);yn=1 if (p.x-c.x)*-dz+(p.y-c.y)*dx>0 else -1
  if all(math.dist((p.x,p.y),k[:2])>22 or k[4]!=yn for k in sd):sd.append([round(q.x,2),round(q.y,2),round(-(-dz)*yn,3),round(-dx*yn,3),yn,ad or ''])
print('durak',sd,'\nışık',len(isik),'geçit',len(gc),'kapatma',len(kap))

# --- yol çizgileri (ince eksen) ve adlar
cz=[[y['s'][0],int(y['tek']),y['ad'],int(y['rota']),round(y['w'],1),[round(v,1) for c in y['g'].simplify(.4).coords for v in c]] for y in yollar]
def b64(a,t):return base64.b64encode(np.array(a,dtype=t).tobytes()).decode()
par=[]
for (a,c),q in sorted(parca.items()):par.append([a*KARE,c*KARE,{k:[b64(v[1],'<i2'),b64(v[2],'<u2')] for k,v in q['k'].items()},b64(q['b'],'<i2')])
duz=lambda l:[round(v,2) for c in l.simplify(.15).coords for v in c]
cik=dict(ad='Kocamustafapaşa – Yusufpaşa',kaynak='© OpenStreetMap katkıcıları, Overture Maps',taban=TAB,izgara=[x0,z0,A,nx,nz,b64(np.round(Y[:nz,:nx]*100),'<u2')],parca=par,bina=cb,adlar=ADLAR,arac=arac,agac=[[round(x,1),round(z,1)] for x,z in agac],lamba=lamba,bahce=bahce,isik=isik,gecit=gc,durak=sd,kapat=kap,duvar=[[round(v,1) for c in d for v in c] for d in duvar],yol=cz,tram=[duz(l) for t in tram for l in getattr(t.intersection(GOR),'geoms',[t.intersection(GOR)]) if l.length>2],rota=[duz(l) for l in rota])
s='/* Gerçek hat verisi. uret/harita/hazirla.py üretir, elle değiştirilmez.\n   Kaynak: © OpenStreetMap katkıcıları, Overture Maps Foundation. Lisans: ODbL 1.0 */\nG.haritaVeri = '+json.dumps(cik,ensure_ascii=False,separators=(',',':'))+';\n'
open(CIK,'w').write(s);print('dosya KB',len(s.encode())//1024)
if len(sys.argv)>3:
  import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
  f,ax=plt.subplots(figsize=(24,18))
  for g,c in((avlu,'#d8d3c8'),(kald,'#b9b9b9'),(yesil,'#9cc47a'),(yol,'#555'),(ray,'#c58f5a')):
    for p in poli(g):
      from matplotlib.path import Path;from matplotlib.patches import PathPatch
      ax.add_patch(PathPatch(Path.make_compound_path(*[Path(np.array(r.coords)) for r in[p.exterior,*p.interiors]]),fc=c,lw=0))
  for b in cb:
    c=b[4]+b[4][:2];R_={'0':'#0003','1':'#888','2':'#06c','3':'#e10'};ax.fill(c[::2],c[1::2],fc=['#eee','#fd8','#fd8','#cdf'][b[0]],lw=0)
    for j,k in enumerate(b[5]):ax.plot(c[2*j:2*j+4:2],c[2*j+1:2*j+4:2],c=R_[k],lw=.9)
  for a in arac:ax.plot(a[0],a[1],'c.',ms=3)
  for a in agac:ax.plot(*a,'g.',ms=4)
  for a in lamba:ax.plot(a[0],a[1],'y.',ms=4)
  for a in kap:ax.plot(a[0],a[1],'mx')
  for a in gc:ax.plot(a[::2],a[1::2],'w-',lw=2)
  for l,c in zip(rota,'rb'):ax.plot(*np.array(l.coords).T,c=c,lw=.8)
  ax.set_aspect('equal');ax.invert_yaxis();ax.axis('off');f.savefig(sys.argv[3],dpi=100,bbox_inches='tight')
