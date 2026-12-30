# Hazır modelleri oyuna hazırlar: birleştir, sadeleştir, tek doku, boya maskesi.  Çıktı: js/modeller.js + doku/arac-*.webp
import sys,os,base64,json,re;B=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,B)
from oku import *; import meshoptimizer as mo
import ctypes as ct
from meshoptimizer._loader import lib as LB
LB.meshopt_simplifyWithAttributes.argtypes=[ct.c_void_p,ct.c_void_p,ct.c_size_t,ct.c_void_p,ct.c_size_t,ct.c_size_t,ct.c_void_p,ct.c_size_t,ct.c_void_p,ct.c_size_t,ct.c_void_p,ct.c_size_t,ct.c_float,ct.c_uint,ct.c_void_p];LB.meshopt_simplifyWithAttributes.restype=ct.c_size_t
LB.meshopt_simplifySloppy.restype=ct.c_size_t
from PIL import ImageDraw,ImageFilter
CIK=sys.argv[1];[os.makedirs(f'{CIK}/{x}',exist_ok=True) for x in('js','doku')];GLB=os.path.join(sys.argv[2],'');lin=lambda c:tuple(max(0,min(1,v))**(1/2.2) for v in c[:3])
YOK,MASKE,BOYA=0,128,255
def srgb(h): return ((h>>16&255)/255,(h>>8&255)/255,(h&255)/255)
def birlesik(L):
    P=np.concatenate([l['P'] for l in L]);k=np.cumsum([0]+[len(l['P']) for l in L]);return dict(P=P,N=np.concatenate([l['N'] for l in L]),U=np.concatenate([l['U'] for l in L]),C=np.concatenate([l['C'] for l in L]),L=np.concatenate([l['L'] for l in L]),I=np.concatenate([l['I']+k[i] for i,l in enumerate(L)]))
def kaynat(m):
    a=np.concatenate([np.round(m['P']*4000),np.round(m['N']*60),np.round(m['U']*4000),np.round(m['C']*255),np.round(m['L']*100)[:,None]],1).astype(np.int64);_,i,t=np.unique(a,axis=0,return_index=True,return_inverse=True);t=t.reshape(-1);I=t[m['I']];I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]
    return {**{k:m[k][i] for k in 'PNUCL'},'I':I}
def sadele(m,hedef,hata=.02):
    m=kaynat(m);I=m['I'].astype(np.uint32).reshape(-1)
    if len(I)//3>hedef:
        at=np.concatenate([m['N'],m['U'],m['C']],1).astype(np.float32);w=np.array([.5]*3+[1.2]*2+[1]*4,np.float32);d=np.zeros_like(I);P=np.ascontiguousarray(m['P'],np.float32)
        at=np.ascontiguousarray(at);n=LB.meshopt_simplifyWithAttributes(d.ctypes.data,I.ctypes.data,len(I),P.ctypes.data,len(P),12,at.ctypes.data,at.shape[1]*4,w.ctypes.data,len(w),None,hedef*3,hata,0,None)
        if n>hedef*3*1.25: d2=np.zeros_like(I);n2=mo.simplify_sloppy(d2,I,P,target_index_count=hedef*3,target_error=.12) if hedef<2000 else 0;(d,n)=(d2,n2) if n2 else (d,n)
        I=d[:n]
    u,t=np.unique(I,return_inverse=True);return {**{k:m[k][u] for k in 'PNUCL'},'I':t.reshape(-1,3)}
def kirp(m,eks,deger,arti):           # düzlemle kes: arti=True deger'den büyük taraf kalır
    s=1 if arti else -1;out={k:[] for k in 'PNUCL'};n=0;IX=[];d=(m['P'][:,eks]-deger)*s
    for t in m['I']:
        v=[(d[i],{k:m[k][i] for k in 'PNUCL'}) for i in t]
        if min(a for a,_ in v)>=0: p=[q for _,q in v]
        elif max(a for a,_ in v)<0: continue
        else:
            p=[]
            for a in range(3):
                x,q=v[a];y,r=v[(a+1)%3]
                if x>=0:p.append(q)
                if (x>=0)!=(y>=0): u=x/(x-y);p.append({k:q[k]+(r[k]-q[k])*u for k in q})
        for q in p:
            for k in out: out[k].append(q[k])
        IX+=[[n,n+i,n+i+1] for i in range(1,len(p)-1)];n+=len(p)
    return {**{k:np.array(v) for k,v in out.items()},'I':np.array(IX,int).reshape(-1,3)}
def sec(m,f): return {**m,'I':m['I'][f(m['P'][m['I']].mean(1),m['U'][m['I']].mean(1))]}
# --- doku ---
def maskele(im,tur,ref=None):
    a=np.asarray(im.convert('RGB')).astype(float)/255;r,g,b=a[...,0],a[...,1],a[...,2];l=a.mean(2)
    if tur is None: return np.dstack([a,np.zeros_like(l)])
    if tur=='kirmizi': k=np.clip(((r-(g+b)/2)/(r+.02)-.18)/.16,0,1)*np.clip((r-.13)/.08,0,1);v=r
    if tur=='mavi': k=np.clip(((b-r)/(b+.02)-.2)/.2,0,1)*np.clip((b-.16)/.1,0,1);v=b
    if tur=='ak': k=np.clip((l-.6)/.15,0,1)*np.clip(1.6-(a.max(2)-a.min(2))/.1,0,1);v=l
    if tur=='ak2': k=np.clip((l-.36)/.1,0,1)*np.clip(1.6-(a.max(2)-a.min(2))/.1,0,1);v=l
    d=np.median(v[k>.8]);boya=np.clip(v/d*.96,0,1);return np.dstack([a*(1-k[...,None])+boya[...,None]*k[...,None],k])
def yapistir(P,boy,izgara):
    A=np.zeros((boy,boy,4));A[...,:3]=1;h=boy//izgara
    for i,(im,tur) in enumerate(P):
        y=maskele(im,tur);q=Image.fromarray((y*255).astype(np.uint8),'RGBA') ;q=Image.merge('RGBA',[c.resize((h,h),Image.LANCZOS) for c in q.split()]);A[i//izgara*h:(i//izgara+1)*h,i%izgara*h:(i%izgara+1)*h]=np.asarray(q)/255
    A[-6:,-6:]=(1,1,1,0);return A
def dokuyaz(A,ad):
    a=(A*255).clip(0,255).astype(np.uint8);a[...,3]=128+a[...,3]//2;Image.fromarray(a,'RGBA').save(f'{CIK}/doku/arac-{ad}.webp',quality=78,method=6,exact=True,alpha_quality=70)
def al(g,ad,kural,izgara=1,ek=None):       # kural(parça adı, malzeme adı) -> None | dict(k='cam'|'govde'|..., renk, mod, isik, doku)
    L={}
    for q in g.parcalar():
        mn=g.j['materials'][q['mal']]['name'];r=kural(q['ad'],mn,q)
        for s in (r if isinstance(r,list) else [r] if r else []):
            I=q['I'] if 'sec' not in s else q['I'][s['sec'](q['P'][q['I']].mean(1),q['U'][q['I']].mean(1))]
            if not len(I): continue
            n=len(q['P']);P,N,U=q['P'],q['N'],q['U'];u=np.full((n,2),1-3/1024)
            if 'doku' in s:
                V=U[I];kay=np.floor(V.mean(1)+1e-6);u=np.clip(V-kay[:,None],.002,.998).reshape(-1,2);P=P[I].reshape(-1,3);N=N[I].reshape(-1,3);I=np.arange(len(P)).reshape(-1,3);n=len(P);i=s['doku'];u=(u+[i%izgara,i//izgara])/izgara
            L.setdefault(s.get('k','govde'),[]).append(dict(P=P,N=N,U=u,I=I,C=np.tile([*s.get('renk',(1,1,1)),s.get('mod',YOK)/255],(n,1)),L=np.full(n,float(s.get('isik',0)))))
    return {k:birlesik(v) for k,v in L.items()}
def donustur(M,R,olcek,kay):
    R=np.array(R,float)
    for m in M.values(): m['P']=(m['P']@R.T)*olcek+kay; m['N']=m['N']@R.T
def otur(M,boy,on):        # on: modelin önü hangi eksende; +z ileri, tabana ve merkeze oturt
    R={'z':[[1,0,0],[0,1,0],[0,0,1]],'-z':[[-1,0,0],[0,1,0],[0,0,-1]],'-x':[[0,0,1],[0,1,0],[-1,0,0]]}[on];donustur(M,R,1,0);T=np.concatenate([m['P'][np.unique(m['I'])] for m in M.values()]);a,b=T.min(0),T.max(0);s=boy/(b[2]-a[2]);g=M['govde']['P'];donustur(M,np.eye(3),s,[-(a[0]+b[0])/2*s,-a[1]*s,-(a[2]+b[2])/2*s])
def tekerler(m,x=0):         # sağ ön ve sağ arka yerine tek teker: merkezleri bul
    c=m['P'][m['I']].mean(1);out=[]
    for z in (1,-1): s=m['I'][(c[:,0]>x)&(c[:,2]*z>0)];p=m['P'][np.unique(s)];out.append(((p.min(0)+p.max(0))/2,s,p))
    return out
bin_=bytearray();META={}
def yaz(m,cam=False):
    P=m['P'];e=float(np.abs(P).max())*1.0001;n=len(P);r=np.zeros(n,np.dtype([('p','<i2',3),('l','<i2'),('n','i1',4),('u','<u2',2),('c','u1',4)]));r['p']=np.round(P/e*32767);r['l']=np.round(m['L']*4096);N=m['N']/(np.linalg.norm(m['N'],axis=1,keepdims=True)+1e-9);r['n'][:,:3]=np.round(N*127);r['u']=np.round(np.clip(m['U'],0,1)*65535);r['c']=np.round(np.clip(m['C'],0,1)*255)
    I=mo.optimize_vertex_cache if 0 else m['I'];assert n<65536;o=len(bin_);bin_.extend(r.tobytes());i=len(bin_);bin_.extend(np.asarray(I,'<u2').tobytes());
    while len(bin_)%4: bin_.append(0)
    return [o,n,i,int(np.size(I)),round(e,5)]
def bitir(ad,M,seviye,teker=None,ek=None):
    q={'g':[yaz(sadele(M['govde'],h,e)) for h,e in seviye]}
    if 'cam' in M: q['c']=[yaz(sadele(M['cam'],max(60,h//9),.03)) for h,e in seviye[:2]]
    T=np.concatenate([m['P'][np.unique(m['I'])] for k,m in M.items() if k in('govde','cam')]);q['b']=[T.min(0).round(3).tolist(),T.max(0).round(3).tolist()]
    for k in ('kapi','ic'):
        if k in M: q[k]=yaz(sadele(M[k],1500 if k=='kapi' else 2200,.02))
    if teker: q['t']=teker
    if ek: q.update(ek)
    META[ad]=q;print(ad,[x[3]//3 for x in q['g']],'cam',[x[3]//3 for x in q.get('c',[])],'kutu',q['b'],{k:q[k][3]//3 for k in('kapi','ic') if k in q},teker and teker['y'])
ARABA=[(5200,.015),(1700,.09),(420,.2)]
# ---- Zhabotinsky arabaları ----
def zhab(kod,ad,boy,dokular,kural,on='-x',izg=2,sil=None):
    g=Glb(GLB+kod+'.glb');M=al(g,ad,kural,izg);otur(M,boy,on);D=[];mn={m['name']:m for m in g.j['materials']}
    for n,tur in dokular: D.append((g.resim(mn[n]['pbrMetallicRoughness']['baseColorTexture']['index']),tur))
    A=yapistir(D,512 if izg==2 and max(d[0].size[0] for d in D)<=512 and 0 else 1024 if izg==2 else 768,izg)
    if sil: sil(A)
    dokuyaz(A,ad);bitir(ad,M,ARABA);return M
S=lambda **k:k
def sedan(ad,m,q):
    c=q['P'][:,0]
    if m in('solar_glass',): return S(k='cam') if ad.startswith('glass') else None
    if m=='solar_void': return S(renk=srgb(0x0a0b0c))
    if m=='solar_body': return S(mod=BOYA)
    if m=='solar_glass_rim': return S(renk=srgb(0x0c0d0e))
    if m=='07_-_Default': return S(renk=(.55,.57,.6),isik=.5)
    if m=='plastic': return S(renk=srgb(0x101112))
    if m=='solar_headlights': return S(doku=1,isik=.45 if 'stop' in ad or 'head' in ad else 0)
    return S(doku=2 if 'tier' in m else 0)
zhab('7fd6e157','sedan',4.45,[('solar_bottom',None),('solar_headlights',None),('solar_tier',None)],sedan)
def suv(ad,m,q):
    if m=='dust_glass': return S(k='cam') if ad.startswith('glass') else None
    if m=='dust_void': return S(renk=srgb(0x0a0b0c))
    if m=='dust_body': return S(mod=BOYA)
    if m=='dust_glass_rim': return S(renk=srgb(0x0c0d0e))
    if m=='dust_headlights': return S(doku=1,isik=.45)
    return S(doku=2 if 'tier' in m else 0)
zhab('2866efdf','suv',4.32,[('dust_bottom',None),('dust_headlights',None),('WX220_tier_1t',None)],suv)
def hatch(ad,m,q):
    if m=='GLASS': return None if 'headl' in ad else S(k='cam')
    if 'INTER' in m: return S(renk=srgb(0x0a0b0c)) if ad.startswith('body') else None
    return S(doku=0,mod=MASKE if 'wheel' not in ad else YOK,isik=.4 if ad.startswith('headl') else 0)
zhab('055ff8a2','hatch',3.98,[('MODERNHATCH_body','ak2')],hatch,izg=1)
def kamyonet(ad,m,q):
    if m=='LIGHTS_GLASS': return None
    if m=='GLASS': return S(k='cam')
    if m=='VOID': return S(renk=srgb(0x0a0b0c))
    if m=='BODY': return [S(mod=BOYA,sec=lambda c,u:c[:,0]<-52),S(renk=(.86,.87,.86),sec=lambda c,u:c[:,0]>=-52)]
    if m in('PLASTIC','07_-_Default'): return S(renk=srgb(0x151719))
    if m=='METALL': return S(renk=(.45,.46,.47))
    if m=='LIGHT': return S(doku=1,isik=.45)
    return S(doku={'BOTTOM':0,'material':2,'TIRE':3}[m])
zhab('3be03b6a','kamyonet',6.0,[('BOTTOM',None),('LIGHT',None),('material',None),('TIRE',None)],kamyonet)
def logan(ad,m,q):
    if ad.startswith('Glass'): return S(k='cam')
    if m=='glass' or re.match('Lable|Antana|Kuzov_Bak|Bolt|Vihlop|Bak_|Dno_[123]|Salon|Sid|Dop|Nomer|Ramka',ad): return S(renk=srgb(0x0a0b0c)) if ad.startswith('Salon_1') else None
    if ad.startswith('Dno') or ad.startswith('Podk'): return S(renk=srgb(0x101112))
    y='Fonar' in ad or 'Fara' in ad or 'Povor' in ad;return S(doku=0,renk=(.62,.05,.03) if 'Fonar' in ad else (1,1,1),mod=YOK if y or 'Rezina' in ad or 'Disk' in ad or 'Dvorn' in ad else MASKE,isik=.4 if y else 0)
zhab('e4f9463f','logan',4.25,[('Kuzov1','kirmizi')],logan,on='z',izg=1)
def lada(ad,m,q):
    if m=='Interior' or m=='Details_Transparent': return None
    if m=='Windows': return S(k='cam')
    return S(doku={'CarBody':0,'Details':1,'Bottom':2}[m],mod=MASKE if m=='CarBody' else YOK)
def ladaSil(A): A[80:260,512:548,:3]=.05;A[0:200,512+285:512+318,:3]=.05
zhab('91270dab','murat',4.13,[('CarBody','kirmizi'),('Details',None),('Bottom',None)],lada,on='z',sil=ladaSil)
json.dump(META,open(B+'/ara.json','w'));exec(open(B+'/minibus.py').read())
s=f"/* uret/ klasöründe üretilir, elle düzenlenmez. Kaynak ve yapımcılar: YAYIN.md */\nG.model={{bilgi:{json.dumps(META,separators=(',',':'))},veri:'{base64.b64encode(bytes(bin_)).decode()}'}};\n";open(CIK+'/js/modeller.js','w').write(s);print(len(s)//1024,'KB')
