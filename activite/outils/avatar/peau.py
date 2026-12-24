import bpy,bmesh,re,numpy as np,sys
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath='/home/claude/dl/z_Regions.fbx')
bm=bmesh.new();names=[]
for o in list(bpy.data.objects):
    if o.type!='MESH' or not o.name.endswith('.l') or len(o.data.polygons)<3:continue
    if re.search(r'[Hh]air|Eyelash|Cross|Umbil|perionyx|Nail|Perionyx',o.name):continue
    M=o.matrix_world;v=[M@x.co for x in o.data.vertices];ys=[x.z for x in v];
    if not(max(ys)>1.44 or max(ys)<.16 or (min(abs(x.x) for x in v)>.2 and max(ys)<.9)):continue
    names.append(o.name);b=[bm.verts.new(x) for x in v]
    for p in o.data.polygons:
        try:bm.faces.new([b[i] for i in p.vertices])
        except ValueError:pass
print(len(names),sorted(n for n in names if not n.endswith('.r')))
bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0002)
me=bpy.data.meshes.new('p');bm.to_mesh(me);print(len(me.polygons),sum(e.is_boundary for e in bm.edges))
o=bpy.data.objects.new('p',me);m=o.modifiers.new('s','SUBSURF');m.levels=1
bpy.context.scene.collection.objects.link(o);e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());q=e.to_mesh();q.calc_loop_triangles()
v=np.array([x.co for x in q.vertices]);t=np.array([x.vertices for x in q.loop_triangles])
import pymeshlab as ml
v=np.c_[-v[:,1],v[:,2],-v[:,0]]            # repère avatar, côté gauche (z<0)
c=v[t].mean(1);n=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);A=np.linalg.norm(n,axis=1);ok=A>1e-10;c=c[ok];n=n[ok]/A[ok,None]
import trimesh
t=t[ok];n=-n;mm=trimesh.Trimesh(np.r_[v,v*[1,1,-1]],np.r_[t,t[:,::-1]+len(v)],process=False);from trimesh.ray.ray_pyembree import RayMeshIntersector as RI
R=RI(mm);rng=np.random.default_rng(1);e=np.zeros(len(c));K=32
for _ in range(K):
    d=rng.normal(size=c.shape);d/=np.linalg.norm(d,axis=1,keepdims=True);d=d+n*1.02;d/=np.linalg.norm(d,axis=1,keepdims=True)
    e+=~R.intersects_any(c+n*2e-4,d)
e/=K;g=(e>.12)&(np.abs(c[:,2])>.0035);print('faces externes',g.mean());c=c[g];n=n[g]
c=np.r_[c,c*[1,1,-1]];n=np.r_[n,n*[1,1,-1]]
# bouche le trou de la paume (surface ajustée sur le pourtour)
for sg in(1,-1):
    dy=c[:,1]-.837;dz=c[:,2]*sg-.257;r=np.hypot(dy,dz);a=(c[:,0]>.028)&(n[:,0]>.35);f=a&(r>.0105)&(r<.022);M=lambda y,z:np.c_[np.ones_like(y),y,z,y*y,y*z,z*z]
    k,*_=np.linalg.lstsq(M(dy[f],dz[f]),c[f,0],rcond=None);print('paume',f.sum(),k[0],[(round(q,3),((r>q)&(r<q+.002)&(n[:,0]>.2)&(c[:,1]>.7)).sum(),c[(r>q)&(r<q+.002)&(n[:,0]>.2)&(c[:,1]>.7),0].round(3)[:14].tolist()) for q in np.arange(0,.026,.003)]);g=~((r<.03)&(c[:,0]<.03)&(n[:,0]>.0)&(c[:,1]>.7)&(r<.026));c=c[g];n=n[g]
    gy,gz=[q.ravel() for q in np.meshgrid(np.linspace(-.0105,.0105,16),np.linspace(-.0105,.0105,16))];i=np.hypot(gy,gz)<.0105;gy=gy[i];gz=gz[i];nx=np.c_[np.ones_like(gy),-(k[1]+2*k[3]*gy+k[4]*gz),-(k[2]+k[4]*gy+2*k[5]*gz)*sg];c=np.r_[c,np.c_[M(gy,gz)@k,gy+.837,(gz+.257)*sg]];n=np.r_[n,nx/np.linalg.norm(nx,axis=1,keepdims=True)]
V=[];T=[];k=0
for nom,f,d in(('tete',c[:,1]>1.40,9),('main1',(np.abs(c[:,2])>.2)&(c[:,1]<1)&(c[:,2]>0),8),('pied1',(c[:,1]<.2)&(c[:,2]>0),8)):
    ms=ml.MeshSet();ms.add_mesh(ml.Mesh(vertex_matrix=c[f],v_normals_matrix=n[f]));ms.generate_surface_reconstruction_screened_poisson(depth=d,samplespernode=2.5,pointweight=.8,preclean=True)
    m=ms.current_mesh();a=m.vertex_matrix();b=m.face_matrix();
    from scipy.spatial import cKDTree
    D,_=cKDTree(c[f]).query(a);g=(D[b]<(.03 if nom!='tete' else .018)).all(1);b=b[g];u,i=np.unique(b,return_inverse=True);a=a[u];b=i.reshape(-1,3);print(nom,len(b))
    q0=bpy.data.meshes.new(nom);q0.from_pydata(a.tolist(),[],b.tolist());ob=bpy.data.objects.new(nom,q0);bpy.context.scene.collection.objects.link(ob)
    z=ob.modifiers.new('l','SMOOTH');z.factor=.5;z.iterations=3 if nom=='tete' else 5
    z=ob.modifiers.new('d','DECIMATE');z.ratio={'tete':52000,'main1':15000,'pied1':9000}[nom]/len(b)
    dg=bpy.context.evaluated_depsgraph_get();q1=ob.evaluated_get(dg).to_mesh();q1.calc_loop_triangles();a=np.array([x.co for x in q1.vertices]);b=np.array([x.vertices for x in q1.loop_triangles])
    for s in((1,) if nom=='tete' else (1,-1)):V.append(a*[1,1,s]);T.append((b if s>0 else b[:,::-1])+k);k+=len(a)
np.savez('peau.npz',v=np.concatenate(V),t=np.concatenate(T))
