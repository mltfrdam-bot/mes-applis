import bpy,json,re,numpy as np
D='/home/claude/dl/'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=D+'z_MuscularSystem100.fbx')
# exclus : enveloppes, muscles internes, main et pied (couverts par la peau)
EX=re.compile(r'ascia|ursa|sheath|septum|etinaculum|Cross Section|tarsus|rectus muscle|oblique muscle\.|oblique (inf|sup)|pharyn|palpebr|crico|aryt|glossus|hyoid m|digastric|pterygoid|coccyg|anal|levator ani|Levator|tympani|veli|uvul|intertrans|nterspinal|Rotatores|ultifidus|evatores|nnermost|nternal intercostal|Diaphragm|ubrical|nterossei|igiti minimi (of|muscle)|allucis( brevis|$)|adductor hall|pollicis brevis|Opponens|plantae|digitorum brevis|[Pp]lantar|almar|metacarpal|metatarsal|orbicul|Orbicul|labii|nasi|Nasalis|anguli oris|is oris|Procerus|Mental|Risor|Bucin|Corrug|Temporop|Frontal|Occipitalis|Epicran|asseter|Temporalis|capitis muscle|capitis|Longus colli|ring|Iliopect|Subclav|Transversus|Internal abd|Platysma|Pyramid|Pronator quad|perineal|Bulbo|Ischio|sphincter|Common t|olli muscle|Serratus posterior|Adductor minimus|\(Adductor|Popliteus',0)
KEEP=re.compile(r'Splenius capitis|Levator scap|External abdominal|Sternocleido|Tendon of extensor digitorum longus|Sternohyoid|Tensor fasciae')
A={ # groupe : (motif, os permis)  P bassin C buste T tête ; c cuisse j jambe p pied b bras a avant-bras
'pectoraux':('ectoralis major|Pectoralis minor','Cb'),'épaules':('deltoid','Cb'),'biceps':('biceps brachii','Cba'),'triceps':('triceps brachii|Anconeus','Cba'),'brachial':('Brachialis|Coracobrach','ba'),
'avant-bras':('carpi|digitorum prof|digitorum superf|Extensor digitorum\\.|digiti minimi\\.|indicis|pollicis|Palmaris|Pronator|pronator|Supinator|Brachiorad','ba'),
'abdominaux':('Rectus abdominis|Linea alba','PC'),'obliques':('External abdominal','PC'),'dorsaux':('Latissimus|teres|Teres','PCb'),'dentelé':('Serratus anterior|External interc','C'),
'trapèzes':('trapezius|Rhomboid|Levator scap','CT'),'rotateurs':('Infraspin|Supraspin|Subscap','Cb'),'lombaires':('thoracis|lumborum|Longissimus|Iliocost|Spinalis','PC'),'cou':('Sternocleido|Scalenus|Splenius|Sternohyoid','CT'),
'quadriceps':('Rectus femoris|astus','Pcj'),'psoas':('Psoas|Iliacus','Pc'),'adducteurs':('dductor|Gracilis|Pectineus','Pcj'),'couturier':('Sartorius|Tensor|Iliotibial','Pcj'),
'fessiers':('Gluteus|Obturator|emellus|Quadratus f|Piriform','Pc'),'ischios':('biceps femoris|Semi(memb|tend)','Pcj'),'mollets':('astrocnemius|Soleus|Calcaneal|Plantaris','cjp'),'jambier':('ibialis|ibularis|Extensor (dig|hal)|Flexor (dig|hal)|extensor digitorum longus','jp')}
G=list(A)+['os','peau']
BUD={'obliques':12000,'dorsaux':10000,'abdominaux':14000,'dentelé':9000,'couturier':6000}
out=[];manq=[]
import bmesh
rect=None
def geo(o):
    me=o.data;n=len(me.vertices);v=np.empty(n*3);me.vertices.foreach_get('co',v);v=v.reshape(-1,3)
    M=np.array(o.matrix_world);v=v@M[:3,:3].T+M[:3,3];me.calc_loop_triangles();t=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('vertices',t);t=t.reshape(-1,3)
    if np.linalg.det(M[:3,:3])<0:t=t[:,::-1]
    return np.c_[-v[:,1],v[:,2],-v[:,0]],t   # repère avatar : x devant, y haut, z droite
def dec(o,nmax):
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5/max(1e-9,abs(o.matrix_world.to_scale()[0])));bm.to_mesh(o.data);bm.free()
    k=sum(len(p.vertices)-2 for p in o.data.polygons)
    if k>nmax:
        m=o.modifiers.new('d','DECIMATE');m.ratio=nmax/k
        dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);o2=bpy.data.objects.new(o.name+'_',bpy.data.meshes.new_from_object(e));o2.matrix_world=o.matrix_world;return geo(o2)
    return geo(o)
objs=[o for o in bpy.data.objects if o.type=='MESH' and len(o.data.polygons)]
for o in objs:
    if o.name.startswith('Rectus abdominis') and o.name.endswith('.l'):rect,_=geo(o)
for o in objs:
    n=o.name
    if EX.search(n) and not KEEP.search(n):continue
    g=next((k for k,(m,_) in A.items() if re.search(m,n)),None)
    if not g:manq.append(n);continue
    v,t=geo(o) if g=='obliques' else dec(o,BUD.get(g,5000))
    if g=='obliques': # on ouvre l'aponévrose devant les grands droits
        ys=np.linspace(rect[:,1].min(),rect[:,1].max(),40);lim=np.array([np.abs(rect[np.abs(rect[:,1]-y)<.02][:,2]).max() for y in ys])
        c=v[t].mean(1);t=t[~((np.abs(c[:,2])<np.interp(c[:,1],ys,np.convolve(np.pad(lim,4,'edge'),np.ones(9)/9,'valid'))-.022)&(c[:,0]>0))]
        u,i=np.unique(t,return_inverse=True);v=v[u];t=i.reshape(-1,3)
        me=bpy.data.meshes.new('ob');me.from_pydata(np.c_[-v[:,2],-v[:,0],v[:,1]].tolist(),[],t.tolist());v,t=dec(bpy.data.objects.new('ob',me),BUD[g])
    if g in('avant-bras','jambier'):
        c=v[t].mean(1);t=t[c[:,1]>(.835 if g=='avant-bras' else .05)];u,i=np.unique(t,return_inverse=True);v=v[u];t=i.reshape(-1,3)
    if len(t)==0:continue
    out.append((n,g,A[g][1],v,t))
print('non classés',manq);print(len(out),sum(len(x[4]) for x in out))
# os et peau : BodyParts3D 4.0
a=json.load(open(D+'hb/atlas.json'));bins={}
OS=re.compile(r'^(Left|Right) (tibia|fibula|patella|clavicle|scapula|hip bone|femur|humerus|ulna|radius|.* rib|.* costal cartilage)$|sternum|Manubrium|Xiphoid|Sacrum|vertebra$|^Skin$|Mandible',re.I)
for p in a['parts']:
    if not OS.search(p['name']) or 'isk' in p['name']:continue
    b=bins.setdefault(p['chunk'],open(D+f"hb/body-{p['chunk']}.bin",'rb').read())
    v=np.frombuffer(b,'<f4',p['vertexCount']*3,p['positions']).reshape(-1,3).astype(float)
    w=2 if p['normals'] and False else None
    try:t=np.frombuffer(b,'<u4' ,p['indexCount'],p['indices']);assert t.max()<p['vertexCount']
    except Exception:t=np.frombuffer(b,'<u2',p['indexCount'],p['indices'])
    t=t.reshape(-1,3).astype(int);v=np.c_[v[:,2],v[:,1],-v[:,0]]
    nm=p['name'];sk=nm in('Skin','Hair of head')
    if sk or len(t)>2500:
        me=bpy.data.meshes.new(nm);me.from_pydata(v.tolist(),[],t.tolist());o=bpy.data.objects.new(nm,me)
        if nm=='Skin':
            pass
        v,t=dec(o,10**9 if nm=='Skin' else 2500 if sk else 2500)
        v=np.c_[v[:,2]*-1*-1,v[:,1],v[:,2]] if False else v
        # geo() a appliqué la rotation ; on l'annule
        v=np.c_[-v[:,2],-v[:,0],v[:,1]]
    if nm=='Skin':
        c=v[t].mean(1);az=np.abs(c[:,2])
        k=(c[:,1]>1.45)|((az>.2)&(c[:,1]<.93))|(c[:,1]<.13)
        t=t[k];u,i=np.unique(t,return_inverse=True);v=v[u];t=i.reshape(-1,3)
    out.append((nm,'peau' if sk else 'os','*' ,v,t))
np.savez('rect.npz',ys=ys,lim=np.convolve(np.pad(lim,4,'edge'),np.ones(9)/9,'valid'))
np.save('parts.npy',np.array(out,dtype=object),allow_pickle=True)
print(len(out),sum(len(x[4]) for x in out))
for x in out:
    if x[0] in('Skin','Hair of head','Left femur','Rectus femoris muscle.l','Left humerus'):print(x[0],x[3].min(0).round(3),x[3].max(0).round(3),len(x[4]))
def hd(n,f):
    v=[x[3] for x in out if x[0]==n][0];print(n,v[f(v)].mean(0).round(3))
hd('Right femur',lambda v:(v[:,1]>.86)&(np.abs(v[:,2])<.105));hd('Right humerus',lambda v:v[:,1]>1.375);hd('Right humerus',lambda v:v[:,1]<1.125);hd('Right ulna',lambda v:v[:,1]<.9);hd('Right radius',lambda v:v[:,1]<.9);hd('Right tibia',lambda v:v[:,1]>.44);hd('Right tibia',lambda v:v[:,1]<.09)
