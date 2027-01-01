"""kunye.txt -> js/veri/kmp-cephe2.js : her satır haritadaki sıra numarasıyla yazılır, oyunda binanın köşe ortalamasıyla bulunur."""
import json,math,re,os
K=os.path.dirname(os.path.abspath(__file__));J=os.path.join(K,'../../js/')
s=open(J+'veri/kmp.js').read();V=json.loads(s[s.index('{'):s.rindex('}')+1])
c=open(J+'cephe.js').read();t=c[c.index('const TUR = {'):];t=t[:t.index('};')]
TUR={(a or b).strip("'"):(z,y,int(v)) for a,b,z,y,v in re.findall(r"(?:('[^']+')|([A-ZÇĞİÖŞÜ]+)): \['(#\w+)', '(#\w+)', (\d+)\]",t)}
def orta(c):n=len(c)//2;return round(sum(c[::2])/n,1),round(sum(c[1::2])/n,1)
def at(h,q):
    r=V['rota'][h];R=list(zip(r[::2],r[1::2]));p=0
    for (a,b),(e,g) in zip(R,R[1:]):
        L=math.hypot(e-a,g-b)
        if p+L>=q:u=(q-p)/L;return a+(e-a)*u,b+(g-b)*u,(e-a)/L,(g-b)/L
        p+=L
def dukkan(m):
    a,_,te=m.partition('~');p=a.split(':');ad=p[0]
    d=TUR.get(ad,('#3a3d40','#ffffff',0));z,y,v=d
    if len(p)>2:z,y='#'+p[1],'#'+p[2]
    if len(p)>3:v=int(p[3])
    return f"['{ad}','{z}','{y}',{v}"+(f",0x{te}]" if te else ']')
def kunye(g,ek,dk,ters=0):
    if ters:ek,dk=cevir(ek,dk)
    k,r,d,p=g.split();o=[f'k:{k}',f'r:0x{r}',f'd:{d}',f'p:{p}']
    for e in filter(None,ek.split(',')):
        a,b=e.split('=')
        if a=='cati':o.append("cati:'%s'"%{'t':'teras','k':'kiremit','c':'cam','cam':'cam'}[b])
        elif a=='pt':o.append('pt:['+','.join(f"'{x}'" for x in b.split('+'))+']')
        elif a in('b','c'):
            q=[]
            for x in b.split('/'):
                m=x.split('-');q.append('['+','.join([m[0],m[1],('0x' if a=='b' else '')+m[2]]+m[3:])+']')
            o.append(f"{a}:[{','.join(q)}]")
        elif a=='d':o[2]=f'd:{b}'
        elif a in('z','m','yan','kose'):o.append(f'{a}:{b}')
        elif a=='dky':pass
        else:o.append(f'{a}:0x{b}')
    if dk.strip()=='BOS':o.append('dk:[]')
    elif dk.strip():
        # iki sözcüklü adlar: büyük harfle başlayıp ':' ya da '~' taşımayan parça sonrakine eklenir
        ps=dk.split();out=[];i=0
        while i<len(ps):
            w=ps[i]
            while i+1<len(ps) and ':' not in w and '~' not in w and w not in TUR:i+=1;w+=' '+ps[i]
            out.append(w);i+=1
        if ters:out.reverse()
        o.append('dk:['+','.join(map(dukkan,out))+']')
    o.append('bol:1')
    return '{'+','.join(o)+'}'
def yan(h,x,z):      # bina gidiş yönüne göre sağda mı (+) solda mı (-)
    r=V['rota'][h];R=list(zip(r[::2],r[1::2]));en=(1e9,0)
    for (a,b),(e,g) in zip(R,R[1:]):
        dx,dz=e-a,g-b;t=max(0,min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz or 1)));X,Z=x-a-dx*t,z-b-dz*t;en=min(en,(math.hypot(X,Z),Z*dx-X*dz))
    return 1 if en[1]>0 else -1
def cevir(ek,dk):
    # listeler yol alış sırasıyla yazılır; sağdaki bina karşıdan bakınca sağdan sola okunur
    def f(m):
        q=m.group(0);a,b=q.split('=');y=[]
        for x in b.split('/'):
            s,t,*k=x.split('-');y.append('-'.join([f'{1-float(t):.3g}',f'{1-float(s):.3g}',*k]))
        return a+'='+'/'.join(y)
    return re.sub(r'(?<![a-z])[bc]=[^,|]+',f,ek),dk
B=[];E=[];gor=set();yon=0
for l in open(K+'/kunye.txt'):
    l=l.rstrip('\n')
    if l[:1]=='#' and re.match('# (GİDİŞ|DÖNÜŞ|haritada)',l):yon=int('DÖNÜŞ' in l)
    if not l or l[0]=='#':continue
    if '!' in l[:6]:
        i,a=l.split('!',1);assert i not in gor,i;gor.add(i);x,z=orta(V['bina'][int(i)][4]);B.append(f'[{x},{z},{{anit:{a}}}]');continue
    b,g,ek,dk=l.split('|')
    if b[0]=='+':
        h,yn,s0,s1,o0,o1,*kd=map(float,b[1:].split());f=lambda q,o:(lambda a:(round(a[0]-a[3]*o*yn,1),round(a[1]+a[2]*o*yn,1)))(at(int(h),q))
        P=[f(s0,o0),f(s1,o0),f(s1,o1),f(s0,o1)] if yn>0 else [f(s1,o0),f(s0,o0),f(s0,o1),f(s1,o1)]
        c=[v for p in P for v in p];E.append(json.dumps([c,str(int(kd[0]))] if kd else c,separators=(',',':')));x,z=orta(c)
    else:assert b not in gor,b;gor.add(b);x,z=orta(V['bina'][int(b)][4])
    B.append(f'[{x},{z},{kunye(g,ek,dk,(yn if b[0]=="+" else yan(yon,x,z))>0)}]')
open(J+'veri/kmp-cephe2.js','w').write('/* uret/harita/kunye.py üretir, kaynağı kunye.txt. Kat, renk, çıkma ve dükkân türleri sokak fotoğraflarına bakılarak yazıldı; gerçek işletme adı yoktur. */\nG.cepheVeri.bina.push(\n'+',\n'.join(B)+');\nG.cepheVeri.ek.push('+','.join(E)+');\n')
print(len(B),'künye',len(E),'ek bina')
