import numpy as np,json,re,base64,gzip
P=np.load('parts.npy',allow_pickle=True)
P=[x for x in P if x[1]!='peau']
d_=np.load('peau.npz');P.append(('Peau','peau','*',d_['v'],d_['t']))
def boule(c,r):
    a=np.linspace(0,np.pi,9);b=np.linspace(0,2*np.pi,13);v=np.array([[c[0]+r*np.sin(i)*np.cos(j),c[1]+r*np.cos(i),c[2]+r*np.sin(i)*np.sin(j)] for i in a for j in b]);t=[]
    for i in range(8):
        for j in range(12):q=i*13+j;t+=[[q,q+1,q+13],[q+1,q+14,q+13]]
    return v,np.array(t)
for z in(-.031,.031):P.append(('Oeil','peau','*',*boule((.0505,1.596,z),.0125)))
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
# os : 0 bassin 1 buste 2 tête | droite 3 cuisse 4 jambe 5 pied 6 bras 7 avant-bras 8 main | gauche +6
HIP=np.array([-.02,.89,.084]);KN=np.array([-.017,.45,.075]);AN=np.array([-.026,.08,.069]);SH=np.array([-.018,1.39,.165]);EL=np.array([-.03,1.118,.209]);WR=np.array([.015,.885,.25])
def proj(v,A,B):u=(B-A);return ((v-A)@u)/np.sqrt(u@u)          # distance le long du segment (m)
def poids(nm,g,v,al):
    W=np.zeros((len(v),15));z=np.abs(v[:,2]);S=v[:,2]<0;w=np.c_[v[:,0],v[:,1],z]
    tr=ss(1.06,1.22,v[:,1])                                       # bassin -> buste
    pb=lambda:np.c_[1-tr,tr]
    kn=ss(-.05,.05,proj(w,KN,AN));el=ss(-.045,.045,proj(w,EL,WR));wr=ss(-.02,.025,proj(w,WR,WR+np.array([.03,-.18,.04])));an=ss(-.015,.02,.07-v[:,1])*ss(-.09,-.02,v[:,0]+0*z) if False else ss(-.012,.02,.075-v[:,1])
    R=np.zeros((len(v),6));T=np.zeros((len(v),3))
    if g=='os':
        n=nm.lower()
        if 'femur' in n:R[:,0]=1
        elif 'patella' in n:R[:,0]=.5;R[:,1]=.5
        elif 'tibia' in n or 'fibula' in n:R[:,1]=1
        elif 'humerus' in n:R[:,3]=1
        elif 'ulna' in n or 'radius' in n:R[:,4]=1
        elif 'hip' in n or 'sacrum' in n:T[:,0]=1
        elif 'vertebra' in n:
            hh=ss(1.44,1.56,v[:,1]);T[:,2]=hh;T[:,:2]=pb()*(1-hh)[:,None]
        elif 'mandible' in n:T[:,2]=1
        else:T[:,1]=1
    elif g=='peau':
        hd=ss(1.45,1.53,v[:,1]);up=v[:,1]>1.3;lo=v[:,1]<.4;m=~up&~lo
        T[up,2]=hd[up];T[up,1]=1-hd[up];R[lo,2]=an[lo];R[lo,1]=1-an[lo];R[m,5]=wr[m];R[m,4]=1-wr[m]
    elif al=='PC':T[:,:2]=pb()
    elif al=='C':T[:,1]=1
    elif al=='CT':hd=ss(1.42,1.56,v[:,1]);T[:,2]=hd;T[:,1]=1-hd
    elif g in('pectoraux','rotateurs','dorsaux'):
        b=ss(.115,.175,z)*(1 if g!='dorsaux' else ss(1.20,1.30,v[:,1]));R[:,3]=b
        if al.startswith('P'):T[:,:2]=pb()*(1-b)[:,None]
        else:T[:,1]=1-b
    elif g=='épaules':b=.35+.65*ss(-.02,.07,proj(w,SH,EL));b*=ss(.08,.16,z);R[:,3]=b;T[:,1]=1-b
    elif g in('biceps','triceps','brachial','avant-bras'):
        c=(1-ss(-.03,.05,proj(w,SH,EL))) if 'C' in al else 0*z
        c=c*(.65);R[:,3]=(1-c)*(1-el);R[:,4]=(1-c)*el*(1-wr);R[:,5]=(1-c)*el*wr;T[:,1]=c
    elif g in('mollets','jambier'):R[:,0]=1-kn;R[:,1]=kn*(1-an);R[:,2]=kn*an
    else: # cuisse, fessiers, psoas
        c=1-ss(-.07,.10,proj(w,HIP,KN)) if g!='fessiers' else 1-ss(-.05,.13,proj(w,HIP,KN))
        if g=='psoas':t2=pb()
        T[:,0]=c;R[:,0]=(1-c)*(1-kn);R[:,1]=(1-c)*kn
        if g=='psoas':T[:,1]=c*t2[:,1];T[:,0]=c*t2[:,0]
    W[:,:3]=T
    for i in range(6):W[~S,3+i]=R[~S,i];W[S,9+i]=R[S,i]
    W/=W.sum(1,keepdims=True);return W
G=['pectoraux','épaules','biceps','triceps','brachial','avant-bras','abdominaux','obliques','dorsaux','dentelé','trapèzes','rotateurs','lombaires','cou','quadriceps','psoas','adducteurs','couturier','fessiers','ischios','mollets','jambier','os','peau']
FR=[('Clavicular part of delt','Deltoïde antérieur'),('Acromial part of delt','Deltoïde externe'),('spinal part of delt','Deltoïde postérieur'),('pectoralis major','Grand pectoral'),('Pectoralis minor','Petit pectoral'),
('Ascending part of trap','Trapèze supérieur'),('Transverse part of trap','Trapèze moyen'),('Descending part of trap','Trapèze inférieur'),('Rhomboid','Rhomboïdes'),('Levator scap','Élévateur de la scapula'),('Infraspin','Infra-épineux'),('Supraspin','Supra-épineux'),('eres minor','Petit rond'),('eres major','Grand rond'),('Latissimus','Grand dorsal'),
('Serratus anterior','Grand dentelé'),('intercostal','Intercostaux'),('Long head of biceps brachii','Biceps (longue portion)'),('Short head of biceps brachii','Biceps (courte portion)'),('Brachialis','Brachial antérieur'),('Coracobrach','Coraco-brachial'),('Long head of triceps','Triceps (longue portion)'),('Lateral head of triceps','Triceps (vaste externe)'),('Medial head of triceps','Triceps (vaste interne)'),('Anconeus','Anconé'),
('Brachioradialis','Long supinateur'),('Supinator','Court supinateur'),('ronator','Rond pronateur'),('xtensor.*(carpi|digitorum\\.|digiti|indicis|pollicis)','Extenseurs de l’avant-bras'),('Abductor pollicis','Extenseurs de l’avant-bras'),('dductor pollicis','Fléchisseurs de l’avant-bras'),('(lexor.*(carpi|digitorum (sup|prof)|pollicis)|Palmaris)','Fléchisseurs de l’avant-bras'),
('Rectus abdominis','Grand droit (abdominaux)'),('External abdominal','Grand oblique'),('Linea alba','Ligne blanche'),('Sternocleido','Sterno-cléido-mastoïdien'),('Scalenus','Scalènes'),('Splenius','Splénius'),('Sternohyoid','Sterno-hyoïdien'),('thoracis|lumborum|Longissimus|Iliocost|Spinalis','Érecteurs du dos'),
('Psoas|Iliacus','Psoas-iliaque'),('Obturator|emellus|Quadratus f|Piriform','Rotateurs de hanche'),('Subscap','Sous-scapulaire'),('Pectineus','Pectiné'),('Adductor longus','Moyen adducteur'),('Adductor brevis','Petit adducteur'),('Adductor magnus','Grand adducteur'),('Gracilis','Droit interne'),('Sartorius','Couturier'),('Tensor','Tenseur du fascia lata'),('Iliotibial','Bandelette ilio-tibiale'),
('Rectus femoris','Quadriceps (droit antérieur)'),('Vastus lateralis','Quadriceps (vaste externe)'),('Vastus medialis','Quadriceps (vaste interne)'),('Vastus intermedius','Quadriceps (crural)'),('Gluteus maximus','Grand fessier'),('Gluteus medius','Moyen fessier'),('Gluteus minimus','Petit fessier'),
('biceps femoris','Ischio-jambiers (biceps fémoral)'),('Semitend','Ischio-jambiers (demi-tendineux)'),('Semimemb','Ischio-jambiers (demi-membraneux)'),('Medial head of gastro','Jumeau interne'),('Lateral head of gastro','Jumeau externe'),('Soleus','Soléaire'),('Calcaneal','Tendon d’Achille'),('Plantaris','Plantaire grêle'),
('Tibialis anterior','Jambier antérieur'),('Tibialis posterior','Jambier postérieur'),('Fibularis','Péroniers'),('xtensor (dig|hal)|extensor dig','Extenseurs des orteils'),('Flexor (dig|hal)','Fléchisseurs des orteils')]
NOMS=['','Os'];ouv=[];par=[];gon=[];RC=np.load('rect.npz')
def nomfr(nm,g):
    if g in('os','peau'):return 1 if g=='os' else 0
    f=next((b for a,b in FR if re.search(a,nm)),None)
    if not f:print('sans nom',nm);f=nm
    if f not in NOMS:NOMS.append(f)
    return NOMS.index(f)
K_=np.array([.042,.782,.268]);U_=np.array([.51,-.84,.17]);U_/=np.linalg.norm(U_);N_=np.array([.84,.5,0]);N_-=U_*(N_@U_);N_/=np.linalg.norm(N_);A_=np.cross(U_,N_);RHO=.0235
def poing(v,t):
    import scipy.sparse as sp,scipy.sparse.linalg as sl
    v=v.copy()
    e=np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]];e=np.r_[e,e[:,::-1]]
    def rot(q,ax,a):ax=ax/np.linalg.norm(ax);C=np.cos(a)[:,None];S=np.sin(a)[:,None];return q*C+np.cross(ax,q)*S+np.outer(q@ax,ax)*(1-C)
    for s in(1,-1):
        m=np.where((v[:,2]*s>.2)&(v[:,1]<.95)&(v[:,1]>.6))[0];w=v[m]*[1,1,s];inv=-np.ones(len(v),int);inv[m]=np.arange(len(m))
        p=w-K_;d=p@U_;h=p@N_;l=p@A_
        # part du pouce : 1 sur le pouce, 0 sur la paume et les doigts, transition douce le long de la peau
        un=(w[:,0]>.066)&(w[:,2]>.29)&(w[:,1]>.755)&(w[:,1]<.802);ze=(w[:,2]<.284)|(w[:,1]<.752)|(w[:,1]>.86)|(w[:,0]<.036)|((d>0)&(w[:,0]<.056)&(w[:,1]<.775))
        E=inv[e];E=E[(E>=0).all(1)];A=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(len(m),)*2).tocsr();Lp=sp.diags(np.asarray(A.sum(1)).ravel()+1e-6)-A
        fx=un|ze;fr=~fx;T=un.astype(float);T[fr]=sl.spsolve(Lp[fr][:,fr].tocsc(),-(Lp[fr][:,fx]@T[fx]));T=np.clip(T,0,1);T=ss(0,1,T)
        c=np.array([.042,.830,.298]);wt=c+rot(rot(w-c,U_,-.95*T),A_,.30*T)
        f=d>0;tt=np.minimum(d,.1)/RHO*.95;l2=l*(1-.12*np.clip(d/.03,0,1))
        wf=np.where(f[:,None],K_+np.outer(l2,A_)+np.outer((RHO-h)*np.sin(tt),U_)+np.outer(RHO-(RHO-h)*np.cos(tt),N_),w)
        q=ss(0,.45,T)[:,None];v[m]=(wf*(1-q)+wt*q)*[1,1,s]
    return v
SG=1;SG2=1
def bos(t,a,b,c):return ss(a,c,t)*(1-ss(c,b,t))
def epais(g,v):
    v=v.copy();s=np.where(v[:,2]<0,-1,1);w=np.c_[v[:,0],v[:,1],np.abs(v[:,2])]
    def rad(w,A,B,k):
        u=(B-A)/np.linalg.norm(B-A);q=w-A;t=q@u;ax=A+np.outer(t,u);return ax+(w-ax)*(1+k(t/np.linalg.norm(B-A)))[:,None]
    if g in('biceps','triceps','brachial','épaules','avant-bras'):
        w=rad(w,SH,EL,lambda t:.27*bos(t,-.12,1.08,.5)+(.12*bos(t,-.3,.5,.1) if g=='épaules' else 0))
        w=rad(w,EL,WR,lambda t:.17*bos(t,-.12,.95,.25))
    if g in('quadriceps','adducteurs','couturier','ischios'):w=rad(w,HIP,KN,lambda t:.15*bos(t,-.15,1.02,.42))
    if g in('mollets','jambier'):w=rad(w,KN,AN,lambda t:.17*bos(t,-.1,.8,.28))
    if g=='fessiers':w[:,0]-=.010*bos(w[:,1],.76,1.0,.87)*(w[:,0]<-.05)
    if g=='pectoraux':w[:,0]+=.017*bos(w[:,1],1.17,1.43,1.29)*bos(w[:,2],-.03,.20,.09)*(w[:,0]>-.02)
    if g=='abdominaux':w[:,0]+=.004*bos(w[:,1],.9,1.25,1.08)
    if g in('dorsaux','trapèzes','rotateurs'):w[:,0]-=.010*bos(w[:,1],1.05,1.5,1.30)*(w[:,0]<-.03)*ss(.01,.05,w[:,2]);
    if g=='dorsaux':w[:,2]+=.010*bos(w[:,1],1.08,1.38,1.25)*ss(.07,.13,w[:,2])
    return np.c_[w[:,0],w[:,1],w[:,2]*s]
pos=[];fib=[];grp=[];si=[];sw=[];idx=[];n0=0
for nm,g,al,v,t in P:
    v=np.asarray(v,float);t=np.asarray(t,int)
    if len(t)==0 or (g not in('os','peau','cou','trapèzes') and v[:,1].min()>1.46):continue
    par.append(np.full(len(v),nomfr(nm,g)))
    W=poids(nm,g,v,al)
    ouv.append(v.copy() if nm=='Peau' else None);v=poing(v,t) if nm=='Peau' else epais(g,v)
    if ouv[-1] is None:ouv[-1]=v
    if 'hip bone' in nm.lower():ouv[-1]=v;kk=ss(.95,1.02,v[:,1]);v[:,1]-=.028*kk;v[:,2]-=np.sign(v[:,2])*.011*kk
    gon.append(np.round(255*bos(proj(np.c_[v[:,0],v[:,1],np.abs(v[:,2])],SH,EL)/.277,.12,1.0,.6)*(np.maximum(0,np.c_[v[:,0]-v[:,0].min()].ravel()/max(1e-6,np.ptp(v[:,0])))) if g=='biceps' else np.clip(128+4000*(np.abs(v[:,2])-np.interp(v[:,1],RC['ys'],RC['lim'])+.004+.2*(v[:,0]<0)),0,255) if g=='obliques' else np.zeros(len(v))))
    o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);w=np.round(w*255).astype(int);w[:,0]+=255-w.sum(1)
    c=v-v.mean(0)
    if len(v)>3:
        _,_,V=np.linalg.svd(c,full_matrices=False)
        # fibres en éventail vers l'insertion pour les muscles plats
        q=c@V.T;L=np.ptp(q[:,0])/2;f=np.c_[q[:,0]/max(L,1e-3)-((q[:,0].max()+q[:,0].min())/2)/max(L,1e-3),q[:,1],q[:,2]]
        fan=None
        s=np.sign(v[:,2].mean()) or 1
        if g=='pectoraux':fan=np.array([.0,1.32,.20*s])
        if g=='dorsaux' and 'Lat' in nm:fan=np.array([-.02,1.36,.19*s])
        if g=='trapèzes' and 'trap' in nm:fan=np.array([-.05,1.43,.22*s])
        if g=='fessiers':fan=np.array([-.04,.80,.16*s])
        if fan is not None:
            d=v-fan;r=np.linalg.norm(d,axis=1);a=np.arctan2(d[:,1],np.hypot(d[:,0]*0,d[:,2])*np.sign(-d[:,2]*s+1e-9)) if False else np.arctan2(d[:,1],-d[:,2]*s)
            f=np.c_[np.clip(2*(r-r.min())/np.ptp(r)-1,-1,1),a*.13,0*r]
    pos.append(np.round(v*16000));fib.append(np.round(np.c_[np.clip(f[:,0],-1,1)*30000,np.clip(f[:,1:],-.4,.4)*80000]));grp.append(np.full(len(v),G.index(g)));si.append(o);sw.append(w);idx.append(t+n0);n0+=len(v)
# ombres entre les muscles (occlusion) + suppression de ce qui ne se voit jamais
import trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector as RI
Vv=np.concatenate(pos)/16000;Ii=np.concatenate(idx);gg=np.concatenate(grp)
# la peau est coupée au cou, aux poignets et aux chevilles : on l'enlève avant de calculer les ombres
yy=Vv[:,1];hc=1.527-.041*ss(-.012,.055,Vv[:,0]);cp=(gg==23)&(((yy>1.3)&(yy<hc))|((yy>.862)&(yy<1.2))|((yy<.5)&(yy>.098)));ob=(gg==7)&(np.concatenate(gon)<128);Ii=Ii[~(cp|ob)[Ii].all(1)]
m=trimesh.Trimesh(Vv,Ii,process=False);R=RI(m);nn=np.zeros_like(Vv);fn=np.cross(Vv[Ii[:,1]]-Vv[Ii[:,0]],Vv[Ii[:,2]]-Vv[Ii[:,0]])
for i in range(3):np.add.at(nn,Ii[:,i],fn)
nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-12
rng=np.random.default_rng(3);RA=40;pr=np.zeros(len(Vv));vis=np.zeros(len(Vv))
for k in range(RA):
    d=rng.normal(size=Vv.shape);d/=np.linalg.norm(d,axis=1,keepdims=True);d+=nn*1.001;d/=np.linalg.norm(d,axis=1,keepdims=True)
    h=R.intersects_first(Vv+nn*6e-4,d);lib=h<0;vis+=lib
    q=np.where(lib,1.,0.);i=~lib
    if i.any():
        # distance au premier obstacle, approchée par le plan du triangle
        f=h[i];o=Vv[i]+nn[i]*6e-4;fnn=fn[f];D=np.einsum('ij,ij->i',Vv[Ii[f,0]]-o,fnn)/(np.einsum('ij,ij->i',d[i],fnn)+1e-15);q[i]=np.clip(np.abs(D)/.10,0,1)**.7
    pr+=q
ao=pr/RA
def lumiere(VV,sel):
    mm=trimesh.Trimesh(VV,Ii,process=False);R2=RI(mm);n2=np.zeros_like(VV);f2=np.cross(VV[Ii[:,1]]-VV[Ii[:,0]],VV[Ii[:,2]]-VV[Ii[:,0]])
    for i in range(3):np.add.at(n2,Ii[:,i],f2)
    n2=n2[sel];n2/=np.linalg.norm(n2,axis=1,keepdims=True)+1e-12;tot=np.zeros(len(sel))
    for k in range(RA):
        d=rng.normal(size=n2.shape);d/=np.linalg.norm(d,axis=1,keepdims=True);d+=n2*1.001;d/=np.linalg.norm(d,axis=1,keepdims=True);tot+=np.where(R2.intersects_first(VV[sel]+n2*6e-4,d)<0,1.,.45)
    return tot/RA
mainp=(gg==23)&(yy<.95)&(yy>.6);OU=np.concatenate(ouv)
keep=(vis[Ii].max(1)>0)|mainp[Ii].all(1);print('triangles',len(Ii),'->',keep.sum());Ii=Ii[keep]
u,inv=np.unique(Ii,return_inverse=True);Ii=inv.reshape(-1,3)
cat=lambda a,d:np.concatenate(a)[u].astype(d).tobytes()
n0=len(u);nt=len(Ii)
B=[cat(pos,'<i2'),cat(fib,'<i2'),cat(grp,'u1'),cat(si,'u1'),cat(sw,'u1'),cat(par,'u1'),cat([ao*255],'u1'),cat(gon,'u1')]
yy=Vv[:,1]
sel=np.where((gg==23)&(np.linalg.norm(OU-Vv,axis=1)>2e-5))[0];ao2=lumiere(OU,sel);inu=-np.ones(len(Vv),int);inu[u]=np.arange(len(u));ok=inu[sel]>=0;sel=sel[ok];ao2=ao2[ok];nh=len(sel);print('main ouverte',nh)
raw=Ii.astype('<u4').tobytes()
data=raw+b''.join(B)+(b'\0'*((-sum(map(len,B)))%4))+inu[sel].astype('<u4').tobytes()+np.round(OU[sel]*16000).astype('<i2').tobytes()+(ao2*255).astype('u1').tobytes();z=gzip.compress(data,9)
print(n0,nt,len(data),len(z))
print(len(NOMS));open('corps.js','w').write('const CORPS='+json.dumps(ensure_ascii=False,obj={'n':n0,'t':nt,'G':G,'h':nh,'N':NOMS,'barre':(K_+RHO*N_).tolist()})+';const CORPSZ="'+base64.b64encode(z).decode()+'";')
