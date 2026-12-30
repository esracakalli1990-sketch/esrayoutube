# GLB okuyucu: her parça için (ad, malzeme, konum, normal, uv, üçgen) dünya uzayında
import json,struct,io,numpy as np
from PIL import Image
CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
class Glb:
    def __init__(s,yol):
        d=open(yol,'rb').read();n=struct.unpack('<I',d[12:16])[0];s.j=json.loads(d[20:20+n]);s.b=d[28+n:];s._r={}
    def erisim(s,i):
        a=s.j['accessors'][i];v=s.j['bufferViews'][a['bufferView']];t=np.dtype(CT[a['componentType']]);c=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or t.itemsize*c
        r=np.ndarray((a['count'],c),t,s.b,o,(st,t.itemsize)).copy();return r
    def resim(s,ti):
        k=s.j['textures'][ti].get('source')
        if k not in s._r: im=s.j['images'][k];v=s.j['bufferViews'][im['bufferView']];o=v.get('byteOffset',0);s._r[k]=Image.open(io.BytesIO(s.b[o:o+v['byteLength']]))
        return s._r[k]
    def parcalar(s):
        out=[];J=s.j
        def M(n):
            if 'matrix' in n: return np.array(n['matrix'],float).reshape(4,4).T
            m=np.eye(4);x,y,z,w=n.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);m[:3,:3]=R*np.array(n.get('scale',[1,1,1]));m[:3,3]=n.get('translation',[0,0,0]);return m
        def git(i,p):
            n=J['nodes'][i];m=p@M(n)
            if 'mesh' in n:
                for q in J['meshes'][n['mesh']]['primitives']:
                    if q.get('mode',4)!=4: continue
                    a=q['attributes'];P=s.erisim(a['POSITION']).astype(float)@m[:3,:3].T+m[:3,3];N=s.erisim(a['NORMAL']).astype(float)@np.linalg.inv(m[:3,:3]);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
                    U=s.erisim(a['TEXCOORD_0']).astype(float) if 'TEXCOORD_0' in a else np.zeros((len(P),2));I=s.erisim(q['indices']).reshape(-1,3).astype(int)
                    if np.linalg.det(m[:3,:3])<0: I=I[:,::-1]
                    out.append(dict(ad=n.get('name',''),mal=q.get('material',0),P=P,N=N,U=U,I=I))
            for c in n.get('children',[]): git(c,m)
        for i in J['scenes'][J.get('scene',0)]['nodes']: git(i,np.eye(4))
        return out
