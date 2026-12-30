def bul(m,yari):       # aynı tekerin dış yüzü: sağ (+x) teker, merkezi 0
    out=[]
    for c,s,p in tekerler(m): out.append((c,s))
    c,s=out[0];k={**m,'I':s};k['P']=m['P']-c;p=k['P'][np.unique(s)];r=(p[:,1].max()-p[:,1].min())/2;return dict(v=yaz(sadele(k,1300,.02)),d=yaz(sadele(k,240,.12)),r=round(float(r),3),y=[round(float(abs(out[0][0][0])),3),*[round(float(o[0][2]),3) for o in out],round(float(c[1]),3)])
MB=[(8500,.01),(2600,.04),(520,.15)]
# ---- Ducato ----
g=Glb(GLB+'8a651ad1.glb')
R_={'brakelights_red':((.55,.03,.02),.35),'back_blinkers':((.9,.4,.05),.2),'rearlights_white':((.9,.9,.88),.05),'chrome':((.74,.76,.78),0),'black_plastic':((.03,.032,.035),0),'blinker_lamps':((.95,.45,.05),.35),'front_lamps':((1,.96,.86),1),'sits_leather':((.13,.14,.16),0),'interior':((.3,.27,.24),0),'panel':((.12,.12,.13),0),'metal':((.62,.64,.66),0),'wheel_rubber':((.017,.017,.019),0),'brakes':((.2,.2,.2),0),'metal_dark':((.3,.3,.31),0),'mirror_left':((.4,.47,.52),0),'mirror_right':((.4,.47,.52),0)}
def duc(ad,m,q):
    a=ad.replace('ducato-14_','')
    if 'wheel_' in a and a[2:3]=='_': r=R_[m];return S(k='teker',renk=(1,1,1) if m=='metal' else r[0],mod=BOYA if m=='metal' else YOK)
    if a.startswith('interior') or a.startswith('driving'): return S(k='ic',renk=R_.get(m,((.3,.3,.3),0))[0])
    if m=='glass': return S(k='cam') if a.startswith('exterior') else None
    if m=='varnish': return S(mod=BOYA)
    return S(renk=R_[m][0],isik=R_[m][1])
M=al(g,'ducato',duc);donustur(M,np.eye(3),.01,[0,0,0])
def uzatD(m):
    P=m['P'];z=P[:,2].copy();a,b,e=-.98,.30,.80;P[:,2]=np.where(z<a,z-e,np.where(z<b,b-(b-z)*(b-a+e)/(b-a),z))+e/2+.0;y=P[:,1];P[:,1]=np.where(y>1.28,1.28+(y-1.28)*1.24,y)
for k,m in M.items(): uzatD(m) if k!='teker' else None
t=M.pop('teker');t['P'][:,2]=np.where(t['P'][:,2]<0,t['P'][:,2]-.8,t['P'][:,2])+.4
# amblemler: ön panjur ve arka kapıdaki yuvarlak
def bilesen(m):
    u=np.unique(np.round(m['P']*2000).astype(int),axis=0,return_inverse=True)[1].reshape(-1);p=np.arange(u.max()+1)
    def f(x):
        while p[x]!=x: p[x]=p[p[x]];x=p[x]
        return x
    for t_ in u[m['I']]:
        a=f(t_[0])
        for b in t_[1:]: p[f(b)]=a
    return np.array([f(x) for x in u[m['I'][:,0]]])
G0=M['govde'];bl=bilesen(G0);tut=np.ones(len(G0['I']),bool)
for b in np.unique(bl):
    s=bl==b;p=G0['P'][np.unique(G0['I'][s])];a,c=p.min(0),p.max(0);o=(a+c)/2;d=c-a
    if d[0]<.3 and d[1]<.16 and d[2]<.2 and ((o[2]>2.7 and abs(o[0])<.09 and .74<o[1]<.98) or (o[2]<-2.4 and 1.0<o[1]<1.5 and d[0]<.16 and abs(d[0]-d[1])<.05)): print('amblem?',o.round(2),d.round(2),s.sum(),G0['C'][G0['I'][s][0][0]].round(2));tut[s]=False
G0['I']=G0['I'][tut]
KZ=(-.40,.74)                        # sağ (−x) sürgülü kapı
import copy
sag=sec(G0,lambda c,u:(c[:,0]<-.80)&(c[:,1]>.40)&(c[:,1]<2.36));diger=sec(G0,lambda c,u:~((c[:,0]<-.80)&(c[:,1]>.40)&(c[:,1]<2.36)))
kp=kirp(kirp(sag,2,KZ[0],True),2,KZ[1],False);M['govde']=birlesik([diger,kirp(sag,2,KZ[1],True),kirp(sag,2,KZ[0],False)]);M['kapi']=kp
bitir('ducato',M,MB,bul(t,.35),{'kz':KZ})
# ---- Renault Master ----
g=Glb(GLB+'ea6ccab9.glb');mr=np.asarray(g.resim(1).convert('RGB')).astype(float)/255 if 1 else 0
im=g.resim(g.j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']).convert('RGB');mr=np.asarray(g.resim(g.j['materials'][0]['pbrMetallicRoughness']['metallicRoughnessTexture']['index']).convert('RGB'))/255
A=yapistir([(im,None)],1024,1);
a=np.asarray(im)/255.;l=a.mean(2);sat=a.max(2)-a.min(2);H=512
for (x0,y0,x1,y1) in ((125,168,228,212),(135,300,240,340),(424,165,466,207)): A[y0*2:y1*2,x0*2:x1*2,:3]=.96
q=np.array(Image.fromarray((A[...,:3]*255).astype(np.uint8)).convert('RGB'))/255.;l=q.mean(2);sat=q.max(2)-q.min(2);k=np.clip((l-.62)/.12,0,1)*np.clip(1-sat/.1,0,1);A[...,3]=k;A[...,:3]=q*(1-k[...,None])+np.clip(q/.98,0,1)*k[...,None];A[-6:,-6:]=(1,1,1,0);cg=np.asarray(Image.fromarray(((mr[...,2]>.7)&(mr[...,1]<.35)).astype(np.uint8)*255).resize((1024,1024),Image.BILINEAR))/255.;A[...,:3]*=(1-.8*cg)[...,None];A[...,3]*=1-cg;dokuyaz(A,'master')
def cammi(c,u): i=(np.clip(u%1,0,.999)*mr.shape[0]).astype(int);z=mr[i[:,1],i[:,0]];return (z[:,2]>.7)&(z[:,1]<.35)
def ren(ad,m,q): return S(k='teker',doku=0) if ad.startswith('PNEU') else S(doku=0,mod=MASKE)
M=al(g,'master',ren);M_={k:v for k,v in M.items()};otur(M,5.9,'-z');t=M.pop('teker')
bitir('master',M,[(1700,.01),(900,.05),(420,.15)],bul(t,.38))
# ---- Zuk ----
g=Glb(GLB+'bb4OJb5V.glb');pm=g.j['materials'][0]['pbrMetallicRoughness'];im=g.resim(pm['baseColorTexture']['index']).convert('RGB');d=ImageDraw.Draw(im);d.rectangle((15,485,150,520),fill=(20,20,20));d.rectangle((105,595,260,640),fill=(22,22,22));A=yapistir([(im,'mavi')],1024,1);dokuyaz(A,'emektar')
mr2=np.asarray(g.resim(pm['metallicRoughnessTexture']['index']).convert('RGB'))/255.;ta=np.asarray(im).mean(2)/255
def camZ(c,u): i=(np.clip(u,0,.999)*1024).astype(int);return (mr2[i[:,1],i[:,0],1]<.12)&(ta[i[:,1],i[:,0]]<.12)&(u[:,1]<.56)
tk=lambda c,u:(np.abs(c[:,0]-.005)>.165)&(u[:,0]<.19)&(u[:,1]>.63)&(u[:,1]<.94)
M=al(g,'emektar',lambda ad,m,q:[S(k='teker',doku=0,sec=tk),S(k='cam',sec=lambda c,u:camZ(c,u)&~tk(c,u)),S(doku=0,mod=MASKE,sec=lambda c,u:~tk(c,u)&~camZ(c,u))] if len(q['I'])>50 else None);otur(M,5.2,'z');t=M.pop('teker');print('zuk teker',len(t['I']),'cam',len(M.get('cam',{'I':[]})['I']))
bitir('emektar',M,[(5200,.012),(1900,.05),(480,.15)],bul(t,.36))
