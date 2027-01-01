# Gerçek yol ağından Kocamustafapaşa-Taksim gidiş ve dönüş güzergâhını bulur, rota.json yazar. Veri klasöründe çalıştırılır.
import pyarrow.parquet as pq,networkx as nx,numpy as np,math,gzip,json
from shapely import wkb
from shapely.ops import substring
O=(28.9307,41.0034);KX=111320*math.cos(math.radians(41.02));KY=111132
m=lambda x,y:((x-O[0])*KX,(y-O[1])*KY)
oku=lambda f:np.frombuffer(gzip.open(f).read(),'>i2').reshape(3601,3601)
H=np.vstack([oku('N41E028.hgt.gz'),oku('N40E028.hgt.gz')[1:200]])
def yuk(x,y):
  u=(x-28)*3600;v=(42-y)*3600;i,j=int(v),int(u);a,b=v-i,u-j;return float(H[i,j]*(1-a)*(1-b)+H[i+1,j]*a*(1-b)+H[i,j+1]*(1-a)*b+H[i+1,j+1]*a*b)
S=[x for x in pq.read_table('segment.parquet').to_pylist() if x['subtype']=='road' and x['class'] in('trunk','primary','secondary','tertiary','residential','unclassified','living_street')]
W={'trunk':.8,'primary':1,'secondary':1.1,'tertiary':1.25,'unclassified':1.8,'residential':3.5,'living_street':6}
G=nx.DiGraph()
for x in S:
  g=wkb.loads(x['geometry']);c=sorted(x['connectors'],key=lambda q:q['at']);ileri=geri=True
  for k in x['access_restrictions'] or []:
    w=k['when'] or {}
    if k['access_type']=='denied' and not w.get('mode') and not w.get('during'):
      h=w.get('heading')
      if h=='backward':geri=False
      elif h=='forward':ileri=False
      elif not w.get('using') and not w.get('recognized') and not w.get('vehicle'):ileri=geri=False
  ad=(x['names'] or {}).get('primary') or '-'
  for a,b in zip(c,c[1:]):
    l=substring(g,a['at'],b['at'],normalized=True);p=list(l.coords);q=[m(*z) for z in p];L=sum(math.dist(*z) for z in zip(q,q[1:]))
    for ok,u,v,pp in((ileri,a,b,p),(geri,b,a,p[::-1])):
      if ok:G.add_edge(u['connector_id'],v['connector_id'],w=L*W[x['class']],L=L,ad=ad,p=pp,s=x['class'])
    for n,z in((a,p[0]),(b,p[-1])):
      if n['connector_id'] in G:G.nodes[n['connector_id']]['k']=z
B=max(nx.strongly_connected_components(G),key=len);G=G.subgraph(B).copy();N=list(G);NK=np.array([m(*G.nodes[n]['k']) for n in N])
yak=lambda x,y:N[int(np.argmin(((NK-np.array(m(x,y)))**2).sum(1)))]
def yol(P):
  r=[]
  for a,b in zip(P,P[1:]):
    q=nx.shortest_path(G,yak(*a),yak(*b),'w');r+=[G.edges[z] for z in zip(q,q[1:])]
  return r
KMP=(28.9307,41.0034);YUS=(28.9476,41.0098);KOP=(28.9641,41.0237);TAK=(28.9834,41.0371);TAR=(28.9807,41.0364)
son={}
for ad,P in(('gidiş',[KMP,YUS,KOP,TAK]),('dönüş',[TAR,KMP])):
  r=yol(P);son[ad]=r;print('\n',ad,round(sum(e['L'] for e in r)),'m');o=None;t=0
  for e in r+[{'ad':None,'L':0}]:
    if e['ad']!=o:
      if o:print('  ',o,round(t));
      o=e['ad'];t=0
    t+=e['L']
  h=[yuk(*z) for e in r for z in e['p']];print('  yükseklik',h[0],'->',h[-1],'min',min(h),'max',max(h))
json.dump({k:[z for e in r for z in e['p']] for k,r in son.items()},open('rota.json','w'))
