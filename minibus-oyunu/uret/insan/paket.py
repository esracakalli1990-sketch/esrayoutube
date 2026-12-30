# Rocketbox insanlarını oyuna hazırlar: sadeleştirme, 2 ortak doku, kısa hareketler. Çıktı: js/insanlar.js + doku/insan-*.webp
# kullanım: python -I paket.py <cikar.js çıktısı 'ham' klasörü> <rocketbox klasörü> <oyun klasörü>
import sys,os,json,base64,glob,ctypes as ct,numpy as np
from PIL import Image
from meshoptimizer._loader import lib as LB
HAM,RB,CIK=sys.argv[1:4];B=os.path.dirname(os.path.abspath(__file__))
LB.meshopt_simplifyWithAttributes.argtypes=[ct.c_void_p,ct.c_void_p,ct.c_size_t,ct.c_void_p,ct.c_size_t,ct.c_size_t,ct.c_void_p,ct.c_size_t,ct.c_void_p,ct.c_size_t,ct.c_void_p,ct.c_size_t,ct.c_float,ct.c_uint,ct.c_void_p];LB.meshopt_simplifyWithAttributes.restype=ct.c_size_t
SEV=[(2600,.01),(900,.03),(300,.08)]
def sade(P,at,w,I,hedef,hata):
    I=np.ascontiguousarray(I,np.uint32).reshape(-1);d=np.zeros_like(I);n=LB.meshopt_simplifyWithAttributes(d.ctypes.data,I.ctypes.data,len(I),P.ctypes.data,len(P),12,at.ctypes.data,at.shape[1]*4,w.ctypes.data,len(w),None,hedef*3,hata,0,None);return d[:n].reshape(-1,3)
bin_=bytearray();KISI=[];BOY=2048;KW,KH=341,682;ATL=[Image.new('RGBA',(BOY,BOY),(90,80,75,255)) for _ in range(2)]
YER={'body':(0,0,341,300),'head':(0,300,341,232),'opacity':(0,532,341,150),'helmet':(0,532,170,150),'tools':(170,532,171,150)}
al=lambda j,k,t,s:np.frombuffer(base64.b64decode(j[k]),t).reshape(-1,s) if s>1 else np.frombuffer(base64.b64decode(j[k]),t)
for no,ad in enumerate(open(B+'/liste.txt').read().split()):
    j=json.load(open(f'{HAM}/{ad}.json'));P=al(j,'P','f4',3)*.01;N=al(j,'N','f4',3);U=al(j,'U','f4',2);SI=al(j,'SI','u1',4);SW=al(j,'SW','f4',4);ML=al(j,'ML','u1',1);assert not j['I']
    at=ATL[no//18];kx,ky=no%6*KW,no%18//6*KH;V=np.zeros((len(P),2))
    for m,mt in enumerate(j['mt']):
        s=mt.split('_')[-1];x,y,w,h=YER[s];im=Image.open(glob.glob(f'{RB}/Assets/Avatars/*/{ad}/Textures/{mt}_color.tga')[0])
        if s!='opacity': im=im.convert('RGB').convert('RGBA')
        at.paste(im.convert('RGBA').resize((w,h),Image.LANCZOS),(kx+x,ky+y));q=ML==m
        if not q.any(): continue
        u=U[q];t=np.floor(u.reshape(-1,3,2).mean(1)+1e-6).repeat(3,0);u=u-t;tas=((u<-.01)|(u>1.01)).mean()
        if tas>.005: print(ad,s,'uv taşması',round(float(tas),3))
        u=np.clip(u,1.5/w,1-1.5/w);V[q]=np.stack([(kx+x+u[:,0]*w)/BOY,1-(ky+y+(1-u[:,1])*h)/BOY],1)
    # kaynat
    K=np.concatenate([np.round(P*5000),np.round(N*20),np.round(V*8000),ML[:,None]],1).astype(np.int64);_,i,t=np.unique(K,axis=0,return_index=True,return_inverse=True);I=t.reshape(-1,3);I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]
    P,N,V,SI,SW=np.ascontiguousarray(P[i],np.float32),N[i],V[i],SI[i],SW[i];kafa=(SI[:,0]>=5)&(SI[:,0]<=6)&(SW[:,0]>.5)
    A=np.ascontiguousarray(np.concatenate([N,V*6,kafa[:,None]],1),np.float32);W=np.array([.35]*3+[1.6]*2+[.5],np.float32);sv=[]
    for h,e in SEV:
        J=sade(P,A,W,I,h,e);
        if len(J)>h*1.3: J=sade(P,np.ascontiguousarray(A[:,3:]),W[3:]*.3,I,h,.2)
        u,t=np.unique(J,return_inverse=True);n=len(u);r=np.zeros(n,np.dtype([('p','<i2',4),('n','i1',4),('u','<u2',2),('s','u1',4),('w','u1',4)]))
        r['p'][:,:3]=np.round(P[u]/2.2*32767);r['n'][:,:3]=np.round(N[u]*127);r['u']=np.round(np.clip(V[u],0,1)*65535);r['s']=SI[u];w=np.round(SW[u]*255);w[:,0]+=255-w.sum(1);r['w']=w
        o=len(bin_);bin_.extend(r.tobytes());b=len(bin_);bin_.extend(t.astype('<u2').tobytes());
        while len(bin_)%4: bin_.append(0)
        sv.append([o,n,b,int(t.size)])
    # iskelet: bağlama matrisleri (dünya), sütun sıralı
    M=np.array(j['bag'],np.float64).reshape(21,16);M[:,12:15]*=.01
    KISI.append({'a':no//18,'f':int('Female' in ad),'g':sv,'b':np.round(M[:,[0,1,2,4,5,6,8,9,10,12,13,14]],4).reshape(-1).tolist()});print(no,ad,[s[3]//3 for s in sv],[s[1] for s in sv])
AT=j['at'];KL={}
for ad,k in [('yuru_e','m_walk_neutral_01'),('yuru_k','f_walk_neutral_01'),('dur_e','m_idle_neutral_01'),('dur_k','f_idle_neutral_01'),('bekle_e','m_idle_waiting_01'),('bekle_k','f_idle_waiting_01'),('bak_e','m_idle_look_around_01'),('bak_k','f_idle_look_around_01'),('otur','m_sit_chair_idle_neutral_01'),('masa','m_sit_table_idle_neutral_01'),('omuz','m_sit_chair_gestic_shrug_01'),('konus','m_gestic_talk_neutral_01'),('tamir','m_work_mid')]:
    h=json.load(open(f'{HAM}/{k}.json'));F=h['F'];n=h['kare'];p=np.array([f['p'] for f in F])*.01;Q=np.array([f['q'] for f in F]);yol=p[-1]-p[0];ad_=ad.startswith('yuru')
    if ad_: p=p-np.linspace(0,1,n+1)[:,None]*yol*[1,0,1]
    p[:,[0,2]]-=p[:,[0,2]].mean(0) if ad_ else p[:1,[0,2]]
    for i in range(1,n+1): Q[i]*=np.where((Q[i]*Q[i-1]).sum(-1,keepdims=True)<0,-1,1)
    g=0 if ad_ else 6       # dönüşü yumuşat: son kareler başa karışır
    for i in range(g):
        a=(i+1)/(g+1);z=n-g+1+i;q0=Q[0]*np.where((Q[z]*Q[0]).sum(-1,keepdims=True)<0,-1,1);Q[z]=Q[z]*(1-a)+q0*a;p[z]=p[z]*(1-a)+p[0]*a
    Q/=np.linalg.norm(Q,axis=-1,keepdims=True);o=len(bin_);bin_.extend(np.round(Q[:n]*32767).astype('<i2').tobytes());b=len(bin_);bin_.extend(np.round(p[:n]*8000).astype('<i2').tobytes())
    while len(bin_)%4: bin_.append(0)
    KL[ad]=[o,b,n,round(h['sure'],3),round(float(np.hypot(yol[0],yol[2])),3) if ad_ else 0];print(ad,KL[ad],np.round(p[0],2))
for i,a in enumerate(ATL): a.save(f'{CIK}/doku/insan-{i}.webp',quality=80,method=6,alpha_quality=60,exact=True)
open(f'{CIK}/js/insanlar.js','w').write('/* uret/insan/ içinde üretilir, elle düzenlenmez. Kaynak: Microsoft Rocketbox (MIT), YAYIN.md */\nG.insanVeri='+json.dumps({'at':AT,'klip':KL,'kisi':KISI},separators=(',',':'))+";G.insanVeri.bin='"+base64.b64encode(bin_).decode()+"';\n")
print(len(bin_)//1024,'KB')
