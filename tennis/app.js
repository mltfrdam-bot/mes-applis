(()=>{var kl={facile:{nom:"Facile",vol:[1.35,1.6],fenetre:.32,pas:0,gain:0,course:2.6,faute:.16,effets:.1,faible:0,large:1.8,aide:!0},moyen:{nom:"Moyen",vol:[1.05,1.35],fenetre:.24,pas:.7,gain:1.6,course:3.5,faute:.1,effets:.35,faible:.25,large:2.8,aide:!0},avance:{nom:"Avancé",vol:[.78,1.1],fenetre:.17,pas:1.1,gain:2.2,course:4.5,faute:.05,effets:.6,faible:.5,large:3.6,aide:!1}},Jx={plat:9.8,lift:13,slice:7.6},Zx={plat:[.74,.74],lift:[.8,.8],slice:[.55,.66]},Wn=(t,e,n)=>Math.max(e,Math.min(n,t));function Ol(t,e,n,i,s,r,a=!1){let o=Jx[s],[l,c]=Zx[s],h=.04,u;for(let M=0;M<30;M++){u=(h-t.y+.5*o*i*i)/i;let E=i*(0-t.z)/(n-t.z),w=t.y+u*E-.5*o*E*E;if(a||w>.914+.15)break;i*=1.04}let d=(e-t.x)/i,p=(n-t.z)/i,_=-t.z/p,v=Math.min(5.2,-(u-o*i)*l),f=2*v/9.8,m={t0:r,T:i,T2:f,effet:s,filet:a,tn:_,p0:t,bx:e,bz:n,kmh:Math.hypot(d,p)*3.6,vz:p};return m.pos=M=>{let E=Math.max(0,M-r);if(a&&E>_){let w=E-_;return{x:t.x+d*_,y:Math.max(h,.6-4.9*w*w),z:-Math.sign(p)*Math.min(.5,.15+w*.5)}}return a?{x:t.x+d*E,y:t.y+(.6-t.y)*(E/_)+1.2*(E/_)*(1-E/_),z:t.z+p*E}:E<=i?{x:t.x+d*E,y:t.y+u*E-.5*o*E*E,z:t.z+p*E}:(E-=i,{x:e+d*c*E,y:Math.max(h,h+v*E-4.9*E*E),z:n+p*c*E})},m.tPlan=M=>r+i+(M-n)/(p*c),m}function Kx(t,e){let n=t.t0;return{...t,T:t.T/e,T2:t.T2/e,tn:t.tn/e,pos:i=>t.pos(n+(i-n)*e),tPlan:i=>n+(t.tPlan(i)-n)/e}}var Qx={ralenti:.6,lent:.8,normal:1},uo=-7,hd={pres:1.6,loin:2.4,tresloin:3.2},Bl=class{constructor({niveau:e="moyen",mode:n="match",jeux:i=3,main:s=1,retard:r={cd:.1,rv:.1},balles:a=20,echelle:o=null,lieu:l="milieu",vitesse:c="lent",depl:h=2,ecartBalle:u="pres",autoRetard:d=!1,rnd:p=Math.random,evt:_=()=>{}}){Object.assign(this,{mode:n,jeux:i,main:s,retard:r,balles:a,echelle:o,lieu:l,vitesse:c,ecartBalle:u,autoRetard:d,rnd:p,evt:_}),this.cle=e,this.N={...kl[e]},n==="reglage"&&Object.assign(this.N,{vol:[1.4,1.4],fenetre:.75,pas:0,gain:0,effets:0,large:1,aide:!0}),n==="robot"&&Object.assign(this.N,{fenetre:.5,pas:0,gain:.5,effets:0,aide:!0}),n==="robot"&&(this.N.gain=.5*h),this.journal=[],this.phase="attente",this.tPhase=null,this.balle=null,this.pts=[0,0],this.jx=[0,0],this.fini=null,this.adv={x:0,de:0,vers:0,t0:0,t1:1},this.autoX=0,this.auto={de:0,vers:0,t0:0,t1:1},this.pas=0,this.st={cd:km(),rv:km(),echange:0,echangeMax:0,lances:0,avant:0,coups:[]},this.ecarts={cd:[],rv:[]}}get xJ(){return this.mode==="robot"?Wn(this.pas*this.N.gain,-4,4):Wn(this.autoX+Wn(this.pas*this.N.gain,-2,2),-5,5)}al(e,n){return e+(n-e)*this.rnd()}signe(e){return(e==="cd"?1:-1)*this.main}tick(e){this.fini||(this.t=e,this.tPhase===null&&(this.tPhase=e+1.5),this.adv.x=zm(this.adv,e),this.autoX=zm(this.auto,e),this.phase==="attente"&&e>=this.tPhase?this.engage(e):this.phase==="versJoueur"&&e>this.tc+this.N.fenetre+this.retard[this.cote]+.12?this.rate(e):this.phase==="versAdv"&&e>=this.tc?this.tourAdv(e):this.phase==="finPoint"&&e>=this.tPhase&&this.conclut(e))}choixCote(){if(this.mode==="robot")return this.lieu==="rv"||this.lieu==="dg"&&this.st.lances%2?"rv":"cd";if(this.mode==="cd"||this.mode==="rv")return this.mode;if(this.mode==="alterne"||this.mode==="reglage")return this.st.lances%2?"rv":"cd";let e=i=>{let s=this.st[i];return s.n>2?s.ok/s.n:.7},n=e("cd")<e("rv")?"cd":"rv";return this.rnd()<this.N.faible?n:this.rnd()<.5?"cd":"rv"}engage(e){if(this.mode==="robot")return this.lance(e);this.st.echange=0,this.adv.de=this.adv.vers=this.adv.x,this.versJoueur(e,{x:this.adv.x+.4,y:1.1,z:-11.6},!0)}lance(e){this.cote=this.choixCote(),this.st.lances++,this.hors=null,this.besoin=0;let n=this.signe(this.cote),i=this.lieu==="milieu"?0:n*(this.lieu==="dg"?hd[this.ecartBalle]:.8),s=7.4,r=(s-uo)/(11.3-uo);this.balle=Kx(Ol({x:0,y:1,z:uo},i*r,s,1.15,"plat",e),Qx[this.vitesse]),this.tc=this.balle.tPlan(11.3),this.contact=this.balle.pos(this.tc),this.zones=this.lieu==="milieu"?[-.8,.8]:[this.contact.x-n*.8],this.phase="versJoueur",this.evt("frappeAdv",{effet:"plat",robot:!0})}versJoueur(e,n,i){let s=this.N,r=this.cote=this.choixCote(),a=this.signe(r);this.st.lances++,this.hors=null;let o=Wn(a*this.al(-.3,s.large),-3.7,3.7),l=this.rnd()<s.effets?this.rnd()<.6?"lift":"slice":"plat",c=this.al(...s.vol);i&&(c=Math.max(c,s.vol[1])),l==="slice"&&(c*=1.15);let h=this.al(7,9.3),u=(h-n.z)/(11.3-n.z);this.balle=Ol(n,n.x+(o-n.x)*u,h,c,l,e),this.tc=this.balle.tPlan(11.3),this.contact=this.balle.pos(this.tc);let d=this.contact.x-a*.8,p=a*s.pas*(s.pas?this.al(.4,1):0);this.besoin=p,this.auto={de:this.autoX,vers:d-p,t0:e+.1,t1:e+.1+(this.tc-e)*.65},this.adv.de=this.adv.x,this.adv.vers=this.al(-.5,.5),this.adv.t0=e+.25,this.adv.t1=e+.25+Math.max(.3,Math.abs(this.adv.vers-this.adv.x)/s.course),this.phase="versJoueur",this.evt("frappeAdv",{effet:l,engagement:i})}frappe(e,n){if(this.phase!=="versJoueur")return!1;this.mode==="robot"&&this.lieu==="milieu"&&(this.cote=e.cote);let i=this.N,s=e.t-this.tc,r=0;if(this.autoRetard&&Math.abs(s)<.5){let P=this.ecarts.cd;P.push(s),r=P.length;let U=Wn(vr(P),-.1,.4);this.retard={cd:U,rv:U},P.length>=5&&(this.autoRetard=!1,this.evt("retard",this.retard))}let a=s-this.retard[e.cote];if(Math.abs(a)>i.fenetre)return a<0&&a>-.7&&(this.tropTot=!0),(this.hors==null||Math.abs(a)<Math.abs(this.hors))&&(this.hors=a),!1;let o=this.st[this.cote],l=e.cote===this.cote;o.n++,o.v.push(e.vitesse),this.tropTot=!1,this.mode==="reglage"&&l&&this.ecarts[e.cote].push(s);let c=(this.contact.x-this.xJ)*this.signe(this.cote),h=Math.abs(this.xJ+this.signe(this.cote)*.8-this.contact.x),u=1-Math.abs(a)/i.fenetre,d=Wn(1-(h-.45)/1.3,0,1),p=(.25+.75*Math.sqrt(u))*(.35+.65*d)*(l?1:.5);o.dt.push(a);let _=e.montee>.35?"lift":e.montee<-.3?"slice":"plat",v=this.echelle?.[e.cote],f=Wn(v?.1+.8*(e.vitesse-v[0])/(v[1]-v[0]):(e.vitesse-4)/14,0,1),m=a/i.fenetre*4.5*this.signe(e.cote)+this.al(-1,1)*(1-p)*1.5,M=1.5-.65*f-.1*p+(_==="slice"?.15:0),E=-Wn(this.al(7.2,9.6)+(f>.6&&_==="plat"?this.al(0,2.6)*f:0)+(1-p)*this.al(-3,2.5),3.5,14);this.journal.push({tc:this.tc,cote:e.cote,attendu:this.cote,dt:a,vitesse:e.vitesse,effet:_,reglage:r,place:c});let w=this.mode==="robot"||this.cle==="facile"||this.mode==="reglage",A=this.rnd()<(w?.1:.45)*(1-p)*(_==="lift"?.6:1);w&&(m=Wn(m,-3.6,3.6),E=Math.max(E,-11));let b=this.balle.pos(Math.max(n,this.tc));b.y=Wn(b.y,.5,1.4),b.z=11.3,this.balle=Ol(b,m,E,M,_,n,A);let g=!A&&Math.abs(m)<=4.115+.03&&E>=-11.885-.03;if(this.st.coups.push([this.cote,e.cote,Math.round(a*1e3),+h.toFixed(1),+e.vitesse.toFixed(1),A?"filet":g?"bon":Math.abs(m)>4.115+.03?"large":"long"]),this.hors=null,g&&(o.ok++,this.st.echange++,this.st.echangeMax=Math.max(this.st.echangeMax,this.st.echange)),o[_]++,this.auto={de:this.autoX,vers:0,t0:n+.1,t1:n+1},this.besoin=0,this.evt("frappeJoueur",{reglage:r,place:c,dt:a,q:p,effet:_,bon:g,filet:A,bonCote:l,cote:e.cote,attendu:this.cote,ecart:h,vitesse:e.vitesse,kmh:this.balle.kmh}),!g)return this.point(1,A?"Filet":"Dehors",n+(A?this.balle.tn+.5:this.balle.T+.2)),!0;let S=this.balle.tPlan(-11.6),L=this.balle.pos(S).x,T=S-n-.28,C=Math.abs(L-.4-this.adv.x);this.pression=C/Math.max(.05,T*i.course),this.tc=S,this.contact=this.balle.pos(S);let N=Math.min(1,1/this.pression);return this.adv.de=this.adv.x,this.adv.vers=this.adv.x+(L-.4-this.adv.x)*N,this.adv.t0=n+.28,this.adv.t1=Math.max(n+.5,this.adv.t0+Math.min(T,C/i.course)),this.phase="versAdv",!0}tourAdv(e){if(this.mode!=="match"){this.point(0,"Bien",e+.3,!0);return}if(this.pression>1){this.st.avant++,this.point(0,"Point gagnant !",e+.8);return}let n={x:this.contact.x,y:Wn(this.contact.y,.6,1.5),z:-11.6};if(this.rnd()<this.N.faute+Math.max(0,this.pression-.6)*.8){let i=this.rnd()<.5;this.balle=Ol(n,this.al(-3,3),i?8:13.2,1.1,"plat",e,i),this.evt("frappeAdv",{effet:"plat"}),this.point(0,i?"Filet de l'adversaire":"Dehors, ta balle",e+(i?this.balle.tn+.5:this.balle.T+.15));return}this.versJoueur(e,n,!1)}rate(e){let n=this.st[this.cote];n.n++,n.rates++,this.st.coups.push([this.cote,null,this.hors==null?null:Math.round(this.hors*1e3),null,null,this.hors==null?"non vu":this.hors<0?"trop tot":"trop tard"]),this.journal.push({tc:this.tc,cote:null,attendu:this.cote,dt:this.hors,rate:!0}),this.hors=null,this.evt("rate",{tropTot:!!this.tropTot}),this.point(1,this.tropTot?"Trop tôt":"Balle manquée",e+.5),this.tropTot=!1}point(e,n,i,s){this.phase="finPoint",this.tPhase=i,this.res={qui:e,texte:n,muet:s}}conclut(e){let{qui:n,texte:i,muet:s}=this.res;this.balle=null,this.besoin=0,this.auto={de:this.autoX,vers:0,t0:e,t1:e+.8};let r=i,a=2.2;if(this.mode==="match"){let o=this.pts;o[n]++,o[n]>=4&&o[n]-o[1-n]>=2&&(this.jx[n]++,this.pts=[0,0],a=3.2,this.jx[n]>=this.jeux&&(this.fini=n===0?"gagne":"perdu"))}else a=this.mode==="robot"?1.6:this.mode==="reglage"?1.2:{facile:1.4,moyen:1,avance:.6}[this.cle],this.st.lances>=this.balles&&(this.fini="termine");this.phase="attente",this.tPhase=e+a,this.evt("point",{qui:n,texte:r,muet:s,jeu:this.mode==="match"&&!this.pts[0]&&!this.pts[1]}),this.fini&&this.evt("fin",{resultat:this.fini})}score(){let[e,n]=this.pts,i=["0","15","30","40"];return e>=3&&n>=3?e===n?["40","40"]:e>n?["Av.","40"]:["40","Av."]:[i[e],i[n]]}decale(e){for(let n of[this.adv,this.auto])n.t0+=e,n.t1+=e;if(this.tPhase!==null&&(this.tPhase+=e),this.tc&&(this.tc+=e),this.balle){let n=this.balle.pos;this.balle={...this.balle,pos:i=>n(i-e)}}}},km=()=>({n:0,ok:0,rates:0,plat:0,lift:0,slice:0,dt:[],v:[]}),zm=(t,e)=>{let n=Wn((e-t.t0)/Math.max(.01,t.t1-t.t0),0,1);return t.de+(t.vers-t.de)*n*(2-n)},vr=t=>{if(!t.length)return null;let e=[...t].sort((n,i)=>n-i);return e[e.length>>1]};function Gm(t,e){let n=[],i=kl[e].fenetre;for(let[a,o]of[["cd","Coup droit"],["rv","Revers"]]){let l=t[a],c=vr(l.dt);l.n<5||(c<-i*.3?n.push(`${o} : tu frappes trop tôt, laisse venir la balle.`):c>i*.3&&n.push(`${o} : tu frappes en retard, prépare la raquette dès que l'adversaire touche la balle.`),l.rates>l.n*.35&&n.push(`${o} : beaucoup de balles manquées, fais un geste plus ample et plus franc.`),l.lift<l.dt.length*.25&&l.ok<l.n*.6&&l.dt.length>4&&n.push(`${o} : termine le geste plus haut pour lifter, tu feras moins de fautes.`))}let s=t.cd,r=t.rv;return s.n>=5&&r.n>=5&&Math.abs(s.ok/s.n-r.ok/r.n)>.15&&n.push(`À travailler en priorité : le ${s.ok/s.n<r.ok/r.n?"coup droit":"revers"}.`),n.length?n:["Pas de défaut net sur cette séance. Essaie le niveau au-dessus ou une séance plus longue."]}var ia=class{constructor({main:e=1,seuil:n=3}={}){this.main=e,this.seuil=n,this.h=[],this.buste=0,this.dernier=-1e9,this.enCours=null,this.leve=0,this.hautVu=-1e9,this.pos=null}ajoute(e,n,i){let s=T=>e[T].visibility??1,r=Vm(e[11],e[12]),a=Vm(e[23],e[24]),o=Math.hypot((r.x-a.x)*n,r.y-a.y);if(this.complet=Math.min(s(11),s(12),s(23),s(24))>.5&&o>.08&&a.y<1,!this.complet)return this.h.length=0,this.enCours=null,this.enGarde=!1,this.garde=0,i-this.hautVu>.35&&(this.leve=0),null;this.buste=this.buste?this.buste+(o-this.buste)*.05:o;let l=this.buste,c=e[this.main>0?16:15],h=-(c.x-a.x)*n/l*this.main,u=-(c.y-r.y)/l;this.nez=e[0].y;let d=e[27]&&s(27)>.5&&s(28)>.5,p=d?(e[27].x+e[28].x)/2:a.x,_=-(p-.5)*n/l*.5;this.pieds=!!d,this.place=n/2/l*.5-.25,this.corps=this.corps===void 0||i-this.tc>.5?_:this.corps+(_-this.corps)*(1-Math.exp(-(i-this.tc)/.1)),this.tc=i,u>-.85&&u<.15&&(this.v||0)<1.5?this.garde||=i:this.garde=0,this.enGarde=!!this.garde&&i-this.garde>.8,this.pos={corps:this.corps,mx:h*this.main,my:u,dx:0,dy:1};let f=e[this.main>0?14:13];s(this.main>0?14:13)>.3&&(this.pos.dx=-(c.x-f.x)*n/l,this.pos.dy=-(c.y-f.y)/l);let m=e[0];Math.min(e[15].y,e[16].y)<m.y-.05*l?(this.hautVu=i,this.leve||=i):i-this.hautVu>.35&&(this.leve=0);let E=this.h;for(E.length&&i-E[E.length-1].t>.25&&(E.length=0,this.enCours=null),E.push({t:i,x:h,y:u});E.length>1&&i-E[0].t>.5;)E.shift();if(E.length<3)return this.v=0,null;let w=ey(E,i-.1),A=(h-w.x)/(i-w.t),b=(u-w.y)/(i-w.t),g=this.v=Math.hypot(A,b);if(this.enCours){let T=this.enCours,C=T.cote==="cd"?-1:1;return g>T.v&&(T.v=g),(h-T.xf)*C>0&&(T.xf=h,T.yf=u),g<T.v*.8||i-T.debut>.13?Math.abs(T.xf-T.x0)<.55?(A*C<this.seuil*.4&&(this.enCours=null),null):T.yf<-.35&&T.y0<-.1?(i-T.debut>.4&&(this.enCours=null),null):(this.enCours=null,this.dernier=i,this.dernierCote=T.cote,{t:ty(E,T.cote==="cd"?.3:.1,C)??(i+w.t)/2,cote:T.cote,vitesse:T.v,montee:Math.max(-1.5,Math.min(1.5,(T.yf-T.y0)/Math.max(.3,Math.abs(T.xf-T.x0))))}):null}if(Math.abs(A)<this.seuil*(b<0?1.7:1))return null;let S=A<0?"cd":"rv",L=E.reduce((T,C)=>(S==="cd"?C.x>=T.x:C.x<=T.x)?C:T,E[0]);return(S==="cd"?L.x<.3:L.x>-.1)||i-this.dernier<(S===this.dernierCote?.35:.8)||(this.enCours={cote:S,debut:i,v:g,x0:L.x,y0:L.y,xf:h,yf:u}),null}};function ey(t,e){let n=t.length-2;for(;n>0&&t[n].t>e;)n--;let i=t[n],s=t[n+1],r=Math.max(0,Math.min(.9,(e-i.t)/(s.t-i.t)));return{t:i.t+(s.t-i.t)*r,x:i.x+(s.x-i.x)*r,y:i.y+(s.y-i.y)*r}}function ty(t,e,n){for(let i=t.length-1;i>0;i--){let s=t[i-1],r=t[i];if((s.x-e)*n<=0&&(r.x-e)*n>0)return s.t+(r.t-s.t)*(e-s.x)/(r.x-s.x)}return null}var Vm=(t,e)=>({x:(t.x+e.x)/2,y:(t.y+e.y)/2});var _0=0,Vd=1,v0=2;var Wo=1,x0=2,Ra=3,Zs=0,An=1,Fn=2,Tr=0,Ca=1,Hd=2,Wd=3,Xd=4,y0=5;var Er=100,M0=101,S0=102,b0=103,w0=104,T0=200,E0=201,A0=202,R0=203,$d=204,qd=205,C0=206,I0=207,P0=208,L0=209,D0=210,N0=211,F0=212,U0=213,O0=214,pc=0,mc=1,gc=2,xa=3,_c=4,vc=5,xc=6,yc=7,Wc=0,B0=1,k0=2,ji=0,Yd=1,jd=2,Jd=3,Zd=4,Kd=5,Qd=6,ef=7;var tf=300,Ms=301,Ks=302,Xo=303,$o=304,ya=1e3,zi=1001,Mc=1002,Dt=1003,Xc=1004;var nf=1005;var Tn=1006,z0=1007;var Ar=1008;var Un=1009,sf=1010,rf=1011,Ia=1012,$c=1013,Ti=1014,Jn=1015,Ei=1016,qc=1017,Yc=1018,Rr=1020,af=35902,of=35899,lf=1021,cf=1022,Ai=1023,Vi=1026,Ji=1027,jc=1028,Jc=1029,Qs=1030,Zc=1031;var Kc=1033,qo=33776,Yo=33777,jo=33778,Jo=33779,Qc=35840,eh=35841,th=35842,nh=35843,ih=36196,sh=37492,rh=37496,ah=37488,oh=37489,Zo=37490,lh=37491,ch=37808,hh=37809,uh=37810,dh=37811,fh=37812,ph=37813,mh=37814,gh=37815,_h=37816,vh=37817,xh=37818,yh=37819,Mh=37820,Sh=37821,bh=36492,wh=36494,Th=36495,Eh=36283,Ah=36284,Ko=36285,Rh=36286;var xo=2300,Sc=2301,dc=2302,Fd=2303,Ud=2400,Od=2401,Bd=2402;var G0=3200;var Ch=0,V0=1,Ss="",qn="srgb",yo="srgb-linear",Mo="linear",mt="srgb";var fc=7680;var H0=519,W0=512,X0=513,$0=514,hf=515,q0=516,Y0=517,uf=518,df=519,j0=35044;var ff="300 es",ai=2e3,Ma=2001;function ny(t){for(let e=t.length-1;e>=0;--e)if(t[e]>=65535)return!0;return!1}var iy={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(iy.Float16Array=Float16Array);function sy(t){return ArrayBuffer.isView(t)&&!(t instanceof DataView)}function So(t){return document.createElementNS("http://www.w3.org/1999/xhtml",t)}function J0(){let t=So("canvas");return t.style.display="block",t}var Hm={},Sa=null;function pf(...t){let e="THREE."+t.shift();Sa?Sa("log",e,...t):console.log(e,...t)}function Z0(t){let e=t[0];if(typeof e=="string"&&e.startsWith("TSL:")){let n=t[1];n&&n.isStackTrace?t[0]+=" "+n.getLocation():t[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return t}function Ve(...t){t=Z0(t);let e="THREE."+t.shift();if(Sa)Sa("warn",e,...t);else{let n=t[0];n&&n.isStackTrace?console.warn(n.getError(e)):console.warn(e,...t)}}function ze(...t){t=Z0(t);let e="THREE."+t.shift();if(Sa)Sa("error",e,...t);else{let n=t[0];n&&n.isStackTrace?console.error(n.getError(e)):console.error(e,...t)}}function Gi(...t){let e=t.join(" ");e in Hm||(Hm[e]=!0,Ve(...t))}function K0(t,e,n){return new Promise(function(i,s){function r(){switch(t.clientWaitSync(e,t.SYNC_FLUSH_COMMANDS_BIT,0)){case t.WAIT_FAILED:s();break;case t.TIMEOUT_EXPIRED:setTimeout(r,n);break;default:i()}}setTimeout(r,n)})}var Q0={[pc]:pc,[gc]:xc,[_c]:_c,[xa]:vc,[mc]:mc,[xc]:gc,[yc]:yc,[vc]:xa},Hi=class{addEventListener(e,n){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(n)===-1&&i[e].push(n)}hasEventListener(e,n){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(n)!==-1}removeEventListener(e,n){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(n);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let n=this._listeners;if(n===void 0)return;let i=n[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},gn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var ud=Math.PI/180,bc=180/Math.PI;function Qo(){let t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(gn[t&255]+gn[t>>8&255]+gn[t>>16&255]+gn[t>>24&255]+"-"+gn[e&255]+gn[e>>8&255]+"-"+gn[e>>16&15|64]+gn[e>>24&255]+"-"+gn[n&63|128]+gn[n>>8&255]+"-"+gn[n>>16&255]+gn[n>>24&255]+gn[i&255]+gn[i>>8&255]+gn[i>>16&255]+gn[i>>24&255]).toLowerCase()}function at(t,e,n){return Math.max(e,Math.min(n,t))}function ry(t,e){return(t%e+e)%e}function dd(t,e,n){return(1-n)*t+n*e}function Ih(t){return Math.pow(2,Math.floor(Math.log2(t)))}function mf(t){switch(t.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function ay(t,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return t;let n=mf(e);if(n===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(t/n,-1)}function oy(t,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return t;let n=mf(e);if(n===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(t*n)}var Je=class{static{this.prototype.isVector2=!0}constructor(e=0,n=0){this.x=e,this.y=n}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,n){return this.x=e,this.y=n,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,n){switch(e){case 0:this.x=n;break;case 1:this.y=n;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,n){return this.x=e.x+n.x,this.y=e.y+n.y,this}addScaledVector(e,n){return this.x+=e.x*n,this.y+=e.y*n,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,n){return this.x=e.x-n.x,this.y=e.y-n.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let n=this.x,i=this.y,s=e.elements;return this.x=s[0]*n+s[3]*i+s[6],this.y=s[1]*n+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,n){return this.x=at(this.x,e.x,n.x),this.y=at(this.y,e.y,n.y),this}clampScalar(e,n){return this.x=at(this.x,e,n),this.y=at(this.y,e,n),this}clampLength(e,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(at(i,e,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let n=Math.sqrt(this.lengthSq()*e.lengthSq());if(n===0)return Math.PI/2;let i=this.dot(e)/n;return Math.acos(at(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let n=this.x-e.x,i=this.y-e.y;return n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,n){return this.x+=(e.x-this.x)*n,this.y+=(e.y-this.y)*n,this}lerpVectors(e,n,i){return this.x=e.x+(n.x-e.x)*i,this.y=e.y+(n.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,n=0){return this.x=e[n],this.y=e[n+1],this}toArray(e=[],n=0){return e[n]=this.x,e[n+1]=this.y,e}fromBufferAttribute(e,n){return this.x=e.getX(n),this.y=e.getY(n),this}rotateAround(e,n){let i=Math.cos(n),s=Math.sin(n),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Wi=class{constructor(e=0,n=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=n,this._z=i,this._w=s}static slerpFlat(e,n,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],d=r[a+0],p=r[a+1],_=r[a+2],v=r[a+3];if(u!==v||l!==d||c!==p||h!==_){let f=l*d+c*p+h*_+u*v;f<0&&(d=-d,p=-p,_=-_,v=-v,f=-f);let m=1-o;if(f<.9995){let M=Math.acos(f),E=Math.sin(M);m=Math.sin(m*M)/E,o=Math.sin(o*M)/E,l=l*m+d*o,c=c*m+p*o,h=h*m+_*o,u=u*m+v*o}else{l=l*m+d*o,c=c*m+p*o,h=h*m+_*o,u=u*m+v*o;let M=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=M,c*=M,h*=M,u*=M}}e[n]=l,e[n+1]=c,e[n+2]=h,e[n+3]=u}static multiplyQuaternionsFlat(e,n,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[a],d=r[a+1],p=r[a+2],_=r[a+3];return e[n]=o*_+h*u+l*p-c*d,e[n+1]=l*_+h*d+c*u-o*p,e[n+2]=c*_+h*p+o*d-l*u,e[n+3]=h*_-o*u-l*d-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,n,i,s){return this._x=e,this._y=n,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,n=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),u=o(r/2),d=l(i/2),p=l(s/2),_=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*p*_,this._y=c*p*u-d*h*_,this._z=c*h*_+d*p*u,this._w=c*h*u-d*p*_;break;case"YXZ":this._x=d*h*u+c*p*_,this._y=c*p*u-d*h*_,this._z=c*h*_-d*p*u,this._w=c*h*u+d*p*_;break;case"ZXY":this._x=d*h*u-c*p*_,this._y=c*p*u+d*h*_,this._z=c*h*_+d*p*u,this._w=c*h*u-d*p*_;break;case"ZYX":this._x=d*h*u-c*p*_,this._y=c*p*u+d*h*_,this._z=c*h*_-d*p*u,this._w=c*h*u+d*p*_;break;case"YZX":this._x=d*h*u+c*p*_,this._y=c*p*u+d*h*_,this._z=c*h*_-d*p*u,this._w=c*h*u-d*p*_;break;case"XZY":this._x=d*h*u-c*p*_,this._y=c*p*u-d*h*_,this._z=c*h*_+d*p*u,this._w=c*h*u+d*p*_;break;default:Ve("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return n===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,n){let i=n/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let n=e.elements,i=n[0],s=n[4],r=n[8],a=n[1],o=n[5],l=n[9],c=n[2],h=n[6],u=n[10],d=i+o+u;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(i>o&&i>u){let p=2*Math.sqrt(1+i-o-u);this._w=(h-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>u){let p=2*Math.sqrt(1+o-i-u);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+u-i-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,n){let i=e.dot(n)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*n.z-e.z*n.y,this._y=e.z*n.x-e.x*n.z,this._z=e.x*n.y-e.y*n.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(at(this.dot(e),-1,1)))}rotateTowards(e,n){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,n/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,n){let i=e._x,s=e._y,r=e._z,a=e._w,o=n._x,l=n._y,c=n._z,h=n._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,n){let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-n;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,n=Math.sin(n*c)/h,this._x=this._x*l+i*n,this._y=this._y*l+s*n,this._z=this._z*l+r*n,this._w=this._w*l+a*n,this._onChangeCallback()}else this._x=this._x*l+i*n,this._y=this._y*l+s*n,this._z=this._z*l+r*n,this._w=this._w*l+a*n,this.normalize();return this}slerpQuaternions(e,n,i){return this.copy(e).slerp(n,i)}random(){let e=2*Math.PI*Math.random(),n=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(n),r*Math.cos(n))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,n=0){return this._x=e[n],this._y=e[n+1],this._z=e[n+2],this._w=e[n+3],this._onChangeCallback(),this}toArray(e=[],n=0){return e[n]=this._x,e[n+1]=this._y,e[n+2]=this._z,e[n+3]=this._w,e}fromBufferAttribute(e,n){return this._x=e.getX(n),this._y=e.getY(n),this._z=e.getZ(n),this._w=e.getW(n),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},G=class{static{this.prototype.isVector3=!0}constructor(e=0,n=0,i=0){this.x=e,this.y=n,this.z=i}set(e,n,i){return i===void 0&&(i=this.z),this.x=e,this.y=n,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,n){switch(e){case 0:this.x=n;break;case 1:this.y=n;break;case 2:this.z=n;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,n){return this.x=e.x+n.x,this.y=e.y+n.y,this.z=e.z+n.z,this}addScaledVector(e,n){return this.x+=e.x*n,this.y+=e.y*n,this.z+=e.z*n,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,n){return this.x=e.x-n.x,this.y=e.y-n.y,this.z=e.z-n.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,n){return this.x=e.x*n.x,this.y=e.y*n.y,this.z=e.z*n.z,this}applyEuler(e){return this.applyQuaternion(Wm.setFromEuler(e))}applyAxisAngle(e,n){return this.applyQuaternion(Wm.setFromAxisAngle(e,n))}applyMatrix3(e){let n=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*n+r[3]*i+r[6]*s,this.y=r[1]*n+r[4]*i+r[7]*s,this.z=r[2]*n+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let n=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*n+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*n+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*n+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*n+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let n=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),h=2*(o*n-r*s),u=2*(r*i-a*n);return this.x=n+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let n=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*n+r[4]*i+r[8]*s,this.y=r[1]*n+r[5]*i+r[9]*s,this.z=r[2]*n+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,n){return this.x=at(this.x,e.x,n.x),this.y=at(this.y,e.y,n.y),this.z=at(this.z,e.z,n.z),this}clampScalar(e,n){return this.x=at(this.x,e,n),this.y=at(this.y,e,n),this.z=at(this.z,e,n),this}clampLength(e,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(at(i,e,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,n){return this.x+=(e.x-this.x)*n,this.y+=(e.y-this.y)*n,this.z+=(e.z-this.z)*n,this}lerpVectors(e,n,i){return this.x=e.x+(n.x-e.x)*i,this.y=e.y+(n.y-e.y)*i,this.z=e.z+(n.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,n){let i=e.x,s=e.y,r=e.z,a=n.x,o=n.y,l=n.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let n=e.lengthSq();if(n===0)return this.set(0,0,0);let i=e.dot(this)/n;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return fd.copy(this).projectOnVector(e),this.sub(fd)}reflect(e){return this.sub(fd.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let n=Math.sqrt(this.lengthSq()*e.lengthSq());if(n===0)return Math.PI/2;let i=this.dot(e)/n;return Math.acos(at(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let n=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return n*n+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,n,i){let s=Math.sin(n)*e;return this.x=s*Math.sin(i),this.y=Math.cos(n)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,n,i){return this.x=e*Math.sin(n),this.y=i,this.z=e*Math.cos(n),this}setFromMatrixPosition(e){let n=e.elements;return this.x=n[12],this.y=n[13],this.z=n[14],this}setFromMatrixScale(e){let n=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=n,this.y=i,this.z=s,this}setFromMatrixColumn(e,n){return this.fromArray(e.elements,n*4)}setFromMatrix3Column(e,n){return this.fromArray(e.elements,n*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,n=0){return this.x=e[n],this.y=e[n+1],this.z=e[n+2],this}toArray(e=[],n=0){return e[n]=this.x,e[n+1]=this.y,e[n+2]=this.z,e}fromBufferAttribute(e,n){return this.x=e.getX(n),this.y=e.getY(n),this.z=e.getZ(n),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,n=Math.random()*2-1,i=Math.sqrt(1-n*n);return this.x=i*Math.cos(e),this.y=n,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},fd=new G,Wm=new Wi,We=class{static{this.prototype.isMatrix3=!0}constructor(e,n,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,n,i,s,r,a,o,l,c)}set(e,n,i,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=n,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let n=this.elements,i=e.elements;return n[0]=i[0],n[1]=i[1],n[2]=i[2],n[3]=i[3],n[4]=i[4],n[5]=i[5],n[6]=i[6],n[7]=i[7],n[8]=i[8],this}extractBasis(e,n,i){return e.setFromMatrix3Column(this,0),n.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let n=e.elements;return this.set(n[0],n[4],n[8],n[1],n[5],n[9],n[2],n[6],n[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,n){let i=e.elements,s=n.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],p=i[5],_=i[8],v=s[0],f=s[3],m=s[6],M=s[1],E=s[4],w=s[7],A=s[2],b=s[5],g=s[8];return r[0]=a*v+o*M+l*A,r[3]=a*f+o*E+l*b,r[6]=a*m+o*w+l*g,r[1]=c*v+h*M+u*A,r[4]=c*f+h*E+u*b,r[7]=c*m+h*w+u*g,r[2]=d*v+p*M+_*A,r[5]=d*f+p*E+_*b,r[8]=d*m+p*w+_*g,this}multiplyScalar(e){let n=this.elements;return n[0]*=e,n[3]*=e,n[6]*=e,n[1]*=e,n[4]*=e,n[7]*=e,n[2]*=e,n[5]*=e,n[8]*=e,this}determinant(){let e=this.elements,n=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return n*a*h-n*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,n=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*r,p=c*r-a*l,_=n*u+i*d+s*p;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/_;return e[0]=u*v,e[1]=(s*c-h*i)*v,e[2]=(o*i-s*a)*v,e[3]=d*v,e[4]=(h*n-s*l)*v,e[5]=(s*r-o*n)*v,e[6]=p*v,e[7]=(i*l-c*n)*v,e[8]=(a*n-i*r)*v,this}transpose(){let e,n=this.elements;return e=n[1],n[1]=n[3],n[3]=e,e=n[2],n[2]=n[6],n[6]=e,e=n[5],n[5]=n[7],n[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let n=this.elements;return e[0]=n[0],e[1]=n[3],e[2]=n[6],e[3]=n[1],e[4]=n[4],e[5]=n[7],e[6]=n[2],e[7]=n[5],e[8]=n[8],this}setUvTransform(e,n,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+n,0,0,1),this}scale(e,n){return Gi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(pd.makeScale(e,n)),this}rotate(e){return Gi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(pd.makeRotation(-e)),this}translate(e,n){return Gi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(pd.makeTranslation(e,n)),this}makeTranslation(e,n){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,n,0,0,1),this}makeRotation(e){let n=Math.cos(e),i=Math.sin(e);return this.set(n,-i,0,i,n,0,0,0,1),this}makeScale(e,n){return this.set(e,0,0,0,n,0,0,0,1),this}equals(e){let n=this.elements,i=e.elements;for(let s=0;s<9;s++)if(n[s]!==i[s])return!1;return!0}fromArray(e,n=0){for(let i=0;i<9;i++)this.elements[i]=e[i+n];return this}toArray(e=[],n=0){let i=this.elements;return e[n]=i[0],e[n+1]=i[1],e[n+2]=i[2],e[n+3]=i[3],e[n+4]=i[4],e[n+5]=i[5],e[n+6]=i[6],e[n+7]=i[7],e[n+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},pd=new We,Xm=new We().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),$m=new We().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ly(){let t={enabled:!0,workingColorSpace:yo,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===mt&&(s.r=_s(s.r),s.g=_s(s.g),s.b=_s(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===mt&&(s.r=va(s.r),s.g=va(s.g),s.b=va(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ss?Mo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],i=[.3127,.329];return t.define({[yo]:{primaries:e,whitePoint:i,transfer:Mo,toXYZ:Xm,fromXYZ:$m,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:qn},outputColorSpaceConfig:{drawingBufferColorSpace:qn}},[qn]:{primaries:e,whitePoint:i,transfer:mt,toXYZ:Xm,fromXYZ:$m,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:qn}}}),t}var rt=ly();function _s(t){return t<.04045?t*.0773993808:Math.pow(t*.9478672986+.0521327014,2.4)}function va(t){return t<.0031308?t*12.92:1.055*Math.pow(t,.41666)-.055}var sa,wc=class{static getDataURL(e,n="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{sa===void 0&&(sa=So("canvas")),sa.width=e.width,sa.height=e.height;let s=sa.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=sa}return i.toDataURL(n)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let n=So("canvas");n.width=e.width,n.height=e.height;let i=n.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=_s(r[a]/255)*255;return i.putImageData(s,0,0),n}else if(e.data){let n=e.data.slice(0);for(let i=0;i<n.length;i++)n instanceof Uint8Array||n instanceof Uint8ClampedArray?n[i]=Math.floor(_s(n[i]/255)*255):n[i]=_s(n[i]);return{data:n,width:e.width,height:e.height}}else return Ve("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},cy=0,ba=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:cy++}),this.uuid=Qo(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let n=this.data;return typeof HTMLVideoElement<"u"&&n instanceof HTMLVideoElement?e.set(n.videoWidth,n.videoHeight,0):typeof VideoFrame<"u"&&n instanceof VideoFrame?e.set(n.displayWidth,n.displayHeight,0):n!==null?e.set(n.width||0,n.height||0,n.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let n=e===void 0||typeof e=="string";if(!n&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(md(s[a].image)):r.push(md(s[a]))}else r=md(s);i.url=r}return n||(e.images[this.uuid]=i),i}};function md(t){return typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap?wc.getDataURL(t):t.data?{data:Array.from(t.data),width:t.width,height:t.height,type:t.data.constructor.name}:(Ve("Texture: Unable to serialize Texture."),{})}var hy=0,gd=new G,En=class t extends Hi{constructor(e=t.DEFAULT_IMAGE,n=t.DEFAULT_MAPPING,i=zi,s=zi,r=Tn,a=Ar,o=Ai,l=Un,c=t.DEFAULT_ANISOTROPY,h=Ss){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:hy++}),this.uuid=Qo(),this.name="",this.source=new ba(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Je(0,0),this.repeat=new Je(1,1),this.center=new Je(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new We,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(gd).x}get height(){return this.source.getSize(gd).y}get depth(){return this.source.getSize(gd).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,n){this.updateRanges.push({start:e,count:n})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let n in e){let i=e[n];if(i===void 0){Ve(`Texture.setValues(): parameter '${n}' has value of undefined.`);continue}let s=this[n];if(s===void 0){Ve(`Texture.setValues(): property '${n}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[n]=i}}toJSON(e){let n=e===void 0||typeof e=="string";if(!n&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),n||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==tf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ya:e.x=e.x-Math.floor(e.x);break;case zi:e.x=e.x<0?0:1;break;case Mc:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ya:e.y=e.y-Math.floor(e.y);break;case zi:e.y=e.y<0?0:1;break;case Mc:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};En.DEFAULT_IMAGE=null;En.DEFAULT_MAPPING=tf;En.DEFAULT_ANISOTROPY=1;var St=class{static{this.prototype.isVector4=!0}constructor(e=0,n=0,i=0,s=1){this.x=e,this.y=n,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,n,i,s){return this.x=e,this.y=n,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,n){switch(e){case 0:this.x=n;break;case 1:this.y=n;break;case 2:this.z=n;break;case 3:this.w=n;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,n){return this.x=e.x+n.x,this.y=e.y+n.y,this.z=e.z+n.z,this.w=e.w+n.w,this}addScaledVector(e,n){return this.x+=e.x*n,this.y+=e.y*n,this.z+=e.z*n,this.w+=e.w*n,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,n){return this.x=e.x-n.x,this.y=e.y-n.y,this.z=e.z-n.z,this.w=e.w-n.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let n=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*n+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*n+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*n+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*n+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let n=at(e.w,-1,1);this.w=2*Math.acos(n);let i=Math.sqrt(1-n*n);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let n,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],p=l[5],_=l[9],v=l[2],f=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-v)<.01&&Math.abs(_-f)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+v)<.1&&Math.abs(_+f)<.1&&Math.abs(c+p+m-3)<.1)return this.set(1,0,0,0),this;n=Math.PI;let E=(c+1)/2,w=(p+1)/2,A=(m+1)/2,b=(h+d)/4,g=(u+v)/4,S=(_+f)/4;return E>w&&E>A?E<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(E),s=b/i,r=g/i):w>A?w<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),i=b/s,r=S/s):A<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),i=g/r,s=S/r),this.set(i,s,r,n),this}let M=Math.sqrt((f-_)*(f-_)+(u-v)*(u-v)+(d-h)*(d-h));return Math.abs(M)<.001&&(M=1),this.x=(f-_)/M,this.y=(u-v)/M,this.z=(d-h)/M,this.w=Math.acos((c+p+m-1)/2),this}setFromMatrixPosition(e){let n=e.elements;return this.x=n[12],this.y=n[13],this.z=n[14],this.w=n[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,n){return this.x=at(this.x,e.x,n.x),this.y=at(this.y,e.y,n.y),this.z=at(this.z,e.z,n.z),this.w=at(this.w,e.w,n.w),this}clampScalar(e,n){return this.x=at(this.x,e,n),this.y=at(this.y,e,n),this.z=at(this.z,e,n),this.w=at(this.w,e,n),this}clampLength(e,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(at(i,e,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,n){return this.x+=(e.x-this.x)*n,this.y+=(e.y-this.y)*n,this.z+=(e.z-this.z)*n,this.w+=(e.w-this.w)*n,this}lerpVectors(e,n,i){return this.x=e.x+(n.x-e.x)*i,this.y=e.y+(n.y-e.y)*i,this.z=e.z+(n.z-e.z)*i,this.w=e.w+(n.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,n=0){return this.x=e[n],this.y=e[n+1],this.z=e[n+2],this.w=e[n+3],this}toArray(e=[],n=0){return e[n]=this.x,e[n+1]=this.y,e[n+2]=this.z,e[n+3]=this.w,e}fromBufferAttribute(e,n){return this.x=e.getX(n),this.y=e.getY(n),this.z=e.getZ(n),this.w=e.getW(n),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Tc=class extends Hi{constructor(e=1,n=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Tn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=n,this.depth=i.depth,this.scissor=new St(0,0,e,n),this.scissorTest=!1,this.viewport=new St(0,0,e,n),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new En({width:e,height:n,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let n={minFilter:Tn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(n.mapping=e.mapping),e.wrapS!==void 0&&(n.wrapS=e.wrapS),e.wrapT!==void 0&&(n.wrapT=e.wrapT),e.wrapR!==void 0&&(n.wrapR=e.wrapR),e.magFilter!==void 0&&(n.magFilter=e.magFilter),e.minFilter!==void 0&&(n.minFilter=e.minFilter),e.format!==void 0&&(n.format=e.format),e.type!==void 0&&(n.type=e.type),e.anisotropy!==void 0&&(n.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(n.colorSpace=e.colorSpace),e.flipY!==void 0&&(n.flipY=e.flipY),e.generateMipmaps!==void 0&&(n.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(n.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(n.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(n)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,n,i=1){if(this.width!==e||this.height!==n||this.depth!==i){this.width=e,this.height=n,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=n,l.depth=i,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=n,s.image.depth=i),this.dispose()}this.viewport.set(0,0,e,n),this.scissor.set(0,0,e,n)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,i=e.textures.length;n<i;n++){this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0,this.textures[n].renderTarget=this;let s=Object.assign({},e.textures[n].image);this.textures[n].source=new ba(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let n=e.depthTexture.clone();n.renderTarget=null,this.depthTexture=n}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Yn=class extends Tc{constructor(e=1,n=1,i={}){super(e,n,i),this.isWebGLRenderTarget=!0}},bo=class extends En{constructor(e=null,n=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:n,height:i,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=zi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ec=class extends En{constructor(e=null,n=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:n,height:i,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=zi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var yt=class t{static{this.prototype.isMatrix4=!0}constructor(e,n,i,s,r,a,o,l,c,h,u,d,p,_,v,f){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,n,i,s,r,a,o,l,c,h,u,d,p,_,v,f)}set(e,n,i,s,r,a,o,l,c,h,u,d,p,_,v,f){let m=this.elements;return m[0]=e,m[4]=n,m[8]=i,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=p,m[7]=_,m[11]=v,m[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new t().fromArray(this.elements)}copy(e){let n=this.elements,i=e.elements;return n[0]=i[0],n[1]=i[1],n[2]=i[2],n[3]=i[3],n[4]=i[4],n[5]=i[5],n[6]=i[6],n[7]=i[7],n[8]=i[8],n[9]=i[9],n[10]=i[10],n[11]=i[11],n[12]=i[12],n[13]=i[13],n[14]=i[14],n[15]=i[15],this}copyPosition(e){let n=this.elements,i=e.elements;return n[12]=i[12],n[13]=i[13],n[14]=i[14],this}setFromMatrix3(e){let n=e.elements;return this.set(n[0],n[3],n[6],0,n[1],n[4],n[7],0,n[2],n[5],n[8],0,0,0,0,1),this}extractBasis(e,n,i){return this.determinantAffine()===0?(e.set(1,0,0),n.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),n.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,n,i){return this.set(e.x,n.x,i.x,0,e.y,n.y,i.y,0,e.z,n.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let n=this.elements,i=e.elements,s=1/ra.setFromMatrixColumn(e,0).length(),r=1/ra.setFromMatrixColumn(e,1).length(),a=1/ra.setFromMatrixColumn(e,2).length();return n[0]=i[0]*s,n[1]=i[1]*s,n[2]=i[2]*s,n[3]=0,n[4]=i[4]*r,n[5]=i[5]*r,n[6]=i[6]*r,n[7]=0,n[8]=i[8]*a,n[9]=i[9]*a,n[10]=i[10]*a,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromEuler(e){let n=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=a*h,p=a*u,_=o*h,v=o*u;n[0]=l*h,n[4]=-l*u,n[8]=c,n[1]=p+_*c,n[5]=d-v*c,n[9]=-o*l,n[2]=v-d*c,n[6]=_+p*c,n[10]=a*l}else if(e.order==="YXZ"){let d=l*h,p=l*u,_=c*h,v=c*u;n[0]=d+v*o,n[4]=_*o-p,n[8]=a*c,n[1]=a*u,n[5]=a*h,n[9]=-o,n[2]=p*o-_,n[6]=v+d*o,n[10]=a*l}else if(e.order==="ZXY"){let d=l*h,p=l*u,_=c*h,v=c*u;n[0]=d-v*o,n[4]=-a*u,n[8]=_+p*o,n[1]=p+_*o,n[5]=a*h,n[9]=v-d*o,n[2]=-a*c,n[6]=o,n[10]=a*l}else if(e.order==="ZYX"){let d=a*h,p=a*u,_=o*h,v=o*u;n[0]=l*h,n[4]=_*c-p,n[8]=d*c+v,n[1]=l*u,n[5]=v*c+d,n[9]=p*c-_,n[2]=-c,n[6]=o*l,n[10]=a*l}else if(e.order==="YZX"){let d=a*l,p=a*c,_=o*l,v=o*c;n[0]=l*h,n[4]=v-d*u,n[8]=_*u+p,n[1]=u,n[5]=a*h,n[9]=-o*h,n[2]=-c*h,n[6]=p*u+_,n[10]=d-v*u}else if(e.order==="XZY"){let d=a*l,p=a*c,_=o*l,v=o*c;n[0]=l*h,n[4]=-u,n[8]=c*h,n[1]=d*u+v,n[5]=a*h,n[9]=p*u-_,n[2]=_*u-p,n[6]=o*h,n[10]=v*u+d}return n[3]=0,n[7]=0,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromQuaternion(e){return this.compose(uy,e,dy)}lookAt(e,n,i){let s=this.elements;return Xn.subVectors(e,n),Xn.lengthSq()===0&&(Xn.z=1),Xn.normalize(),zs.crossVectors(i,Xn),zs.lengthSq()===0&&(Math.abs(i.z)===1?Xn.x+=1e-4:Xn.z+=1e-4,Xn.normalize(),zs.crossVectors(i,Xn)),zs.normalize(),zl.crossVectors(Xn,zs),s[0]=zs.x,s[4]=zl.x,s[8]=Xn.x,s[1]=zs.y,s[5]=zl.y,s[9]=Xn.y,s[2]=zs.z,s[6]=zl.z,s[10]=Xn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,n){let i=e.elements,s=n.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],p=i[13],_=i[2],v=i[6],f=i[10],m=i[14],M=i[3],E=i[7],w=i[11],A=i[15],b=s[0],g=s[4],S=s[8],L=s[12],T=s[1],C=s[5],N=s[9],P=s[13],U=s[2],z=s[6],$=s[10],H=s[14],K=s[3],W=s[7],Q=s[11],xe=s[15];return r[0]=a*b+o*T+l*U+c*K,r[4]=a*g+o*C+l*z+c*W,r[8]=a*S+o*N+l*$+c*Q,r[12]=a*L+o*P+l*H+c*xe,r[1]=h*b+u*T+d*U+p*K,r[5]=h*g+u*C+d*z+p*W,r[9]=h*S+u*N+d*$+p*Q,r[13]=h*L+u*P+d*H+p*xe,r[2]=_*b+v*T+f*U+m*K,r[6]=_*g+v*C+f*z+m*W,r[10]=_*S+v*N+f*$+m*Q,r[14]=_*L+v*P+f*H+m*xe,r[3]=M*b+E*T+w*U+A*K,r[7]=M*g+E*C+w*z+A*W,r[11]=M*S+E*N+w*$+A*Q,r[15]=M*L+E*P+w*H+A*xe,this}multiplyScalar(e){let n=this.elements;return n[0]*=e,n[4]*=e,n[8]*=e,n[12]*=e,n[1]*=e,n[5]*=e,n[9]*=e,n[13]*=e,n[2]*=e,n[6]*=e,n[10]*=e,n[14]*=e,n[3]*=e,n[7]*=e,n[11]*=e,n[15]*=e,this}determinant(){let e=this.elements,n=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],p=e[14],_=e[3],v=e[7],f=e[11],m=e[15],M=l*p-c*d,E=o*p-c*u,w=o*d-l*u,A=a*p-c*h,b=a*d-l*h,g=a*u-o*h;return n*(v*M-f*E+m*w)-i*(_*M-f*A+m*b)+s*(_*E-v*A+m*g)-r*(_*w-v*b+f*g)}determinantAffine(){let e=this.elements,n=e[0],i=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return n*(a*h-o*c)-i*(r*h-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,n;return n=e[1],e[1]=e[4],e[4]=n,n=e[2],e[2]=e[8],e[8]=n,n=e[6],e[6]=e[9],e[9]=n,n=e[3],e[3]=e[12],e[12]=n,n=e[7],e[7]=e[13],e[13]=n,n=e[11],e[11]=e[14],e[14]=n,this}setPosition(e,n,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=n,s[14]=i),this}invert(){let e=this.elements,n=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],p=e[11],_=e[12],v=e[13],f=e[14],m=e[15],M=n*o-i*a,E=n*l-s*a,w=n*c-r*a,A=i*l-s*o,b=i*c-r*o,g=s*c-r*l,S=h*v-u*_,L=h*f-d*_,T=h*m-p*_,C=u*f-d*v,N=u*m-p*v,P=d*m-p*f,U=M*P-E*N+w*C+A*T-b*L+g*S;if(U===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let z=1/U;return e[0]=(o*P-l*N+c*C)*z,e[1]=(s*N-i*P-r*C)*z,e[2]=(v*g-f*b+m*A)*z,e[3]=(d*b-u*g-p*A)*z,e[4]=(l*T-a*P-c*L)*z,e[5]=(n*P-s*T+r*L)*z,e[6]=(f*w-_*g-m*E)*z,e[7]=(h*g-d*w+p*E)*z,e[8]=(a*N-o*T+c*S)*z,e[9]=(i*T-n*N-r*S)*z,e[10]=(_*b-v*w+m*M)*z,e[11]=(u*w-h*b-p*M)*z,e[12]=(o*L-a*C-l*S)*z,e[13]=(n*C-i*L+s*S)*z,e[14]=(v*E-_*A-f*M)*z,e[15]=(h*A-u*E+d*M)*z,this}scale(e){let n=this.elements,i=e.x,s=e.y,r=e.z;return n[0]*=i,n[4]*=s,n[8]*=r,n[1]*=i,n[5]*=s,n[9]*=r,n[2]*=i,n[6]*=s,n[10]*=r,n[3]*=i,n[7]*=s,n[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,n=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(n,i,s))}makeTranslation(e,n,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,n,0,0,1,i,0,0,0,1),this}makeRotationX(e){let n=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,n,-i,0,0,i,n,0,0,0,0,1),this}makeRotationY(e){let n=Math.cos(e),i=Math.sin(e);return this.set(n,0,i,0,0,1,0,0,-i,0,n,0,0,0,0,1),this}makeRotationZ(e){let n=Math.cos(e),i=Math.sin(e);return this.set(n,-i,0,0,i,n,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,n){let i=Math.cos(n),s=Math.sin(n),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,n,i){return this.set(e,0,0,0,0,n,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,n,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,n,s,1,0,0,0,0,1),this}compose(e,n,i){let s=this.elements,r=n._x,a=n._y,o=n._z,l=n._w,c=r+r,h=a+a,u=o+o,d=r*c,p=r*h,_=r*u,v=a*h,f=a*u,m=o*u,M=l*c,E=l*h,w=l*u,A=i.x,b=i.y,g=i.z;return s[0]=(1-(v+m))*A,s[1]=(p+w)*A,s[2]=(_-E)*A,s[3]=0,s[4]=(p-w)*b,s[5]=(1-(d+m))*b,s[6]=(f+M)*b,s[7]=0,s[8]=(_+E)*g,s[9]=(f-M)*g,s[10]=(1-(d+v))*g,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,n,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),n.identity(),this;let a=ra.set(s[0],s[1],s[2]).length(),o=ra.set(s[4],s[5],s[6]).length(),l=ra.set(s[8],s[9],s[10]).length();r<0&&(a=-a),xi.copy(this);let c=1/a,h=1/o,u=1/l;return xi.elements[0]*=c,xi.elements[1]*=c,xi.elements[2]*=c,xi.elements[4]*=h,xi.elements[5]*=h,xi.elements[6]*=h,xi.elements[8]*=u,xi.elements[9]*=u,xi.elements[10]*=u,n.setFromRotationMatrix(xi),i.x=a,i.y=o,i.z=l,this}makePerspective(e,n,i,s,r,a,o=ai,l=!1){let c=this.elements,h=2*r/(n-e),u=2*r/(i-s),d=(n+e)/(n-e),p=(i+s)/(i-s),_,v;if(l)_=r/(a-r),v=a*r/(a-r);else if(o===ai)_=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===Ma)_=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=_,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,n,i,s,r,a,o=ai,l=!1){let c=this.elements,h=2/(n-e),u=2/(i-s),d=-(n+e)/(n-e),p=-(i+s)/(i-s),_,v;if(l)_=1/(a-r),v=a/(a-r);else if(o===ai)_=-2/(a-r),v=-(a+r)/(a-r);else if(o===Ma)_=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=_,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let n=this.elements,i=e.elements;for(let s=0;s<16;s++)if(n[s]!==i[s])return!1;return!0}fromArray(e,n=0){for(let i=0;i<16;i++)this.elements[i]=e[i+n];return this}toArray(e=[],n=0){let i=this.elements;return e[n]=i[0],e[n+1]=i[1],e[n+2]=i[2],e[n+3]=i[3],e[n+4]=i[4],e[n+5]=i[5],e[n+6]=i[6],e[n+7]=i[7],e[n+8]=i[8],e[n+9]=i[9],e[n+10]=i[10],e[n+11]=i[11],e[n+12]=i[12],e[n+13]=i[13],e[n+14]=i[14],e[n+15]=i[15],e}},ra=new G,xi=new yt,uy=new G(0,0,0),dy=new G(1,1,1),zs=new G,zl=new G,Xn=new G,qm=new yt,Ym=new Wi,vs=class t{constructor(e=0,n=0,i=0,s=t.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=n,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,n,i,s=this._order){return this._x=e,this._y=n,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,n=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],p=s[10];switch(n){case"XYZ":this._y=Math.asin(at(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-at(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(at(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-at(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(at(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-at(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:Ve("Euler: .setFromRotationMatrix() encountered an unknown order: "+n)}return this._order=n,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,n,i){return qm.makeRotationFromQuaternion(e),this.setFromRotationMatrix(qm,n,i)}setFromVector3(e,n=this._order){return this.set(e.x,e.y,e.z,n)}reorder(e){return Ym.setFromEuler(this),this.setFromQuaternion(Ym,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],n=0){return e[n]=this._x,e[n+1]=this._y,e[n+2]=this._z,e[n+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};vs.DEFAULT_ORDER="XYZ";var wo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},fy=0,jm=new G,aa=new Wi,ds=new yt,Gl=new G,fo=new G,py=new G,my=new Wi,Jm=new G(1,0,0),Zm=new G(0,1,0),Km=new G(0,0,1),Qm={type:"added"},gy={type:"removed"},oa={type:"childadded",child:null},_d={type:"childremoved",child:null},vd=!0,xd=!0,vn=class t extends Hi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:fy++}),this.uuid=Qo(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=t.DEFAULT_UP.clone();let e=new G,n=new vs,i=new Wi,s=new G(1,1,1);function r(){i.setFromEuler(n,!1)}function a(){n.setFromQuaternion(i,void 0,!1)}n._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new yt},normalMatrix:{value:new We}}),this.matrix=new yt,this.matrixWorld=new yt,this.matrixAutoUpdate=vd,this.matrixWorldAutoUpdate=xd,this.matrixWorldNeedsUpdate=!1,this.layers=new wo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,n){this.quaternion.setFromAxisAngle(e,n)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,n){return aa.setFromAxisAngle(e,n),this.quaternion.multiply(aa),this}rotateOnWorldAxis(e,n){return aa.setFromAxisAngle(e,n),this.quaternion.premultiply(aa),this}rotateX(e){return this.rotateOnAxis(Jm,e)}rotateY(e){return this.rotateOnAxis(Zm,e)}rotateZ(e){return this.rotateOnAxis(Km,e)}translateOnAxis(e,n){return jm.copy(e).applyQuaternion(this.quaternion),this.position.add(jm.multiplyScalar(n)),this}translateX(e){return this.translateOnAxis(Jm,e)}translateY(e){return this.translateOnAxis(Zm,e)}translateZ(e){return this.translateOnAxis(Km,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ds.copy(this.matrixWorld).invert())}lookAt(e,n,i){e.isVector3?Gl.copy(e):Gl.set(e,n,i);let s=this.parent;this.updateWorldMatrix(!0,!1),fo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ds.lookAt(fo,Gl,this.up):ds.lookAt(Gl,fo,this.up),this.quaternion.setFromRotationMatrix(ds),s&&(ds.extractRotation(s.matrixWorld),aa.setFromRotationMatrix(ds),this.quaternion.premultiply(aa.invert()))}add(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.add(arguments[n]);return this}return e===this?(ze("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Qm),oa.child=e,this.dispatchEvent(oa),oa.child=null):ze("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let n=this.children.indexOf(e);return n!==-1&&(e.parent=null,this.children.splice(n,1),e.dispatchEvent(gy),_d.child=e,this.dispatchEvent(_d),_d.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ds.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ds.multiply(e.parent.matrixWorld)),e.applyMatrix4(ds),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Qm),oa.child=e,this.dispatchEvent(oa),oa.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,n){if(this[e]===n)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,n);if(a!==void 0)return a}}getObjectsByProperty(e,n,i=[]){this[e]===n&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,n,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fo,e,py),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fo,my,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let n=this.matrixWorld.elements;return e.set(n[8],n[9],n[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].traverseVisible(e)}traverseAncestors(e){let n=this.parent;n!==null&&(e(n),n.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let n=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=n-r[0]*n-r[4]*i-r[8]*s,r[13]+=i-r[1]*n-r[5]*i-r[9]*s,r[14]+=s-r[2]*n-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].updateMatrixWorld(e)}updateWorldMatrix(e,n,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),n===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(e){let n=e===void 0||typeof e=="string",i={};n&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(n){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),p=a(e.animations),_=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),p.length>0&&(i.animations=p),_.length>0&&(i.nodes=_)}return i.object=s,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,n=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),n===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Gi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),vd}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Gi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),vd=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Gi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),xd}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Gi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),xd=e}};vn.DEFAULT_UP=new G(0,1,0);var Ln=class extends vn{constructor(){super(),this.isGroup=!0,this.type="Group"}},_y={type:"move"},wa=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ln,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ln,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ln,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let n=this._hand;if(n)for(let i of e.hand.values())this._getHandJoint(n,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,n,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&n.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let v of e.hand.values()){let f=n.getJointPose(v,i),m=this._getHandJoint(c,v);f!==null&&(m.matrix.fromArray(f.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=f.radius),m.visible=f!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),p=.02,_=.005;c.inputState.pinching&&d>p+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=p-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=n.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=n.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(_y)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,n){if(e.joints[n.jointName]===void 0){let i=new Ln;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[n.jointName]=i,e.add(i)}return e.joints[n.jointName]}},eg={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},yi={h:0,s:0,l:0},xr={h:0,s:0,l:0};function yd(t,e,n){return n<0&&(n+=1),n>1&&(n-=1),n<1/6?t+(e-t)*6*n:n<1/2?e:n<2/3?t+(e-t)*6*(2/3-n):t}var Ze=class{constructor(e,n,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,n,i)}set(e,n,i){if(n===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,n,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,n=qn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,rt.colorSpaceToWorking(this,n),this}setRGB(e,n,i,s=rt.workingColorSpace){return this.r=e,this.g=n,this.b=i,rt.colorSpaceToWorking(this,s),this}setHSL(e,n,i,s=rt.workingColorSpace){if(e=ry(e,1),n=at(n,0,1),i=at(i,0,1),n===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+n):i+n-i*n,a=2*i-r;this.r=yd(a,r,e+1/3),this.g=yd(a,r,e),this.b=yd(a,r,e-1/3)}return rt.colorSpaceToWorking(this,s),this}setStyle(e,n=qn){function i(r){r!==void 0&&parseFloat(r)<1&&Ve("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,n);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,n);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,n);break;default:Ve("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,n);if(a===6)return this.setHex(parseInt(r,16),n);Ve("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,n);return this}setColorName(e,n=qn){let i=eg[e.toLowerCase()];return i!==void 0?this.setHex(i,n):Ve("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_s(e.r),this.g=_s(e.g),this.b=_s(e.b),this}copyLinearToSRGB(e){return this.r=va(e.r),this.g=va(e.g),this.b=va(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=qn){return rt.workingToColorSpace(_n.copy(this),e),Math.round(at(_n.r*255,0,255))*65536+Math.round(at(_n.g*255,0,255))*256+Math.round(at(_n.b*255,0,255))}getHexString(e=qn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,n=rt.workingColorSpace){rt.workingToColorSpace(_n.copy(this),n);let i=_n.r,s=_n.g,r=_n.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,n=rt.workingColorSpace){return rt.workingToColorSpace(_n.copy(this),n),e.r=_n.r,e.g=_n.g,e.b=_n.b,e}getStyle(e=qn){rt.workingToColorSpace(_n.copy(this),e);let n=_n.r,i=_n.g,s=_n.b;return e!==qn?`color(${e} ${n.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(n*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,n,i){return this.getHSL(yi),this.setHSL(yi.h+e,yi.s+n,yi.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,n){return this.r=e.r+n.r,this.g=e.g+n.g,this.b=e.b+n.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,n){return this.r+=(e.r-this.r)*n,this.g+=(e.g-this.g)*n,this.b+=(e.b-this.b)*n,this}lerpColors(e,n,i){return this.r=e.r+(n.r-e.r)*i,this.g=e.g+(n.g-e.g)*i,this.b=e.b+(n.b-e.b)*i,this}lerpHSL(e,n){this.getHSL(yi),e.getHSL(xr),yi.s===0&&(yi.h=xr.h),xr.s===0&&(xr.h=yi.h);let i=dd(yi.h,xr.h,n),s=dd(yi.s,xr.s,n),r=dd(yi.l,xr.l,n);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let n=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*n+r[3]*i+r[6]*s,this.g=r[1]*n+r[4]*i+r[7]*s,this.b=r[2]*n+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,n=0){return this.r=e[n],this.g=e[n+1],this.b=e[n+2],this}toArray(e=[],n=0){return e[n]=this.r,e[n+1]=this.g,e[n+2]=this.b,e}fromBufferAttribute(e,n){return this.r=e.getX(n),this.g=e.getY(n),this.b=e.getZ(n),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},_n=new Ze;Ze.NAMES=eg;var To=class t{constructor(e,n=1,i=1e3){this.isFog=!0,this.name="",this.color=new Ze(e),this.near=n,this.far=i}clone(){return new t(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Eo=class extends vn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new vs,this.environmentIntensity=1,this.environmentRotation=new vs,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,n){return super.copy(e,n),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let n=super.toJSON(e);return this.fog!==null&&(n.object.fog=this.fog.toJSON()),n.object.backgroundBlurriness=this.backgroundBlurriness,n.object.backgroundIntensity=this.backgroundIntensity,n.object.backgroundRotation=this.backgroundRotation.toArray(),n.object.environmentIntensity=this.environmentIntensity,n.object.environmentRotation=this.environmentRotation.toArray(),n}},Mi=new G,fs=new G,Md=new G,ps=new G,la=new G,ca=new G,e0=new G,Sd=new G,bd=new G,wd=new G,Td=new St,Ed=new St,Ad=new St,Ao=class t{constructor(e=new G,n=new G,i=new G){this.a=e,this.b=n,this.c=i}static getNormal(e,n,i,s){s.subVectors(i,n),Mi.subVectors(e,n),s.cross(Mi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,n,i,s,r){Mi.subVectors(s,n),fs.subVectors(i,n),Md.subVectors(e,n);let a=Mi.dot(Mi),o=Mi.dot(fs),l=Mi.dot(Md),c=fs.dot(fs),h=fs.dot(Md),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,p=(c*l-o*h)*d,_=(a*h-o*l)*d;return r.set(1-p-_,_,p)}static containsPoint(e,n,i,s){return this.getBarycoord(e,n,i,s,ps)===null?!1:ps.x>=0&&ps.y>=0&&ps.x+ps.y<=1}static getInterpolation(e,n,i,s,r,a,o,l){return this.getBarycoord(e,n,i,s,ps)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ps.x),l.addScaledVector(a,ps.y),l.addScaledVector(o,ps.z),l)}static getInterpolatedAttribute(e,n,i,s,r,a){return Td.setScalar(0),Ed.setScalar(0),Ad.setScalar(0),Td.fromBufferAttribute(e,n),Ed.fromBufferAttribute(e,i),Ad.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Td,r.x),a.addScaledVector(Ed,r.y),a.addScaledVector(Ad,r.z),a}static isFrontFacing(e,n,i,s){return Mi.subVectors(i,n),fs.subVectors(e,n),Mi.cross(fs).dot(s)<0}set(e,n,i){return this.a.copy(e),this.b.copy(n),this.c.copy(i),this}setFromPointsAndIndices(e,n,i,s){return this.a.copy(e[n]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,n,i,s){return this.a.fromBufferAttribute(e,n),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Mi.subVectors(this.c,this.b),fs.subVectors(this.a,this.b),Mi.cross(fs).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return t.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,n){return t.getBarycoord(e,this.a,this.b,this.c,n)}getInterpolation(e,n,i,s,r){return t.getInterpolation(e,this.a,this.b,this.c,n,i,s,r)}containsPoint(e){return t.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return t.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,n){let i=this.a,s=this.b,r=this.c,a,o;la.subVectors(s,i),ca.subVectors(r,i),Sd.subVectors(e,i);let l=la.dot(Sd),c=ca.dot(Sd);if(l<=0&&c<=0)return n.copy(i);bd.subVectors(e,s);let h=la.dot(bd),u=ca.dot(bd);if(h>=0&&u<=h)return n.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),n.copy(i).addScaledVector(la,a);wd.subVectors(e,r);let p=la.dot(wd),_=ca.dot(wd);if(_>=0&&p<=_)return n.copy(r);let v=p*c-l*_;if(v<=0&&c>=0&&_<=0)return o=c/(c-_),n.copy(i).addScaledVector(ca,o);let f=h*_-p*u;if(f<=0&&u-h>=0&&p-_>=0)return e0.subVectors(r,s),o=(u-h)/(u-h+(p-_)),n.copy(s).addScaledVector(e0,o);let m=1/(f+v+d);return a=v*m,o=d*m,n.copy(i).addScaledVector(la,a).addScaledVector(ca,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Xi=class{constructor(e=new G(1/0,1/0,1/0),n=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=n}set(e,n){return this.min.copy(e),this.max.copy(n),this}setFromArray(e){this.makeEmpty();for(let n=0,i=e.length;n<i;n+=3)this.expandByPoint(Si.fromArray(e,n));return this}setFromBufferAttribute(e){this.makeEmpty();for(let n=0,i=e.count;n<i;n++)this.expandByPoint(Si.fromBufferAttribute(e,n));return this}setFromPoints(e){this.makeEmpty();for(let n=0,i=e.length;n<i;n++)this.expandByPoint(e[n]);return this}setFromCenterAndSize(e,n){let i=Si.copy(n).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,n=!1){return this.makeEmpty(),this.expandByObject(e,n)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,n=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(n===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Si):Si.fromBufferAttribute(r,a),Si.applyMatrix4(e.matrixWorld),this.expandByPoint(Si);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Vl.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Vl.copy(i.boundingBox)),Vl.applyMatrix4(e.matrixWorld),this.union(Vl)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],n);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,n){return n.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Si),Si.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let n,i;return e.normal.x>0?(n=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(n=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(n+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(n+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(n+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(n+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),n<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(po),Hl.subVectors(this.max,po),ha.subVectors(e.a,po),ua.subVectors(e.b,po),da.subVectors(e.c,po),!Rd(vy,ha,ua,da,Hl)))return!1;Gs.subVectors(ua,ha),Vs.subVectors(da,ua),yr.subVectors(ha,da);let n=[0,-Gs.z,Gs.y,0,-Vs.z,Vs.y,0,-yr.z,yr.y,Gs.z,0,-Gs.x,Vs.z,0,-Vs.x,yr.z,0,-yr.x,-Gs.y,Gs.x,0,-Vs.y,Vs.x,0,-yr.y,yr.x,0];return Rd(n,ha,ua,da,Hl)?(Wl.crossVectors(Gs,Vs),n=[Wl.x,Wl.y,Wl.z],Rd(n,ha,ua,da,Hl)):!1}clampPoint(e,n){return n.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Si).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Si).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ms[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ms[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ms[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ms[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ms[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ms[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ms[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ms[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ms),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ms=[new G,new G,new G,new G,new G,new G,new G,new G],Si=new G,Vl=new Xi,ha=new G,ua=new G,da=new G,Gs=new G,Vs=new G,yr=new G,po=new G,Hl=new G,Wl=new G,Mr=new G,vy=[1,0,0,0,1,0,0,0,1];function Rd(t,e,n,i,s){for(let r=0,a=t.length-3;r<=a;r+=3){Mr.fromArray(t,r);let o=s.x*Math.abs(Mr.x)+s.y*Math.abs(Mr.y)+s.z*Math.abs(Mr.z),l=e.dot(Mr),c=n.dot(Mr),h=i.dot(Mr);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Xt=new G,Xl=new Je,xy=0,wi=class extends Hi{constructor(e,n,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:xy++}),this.name="",this.array=e,this.itemSize=n,this.count=e!==void 0?e.length/n:0,this.normalized=i,this.usage=j0,this.updateRanges=[],this.gpuType=Jn,this.version=0,this._normalizationScale=e!==void 0?mf(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,n){this.updateRanges.push({start:e,count:n})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,n,i){e*=this.itemSize,i*=n.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=n.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let n=0,i=this.count;n<i;n++)Xl.fromBufferAttribute(this,n),Xl.applyMatrix3(e),this.setXY(n,Xl.x,Xl.y);else if(this.itemSize===3)for(let n=0,i=this.count;n<i;n++)Xt.fromBufferAttribute(this,n),Xt.applyMatrix3(e),this.setXYZ(n,Xt.x,Xt.y,Xt.z);return this}applyMatrix4(e){for(let n=0,i=this.count;n<i;n++)Xt.fromBufferAttribute(this,n),Xt.applyMatrix4(e),this.setXYZ(n,Xt.x,Xt.y,Xt.z);return this}applyNormalMatrix(e){for(let n=0,i=this.count;n<i;n++)Xt.fromBufferAttribute(this,n),Xt.applyNormalMatrix(e),this.setXYZ(n,Xt.x,Xt.y,Xt.z);return this}transformDirection(e){for(let n=0,i=this.count;n<i;n++)Xt.fromBufferAttribute(this,n),Xt.transformDirection(e),this.setXYZ(n,Xt.x,Xt.y,Xt.z);return this}set(e,n=0){return this.array.set(e,n),this}getComponent(e,n){let i=this.array[e*this.itemSize+n];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,n,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+n]=i,this}getX(e){let n=this.array[e*this.itemSize];return this.normalized&&(n=this._denormalize(n)),n}setX(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize]=n,this}getY(e){let n=this.array[e*this.itemSize+1];return this.normalized&&(n=this._denormalize(n)),n}setY(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+1]=n,this}getZ(e){let n=this.array[e*this.itemSize+2];return this.normalized&&(n=this._denormalize(n)),n}setZ(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+2]=n,this}getW(e){let n=this.array[e*this.itemSize+3];return this.normalized&&(n=this._denormalize(n)),n}setW(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+3]=n,this}setXY(e,n,i){return e*=this.itemSize,this.normalized&&(n=this._normalize(n),i=this._normalize(i)),this.array[e+0]=n,this.array[e+1]=i,this}setXYZ(e,n,i,s){return e*=this.itemSize,this.normalized&&(n=this._normalize(n),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=n,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,n,i,s,r){return e*=this.itemSize,this.normalized&&(n=this._normalize(n),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=n,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let n=this._normalizationScale;return n!==void 0?Math.max(e/n,-1):ay(e,this.array)}_normalize(e){let n=this._normalizationScale;return n!==void 0?Math.round(e*n):oy(e,this.array)}};var Ro=class extends wi{constructor(e,n,i){super(new Uint16Array(e),n,i)}};var Co=class extends wi{constructor(e,n,i){super(new Uint32Array(e),n,i)}};var gt=class extends wi{constructor(e,n,i){super(new Float32Array(e),n,i)}},yy=new Xi,mo=new G,Cd=new G,Ws=class{constructor(e=new G,n=-1){this.isSphere=!0,this.center=e,this.radius=n}set(e,n){return this.center.copy(e),this.radius=n,this}setFromPoints(e,n){let i=this.center;n!==void 0?i.copy(n):yy.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let n=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=n*n}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,n){let i=this.center.distanceToSquared(e);return n.copy(e),i>this.radius*this.radius&&(n.sub(this.center).normalize(),n.multiplyScalar(this.radius).add(this.center)),n}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;mo.subVectors(e,this.center);let n=mo.lengthSq();if(n>this.radius*this.radius){let i=Math.sqrt(n),s=(i-this.radius)*.5;this.center.addScaledVector(mo,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Cd.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(mo.copy(e.center).add(Cd)),this.expandByPoint(mo.copy(e.center).sub(Cd))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},My=0,ri=new yt,Id=new vn,fa=new G,$n=new Xi,go=new Xi,Bi=new G,$l=new G,ql=new G,Dn=class t extends Hi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:My++}),this.uuid=Qo(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(ny(e)?Co:Ro)(e,1):this.index=e,this}setIndirect(e,n=0){return this.indirect=e,this.indirectOffset=n,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,n){return this.attributes[e]=n,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,n,i=0){this.groups.push({start:e,count:n,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,n){this.drawRange.start=e,this.drawRange.count=n}applyMatrix4(e){let n=this.attributes.position;n!==void 0&&(n.applyMatrix4(e),n.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new We().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ri.makeRotationFromQuaternion(e),this.applyMatrix4(ri),this}rotateX(e){return ri.makeRotationX(e),this.applyMatrix4(ri),this}rotateY(e){return ri.makeRotationY(e),this.applyMatrix4(ri),this}rotateZ(e){return ri.makeRotationZ(e),this.applyMatrix4(ri),this}translate(e,n,i){return ri.makeTranslation(e,n,i),this.applyMatrix4(ri),this}scale(e,n,i){return ri.makeScale(e,n,i),this.applyMatrix4(ri),this}lookAt(e){return Id.lookAt(e),Id.updateMatrix(),this.applyMatrix4(Id.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(fa).negate(),this.translate(fa.x,fa.y,fa.z),this}setFromPoints(e){let n=this.getAttribute("position");if(n===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new gt(i,3))}else{let i=Math.min(e.length,n.count);for(let s=0;s<i;s++){let r=e[s];n.setXYZ(s,r.x,r.y,r.z||0)}e.length>n.count&&Ve("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),n.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Xi);let e=this.attributes.position,n=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ze("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),n)for(let i=0,s=n.length;i<s;i++){let r=n[i];$n.setFromBufferAttribute(r),this.morphTargetsRelative?($l.addVectors(this.boundingBox.min,$n.min),ql.addVectors(this.boundingBox.max,$n.max),this.boundingBox.expandByPoint($l),this.boundingBox.expandByPoint(ql)):(this.boundingBox.expandByPoint($n.min),this.boundingBox.expandByPoint($n.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ze('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ws);let e=this.attributes.position,n=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ze("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new G,1/0);return}if(e){let i=this.boundingSphere.center;if($n.setFromBufferAttribute(e),n)for(let r=0,a=n.length;r<a;r++){let o=n[r];go.setFromBufferAttribute(o),this.morphTargetsRelative?($l.addVectors($n.min,go.min),ql.addVectors($n.max,go.max),$n.expandByPoint($l),$n.expandByPoint(ql)):($n.expandByPoint(go.min),$n.expandByPoint(go.max))}$n.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Bi.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Bi));if(n)for(let r=0,a=n.length;r<a;r++){let o=n[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Bi.fromBufferAttribute(o,c),l&&(fa.fromBufferAttribute(e,c),Bi.add(fa)),s=Math.max(s,i.distanceToSquared(Bi))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ze('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,n=this.attributes;if(e===null||n.position===void 0||n.normal===void 0||n.uv===void 0){ze("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=n.position,s=n.normal,r=n.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new wi(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let L=0;L<i.count;L++)o[L]=new G,l[L]=new G;let h=new G,u=new G,d=new G,p=new Je,_=new Je,v=new Je,f=new G,m=new G;function M(L,T,C){c[L]=c[T]=c[C]=1,h.fromBufferAttribute(i,L),u.fromBufferAttribute(i,T),d.fromBufferAttribute(i,C),p.fromBufferAttribute(r,L),_.fromBufferAttribute(r,T),v.fromBufferAttribute(r,C),u.sub(h),d.sub(h),_.sub(p),v.sub(p);let N=1/(_.x*v.y-v.x*_.y);isFinite(N)&&(f.copy(u).multiplyScalar(v.y).addScaledVector(d,-_.y).multiplyScalar(N),m.copy(d).multiplyScalar(_.x).addScaledVector(u,-v.x).multiplyScalar(N),o[L].add(f),o[T].add(f),o[C].add(f),l[L].add(m),l[T].add(m),l[C].add(m))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let L=0,T=E.length;L<T;++L){let C=E[L],N=C.start,P=C.count;for(let U=N,z=Math.min(e.count,N+P);U<z;U+=3)M(e.getX(U+0),e.getX(U+1),e.getX(U+2))}let w=new G,A=new G,b=new G,g=new G;function S(L){b.fromBufferAttribute(s,L),g.copy(b);let T=o[L];w.copy(T),w.sub(b.multiplyScalar(b.dot(T))).normalize(),w.lengthSq()===0&&(Math.abs(g.x)<.9?w.set(1,0,0):w.set(0,1,0),w.crossVectors(g,w).normalize()),A.crossVectors(g,T);let N=A.dot(l[L])<0?-1:1;a.setXYZW(L,w.x,w.y,w.z,N)}for(let L=0,T=i.count;L<T;++L)c[L]&&S(L);this._transformed=!0}computeVertexNormals(){let e=this.index,n=this.getAttribute("position");if(n!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==n.count)i=new wi(new Float32Array(n.count*3),3),this.setAttribute("normal",i);else for(let d=0,p=i.count;d<p;d++)i.setXYZ(d,0,0,0);let s=new G,r=new G,a=new G,o=new G,l=new G,c=new G,h=new G,u=new G;if(e)for(let d=0,p=e.count;d<p;d+=3){let _=e.getX(d+0),v=e.getX(d+1),f=e.getX(d+2);s.fromBufferAttribute(n,_),r.fromBufferAttribute(n,v),a.fromBufferAttribute(n,f),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,_),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,f),o.add(h),l.add(h),c.add(h),i.setXYZ(_,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(f,c.x,c.y,c.z)}else for(let d=0,p=n.count;d<p;d+=3)s.fromBufferAttribute(n,d+0),r.fromBufferAttribute(n,d+1),a.fromBufferAttribute(n,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let n=0,i=e.count;n<i;n++)Bi.fromBufferAttribute(e,n),Bi.normalize(),e.setXYZ(n,Bi.x,Bi.y,Bi.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),p=0,_=0;for(let v=0,f=l.length;v<f;v++){o.isInterleavedBufferAttribute?p=l[v]*o.data.stride+o.offset:p=l[v]*h;for(let m=0;m<h;m++)d[_++]=c[p++]}return new wi(d,h,u)}if(this.index===null)return Ve("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let n=new t,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);n.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],p=e(d,i);l.push(p)}n.morphAttributes[o]=l}n.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];n.addGroup(c.start,c.count,c.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let n=this.index;n!==null&&(e.data.index={type:n.array.constructor.name,array:Array.prototype.slice.call(n.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let p=c[u];h.push(p.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let n={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(n))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,p=u.length;d<p;d++)h.push(u[d].clone(n));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Pd=new G,Sy=new G,by=new We,bi=class{constructor(e=new G(1,0,0),n=0){this.isPlane=!0,this.normal=e,this.constant=n}set(e,n){return this.normal.copy(e),this.constant=n,this}setComponents(e,n,i,s){return this.normal.set(e,n,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,n){return this.normal.copy(e),this.constant=-n.dot(this.normal),this}setFromCoplanarPoints(e,n,i){let s=Pd.subVectors(i,n).cross(Sy.subVectors(e,n)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,n){return n.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,n,i=!0){let s=e.delta(Pd),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?n.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:n.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let n=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return n<0&&i>0||i<0&&n>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,n){let i=n||by.getNormalMatrix(e),s=this.coplanarPoint(Pd).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},wy=0,Xs=class extends Hi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:wy++}),this.uuid=Qo(),this.name="",this.type="Material",this.blending=Ca,this.side=Zs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=$d,this.blendDst=qd,this.blendEquation=Er,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ze(0,0,0),this.blendAlpha=0,this.depthFunc=xa,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=H0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=fc,this.stencilZFail=fc,this.stencilZPass=fc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let n in e){let i=e[n];if(i===void 0){Ve(`Material: parameter '${n}' has value of undefined.`);continue}let s=this[n];if(s===void 0){Ve(`Material: '${n}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[n]=i}}toJSON(e){let n=e===void 0||typeof e=="string";n&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(n){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,n){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ze().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new bi().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=n[e.map]||null),e.matcap!==void 0&&(this.matcap=n[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=n[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=n[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=n[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Je().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=n[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=n[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=n[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=n[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=n[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=n[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=n[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=n[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=n[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=n[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=n[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=n[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=n[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=n[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Je().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=n[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=n[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=n[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=n[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=n[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=n[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=n[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=n[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let n=e.clippingPlanes,i=null;if(n!==null){let s=n.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=n[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var gs=new G,Ld=new G,Yl=new G,jl=new G,Ac=class{constructor(e=new G,n=new G(0,0,-1)){this.origin=e,this.direction=n}set(e,n){return this.origin.copy(e),this.direction.copy(n),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,n){return n.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,gs)),this}closestPointToPoint(e,n){n.subVectors(e,this.origin);let i=n.dot(this.direction);return i<0?n.copy(this.origin):n.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let n=gs.subVectors(e,this.origin).dot(this.direction);return n<0?this.origin.distanceToSquared(e):(gs.copy(this.origin).addScaledVector(this.direction,n),gs.distanceToSquared(e))}distanceSqToSegment(e,n,i,s){Ld.copy(e).add(n).multiplyScalar(.5),Yl.copy(n).sub(e).normalize(),jl.copy(this.origin).sub(Ld);let r=e.distanceTo(n)*.5,a=-this.direction.dot(Yl),o=jl.dot(this.direction),l=-jl.dot(Yl),c=jl.lengthSq(),h=Math.abs(1-a*a),u,d,p,_;if(h>0)if(u=a*l-o,d=a*o-l,_=r*h,u>=0)if(d>=-_)if(d<=_){let v=1/h;u*=v,d*=v,p=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;else d<=-_?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c):d<=_?(u=0,d=Math.min(Math.max(-r,-l),r),p=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Ld).addScaledVector(Yl,d),p}intersectSphere(e,n){if(e.radius<0)return null;gs.subVectors(e.center,this.origin);let i=gs.dot(this.direction),s=gs.dot(gs)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,n):this.at(o,n)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let n=e.normal.dot(this.direction);if(n===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/n;return i>=0?i:null}intersectPlane(e,n){let i=this.distanceToPlane(e);return i===null?null:this.at(i,n)}intersectsPlane(e){let n=e.distanceToPoint(this.origin);return n===0||e.normal.dot(this.direction)*n<0}intersectBox(e,n){let i,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(i=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,n)}intersectsBox(e){return this.intersectBox(e,gs)!==null}intersectTriangle(e,n,i,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=e.x-a.x,d=e.y-a.y,p=e.z-a.z,_=n.x-a.x,v=n.y-a.y,f=n.z-a.z,m=i.x-a.x,M=i.y-a.y,E=i.z-a.z,w=Math.abs(l),A=Math.abs(c),b=Math.abs(h),g,S,L,T,C,N,P,U,z,$,H,K;if(w>=A&&w>=b?(L=l,N=u,z=_,K=m,l>=0?(g=c,S=h,T=d,C=p,P=v,U=f,$=M,H=E):(g=h,S=c,T=p,C=d,P=f,U=v,$=E,H=M)):A>=b?(L=c,N=d,z=v,K=M,c>=0?(g=h,S=l,T=p,C=u,P=f,U=_,$=E,H=m):(g=l,S=h,T=u,C=p,P=_,U=f,$=m,H=E)):(L=h,N=p,z=f,K=E,h>=0?(g=l,S=c,T=u,C=d,P=_,U=v,$=m,H=M):(g=c,S=l,T=d,C=u,P=v,U=_,$=M,H=m)),L===0)return null;let W=g/L,Q=S/L,xe=1/L,Me=T-W*N,nt=C-Q*N,j=P-W*z,me=U-Q*z,we=$-W*K,Fe=H-Q*K,ge=we*me-Fe*j,Ye=Me*Fe-nt*we,Ht=j*nt-me*Me;if(s){if(ge<0||Ye<0||Ht<0)return null}else if((ge<0||Ye<0||Ht<0)&&(ge>0||Ye>0||Ht>0))return null;let Oe=ge+Ye+Ht;if(Oe===0)return null;let _t=xe*(ge*N+Ye*z+Ht*K);return(Oe>0?_t<0:_t>0)?null:this.at(_t/Oe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},cn=class extends Xs{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vs,this.combine=Wc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},t0=new yt,Sr=new Ac,Jl=new Ws,n0=new G,Zl=new G,Kl=new G,Ql=new G,i0=new G,s0=new G,r0=new G,ec=new Je,tc=new Je,nc=new Je,Dd=new St,ic=new St,a0=new G,sc=new G,lt=class extends vn{constructor(e=new Dn,n=new cn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=n,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,n){return super.copy(e,n),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let n=this.geometry.morphAttributes,i=Object.keys(n);if(i.length>0){let s=n[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,n){return this.getVertexAttribute("position",e,n)}getVertexAttribute(e,n,i){let s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;i.fromBufferAttribute(r,n);let l=this.morphTargetInfluences;if(a&&l){ic.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(Dd.fromBufferAttribute(a[c],n),o?ic.addScaledVector(Dd,u):ic.addScaledVector(Dd.sub(i),u))}i.add(ic)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,n){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Jl.copy(i.boundingSphere),Jl.applyMatrix4(r),Sr.copy(e.ray).recast(e.near),!(Jl.containsPoint(Sr.origin)===!1&&(Sr.intersectSphere(Jl,n0)===null||Sr.origin.distanceToSquared(n0)>(e.far-e.near)**2))&&(t0.copy(r).invert(),Sr.copy(e.ray).applyMatrix4(t0),!(i.boundingBox!==null&&Sr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,n,Sr)))}_computeIntersections(e,n,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,v=d.length;_<v;_++){let f=d[_],m=a[f.materialIndex],M=Math.max(f.start,p.start),E=Math.min(o.count,Math.min(f.start+f.count,p.start+p.count));for(let w=M,A=E;w<A;w+=3){let b=o.getX(w),g=o.getX(w+1),S=o.getX(w+2);s=rc(this,m,e,i,c,h,u,b,g,S),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=f.materialIndex,n.push(s))}}else{let _=Math.max(0,p.start),v=Math.min(o.count,p.start+p.count);for(let f=_,m=v;f<m;f+=3){let M=o.getX(f),E=o.getX(f+1),w=o.getX(f+2);s=rc(this,a,e,i,c,h,u,M,E,w),s&&(s.faceIndex=Math.floor(f/3),n.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,v=d.length;_<v;_++){let f=d[_],m=a[f.materialIndex],M=Math.max(f.start,p.start),E=Math.min(l.count,Math.min(f.start+f.count,p.start+p.count));for(let w=M,A=E;w<A;w+=3){let b=w,g=w+1,S=w+2;s=rc(this,m,e,i,c,h,u,b,g,S),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=f.materialIndex,n.push(s))}}else{let _=Math.max(0,p.start),v=Math.min(l.count,p.start+p.count);for(let f=_,m=v;f<m;f+=3){let M=f,E=f+1,w=f+2;s=rc(this,a,e,i,c,h,u,M,E,w),s&&(s.faceIndex=Math.floor(f/3),n.push(s))}}}};function Ty(t,e,n,i,s,r,a,o){let l;if(e.side===An?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===Zs,o),l===null)return null;sc.copy(o),sc.applyMatrix4(t.matrixWorld);let c=n.ray.origin.distanceTo(sc);return c<n.near||c>n.far?null:{distance:c,point:sc.clone(),object:t}}function rc(t,e,n,i,s,r,a,o,l,c){t.getVertexAttribute("position",o,Zl),t.getVertexAttribute("position",l,Kl),t.getVertexAttribute("position",c,Ql);let h=Ty(t,e,n,i,Zl,Kl,Ql,a0);if(h){let u=new G;Ao.getBarycoord(a0,Zl,Kl,Ql,u),s&&(t.getVertexAttribute("uv",o,ec),t.getVertexAttribute("uv",l,tc),t.getVertexAttribute("uv",c,nc),h.uv=new Je().addScaledVector(ec,u.x).addScaledVector(tc,u.y).addScaledVector(nc,u.z)),r&&(t.getVertexAttribute("uv1",o,ec),t.getVertexAttribute("uv1",l,tc),t.getVertexAttribute("uv1",c,nc),h.uv1=new Je().addScaledVector(ec,u.x).addScaledVector(tc,u.y).addScaledVector(nc,u.z)),a&&(t.getVertexAttribute("normal",o,i0),t.getVertexAttribute("normal",l,s0),t.getVertexAttribute("normal",c,r0),h.normal=new G().addScaledVector(i0,u.x).addScaledVector(s0,u.y).addScaledVector(r0,u.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new G,materialIndex:0};Ao.getNormal(Zl,Kl,Ql,d.normal),h.face=d,h.barycoord=u}return h}var Io=class extends En{constructor(e=null,n=1,i=1,s,r,a,o,l,c=Dt,h=Dt,u,d){super(null,a,o,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:n,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Po=class extends wi{constructor(e,n,i,s=1){super(e,n,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},pa=new yt,o0=new yt,ac=[],l0=new Xi,Ey=new yt,_o=new lt,vo=new Ws,Lo=class extends lt{constructor(e,n,i){super(e,n),this.isInstancedMesh=!0,this.instanceMatrix=new Po(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Ey)}computeBoundingBox(){let e=this.geometry,n=this.count;this.boundingBox===null&&(this.boundingBox=new Xi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<n;i++)this.getMatrixAt(i,pa),l0.copy(e.boundingBox).applyMatrix4(pa),this.boundingBox.union(l0)}computeBoundingSphere(){let e=this.geometry,n=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ws),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<n;i++)this.getMatrixAt(i,pa),vo.copy(e.boundingSphere).applyMatrix4(pa),this.boundingSphere.union(vo)}copy(e,n){return super.copy(e,n),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,n){return this.instanceColor===null?n.setRGB(1,1,1):n.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,n){return n.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,n){let i=n.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,n){let i=this.matrixWorld,s=this.count;if(_o.geometry=this.geometry,_o.material=this.material,_o.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),vo.copy(this.boundingSphere),vo.applyMatrix4(i),e.ray.intersectsSphere(vo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,pa),o0.multiplyMatrices(i,pa),_o.matrixWorld=o0,_o.raycast(e,ac);for(let a=0,o=ac.length;a<o;a++){let l=ac[a];l.instanceId=r,l.object=this,n.push(l)}ac.length=0}}setColorAt(e,n){return this.instanceColor===null&&(this.instanceColor=new Po(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),n.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,n){return n.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,n){let i=n.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Io(new Float32Array(s*this.count),s,this.count,jc,Jn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},br=new Ws,Ay=new Je(.5,.5),oc=new G,$s=class{constructor(e=new bi,n=new bi,i=new bi,s=new bi,r=new bi,a=new bi){this.planes=[e,n,i,s,r,a]}set(e,n,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(n),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let n=this.planes;for(let i=0;i<6;i++)n[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,n=ai,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],p=r[7],_=r[8],v=r[9],f=r[10],m=r[11],M=r[12],E=r[13],w=r[14],A=r[15];if(s[0].setComponents(c-a,p-h,m-_,A-M).normalize(),s[1].setComponents(c+a,p+h,m+_,A+M).normalize(),s[2].setComponents(c+o,p+u,m+v,A+E).normalize(),s[3].setComponents(c-o,p-u,m-v,A-E).normalize(),i)s[4].setComponents(l,d,f,w).normalize(),s[5].setComponents(c-l,p-d,m-f,A-w).normalize();else if(s[4].setComponents(c-l,p-d,m-f,A-w).normalize(),n===ai)s[5].setComponents(c+l,p+d,m+f,A+w).normalize();else if(n===Ma)s[5].setComponents(l,d,f,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+n);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),br.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let n=e.geometry;n.boundingSphere===null&&n.computeBoundingSphere(),br.copy(n.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(br)}intersectsSprite(e){br.center.set(0,0,0);let n=Ay.distanceTo(e.center);return br.radius=.7071067811865476+n,br.applyMatrix4(e.matrixWorld),this.intersectsSphere(br)}intersectsSphere(e){let n=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(n[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let n=this.planes;for(let i=0;i<6;i++){let s=n[i];if(oc.x=s.normal.x>0?e.max.x:e.min.x,oc.y=s.normal.y>0?e.max.y:e.min.y,oc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(oc)<0)return!1}return!0}containsPoint(e){let n=this.planes;for(let i=0;i<6;i++)if(n[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},c0=new yt,Rc=class t{constructor(){this.coordinateSystem=ai,this._frustums=[],this._count=0}setFromArrayCamera(e){let n=e.cameras,i=this._frustums;for(let s=0;s<n.length;s++){let r=n[s];c0.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new $s),i[s].setFromProjectionMatrix(c0,r.coordinateSystem,r.reversedDepth)}return this._count=n.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsBox(e))return!0;return!1}containsPoint(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let n=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)n[s]===void 0&&(n[s]=new $s),n[s].copy(i[s]);return this._count=e._count,this}clone(){return new t().copy(this)}};var Do=class extends En{constructor(e=[],n=Ms,i,s,r,a,o,l,c,h){super(e,n,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},No=class extends En{constructor(e,n,i,s,r,a,o,l,c){super(e,n,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var xs=class extends En{constructor(e,n,i=Ti,s,r,a,o=Dt,l=Dt,c,h=Vi,u=1){if(h!==Vi&&h!==Ji)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:n,depth:u};super(d,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ba(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let n=super.toJSON(e);return n.compareFunction=this.compareFunction,n}},Fo=class extends xs{constructor(e,n=Ti,i=Ms,s,r,a=Dt,o=Dt,l,c=Vi){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,n,i,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Uo=class extends En{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Nn=class t extends Dn{constructor(e=1,n=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:n,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,p=0;_("z","y","x",-1,-1,i,n,e,a,r,0),_("z","y","x",1,-1,i,n,-e,a,r,1),_("x","z","y",1,1,e,i,n,s,a,2),_("x","z","y",1,-1,e,i,-n,s,a,3),_("x","y","z",1,-1,e,n,i,s,r,4),_("x","y","z",-1,-1,e,n,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new gt(c,3)),this.setAttribute("normal",new gt(h,3)),this.setAttribute("uv",new gt(u,2));function _(v,f,m,M,E,w,A,b,g,S,L){let T=w/g,C=A/S,N=w/2,P=A/2,U=b/2,z=g+1,$=S+1,H=0,K=0,W=new G;for(let Q=0;Q<$;Q++){let xe=Q*C-P;for(let Me=0;Me<z;Me++){let nt=Me*T-N;W[v]=nt*M,W[f]=xe*E,W[m]=U,c.push(W.x,W.y,W.z),W[v]=0,W[f]=0,W[m]=b>0?1:-1,h.push(W.x,W.y,W.z),u.push(Me/g),u.push(1-Q/S),H+=1}}for(let Q=0;Q<S;Q++)for(let xe=0;xe<g;xe++){let Me=d+xe+z*Q,nt=d+xe+z*(Q+1),j=d+(xe+1)+z*(Q+1),me=d+(xe+1)+z*Q;l.push(Me,nt,me),l.push(nt,j,me),K+=6}o.addGroup(p,K,L),p+=K,d+=H}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},qs=class t extends Dn{constructor(e=1,n=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:n,capSegments:i,radialSegments:s,heightSegments:r},n=Math.max(0,n),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=n/2,u=Math.PI/2*e,d=n,p=2*u+d,_=i*2+r,v=s+1,f=new G,m=new G;for(let M=0;M<=_;M++){let E=0,w=0,A=0,b=0;if(M<=i){let L=M/i,T=L*Math.PI/2;w=-h-e*Math.cos(T),A=e*Math.sin(T),b=-e*Math.cos(T),E=L*u}else if(M<=i+r){let L=(M-i)/r;w=-h+L*n,A=e,b=0,E=u+L*d}else{let L=(M-i-r)/i,T=L*Math.PI/2;w=h+e*Math.sin(T),A=e*Math.cos(T),b=e*Math.sin(T),E=u+d+L*u}let g=Math.max(0,Math.min(1,E/p)),S=0;M===0?S=-.5/s:M===_&&(S=.5/s);for(let L=0;L<=s;L++){let T=L/s,C=T*Math.PI*2,N=Math.sin(C),P=Math.cos(C);m.x=-A*P,m.y=w,m.z=A*N,o.push(m.x,m.y,m.z),f.set(-A*P,b,A*N),f.normalize(),l.push(f.x,f.y,f.z),c.push(T+S,g)}if(M>0){let L=(M-1)*v;for(let T=0;T<s;T++){let C=L+T,N=L+T+1,P=M*v+T,U=M*v+T+1;a.push(C,N,P),a.push(N,U,P)}}}this.setIndex(a),this.setAttribute("position",new gt(o,3)),this.setAttribute("normal",new gt(l,3)),this.setAttribute("uv",new gt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Ta=class t extends Dn{constructor(e=1,n=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:n,thetaStart:i,thetaLength:s},n=Math.max(3,n);let r=[],a=[],o=[],l=[],c=new G,h=new Je;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=n;u++,d+=3){let p=i+u/n*s;c.x=e*Math.cos(p),c.y=e*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/e+1)/2,h.y=(a[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=n;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new gt(a,3)),this.setAttribute("normal",new gt(o,3)),this.setAttribute("uv",new gt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.segments,e.thetaStart,e.thetaLength)}},ys=class t extends Dn{constructor(e=1,n=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:n,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],p=[],_=0,v=[],f=i/2,m=0;M(),a===!1&&(e>0&&E(!0),n>0&&E(!1)),this.setIndex(h),this.setAttribute("position",new gt(u,3)),this.setAttribute("normal",new gt(d,3)),this.setAttribute("uv",new gt(p,2));function M(){let w=new G,A=new G,b=0,g=(n-e)/i;for(let S=0;S<=r;S++){let L=[],T=S/r,C=T*(n-e)+e;for(let N=0;N<=s;N++){let P=N/s,U=P*l+o,z=Math.sin(U),$=Math.cos(U);A.x=C*z,A.y=-T*i+f,A.z=C*$,u.push(A.x,A.y,A.z),w.set(z,g,$).normalize(),d.push(w.x,w.y,w.z),p.push(P,1-T),L.push(_++)}v.push(L)}for(let S=0;S<s;S++)for(let L=0;L<r;L++){let T=v[L][S],C=v[L+1][S],N=v[L+1][S+1],P=v[L][S+1];(e>0||L!==0)&&(h.push(T,C,P),b+=3),(n>0||L!==r-1)&&(h.push(C,N,P),b+=3)}c.addGroup(m,b,0),m+=b}function E(w){let A=_,b=new Je,g=new G,S=0,L=w===!0?e:n,T=w===!0?1:-1;for(let N=1;N<=s;N++)u.push(0,f*T,0),d.push(0,T,0),p.push(.5,.5),_++;let C=_;for(let N=0;N<=s;N++){let U=N/s*l+o,z=Math.cos(U),$=Math.sin(U);g.x=L*$,g.y=f*T,g.z=L*z,u.push(g.x,g.y,g.z),d.push(0,T,0),b.x=z*.5+.5,b.y=$*.5*T+.5,p.push(b.x,b.y),_++}for(let N=0;N<s;N++){let P=A+N,U=C+N;w===!0?h.push(U,U+1,P):h.push(U+1,U,P),S+=3}c.addGroup(m,S,w===!0?1:2),m+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var $i=class t extends Dn{constructor(e=1,n=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:n,widthSegments:i,heightSegments:s};let r=e/2,a=n/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,u=e/o,d=n/l,p=[],_=[],v=[],f=[];for(let m=0;m<h;m++){let M=m*d-a;for(let E=0;E<c;E++){let w=E*u-r;_.push(w,-M,0),v.push(0,0,1),f.push(E/o),f.push(1-m/l)}}for(let m=0;m<l;m++)for(let M=0;M<o;M++){let E=M+c*m,w=M+c*(m+1),A=M+1+c*(m+1),b=M+1+c*m;p.push(E,w,b),p.push(w,A,b)}this.setIndex(p),this.setAttribute("position",new gt(_,3)),this.setAttribute("normal",new gt(v,3)),this.setAttribute("uv",new gt(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.width,e.height,e.widthSegments,e.heightSegments)}},wr=class t extends Dn{constructor(e=.5,n=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:n,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],h=[],u=e,d=(n-e)/s,p=new G,_=new Je;for(let v=0;v<=s;v++){for(let f=0;f<=i;f++){let m=r+f/i*a;p.x=u*Math.cos(m),p.y=u*Math.sin(m),l.push(p.x,p.y,p.z),c.push(0,0,1),_.x=(p.x/n+1)/2,_.y=(p.y/n+1)/2,h.push(_.x,_.y)}u+=d}for(let v=0;v<s;v++){let f=v*(i+1);for(let m=0;m<i;m++){let M=m+f,E=M,w=M+i+1,A=M+i+2,b=M+1;o.push(E,w,b),o.push(w,A,b)}}this.setIndex(o),this.setAttribute("position",new gt(l,3)),this.setAttribute("normal",new gt(c,3)),this.setAttribute("uv",new gt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var qi=class t extends Dn{constructor(e=1,n=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:n,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},n=Math.max(3,Math.floor(n)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new G,d=new G,p=[],_=[],v=[],f=[];for(let m=0;m<=i;m++){let M=[],E=m/i,w=a+E*o,A=e*Math.cos(w),b=Math.sqrt(e*e-A*A),g=0;m===0&&a===0?g=.5/n:m===i&&l===Math.PI&&(g=-.5/n);for(let S=0;S<=n;S++){let L=S/n,T=s+L*r;u.x=-b*Math.cos(T),u.y=A,u.z=b*Math.sin(T),_.push(u.x,u.y,u.z),d.copy(u).normalize(),v.push(d.x,d.y,d.z),f.push(L+g,1-E),M.push(c++)}h.push(M)}for(let m=0;m<i;m++)for(let M=0;M<n;M++){let E=h[m][M+1],w=h[m][M],A=h[m+1][M],b=h[m+1][M+1];(m!==0||a>0)&&p.push(E,w,b),(m!==i-1||l<Math.PI)&&p.push(w,A,b)}this.setIndex(p),this.setAttribute("position",new gt(_,3)),this.setAttribute("normal",new gt(v,3)),this.setAttribute("uv",new gt(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Oo=class t extends Dn{constructor(e=1,n=.4,i=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:n,radialSegments:i,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),s=Math.floor(s);let l=[],c=[],h=[],u=[],d=new G,p=new G,_=new G;for(let v=0;v<=i;v++){let f=a+v/i*o;for(let m=0;m<=s;m++){let M=m/s*r;p.x=(e+n*Math.cos(f))*Math.cos(M),p.y=(e+n*Math.cos(f))*Math.sin(M),p.z=n*Math.sin(f),c.push(p.x,p.y,p.z),d.x=e*Math.cos(M),d.y=e*Math.sin(M),_.subVectors(p,d).normalize(),h.push(_.x,_.y,_.z),u.push(m/s),u.push(v/i)}}for(let v=1;v<=i;v++)for(let f=1;f<=s;f++){let m=(s+1)*v+f-1,M=(s+1)*(v-1)+f-1,E=(s+1)*(v-1)+f,w=(s+1)*v+f;l.push(m,M,w),l.push(M,E,w)}this.setIndex(l),this.setAttribute("position",new gt(c,3)),this.setAttribute("normal",new gt(h,3)),this.setAttribute("uv",new gt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function Cr(t){let e={};for(let n in t){e[n]={};for(let i in t[n]){let s=t[n][i];if(h0(s))s.isRenderTargetTexture?(Ve("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[n][i]=null):e[n][i]=s.clone();else if(Array.isArray(s))if(h0(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[n][i]=r}else e[n][i]=s.slice();else e[n][i]=s}}return e}function xn(t){let e={};for(let n=0;n<t.length;n++){let i=Cr(t[n]);for(let s in i)e[s]=i[s]}return e}function h0(t){return t&&(t.isColor||t.isMatrix3||t.isMatrix4||t.isVector2||t.isVector3||t.isVector4||t.isTexture||t.isQuaternion)}function Ry(t){let e=[];for(let n=0;n<t.length;n++)e.push(t[n].clone());return e}function gf(t){let e=t.getRenderTarget();return e===null?t.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:rt.workingColorSpace}var tg={clone:Cr,merge:xn},Cy=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Iy=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Yi=class extends Xs{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Cy,this.fragmentShader=Iy,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Cr(e.uniforms),this.uniformsGroups=Ry(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let n=super.toJSON(e);n.glslVersion=this.glslVersion,n.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?n.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?n.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?n.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?n.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?n.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?n.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?n.uniforms[s]={type:"m4",value:a.toArray()}:n.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(n.defines=this.defines),n.vertexShader=this.vertexShader,n.fragmentShader=this.fragmentShader,n.lights=this.lights,n.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(n.extensions=i),n}fromJSON(e,n){if(super.fromJSON(e,n),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=n[s.value]||null;break;case"c":this.uniforms[i].value=new Ze().setHex(s.value);break;case"v2":this.uniforms[i].value=new Je().fromArray(s.value);break;case"v3":this.uniforms[i].value=new G().fromArray(s.value);break;case"v4":this.uniforms[i].value=new St().fromArray(s.value);break;case"m3":this.uniforms[i].value=new We().fromArray(s.value);break;case"m4":this.uniforms[i].value=new yt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Cc=class extends Yi{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Ea=class extends Xs{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ch,this.normalScale=new Je(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vs,this.combine=Wc,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Ic=class extends Xs{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=G0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Pc=class extends Xs{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ma(t,e){return!t||t.constructor===e?t:typeof e.BYTES_PER_ELEMENT=="number"?new e(t):Array.prototype.slice.call(t)}function lc(t){return t!==void 0&&t.inTangents!==void 0&&t.outTangents!==void 0}var Ys=class{constructor(e,n,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new n.constructor(i),this.sampleValues=n,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let n=this.parameterPositions,i=this._cachedIndex,s=n[i],r=n[i-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=n.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=n[++i],e<s)break t}a=n.length;break n}if(!(e>=r)){let o=n[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=n[--i-1],e>=r)break t}a=i,i=0;break n}break e}for(;i<a;){let o=i+a>>>1;e<n[o]?a=o:i=o+1}if(s=n[i],r=n[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=n.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let n=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)n[a]=i[r+a];return n}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Lc=class extends Ys{constructor(e,n,i,s){super(e,n,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ud,endingEnd:Ud}}intervalChanged_(e,n,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Od:r=e,o=2*n-i;break;case Bd:r=s.length-2,o=n+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Od:a=e,l=2*i-n;break;case Bd:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=n}let c=(i-n)*.5,h=this.valueSize;this._weightPrev=c/(n-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,p=this._weightNext,_=(i-n)/(s-n),v=_*_,f=v*_,m=-d*f+2*d*v-d*_,M=(1+d)*f+(-1.5-2*d)*v+(-.5+d)*_+1,E=(-1-p)*f+(1.5+p)*v+.5*_,w=p*f-p*v;for(let A=0;A!==o;++A)r[A]=m*a[h+A]+M*a[c+A]+E*a[l+A]+w*a[u+A];return r}},Dc=class extends Ys{constructor(e,n,i,s){super(e,n,i,s)}interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-n)/(s-n),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},Nc=class extends Ys{constructor(e,n,i,s){super(e,n,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Fc=class extends Ys{interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let _=(i-n)/(s-n),v=1-_;for(let f=0;f!==o;++f)r[f]=a[c+f]*v+a[l+f]*_;return r}let d=o*2,p=e-1;for(let _=0;_!==o;++_){let v=a[c+_],f=a[l+_],m=p*d+_*2,M=u[m],E=u[m+1],w=e*d+_*2,A=h[w],b=h[w+1],g=Ly(i,n,M,A,s);r[_]=ng(g,v,E,b,f)}return r}};function ng(t,e,n,i,s){let r=1-t;return r*r*r*e+3*r*r*t*n+3*r*t*t*i+t*t*t*s}function Py(t,e,n,i,s){let r=1-t;return 3*r*r*(n-e)+6*r*t*(i-n)+3*t*t*(s-i)}function Ly(t,e,n,i,s){let r=(t-e)/(s-e);for(let a=0;a<8;a++){let o=ng(r,e,n,i,s)-t;if(Math.abs(o)<1e-10)break;let l=Py(r,e,n,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var jn=class{constructor(e,n,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(n===void 0||n.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ma(n,this.TimeBufferType),this.values=ma(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let n=e.constructor,i;if(n.toJSON!==this.toJSON)i=n.toJSON(e);else{i={name:e.name,times:ma(e.times,Array),values:ma(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),lc(e.settings)&&(i.settings={inTangents:ma(e.settings.inTangents,Array),outTangents:ma(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Nc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Dc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Lc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let n=new Fc(this.times,this.values,this.getValueSize(),e);return this.settings&&(n.inTangents=this.settings.inTangents,n.outTangents=this.settings.outTangents),n}setInterpolation(e){let n;switch(e){case xo:n=this.InterpolantFactoryMethodDiscrete;break;case Sc:n=this.InterpolantFactoryMethodLinear;break;case dc:n=this.InterpolantFactoryMethodSmooth;break;case Fd:n=this.InterpolantFactoryMethodBezier;break}if(n===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Ve("KeyframeTrack:",i),this}return this.createInterpolant=n,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return xo;case this.InterpolantFactoryMethodLinear:return Sc;case this.InterpolantFactoryMethodSmooth:return dc;case this.InterpolantFactoryMethodBezier:return Fd}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let n=this.times;for(let i=0,s=n.length;i!==s;++i)n[i]+=e;lc(this.settings)&&(u0(this.settings.inTangents,e),u0(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let n=this.times;for(let i=0,s=n.length;i!==s;++i)n[i]*=e;lc(this.settings)&&(d0(this.settings.inTangents,e),d0(this.settings.outTangents,e))}return this}trim(e,n){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>n;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,n=this.getValueSize();n-Math.floor(n)!==0&&(ze("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(ze("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){ze("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){ze("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&sy(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){ze("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),n=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===dc,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let u=o*i,d=u-i,p=u+i;for(let _=0;_!==i;++_){let v=n[u+_];if(v!==n[d+_]||v!==n[p+_]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*i,d=a*i;for(let p=0;p!==i;++p)n[d+p]=n[u+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)n[l+c]=n[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=n.slice(0,a*i)):(this.times=e,this.values=n),this}clone(){let e=this.times.slice(),n=this.values.slice(),i=this.constructor,s=new i(this.name,e,n);return s.createInterpolant=this.createInterpolant,lc(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function u0(t,e){for(let n=0,i=t.length;n!==i;n+=2)t[n]+=e}function d0(t,e){for(let n=0,i=t.length;n!==i;n+=2)t[n]*=e}jn.prototype.ValueTypeName="";jn.prototype.TimeBufferType=Float32Array;jn.prototype.ValueBufferType=Float32Array;jn.prototype.DefaultInterpolation=Sc;var js=class extends jn{constructor(e,n,i){super(e,n,i)}};js.prototype.ValueTypeName="bool";js.prototype.ValueBufferType=Array;js.prototype.DefaultInterpolation=xo;js.prototype.InterpolantFactoryMethodLinear=void 0;js.prototype.InterpolantFactoryMethodSmooth=void 0;var Uc=class extends jn{constructor(e,n,i,s){super(e,n,i,s)}};Uc.prototype.ValueTypeName="color";var Oc=class extends jn{constructor(e,n,i,s){super(e,n,i,s)}};Oc.prototype.ValueTypeName="number";var Bc=class extends Ys{constructor(e,n,i,s){super(e,n,i,s)}interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-n)/(s-n),c=e*o;for(let h=c+o;c!==h;c+=4)Wi.slerpFlat(r,0,a,c-o,a,c,l);return r}},Bo=class extends jn{constructor(e,n,i,s){super(e,n,i,s)}InterpolantFactoryMethodLinear(e){return new Bc(this.times,this.values,this.getValueSize(),e)}};Bo.prototype.ValueTypeName="quaternion";Bo.prototype.InterpolantFactoryMethodSmooth=void 0;var Js=class extends jn{constructor(e,n,i){super(e,n,i)}};Js.prototype.ValueTypeName="string";Js.prototype.ValueBufferType=Array;Js.prototype.DefaultInterpolation=xo;Js.prototype.InterpolantFactoryMethodLinear=void 0;Js.prototype.InterpolantFactoryMethodSmooth=void 0;var kc=class extends jn{constructor(e,n,i,s){super(e,n,i,s)}};kc.prototype.ValueTypeName="vector";var zc=class{constructor(e,n,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=n,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let p=c[u],_=c[u+1];if(p.global&&(p.lastIndex=0),p.test(h))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},ig=new zc,Gc=class{constructor(e){this.manager=e!==void 0?e:ig,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,n){let i=this;return new Promise(function(s,r){i.load(e,s,n,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Gc.DEFAULT_MATERIAL_NAME="__DEFAULT";var ko=class extends vn{static registerNode(e){this.prototype._lightNode=e}constructor(e,n=1){super(),this.isLight=!0,this.type="Light",this.color=new Ze(e),this.intensity=n}copy(e,n){return super.copy(e,n),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let n=super.toJSON(e);return n.object.color=this.color.getHex(),n.object.intensity=this.intensity,n}},zo=class extends ko{constructor(e,n,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(vn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ze(n)}copy(e,n){return super.copy(e,n),this.groundColor.copy(e.groundColor),this}toJSON(e){let n=super.toJSON(e);return n.object.groundColor=this.groundColor.getHex(),n}},Nd=new yt,f0=new G,p0=new G,Vc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Je(512,512),this.mapType=Un,this.map=null,this.mapPass=null,this.matrix=new yt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new $s,this._frameExtents=new Je(1,1),this._viewportCount=1,this._viewports=[new St(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let n=this.camera;f0.setFromMatrixPosition(e.matrixWorld),n.position.copy(f0),p0.setFromMatrixPosition(e.target.matrixWorld),n.lookAt(p0),n.updateMatrixWorld(),this._updateMatrix(n,this.matrix,this._frustum)}_updateMatrix(e,n,i,s){Nd.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Nd,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Ma||e.reversedDepth?n.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):n.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),n.multiply(Nd)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},cc=new G,hc=new Wi,ki=new G,Go=class extends vn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new yt,this.projectionMatrix=new yt,this.projectionMatrixInverse=new yt,this.coordinateSystem=ai,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,n){return super.copy(e,n),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(cc,hc,ki),ki.x===1&&ki.y===1&&ki.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(cc,hc,ki.set(1,1,1)).invert()}updateWorldMatrix(e,n,i=!1){let s=super.updateWorldMatrix(e,n,i);return this.matrixWorld.decompose(cc,hc,ki),ki.x===1&&ki.y===1&&ki.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(cc,hc,ki.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Hs=new G,m0=new Je,g0=new Je,wn=class extends Go{constructor(e=50,n=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=n,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,n){return super.copy(e,n),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let n=.5*this.getFilmHeight()/e;this.fov=bc*2*Math.atan(n),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ud*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return bc*2*Math.atan(Math.tan(ud*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,n,i){Hs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Hs.x,Hs.y).multiplyScalar(-e/Hs.z),Hs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Hs.x,Hs.y).multiplyScalar(-e/Hs.z)}getViewSize(e,n){return this.getViewBounds(e,m0,g0),n.subVectors(g0,m0)}setViewOffset(e,n,i,s,r,a){this.aspect=e/n,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=n,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,n=e*Math.tan(ud*.5*this.fov)/this.zoom,i=2*n,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,n-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,n,n-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let n=super.toJSON(e);return n.object.fov=this.fov,n.object.zoom=this.zoom,n.object.near=this.near,n.object.far=this.far,n.object.focus=this.focus,n.object.aspect=this.aspect,this.view!==null&&(n.object.view=Object.assign({},this.view)),n.object.filmGauge=this.filmGauge,n.object.filmOffset=this.filmOffset,n}};var Vo=class extends Go{constructor(e=-1,n=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=n,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,n){return super.copy(e,n),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,n,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=n,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),n=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+n,l=s-n;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let n=super.toJSON(e);return n.object.zoom=this.zoom,n.object.left=this.left,n.object.right=this.right,n.object.top=this.top,n.object.bottom=this.bottom,n.object.near=this.near,n.object.far=this.far,this.view!==null&&(n.object.view=Object.assign({},this.view)),n}},kd=class extends Vc{constructor(){super(new Vo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ho=class extends ko{constructor(e,n){super(e,n),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(vn.DEFAULT_UP),this.updateMatrix(),this.target=new vn,this.shadow=new kd}dispose(){super.dispose(),this.shadow.dispose()}copy(e,n){return super.copy(e,n),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let n=super.toJSON(e);return n.object.shadow=this.shadow.toJSON(),n.object.target=this.target.uuid,n}};var ga=-90,_a=1,Aa=class extends vn{constructor(e,n,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new wn(ga,_a,e,n);s.layers=this.layers,this.add(s);let r=new wn(ga,_a,e,n);r.layers=this.layers,this.add(r);let a=new wn(ga,_a,e,n);a.layers=this.layers,this.add(a);let o=new wn(ga,_a,e,n);o.layers=this.layers,this.add(o);let l=new wn(ga,_a,e,n);l.layers=this.layers,this.add(l);let c=new wn(ga,_a,e,n);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,n=this.children.concat(),[i,s,r,a,o,l]=n;for(let c of n)this.remove(c);if(e===ai)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Ma)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of n)this.add(c),c.updateMatrixWorld()}update(e,n){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;let v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let f=!1;e.isWebGLRenderer===!0?f=e.state.buffers.depth.getReversed():f=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,r),e.setRenderTarget(i,1,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,a),e.setRenderTarget(i,2,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,o),e.setRenderTarget(i,3,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,l),e.setRenderTarget(i,4,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,c),i.texture.mipmapsAutoUpdate=v,e.setRenderTarget(i,5,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,h),e.setRenderTarget(u,d,p),e.xr.enabled=_,i.texture.needsPMREMUpdate=!0}},Hc=class extends wn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var _f="\\[\\]\\.:\\/",Dy=new RegExp("["+_f+"]","g"),vf="[^"+_f+"]",Ny="[^"+_f.replace("\\.","")+"]",Fy=/((?:WC+[\/:])*)/.source.replace("WC",vf),Uy=/(WCOD+)?/.source.replace("WCOD",Ny),Oy=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",vf),By=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",vf),ky=new RegExp("^"+Fy+Uy+Oy+By+"$"),zy=["material","materials","bones","map"],uc=["__proto__","constructor","prototype"],zd=class{constructor(e,n,i){let s=i||wt.parseTrackName(n);this._targetGroup=e,this._bindings=e.subscribe_(n,s)}getValue(e,n){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,n)}setValue(e,n){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,n)}bind(){let e=this._bindings;for(let n=this._targetGroup.nCachedObjects_,i=e.length;n!==i;++n)e[n].bind()}unbind(){let e=this._bindings;for(let n=this._targetGroup.nCachedObjects_,i=e.length;n!==i;++n)e[n].unbind()}},wt=class t{constructor(e,n,i){this.path=n,this.parsedPath=i||t.parseTrackName(n),this.node=t.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,n,i){return e&&e.isAnimationObjectGroup?new t.Composite(e,n,i):new t(e,n,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Dy,"")}static parseTrackName(e){let n=ky.exec(e);if(n===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:n[2],objectName:n[3],objectIndex:n[4],propertyName:n[5],propertyIndex:n[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);zy.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,n){if(n===void 0||n===""||n==="."||n===-1||n===e.name||n===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(n);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===n||o.uuid===n)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,n){e[n]=this.targetObject[this.propertyName]}_getValue_array(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[n++]=i[s]}_getValue_arrayElement(e,n){e[n]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,n){this.resolvedProperty.toArray(e,n)}_setValue_direct(e,n){this.targetObject[this.propertyName]=e[n]}_setValue_direct_setNeedsUpdate(e,n){this.targetObject[this.propertyName]=e[n],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,n){this.targetObject[this.propertyName]=e[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[n++]}_setValue_array_setNeedsUpdate(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[n++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[n++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,n){this.resolvedProperty[this.propertyIndex]=e[n]}_setValue_arrayElement_setNeedsUpdate(e,n){this.resolvedProperty[this.propertyIndex]=e[n],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,n){this.resolvedProperty[this.propertyIndex]=e[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,n){this.resolvedProperty.fromArray(e,n)}_setValue_fromArray_setNeedsUpdate(e,n){this.resolvedProperty.fromArray(e,n),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,n){this.resolvedProperty.fromArray(e,n),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,n){this.bind(),this.getValue(e,n)}_setValue_unbound(e,n){this.bind(),this.setValue(e,n)}bind(){let e=this.node,n=this.parsedPath,i=n.objectName,s=n.propertyName,r=n.propertyIndex;if(e||(e=t.findNode(this.rootNode,n.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ve("PropertyBinding: No target node found for track: "+this.path+".");return}if(uc.includes(i)||uc.includes(n.objectIndex)||uc.includes(s)||uc.includes(r)){ze("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let c=n.objectIndex;switch(i){case"materials":if(!e.material){ze("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ze("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ze("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ze("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ze("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){ze("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){ze("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=n.nodeName;ze("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){ze("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ze("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(a[r]===void 0){ze("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};wt.Composite=zd;wt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};wt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};wt.prototype.GetterByBindingType=[wt.prototype._getValue_direct,wt.prototype._getValue_array,wt.prototype._getValue_arrayElement,wt.prototype._getValue_toArray];wt.prototype.SetterByBindingTypeAndVersioning=[[wt.prototype._setValue_direct,wt.prototype._setValue_direct_setNeedsUpdate,wt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[wt.prototype._setValue_array,wt.prototype._setValue_array_setNeedsUpdate,wt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[wt.prototype._setValue_arrayElement,wt.prototype._setValue_arrayElement_setNeedsUpdate,wt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[wt.prototype._setValue_fromArray,wt.prototype._setValue_fromArray_setNeedsUpdate,wt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var LE=new Float32Array(1);var Gd=class{static{this.prototype.isMatrix2=!0}constructor(e,n,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,n,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,n=0){for(let i=0;i<4;i++)this.elements[i]=e[i+n];return this}set(e,n,i,s){let r=this.elements;return r[0]=e,r[2]=n,r[1]=i,r[3]=s,this}};function xf(t,e,n,i){let s=Gy(i);switch(n){case lf:return t*e;case jc:return t*e/s.components*s.byteLength;case Jc:return t*e/s.components*s.byteLength;case Qs:return t*e*2/s.components*s.byteLength;case Zc:return t*e*2/s.components*s.byteLength;case cf:return t*e*3/s.components*s.byteLength;case Ai:return t*e*4/s.components*s.byteLength;case Kc:return t*e*4/s.components*s.byteLength;case qo:case Yo:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*8;case jo:case Jo:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case eh:case nh:return Math.max(t,16)*Math.max(e,8)/4;case Qc:case th:return Math.max(t,8)*Math.max(e,8)/2;case ih:case sh:case ah:case oh:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*8;case rh:case Zo:case lh:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case ch:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case hh:return Math.floor((t+4)/5)*Math.floor((e+3)/4)*16;case uh:return Math.floor((t+4)/5)*Math.floor((e+4)/5)*16;case dh:return Math.floor((t+5)/6)*Math.floor((e+4)/5)*16;case fh:return Math.floor((t+5)/6)*Math.floor((e+5)/6)*16;case ph:return Math.floor((t+7)/8)*Math.floor((e+4)/5)*16;case mh:return Math.floor((t+7)/8)*Math.floor((e+5)/6)*16;case gh:return Math.floor((t+7)/8)*Math.floor((e+7)/8)*16;case _h:return Math.floor((t+9)/10)*Math.floor((e+4)/5)*16;case vh:return Math.floor((t+9)/10)*Math.floor((e+5)/6)*16;case xh:return Math.floor((t+9)/10)*Math.floor((e+7)/8)*16;case yh:return Math.floor((t+9)/10)*Math.floor((e+9)/10)*16;case Mh:return Math.floor((t+11)/12)*Math.floor((e+9)/10)*16;case Sh:return Math.floor((t+11)/12)*Math.floor((e+11)/12)*16;case bh:case wh:case Th:return Math.ceil(t/4)*Math.ceil(e/4)*16;case Eh:case Ah:return Math.ceil(t/4)*Math.ceil(e/4)*8;case Ko:case Rh:return Math.ceil(t/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${n} format.`)}function Gy(t){switch(t){case Un:case sf:return{byteLength:1,components:1};case Ia:case rf:case Ei:return{byteLength:2,components:1};case qc:case Yc:return{byteLength:2,components:4};case Ti:case $c:case Jn:return{byteLength:4,components:1};case af:case of:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${t}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ve("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Tg(){let t=null,e=!1,n=null,i=null;function s(r,a){i=t.requestAnimationFrame(s),n(r,a)}return{start:function(){e!==!0&&n!==null&&t!==null&&(i=t.requestAnimationFrame(s),e=!0)},stop:function(){t!==null&&t.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){n=r},setContext:function(r){t=r}}}function Hy(t){let e=new WeakMap;function n(l,c){let h=l.array,u=l.usage,d=h.byteLength,p=t.createBuffer();t.bindBuffer(c,p),t.bufferData(c,h,u),l.onUploadCallback();let _;if(h instanceof Float32Array)_=t.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)_=t.HALF_FLOAT;else if(h instanceof Uint16Array)_=t.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=t.SHORT;else if(h instanceof Uint32Array)_=t.UNSIGNED_INT;else if(h instanceof Int32Array)_=t.INT;else if(h instanceof Int8Array)_=t.BYTE;else if(h instanceof Uint8Array)_=t.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=t.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:p,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function i(l,c,h){let u=c.array,d=c.updateRanges;if(t.bindBuffer(h,l),d.length===0)t.bufferSubData(h,0,u);else{d.sort(s);let p=0;for(let _=1;_<d.length;_++){let v=d[p],f=d[_];f.start<=v.start+v.count+1?v.count=Math.max(v.count,f.start+f.count-v.start):(++p,d[p]=f)}d.length=p+1;for(let _=0,v=d.length;_<v;_++){let f=d[_];t.bufferSubData(h,f.start*u.BYTES_PER_ELEMENT,u,f.start,f.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=e.get(l);c&&(t.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=e.get(l);(!u||u.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=e.get(l);if(h===void 0)e.set(l,n(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var Wy=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Xy=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,$y=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,qy=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Yy=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,jy=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Jy=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Zy=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ky=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Qy=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,e2=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,t2=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,n2=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,i2=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,s2=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,r2=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,a2=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,o2=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,l2=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,c2=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,h2=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,u2=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,d2=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,f2=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,p2=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,m2=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,g2=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,_2=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,v2=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,x2="gl_FragColor = linearToOutputTexel( gl_FragColor );",y2=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,M2=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,S2=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,b2=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,w2=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,T2=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,E2=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,A2=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,R2=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,C2=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,I2=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,P2=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,L2=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,D2=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,N2=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,F2=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,U2=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,O2=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,B2=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,k2=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,z2=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,G2=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,V2=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,H2=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,W2=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,X2=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,$2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,q2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Y2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,j2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,J2=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Z2=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,K2=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Q2=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,eM=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,tM=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,nM=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,iM=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,sM=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,rM=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,aM=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,oM=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,lM=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,cM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,hM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,uM=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,dM=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,fM=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,pM=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,mM=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,gM=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,_M=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,vM=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,xM=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,yM=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,MM=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,SM=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,bM=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,wM=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,TM=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,EM=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,AM=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,RM=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,CM=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,IM=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,PM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,LM=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,DM=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,NM=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,FM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,UM=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,OM=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,BM=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,kM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,zM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,GM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,VM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,HM=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,WM=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,XM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$M=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,YM=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jM=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,JM=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,ZM=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,KM=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,QM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,eS=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tS=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,nS=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,iS=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,sS=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rS=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,aS=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,oS=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,lS=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cS=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,hS=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,uS=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,dS=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fS=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,pS=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,mS=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,gS=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_S=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,vS=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,xS=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,yS=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,MS=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,SS=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Qe={alphahash_fragment:Wy,alphahash_pars_fragment:Xy,alphamap_fragment:$y,alphamap_pars_fragment:qy,alphatest_fragment:Yy,alphatest_pars_fragment:jy,aomap_fragment:Jy,aomap_pars_fragment:Zy,batching_pars_vertex:Ky,batching_vertex:Qy,begin_vertex:e2,beginnormal_vertex:t2,bsdfs:n2,iridescence_fragment:i2,bumpmap_pars_fragment:s2,clipping_planes_fragment:r2,clipping_planes_pars_fragment:a2,clipping_planes_pars_vertex:o2,clipping_planes_vertex:l2,color_fragment:c2,color_pars_fragment:h2,color_pars_vertex:u2,color_vertex:d2,common:f2,defaultnormal_vertex:p2,displacementmap_pars_vertex:m2,displacementmap_vertex:g2,emissivemap_fragment:_2,emissivemap_pars_fragment:v2,colorspace_fragment:x2,colorspace_pars_fragment:y2,envmap_fragment:M2,envmap_common_pars_fragment:S2,envmap_pars_fragment:b2,envmap_pars_vertex:w2,envmap_physical_pars_fragment:F2,envmap_vertex:T2,fog_vertex:E2,fog_pars_vertex:A2,fog_fragment:R2,fog_pars_fragment:C2,gradientmap_pars_fragment:I2,lightmap_pars_fragment:P2,lights_lambert_fragment:L2,lights_lambert_pars_fragment:D2,lights_pars_begin:N2,lights_toon_fragment:U2,lights_toon_pars_fragment:O2,lights_phong_fragment:B2,lights_phong_pars_fragment:k2,lights_physical_fragment:z2,lights_physical_pars_fragment:G2,lights_fragment_begin:V2,lights_fragment_maps:H2,lights_fragment_end:W2,lightprobes_pars_fragment:X2,logdepthbuf_fragment:$2,logdepthbuf_pars_fragment:q2,logdepthbuf_pars_vertex:Y2,logdepthbuf_vertex:j2,map_fragment:J2,map_pars_fragment:Z2,map_particle_fragment:K2,map_particle_pars_fragment:Q2,metalnessmap_fragment:eM,metalnessmap_pars_fragment:tM,morphinstance_vertex:nM,morphcolor_vertex:iM,morphnormal_vertex:sM,morphtarget_pars_vertex:rM,morphtarget_vertex:aM,normal_fragment_begin:oM,normal_fragment_maps:lM,normal_pars_fragment:cM,normal_pars_vertex:hM,normal_vertex:uM,normalmap_pars_fragment:dM,clearcoat_normal_fragment_begin:fM,clearcoat_normal_fragment_maps:pM,clearcoat_pars_fragment:mM,iridescence_pars_fragment:gM,opaque_fragment:_M,packing:vM,premultiplied_alpha_fragment:xM,project_vertex:yM,dithering_fragment:MM,dithering_pars_fragment:SM,roughnessmap_fragment:bM,roughnessmap_pars_fragment:wM,shadowmap_pars_fragment:TM,shadowmap_pars_vertex:EM,shadowmap_vertex:AM,shadowmask_pars_fragment:RM,skinbase_vertex:CM,skinning_pars_vertex:IM,skinning_vertex:PM,skinnormal_vertex:LM,specularmap_fragment:DM,specularmap_pars_fragment:NM,tonemapping_fragment:FM,tonemapping_pars_fragment:UM,transmission_fragment:OM,transmission_pars_fragment:BM,uv_pars_fragment:kM,uv_pars_vertex:zM,uv_vertex:GM,worldpos_vertex:VM,background_vert:HM,background_frag:WM,backgroundCube_vert:XM,backgroundCube_frag:$M,cube_vert:qM,cube_frag:YM,depth_vert:jM,depth_frag:JM,distance_vert:ZM,distance_frag:KM,equirect_vert:QM,equirect_frag:eS,linedashed_vert:tS,linedashed_frag:nS,meshbasic_vert:iS,meshbasic_frag:sS,meshlambert_vert:rS,meshlambert_frag:aS,meshmatcap_vert:oS,meshmatcap_frag:lS,meshnormal_vert:cS,meshnormal_frag:hS,meshphong_vert:uS,meshphong_frag:dS,meshphysical_vert:fS,meshphysical_frag:pS,meshtoon_vert:mS,meshtoon_frag:gS,points_vert:_S,points_frag:vS,shadow_vert:xS,shadow_frag:yS,sprite_vert:MS,sprite_frag:SS},nl=class extends Yn{constructor(e=1,n={}){super(e,e,n),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Do(s),this._setTextureOptions(n),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,n){this.texture.type=n.type,this.texture.colorSpace=n.colorSpace,this.texture.generateMipmaps=n.generateMipmaps,this.texture.minFilter=n.minFilter,this.texture.magFilter=n.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Nn(5,5,5),r=new Yi({name:"CubemapFromEquirect",uniforms:Cr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:An,blending:Tr});r.uniforms.tEquirect.value=n;let a=new lt(s,r),o=n.minFilter;return n.minFilter===Ar&&(n.minFilter=Tn),new Aa(1,10,this).update(e,a),n.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,n=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(n,i,s);e.setRenderTarget(r)}},Dh=class{constructor(e,n){this._renderer=e,this._name=n,this._cubeCamera=new Aa(1,10,null),this._boxMesh=new lt(new Nn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,n){let i;return e.mapping===Ms||e.mapping===Ks?(this._cubemapMaterial===null&&(this._cubemapMaterial=rg(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=sg(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=e,this.render(n,0,i),n}render(e,n,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=n;let a=e.width>>n;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=rg(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=sg(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Nh(t,e,n){return new nl(t,{minFilter:Ar,generateMipmaps:e,type:Ei,colorSpace:yo,depthBuffer:n})}function La(t,e,n){return new Yi({name:t,uniforms:e,vertexShader:Qe.cube_vert,fragmentShader:n,side:An,blending:Tr,depthTest:!1,depthWrite:!1})}function sg(t){return La(t+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function rg(t){return La(t+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var bS=256,ag=256,wS=512,Sf=class{constructor(e){this._cubeMapGenerator=new Dh(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,n,i=null){let s=n*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Ih(6/r),16),bS),o=Math.min(2*a,ag),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=Nh(a,!1,!1),i.texture.minFilter=Tn);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=TS());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let n=e.image,s=e.mapping===Ms||e.mapping===Ks?n[0].width||n[0].image.width:n.width/8,r=Math.min(Math.max(Ih(s),ag),wS);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Nh(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function TS(){return La("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var pe={common:{diffuse:{value:new Ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new We}},envmap:{envMap:{value:null},envMapRotation:{value:new We},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new We}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new We}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new We},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new We},normalScale:{value:new Je(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new We},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new We}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new We}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new We}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ze(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0},uvTransform:{value:new We}},sprite:{diffuse:{value:new Ze(16777215)},opacity:{value:1},center:{value:new Je(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}}},Ki={basic:{uniforms:xn([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.fog]),vertexShader:Qe.meshbasic_vert,fragmentShader:Qe.meshbasic_frag},lambert:{uniforms:xn([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new Ze(0)},envMapIntensity:{value:1}}]),vertexShader:Qe.meshlambert_vert,fragmentShader:Qe.meshlambert_frag},phong:{uniforms:xn([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new Ze(0)},specular:{value:new Ze(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphong_vert,fragmentShader:Qe.meshphong_frag},standard:{uniforms:xn([pe.common,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.roughnessmap,pe.metalnessmap,pe.fog,pe.lights,{emissive:{value:new Ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag},toon:{uniforms:xn([pe.common,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.gradientmap,pe.fog,pe.lights,{emissive:{value:new Ze(0)}}]),vertexShader:Qe.meshtoon_vert,fragmentShader:Qe.meshtoon_frag},matcap:{uniforms:xn([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,{matcap:{value:null}}]),vertexShader:Qe.meshmatcap_vert,fragmentShader:Qe.meshmatcap_frag},points:{uniforms:xn([pe.points,pe.fog]),vertexShader:Qe.points_vert,fragmentShader:Qe.points_frag},dashed:{uniforms:xn([pe.common,pe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qe.linedashed_vert,fragmentShader:Qe.linedashed_frag},depth:{uniforms:xn([pe.common,pe.displacementmap]),vertexShader:Qe.depth_vert,fragmentShader:Qe.depth_frag},normal:{uniforms:xn([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,{opacity:{value:1}}]),vertexShader:Qe.meshnormal_vert,fragmentShader:Qe.meshnormal_frag},sprite:{uniforms:xn([pe.sprite,pe.fog]),vertexShader:Qe.sprite_vert,fragmentShader:Qe.sprite_frag},background:{uniforms:{uvTransform:{value:new We},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qe.background_vert,fragmentShader:Qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new We}},vertexShader:Qe.backgroundCube_vert,fragmentShader:Qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qe.cube_vert,fragmentShader:Qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qe.equirect_vert,fragmentShader:Qe.equirect_frag},distance:{uniforms:xn([pe.common,pe.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qe.distance_vert,fragmentShader:Qe.distance_frag},shadow:{uniforms:xn([pe.lights,pe.fog,{color:{value:new Ze(0)},opacity:{value:1}}]),vertexShader:Qe.shadow_vert,fragmentShader:Qe.shadow_frag}};Ki.physical={uniforms:xn([Ki.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new We},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new We},clearcoatNormalScale:{value:new Je(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new We},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new We},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new We},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new We},sheen:{value:0},sheenColor:{value:new Ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new We},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new We},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new We},transmissionSamplerSize:{value:new Je},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new We},attenuationDistance:{value:0},attenuationColor:{value:new Ze(0)},specularColor:{value:new Ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new We},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new We},anisotropyVector:{value:new Je},anisotropyMap:{value:null},anisotropyMapTransform:{value:new We}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag};var Ph={r:0,b:0,g:0},ES=new yt,Eg=new We;Eg.set(-1,0,0,0,1,0,0,0,1);function AS(t,e,n,i,s,r){let a=new Ze(0),o=s===!0?0:1,l,c,h=null,u=0,d=null,p=new WeakMap,_=null;function v(A){let b=A.isScene===!0?A.background:null;if(b&&b.isTexture){let g=b.mapping;(g===Ms||g===Ks||g===Xo||g===$o)&&A.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=f(A):b=e.get(b)}return b}function f(A){let b=A.background,g=p.get(A);g===void 0&&(g={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){g.texture.removeEventListener("dispose",g.onTextureDispose),g.texture=null,g.renderTarget.dispose(),g.renderTarget=null}},p.set(A,g));let S=A.backgroundBlurriness;if(g.texture!==b||g.version!==b.pmremVersion||g.blurriness!==S){let L=b.image;if(!(L&&(b.isCubeTexture===!0?L.length===6&&L.includes(void 0)===!1:L.height>0)))return null;_===null&&(_=new Sf(t)),g.renderTarget=_.fromTexture(b,S,g.renderTarget),g.texture!==b&&(g.texture!==null&&g.texture.removeEventListener("dispose",g.onTextureDispose),b.addEventListener("dispose",g.onTextureDispose),g.texture=b),g.version=b.pmremVersion,g.blurriness=S}return g.renderTarget.texture}function m(A){let b=!1,g=v(A);g===null?E(a,o):g&&g.isColor&&(E(g,1),b=!0);let S=t.xr.getEnvironmentBlendMode();S==="additive"?n.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(t.autoClear||b)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil))}function M(A,b){let g=v(b);g&&g.isCubeTexture?(c===void 0&&(c=new lt(new Nn(1,1,1),new Yi({name:"BackgroundCubeMaterial",uniforms:Cr(Ki.backgroundCube.uniforms),vertexShader:Ki.backgroundCube.vertexShader,fragmentShader:Ki.backgroundCube.fragmentShader,side:An,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(S,L,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=g,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(ES.makeRotationFromEuler(b.backgroundRotation)).transpose(),g.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Eg),c.material.toneMapped=rt.getTransfer(g.colorSpace)!==mt,(h!==g||u!==g.version||d!==t.toneMapping)&&(c.material.needsUpdate=!0,h=g,u=g.version,d=t.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null)):g&&g.isTexture&&(l===void 0&&(l=new lt(new $i(2,2),new Yi({name:"BackgroundMaterial",uniforms:Cr(Ki.background.uniforms),vertexShader:Ki.background.vertexShader,fragmentShader:Ki.background.fragmentShader,side:Zs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=g,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=rt.getTransfer(g.colorSpace)!==mt,g.matrixAutoUpdate===!0&&g.updateMatrix(),l.material.uniforms.uvTransform.value.copy(g.matrix),(h!==g||u!==g.version||d!==t.toneMapping)&&(l.material.needsUpdate=!0,h=g,u=g.version,d=t.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function E(A,b){A.getRGB(Ph,gf(t)),n.buffers.color.setClear(Ph.r,Ph.g,Ph.b,b,r)}function w(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),p=new WeakMap,_!==null&&(_.dispose(),_=null)}return{getClearColor:function(){return a},setClearColor:function(A,b=1){a.set(A),o=b,E(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(A){o=A,E(a,o)},render:m,addToRenderList:M,dispose:w}}function RS(t,e){let n=t.getParameter(t.MAX_VERTEX_ATTRIBS),i={},s=d(null),r=s,a=!1;function o(C,N,P,U,z){let $=!1,H=u(C,U,P,N);r!==H&&(r=H,c(r.object)),$=p(C,U,P,z),$&&_(C,U,P,z),z!==null&&e.update(z,t.ELEMENT_ARRAY_BUFFER),($||a)&&(a=!1,w(C,N,P,U),z!==null&&t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,e.get(z).buffer))}function l(){return t.createVertexArray()}function c(C){return t.bindVertexArray(C)}function h(C){return t.deleteVertexArray(C)}function u(C,N,P,U){let z=U.wireframe===!0,$=i[N.id];$===void 0&&($={},i[N.id]=$);let H=C.isInstancedMesh===!0?C.id:0,K=$[H];K===void 0&&(K={},$[H]=K);let W=K[P.id];W===void 0&&(W={},K[P.id]=W);let Q=W[z];return Q===void 0&&(Q=d(l()),W[z]=Q),Q}function d(C){let N=[],P=[],U=[];for(let z=0;z<n;z++)N[z]=0,P[z]=0,U[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:P,attributeDivisors:U,object:C,attributes:{},index:null}}function p(C,N,P,U){let z=r.attributes,$=N.attributes,H=0,K=P.getAttributes();for(let W in K)if(K[W].location>=0){let xe=z[W],Me=$[W];if(Me===void 0&&(W==="instanceMatrix"&&C.instanceMatrix&&(Me=C.instanceMatrix),W==="instanceColor"&&C.instanceColor&&(Me=C.instanceColor)),xe===void 0||xe.attribute!==Me||Me&&xe.data!==Me.data)return!0;H++}return r.attributesNum!==H||r.index!==U}function _(C,N,P,U){let z={},$=N.attributes,H=0,K=P.getAttributes();for(let W in K)if(K[W].location>=0){let xe=$[W];xe===void 0&&(W==="instanceMatrix"&&C.instanceMatrix&&(xe=C.instanceMatrix),W==="instanceColor"&&C.instanceColor&&(xe=C.instanceColor));let Me={};Me.attribute=xe,xe&&xe.data&&(Me.data=xe.data),z[W]=Me,H++}r.attributes=z,r.attributesNum=H,r.index=U}function v(){let C=r.newAttributes;for(let N=0,P=C.length;N<P;N++)C[N]=0}function f(C){m(C,0)}function m(C,N){let P=r.newAttributes,U=r.enabledAttributes,z=r.attributeDivisors;P[C]=1,U[C]===0&&(t.enableVertexAttribArray(C),U[C]=1),z[C]!==N&&(t.vertexAttribDivisor(C,N),z[C]=N)}function M(){let C=r.newAttributes,N=r.enabledAttributes;for(let P=0,U=N.length;P<U;P++)N[P]!==C[P]&&(t.disableVertexAttribArray(P),N[P]=0)}function E(C,N,P,U,z,$,H){H===!0?t.vertexAttribIPointer(C,N,P,z,$):t.vertexAttribPointer(C,N,P,U,z,$)}function w(C,N,P,U){v();let z=U.attributes,$=P.getAttributes(),H=N.defaultAttributeValues;for(let K in $){let W=$[K];if(W.location>=0){let Q=z[K];if(Q===void 0&&(K==="instanceMatrix"&&C.instanceMatrix&&(Q=C.instanceMatrix),K==="instanceColor"&&C.instanceColor&&(Q=C.instanceColor)),Q!==void 0){let xe=Q.normalized,Me=Q.itemSize,nt=e.get(Q);if(nt===void 0)continue;let j=nt.buffer,me=nt.type,we=nt.bytesPerElement,Fe=me===t.INT||me===t.UNSIGNED_INT||Q.gpuType===$c;if(Q.isInterleavedBufferAttribute){let ge=Q.data,Ye=ge.isInterleavedBuffer===!0?ge.stride:ge.itemSize,Ht=Q.offset;if(ge.isInstancedInterleavedBuffer||ge.isInstancedBufferAttribute){for(let Oe=0;Oe<W.locationSize;Oe++)m(W.location+Oe,ge.meshPerAttribute);C.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let Oe=0;Oe<W.locationSize;Oe++)f(W.location+Oe);t.bindBuffer(t.ARRAY_BUFFER,j);for(let Oe=0;Oe<W.locationSize;Oe++)E(W.location+Oe,Me/W.locationSize,me,xe,Ye*we,(Ht+Me/W.locationSize*Oe)*we,Fe)}else{if(Q.isInstancedBufferAttribute){for(let ge=0;ge<W.locationSize;ge++)m(W.location+ge,Q.meshPerAttribute);C.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let ge=0;ge<W.locationSize;ge++)f(W.location+ge);t.bindBuffer(t.ARRAY_BUFFER,j);for(let ge=0;ge<W.locationSize;ge++)E(W.location+ge,Me/W.locationSize,me,xe,Me*we,Me/W.locationSize*ge*we,Fe)}}else if(H!==void 0){let xe=H[K];if(xe!==void 0)switch(xe.length){case 2:t.vertexAttrib2fv(W.location,xe);break;case 3:t.vertexAttrib3fv(W.location,xe);break;case 4:t.vertexAttrib4fv(W.location,xe);break;default:t.vertexAttrib1fv(W.location,xe)}}}}M()}function A(){L();for(let C in i){let N=i[C];for(let P in N){let U=N[P];for(let z in U){let $=U[z];for(let H in $)h($[H].object),delete $[H];delete U[z]}}delete i[C]}}function b(C){if(i[C.id]===void 0)return;let N=i[C.id];for(let P in N){let U=N[P];for(let z in U){let $=U[z];for(let H in $)h($[H].object),delete $[H];delete U[z]}}delete i[C.id]}function g(C){for(let N in i){let P=i[N];for(let U in P){let z=P[U];if(z[C.id]===void 0)continue;let $=z[C.id];for(let H in $)h($[H].object),delete $[H];delete z[C.id]}}}function S(C){for(let N in i){let P=i[N],U=C.isInstancedMesh===!0?C.id:0,z=P[U];if(z!==void 0){for(let $ in z){let H=z[$];for(let K in H)h(H[K].object),delete H[K];delete z[$]}delete P[U],Object.keys(P).length===0&&delete i[N]}}}function L(){T(),a=!0,r!==s&&(r=s,c(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:L,resetDefaultState:T,dispose:A,releaseStatesOfGeometry:b,releaseStatesOfObject:S,releaseStatesOfProgram:g,initAttributes:v,enableAttribute:f,disableUnusedAttributes:M}}function CS(t,e,n){let i;function s(l){i=l}function r(l,c){t.drawArrays(i,l,c),n.update(c,i,1)}function a(l,c,h){h!==0&&(t.drawArraysInstanced(i,l,c,h),n.update(c,i,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let p=0;p<h;p++)d+=c[p];n.update(d,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function IS(t,e,n,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let g=e.get("EXT_texture_filter_anisotropic");s=t.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(g){return!(g!==Ai&&i.convert(g)!==t.getParameter(t.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(g){let S=g===Ei&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(g!==Un&&g!==Jn&&!S&&i.convert(g)!==t.getParameter(t.IMPLEMENTATION_COLOR_READ_TYPE))}function l(g){if(g==="highp"){if(t.getShaderPrecisionFormat(t.VERTEX_SHADER,t.HIGH_FLOAT).precision>0&&t.getShaderPrecisionFormat(t.FRAGMENT_SHADER,t.HIGH_FLOAT).precision>0)return"highp";g="mediump"}return g==="mediump"&&t.getShaderPrecisionFormat(t.VERTEX_SHADER,t.MEDIUM_FLOAT).precision>0&&t.getShaderPrecisionFormat(t.FRAGMENT_SHADER,t.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=n.precision!==void 0?n.precision:"highp",h=l(c);h!==c&&(Ve("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=n.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=n.logarithmicDepthBuffer===!0&&u===!1;n.reversedDepthBuffer===!0&&u===!1&&Ve("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),n.logarithmicDepthBuffer===!0&&u===!0&&Ve("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let p=t.getParameter(t.MAX_TEXTURE_IMAGE_UNITS),_=t.getParameter(t.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=t.getParameter(t.MAX_TEXTURE_SIZE),f=t.getParameter(t.MAX_CUBE_MAP_TEXTURE_SIZE),m=t.getParameter(t.MAX_VERTEX_ATTRIBS),M=t.getParameter(t.MAX_VERTEX_UNIFORM_VECTORS),E=t.getParameter(t.MAX_VARYING_VECTORS),w=t.getParameter(t.MAX_FRAGMENT_UNIFORM_VECTORS),A=t.getParameter(t.MAX_SAMPLES),b=t.getParameter(t.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:p,maxVertexTextures:_,maxTextureSize:v,maxCubemapSize:f,maxAttributes:m,maxVertexUniforms:M,maxVaryings:E,maxFragmentUniforms:w,maxSamples:A,samples:b}}function PS(t){let e=this,n=null,i=0,s=!1,r=!1,a=new bi,o=new We,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let p=u.length!==0||d||i!==0||s;return s=d,i=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){n=h(u,d,0)},this.setState=function(u,d,p){let _=u.clippingPlanes,v=u.clipIntersection,f=u.clipShadows,m=t.get(u);if(!s||_===null||_.length===0||r&&!f)r?h(null):c();else{let M=r?0:i,E=M*4,w=m.clippingState||null;l.value=w,w=h(_,d,E,p);for(let A=0;A!==E;++A)w[A]=n[A];m.clippingState=w,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==n&&(l.value=n,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,d,p,_){let v=u!==null?u.length:0,f=null;if(v!==0){if(f=l.value,_!==!0||f===null){let m=p+v*4,M=d.matrixWorldInverse;o.getNormalMatrix(M),(f===null||f.length<m)&&(f=new Float32Array(m));for(let E=0,w=p;E!==v;++E,w+=4)a.copy(u[E]).applyMatrix4(M,o),a.normal.toArray(f,w),f[w+3]=a.constant}l.value=f,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,f}}var og=256,LS=3,DS=20,Ag=256,Rg=16,NS=3,FS=new G,US=new Ze,Fh=class t{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Dh(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,n=0,i=.1,s=100,r={}){let{size:a=256,position:o=FS}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);n>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,p=l.autoClearDepth,_=l.autoClearStencil,v=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(e.background=l.getClearColor(US));let f=new Aa(i,s,h);return f.position.copy(o),f.update(l,e),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=p,l.autoClearStencil=_,e.background=v,n>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,n)),this._applyPMREM(c),c}fromEquirectangular(e,n=null){return this._fromTexture(e,n)}fromCubemap(e,n=null){return this._fromTexture(e,n)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,n){return n>0?1-Math.sqrt(1-e/n):0}_setSize(e){this._cubeSize=Math.max(og,Ih(e))}_fromTexture(e,n){e.mapping===Ms||e.mapping===Ks?this._setSize(e.image.length===0?og:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=n||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,n=Nh(e,!1,!1),i=Math.log2(e)-LS;for(let s=0;s<=i;s++)n.texture.mipmaps.push({width:e>>s,height:e>>s});return n.texture.name="PMREM",n.texture.isPMREMTexture=!0,n}_getSourceTarget(e=!1){let n=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==n||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Nh(n,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=OS(),this._integrationMaterial=BS());let n=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(n/Rg);for(let a=0;a<=i;a++){let o=t.lodToRoughness(a,i);if(a>i-NS)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(n)+.5*Math.log2(6/(Ag*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,n){this._blurMaterial===null&&(this._blurMaterial=kS());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(n,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,i),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,i)}};function OS(){return La("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Ag}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function BS(){return La("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Rg}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function kS(){return La("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${DS}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function zS(t){let e=new WeakMap,n=new WeakMap,i=null;function s(d,p=!1){return d==null?null:p?a(d):r(d)}function r(d){if(d&&d.isTexture){let p=d.mapping;if(p===Xo||p===$o)if(e.has(d)){let _=e.get(d).texture;return o(_,d.mapping)}else{let _=d.image;if(_&&_.height>0){let v=new nl(_.height);return v.fromEquirectangularTexture(t,d),e.set(d,v),d.addEventListener("dispose",c),o(v.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let p=d.mapping,_=p===Xo||p===$o,v=p===Ms||p===Ks;if(_||v){let f=n.get(d),m=f!==void 0?f.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return i===null&&(i=new Fh(t)),f=_?i.fromEquirectangular(d,f):i.fromCubemap(d,f),f.texture.pmremVersion=d.pmremVersion,n.set(d,f),f.texture;if(f!==void 0)return f.texture;{let M=d.image;return _&&M&&M.height>0||v&&M&&l(M)?(i===null&&(i=new Fh(t)),f=_?i.fromEquirectangular(d):i.fromCubemap(d),f.texture.pmremVersion=d.pmremVersion,n.set(d,f),d.addEventListener("dispose",h),f.texture):null}}}return d}function o(d,p){return p===Xo?d.mapping=Ms:p===$o&&(d.mapping=Ks),d}function l(d){let p=0,_=6;for(let v=0;v<_;v++)d[v]!==void 0&&p++;return p===_}function c(d){let p=d.target;p.removeEventListener("dispose",c);let _=e.get(p);_!==void 0&&(e.delete(p),_.dispose())}function h(d){let p=d.target;p.removeEventListener("dispose",h);let _=n.get(p);_!==void 0&&(n.delete(p),_.dispose())}function u(){e=new WeakMap,n=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:u}}function GS(t){let e={};function n(i){if(e[i]!==void 0)return e[i];let s=t.getExtension(i);return e[i]=s,s}return{has:function(i){return n(i)!==null},init:function(){n("EXT_color_buffer_float"),n("WEBGL_clip_cull_distance"),n("OES_texture_float_linear"),n("EXT_color_buffer_half_float"),n("WEBGL_multisampled_render_to_texture"),n("WEBGL_render_shared_exponent")},get:function(i){let s=n(i);return s===null&&Gi("WebGLRenderer: "+i+" extension not supported."),s}}}function VS(t,e,n,i){let s={},r=new WeakMap,a=new FinalizationRegistry(_=>delete s[_]);function o(_){l(_.target)}function l(_){_.index!==null&&e.remove(_.index);for(let f in _.attributes)e.remove(_.attributes[f]);_.removeEventListener("dispose",o),delete s[_.id],a.unregister(_);let v=r.get(_);v&&(e.remove(v),r.delete(_)),i.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,n.memory.geometries--}function c(_,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),n.memory.geometries++),v}function h(_){let v=_.attributes;for(let f in v)e.update(v[f],t.ARRAY_BUFFER)}function u(_){let v=_.index,f=_.attributes.position,m=0;if(f===void 0)return;let M=v!==null?v.count:f.count-1,E=f.count>=65535?Co:Ro,w=new E(Math.ceil(M/3)*6,1),A=w.array;if(v!==null){let g=v.array;m=v.version;for(let S=0,L=0;S<M;S+=3){let T=g[S+0],C=g[S+1],N=g[S+2];A[L++]=T,A[L++]=C,A[L++]=C,A[L++]=N,A[L++]=N,A[L++]=T}}else{m=f.version;for(let g=0,S=0;g<M;g+=3){let L=g+0,T=g+1,C=g+2;A[S++]=L,A[S++]=T,A[S++]=T,A[S++]=C,A[S++]=C,A[S++]=L}}w.version=m;let b=r.get(_);b&&e.remove(b),r.set(_,w)}function d(_){let v=r.get(_);if(v){let f=_.index;f!==null&&v.version<f.version&&u(_)}else u(_);return r.get(_)}function p(){for(let _ in s){let v=s[_].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:d,dispose:p}}function HS(t,e,n){let i;function s(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){t.drawElements(i,d,r,u*a),n.update(d,i,1)}function c(u,d,p){p!==0&&(t.drawElementsInstanced(i,d,r,u*a,p),n.update(d,i,p))}function h(u,d,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,p);let v=0;for(let f=0;f<p;f++)v+=d[f];n.update(v,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function WS(t){let e={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(n.calls++,a){case t.TRIANGLES:n.triangles+=o*(r/3);break;case t.LINES:n.lines+=o*(r/2);break;case t.LINE_STRIP:n.lines+=o*(r-1);break;case t.LINE_LOOP:n.lines+=o*r;break;case t.POINTS:n.points+=o*r;break;default:ze("WebGLInfo: Unknown draw mode:",a);break}}function s(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:e,render:n,programs:null,autoReset:!0,reset:s,update:i}}function XS(t,e,n){let i=new WeakMap,s=new St;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(o);if(d===void 0||d.count!==u){let L=function(){g.dispose(),i.delete(o),o.removeEventListener("dispose",L)};d!==void 0&&d.texture.dispose();let p=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,f=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],M=o.morphAttributes.color||[],E=0;p===!0&&(E=1),_===!0&&(E=2),v===!0&&(E=3);let w=o.attributes.position.count*E,A=1;w>e.maxTextureSize&&(A=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);let b=new Float32Array(w*A*4*u),g=new bo(b,w,A,u);g.type=Jn,g.needsUpdate=!0;let S=E*4;for(let T=0;T<u;T++){let C=f[T],N=m[T],P=M[T],U=w*A*4*T;for(let z=0;z<C.count;z++){let $=z*S;p===!0&&(s.fromBufferAttribute(C,z),b[U+$+0]=s.x,b[U+$+1]=s.y,b[U+$+2]=s.z,b[U+$+3]=0),_===!0&&(s.fromBufferAttribute(N,z),b[U+$+4]=s.x,b[U+$+5]=s.y,b[U+$+6]=s.z,b[U+$+7]=0),v===!0&&(s.fromBufferAttribute(P,z),b[U+$+8]=s.x,b[U+$+9]=s.y,b[U+$+10]=s.z,b[U+$+11]=P.itemSize===4?s.w:1)}}d={count:u,texture:g,size:new Je(w,A)},i.set(o,d),o.addEventListener("dispose",L)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(t,"morphTexture",a.morphTexture,n);else{let p=0;for(let v=0;v<c.length;v++)p+=c[v];let _=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(t,"morphTargetBaseInfluence",_),l.getUniforms().setValue(t,"morphTargetInfluences",c)}l.getUniforms().setValue(t,"morphTargetsTexture",d.texture,n),l.getUniforms().setValue(t,"morphTargetsTextureSize",d.size)}return{update:r}}function $S(t,e,n,i,s){let r=new WeakMap;function a(c){let h=s.render.frame,u=c.geometry,d=e.get(c,u);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(n.update(c.instanceMatrix,t.ARRAY_BUFFER),c.instanceColor!==null&&n.update(c.instanceColor,t.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let p=c.skeleton;r.get(p)!==h&&(p.update(),r.set(p,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),n.remove(h.instanceMatrix),h.instanceColor!==null&&n.remove(h.instanceColor)}return{update:a,dispose:o}}var qS={[Yd]:"LINEAR_TONE_MAPPING",[jd]:"REINHARD_TONE_MAPPING",[Jd]:"CINEON_TONE_MAPPING",[Zd]:"ACES_FILMIC_TONE_MAPPING",[Qd]:"AGX_TONE_MAPPING",[ef]:"NEUTRAL_TONE_MAPPING",[Kd]:"CUSTOM_TONE_MAPPING"};function YS(t,e,n,i,s,r){let a=new Yn(e,n,{type:t,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Dn;h.setAttribute("position",new gt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new gt([0,2,0,0,2,0],2));let u=new Cc({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new lt(h,u),p=new Vo(-1,1,1,-1,0,1),_=null,v=null,f=!1,m,M=null,E=[],w=!1,A=performance.now();this.setSize=function(b,g){a.setSize(b,g),o!==null&&o.setSize(b,g),l!==null&&l.setSize(b,g);for(let S=0;S<E.length;S++){let L=E[S];L.setSize&&L.setSize(b,g)}},this.setEffects=function(b){E=b,w=E.length>0&&E[0].isRenderPass===!0;let g=a.width,S=a.height;E.length>0&&o===null&&(o=new Yn(g,S,{type:Ei,depthBuffer:!1,stencilBuffer:!1}),l=new Yn(g,S,{type:Ei,depthBuffer:!1,stencilBuffer:!1}));let L=s===!0&&E.some(T=>T.needsDepthTexture===!0);L!==(a.depthTexture!==null)&&(L===!0&&c===null&&(c=new xs(g,S),r===!0&&(c.format=Ji,c.type=Rr)),a.dispose(),a.depthTexture=L?c:null,a.resolveDepthBuffer=L,a.storeMultisampledDepthBuffer=L);for(let T=0;T<E.length;T++){let C=E[T];C.setSize&&C.setSize(g,S),L&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(b,g){if(f||b.toneMapping===ji&&E.length===0)return!1;if(M=g,g!==null){let S=g.width,L=g.height;(a.width!==S||a.height!==L)&&this.setSize(S,L)}return w===!1&&b.setRenderTarget(a),m=b.toneMapping,b.toneMapping=ji,!0},this.hasRenderPass=function(){return w},this.end=function(b){b.toneMapping=m,f=!0;let g=performance.now(),S=(g-A)/1e3;A=g;let L=a,T=o;for(let C=0;C<E.length;C++){let N=E[C];N.enabled!==!1&&(N.render(b,T,L,S),N.needsSwap!==!1&&(L=T,T=T===o?l:o))}if(_!==b.outputColorSpace||v!==b.toneMapping){_=b.outputColorSpace,v=b.toneMapping,u.defines={},rt.getTransfer(_)===mt&&(u.defines.SRGB_TRANSFER="");let C=qS[v];C&&(u.defines[C]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=L.texture,b.setRenderTarget(M),b.render(d,p),M=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var Cg=new En,Ig=new xs(1,1),Pg=new Fo(1),Lg=new bo,Dg=new Ec,Ng=new Do,lg=[],cg=[],hg=new Float32Array(16),ug=new Float32Array(9),dg=new Float32Array(4);function Da(t,e,n){let i=t[0];if(i<=0||i>0)return t;let s=e*n,r=lg[s];if(r===void 0&&(r=new Float32Array(s),lg[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=n,t[a].toArray(r,o)}return r}function Qt(t,e){if(t.length!==e.length)return!1;for(let n=0,i=t.length;n<i;n++)if(t[n]!==e[n])return!1;return!0}function en(t,e){for(let n=0,i=e.length;n<i;n++)t[n]=e[n]}function Oh(t,e){let n=cg[e];n===void 0&&(n=new Int32Array(e),cg[e]=n);for(let i=0;i!==e;++i)n[i]=t.allocateTextureUnit();return n}function jS(t,e){let n=this.cache;n[0]!==e&&(t.uniform1f(this.addr,e),n[0]=e)}function JS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y)&&(t.uniform2f(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y);else{if(Qt(n,e))return;t.uniform2fv(this.addr,e),en(n,e)}}function ZS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)&&(t.uniform3f(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z);else if(e.r!==void 0)(n[0]!==e.r||n[1]!==e.g||n[2]!==e.b)&&(t.uniform3f(this.addr,e.r,e.g,e.b),n[0]=e.r,n[1]=e.g,n[2]=e.b);else{if(Qt(n,e))return;t.uniform3fv(this.addr,e),en(n,e)}}function KS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)&&(t.uniform4f(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w);else{if(Qt(n,e))return;t.uniform4fv(this.addr,e),en(n,e)}}function QS(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(Qt(n,e))return;t.uniformMatrix2fv(this.addr,!1,e),en(n,e)}else{if(Qt(n,i))return;dg.set(i),t.uniformMatrix2fv(this.addr,!1,dg),en(n,i)}}function eb(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(Qt(n,e))return;t.uniformMatrix3fv(this.addr,!1,e),en(n,e)}else{if(Qt(n,i))return;ug.set(i),t.uniformMatrix3fv(this.addr,!1,ug),en(n,i)}}function tb(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(Qt(n,e))return;t.uniformMatrix4fv(this.addr,!1,e),en(n,e)}else{if(Qt(n,i))return;hg.set(i),t.uniformMatrix4fv(this.addr,!1,hg),en(n,i)}}function nb(t,e){let n=this.cache;e=Number(e),n[0]!==e&&(t.uniform1i(this.addr,e),n[0]=e)}function ib(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y)&&(t.uniform2i(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y);else{if(Qt(n,e))return;t.uniform2iv(this.addr,e),en(n,e)}}function sb(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)&&(t.uniform3i(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z);else{if(Qt(n,e))return;t.uniform3iv(this.addr,e),en(n,e)}}function rb(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)&&(t.uniform4i(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w);else{if(Qt(n,e))return;t.uniform4iv(this.addr,e),en(n,e)}}function ab(t,e){let n=this.cache;n[0]!==e&&(t.uniform1ui(this.addr,e),n[0]=e)}function ob(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y)&&(t.uniform2ui(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y);else{if(Qt(n,e))return;t.uniform2uiv(this.addr,e),en(n,e)}}function lb(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)&&(t.uniform3ui(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z);else{if(Qt(n,e))return;t.uniform3uiv(this.addr,e),en(n,e)}}function cb(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)&&(t.uniform4ui(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w);else{if(Qt(n,e))return;t.uniform4uiv(this.addr,e),en(n,e)}}function Bh(t){return t.version===0&&(t.compareFunction=df,t.needsUpdate=!0),t}function hb(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s);let r;this.type===t.SAMPLER_2D_SHADOW?r=Bh(Ig):r=Cg,n.setTexture2D(e||r,s)}function ub(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s),n.setTexture3D(e||Dg,s)}function db(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s);let r;this.type===t.SAMPLER_CUBE_SHADOW?r=Bh(Pg):r=Ng,n.setTextureCube(e||r,s)}function fb(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s),n.setTexture2DArray(e||Lg,s)}function pb(t){switch(t){case 5126:return jS;case 35664:return JS;case 35665:return ZS;case 35666:return KS;case 35674:return QS;case 35675:return eb;case 35676:return tb;case 5124:case 35670:return nb;case 35667:case 35671:return ib;case 35668:case 35672:return sb;case 35669:case 35673:return rb;case 5125:return ab;case 36294:return ob;case 36295:return lb;case 36296:return cb;case 35678:case 36198:case 36298:case 36306:case 35682:return hb;case 35679:case 36299:case 36307:return ub;case 35680:case 36300:case 36308:case 36293:return db;case 36289:case 36303:case 36311:case 36292:return fb}}function mb(t,e){t.uniform1fv(this.addr,e)}function gb(t,e){let n=Da(e,this.size,2);t.uniform2fv(this.addr,n)}function _b(t,e){let n=Da(e,this.size,3);t.uniform3fv(this.addr,n)}function vb(t,e){let n=Da(e,this.size,4);t.uniform4fv(this.addr,n)}function xb(t,e){let n=Da(e,this.size,4);t.uniformMatrix2fv(this.addr,!1,n)}function yb(t,e){let n=Da(e,this.size,9);t.uniformMatrix3fv(this.addr,!1,n)}function Mb(t,e){let n=Da(e,this.size,16);t.uniformMatrix4fv(this.addr,!1,n)}function Sb(t,e){t.uniform1iv(this.addr,e)}function bb(t,e){t.uniform2iv(this.addr,e)}function wb(t,e){t.uniform3iv(this.addr,e)}function Tb(t,e){t.uniform4iv(this.addr,e)}function Eb(t,e){t.uniform1uiv(this.addr,e)}function Ab(t,e){t.uniform2uiv(this.addr,e)}function Rb(t,e){t.uniform3uiv(this.addr,e)}function Cb(t,e){t.uniform4uiv(this.addr,e)}function Ib(t,e,n){let i=this.cache,s=e.length,r=Oh(n,s);Qt(i,r)||(t.uniform1iv(this.addr,r),en(i,r));let a;this.type===t.SAMPLER_2D_SHADOW?a=Bh(Ig):a=Cg;for(let o=0;o!==s;++o)n.setTexture2D(e[o]||a,r[o])}function Pb(t,e,n){let i=this.cache,s=e.length,r=Oh(n,s);Qt(i,r)||(t.uniform1iv(this.addr,r),en(i,r));for(let a=0;a!==s;++a)n.setTexture3D(e[a]||Dg,r[a])}function Lb(t,e,n){let i=this.cache,s=e.length,r=Oh(n,s);Qt(i,r)||(t.uniform1iv(this.addr,r),en(i,r));let a;this.type===t.SAMPLER_CUBE_SHADOW?a=Bh(Pg):a=Ng;for(let o=0;o!==s;++o)n.setTextureCube(e[o]||a,r[o])}function Db(t,e,n){let i=this.cache,s=e.length,r=Oh(n,s);Qt(i,r)||(t.uniform1iv(this.addr,r),en(i,r));for(let a=0;a!==s;++a)n.setTexture2DArray(e[a]||Lg,r[a])}function Nb(t){switch(t){case 5126:return mb;case 35664:return gb;case 35665:return _b;case 35666:return vb;case 35674:return xb;case 35675:return yb;case 35676:return Mb;case 5124:case 35670:return Sb;case 35667:case 35671:return bb;case 35668:case 35672:return wb;case 35669:case 35673:return Tb;case 5125:return Eb;case 36294:return Ab;case 36295:return Rb;case 36296:return Cb;case 35678:case 36198:case 36298:case 36306:case 35682:return Ib;case 35679:case 36299:case 36307:return Pb;case 35680:case 36300:case 36308:case 36293:return Lb;case 36289:case 36303:case 36311:case 36292:return Db}}var bf=class{constructor(e,n,i){this.id=e,this.addr=i,this.cache=[],this.type=n.type,this.setValue=pb(n.type)}},wf=class{constructor(e,n,i){this.id=e,this.addr=i,this.cache=[],this.type=n.type,this.size=n.size,this.setValue=Nb(n.type)}},Tf=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,n,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,n[o.id],i)}}},yf=/(\w+)(\])?(\[|\.)?/g;function fg(t,e){t.seq.push(e),t.map[e.id]=e}function Fb(t,e,n){let i=t.name,s=i.length;for(yf.lastIndex=0;;){let r=yf.exec(i),a=yf.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){fg(n,c===void 0?new bf(o,t,e):new wf(o,t,e));break}else{let u=n.map[o];u===void 0&&(u=new Tf(o),fg(n,u)),n=u}}}var Pa=class{constructor(e,n){this.seq=[],this.map={};let i=e.getProgramParameter(n,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(n,a),l=e.getUniformLocation(n,o.name);Fb(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,n,i,s){let r=this.map[n];r!==void 0&&r.setValue(e,i,s)}setOptional(e,n,i){let s=n[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,n,i,s){for(let r=0,a=n.length;r!==a;++r){let o=n[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,n){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in n&&i.push(a)}return i}};function pg(t,e,n){let i=t.createShader(e);return t.shaderSource(i,n),t.compileShader(i),i}var Ub=37297,Ob=0;function Bb(t,e){let n=t.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,n.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${n[a]}`)}return i.join(`
`)}var mg=new We;function kb(t){rt._getMatrix(mg,rt.workingColorSpace,t);let e=`mat3( ${mg.elements.map(n=>n.toFixed(4))} )`;switch(rt.getTransfer(t)){case Mo:return[e,"LinearTransferOETF"];case mt:return[e,"sRGBTransferOETF"];default:return Ve("WebGLProgram: Unsupported color space: ",t),[e,"LinearTransferOETF"]}}function gg(t,e,n){let i=t.getShaderParameter(e,t.COMPILE_STATUS),r=(t.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return n.toUpperCase()+`

`+r+`

`+Bb(t.getShaderSource(e),o)}else return r}function zb(t,e){let n=kb(e);return[`vec4 ${t}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Gb={[Yd]:"Linear",[jd]:"Reinhard",[Jd]:"Cineon",[Zd]:"ACESFilmic",[Qd]:"AgX",[ef]:"Neutral",[Kd]:"Custom"};function Vb(t,e){let n=Gb[e];return n===void 0?(Ve("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+t+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+t+"( vec3 color ) { return "+n+"ToneMapping( color ); }"}var Lh=new G;function Hb(){rt.getLuminanceCoefficients(Lh);let t=Lh.x.toFixed(4),e=Lh.y.toFixed(4),n=Lh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${t}, ${e}, ${n} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Wb(t){return[t.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",t.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(tl).join(`
`)}function Xb(t){let e=[];for(let n in t){let i=t[n];i!==!1&&e.push("#define "+n+" "+i)}return e.join(`
`)}function $b(t,e){let n={},i=t.getProgramParameter(e,t.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=t.getActiveAttrib(e,s),a=r.name,o=1;r.type===t.FLOAT_MAT2&&(o=2),r.type===t.FLOAT_MAT3&&(o=3),r.type===t.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:t.getAttribLocation(e,a),locationSize:o}}return n}function tl(t){return t!==""}function _g(t,e){let n=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return t.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function vg(t,e){return t.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var qb=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ef(t){return t.replace(qb,Yb)}function Yb(t,e){let n=Qe[e];if(n===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Ef(n)}var jb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function xg(t){return t.replace(jb,Jb)}function Jb(t,e,n,i){let s="";for(let r=parseInt(e);r<parseInt(n);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function yg(t){let e=`precision ${t.precision} float;
	precision ${t.precision} int;
	precision ${t.precision} sampler2D;
	precision ${t.precision} samplerCube;
	precision ${t.precision} sampler3D;
	precision ${t.precision} sampler2DArray;
	precision ${t.precision} sampler2DShadow;
	precision ${t.precision} samplerCubeShadow;
	precision ${t.precision} sampler2DArrayShadow;
	precision ${t.precision} isampler2D;
	precision ${t.precision} isampler3D;
	precision ${t.precision} isamplerCube;
	precision ${t.precision} isampler2DArray;
	precision ${t.precision} usampler2D;
	precision ${t.precision} usampler3D;
	precision ${t.precision} usamplerCube;
	precision ${t.precision} usampler2DArray;
	`;return t.precision==="highp"?e+=`
#define HIGH_PRECISION`:t.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:t.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var Zb={[Wo]:"SHADOWMAP_TYPE_PCF",[Ra]:"SHADOWMAP_TYPE_VSM"};function Kb(t){return Zb[t.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Qb={[Ks]:"ENVMAP_MODE_REFRACTION"};function e3(t){return t.envMap===!1?"ENVMAP_MODE_REFLECTION":Qb[t.envMapMode]||"ENVMAP_MODE_REFLECTION"}var t3={[Wc]:"ENVMAP_BLENDING_MULTIPLY",[B0]:"ENVMAP_BLENDING_MIX",[k0]:"ENVMAP_BLENDING_ADD"};function n3(t){return t.envMap===!1?"ENVMAP_BLENDING_NONE":t3[t.combine]||"ENVMAP_BLENDING_NONE"}function i3(t,e,n,i){let s=t.getContext(),r=n.defines,a=n.vertexShader,o=n.fragmentShader,l=Kb(n),c=n.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=e3(n),u=n3(n),d=Wb(n),p=Xb(r),_=s.createProgram(),v,f,m=n.glslVersion?"#version "+n.glslVersion+`
`:"";n.isRawShaderMaterial?(v=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p].filter(tl).join(`
`),v.length>0&&(v+=`
`),f=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p].filter(tl).join(`
`),f.length>0&&(f+=`
`)):(v=[yg(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p,n.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",n.batching?"#define USE_BATCHING":"",n.batchingColor?"#define USE_BATCHING_COLOR":"",n.instancing?"#define USE_INSTANCING":"",n.instancingColor?"#define USE_INSTANCING_COLOR":"",n.instancingMorph?"#define USE_INSTANCING_MORPH":"",n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.map?"#define USE_MAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+h:"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.displacementMap?"#define USE_DISPLACEMENTMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.mapUv?"#define MAP_UV "+n.mapUv:"",n.alphaMapUv?"#define ALPHAMAP_UV "+n.alphaMapUv:"",n.lightMapUv?"#define LIGHTMAP_UV "+n.lightMapUv:"",n.aoMapUv?"#define AOMAP_UV "+n.aoMapUv:"",n.emissiveMapUv?"#define EMISSIVEMAP_UV "+n.emissiveMapUv:"",n.bumpMapUv?"#define BUMPMAP_UV "+n.bumpMapUv:"",n.normalMapUv?"#define NORMALMAP_UV "+n.normalMapUv:"",n.displacementMapUv?"#define DISPLACEMENTMAP_UV "+n.displacementMapUv:"",n.metalnessMapUv?"#define METALNESSMAP_UV "+n.metalnessMapUv:"",n.roughnessMapUv?"#define ROUGHNESSMAP_UV "+n.roughnessMapUv:"",n.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+n.anisotropyMapUv:"",n.clearcoatMapUv?"#define CLEARCOATMAP_UV "+n.clearcoatMapUv:"",n.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+n.clearcoatNormalMapUv:"",n.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+n.clearcoatRoughnessMapUv:"",n.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+n.diffuseRoughnessMapUv:"",n.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+n.iridescenceMapUv:"",n.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+n.iridescenceThicknessMapUv:"",n.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+n.sheenColorMapUv:"",n.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+n.sheenRoughnessMapUv:"",n.specularMapUv?"#define SPECULARMAP_UV "+n.specularMapUv:"",n.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+n.specularColorMapUv:"",n.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+n.specularIntensityMapUv:"",n.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+n.transmissionMapUv:"",n.thicknessMapUv?"#define THICKNESSMAP_UV "+n.thicknessMapUv:"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexNormals?"#define HAS_NORMAL":"",n.vertexColors?"#define USE_COLOR":"",n.vertexAlphas?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.flatShading?"#define FLAT_SHADED":"",n.skinning?"#define USE_SKINNING":"",n.morphTargets?"#define USE_MORPHTARGETS":"",n.morphNormals&&n.flatShading===!1?"#define USE_MORPHNORMALS":"",n.morphColors?"#define USE_MORPHCOLORS":"",n.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+n.morphTextureStride:"",n.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+n.morphTargetsCount:"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+l:"",n.sizeAttenuation?"#define USE_SIZEATTENUATION":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(tl).join(`
`),f=[yg(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p,n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",n.map?"#define USE_MAP":"",n.matcap?"#define USE_MATCAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+c:"",n.envMap?"#define "+h:"",n.envMap?"#define "+u:"",n.envMapPMREM?"#define ENVMAP_MAX_LOD "+n.envMapMaxLod+".0":"",n.envMapPMREM?"#define ENVMAP_SIZE "+n.envMapSize+".0":"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoat?"#define USE_CLEARCOAT":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",n.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",n.dispersion?"#define USE_DISPERSION":"",n.retroreflection?"#define USE_RETROREFLECTION":"",n.iridescence?"#define USE_IRIDESCENCE":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaTest?"#define USE_ALPHATEST":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.sheen?"#define USE_SHEEN":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexColors||n.instancingColor?"#define USE_COLOR":"",n.vertexAlphas||n.batchingColor?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.gradientMap?"#define USE_GRADIENTMAP":"",n.flatShading?"#define FLAT_SHADED":"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+l:"",n.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",n.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",n.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",n.toneMapping!==ji?"#define TONE_MAPPING":"",n.toneMapping!==ji?Qe.tonemapping_pars_fragment:"",n.toneMapping!==ji?Vb("toneMapping",n.toneMapping):"",n.dithering?"#define DITHERING":"",n.opaque?"#define OPAQUE":"",Qe.colorspace_pars_fragment,zb("linearToOutputTexel",n.outputColorSpace),Hb(),n.useDepthPacking?"#define DEPTH_PACKING "+n.depthPacking:"",`
`].filter(tl).join(`
`)),a=Ef(a),a=_g(a,n),a=vg(a,n),o=Ef(o),o=_g(o,n),o=vg(o,n),a=xg(a),o=xg(o),n.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,v=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,f=["#define varying in",n.glslVersion===ff?"":"layout(location = 0) out highp vec4 pc_fragColor;",n.glslVersion===ff?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let M=m+v+a,E=m+f+o,w=pg(s,s.VERTEX_SHADER,M),A=pg(s,s.FRAGMENT_SHADER,E);s.attachShader(_,w),s.attachShader(_,A),n.index0AttributeName!==void 0?s.bindAttribLocation(_,0,n.index0AttributeName):n.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function b(T){if(t.debug.checkShaderErrors){let C=s.getProgramInfoLog(_)||"",N=s.getShaderInfoLog(w)||"",P=s.getShaderInfoLog(A)||"",U=C.trim(),z=N.trim(),$=P.trim(),H=!0,K=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(H=!1,typeof t.debug.onShaderError=="function")t.debug.onShaderError(s,_,w,A);else{let W=gg(s,w,"vertex"),Q=gg(s,A,"fragment");ze("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+U+`
`+W+`
`+Q)}else U!==""?Ve("WebGLProgram: Program Info Log:",U):(z===""||$==="")&&(K=!1);K&&(T.diagnostics={runnable:H,programLog:U,vertexShader:{log:z,prefix:v},fragmentShader:{log:$,prefix:f}})}s.deleteShader(w),s.deleteShader(A),g=new Pa(s,_),S=$b(s,_)}let g;this.getUniforms=function(){return g===void 0&&b(this),g};let S;this.getAttributes=function(){return S===void 0&&b(this),S};let L=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return L===!1&&(L=s.getProgramParameter(_,Ub)),L},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Ob++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=w,this.fragmentShader=A,this}var s3=0,Af=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,n,i){let s=this._getShaderCacheForMaterial(e);return s.has(n)===!1&&(s.add(n),n.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let n=this.materialCache.get(e);for(let i of n)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let n=this.materialCache,i=n.get(e);return i===void 0&&(i=new Set,n.set(e,i)),i}_getShaderStage(e){let n=this.shaderCache,i=n.get(e);return i===void 0&&(i=new Rf(e),n.set(e,i)),i}},Rf=class{constructor(e){this.id=s3++,this.code=e,this.usedTimes=0}};function r3(t){return t===Qs||t===Zo||t===Ko}function a3(t,e,n,i,s,r){let a=new wo,o=new Af,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(g){return l.add(g),g===0?"uv":`uv${g}`}function _(g,S,L,T,C,N){let P=T.fog,U=C.geometry,z=g.isMeshStandardMaterial||g.isMeshLambertMaterial||g.isMeshPhongMaterial?T.environment:null,$=g.isMeshStandardMaterial||g.isMeshLambertMaterial&&!g.envMap||g.isMeshPhongMaterial&&!g.envMap,H=e.get(g.envMap||z,$),K=d[g.type],W=i.precision;g.precision!==null&&(W=i.getMaxPrecision(g.precision),W!==g.precision&&Ve("WebGLProgram.getParameters:",g.precision,"not supported, using",W,"instead."));let Q=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,xe=Q!==void 0?Q.length:0,Me=0;U.morphAttributes.position!==void 0&&(Me=1),U.morphAttributes.normal!==void 0&&(Me=2),U.morphAttributes.color!==void 0&&(Me=3);let nt,j,me,we;if(K){let fe=Ki[K];nt=fe.vertexShader,j=fe.fragmentShader}else{nt=g.vertexShader,j=g.fragmentShader;let fe=o.getVertexShaderStage(g),Ke=o.getFragmentShaderStage(g);o.update(g,fe,Ke),me=fe.id,we=Ke.id}let Fe=t.getRenderTarget(),ge=t.state.buffers.depth.getReversed(),Ye=C.isInstancedMesh===!0,Ht=C.isBatchedMesh===!0,Oe=!!g.map,_t=!!g.matcap,Rt=!!H,it=Rt&&H.isPMREMTexture===!0,on=!!g.aoMap,Nt=!!g.lightMap,ti=!!g.bumpMap&&g.wireframe===!1,Ct=!!g.normalMap,gi=!!g.displacementMap,ln=!!g.emissiveMap,Hn=!!g.metalnessMap,ni=!!g.roughnessMap,ii=g.anisotropy>0,F=g.clearcoat>0,si=g.diffuseRoughness>0,It=g.dispersion>0,Pt=g.retroreflectivity>0,oe=g.iridescence>0,Zt=g.sheen>0,Be=g.transmission>0,Xe=ii&&!!g.anisotropyMap,R=F&&!!g.clearcoatMap,x=F&&!!g.clearcoatNormalMap,O=F&&!!g.clearcoatRoughnessMap,ee=si&&!!g.diffuseRoughnessMap,J=oe&&!!g.iridescenceMap,re=oe&&!!g.iridescenceThicknessMap,le=Zt&&!!g.sheenColorMap,q=Zt&&!!g.sheenRoughnessMap,Y=!!g.specularMap,ae=!!g.specularColorMap,Se=!!g.specularIntensityMap,I=Be&&!!g.transmissionMap,X=Be&&!!g.thicknessMap,te=!!g.gradientMap,ie=!!g.alphaMap,ue=g.alphaTest>0,de=!!g.alphaHash,ke=!!g.extensions,ne=ji;g.toneMapped&&(Fe===null||Fe.isXRRenderTarget===!0)&&(ne=t.toneMapping);let je=it?H.isCompressedCubeTexture?H.image[0].mipmaps:H.mipmaps:null,Ce={shaderID:K,shaderType:g.type,shaderName:g.name,vertexShader:nt,fragmentShader:j,defines:g.defines,customVertexShaderID:me,customFragmentShaderID:we,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:W,batching:Ht,batchingColor:Ht&&C._colorsTexture!==null,instancing:Ye,instancingColor:Ye&&C.instanceColor!==null,instancingMorph:Ye&&C.morphTexture!==null,outputColorSpace:Fe===null?t.outputColorSpace:Fe.isXRRenderTarget===!0?Fe.texture.colorSpace:rt.workingColorSpace,alphaToCoverage:!!g.alphaToCoverage,map:Oe,matcap:_t,envMap:Rt,envMapMode:Rt&&H.mapping,envMapPMREM:it,envMapMaxLod:it?je.length-1:null,envMapSize:it?je[0].width:null,aoMap:on,lightMap:Nt,bumpMap:ti,normalMap:Ct,displacementMap:gi,emissiveMap:ln,normalMapObjectSpace:Ct&&g.normalMapType===V0,normalMapTangentSpace:Ct&&g.normalMapType===Ch,packedNormalMap:Ct&&g.normalMapType===Ch&&r3(g.normalMap.format),metalnessMap:Hn,roughnessMap:ni,anisotropy:ii,anisotropyMap:Xe,clearcoat:F,clearcoatMap:R,clearcoatNormalMap:x,clearcoatRoughnessMap:O,diffuseRoughness:si,diffuseRoughnessMap:ee,dispersion:It,retroreflection:Pt,iridescence:oe,iridescenceMap:J,iridescenceThicknessMap:re,sheen:Zt,sheenColorMap:le,sheenRoughnessMap:q,specularMap:Y,specularColorMap:ae,specularIntensityMap:Se,transmission:Be,transmissionMap:I,thicknessMap:X,gradientMap:te,opaque:g.transparent===!1&&g.blending===Ca&&g.alphaToCoverage===!1,alphaMap:ie,alphaTest:ue,alphaHash:de,combine:g.combine,mapUv:Oe&&p(g.map.channel),aoMapUv:on&&p(g.aoMap.channel),lightMapUv:Nt&&p(g.lightMap.channel),bumpMapUv:ti&&p(g.bumpMap.channel),normalMapUv:Ct&&p(g.normalMap.channel),displacementMapUv:gi&&p(g.displacementMap.channel),emissiveMapUv:ln&&p(g.emissiveMap.channel),metalnessMapUv:Hn&&p(g.metalnessMap.channel),roughnessMapUv:ni&&p(g.roughnessMap.channel),anisotropyMapUv:Xe&&p(g.anisotropyMap.channel),clearcoatMapUv:R&&p(g.clearcoatMap.channel),clearcoatNormalMapUv:x&&p(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:O&&p(g.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ee&&p(g.diffuseRoughnessMap.channel),iridescenceMapUv:J&&p(g.iridescenceMap.channel),iridescenceThicknessMapUv:re&&p(g.iridescenceThicknessMap.channel),sheenColorMapUv:le&&p(g.sheenColorMap.channel),sheenRoughnessMapUv:q&&p(g.sheenRoughnessMap.channel),specularMapUv:Y&&p(g.specularMap.channel),specularColorMapUv:ae&&p(g.specularColorMap.channel),specularIntensityMapUv:Se&&p(g.specularIntensityMap.channel),transmissionMapUv:I&&p(g.transmissionMap.channel),thicknessMapUv:X&&p(g.thicknessMap.channel),alphaMapUv:ie&&p(g.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(Ct||ii),vertexNormals:!!U.attributes.normal,vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!U.attributes.uv&&(Oe||ie),fog:!!P,useFog:g.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:g.wireframe===!1&&(g.flatShading===!0||U.attributes.normal===void 0&&Ct===!1&&(g.isMeshLambertMaterial||g.isMeshPhongMaterial||g.isMeshStandardMaterial||g.isMeshPhysicalMaterial)),sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ge,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:xe,morphTextureStride:Me,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:N.filter(fe=>fe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:g.dithering,shadowMapEnabled:t.shadowMap.enabled&&L.length>0,shadowMapType:t.shadowMap.type,toneMapping:ne,decodeVideoTexture:Oe&&g.map.isVideoTexture===!0&&rt.getTransfer(g.map.colorSpace)===mt,decodeVideoTextureEmissive:ln&&g.emissiveMap.isVideoTexture===!0&&rt.getTransfer(g.emissiveMap.colorSpace)===mt,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===Fn,flipSided:g.side===An,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:ke&&g.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ke&&g.extensions.multiDraw===!0||Ht)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return Ce.vertexUv1s=l.has(1),Ce.vertexUv2s=l.has(2),Ce.vertexUv3s=l.has(3),l.clear(),Ce}function v(g){let S=[];if(g.shaderID?S.push(g.shaderID):(S.push(g.customVertexShaderID),S.push(g.customFragmentShaderID)),g.defines!==void 0)for(let L in g.defines)S.push(L),S.push(g.defines[L]);return g.isRawShaderMaterial===!1&&(f(S,g),m(S,g)),S.push(g.customProgramCacheKey),S.join()}function f(g,S){g.push(S.precision),g.push(S.outputColorSpace),g.push(S.envMapMode),g.push(S.envMapPMREM),g.push(S.envMapMaxLod),g.push(S.envMapSize),g.push(S.mapUv),g.push(S.alphaMapUv),g.push(S.lightMapUv),g.push(S.aoMapUv),g.push(S.bumpMapUv),g.push(S.normalMapUv),g.push(S.displacementMapUv),g.push(S.emissiveMapUv),g.push(S.metalnessMapUv),g.push(S.roughnessMapUv),g.push(S.anisotropyMapUv),g.push(S.clearcoatMapUv),g.push(S.clearcoatNormalMapUv),g.push(S.clearcoatRoughnessMapUv),g.push(S.diffuseRoughnessMapUv),g.push(S.iridescenceMapUv),g.push(S.iridescenceThicknessMapUv),g.push(S.sheenColorMapUv),g.push(S.sheenRoughnessMapUv),g.push(S.specularMapUv),g.push(S.specularColorMapUv),g.push(S.specularIntensityMapUv),g.push(S.transmissionMapUv),g.push(S.thicknessMapUv),g.push(S.combine),g.push(S.fogExp2),g.push(S.sizeAttenuation),g.push(S.morphTargetsCount),g.push(S.numSunLights),g.push(S.numDirLights),g.push(S.numPointLights),g.push(S.numSpotLights),g.push(S.numSpotLightMaps),g.push(S.numHemiLights),g.push(S.numRectAreaLights),g.push(S.numSunLightShadows),g.push(S.numDirLightShadows),g.push(S.numPointLightShadows),g.push(S.numSpotLightShadows),g.push(S.numSpotLightShadowsWithMaps),g.push(S.numLightProbeGrids),g.push(S.shadowMapType),g.push(S.toneMapping),g.push(S.numClippingPlanes),g.push(S.numClipIntersection),g.push(S.depthPacking)}function m(g,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),g.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),g.push(a.mask)}function M(g){let S=d[g.type],L;if(S){let T=Ki[S];L=tg.clone(T.uniforms)}else L=g.uniforms;return L}function E(g,S){let L=h.get(S);return L!==void 0?++L.usedTimes:(L=new i3(t,S,g,s),c.push(L),h.set(S,L)),L}function w(g){if(--g.usedTimes===0){let S=c.indexOf(g);c[S]=c[c.length-1],c.pop(),h.delete(g.cacheKey),g.destroy()}}function A(g){o.remove(g)}function b(){o.dispose()}return{getParameters:_,getProgramCacheKey:v,getUniforms:M,acquireProgram:E,releaseProgram:w,releaseShaderCache:A,programs:c,dispose:b}}function o3(){let t=new WeakMap;function e(a){return t.has(a)}function n(a){let o=t.get(a);return o===void 0&&(o={},t.set(a,o)),o}function i(a){t.delete(a)}function s(a,o,l){t.get(a)[o]=l}function r(){t=new WeakMap}return{has:e,get:n,remove:i,update:s,dispose:r}}function l3(t,e){return t.groupOrder!==e.groupOrder?t.groupOrder-e.groupOrder:t.renderOrder!==e.renderOrder?t.renderOrder-e.renderOrder:t.material.id!==e.material.id?t.material.id-e.material.id:t.materialVariant!==e.materialVariant?t.materialVariant-e.materialVariant:t.z!==e.z?t.z-e.z:t.id-e.id}function Mg(t,e){return t.groupOrder!==e.groupOrder?t.groupOrder-e.groupOrder:t.renderOrder!==e.renderOrder?t.renderOrder-e.renderOrder:t.z!==e.z?e.z-t.z:t.id-e.id}function Sg(){let t=[],e=0,n=[],i=[],s=[];function r(){e=0,n.length=0,i.length=0,s.length=0}function a(d){let p=0;return d.isInstancedMesh&&(p+=2),d.isSkinnedMesh&&(p+=1),p}function o(d,p,_,v,f,m){let M=t[e];return M===void 0?(M={id:d.id,object:d,geometry:p,material:_,materialVariant:a(d),groupOrder:v,renderOrder:d.renderOrder,z:f,group:m},t[e]=M):(M.id=d.id,M.object=d,M.geometry=p,M.material=_,M.materialVariant=a(d),M.groupOrder=v,M.renderOrder=d.renderOrder,M.z=f,M.group=m),e++,M}function l(d,p,_,v,f,m,M){M.reversedDepth===!0&&(f=-f);let E=o(d,p,_,v,f,m);_.transmission>0?i.push(E):_.transparent===!0?s.push(E):n.push(E)}function c(d,p,_,v,f,m){let M=o(d,p,_,v,f,m);_.transmission>0?i.unshift(M):_.transparent===!0?s.unshift(M):n.unshift(M)}function h(d,p){n.length>1&&n.sort(d||l3),i.length>1&&i.sort(p||Mg),s.length>1&&s.sort(p||Mg)}function u(){for(let d=e,p=t.length;d<p;d++){let _=t[d];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:n,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function c3(){let t=new WeakMap;function e(i,s){let r=t.get(i),a;return r===void 0?(a=new Sg,t.set(i,[a])):s>=r.length?(a=new Sg,r.push(a)):a=r[s],a}function n(){t=new WeakMap}return{get:e,dispose:n}}function h3(){let t={};return{get:function(e){if(t[e.id]!==void 0)return t[e.id];let n;switch(e.type){case"SunLight":case"DirectionalLight":n={direction:new G,color:new Ze};break;case"SpotLight":n={position:new G,direction:new G,color:new Ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":n={position:new G,color:new Ze,distance:0,decay:0};break;case"HemisphereLight":n={direction:new G,skyColor:new Ze,groundColor:new Ze};break;case"RectAreaLight":n={color:new Ze,position:new G,halfWidth:new G,halfHeight:new G};break}return t[e.id]=n,n}}}function u3(){let t={};return{get:function(e){if(t[e.id]!==void 0)return t[e.id];let n;switch(e.type){case"SunLight":case"DirectionalLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"SpotLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"PointLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je,shadowCameraNear:1,shadowCameraFar:1e3};break}return t[e.id]=n,n}}}var d3=0;function f3(t,e){return(e.castShadow?2:0)-(t.castShadow?2:0)+(e.map?1:0)-(t.map?1:0)}function p3(t){let e=new h3,n=u3(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new G,r=new yt,a=new yt;function o(c){let h=0,u=0,d=0,p=0,_=0,v=0,f=0,m=0,M=0,E=0,w=0,A=0,b=0,g=0,S=0,L=0;c.sort(f3);for(let C=0,N=c.length;C<N;C++){let P=c[C],U=P.color,z=P.intensity,$=P.distance,H=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===Qs?H=P.shadow.map.texture:H=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=U.r*z,u+=U.g*z,d+=U.b*z;else if(P.isSunLight){let K=e.get(P);if(K.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let W=P.shadow,Q=n.get(P);Q.shadowIntensity=W.intensity,Q.shadowBias=W.bias,Q.shadowNormalBias=W.normalBias,Q.shadowRadius=W.radius,Q.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),i.sunShadow[_]=Q,i.sunShadowMap[_]=H;let xe=W.getViewportCount();for(let Me=0;Me<xe;Me++)i.sunShadowMatrix[v+Me]=W.getMatrix(Me),i.sunShadowCascade[v+Me]=W._cascadeData[Me];v+=xe,_++}i.sun[p]=K,p++}else if(P.isDirectionalLight){let K=e.get(P);if(K.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let W=P.shadow,Q=n.get(P);Q.shadowIntensity=W.intensity,Q.shadowBias=W.bias,Q.shadowNormalBias=W.normalBias,Q.shadowRadius=W.radius,Q.shadowMapSize=W.mapSize,i.directionalShadow[f]=Q,i.directionalShadowMap[f]=H,i.directionalShadowMatrix[f]=P.shadow.matrix,A++}i.directional[f]=K,f++}else if(P.isSpotLight){let K=e.get(P);K.position.setFromMatrixPosition(P.matrixWorld),K.color.copy(U).multiplyScalar(z),K.distance=$,K.coneCos=Math.cos(P.angle),K.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),K.decay=P.decay,i.spot[M]=K;let W=P.shadow;if(P.map&&(i.spotLightMap[S]=P.map,S++,W.updateMatrices(P),P.castShadow&&L++),i.spotLightMatrix[M]=W.matrix,P.castShadow){let Q=n.get(P);Q.shadowIntensity=W.intensity,Q.shadowBias=W.bias,Q.shadowNormalBias=W.normalBias,Q.shadowRadius=W.radius,Q.shadowMapSize=W.mapSize,i.spotShadow[M]=Q,i.spotShadowMap[M]=H,g++}M++}else if(P.isRectAreaLight){let K=e.get(P);K.color.copy(U).multiplyScalar(z),K.halfWidth.set(P.width*.5,0,0),K.halfHeight.set(0,P.height*.5,0),i.rectArea[E]=K,E++}else if(P.isPointLight){let K=e.get(P);if(K.color.copy(P.color).multiplyScalar(P.intensity),K.distance=P.distance,K.decay=P.decay,P.castShadow){let W=P.shadow,Q=n.get(P);Q.shadowIntensity=W.intensity,Q.shadowBias=W.bias,Q.shadowNormalBias=W.normalBias,Q.shadowRadius=W.radius,Q.shadowMapSize=W.mapSize,Q.shadowCameraNear=W.camera.near,Q.shadowCameraFar=W.camera.far,i.pointShadow[m]=Q,i.pointShadowMap[m]=H,i.pointShadowMatrix[m]=P.shadow.matrix,b++}i.point[m]=K,m++}else if(P.isHemisphereLight){let K=e.get(P);K.skyColor.copy(P.color).multiplyScalar(z),K.groundColor.copy(P.groundColor).multiplyScalar(z),i.hemi[w]=K,w++}}E>0&&(t.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=pe.LTC_FLOAT_1,i.rectAreaLTC2=pe.LTC_FLOAT_2):(i.rectAreaLTC1=pe.LTC_HALF_1,i.rectAreaLTC2=pe.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let T=i.hash;(T.sunLength!==p||T.directionalLength!==f||T.pointLength!==m||T.spotLength!==M||T.rectAreaLength!==E||T.hemiLength!==w||T.numSunShadows!==_||T.numDirectionalShadows!==A||T.numPointShadows!==b||T.numSpotShadows!==g||T.numSpotMaps!==S)&&(i.sun.length=p,i.directional.length=f,i.spot.length=M,i.rectArea.length=E,i.point.length=m,i.hemi.length=w,i.sunShadow.length=_,i.sunShadowMap.length=_,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=b,i.pointShadowMap.length=b,i.pointShadowMatrix.length=b,i.spotShadow.length=g,i.spotShadowMap.length=g,i.spotLightMatrix.length=g+S-L,i.spotLightMap.length=S,i.numSpotLightShadowsWithMaps=L,T.sunLength=p,T.directionalLength=f,T.pointLength=m,T.spotLength=M,T.rectAreaLength=E,T.hemiLength=w,T.numSunShadows=_,T.numDirectionalShadows=A,T.numPointShadows=b,T.numSpotShadows=g,T.numSpotMaps=S,i.version=d3++)}function l(c,h){let u=0,d=0,p=0,_=0,v=0,f=0,m=h.matrixWorldInverse;for(let M=0,E=c.length;M<E;M++){let w=c[M];if(w.isSunLight){let A=i.sun[u];A.direction.setFromMatrixPosition(w.matrixWorld),A.direction.transformDirection(m),u++}else if(w.isDirectionalLight){let A=i.directional[d];A.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(m),d++}else if(w.isSpotLight){let A=i.spot[_];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(m),A.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(m),_++}else if(w.isRectAreaLight){let A=i.rectArea[v];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(m),a.identity(),r.copy(w.matrixWorld),r.premultiply(m),a.extractRotation(r),A.halfWidth.set(w.width*.5,0,0),A.halfHeight.set(0,w.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),v++}else if(w.isPointLight){let A=i.point[p];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(m),p++}else if(w.isHemisphereLight){let A=i.hemi[f];A.direction.setFromMatrixPosition(w.matrixWorld),A.direction.transformDirection(m),f++}}}return{setup:o,setupView:l,state:i}}function bg(t){let e=new p3(t),n=[],i=[],s=[];function r(u){h.camera=u,n.length=0,i.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):n.push(u)}function o(u){i.push(u)}function l(){e.setup(n),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){e.setupView(n,u)}let h={lightsArray:n,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function m3(t){let e=new WeakMap;function n(s,r=0){let a=e.get(s),o;return a===void 0?(o=new bg(t),e.set(s,[o])):r>=a.length?(o=new bg(t),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:n,dispose:i}}var g3=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,_3=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,v3=[new G(1,0,0),new G(-1,0,0),new G(0,1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1)],x3=[new G(0,-1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1),new G(0,-1,0),new G(0,-1,0)],wg=new yt,el=new G,Mf=new G;function y3(t,e,n){let i=new $s,s=new Je,r=new Je,a=new St,o=new Ic,l=new Pc,c={},h=n.maxTextureSize,u={[Zs]:An,[An]:Zs,[Fn]:Fn},d=new Yi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Je},radius:{value:4}},vertexShader:g3,fragmentShader:_3}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let _=new Dn;_.setAttribute("position",new wi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new lt(_,d),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Wo;let m=this.type;this.render=function(b,g,S){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||b.length===0)return;this.type===x0&&(Ve("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Wo);let L=t.getRenderTarget(),T=t.getActiveCubeFace(),C=t.getActiveMipmapLevel(),N=t.state;N.setBlending(Tr),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let P=m!==this.type;P&&g.traverse(function(U){U.material&&(Array.isArray(U.material)?U.material.forEach(z=>z.needsUpdate=!0):U.material.needsUpdate=!0)});for(let U=0,z=b.length;U<z;U++){let $=b[U],H=$.shadow;if(H===void 0){Ve("WebGLShadowMap:",$,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let K=H.getFrameExtents();s.multiply(K),r.copy(H.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/K.x),s.x=r.x*K.x,H.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/K.y),s.y=r.y*K.y,H.mapSize.y=r.y));let W=t.state.buffers.depth.getReversed();if(H.camera._reversedDepth=W,H.map===null||P===!0){if(H.map!==null&&(H.map.depthTexture!==null&&(H.map.depthTexture.dispose(),H.map.depthTexture=null),H.map.dispose()),this.type===Ra){if($.isPointLight){Ve("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}H.map=new Yn(s.x,s.y,{format:Qs,type:Ei,minFilter:Tn,magFilter:Tn,generateMipmaps:!1}),H.map.texture.name=$.name+".shadowMap",H.map.depthTexture=new xs(s.x,s.y,Jn),H.map.depthTexture.name=$.name+".shadowMapDepth",H.map.depthTexture.format=Vi,H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=Dt,H.map.depthTexture.magFilter=Dt}else $.isPointLight?(H.map=new nl(s.x),H.map.depthTexture=new Fo(s.x,Ti)):(H.map=new Yn(s.x,s.y),H.map.depthTexture=new xs(s.x,s.y,Ti)),H.map.depthTexture.name=$.name+".shadowMap",H.map.depthTexture.format=Vi,this.type===Wo?(H.map.depthTexture.compareFunction=W?uf:hf,H.map.depthTexture.minFilter=Tn,H.map.depthTexture.magFilter=Tn):(H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=Dt,H.map.depthTexture.magFilter=Dt);H.camera.updateProjectionMatrix()}H.map.isWebGLCubeRenderTarget!==!0&&(H.map.width!==s.x||H.map.height!==s.y)&&H.map.setSize(s.x,s.y);let Q=H.map.isWebGLCubeRenderTarget?6:H.getViewportCount();$.isPointLight!==!0&&H.updateMatrices($,S);let xe=(H.camera.layers.mask&4294967294)!==0?H.camera.layers:S.layers;for(let Me=0;Me<Q;Me++){let nt=H.getCamera(Me);if($.isPointLight){let j=H.camera,me=H.matrix,we=$.distance||j.far;we!==j.far&&(j.far=we,j.updateProjectionMatrix()),el.setFromMatrixPosition($.matrixWorld),j.position.copy(el),Mf.copy(j.position),Mf.add(v3[Me]),j.up.copy(x3[Me]),j.lookAt(Mf),j.updateMatrixWorld(),me.makeTranslation(-el.x,-el.y,-el.z),wg.multiplyMatrices(j.projectionMatrix,j.matrixWorldInverse),H._frustum.setFromProjectionMatrix(wg,j.coordinateSystem,j.reversedDepth)}if(H.map.isWebGLCubeRenderTarget)t.setRenderTarget(H.map,Me),t.clear();else{Me===0&&(t.setRenderTarget(H.map),t.clear());let j=H.getViewport(Me);a.set(r.x*j.x,r.y*j.y,r.x*j.z,r.y*j.w),N.viewport(a)}i=H.getFrustum(Me),w(g,S,nt,$,xe,this.type)}H.isPointLightShadow!==!0&&this.type===Ra&&M(H,S),H.needsUpdate=!1}m=this.type,f.needsUpdate=!1,t.setRenderTarget(L,T,C)};function M(b,g){let S=e.update(v);d.defines.VSM_SAMPLES!==b.blurSamples&&(d.defines.VSM_SAMPLES=b.blurSamples,p.defines.VSM_SAMPLES=b.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),b.mapPass===null?b.mapPass=new Yn(s.x,s.y,{format:Qs,type:Ei}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),d.uniforms.shadow_pass.value=b.map.depthTexture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,t.setRenderTarget(b.mapPass),t.clear(),t.renderBufferDirect(g,null,S,d,v,null),p.uniforms.shadow_pass.value=b.mapPass.texture,p.uniforms.resolution.value.set(b.map.width,b.map.height),p.uniforms.radius.value=b.radius,t.setRenderTarget(b.map),t.clear(),t.renderBufferDirect(g,null,S,p,v,null)}function E(b,g,S,L){let T=null,C=S.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(C!==void 0)T=C;else if(T=S.isPointLight===!0?l:o,t.localClippingEnabled&&g.clipShadows===!0&&Array.isArray(g.clippingPlanes)&&g.clippingPlanes.length!==0||g.displacementMap&&g.displacementScale!==0||g.alphaMap&&g.alphaTest>0||g.map&&g.alphaTest>0||g.alphaToCoverage===!0){let N=T.uuid,P=g.uuid,U=c[N];U===void 0&&(U={},c[N]=U);let z=U[P];z===void 0&&(z=T.clone(),U[P]=z,g.addEventListener("dispose",A)),T=z}if(T.visible=g.visible,T.wireframe=g.wireframe,L===Ra?T.side=g.shadowSide!==null?g.shadowSide:g.side:T.side=g.shadowSide!==null?g.shadowSide:u[g.side],T.alphaMap=g.alphaMap,T.alphaTest=g.alphaToCoverage===!0?.5:g.alphaTest,T.map=g.map,T.clipShadows=g.clipShadows,T.clippingPlanes=g.clippingPlanes,T.clipIntersection=g.clipIntersection,T.displacementMap=g.displacementMap,T.displacementScale=g.displacementScale,T.displacementBias=g.displacementBias,T.wireframeLinewidth=g.wireframeLinewidth,T.linewidth=g.linewidth,S.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let N=t.properties.get(T);N.light=S}return T}function w(b,g,S,L,T,C){if(b.visible===!1)return;if(b.layers.test(T)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&C===Ra)&&(!b.frustumCulled||b.intersectsFrustum(i))){b.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,b.matrixWorld);let U=e.update(b),z=b.material;if(Array.isArray(z)){let $=U.groups;for(let H=0,K=$.length;H<K;H++){let W=$[H],Q=z[W.materialIndex];if(Q&&Q.visible){let xe=E(b,Q,L,C);b.onBeforeShadow(t,b,g,S,U,xe,W),t.renderBufferDirect(S,null,U,xe,b,W),b.onAfterShadow(t,b,g,S,U,xe,W)}}}else if(z.visible){let $=E(b,z,L,C);b.onBeforeShadow(t,b,g,S,U,$,null),t.renderBufferDirect(S,null,U,$,b,null),b.onAfterShadow(t,b,g,S,U,$,null)}}let P=b.children;for(let U=0,z=P.length;U<z;U++)w(P[U],g,S,L,T,C)}function A(b){b.target.removeEventListener("dispose",A);for(let S in c){let L=c[S],T=b.target.uuid;T in L&&(L[T].dispose(),delete L[T])}}}function M3(t,e){function n(){let I=!1,X=new St,te=null,ie=new St(0,0,0,0);return{setMask:function(ue){te!==ue&&!I&&(t.colorMask(ue,ue,ue,ue),te=ue)},setLocked:function(ue){I=ue},setClear:function(ue,de,ke,ne,je){je===!0&&(ue*=ne,de*=ne,ke*=ne),X.set(ue,de,ke,ne),ie.equals(X)===!1&&(t.clearColor(ue,de,ke,ne),ie.copy(X))},reset:function(){I=!1,te=null,ie.set(-1,0,0,0)}}}function i(){let I=!1,X=!1,te=null,ie=null,ue=null;return{setReversed:function(de){if(X!==de){let ke=e.get("EXT_clip_control");de?ke.clipControlEXT(ke.LOWER_LEFT_EXT,ke.ZERO_TO_ONE_EXT):ke.clipControlEXT(ke.LOWER_LEFT_EXT,ke.NEGATIVE_ONE_TO_ONE_EXT),X=de;let ne=ue;ue=null,this.setClear(ne)}},getReversed:function(){return X},setTest:function(de){de?ge(t.DEPTH_TEST):Ye(t.DEPTH_TEST)},setMask:function(de){te!==de&&!I&&(t.depthMask(de),te=de)},setFunc:function(de){if(X&&(de=Q0[de]),ie!==de){switch(de){case pc:t.depthFunc(t.NEVER);break;case mc:t.depthFunc(t.ALWAYS);break;case gc:t.depthFunc(t.LESS);break;case xa:t.depthFunc(t.LEQUAL);break;case _c:t.depthFunc(t.EQUAL);break;case vc:t.depthFunc(t.GEQUAL);break;case xc:t.depthFunc(t.GREATER);break;case yc:t.depthFunc(t.NOTEQUAL);break;default:t.depthFunc(t.LEQUAL)}ie=de}},setLocked:function(de){I=de},setClear:function(de){ue!==de&&(ue=de,X&&(de=1-de),t.clearDepth(de))},reset:function(){I=!1,te=null,ie=null,ue=null,X=!1}}}function s(){let I=!1,X=null,te=null,ie=null,ue=null,de=null,ke=null,ne=null,je=null;return{setTest:function(Ce){I||(Ce?ge(t.STENCIL_TEST):Ye(t.STENCIL_TEST))},setMask:function(Ce){X!==Ce&&!I&&(t.stencilMask(Ce),X=Ce)},setFunc:function(Ce,fe,Ke){(te!==Ce||ie!==fe||ue!==Ke)&&(t.stencilFunc(Ce,fe,Ke),te=Ce,ie=fe,ue=Ke)},setOp:function(Ce,fe,Ke){(de!==Ce||ke!==fe||ne!==Ke)&&(t.stencilOp(Ce,fe,Ke),de=Ce,ke=fe,ne=Ke)},setLocked:function(Ce){I=Ce},setClear:function(Ce){je!==Ce&&(t.clearStencil(Ce),je=Ce)},reset:function(){I=!1,X=null,te=null,ie=null,ue=null,de=null,ke=null,ne=null,je=null}}}let r=new n,a=new i,o=new s,l={},c=new WeakMap,h={},u={},d={},p=new WeakMap,_=[],v=null,f=!1,m=null,M=null,E=null,w=null,A=null,b=null,g=null,S=new Ze(0,0,0),L=0,T=!1,C=null,N=null,P=null,U=null,z=null,$=t.getParameter(t.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,K=0,W=t.getParameter(t.VERSION);W.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(W)[1]),H=K>=1):W.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),H=K>=2);let Q=null,xe={},Me=t.getParameter(t.SCISSOR_BOX),nt=t.getParameter(t.VIEWPORT),j=new St().fromArray(Me),me=new St().fromArray(nt);function we(I,X,te,ie){let ue=new Uint8Array(4),de=t.createTexture();t.bindTexture(I,de),t.texParameteri(I,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(I,t.TEXTURE_MAG_FILTER,t.NEAREST);for(let ke=0;ke<te;ke++)I===t.TEXTURE_3D||I===t.TEXTURE_2D_ARRAY?t.texImage3D(X,0,t.RGBA,1,1,ie,0,t.RGBA,t.UNSIGNED_BYTE,ue):t.texImage2D(X+ke,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,ue);return de}let Fe={};Fe[t.TEXTURE_2D]=we(t.TEXTURE_2D,t.TEXTURE_2D,1),Fe[t.TEXTURE_CUBE_MAP]=we(t.TEXTURE_CUBE_MAP,t.TEXTURE_CUBE_MAP_POSITIVE_X,6),Fe[t.TEXTURE_2D_ARRAY]=we(t.TEXTURE_2D_ARRAY,t.TEXTURE_2D_ARRAY,1,1),Fe[t.TEXTURE_3D]=we(t.TEXTURE_3D,t.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ge(t.DEPTH_TEST),a.setFunc(xa),Ct(!1),gi(Vd),ge(t.CULL_FACE),Nt(Tr);function ge(I){h[I]!==!0&&(t.enable(I),h[I]=!0)}function Ye(I){h[I]!==!1&&(t.disable(I),h[I]=!1)}function Ht(I,X){return I===t.FRAMEBUFFER?d[t.DRAW_FRAMEBUFFER]===X&&d[t.READ_FRAMEBUFFER]===X?!1:(t.bindFramebuffer(t.FRAMEBUFFER,X),d[t.DRAW_FRAMEBUFFER]=X,d[t.READ_FRAMEBUFFER]=X,!0):d[I]===X?!1:(t.bindFramebuffer(I,X),d[I]=X,!0)}function Oe(I){return I===t.FRAMEBUFFER&&(I=t.DRAW_FRAMEBUFFER),d[I]||null}function _t(I,X){let te=_,ie=!1;if(I){te=p.get(X),te===void 0&&(te=[],p.set(X,te));let ue=I.textures;if(te.length!==ue.length||te[0]!==t.COLOR_ATTACHMENT0){for(let de=0,ke=ue.length;de<ke;de++)te[de]=t.COLOR_ATTACHMENT0+de;te.length=ue.length,ie=!0}}else te[0]!==t.BACK&&(te[0]=t.BACK,ie=!0);ie&&t.drawBuffers(te)}function Rt(I){return v!==I?(t.useProgram(I),v=I,!0):!1}let it={[Er]:t.FUNC_ADD,[M0]:t.FUNC_SUBTRACT,[S0]:t.FUNC_REVERSE_SUBTRACT};it[b0]=t.MIN,it[w0]=t.MAX;let on={[T0]:t.ZERO,[E0]:t.ONE,[A0]:t.SRC_COLOR,[$d]:t.SRC_ALPHA,[D0]:t.SRC_ALPHA_SATURATE,[P0]:t.DST_COLOR,[C0]:t.DST_ALPHA,[R0]:t.ONE_MINUS_SRC_COLOR,[qd]:t.ONE_MINUS_SRC_ALPHA,[L0]:t.ONE_MINUS_DST_COLOR,[I0]:t.ONE_MINUS_DST_ALPHA,[N0]:t.CONSTANT_COLOR,[F0]:t.ONE_MINUS_CONSTANT_COLOR,[U0]:t.CONSTANT_ALPHA,[O0]:t.ONE_MINUS_CONSTANT_ALPHA};function Nt(I,X,te,ie,ue,de,ke,ne,je,Ce){if(I===Tr){f===!0&&(Ye(t.BLEND),f=!1);return}if(f===!1&&(ge(t.BLEND),f=!0),I!==y0){if(I!==m||Ce!==T){if((M!==Er||A!==Er)&&(t.blendEquation(t.FUNC_ADD),M=Er,A=Er),Ce)switch(I){case Ca:t.blendFuncSeparate(t.ONE,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);break;case Hd:t.blendFunc(t.ONE,t.ONE);break;case Wd:t.blendFuncSeparate(t.ZERO,t.ONE_MINUS_SRC_COLOR,t.ZERO,t.ONE);break;case Xd:t.blendFuncSeparate(t.DST_COLOR,t.ONE_MINUS_SRC_ALPHA,t.ZERO,t.ONE);break;default:ze("WebGLState: Invalid blending: ",I);break}else switch(I){case Ca:t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);break;case Hd:t.blendFuncSeparate(t.SRC_ALPHA,t.ONE,t.ONE,t.ONE);break;case Wd:ze("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Xd:ze("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ze("WebGLState: Invalid blending: ",I);break}E=null,w=null,b=null,g=null,S.set(0,0,0),L=0,m=I,T=Ce}return}ue=ue||X,de=de||te,ke=ke||ie,(X!==M||ue!==A)&&(t.blendEquationSeparate(it[X],it[ue]),M=X,A=ue),(te!==E||ie!==w||de!==b||ke!==g)&&(t.blendFuncSeparate(on[te],on[ie],on[de],on[ke]),E=te,w=ie,b=de,g=ke),(ne.equals(S)===!1||je!==L)&&(t.blendColor(ne.r,ne.g,ne.b,je),S.copy(ne),L=je),m=I,T=!1}function ti(I,X){I.side===Fn?Ye(t.CULL_FACE):ge(t.CULL_FACE);let te=I.side===An;X&&(te=!te),Ct(te),I.blending===Ca&&I.transparent===!1?Nt(Tr):Nt(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),r.setMask(I.colorWrite);let ie=I.stencilWrite;o.setTest(ie),ie&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),Hn(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?ge(t.SAMPLE_ALPHA_TO_COVERAGE):Ye(t.SAMPLE_ALPHA_TO_COVERAGE)}function Ct(I){C!==I&&(I?t.frontFace(t.CW):t.frontFace(t.CCW),C=I)}function gi(I){I!==_0?(ge(t.CULL_FACE),I!==N&&(I===Vd?t.cullFace(t.BACK):I===v0?t.cullFace(t.FRONT):t.cullFace(t.FRONT_AND_BACK))):Ye(t.CULL_FACE),N=I}function ln(I){I!==P&&(H&&t.lineWidth(I),P=I)}function Hn(I,X,te){I?(ge(t.POLYGON_OFFSET_FILL),(U!==X||z!==te)&&(U=X,z=te,a.getReversed()&&(X=-X,te=-te),t.polygonOffset(X,te))):Ye(t.POLYGON_OFFSET_FILL)}function ni(I){I?ge(t.SCISSOR_TEST):Ye(t.SCISSOR_TEST)}function ii(I){I===void 0&&(I=t.TEXTURE0+$-1),Q!==I&&(t.activeTexture(I),Q=I)}function F(I,X,te){te===void 0&&(Q===null?te=t.TEXTURE0+$-1:te=Q);let ie=xe[te];ie===void 0&&(ie={type:void 0,texture:void 0},xe[te]=ie),(ie.type!==I||ie.texture!==X)&&(Q!==te&&(t.activeTexture(te),Q=te),t.bindTexture(I,X||Fe[I]),ie.type=I,ie.texture=X)}function si(){let I=xe[Q];I!==void 0&&I.type!==void 0&&(t.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function It(){try{t.compressedTexImage2D(...arguments)}catch(I){ze("WebGLState:",I)}}function Pt(){try{t.compressedTexImage3D(...arguments)}catch(I){ze("WebGLState:",I)}}function oe(){try{t.texSubImage2D(...arguments)}catch(I){ze("WebGLState:",I)}}function Zt(){try{t.texSubImage3D(...arguments)}catch(I){ze("WebGLState:",I)}}function Be(){try{t.compressedTexSubImage2D(...arguments)}catch(I){ze("WebGLState:",I)}}function Xe(){try{t.compressedTexSubImage3D(...arguments)}catch(I){ze("WebGLState:",I)}}function R(){try{t.texStorage2D(...arguments)}catch(I){ze("WebGLState:",I)}}function x(){try{t.texStorage3D(...arguments)}catch(I){ze("WebGLState:",I)}}function O(){try{t.texImage2D(...arguments)}catch(I){ze("WebGLState:",I)}}function ee(){try{t.texImage3D(...arguments)}catch(I){ze("WebGLState:",I)}}function J(I){return u[I]!==void 0?u[I]:t.getParameter(I)}function re(I,X){u[I]!==X&&(t.pixelStorei(I,X),u[I]=X)}function le(I){j.equals(I)===!1&&(t.scissor(I.x,I.y,I.z,I.w),j.copy(I))}function q(I){me.equals(I)===!1&&(t.viewport(I.x,I.y,I.z,I.w),me.copy(I))}function Y(I,X){let te=c.get(X);te===void 0&&(te=new WeakMap,c.set(X,te));let ie=te.get(I);ie===void 0&&(ie=t.getUniformBlockIndex(X,I.name),t.uniformBlockBinding(X,ie,ie),te.set(I,ie))}function ae(I,X,te){let ue=c.get(X).get(I);l[ue]!==te&&(t.bindBufferBase(t.UNIFORM_BUFFER,ue,te),l[ue]=te)}function Se(){t.disable(t.BLEND),t.disable(t.CULL_FACE),t.disable(t.DEPTH_TEST),t.disable(t.POLYGON_OFFSET_FILL),t.disable(t.SCISSOR_TEST),t.disable(t.STENCIL_TEST),t.disable(t.SAMPLE_ALPHA_TO_COVERAGE),t.blendEquation(t.FUNC_ADD),t.blendFunc(t.ONE,t.ZERO),t.blendFuncSeparate(t.ONE,t.ZERO,t.ONE,t.ZERO),t.blendColor(0,0,0,0),t.colorMask(!0,!0,!0,!0),t.clearColor(0,0,0,0),t.depthMask(!0),t.depthFunc(t.LESS),a.setReversed(!1),t.clearDepth(1),t.stencilMask(4294967295),t.stencilFunc(t.ALWAYS,0,4294967295),t.stencilOp(t.KEEP,t.KEEP,t.KEEP),t.clearStencil(0),t.cullFace(t.BACK),t.frontFace(t.CCW),t.polygonOffset(0,0),t.activeTexture(t.TEXTURE0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),t.useProgram(null),t.lineWidth(1),t.scissor(0,0,t.canvas.width,t.canvas.height),t.viewport(0,0,t.canvas.width,t.canvas.height),t.pixelStorei(t.PACK_ALIGNMENT,4),t.pixelStorei(t.UNPACK_ALIGNMENT,4),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,t.BROWSER_DEFAULT_WEBGL),t.pixelStorei(t.PACK_ROW_LENGTH,0),t.pixelStorei(t.PACK_SKIP_PIXELS,0),t.pixelStorei(t.PACK_SKIP_ROWS,0),t.pixelStorei(t.UNPACK_ROW_LENGTH,0),t.pixelStorei(t.UNPACK_IMAGE_HEIGHT,0),t.pixelStorei(t.UNPACK_SKIP_PIXELS,0),t.pixelStorei(t.UNPACK_SKIP_ROWS,0),t.pixelStorei(t.UNPACK_SKIP_IMAGES,0),h={},u={},Q=null,xe={},d={},l={},p=new WeakMap,_=[],v=null,f=!1,m=null,M=null,E=null,w=null,A=null,b=null,g=null,S=new Ze(0,0,0),L=0,T=!1,C=null,N=null,P=null,U=null,z=null,j.set(0,0,t.canvas.width,t.canvas.height),me.set(0,0,t.canvas.width,t.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ge,disable:Ye,bindFramebuffer:Ht,getBoundFramebuffer:Oe,drawBuffers:_t,useProgram:Rt,setBlending:Nt,setMaterial:ti,setFlipSided:Ct,setCullFace:gi,setLineWidth:ln,setPolygonOffset:Hn,setScissorTest:ni,activeTexture:ii,bindTexture:F,unbindTexture:si,compressedTexImage2D:It,compressedTexImage3D:Pt,texImage2D:O,texImage3D:ee,pixelStorei:re,getParameter:J,updateUBOMapping:Y,uniformBlockBinding:ae,texStorage2D:R,texStorage3D:x,texSubImage2D:oe,texSubImage3D:Zt,compressedTexSubImage2D:Be,compressedTexSubImage3D:Xe,scissor:le,viewport:q,reset:Se}}function S3(t,e,n,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Je,h=new WeakMap,u=new Set,d,p=new WeakMap,_=new Set,v=new FinalizationRegistry(R=>_.delete(R)),f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(R,x){return f?new OffscreenCanvas(R,x):So("canvas")}function M(R,x,O){let ee=1,J=Xe(R);if((J.width>O||J.height>O)&&(ee=O/Math.max(J.width,J.height)),ee<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let re=Math.floor(ee*J.width),le=Math.floor(ee*J.height);d===void 0&&(d=m(re,le));let q=x?m(re,le):d;return q.width=re,q.height=le,q.getContext("2d").drawImage(R,0,0,re,le),Ve("WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+re+"x"+le+")."),q}else return"data"in R&&Ve("WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+")."),R;return R}function E(R){return R.type===Jn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:R.generateMipmaps}function w(R){t.generateMipmap(R)}function A(R){return R.isWebGLCubeRenderTarget?t.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?t.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?t.TEXTURE_2D_ARRAY:t.TEXTURE_2D}function b(R,x,O,ee,J,re=!1){if(R!==null){if(t[R]!==void 0)return t[R];Ve("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let le;ee&&(le=e.get("EXT_texture_norm16"),le||Ve("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let q=x;if(x===t.RED&&(O===t.FLOAT&&(q=t.R32F),O===t.HALF_FLOAT&&(q=t.R16F),O===t.UNSIGNED_BYTE&&(q=t.R8),O===t.UNSIGNED_SHORT&&le&&(q=le.R16_EXT),O===t.SHORT&&le&&(q=le.R16_SNORM_EXT)),x===t.RED_INTEGER&&(O===t.UNSIGNED_BYTE&&(q=t.R8UI),O===t.UNSIGNED_SHORT&&(q=t.R16UI),O===t.UNSIGNED_INT&&(q=t.R32UI),O===t.BYTE&&(q=t.R8I),O===t.SHORT&&(q=t.R16I),O===t.INT&&(q=t.R32I)),x===t.RG&&(O===t.FLOAT&&(q=t.RG32F),O===t.HALF_FLOAT&&(q=t.RG16F),O===t.UNSIGNED_BYTE&&(q=t.RG8),O===t.UNSIGNED_SHORT&&le&&(q=le.RG16_EXT),O===t.SHORT&&le&&(q=le.RG16_SNORM_EXT)),x===t.RG_INTEGER&&(O===t.UNSIGNED_BYTE&&(q=t.RG8UI),O===t.UNSIGNED_SHORT&&(q=t.RG16UI),O===t.UNSIGNED_INT&&(q=t.RG32UI),O===t.BYTE&&(q=t.RG8I),O===t.SHORT&&(q=t.RG16I),O===t.INT&&(q=t.RG32I)),x===t.RGB_INTEGER&&(O===t.UNSIGNED_BYTE&&(q=t.RGB8UI),O===t.UNSIGNED_SHORT&&(q=t.RGB16UI),O===t.UNSIGNED_INT&&(q=t.RGB32UI),O===t.BYTE&&(q=t.RGB8I),O===t.SHORT&&(q=t.RGB16I),O===t.INT&&(q=t.RGB32I)),x===t.RGBA_INTEGER&&(O===t.UNSIGNED_BYTE&&(q=t.RGBA8UI),O===t.UNSIGNED_SHORT&&(q=t.RGBA16UI),O===t.UNSIGNED_INT&&(q=t.RGBA32UI),O===t.BYTE&&(q=t.RGBA8I),O===t.SHORT&&(q=t.RGBA16I),O===t.INT&&(q=t.RGBA32I)),x===t.RGB&&(O===t.UNSIGNED_SHORT&&le&&(q=le.RGB16_EXT),O===t.SHORT&&le&&(q=le.RGB16_SNORM_EXT),O===t.UNSIGNED_INT_5_9_9_9_REV&&(q=t.RGB9_E5),O===t.UNSIGNED_INT_10F_11F_11F_REV&&(q=t.R11F_G11F_B10F)),x===t.RGBA){let Y=re?Mo:rt.getTransfer(J);O===t.FLOAT&&(q=t.RGBA32F),O===t.HALF_FLOAT&&(q=t.RGBA16F),O===t.UNSIGNED_BYTE&&(q=Y===mt?t.SRGB8_ALPHA8:t.RGBA8),O===t.UNSIGNED_SHORT&&le&&(q=le.RGBA16_EXT),O===t.SHORT&&le&&(q=le.RGBA16_SNORM_EXT),O===t.UNSIGNED_SHORT_4_4_4_4&&(q=t.RGBA4),O===t.UNSIGNED_SHORT_5_5_5_1&&(q=t.RGB5_A1)}return(q===t.R16F||q===t.R32F||q===t.RG16F||q===t.RG32F||q===t.RGBA16F||q===t.RGBA32F)&&e.get("EXT_color_buffer_float"),q}function g(R,x){let O;return R?x===null||x===Ti||x===Rr?O=t.DEPTH24_STENCIL8:x===Jn?O=t.DEPTH32F_STENCIL8:x===Ia&&(O=t.DEPTH24_STENCIL8,Ve("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Ti||x===Rr?O=t.DEPTH_COMPONENT24:x===Jn?O=t.DEPTH_COMPONENT32F:x===Ia&&(O=t.DEPTH_COMPONENT16),O}function S(R,x){return E(R)===!0||R.isFramebufferTexture&&R.minFilter!==Dt&&R.minFilter!==Tn?Math.log2(Math.max(x.width,x.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?x.mipmaps.length:1}function L(R){let x=new WeakRef(R);i.get(R).__ref=x,_.add(x),v.register(R,x,x)}function T(R){let x=i.get(R).__ref;x!==void 0&&(_.delete(x),v.unregister(x))}function C(R){P(R.target)}function N(R){U(R.target)}function P(R){R.removeEventListener("dispose",C),T(R),$(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&u.delete(R)}function U(R){R.removeEventListener("dispose",N),T(R),K(R)}function z(){for(let R of _){let x=R.deref();x!==void 0&&(x.isRenderTarget===!0?U(x):P(x))}_.clear(),u.clear()}function $(R){let x=i.get(R);if(x.__webglInit===void 0)return;let O=R.source,ee=p.get(O);if(ee){let J=ee[x.__cacheKey];J.usedTimes--,J.usedTimes===0&&H(R),Object.keys(ee).length===0&&p.delete(O)}i.remove(R)}function H(R){let x=i.get(R);t.deleteTexture(x.__webglTexture);let O=R.source,ee=p.get(O);delete ee[x.__cacheKey],a.memory.textures--}function K(R){let x=i.get(R);x.__depthDisposeCallback&&x.__depthDisposeCallback();let O=R.depthTexture;if(O&&O.renderTarget===R&&P(O),R.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(x.__webglFramebuffer[J]))for(let re=0;re<x.__webglFramebuffer[J].length;re++)t.deleteFramebuffer(x.__webglFramebuffer[J][re]);else t.deleteFramebuffer(x.__webglFramebuffer[J]);x.__webglDepthbuffer&&t.deleteRenderbuffer(x.__webglDepthbuffer[J])}else{if(Array.isArray(x.__webglFramebuffer))for(let J=0;J<x.__webglFramebuffer.length;J++)t.deleteFramebuffer(x.__webglFramebuffer[J]);else t.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&t.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&t.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let J=0;J<x.__webglColorRenderbuffer.length;J++)x.__webglColorRenderbuffer[J]&&t.deleteRenderbuffer(x.__webglColorRenderbuffer[J]);x.__webglDepthRenderbuffer&&t.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let ee=R.textures;for(let J=0,re=ee.length;J<re;J++){let le=i.get(ee[J]);le.__webglTexture&&(t.deleteTexture(le.__webglTexture),a.memory.textures--),i.remove(ee[J])}i.remove(R)}let W=0;function Q(){W=0}function xe(){return W}function Me(R){W=R}function nt(){let R=W;return R>=s.maxTextures&&Ve("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,R}function j(R){let x=[];return x.push(R.wrapS),x.push(R.wrapT),x.push(R.wrapR||0),x.push(R.magFilter),x.push(R.minFilter),x.push(R.anisotropy),x.push(R.internalFormat),x.push(R.format),x.push(R.type),x.push(R.generateMipmaps),x.push(R.mipmapsAutoUpdate),x.push(R.premultiplyAlpha),x.push(R.flipY),x.push(R.unpackAlignment),x.push(R.colorSpace),x.join()}function me(R,x){let O=i.get(R);if(R.isVideoTexture&&Zt(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&O.__version!==R.version){let ee=R.image;if(ee===null)Ve("WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)Ve("WebGLRenderer: Texture marked for update but image is incomplete");else{Nt(O,R,x);return}}else R.isExternalTexture&&(O.__webglTexture=R.sourceTexture?R.sourceTexture:null);n.bindTexture(t.TEXTURE_2D,O.__webglTexture,t.TEXTURE0+x)}function we(R,x){let O=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&O.__version!==R.version){Nt(O,R,x);return}else R.isExternalTexture&&(O.__webglTexture=R.sourceTexture?R.sourceTexture:null);n.bindTexture(t.TEXTURE_2D_ARRAY,O.__webglTexture,t.TEXTURE0+x)}function Fe(R,x){let O=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&O.__version!==R.version){Nt(O,R,x);return}n.bindTexture(t.TEXTURE_3D,O.__webglTexture,t.TEXTURE0+x)}function ge(R,x){let O=i.get(R);if(R.version>0&&O.__version!==R.version){ti(O,R,x);return}n.bindTexture(t.TEXTURE_CUBE_MAP,O.__webglTexture,t.TEXTURE0+x)}let Ye={[ya]:t.REPEAT,[zi]:t.CLAMP_TO_EDGE,[Mc]:t.MIRRORED_REPEAT},Ht={[Dt]:t.NEAREST,[Xc]:t.NEAREST_MIPMAP_NEAREST,[nf]:t.NEAREST_MIPMAP_LINEAR,[Tn]:t.LINEAR,[z0]:t.LINEAR_MIPMAP_NEAREST,[Ar]:t.LINEAR_MIPMAP_LINEAR},Oe={[W0]:t.NEVER,[df]:t.ALWAYS,[X0]:t.LESS,[hf]:t.LEQUAL,[$0]:t.EQUAL,[uf]:t.GEQUAL,[q0]:t.GREATER,[Y0]:t.NOTEQUAL};function _t(R,x){let O=x.magFilter,ee=x.minFilter;if(x.type===Jn&&x.format!==Vi&&x.format!==Ji&&e.has("OES_texture_float_linear")===!1&&((O!==Dt||ee!==Dt&&ee!==Xc)&&Gi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),O=Dt,ee=ee!==Dt&&ee!==Tn&&x.mipmaps.length>0?Xc:Dt),t.texParameteri(R,t.TEXTURE_WRAP_S,Ye[x.wrapS]),t.texParameteri(R,t.TEXTURE_WRAP_T,Ye[x.wrapT]),(R===t.TEXTURE_3D||R===t.TEXTURE_2D_ARRAY)&&t.texParameteri(R,t.TEXTURE_WRAP_R,Ye[x.wrapR]),t.texParameteri(R,t.TEXTURE_MAG_FILTER,Ht[O]),t.texParameteri(R,t.TEXTURE_MIN_FILTER,Ht[ee]),x.compareFunction&&(t.texParameteri(R,t.TEXTURE_COMPARE_MODE,t.COMPARE_REF_TO_TEXTURE),t.texParameteri(R,t.TEXTURE_COMPARE_FUNC,Oe[x.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===Dt||x.minFilter!==nf&&x.minFilter!==Ar||x.type===Jn&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||i.get(x).__currentAnisotropy){let J=e.get("EXT_texture_filter_anisotropic");t.texParameterf(R,J.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),i.get(x).__currentAnisotropy=x.anisotropy}}}function Rt(R,x){let O=!1;R.__webglInit===void 0&&(R.__webglInit=!0,x.addEventListener("dispose",C),L(x));let ee=x.source,J=p.get(ee);J===void 0&&(J={},p.set(ee,J));let re=j(x);if(re!==R.__cacheKey){J[re]===void 0&&(J[re]={texture:t.createTexture(),usedTimes:0},a.memory.textures++,O=!0),J[re].usedTimes++;let le=J[R.__cacheKey];le!==void 0&&(J[R.__cacheKey].usedTimes--,le.usedTimes===0&&H(x)),R.__cacheKey=re,R.__webglTexture=J[re].texture}return O}function it(R,x,O){return Math.floor(Math.floor(R/O)/x)}function on(R,x,O,ee){let re=R.updateRanges;if(re.length===0)n.texSubImage2D(t.TEXTURE_2D,0,0,0,x.width,x.height,O,ee,x.data);else{re.sort((Se,I)=>Se.start-I.start);let le=0;for(let Se=1;Se<re.length;Se++){let I=re[le],X=re[Se],te=I.start+I.count,ie=it(X.start,x.width,4),ue=it(I.start,x.width,4);X.start<=te+1&&ie===ue&&it(X.start+X.count-1,x.width,4)===ie?I.count=Math.max(I.count,X.start+X.count-I.start):(++le,re[le]=X)}re.length=le+1;let q=n.getParameter(t.UNPACK_ROW_LENGTH),Y=n.getParameter(t.UNPACK_SKIP_PIXELS),ae=n.getParameter(t.UNPACK_SKIP_ROWS);n.pixelStorei(t.UNPACK_ROW_LENGTH,x.width);for(let Se=0,I=re.length;Se<I;Se++){let X=re[Se],te=Math.floor(X.start/4),ie=Math.ceil(X.count/4),ue=te%x.width,de=Math.floor(te/x.width),ke=ie,ne=1;n.pixelStorei(t.UNPACK_SKIP_PIXELS,ue),n.pixelStorei(t.UNPACK_SKIP_ROWS,de),n.texSubImage2D(t.TEXTURE_2D,0,ue,de,ke,ne,O,ee,x.data)}R.clearUpdateRanges(),n.pixelStorei(t.UNPACK_ROW_LENGTH,q),n.pixelStorei(t.UNPACK_SKIP_PIXELS,Y),n.pixelStorei(t.UNPACK_SKIP_ROWS,ae)}}function Nt(R,x,O){let ee=t.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(ee=t.TEXTURE_2D_ARRAY),x.isData3DTexture&&(ee=t.TEXTURE_3D);let J=Rt(R,x),re=x.source;n.bindTexture(ee,R.__webglTexture,t.TEXTURE0+O);let le=i.get(re);if(re.version!==le.__version||J===!0){if(n.activeTexture(t.TEXTURE0+O),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){let ne=rt.getPrimaries(rt.workingColorSpace),je=x.colorSpace===Ss?null:rt.getPrimaries(x.colorSpace),Ce=x.colorSpace===Ss||ne===je?t.NONE:t.BROWSER_DEFAULT_WEBGL;n.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,x.flipY),n.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),n.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ce)}n.pixelStorei(t.UNPACK_ALIGNMENT,x.unpackAlignment);let Y=M(x.image,!1,s.maxTextureSize);Y=Be(x,Y);let ae=r.convert(x.format,x.colorSpace),Se=r.convert(x.type),I=b(x.internalFormat,ae,Se,x.normalized,x.colorSpace,x.isVideoTexture);_t(ee,x);let X,te=x.mipmaps,ie=x.isVideoTexture!==!0,ue=le.__version===void 0||J===!0,de=re.dataReady,ke=S(x,Y);if(x.isDepthTexture)I=g(x.format===Ji,x.type),ue&&(ie?n.texStorage2D(t.TEXTURE_2D,1,I,Y.width,Y.height):n.texImage2D(t.TEXTURE_2D,0,I,Y.width,Y.height,0,ae,Se,null));else if(x.isDataTexture)if(te.length>0){ie&&ue&&n.texStorage2D(t.TEXTURE_2D,ke,I,te[0].width,te[0].height);for(let ne=0,je=te.length;ne<je;ne++)X=te[ne],ie?de&&n.texSubImage2D(t.TEXTURE_2D,ne,0,0,X.width,X.height,ae,Se,X.data):n.texImage2D(t.TEXTURE_2D,ne,I,X.width,X.height,0,ae,Se,X.data);x.generateMipmaps=!1}else ie?(ue&&n.texStorage2D(t.TEXTURE_2D,ke,I,Y.width,Y.height),de&&on(x,Y,ae,Se)):n.texImage2D(t.TEXTURE_2D,0,I,Y.width,Y.height,0,ae,Se,Y.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){ie&&ue&&n.texStorage3D(t.TEXTURE_2D_ARRAY,ke,I,te[0].width,te[0].height,Y.depth);for(let ne=0,je=te.length;ne<je;ne++)if(X=te[ne],x.format!==Ai)if(ae!==null)if(ie){if(de)if(x.layerUpdates.size>0){let Ce=xf(X.width,X.height,x.format,x.type);for(let fe of x.layerUpdates){let Ke=X.data.subarray(fe*Ce/X.data.BYTES_PER_ELEMENT,(fe+1)*Ce/X.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,ne,0,0,fe,X.width,X.height,1,ae,Ke)}}else n.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,ne,0,0,0,X.width,X.height,Y.depth,ae,X.data)}else n.compressedTexImage3D(t.TEXTURE_2D_ARRAY,ne,I,X.width,X.height,Y.depth,0,X.data,0,0);else Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ie?de&&n.texSubImage3D(t.TEXTURE_2D_ARRAY,ne,0,0,0,X.width,X.height,Y.depth,ae,Se,X.data):n.texImage3D(t.TEXTURE_2D_ARRAY,ne,I,X.width,X.height,Y.depth,0,ae,Se,X.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{ie&&ue&&n.texStorage2D(t.TEXTURE_2D,ke,I,te[0].width,te[0].height);for(let ne=0,je=te.length;ne<je;ne++)X=te[ne],x.format!==Ai?ae!==null?ie?de&&n.compressedTexSubImage2D(t.TEXTURE_2D,ne,0,0,X.width,X.height,ae,X.data):n.compressedTexImage2D(t.TEXTURE_2D,ne,I,X.width,X.height,0,X.data):Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ie?de&&n.texSubImage2D(t.TEXTURE_2D,ne,0,0,X.width,X.height,ae,Se,X.data):n.texImage2D(t.TEXTURE_2D,ne,I,X.width,X.height,0,ae,Se,X.data)}else if(x.isDataArrayTexture)if(ie){if(ue&&n.texStorage3D(t.TEXTURE_2D_ARRAY,ke,I,Y.width,Y.height,Y.depth),de)if(x.layerUpdates.size>0){let ne=xf(Y.width,Y.height,x.format,x.type);for(let je of x.layerUpdates){let Ce=Y.data.subarray(je*ne/Y.data.BYTES_PER_ELEMENT,(je+1)*ne/Y.data.BYTES_PER_ELEMENT);n.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,je,Y.width,Y.height,1,ae,Se,Ce)}x.clearLayerUpdates()}else n.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,0,Y.width,Y.height,Y.depth,ae,Se,Y.data)}else n.texImage3D(t.TEXTURE_2D_ARRAY,0,I,Y.width,Y.height,Y.depth,0,ae,Se,Y.data);else if(x.isData3DTexture)ie?(ue&&n.texStorage3D(t.TEXTURE_3D,ke,I,Y.width,Y.height,Y.depth),de&&n.texSubImage3D(t.TEXTURE_3D,0,0,0,0,Y.width,Y.height,Y.depth,ae,Se,Y.data)):n.texImage3D(t.TEXTURE_3D,0,I,Y.width,Y.height,Y.depth,0,ae,Se,Y.data);else if(x.isFramebufferTexture){if(ue)if(ie)n.texStorage2D(t.TEXTURE_2D,ke,I,Y.width,Y.height);else{let ne=Y.width,je=Y.height;for(let Ce=0;Ce<ke;Ce++)n.texImage2D(t.TEXTURE_2D,Ce,I,ne,je,0,ae,Se,null),ne>>=1,je>>=1}}else if(x.isHTMLTexture){if(typeof t.texElementSubImage2D=="function"){let ne=t.canvas;if(ne.getAttribute("content")!=="drawable"&&ne.setAttribute("content","drawable"),Y.hasAttribute("drawable")||Y.setAttribute("drawable",""),Y.parentNode!==ne){ne.appendChild(Y),u.add(x),ne.onpaint=Ke=>{let Wt=Ke.changedElements;for(let _i of u)Wt.includes(_i.image)&&(_i.needsUpdate=!0)},ne.requestPaint();return}let je;try{je=ne.getElementImageDefaultSize(Y)}catch(Ke){if(Ke.name!=="InvalidStateError")throw Ke;ne.requestPaint();return}let Ce=Math.ceil(je.width),fe=Math.ceil(je.height);if(Ce===0||fe===0)return;(ue||R.__width!==Ce||R.__height!==fe)&&(n.texImage2D(t.TEXTURE_2D,0,t.RGBA8,Ce,fe,0,t.RGBA,t.UNSIGNED_BYTE,null),R.__width=Ce,R.__height=fe),t.texElementSubImage2D(t.TEXTURE_2D,0,0,0,Y,{width:Ce,height:fe}),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE)}}else if(te.length>0){if(ie&&ue){let ne=Xe(te[0]);n.texStorage2D(t.TEXTURE_2D,ke,I,ne.width,ne.height)}for(let ne=0,je=te.length;ne<je;ne++)X=te[ne],ie?de&&n.texSubImage2D(t.TEXTURE_2D,ne,0,0,ae,Se,X):n.texImage2D(t.TEXTURE_2D,ne,I,ae,Se,X);x.generateMipmaps=!1}else if(ie){if(ue){let ne=Xe(Y);n.texStorage2D(t.TEXTURE_2D,ke,I,ne.width,ne.height)}de&&n.texSubImage2D(t.TEXTURE_2D,0,0,0,ae,Se,Y)}else n.texImage2D(t.TEXTURE_2D,0,I,ae,Se,Y);E(x)&&x.mipmapsAutoUpdate===!0&&w(ee),le.__version=re.version,x.onUpdate&&x.onUpdate(x)}R.__version=x.version}function ti(R,x,O){if(x.image.length!==6)return;let ee=Rt(R,x),J=x.source;n.bindTexture(t.TEXTURE_CUBE_MAP,R.__webglTexture,t.TEXTURE0+O);let re=i.get(J);if(J.version!==re.__version||ee===!0){n.activeTexture(t.TEXTURE0+O);let le=rt.getPrimaries(rt.workingColorSpace),q=x.colorSpace===Ss?null:rt.getPrimaries(x.colorSpace),Y=x.colorSpace===Ss||le===q?t.NONE:t.BROWSER_DEFAULT_WEBGL;n.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,x.flipY),n.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),n.pixelStorei(t.UNPACK_ALIGNMENT,x.unpackAlignment),n.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,Y);let ae=x.isCompressedTexture||x.image[0].isCompressedTexture,Se=x.image[0]&&x.image[0].isDataTexture,I=[];for(let fe=0;fe<6;fe++)!ae&&!Se?I[fe]=M(x.image[fe],!0,s.maxCubemapSize):I[fe]=Se?x.image[fe].image:x.image[fe],I[fe]=Be(x,I[fe]);let X=I[0],te=r.convert(x.format,x.colorSpace),ie=r.convert(x.type),ue=b(x.internalFormat,te,ie,x.normalized,x.colorSpace),de=x.isVideoTexture!==!0,ke=re.__version===void 0||ee===!0,ne=J.dataReady,je=S(x,X);_t(t.TEXTURE_CUBE_MAP,x);let Ce;if(x.isDepthTexture){if(ue=g(x.format===Ji,x.type),ke)if(de)n.texStorage2D(t.TEXTURE_CUBE_MAP,1,ue,X.width,X.height);else for(let fe=0;fe<6;fe++)n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,ue,X.width,X.height,0,te,ie,null)}else if(ae){de&&ke&&n.texStorage2D(t.TEXTURE_CUBE_MAP,je,ue,X.width,X.height);for(let fe=0;fe<6;fe++){Ce=I[fe].mipmaps;for(let Ke=0;Ke<Ce.length;Ke++){let Wt=Ce[Ke];x.format!==Ai?te!==null?de?ne&&n.compressedTexSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Ke,0,0,Wt.width,Wt.height,te,Wt.data):n.compressedTexImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Ke,ue,Wt.width,Wt.height,0,Wt.data):Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):de?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Ke,0,0,Wt.width,Wt.height,te,ie,Wt.data):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Ke,ue,Wt.width,Wt.height,0,te,ie,Wt.data)}}}else{if(Ce=x.mipmaps,de&&ke){Ce.length>0&&je++;let fe=Xe(I[0]);n.texStorage2D(t.TEXTURE_CUBE_MAP,je,ue,fe.width,fe.height)}for(let fe=0;fe<6;fe++)if(Se){de?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,0,0,I[fe].width,I[fe].height,te,ie,I[fe].data):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,ue,I[fe].width,I[fe].height,0,te,ie,I[fe].data);for(let Ke=0;Ke<Ce.length;Ke++){let _i=Ce[Ke].image[fe].image;de?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Ke+1,0,0,_i.width,_i.height,te,ie,_i.data):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Ke+1,ue,_i.width,_i.height,0,te,ie,_i.data)}}else{de?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,0,0,te,ie,I[fe]):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,ue,te,ie,I[fe]);for(let Ke=0;Ke<Ce.length;Ke++){let Wt=Ce[Ke];de?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Ke+1,0,0,te,ie,Wt.image[fe]):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Ke+1,ue,te,ie,Wt.image[fe])}}}E(x)&&x.mipmapsAutoUpdate===!0&&w(t.TEXTURE_CUBE_MAP),re.__version=J.version,x.onUpdate&&x.onUpdate(x)}R.__version=x.version}function Ct(R,x,O,ee,J,re){let le=r.convert(O.format,O.colorSpace),q=r.convert(O.type),Y=b(O.internalFormat,le,q,O.normalized,O.colorSpace),ae=i.get(x),Se=i.get(O);if(Se.__renderTarget=x,!ae.__hasExternalTextures){let I=Math.max(1,x.width>>re),X=Math.max(1,x.height>>re);J===t.TEXTURE_3D||J===t.TEXTURE_2D_ARRAY?n.texImage3D(J,re,Y,I,X,x.depth,0,le,q,null):n.texImage2D(J,re,Y,I,X,0,le,q,null)}n.bindFramebuffer(t.FRAMEBUFFER,R),oe(x)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,ee,J,Se.__webglTexture,0,Pt(x)):(J===t.TEXTURE_2D||J>=t.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=t.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&t.framebufferTexture2D(t.FRAMEBUFFER,ee,J,Se.__webglTexture,re),n.bindFramebuffer(t.FRAMEBUFFER,null)}function gi(R,x,O){if(t.bindRenderbuffer(t.RENDERBUFFER,R),x.depthBuffer){let ee=x.depthTexture,J=ee&&ee.isDepthTexture?ee.type:null,re=g(x.stencilBuffer,J),le=x.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;oe(x)?o.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,Pt(x),re,x.width,x.height):O?t.renderbufferStorageMultisample(t.RENDERBUFFER,Pt(x),re,x.width,x.height):t.renderbufferStorage(t.RENDERBUFFER,re,x.width,x.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,le,t.RENDERBUFFER,R)}else{let ee=x.textures;for(let J=0;J<ee.length;J++){let re=ee[J],le=r.convert(re.format,re.colorSpace),q=r.convert(re.type),Y=b(re.internalFormat,le,q,re.normalized,re.colorSpace);oe(x)?o.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,Pt(x),Y,x.width,x.height):O?t.renderbufferStorageMultisample(t.RENDERBUFFER,Pt(x),Y,x.width,x.height):t.renderbufferStorage(t.RENDERBUFFER,Y,x.width,x.height)}}t.bindRenderbuffer(t.RENDERBUFFER,null)}function ln(R,x,O){let ee=x.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(t.FRAMEBUFFER,R),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let J=i.get(x.depthTexture);J.__renderTarget=x;let re=ee?x.depthTexture.image[0]:x.depthTexture.image;(!J.__webglTexture||re.width!==x.width||re.height!==x.height)&&(re.width=x.width,re.height=x.height,x.depthTexture.needsUpdate=!0),ee?ge(x.depthTexture,0):me(x.depthTexture,0);let le=J.__webglTexture,q=Pt(x),Y=ee?t.TEXTURE_CUBE_MAP_POSITIVE_X+O:t.TEXTURE_2D,ae=x.depthTexture.format===Ji?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;if(x.depthTexture.format===Vi)oe(x)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,ae,Y,le,0,q):t.framebufferTexture2D(t.FRAMEBUFFER,ae,Y,le,0);else if(x.depthTexture.format===Ji)oe(x)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,ae,Y,le,0,q):t.framebufferTexture2D(t.FRAMEBUFFER,ae,Y,le,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Hn(R){let x=i.get(R),O=R.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==R.depthTexture){let ee=R.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),ee){let J=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,ee.removeEventListener("dispose",J)};ee.addEventListener("dispose",J),x.__depthDisposeCallback=J}x.__boundDepthTexture=ee}if(R.depthTexture&&!x.__autoAllocateDepthBuffer)if(O)for(let ee=0;ee<6;ee++)ln(x.__webglFramebuffer[ee],R,ee);else R.texture.mipmaps.length>0?ln(x.__webglFramebuffer[0],R,0):ln(x.__webglFramebuffer,R,0);else if(O){x.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(n.bindFramebuffer(t.FRAMEBUFFER,x.__webglFramebuffer[ee]),x.__webglDepthbuffer[ee]===void 0)x.__webglDepthbuffer[ee]=t.createRenderbuffer(),gi(x.__webglDepthbuffer[ee],R,!1);else{let J=R.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,re=x.__webglDepthbuffer[ee];t.bindRenderbuffer(t.RENDERBUFFER,re),t.framebufferRenderbuffer(t.FRAMEBUFFER,J,t.RENDERBUFFER,re)}}else if(R.texture.mipmaps.length>0?n.bindFramebuffer(t.FRAMEBUFFER,x.__webglFramebuffer[0]):n.bindFramebuffer(t.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=t.createRenderbuffer(),gi(x.__webglDepthbuffer,R,!1);else{let J=R.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,re=x.__webglDepthbuffer;t.bindRenderbuffer(t.RENDERBUFFER,re),t.framebufferRenderbuffer(t.FRAMEBUFFER,J,t.RENDERBUFFER,re)}n.bindFramebuffer(t.FRAMEBUFFER,null)}function ni(R,x,O){let ee=i.get(R);x!==void 0&&Ct(ee.__webglFramebuffer,R,R.texture,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,0),O!==void 0&&Hn(R)}function ii(R){let x=R.texture,O=i.get(R),ee=i.get(x);R.addEventListener("dispose",N),L(R);let J=R.textures,re=R.isWebGLCubeRenderTarget===!0,le=J.length>1;if(le||(ee.__webglTexture===void 0&&(ee.__webglTexture=t.createTexture()),ee.__version=x.version,a.memory.textures++),re){O.__webglFramebuffer=[];for(let q=0;q<6;q++)if(x.mipmaps.length>0){O.__webglFramebuffer[q]=[];for(let Y=0;Y<x.mipmaps.length;Y++)O.__webglFramebuffer[q][Y]=t.createFramebuffer()}else O.__webglFramebuffer[q]=t.createFramebuffer()}else{if(x.mipmaps.length>0){O.__webglFramebuffer=[];for(let q=0;q<x.mipmaps.length;q++)O.__webglFramebuffer[q]=t.createFramebuffer()}else O.__webglFramebuffer=t.createFramebuffer();if(le)for(let q=0,Y=J.length;q<Y;q++){let ae=i.get(J[q]);ae.__webglTexture===void 0&&(ae.__webglTexture=t.createTexture(),a.memory.textures++)}if(R.samples>0&&oe(R)===!1){O.__webglMultisampledFramebuffer=t.createFramebuffer(),O.__webglColorRenderbuffer=[],n.bindFramebuffer(t.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let q=0;q<J.length;q++){let Y=J[q];O.__webglColorRenderbuffer[q]=t.createRenderbuffer(),t.bindRenderbuffer(t.RENDERBUFFER,O.__webglColorRenderbuffer[q]);let ae=r.convert(Y.format,Y.colorSpace),Se=r.convert(Y.type),I=b(Y.internalFormat,ae,Se,Y.normalized,Y.colorSpace,R.isXRRenderTarget===!0),X=Pt(R);t.renderbufferStorageMultisample(t.RENDERBUFFER,X,I,R.width,R.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+q,t.RENDERBUFFER,O.__webglColorRenderbuffer[q])}t.bindRenderbuffer(t.RENDERBUFFER,null),R.depthBuffer&&(O.__webglDepthRenderbuffer=t.createRenderbuffer(),gi(O.__webglDepthRenderbuffer,R,!0)),n.bindFramebuffer(t.FRAMEBUFFER,null)}}if(re){n.bindTexture(t.TEXTURE_CUBE_MAP,ee.__webglTexture),_t(t.TEXTURE_CUBE_MAP,x);for(let q=0;q<6;q++)if(x.mipmaps.length>0)for(let Y=0;Y<x.mipmaps.length;Y++)Ct(O.__webglFramebuffer[q][Y],R,x,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+q,Y);else Ct(O.__webglFramebuffer[q],R,x,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+q,0);E(x)?w(t.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&t.texParameteri(t.TEXTURE_CUBE_MAP,t.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),n.unbindTexture()}else if(le){for(let q=0,Y=J.length;q<Y;q++){let ae=J[q],Se=i.get(ae),I=t.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(I=R.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),n.bindTexture(I,Se.__webglTexture),_t(I,ae),Ct(O.__webglFramebuffer,R,ae,t.COLOR_ATTACHMENT0+q,I,0),E(ae)&&w(I)}n.unbindTexture()}else{let q=t.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(q=R.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),n.bindTexture(q,ee.__webglTexture),_t(q,x),x.mipmaps.length>0)for(let Y=0;Y<x.mipmaps.length;Y++)Ct(O.__webglFramebuffer[Y],R,x,t.COLOR_ATTACHMENT0,q,Y);else Ct(O.__webglFramebuffer,R,x,t.COLOR_ATTACHMENT0,q,0);E(x)?w(q):x.mipmaps.length>0&&t.texParameteri(q,t.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),n.unbindTexture()}R.depthBuffer&&Hn(R)}function F(R){let x=R.textures;for(let O=0,ee=x.length;O<ee;O++){let J=x[O];if(E(J)&&J.mipmapsAutoUpdate===!0){let re=A(R),le=i.get(J).__webglTexture;n.bindTexture(re,le),w(re),n.unbindTexture()}}}let si=[];function It(R){if(R.samples>0){if(oe(R)===!1){let x=R.textures,O=R.width,ee=R.height,J=t.COLOR_BUFFER_BIT,re=R.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,le=i.get(R),q=x.length>1;if(q)for(let ae=0;ae<x.length;ae++)n.bindFramebuffer(t.FRAMEBUFFER,le.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+ae,t.RENDERBUFFER,null),n.bindFramebuffer(t.FRAMEBUFFER,le.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+ae,t.TEXTURE_2D,null,0);n.bindFramebuffer(t.READ_FRAMEBUFFER,le.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?n.bindFramebuffer(t.DRAW_FRAMEBUFFER,le.__webglFramebuffer[0]):n.bindFramebuffer(t.DRAW_FRAMEBUFFER,le.__webglFramebuffer);for(let ae=0;ae<x.length;ae++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(J|=t.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(J|=t.STENCIL_BUFFER_BIT)),q){t.framebufferRenderbuffer(t.READ_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,le.__webglColorRenderbuffer[ae]);let Se=i.get(x[ae]).__webglTexture;t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,Se,0)}t.blitFramebuffer(0,0,O,ee,0,0,O,ee,J,t.NEAREST),l===!0&&(si.length=0,si.push(t.COLOR_ATTACHMENT0+ae),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&si.push(re),t.invalidateFramebuffer(t.READ_FRAMEBUFFER,si))}if(n.bindFramebuffer(t.READ_FRAMEBUFFER,null),n.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),q)for(let ae=0;ae<x.length;ae++){n.bindFramebuffer(t.FRAMEBUFFER,le.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+ae,t.RENDERBUFFER,le.__webglColorRenderbuffer[ae]);let Se=i.get(x[ae]).__webglTexture;n.bindFramebuffer(t.FRAMEBUFFER,le.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+ae,t.TEXTURE_2D,Se,0)}n.bindFramebuffer(t.DRAW_FRAMEBUFFER,le.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let x=R.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER,[x])}}}function Pt(R){return Math.min(s.maxSamples,R.samples)}function oe(R){let x=i.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function Zt(R){let x=a.render.frame;h.get(R)!==x&&(h.set(R,x),R.update())}function Be(R,x){let O=R.colorSpace,ee=R.format,J=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||O!==yo&&O!==Ss&&(rt.getTransfer(O)===mt?(ee!==Ai||J!==Un)&&Ve("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ze("WebGLTextures: Unsupported texture color space:",O)),x}function Xe(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=nt,this.resetTextureUnits=Q,this.getTextureUnits=xe,this.setTextureUnits=Me,this.setTexture2D=me,this.setTexture2DArray=we,this.setTexture3D=Fe,this.setTextureCube=ge,this.rebindTextures=ni,this.setupRenderTarget=ii,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=It,this.setupDepthRenderbuffer=Hn,this.setupFrameBufferTexture=Ct,this.useMultisampledRTT=oe,this.dispose=z}function b3(t,e){function n(i,s=Ss){let r,a=rt.getTransfer(s);if(i===Un)return t.UNSIGNED_BYTE;if(i===qc)return t.UNSIGNED_SHORT_4_4_4_4;if(i===Yc)return t.UNSIGNED_SHORT_5_5_5_1;if(i===af)return t.UNSIGNED_INT_5_9_9_9_REV;if(i===of)return t.UNSIGNED_INT_10F_11F_11F_REV;if(i===sf)return t.BYTE;if(i===rf)return t.SHORT;if(i===Ia)return t.UNSIGNED_SHORT;if(i===$c)return t.INT;if(i===Ti)return t.UNSIGNED_INT;if(i===Jn)return t.FLOAT;if(i===Ei)return t.HALF_FLOAT;if(i===lf)return t.ALPHA;if(i===cf)return t.RGB;if(i===Ai)return t.RGBA;if(i===Vi)return t.DEPTH_COMPONENT;if(i===Ji)return t.DEPTH_STENCIL;if(i===jc)return t.RED;if(i===Jc)return t.RED_INTEGER;if(i===Qs)return t.RG;if(i===Zc)return t.RG_INTEGER;if(i===Kc)return t.RGBA_INTEGER;if(i===qo||i===Yo||i===jo||i===Jo)if(a===mt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===qo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Yo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===jo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Jo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===qo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Yo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===jo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Jo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Qc||i===eh||i===th||i===nh)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Qc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===eh)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===th)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===nh)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===ih||i===sh||i===rh||i===ah||i===oh||i===Zo||i===lh)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===ih||i===sh)return a===mt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===rh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===ah)return r.COMPRESSED_R11_EAC;if(i===oh)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Zo)return r.COMPRESSED_RG11_EAC;if(i===lh)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===ch||i===hh||i===uh||i===dh||i===fh||i===ph||i===mh||i===gh||i===_h||i===vh||i===xh||i===yh||i===Mh||i===Sh)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===ch)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===hh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===uh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===dh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===fh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===ph)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===mh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===gh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===_h)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===vh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===xh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===yh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Mh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Sh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===bh||i===wh||i===Th)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===bh)return a===mt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===wh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Th)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Eh||i===Ah||i===Ko||i===Rh)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Eh)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Ah)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Ko)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Rh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Rr?t.UNSIGNED_INT_24_8:t[i]!==void 0?t[i]:null}return{convert:n}}var w3=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,T3=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Cf=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,n){if(this.texture===null){let i=new Uo(e.texture);(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let n=e.cameras[0].viewport,i=new Yi({vertexShader:w3,fragmentShader:T3,uniforms:{depthColor:{value:this.texture},depthWidth:{value:n.z},depthHeight:{value:n.w}}});this.mesh=new lt(new $i(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},If=class extends Hi{constructor(e,n){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,p=null,_=null,v=typeof XRWebGLBinding<"u",f=new Cf,m={},M=n.getContextAttributes(),E=null,w=null,A=[],b=[],g=new Je,S=null,L=null,T=new wn;T.viewport=new St;let C=new wn;C.viewport=new St;let N=[T,C],P=new Hc,U=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let me=A[j];return me===void 0&&(me=new wa,A[j]=me),me.getTargetRaySpace()},this.getControllerGrip=function(j){let me=A[j];return me===void 0&&(me=new wa,A[j]=me),me.getGripSpace()},this.getHand=function(j){let me=A[j];return me===void 0&&(me=new wa,A[j]=me),me.getHandSpace()};function $(j){let me=b.indexOf(j.inputSource);if(me===-1)return;let we=A[me];we!==void 0&&(we.update(j.inputSource,j.frame,c||a),we.dispatchEvent({type:j.type,data:j.inputSource}))}function H(){s.removeEventListener("select",$),s.removeEventListener("selectstart",$),s.removeEventListener("selectend",$),s.removeEventListener("squeeze",$),s.removeEventListener("squeezestart",$),s.removeEventListener("squeezeend",$),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",K);for(let j=0;j<A.length;j++){let me=b[j];me!==null&&(b[j]=null,A[j].disconnect(me))}U=null,z=null,f.reset();for(let j in m)delete m[j];if(e.setRenderTarget(E),p=null,d=null,u=null,s=null,w=null,nt.stop(),i.isPresenting=!1,e.setPixelRatio(S),e.setSize(g.width,g.height,!1),L!==null){let j=L.camera;j.fov=L.fov,j.zoom=L.zoom,j.updateProjectionMatrix(),L=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,i.isPresenting===!0&&Ve("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){o=j,i.isPresenting===!0&&Ve("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(j){c=j},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(s,n)),u},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(E=e.getRenderTarget(),s.addEventListener("select",$),s.addEventListener("selectstart",$),s.addEventListener("selectend",$),s.addEventListener("squeeze",$),s.addEventListener("squeezestart",$),s.addEventListener("squeezeend",$),s.addEventListener("end",H),s.addEventListener("inputsourceschange",K),M.xrCompatible!==!0&&await n.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(g),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let we=null,Fe=null,ge=null;M.depth&&(ge=M.stencil?n.DEPTH24_STENCIL8:n.DEPTH_COMPONENT24,we=M.stencil?Ji:Vi,Fe=M.stencil?Rr:Ti);let Ye={colorFormat:n.RGBA8,depthFormat:ge,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Ye),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),w=new Yn(d.textureWidth,d.textureHeight,{format:Ai,type:Un,depthTexture:new xs(d.textureWidth,d.textureHeight,Fe,void 0,void 0,void 0,void 0,void 0,void 0,we),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let we={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,n,we),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),w=new Yn(p.framebufferWidth,p.framebufferHeight,{format:Ai,type:Un,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),nt.setContext(s),nt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};function K(j){for(let me=0;me<j.removed.length;me++){let we=j.removed[me],Fe=b.indexOf(we);Fe>=0&&(b[Fe]=null,A[Fe].disconnect(we))}for(let me=0;me<j.added.length;me++){let we=j.added[me],Fe=b.indexOf(we);if(Fe===-1){for(let Ye=0;Ye<A.length;Ye++)if(Ye>=b.length){b.push(we),Fe=Ye;break}else if(b[Ye]===null){b[Ye]=we,Fe=Ye;break}if(Fe===-1)break}let ge=A[Fe];ge&&ge.connect(we)}}function W(j,me){me===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(me.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let me=j.near,we=j.far;f.texture!==null&&(f.depthNear>0&&(me=f.depthNear),f.depthFar>0&&(we=f.depthFar)),P.near=C.near=T.near=me,P.far=C.far=T.far=we,(U!==P.near||z!==P.far)&&(s.updateRenderState({depthNear:P.near,depthFar:P.far}),U=P.near,z=P.far),P.layers.mask=j.layers.mask|6,T.layers.mask=P.layers.mask&-5,C.layers.mask=P.layers.mask&-3;let Fe=j.parent,ge=P.cameras;W(P,Fe);for(let Ye=0;Ye<ge.length;Ye++)W(ge[Ye],Fe);P.projectionMatrix.copy(T.projectionMatrix),P.projectionMatrixInverse.copy(T.projectionMatrixInverse),L===null&&j.isPerspectiveCamera&&(L={camera:j,fov:j.fov,zoom:j.zoom}),Q(j,P,Fe)};function Q(j,me,we){we===null?j.matrix.copy(me.matrixWorld):(j.matrix.copy(we.matrixWorld),j.matrix.invert(),j.matrix.multiply(me.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(me.projectionMatrix),j.projectionMatrixInverse.copy(me.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=bc*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(d===null&&p===null))return l},this.setFoveation=function(j){l=j,d!==null&&(d.fixedFoveation=j),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=j)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(P)},this.getCameraTexture=function(j){return m[j]};let xe=null;function Me(j,me){if(h=me.getViewerPose(c||a),_=me,h!==null){let we=h.views;p!==null&&(e.setRenderTargetFramebuffer(w,p.framebuffer),e.setRenderTarget(w));let Fe=!1;we.length!==P.cameras.length&&(P.cameras.length=0,Fe=!0);for(let Oe=0;Oe<we.length;Oe++){let _t=we[Oe],Rt=null;if(p!==null)Rt=p.getViewport(_t);else{let on=u.getViewSubImage(d,_t);Rt=on.viewport,Oe===0&&(e.setRenderTargetTextures(w,on.colorTexture,on.depthStencilTexture),e.setRenderTarget(w))}let it=N[Oe];it===void 0&&(it=new wn,it.layers.enable(Oe),it.viewport=new St,N[Oe]=it),it.matrix.fromArray(_t.transform.matrix),it.matrix.decompose(it.position,it.quaternion,it.scale),it.projectionMatrix.fromArray(_t.projectionMatrix),it.projectionMatrixInverse.copy(it.projectionMatrix).invert(),it.viewport.set(Rt.x,Rt.y,Rt.width,Rt.height),Oe===0&&(P.matrix.copy(it.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),Fe===!0&&P.cameras.push(it)}let ge=s.enabledFeatures;if(ge&&ge.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){u=i.getBinding();let Oe=u.getDepthInformation(we[0]);Oe&&Oe.isValid&&Oe.texture&&f.init(Oe,s.renderState)}if(ge&&ge.includes("camera-access")&&v){e.state.unbindTexture(),u=i.getBinding();for(let Oe=0;Oe<we.length;Oe++){let _t=we[Oe].camera;if(_t){let Rt=m[_t];Rt||(Rt=new Uo,m[_t]=Rt);let it=u.getCameraImage(_t);Rt.sourceTexture=it}}}}for(let we=0;we<A.length;we++){let Fe=b[we],ge=A[we];Fe!==null&&ge!==void 0&&ge.update(Fe,me,c||a)}xe&&xe(j,me),me.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:me}),_=null}let nt=new Tg;nt.setAnimationLoop(Me),this.setAnimationLoop=function(j){xe=j},this.dispose=function(){}}},E3=new yt,Fg=new We;Fg.set(-1,0,0,0,1,0,0,0,1);function A3(t,e){function n(f,m){f.matrixAutoUpdate===!0&&f.updateMatrix(),m.value.copy(f.matrix)}function i(f,m){m.color.getRGB(f.fogColor.value,gf(t)),m.isFog?(f.fogNear.value=m.near,f.fogFar.value=m.far):m.isFogExp2&&(f.fogDensity.value=m.density)}function s(f,m,M,E,w){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(f,m):m.isMeshLambertMaterial?(r(f,m),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(f,m),u(f,m)):m.isMeshPhongMaterial?(r(f,m),h(f,m),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(f,m),d(f,m),m.isMeshPhysicalMaterial&&p(f,m,w)):m.isMeshMatcapMaterial?(r(f,m),_(f,m)):m.isMeshDepthMaterial?r(f,m):m.isMeshDistanceMaterial?(r(f,m),v(f,m)):m.isMeshNormalMaterial?r(f,m):m.isLineBasicMaterial?(a(f,m),m.isLineDashedMaterial&&o(f,m)):m.isPointsMaterial?l(f,m,M,E):m.isSpriteMaterial?c(f,m):m.isShadowMaterial?(f.color.value.copy(m.color),f.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(f,m){f.opacity.value=m.opacity,m.color&&f.diffuse.value.copy(m.color),m.emissive&&f.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(f.map.value=m.map,n(m.map,f.mapTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,n(m.alphaMap,f.alphaMapTransform)),m.bumpMap&&(f.bumpMap.value=m.bumpMap,n(m.bumpMap,f.bumpMapTransform),f.bumpScale.value=m.bumpScale,m.side===An&&(f.bumpScale.value*=-1)),m.normalMap&&(f.normalMap.value=m.normalMap,n(m.normalMap,f.normalMapTransform),f.normalScale.value.copy(m.normalScale),m.side===An&&f.normalScale.value.negate()),m.displacementMap&&(f.displacementMap.value=m.displacementMap,n(m.displacementMap,f.displacementMapTransform),f.displacementScale.value=m.displacementScale,f.displacementBias.value=m.displacementBias),m.emissiveMap&&(f.emissiveMap.value=m.emissiveMap,n(m.emissiveMap,f.emissiveMapTransform)),m.specularMap&&(f.specularMap.value=m.specularMap,n(m.specularMap,f.specularMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest);let M=e.get(m),E=M.envMap,w=M.envMapRotation;E&&(f.envMap.value=E,f.envMapRotation.value.setFromMatrix4(E3.makeRotationFromEuler(w)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&f.envMapRotation.value.premultiply(Fg),f.reflectivity.value=m.reflectivity,f.ior.value=m.ior,f.refractionRatio.value=m.refractionRatio),m.lightMap&&(f.lightMap.value=m.lightMap,f.lightMapIntensity.value=m.lightMapIntensity,n(m.lightMap,f.lightMapTransform)),m.aoMap&&(f.aoMap.value=m.aoMap,f.aoMapIntensity.value=m.aoMapIntensity,n(m.aoMap,f.aoMapTransform))}function a(f,m){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,m.map&&(f.map.value=m.map,n(m.map,f.mapTransform))}function o(f,m){f.dashSize.value=m.dashSize,f.totalSize.value=m.dashSize+m.gapSize,f.scale.value=m.scale}function l(f,m,M,E){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,f.size.value=m.size*M,f.scale.value=E*.5,m.map&&(f.map.value=m.map,n(m.map,f.uvTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,n(m.alphaMap,f.alphaMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest)}function c(f,m){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,f.rotation.value=m.rotation,m.map&&(f.map.value=m.map,n(m.map,f.mapTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,n(m.alphaMap,f.alphaMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest)}function h(f,m){f.specular.value.copy(m.specular),f.shininess.value=Math.max(m.shininess,1e-4)}function u(f,m){m.gradientMap&&(f.gradientMap.value=m.gradientMap)}function d(f,m){f.metalness.value=m.metalness,m.metalnessMap&&(f.metalnessMap.value=m.metalnessMap,n(m.metalnessMap,f.metalnessMapTransform)),f.roughness.value=m.roughness,m.roughnessMap&&(f.roughnessMap.value=m.roughnessMap,n(m.roughnessMap,f.roughnessMapTransform)),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)}function p(f,m,M){f.ior.value=m.ior,m.diffuseRoughness>0&&(f.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(f.diffuseRoughnessMap.value=m.diffuseRoughnessMap,n(m.diffuseRoughnessMap,f.diffuseRoughnessMapTransform))),m.sheen>0&&(f.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),f.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(f.sheenColorMap.value=m.sheenColorMap,n(m.sheenColorMap,f.sheenColorMapTransform)),m.sheenRoughnessMap&&(f.sheenRoughnessMap.value=m.sheenRoughnessMap,n(m.sheenRoughnessMap,f.sheenRoughnessMapTransform))),m.clearcoat>0&&(f.clearcoat.value=m.clearcoat,f.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(f.clearcoatMap.value=m.clearcoatMap,n(m.clearcoatMap,f.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,n(m.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(f.clearcoatNormalMap.value=m.clearcoatNormalMap,n(m.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===An&&f.clearcoatNormalScale.value.negate())),m.dispersion>0&&(f.dispersion.value=m.dispersion),m.retroreflectivity>0&&(f.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(f.iridescence.value=m.iridescence,f.iridescenceIOR.value=m.iridescenceIOR,f.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,f.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(f.iridescenceMap.value=m.iridescenceMap,n(m.iridescenceMap,f.iridescenceMapTransform)),m.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=m.iridescenceThicknessMap,n(m.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),m.transmission>0&&(f.transmission.value=m.transmission,f.transmissionSamplerMap.value=M.texture,f.transmissionSamplerSize.value.set(M.width,M.height),m.transmissionMap&&(f.transmissionMap.value=m.transmissionMap,n(m.transmissionMap,f.transmissionMapTransform)),f.thickness.value=m.thickness,m.thicknessMap&&(f.thicknessMap.value=m.thicknessMap,n(m.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=m.attenuationDistance,f.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(f.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(f.anisotropyMap.value=m.anisotropyMap,n(m.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=m.specularIntensity,f.specularColor.value.copy(m.specularColor),m.specularColorMap&&(f.specularColorMap.value=m.specularColorMap,n(m.specularColorMap,f.specularColorMapTransform)),m.specularIntensityMap&&(f.specularIntensityMap.value=m.specularIntensityMap,n(m.specularIntensityMap,f.specularIntensityMapTransform))}function _(f,m){m.matcap&&(f.matcap.value=m.matcap)}function v(f,m){let M=e.get(m).light;f.referencePosition.value.setFromMatrixPosition(M.matrixWorld),f.nearDistance.value=M.shadow.camera.near,f.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function R3(t,e,n,i){let s={},r={};function a(M,E){let w=E.program;i.uniformBlockBinding(M,w,s[M.id])}function o(M,E){let w=s[M.id];w===void 0&&(_(M),w=l(M),s[M.id]=w,M.addEventListener("dispose",f));let A=E.program;i.updateUBOMapping(M,A);let b=e.render.frame;r[M.id]!==b&&(c(M),r[M.id]=b)}function l(M){let E=t.createBuffer(),w=M.__size,A=M.usage;return t.bindBuffer(t.UNIFORM_BUFFER,E),t.bufferData(t.UNIFORM_BUFFER,w,A),t.bindBuffer(t.UNIFORM_BUFFER,null),E}function c(M){let E=s[M.id],w=M.uniforms,A=M.__cache;t.bindBuffer(t.UNIFORM_BUFFER,E);for(let b=0,g=w.length;b<g;b++){let S=w[b];if(Array.isArray(S))for(let L=0,T=S.length;L<T;L++)h(S[L],b,L,A);else h(S,b,0,A)}t.bindBuffer(t.UNIFORM_BUFFER,null)}function h(M,E,w,A){if(d(M,E,w,A)===!0){let b=M.__offset,g=M.value;if(Array.isArray(g)){let S=0;for(let L=0;L<g.length;L++){let T=g[L],C=v(T,!0);u(T,M.__data,S),S+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else u(g,M.__data,0);t.bufferSubData(t.UNIFORM_BUFFER,b,M.__data)}}function u(M,E,w){typeof M=="number"||typeof M=="boolean"?E[w]=M:M.isMatrix3?(E[w]=M.elements[0],E[w+1]=M.elements[1],E[w+2]=M.elements[2],E[w+3]=0,E[w+4]=M.elements[3],E[w+5]=M.elements[4],E[w+6]=M.elements[5],E[w+7]=0,E[w+8]=M.elements[6],E[w+9]=M.elements[7],E[w+10]=M.elements[8],E[w+11]=0):ArrayBuffer.isView(M)?E.set(M.subarray(0,E.length-w),w):M.toArray(E,w)}function d(M,E,w,A){let b=M.value,g=E+"_"+w;if(Array.isArray(b)){A[g]===void 0&&(A[g]=[]);let S=A[g],L=!1;for(let T=0;T<b.length;T++)p(b[T],S,T)===!0&&(L=!0);return L}return p(b,A,g)}function p(M,E,w){if(E[w]===void 0)return typeof M=="number"||typeof M=="boolean"?E[w]=M:ArrayBuffer.isView(M)?E[w]=M.slice():E[w]=M.clone(),!0;{let A=E[w];if(typeof M=="number"||typeof M=="boolean"){if(A!==M)return E[w]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(A.equals(M)===!1)return A.copy(M),!0}}return!1}function _(M){let E=M.uniforms,w=0,A=16;for(let g=0,S=E.length;g<S;g++){let L=Array.isArray(E[g])?E[g]:[E[g]];for(let T=0,C=L.length;T<C;T++){let N=L[T],P=Array.isArray(N.value)?N.value:[N.value],U=Array.isArray(E[g])||Array.isArray(N.value),z=w;for(let H=0,K=P.length;H<K;H++){let W=P[H],Q=v(W,U),xe=w%A,Me=xe%Q.boundary,nt=xe+Me;w+=Me,nt!==0&&A-nt<Q.storage&&(w+=A-nt),H===0&&(z=w),w+=Q.storage}let $=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new $((w-z)/Float32Array.BYTES_PER_ELEMENT),N.__offset=z}}let b=w%A;return b>0&&(w+=A-b),M.__size=w,M.__cache={},this}function v(M,E){let w={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(w.boundary=4,w.storage=4):M.isVector2?(w.boundary=8,w.storage=8):M.isVector3||M.isColor?(w.boundary=16,w.storage=12):M.isVector4?(w.boundary=16,w.storage=16):M.isMatrix3?(w.boundary=16,w.storage=48):M.isMatrix4?(w.boundary=16,w.storage=64):M.isTexture?Ve("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(w.boundary=16,w.storage=M.byteLength):Ve("WebGLRenderer: Unsupported uniform value type.",M),E===!0&&(w.boundary=16,w.storage=Math.ceil(w.storage/16)*16),w}function f(M){let E=M.target;E.removeEventListener("dispose",f),t.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function m(){for(let M in s)t.deleteBuffer(s[M]);s={},r={}}return{bind:a,update:o,dispose:m}}var C3=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Zi=null;function I3(){return Zi===null&&(Zi=new Io(C3,16,16,Qs,Ei),Zi.name="DFG_LUT",Zi.minFilter=Tn,Zi.magFilter=Tn,Zi.wrapS=zi,Zi.wrapT=zi,Zi.generateMipmaps=!1,Zi.needsUpdate=!0),Zi}var Uh=class{constructor(e={}){let{canvas:n=J0(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:p=Un}=e;this.isWebGLRenderer=!0;let _;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=i.getContextAttributes().alpha}else _=a;let v=p,f=new Set([Kc,Zc,Jc]),m=new Set([Un,Ti,Ia,Rr,qc,Yc]),M=new Uint32Array(4),E=new Int32Array(4),w={textures:[],min:[],max:[],resolution:[],intensity:[]},A=null,b=null,g=[],S=[],L=null;this.domElement=n,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ji,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,C=!1,N=null,P=null,U=null,z=null;this._outputColorSpace=qn;let $=0,H=0,K=null,W=-1,Q=null,xe=new St,Me=new St,nt=null,j=new Ze(0),me=0,we=n.width,Fe=n.height,ge=1,Ye=null,Ht=null,Oe=new St(0,0,we,Fe),_t=new St(0,0,we,Fe),Rt=!1,it=new $s,on=new Rc,Nt=!1,ti=!1,Ct=new yt,gi=new G,ln=new St,Hn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ni=!1;function ii(){return K===null?ge:1}let F=i;function si(y,D){return n.getContext(y,D)}let It,Pt,oe,Zt,Be,Xe,R,x,O,ee,J,re,le,q,Y,ae,Se,I,X,te,ie,ue,de;try{let y={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in n&&n.setAttribute("data-engine",`three.js r${"188"}`),n.addEventListener("webglcontextlost",je,!1),n.addEventListener("webglcontextrestored",Ce,!1),n.addEventListener("webglcontextcreationerror",fe,!1),F===null){let D="webgl2";if(F=si(D,y),F===null)throw si(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ke()}catch(y){throw n.removeEventListener("webglcontextlost",je,!1),n.removeEventListener("webglcontextrestored",Ce,!1),n.removeEventListener("webglcontextcreationerror",fe,!1),ze("WebGLRenderer: "+y.message),y}function ke(){It=new GS(F),It.init(),ie=new b3(F,It),Pt=new IS(F,It,e,ie),oe=new M3(F,It),Pt.reversedDepthBuffer&&d&&oe.buffers.depth.setReversed(!0),P=F.createFramebuffer(),U=F.createFramebuffer(),z=F.createFramebuffer(),Zt=new WS(F),Be=new o3,Xe=new S3(F,It,oe,Be,Pt,ie,Zt),R=new zS(T),x=new Hy(F),ue=new RS(F,x),O=new VS(F,x,Zt,ue),ee=new $S(F,O,x,ue,Zt),I=new XS(F,Pt,Xe),Y=new PS(Be),J=new a3(T,R,It,Pt,ue,Y),re=new A3(T,Be),le=new c3,q=new m3(It),Se=new AS(T,R,oe,ee,_,l),ae=new y3(T,ee,Pt),de=new R3(F,Zt,Pt,oe),X=new CS(F,It,Zt),te=new HS(F,It,Zt),Zt.programs=J.programs,T.capabilities=Pt,T.extensions=It,T.properties=Be,T.renderLists=le,T.shadowMap=ae,T.state=oe,T.info=Zt}v!==Un&&(L=new YS(v,n.width,n.height,o,s,r));let ne=new If(T,F);this.xr=ne,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let y=It.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){let y=It.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return ge},this.setPixelRatio=function(y){y===void 0||y===ge||(ge=y,this.setSize(we,Fe,!1))},this.getSize=function(y){return y.set(we,Fe)},this.setSize=function(y,D,V=!0){if(ne.isPresenting){Ve("WebGLRenderer: Can't change size while VR device is presenting.");return}we=y,Fe=D,n.width=Math.floor(y*ge),n.height=Math.floor(D*ge),V===!0&&(n.style.width=y+"px",n.style.height=D+"px"),L!==null&&L.setSize(n.width,n.height),this.setViewport(0,0,y,D)},this.getDrawingBufferSize=function(y){return y.set(we*ge,Fe*ge).floor()},this.setDrawingBufferSize=function(y,D,V){we=y,Fe=D,ge=V,n.width=Math.floor(y*V),n.height=Math.floor(D*V),L!==null&&L.setSize(n.width,n.height),this.setViewport(0,0,y,D)},this.setEffects=function(y){if(v===Un){ze("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(y){for(let D=0;D<y.length;D++)if(y[D].isOutputPass===!0){Ve("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}L.setEffects(y||[])},this.getCurrentViewport=function(y){return y.copy(xe)},this.getViewport=function(y){return y.copy(Oe)},this.setViewport=function(y,D,V,B){y.isVector4?Oe.set(y.x,y.y,y.z,y.w):Oe.set(y,D,V,B),oe.viewport(xe.copy(Oe).multiplyScalar(ii()).round())},this.getScissor=function(y){return y.copy(_t)},this.setScissor=function(y,D,V,B){y.isVector4?_t.set(y.x,y.y,y.z,y.w):_t.set(y,D,V,B),oe.scissor(Me.copy(_t).multiplyScalar(ii()).round())},this.getScissorTest=function(){return Rt},this.setScissorTest=function(y){oe.setScissorTest(Rt=y)},this.setOpaqueSort=function(y){Ye=y},this.setTransparentSort=function(y){Ht=y},this.getClearColor=function(y){return y.copy(Se.getClearColor())},this.setClearColor=function(){Se.setClearColor(...arguments)},this.getClearAlpha=function(){return Se.getClearAlpha()},this.setClearAlpha=function(){Se.setClearAlpha(...arguments)},this.clear=function(y=!0,D=!0,V=!0){let B=0;if(y){let k=!1;if(K!==null){let ce=K.texture.format;k=f.has(ce)}if(k){let ce=K.texture.type,Te=m.has(ce),he=Se.getClearColor(),ve=Se.getClearAlpha(),De=he.r,Ge=he.g,st=he.b;Te?(M[0]=De,M[1]=Ge,M[2]=st,M[3]=ve,F.clearBufferuiv(F.COLOR,0,M)):(E[0]=De,E[1]=Ge,E[2]=st,E[3]=ve,F.clearBufferiv(F.COLOR,0,E))}else B|=F.COLOR_BUFFER_BIT}D&&(B|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),V&&(B|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B!==0&&F.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(y){y.setRenderer(this),N=y},this.dispose=function(){n.removeEventListener("webglcontextlost",je,!1),n.removeEventListener("webglcontextrestored",Ce,!1),n.removeEventListener("webglcontextcreationerror",fe,!1),L!==null&&L.dispose(),Se.dispose(),le.dispose(),q.dispose(),Xe.dispose(),Be.dispose(),R.dispose(),ee.dispose(),O.dispose(),ue.dispose(),de.dispose(),J.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",Cm),ne.removeEventListener("sessionend",Im),mr.stop()};function je(y){y.preventDefault(),pf("WebGLRenderer: Context Lost."),C=!0}function Ce(){pf("WebGLRenderer: Context Restored."),C=!1;let y=Zt.autoReset,D=ae.enabled,V=ae.autoUpdate,B=ae.needsUpdate,k=ae.type;ke(),Zt.autoReset=y,ae.enabled=D,ae.autoUpdate=V,ae.needsUpdate=B,ae.type=k}function fe(y){ze("WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function Ke(y){let D=y.target;D.removeEventListener("dispose",Ke),Wt(D)}function Wt(y){_i(y),Be.remove(y)}function _i(y){let D=Be.get(y).programs;D!==void 0&&(D.forEach(function(V){J.releaseProgram(V)}),(y.isShaderMaterial||y.isNodeMaterial)&&J.releaseShaderCache(y))}this.renderBufferDirect=function(y,D,V,B,k,ce){D===null&&(D=Hn);let Te=k.isMesh&&k.matrixWorld.determinantAffine()<0,he=qx(y,D,V,B,k);oe.setMaterial(B,Te);let ve=V.index,De=1;if(B.wireframe===!0){if(ve=O.getWireframeAttribute(V),ve===void 0)return;De=2}let Ge=V.drawRange,st=V.attributes.position,Re=Ge.start*De,tt=(Ge.start+Ge.count)*De;ce!==null&&(Re=Math.max(Re,ce.start*De),tt=Math.min(tt,(ce.start+ce.count)*De)),ve!==null?(Re=Math.max(Re,0),tt=Math.min(tt,ve.count)):st!=null&&(Re=Math.max(Re,0),tt=Math.min(tt,st.count));let Ft=tt-Re;if(Ft<0||Ft===1/0)return;ue.setup(k,B,he,V,ve);let Mt,xt=X;if(ve!==null&&(Mt=x.get(ve),xt=te,xt.setIndex(Mt)),k.isMesh)B.wireframe===!0?(oe.setLineWidth(B.wireframeLinewidth*ii()),xt.setMode(F.LINES)):xt.setMode(F.TRIANGLES);else if(k.isLine){let pn=B.linewidth;pn===void 0&&(pn=1),oe.setLineWidth(pn*ii()),k.isLineSegments?xt.setMode(F.LINES):k.isLineLoop?xt.setMode(F.LINE_LOOP):xt.setMode(F.LINE_STRIP)}else k.isPoints?xt.setMode(F.POINTS):k.isSprite&&xt.setMode(F.TRIANGLES);if(k.isBatchedMesh)if(It.get("WEBGL_multi_draw"))xt.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{let pn=k._multiDrawStarts,Ee=k._multiDrawCounts,bn=k._multiDrawCount,dt=ve?x.get(ve).bytesPerElement:1,gr=Be.get(B).currentProgram.getUniforms();for(let mn=0;mn<bn;mn++)gr.setValue(F,"_gl_DrawID",mn),xt.render(pn[mn]/dt,Ee[mn])}else if(k.isInstancedMesh)xt.renderInstances(Re,Ft,k.count);else if(V.isInstancedBufferGeometry){let pn=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,Ee=Math.min(V.instanceCount,pn);xt.renderInstances(Re,Ft,Ee)}else xt.render(Re,Ft)};function Rm(y,D,V,B){N!==null&&y.isNodeMaterial&&N.setObject(B,y),Nt===!0&&Y.setState(y,V,!1),y.transparent===!0&&y.side===Fn&&y.forceSinglePass===!1?(y.side=An,y.needsUpdate=!0,ho(y,D,B),y.side=Zs,y.needsUpdate=!0,ho(y,D,B),y.side=Fn):ho(y,D,B)}this.compile=function(y,D,V=null){V===null&&(V=y),N!==null&&N.renderStart(y,D,V),b=q.get(V),b.init(D),S.push(b),V.traverseVisible(function(k){k.isLight&&k.layers.test(D.layers)&&(b.pushLight(k),k.castShadow&&b.pushShadow(k))}),y!==V&&y.traverseVisible(function(k){k.isLight&&k.layers.test(D.layers)&&(b.pushLight(k),k.castShadow&&b.pushShadow(k))}),b.setupLights(),N!==null&&N.updateLights(b.state.lightsArray),ti=this.localClippingEnabled,Nt=Y.init(this.clippingPlanes,ti),Nt===!0&&Y.setGlobalState(this.clippingPlanes,D),N!==null&&ae.render(b.state.shadowsArray,V,D);let B=new Set;return y.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;let ce=k.material;if(ce)if(Array.isArray(ce))for(let Te=0;Te<ce.length;Te++){let he=ce[Te];Rm(he,V,D,k),B.add(he)}else Rm(ce,V,D,k),B.add(ce)}),b=S.pop(),N!==null&&N.renderEnd(),B},this.compileAsync=function(y,D,V=null){let B=this.compile(y,D,V);return new Promise(k=>{function ce(){if(B.forEach(function(Te){let ve=Be.get(Te).currentProgram;(ve===void 0||ve.isReady())&&B.delete(Te)}),B.size===0){k(y);return}setTimeout(ce,10)}It.get("KHR_parallel_shader_compile")!==null?ce():setTimeout(ce,10)})};let ld=null;function Xx(y){ld&&ld(y)}function Cm(){mr.stop()}function Im(){mr.start()}let mr=new Tg;mr.setAnimationLoop(Xx),typeof self<"u"&&mr.setContext(self),this.setAnimationLoop=function(y){ld=y,ne.setAnimationLoop(y),y===null?mr.stop():mr.start()},ne.addEventListener("sessionstart",Cm),ne.addEventListener("sessionend",Im),this.render=function(y,D){if(D!==void 0&&D.isCamera!==!0){ze("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;N!==null&&N.renderStart(y,D);let V=ne.enabled===!0&&ne.isPresenting===!0,B=L!==null&&(K===null||V)&&L.begin(T,K);if(y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(L===null||L.isCompositing()===!1)&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(D),D=ne.getCamera()),y.isScene===!0&&y.onBeforeRender(T,y,D,K),b=q.get(y,S.length),b.init(D),b.state.textureUnits=Xe.getTextureUnits(),S.push(b),Ct.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?on.setFromArrayCamera(D):it.setFromProjectionMatrix(Ct,ai,D.reversedDepth),ti=this.localClippingEnabled,Nt=Y.init(this.clippingPlanes,ti),A=le.get(y,g.length),A.init(),g.push(A),this.info.render.frame++,ne.enabled===!0&&ne.isPresenting===!0){let Te=T.xr.getDepthSensingMesh();Te!==null&&cd(Te,D,-1/0,T.sortObjects)}cd(y,D,0,T.sortObjects),A.finish(),N!==null&&N.updateLights(b.state.lightsArray),T.sortObjects===!0&&A.sort(Ye,Ht),ni=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,ni&&Se.addToRenderList(A,y),this.info.autoReset===!0&&this.info.reset(),Nt===!0&&Y.beginShadows();let k=b.state.shadowsArray;if(ae.render(k,y,D),Nt===!0&&Y.endShadows(),(B&&L.hasRenderPass())===!1){let Te=A.opaque,he=A.transmissive;if(b.setupLights(),D.isArrayCamera){let ve=D.cameras;if(he.length>0)for(let De=0,Ge=ve.length;De<Ge;De++){let st=ve[De];Lm(Te,he,y,st)}ni&&Se.render(y);for(let De=0,Ge=ve.length;De<Ge;De++){let st=ve[De];Pm(A,y,st,st.viewport)}}else he.length>0&&Lm(Te,he,y,D),ni&&Se.render(y),Pm(A,y,D)}K!==null&&H===0&&(Xe.updateMultisampleRenderTarget(K),Xe.updateRenderTargetMipmap(K)),B&&L.end(T),y.isScene===!0&&y.onAfterRender(T,y,D),ue.resetDefaultState(),W=-1,Q=null,S.pop(),S.length>0?(b=S[S.length-1],Xe.setTextureUnits(b.state.textureUnits),Nt===!0&&Y.setGlobalState(T.clippingPlanes,b.state.camera)):b=null,g.pop(),g.length>0?A=g[g.length-1]:A=null,N!==null&&N.renderEnd()};function cd(y,D,V,B){if(y.visible===!1)return;if(y.layers.test(D.layers)){if(y.isGroup)V=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(D);else if(y.isLight)b.pushLight(y),y.castShadow&&b.pushShadow(y);else if(y.isSprite){let Te=D.isArrayCamera?on:it;if(!y.frustumCulled||y.intersectsFrustum(Te)){B&&ln.setFromMatrixPosition(y.matrixWorld).applyMatrix4(Ct);let he=ee.update(y),ve=y.material;ve.visible&&A.push(y,he,ve,V,ln.z,null,D)}}else if(y.isMesh||y.isLine||y.isPoints){let Te=D.isArrayCamera?on:it;if(!y.frustumCulled||y.intersectsFrustum(Te)){let he=ee.update(y),ve=y.material;if(B&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),ln.copy(y.boundingSphere.center)):(he.boundingSphere===null&&he.computeBoundingSphere(),ln.copy(he.boundingSphere.center)),ln.applyMatrix4(y.matrixWorld).applyMatrix4(Ct)),Array.isArray(ve)){let De=he.groups;for(let Ge=0,st=De.length;Ge<st;Ge++){let Re=De[Ge],tt=ve[Re.materialIndex];tt&&tt.visible&&A.push(y,he,tt,V,ln.z,Re,D)}}else ve.visible&&A.push(y,he,ve,V,ln.z,null,D)}}}let ce=y.children;for(let Te=0,he=ce.length;Te<he;Te++)cd(ce[Te],D,V,B)}function Pm(y,D,V,B){let{opaque:k,transmissive:ce,transparent:Te}=y;b.setupLightsView(V),Nt===!0&&Y.setGlobalState(T.clippingPlanes,V),B&&oe.viewport(xe.copy(B)),k.length>0&&Fl(k,D,V),ce.length>0&&Fl(ce,D,V),Te.length>0&&Fl(Te,D,V),oe.buffers.depth.setTest(!0),oe.buffers.depth.setMask(!0),oe.buffers.color.setMask(!0),oe.setPolygonOffset(!1)}function Lm(y,D,V,B){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[B.id]===void 0){let Re=It.has("EXT_color_buffer_half_float")||It.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[B.id]=new Yn(1,1,{generateMipmaps:!0,type:Re?Ei:Un,minFilter:Ar,samples:Math.max(4,Pt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:rt.workingColorSpace})}let ce=b.state.transmissionRenderTarget[B.id],Te=B.viewport||xe;ce.setSize(Te.z*T.transmissionResolutionScale,Te.w*T.transmissionResolutionScale);let he=T.getRenderTarget(),ve=T.getActiveCubeFace(),De=T.getActiveMipmapLevel();T.setRenderTarget(ce),T.getClearColor(j),me=T.getClearAlpha(),me<1&&T.setClearColor(16777215,.5),T.clear(),ni&&Se.render(V);let Ge=T.toneMapping;T.toneMapping=ji;let st=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),b.setupLightsView(B),Nt===!0&&Y.setGlobalState(T.clippingPlanes,B),Fl(y,V,B),Xe.updateMultisampleRenderTarget(ce),Xe.updateRenderTargetMipmap(ce),It.has("WEBGL_multisampled_render_to_texture")===!1){let Re=!1;for(let tt=0,Ft=D.length;tt<Ft;tt++){let Mt=D[tt],{object:xt,geometry:pn,material:Ee,group:bn}=Mt;if(Ee.side===Fn&&xt.layers.test(B.layers)){let dt=Ee.side;Ee.side=An,Ee.needsUpdate=!0,Dm(xt,V,B,pn,Ee,bn),Ee.side=dt,Ee.needsUpdate=!0,Re=!0}}Re===!0&&(Xe.updateMultisampleRenderTarget(ce),Xe.updateRenderTargetMipmap(ce))}T.setRenderTarget(he,ve,De),T.setClearColor(j,me),st!==void 0&&(B.viewport=st),T.toneMapping=Ge}function Fl(y,D,V){let B=D.isScene===!0?D.overrideMaterial:null;for(let k=0,ce=y.length;k<ce;k++){let Te=y[k],{object:he,geometry:ve,group:De}=Te,Ge=Te.material;Ge.allowOverride===!0&&B!==null&&(Ge=B),he.layers.test(V.layers)&&Dm(he,D,V,ve,Ge,De)}}function Dm(y,D,V,B,k,ce){N!==null&&k.isNodeMaterial&&N.setObject(y,k),y.onBeforeRender(T,D,V,B,k,ce),y.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),k.onBeforeRender(T,D,V,B,y,ce),k.transparent===!0&&k.side===Fn&&k.forceSinglePass===!1?(k.side=An,k.needsUpdate=!0,T.renderBufferDirect(V,D,B,k,y,ce),k.side=Zs,k.needsUpdate=!0,T.renderBufferDirect(V,D,B,k,y,ce),k.side=Fn):T.renderBufferDirect(V,D,B,k,y,ce),y.onAfterRender(T,D,V,B,k,ce)}function Nm(y){let D=0;for(let V of y)V.texture!==null&&D++;return D}function ho(y,D,V){D.isScene!==!0&&(D=Hn);let B=Be.get(y),k=b.state.lights,ce=b.state.shadowsArray,Te=k.state.version,he=J.getParameters(y,k.state,ce,D,V,b.state.lightProbeGridArray),ve=J.getProgramCacheKey(he),De=B.programs;B.environment=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?D.environment:null,B.fog=D.fog;let Ge=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap;B.envMap=R.get(y.envMap||B.environment,Ge),B.envMapRotation=B.environment!==null&&y.envMap===null?D.environmentRotation:y.envMapRotation,De===void 0&&(y.addEventListener("dispose",Ke),De=new Map,B.programs=De,B.programVariants=new Map);let st=De.get(ve);if(st!==void 0){if(B.currentProgram===st&&B.lightsStateVersion===Te)return Um(y,he),st}else he.uniforms=J.getUniforms(y),N!==null&&y.isNodeMaterial&&N.build(y,V,he),y.onBeforeCompile(he,T),st=J.acquireProgram(he,ve),De.set(ve,st),B.uniforms=he.uniforms;let Re=B.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(Re.clippingPlanes=Y.uniform),Um(y,he),B.needsLights=jx(y),B.lightsStateVersion=Te,B.needsLights&&(Re.ambientLightColor.value=k.state.ambient,Re.sunLights.value=k.state.sun,Re.sunLightShadows.value=k.state.sunShadow,Re.directionalLights.value=k.state.directional,Re.directionalLightShadows.value=k.state.directionalShadow,Re.spotLights.value=k.state.spot,Re.spotLightShadows.value=k.state.spotShadow,Re.rectAreaLights.value=k.state.rectArea,Re.ltc_1.value=k.state.rectAreaLTC1,Re.ltc_2.value=k.state.rectAreaLTC2,Re.pointLights.value=k.state.point,Re.pointLightShadows.value=k.state.pointShadow,Re.hemisphereLights.value=k.state.hemi,Re.sunShadowMatrix.value=k.state.sunShadowMatrix,Re.sunShadowCascade.value=k.state.sunShadowCascade,Re.directionalShadowMatrix.value=k.state.directionalShadowMatrix,Re.spotLightMatrix.value=k.state.spotLightMatrix,Re.spotLightMap.value=k.state.spotLightMap,Re.pointShadowMatrix.value=k.state.pointShadowMatrix),B.numLightProbeGrids=Nm(b.state.lightProbeGridArray),B.currentProgram=st,B.uniformsList=null,st}function $x(y,D,V,B,k){let ce=Be.get(y),Te=ce.currentProgram.id+","+B+","+k,he=ce.programVariants.get(Te);return he===void 0?(he=ho(y,D,V),ce.programVariants.set(Te,he)):(ce.currentProgram=he,ce.uniformsList=null,ce.outputColorSpace=B,ce.toneMapping=k),he}function Fm(y){if(y.uniformsList===null){let D=y.currentProgram.getUniforms();y.uniformsList=Pa.seqWithValue(D.seq,y.uniforms)}return y.uniformsList}function Um(y,D){let V=Be.get(y);V.outputColorSpace=D.outputColorSpace,V.batching=D.batching,V.batchingColor=D.batchingColor,V.instancing=D.instancing,V.instancingColor=D.instancingColor,V.instancingMorph=D.instancingMorph,V.skinning=D.skinning,V.morphTargets=D.morphTargets,V.morphNormals=D.morphNormals,V.morphColors=D.morphColors,V.morphTargetsCount=D.morphTargetsCount,V.numClippingPlanes=D.numClippingPlanes,V.numIntersection=D.numClipIntersection,V.vertexAlphas=D.vertexAlphas,V.vertexTangents=D.vertexTangents,V.toneMapping=D.toneMapping}function qx(y,D,V,B,k){D.isScene!==!0&&(D=Hn),Xe.resetTextureUnits();let ce=D.fog,Te=B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial?D.environment:null,he=K===null?T.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:rt.workingColorSpace,ve=B.isMeshStandardMaterial||B.isMeshLambertMaterial&&!B.envMap||B.isMeshPhongMaterial&&!B.envMap,De=R.get(B.envMap||Te,ve),Ge=B.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,st=!!V.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),Re=!!V.morphAttributes.position,tt=!!V.morphAttributes.normal,Ft=!!V.morphAttributes.color,Mt=ji;B.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Mt=T.toneMapping);let xt=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,pn=xt!==void 0?xt.length:0,Ee=Be.get(B),bn=b.state.lights;if(Nt===!0&&(ti===!0||y!==Q)){let bt=y===Q&&B.id===W;Y.setState(B,y,bt)}let dt=!1,gr=!1;B.version===Ee.__version?Ee.needsLights&&Ee.lightsStateVersion!==bn.state.version||k.isBatchedMesh&&Ee.batching===!1||!k.isBatchedMesh&&Ee.batching===!0||k.isBatchedMesh&&Ee.batchingColor===!0&&k._colorsTexture===null||k.isBatchedMesh&&Ee.batchingColor===!1&&k._colorsTexture!==null||k.isInstancedMesh&&Ee.instancing===!1||!k.isInstancedMesh&&Ee.instancing===!0||k.isSkinnedMesh&&Ee.skinning===!1||!k.isSkinnedMesh&&Ee.skinning===!0||k.isInstancedMesh&&Ee.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&Ee.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&Ee.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&Ee.instancingMorph===!1&&k.morphTexture!==null||Ee.envMap!==De||B.fog===!0&&Ee.fog!==ce||Ee.numClippingPlanes!==void 0&&(Ee.numClippingPlanes!==Y.numPlanes||Ee.numIntersection!==Y.numIntersection)||Ee.vertexAlphas!==Ge||Ee.vertexTangents!==st||Ee.morphTargets!==Re||Ee.morphNormals!==tt||Ee.morphColors!==Ft||Ee.morphTargetsCount!==pn||Ee.numLightProbeGrids!==Nm(b.state.lightProbeGridArray)?dt=!0:(Ee.outputColorSpace!==he||Ee.toneMapping!==Mt)&&(gr=!0):(dt=!0,Ee.__version=B.version);let mn=Ee.currentProgram;(dt===!0||gr===!0)&&(mn=gr===!0?$x(B,D,k,he,Mt):ho(B,D,k),N&&B.isNodeMaterial&&N.onUpdateProgram(B,mn,Ee));let Ul=!1,ks=!1,_r=!1,ct=mn.getUniforms(),rn=Ee.uniforms;if(oe.useProgram(mn.program)&&(Ul=!0,ks=!0,_r=!0),B.id!==W&&(W=B.id,ks=!0),Ul||Q!==y){oe.buffers.depth.getReversed()&&y.reversedDepth!==!0&&(y._reversedDepth=!0,y.updateProjectionMatrix()),ct.setValue(F,"projectionMatrix",y.projectionMatrix),ct.setValue(F,"viewMatrix",y.matrixWorldInverse);let Kt=ct.map.cameraPosition;Kt!==void 0&&Kt.setValue(F,gi.setFromMatrixPosition(y.matrixWorld)),Pt.logarithmicDepthBuffer&&ct.setValue(F,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&ct.setValue(F,"isOrthographic",y.isOrthographicCamera===!0),Q!==y&&(Q=y,ks=!0,_r=!0)}if(Ee.needsLights&&(bn.state.sunShadowMap.length>0&&ct.setValue(F,"sunShadowMap",bn.state.sunShadowMap,Xe),bn.state.directionalShadowMap.length>0&&ct.setValue(F,"directionalShadowMap",bn.state.directionalShadowMap,Xe),bn.state.spotShadowMap.length>0&&ct.setValue(F,"spotShadowMap",bn.state.spotShadowMap,Xe),bn.state.pointShadowMap.length>0&&ct.setValue(F,"pointShadowMap",bn.state.pointShadowMap,Xe)),k.isSkinnedMesh){ct.setOptional(F,k,"bindMatrix"),ct.setOptional(F,k,"bindMatrixInverse");let bt=k.skeleton;bt&&(bt.boneTexture===null&&bt.computeBoneTexture(),ct.setValue(F,"boneTexture",bt.boneTexture,Xe))}k.isBatchedMesh&&(ct.setOptional(F,k,"batchingTexture"),ct.setValue(F,"batchingTexture",k._matricesTexture,Xe),ct.setOptional(F,k,"batchingIdTexture"),ct.setValue(F,"batchingIdTexture",k._indirectTexture,Xe),ct.setOptional(F,k,"batchingColorTexture"),k._colorsTexture!==null&&ct.setValue(F,"batchingColorTexture",k._colorsTexture,Xe));let vi=V.morphAttributes;if((vi.position!==void 0||vi.normal!==void 0||vi.color!==void 0)&&I.update(k,V,mn),(ks||Ee.receiveShadow!==k.receiveShadow)&&(Ee.receiveShadow=k.receiveShadow,ct.setValue(F,"receiveShadow",k.receiveShadow)),(B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial)&&B.envMap===null&&D.environment!==null&&(rn.envMapIntensity.value=D.environmentIntensity),rn.dfgLUT!==void 0&&(rn.dfgLUT.value=I3()),ks){if(ct.setValue(F,"toneMappingExposure",T.toneMappingExposure),Ee.needsLights&&Yx(rn,_r),ce&&B.fog===!0&&re.refreshFogUniforms(rn,ce),re.refreshMaterialUniforms(rn,B,ge,Fe,b.state.transmissionRenderTarget[y.id]),Ee.needsLights&&Ee.numLightProbeGrids>0){let bt=w,Kt=0;for(let Oi of b.state.lightProbeGridArray)Oi.texture!==null&&(bt.textures[Kt]=Oi.texture,bt.min[Kt]=Oi.boundingBox.min,bt.max[Kt]=Oi.boundingBox.max,bt.resolution[Kt]=Oi.resolution,bt.intensity[Kt]=Oi.intensity,Kt++);for(let Oi in bt)bt[Oi].length=Kt;rn.probesSH.value=bt.textures,rn.probesMin.value=bt.min,rn.probesMax.value=bt.max,rn.probesResolution.value=bt.resolution,rn.probesIntensity.value=bt.intensity}Pa.upload(F,Fm(Ee),rn,Xe)}if(B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(Pa.upload(F,Fm(Ee),rn,Xe),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&ct.setValue(F,"center",k.center),ct.setValue(F,"modelViewMatrix",k.modelViewMatrix),ct.setValue(F,"normalMatrix",k.normalMatrix),ct.setValue(F,"modelMatrix",k.matrixWorld),B.uniformsGroups!==void 0){let bt=B.uniformsGroups;for(let Kt=0,Oi=bt.length;Kt<Oi;Kt++){let Bm=bt[Kt];de.update(Bm,mn),de.bind(Bm,mn)}}return mn}function Yx(y,D){y.ambientLightColor.needsUpdate=D,y.sunLights.needsUpdate=D,y.sunLightShadows.needsUpdate=D,y.directionalLights.needsUpdate=D,y.directionalLightShadows.needsUpdate=D,y.pointLights.needsUpdate=D,y.pointLightShadows.needsUpdate=D,y.spotLights.needsUpdate=D,y.spotLightShadows.needsUpdate=D,y.rectAreaLights.needsUpdate=D,y.hemisphereLights.needsUpdate=D}function jx(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return $},this.getActiveMipmapLevel=function(){return H},this.getRenderTarget=function(){return K},this.setRenderTargetTextures=function(y,D,V){let B=Be.get(y);B.__autoAllocateDepthBuffer=y.resolveDepthBuffer===!1,B.__autoAllocateDepthBuffer===!1&&(B.__useRenderToTexture=!1),Be.get(y.texture).__webglTexture=D,Be.get(y.depthTexture).__webglTexture=B.__autoAllocateDepthBuffer?void 0:V,B.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(y,D){let V=Be.get(y);V.__webglFramebuffer=D,V.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(y,D=0,V=0){K=y,$=D,H=V;let B=null,k=!1,ce=!1;if(y){let he=Be.get(y);if(he.__useDefaultFramebuffer!==void 0){oe.bindFramebuffer(F.FRAMEBUFFER,he.__webglFramebuffer),xe.copy(y.viewport),Me.copy(y.scissor),nt=y.scissorTest,oe.viewport(xe),oe.scissor(Me),oe.setScissorTest(nt),W=-1;return}else if(he.__webglFramebuffer===void 0)Xe.setupRenderTarget(y);else if(he.__hasExternalTextures)Xe.rebindTextures(y,Be.get(y.texture).__webglTexture,Be.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){let Ge=y.depthTexture;if(he.__boundDepthTexture!==Ge){if(Ge!==null&&Be.has(Ge)&&(y.width!==Ge.image.width||y.height!==Ge.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Xe.setupDepthRenderbuffer(y)}}let ve=y.texture;(ve.isData3DTexture||ve.isDataArrayTexture||ve.isCompressedArrayTexture)&&(ce=!0);let De=Be.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(De[D])?B=De[D][V]:B=De[D],k=!0):y.samples>0&&Xe.useMultisampledRTT(y)===!1?B=Be.get(y).__webglMultisampledFramebuffer:Array.isArray(De)?B=De[V]:B=De,xe.copy(y.viewport),Me.copy(y.scissor),nt=y.scissorTest}else xe.copy(Oe).multiplyScalar(ge).round(),Me.copy(_t).multiplyScalar(ge).round(),nt=Rt;if(V!==0&&(B=P),oe.bindFramebuffer(F.FRAMEBUFFER,B)&&oe.drawBuffers(y,B),oe.viewport(xe),oe.scissor(Me),oe.setScissorTest(nt),k){let he=Be.get(y.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+D,he.__webglTexture,V)}else if(ce){let he=D;for(let ve=0;ve<y.textures.length;ve++){let De=Be.get(y.textures[ve]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+ve,De.__webglTexture,V,he)}}else if(y!==null&&V!==0){let he=Be.get(y.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,he.__webglTexture,V)}W=-1};function Om(y){let D=Be.get(y);return(D.__readFormat!==y.format||D.__readType!==y.type)&&(D.__readFormat=y.format,D.__readType=y.type,D.__formatReadable=Pt.textureFormatReadable(y.format),D.__typeReadable=Pt.textureTypeReadable(y.type)),D}this.readRenderTargetPixels=function(y,D,V,B,k,ce,Te,he=0){if(!(y&&y.isWebGLRenderTarget)){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Be.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&Te!==void 0&&(ve=ve[Te]),Array.isArray(ve)&&(ve=ve[0]),ve){let De=oe.getBoundFramebuffer(F.READ_FRAMEBUFFER);oe.bindFramebuffer(F.READ_FRAMEBUFFER,ve);try{let Ge=y.textures[he],st=Ge.format,Re=Ge.type;y.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+he);let tt=Om(Ge);if(tt.__formatReadable===!1){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(tt.__typeReadable===!1){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=y.width-B&&V>=0&&V<=y.height-k&&F.readPixels(D,V,B,k,ie.convert(st),ie.convert(Re),ce)}finally{oe.bindFramebuffer(F.READ_FRAMEBUFFER,De)}}},this.readRenderTargetPixelsAsync=async function(y,D,V,B,k,ce,Te,he=0){if(!(y&&y.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Be.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&Te!==void 0&&(ve=ve[Te]),Array.isArray(ve)&&(ve=ve[0]),ve)if(D>=0&&D<=y.width-B&&V>=0&&V<=y.height-k){let De=oe.getBoundFramebuffer(F.READ_FRAMEBUFFER);oe.bindFramebuffer(F.READ_FRAMEBUFFER,ve);let Ge=y.textures[he],st=Ge.format,Re=Ge.type;y.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+he);let tt=Om(Ge);if(tt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(tt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ft=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Ft),F.bufferData(F.PIXEL_PACK_BUFFER,ce.byteLength,F.STREAM_READ),F.readPixels(D,V,B,k,ie.convert(st),ie.convert(Re),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),oe.bindFramebuffer(F.READ_FRAMEBUFFER,De);let Mt=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await K0(F,Mt,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Ft),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,ce),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(Ft),F.deleteSync(Mt),ce}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(y,D=null,V=0){let B=Math.pow(2,-V),k=Math.floor(y.image.width*B),ce=Math.floor(y.image.height*B),Te=D!==null?D.x:0,he=D!==null?D.y:0;Xe.setTexture2D(y,0),oe.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,V,0,0,Te,he,k,ce),oe.unbindTexture()},this.copyTextureToTexture=function(y,D,V=null,B=null,k=0,ce=0){let Te,he,ve,De,Ge,st,Re,tt,Ft,Mt=y.isCompressedTexture?y.mipmaps[ce]:y.image;if(V!==null)Te=V.max.x-V.min.x,he=V.max.y-V.min.y,ve=V.isBox3?V.max.z-V.min.z:1,De=V.min.x,Ge=V.min.y,st=V.isBox3?V.min.z:0;else{let ct=Math.pow(2,-k);Te=Math.floor(y.width*ct),he=Math.floor(y.height*ct),y.isDataArrayTexture?ve=Mt.depth:y.isData3DTexture?ve=Math.floor(Mt.depth*ct):ve=1,De=0,Ge=0,st=0}B!==null?(Re=B.x,tt=B.y,Ft=B.z):(Re=0,tt=0,Ft=0);let xt=ie.convert(D.format),pn=ie.convert(D.type),Ee;D.isData3DTexture?(Xe.setTexture3D(D,0),Ee=F.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(Xe.setTexture2DArray(D,0),Ee=F.TEXTURE_2D_ARRAY):(Xe.setTexture2D(D,0),Ee=F.TEXTURE_2D),oe.activeTexture(F.TEXTURE0),oe.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,D.flipY),oe.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),oe.pixelStorei(F.UNPACK_ALIGNMENT,D.unpackAlignment);let bn=oe.getParameter(F.UNPACK_ROW_LENGTH),dt=oe.getParameter(F.UNPACK_IMAGE_HEIGHT),gr=oe.getParameter(F.UNPACK_SKIP_PIXELS),mn=oe.getParameter(F.UNPACK_SKIP_ROWS),Ul=oe.getParameter(F.UNPACK_SKIP_IMAGES);oe.pixelStorei(F.UNPACK_ROW_LENGTH,Mt.width),oe.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Mt.height),oe.pixelStorei(F.UNPACK_SKIP_PIXELS,De),oe.pixelStorei(F.UNPACK_SKIP_ROWS,Ge),oe.pixelStorei(F.UNPACK_SKIP_IMAGES,st);let ks=y.isDataArrayTexture||y.isData3DTexture,_r=D.isDataArrayTexture||D.isData3DTexture;if(y.isDepthTexture){let ct=Be.get(y),rn=Be.get(D),vi=Be.get(ct.__renderTarget),bt=Be.get(rn.__renderTarget);oe.bindFramebuffer(F.READ_FRAMEBUFFER,vi.__webglFramebuffer),oe.bindFramebuffer(F.DRAW_FRAMEBUFFER,bt.__webglFramebuffer);for(let Kt=0;Kt<ve;Kt++)ks&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Be.get(y).__webglTexture,k,st+Kt),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Be.get(D).__webglTexture,ce,Ft+Kt)),F.blitFramebuffer(De,Ge,De+Te,Ge+he,Re,tt,Re+Te,tt+he,F.DEPTH_BUFFER_BIT,F.NEAREST);oe.bindFramebuffer(F.READ_FRAMEBUFFER,null),oe.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(k!==0||y.isRenderTargetTexture||Be.has(y)){let ct=Be.get(y),rn=Be.get(D);oe.bindFramebuffer(F.READ_FRAMEBUFFER,U),oe.bindFramebuffer(F.DRAW_FRAMEBUFFER,z);for(let vi=0;vi<ve;vi++)ks?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ct.__webglTexture,k,st+vi):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ct.__webglTexture,k),_r?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,rn.__webglTexture,ce,Ft+vi):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,rn.__webglTexture,ce),k!==0?F.blitFramebuffer(De,Ge,De+Te,Ge+he,Re,tt,Re+Te,tt+he,F.COLOR_BUFFER_BIT,F.NEAREST):_r?F.copyTexSubImage3D(Ee,ce,Re,tt,Ft+vi,De,Ge,Te,he):F.copyTexSubImage2D(Ee,ce,Re,tt,De,Ge,Te,he);oe.bindFramebuffer(F.READ_FRAMEBUFFER,null),oe.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else _r?y.isDataTexture||y.isData3DTexture?F.texSubImage3D(Ee,ce,Re,tt,Ft,Te,he,ve,xt,pn,Mt.data):D.isCompressedArrayTexture?F.compressedTexSubImage3D(Ee,ce,Re,tt,Ft,Mt.width,Mt.height,ve,xt,Mt.data):F.texSubImage3D(Ee,ce,Re,tt,Ft,Te,he,ve,xt,pn,Mt):y.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,ce,Re,tt,Te,he,xt,pn,Mt.data):y.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,ce,Re,tt,Mt.width,Mt.height,xt,Mt.data):F.texSubImage2D(F.TEXTURE_2D,ce,Re,tt,Te,he,xt,pn,Mt);oe.pixelStorei(F.UNPACK_ROW_LENGTH,bn),oe.pixelStorei(F.UNPACK_IMAGE_HEIGHT,dt),oe.pixelStorei(F.UNPACK_SKIP_PIXELS,gr),oe.pixelStorei(F.UNPACK_SKIP_ROWS,mn),oe.pixelStorei(F.UNPACK_SKIP_IMAGES,Ul),ce===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&F.generateMipmap(Ee),oe.unbindTexture()},this.initRenderTarget=function(y){Be.get(y).__webglFramebuffer===void 0&&Xe.setupRenderTarget(y)},this.initTexture=function(y){y.isCubeTexture?Xe.setTextureCube(y,0):y.isData3DTexture?Xe.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?Xe.setTexture2DArray(y,0):Xe.setTexture2D(y,0),oe.unbindTexture()},this.resetState=function(){$=0,H=0,K=null,oe.reset(),ue.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ai}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let n=this.getContext();n.drawingBufferColorSpace=rt._getDrawingBufferColorSpace(e),n.unpackColorSpace=rt._getUnpackColorSpace()}};var yn=t=>new Ea({color:t}),zh=class{constructor(e){let n=this.r=new Uh({canvas:e,antialias:!0,powerPreference:"high-performance"}),i=/Android|iPhone|iPad/i.test(navigator.userAgent);n.setPixelRatio(i?1:Math.min(devicePixelRatio,1.5)),n.shadowMap.enabled=!i;let s=this.s=new Eo;s.background=new Ze(10473714),s.fog=new To(10473714,45,110),this.c=new wn(50,1,.1,150),s.add(new zo(16777215,7311224,2.1));let r=new Ho(16773853,2.2);r.position.set(-9,20,8),r.castShadow=!0,Object.assign(r.shadow.camera,{left:-11,right:11,top:17,bottom:-17,far:50}),r.shadow.mapSize.set(2048,2048),s.add(r);let a=(C,N,P,U)=>{let z=new lt(new $i(C,N),yn(P));return z.rotation.x=-Math.PI/2,z.position.y=U,z.receiveShadow=!0,s.add(z),z};a(140,140,5212763,-.02),a(20,38,3112283,-.01),a(10.97,11.885*2,2779312,0);let o=(C,N,P,U)=>{let z=new lt(new $i(P,U),new cn({color:16777215}));z.rotation.x=-Math.PI/2,z.position.set(C,.012,N),s.add(z)};for(let C of[-1,1])o(C*4.115,0,.07,11.885*2),o(C*5.485,0,.07,11.885*2),o(0,C*11.885,10.97,.1),o(0,C*6.4,4.115*2,.07),o(0,C*(11.885-.1),.07,.2);o(0,0,.07,12.8);let l=document.createElement("canvas");l.width=l.height=32;let c=l.getContext("2d");c.strokeStyle="#111a",c.lineWidth=3,c.strokeRect(0,0,32,32);let h=new No(l);h.wrapS=h.wrapT=ya,h.repeat.set(160,12);let u=new lt(new $i(12.8,.9),new cn({map:h,transparent:!0,side:Fn}));u.position.y=.45,s.add(u);let d=new lt(new Nn(12.8,.07,.03),new cn({color:16777215}));d.position.y=.91,s.add(d);for(let C of[-1,1]){let N=new lt(new ys(.05,.05,1.07),yn(3355443));N.position.set(C*6.4,.53,0),s.add(N)}let p=(C,N,P,U)=>{let z=new lt(new Nn(C,1.5,.2),yn(1920827));z.position.set(N,.75,P),z.rotation.y=U,s.add(z)};p(21,0,-19,0),p(42,-10.5,1,Math.PI/2),p(42,10.5,1,Math.PI/2);let _=1100,v=new Lo(new qi(.24,6,5),yn(16777215),_),f=new vn,m=new Ze,M=(C,N,P,U,z)=>{let $=new lt(new Nn(C,.7,1),yn(4017249));$.position.set(N,1+z*.7,P),$.rotation.y=U,s.add($)};for(let C=0;C<6;C++)M(24,0,-20.5-C,0,C),M(40,-11.8-C,0,Math.PI/2,C),M(40,11.8+C,0,Math.PI/2,C);for(let C=0;C<_;C++){let N=Math.floor(Math.random()*6),P=C%3,U=1.65+N*.7;P===0?f.position.set((Math.random()-.5)*23,U,-20.5-N):f.position.set((P===1?-1:1)*(11.8+N),U,(Math.random()-.5)*38),f.updateMatrix(),v.setMatrixAt(C,f.matrix),v.setColorAt(C,m.setHSL(.58+Math.random()*.1,.25,.16+Math.random()*.2))}s.add(v),this.balle=new lt(new qi(.075,16,12),new Ea({color:14876475,emissive:7833600})),this.balle.castShadow=!0,s.add(this.balle),this.ombre=new lt(new Ta(.1,20),new cn({color:0,transparent:!0,opacity:.45})),this.ombre.rotation.x=-Math.PI/2,s.add(this.ombre),this.fil=new lt(new Nn(.018,1,.018),new cn({color:16777215,transparent:!0,opacity:.55})),this.fil.visible=!1,s.add(this.fil),this.trace=[];for(let C=0;C<10;C++){let N=new lt(this.balle.geometry,new cn({color:15990682,transparent:!0,opacity:.3*(1-C/10)}));N.scale.setScalar(1-C*.07),s.add(N),this.trace.push(N)}let E=(C,N,P)=>{let U=new lt(new wr(C,N,40),new cn({color:P,transparent:!0,opacity:.85,side:Fn,depthTest:!1}));return s.add(U),U};this.cible=E(.13,.16,16777215),this.cercle=E(.96,1,16765471),this.sol=new lt(new wr(.2,.32,36),new cn({color:16747039,transparent:!0,opacity:.95})),this.sol.rotation.x=-Math.PI/2,this.sol.position.y=.02,s.add(this.sol);let w=this.robot=new Ln,A=(C,N,P,U,z)=>{let $=new lt(C,N);return $.position.set(P,U,z),$.castShadow=!0,w.add($),$};A(new Nn(.75,.75,.6),yn(15922423),0,.55,0),A(new Nn(.95,.3,.75),yn(13774639),0,1.35,-.15),A(new ys(.13,.16,.55,18),yn(2239290),0,1,.35).rotation.x=Math.PI/2;for(let C of[-1,1])A(new ys(.17,.17,.1,18),yn(2236962),C*.42,.17,0).rotation.z=Math.PI/2;this.lampe=A(new qi(.11,14,10),new cn({color:6710886}),0,1.65,0),w.scale.setScalar(1.35),w.position.z=uo-.9,s.add(w);let b=this.joueur=new Ln,g=this.jm=new cn({color:16765471,transparent:!0,opacity:.85}),S=new lt(new ys(.03,.03,1.5,10),g);S.position.y=.75;let L=new lt(new qi(.12,16,12),g);L.position.y=1.62;let T=new lt(new wr(.16,.27,32),g);T.rotation.x=-Math.PI/2,T.position.y=.03,b.add(S,L,T),b.position.z=11.3+.25,s.add(b),this.zones=[0,1].map(()=>{let C=new lt(new $i(.7,.7),new cn({color:16777215,transparent:!0,opacity:.5}));return C.rotation.x=-Math.PI/2,C.position.set(0,.022,11.3+.25),s.add(C),C}),this.adv=this.perso(),s.add(this.adv.g),this.raq=this.raquette(13774639),s.add(this.raq),this.elan=-9,this.elanS=1,this.advCoup=-9,this.camX=0,this.taille()}raquette(e){let n=new Ln,i=yn(e),s=new lt(new Oo(.14,.014,8,28),i);s.scale.y=1.25,s.position.y=.48;let r=new lt(new Ta(.135,24),new cn({color:16777215,transparent:!0,opacity:.35,side:Fn}));r.scale.y=1.25,r.position.y=.48;let a=new lt(new ys(.018,.02,.32),yn(2236962));return a.position.y=.15,n.add(s,r,a),n}perso(){let e=new Ln,n=yn(13208931),i=yn(15755805),s=yn(2240586),r=(h,u,d,p,_,v=e)=>{let f=new lt(h,u);return f.position.set(d,p,_),f.castShadow=!0,v.add(f),f};r(new qs(.19,.4,6,14),i,0,1.22,0),r(new qs(.17,.12,6,14),s,0,.88,0),r(new qi(.125,18,14),n,0,1.72,0),r(new qi(.13,18,10,0,7,0,1.5),yn(16777215),0,1.75,0);let a=h=>{let u=new Ln;return u.position.set(h,.85,0),e.add(u),r(new qs(.07,.62,4,10),n,0,-.38,0,u),r(new Nn(.11,.09,.27),yn(16777215),0,-.79,.05,u),u},o=h=>{let u=new Ln;return u.position.set(h,1.45,0),e.add(u),r(new qs(.05,.48,4,10),n,0,-.28,0,u),u},l={g:e,jg:a(-.1),jd:a(.1),bg:o(.25),bd:o(-.25)},c=this.raquette(1925074);return c.position.y=-.55,c.rotation.x=Math.PI,l.bd.add(c),e.scale.setScalar(1.2),l}taille(){let e=innerWidth,n=innerHeight;this.r.setSize(e,n,!1),this.c.aspect=e/n,this.c.fov=e>n?50:75,this.c.updateProjectionMatrix()}image(e,n,i,s){let r=e?e.xJ:0;this.camX+=((e?.mode==="robot"?0:r*.85)-this.camX)*Math.min(1,i*7);let a=e?.mode==="robot";a?(this.c.position.set(0,2.7,17),this.c.lookAt(0,.75,0)):(this.c.position.set(this.camX,1.95,14.1),this.c.lookAt(this.camX*.55,.75,-2)),this.joueur.visible=a,this.zones.forEach((T,C)=>{let N=a&&e.phase==="versJoueur"?e.zones?.[C]:void 0;if(T.visible=N!==void 0,T.visible){T.position.x=N;let P=Math.abs(r-N)<.35;T.material.color.set(P?3137643:16777215)}}),a&&(this.joueur.position.x=r,this.jm.color.set(this.zones.some(T=>T.visible&&Math.abs(T.position.x-r)<.35)?3137643:16765471));let o=e?.mode==="robot";this.robot.visible=o,this.adv.g.visible=!o,o&&this.lampe.material.color.set(e.phase==="attente"&&e.tPhase-n<.8?2351196:6710886);let l=e?.balle,c=!!l;if(this.balle.visible=this.ombre.visible=c,c){let T=l.pos(n);if(this.balle.position.copy(T),o){let C=e.phase==="versJoueur"?Math.max(0,Math.min(1.1,(n-l.t0-l.T)/(e.tc-l.t0-l.T))):0;this.balle.scale.setScalar(1.5+Math.max(0,7.4-T.z)*.13+C*1.4)}else this.balle.scale.setScalar(1);this.fil.visible=o&&T.y>.15,this.fil.position.set(T.x,T.y/2,T.z),this.fil.scale.y=T.y,this.ombre.position.set(T.x,.02,T.z),this.ombre.scale.setScalar(1+T.y*.5),this.trace.forEach((C,N)=>{let P=n-(N+1)*.014;C.visible=P>l.t0,C.visible&&C.position.copy(l.pos(P))})}else this.fil.visible=!1,this.trace.forEach(T=>T.visible=!1);let h=c&&e.phase==="versJoueur"&&e.N.aide&&n<e.tc;if(this.cible.visible=this.cercle.visible=h,h){let T=e.contact,C=Math.max(0,e.tc-n);this.cible.position.set(T.x,T.y,11.3),this.cercle.position.copy(this.cible.position),this.cercle.visible=C<1.1,this.cercle.scale.setScalar(.16+C*.5)}if(h&&o){let T=n>=l.t0+l.T,C=Math.max(0,e.tc-n)/(e.tc-l.t0-l.T);this.cible.visible=this.cercle.visible=T,this.cercle.scale.setScalar(.17+C*.45)}this.sol.visible=h&&o&&n<l.t0+l.T,this.sol.visible&&this.sol.position.set(l.bx,.02,l.bz),h&&this.cercle.material.color.set(o&&e.tc-n<.13?3137643:16765471);let u=this.adv,d=e?e.adv.x:0,p=(d-(this.ax??d))/Math.max(i,.001);this.ax=d,u.g.position.set(d,0,-11.6-.3);let _=Math.min(1,Math.abs(p)/2.5),v=Math.sin(n*13)*.8*_;u.jg.rotation.x=v,u.jd.rotation.x=-v,u.g.rotation.y=Math.max(-.7,Math.min(.7,p*.2)),u.g.position.y=_<.1?Math.abs(Math.sin(n*5))*.04:0;let f=(n-this.advCoup)/.4,m=e?.phase==="versAdv"?Math.max(0,1-Math.max(0,e.tc-n)/.6):0;u.bd.rotation.set(-.5,0,-.5-m*.9),u.bg.rotation.set(-.7,0,.35),f<1&&u.bd.rotation.set(-1.5*Math.sin(f*Math.PI)-.5,0,-1.4+f*2.2);let M=this.main||{mx:.5*s,my:-.6},E=M.mx,w=M.my,A=(n-this.elan)/.28;!this.main&&A>=0&&A<1&&(E=this.elanS*(1.4-2.6*A),w=-.7+A*.9);let b=this.raq,g=Math.min(1,i*25);b.position.x+=(r+E*.55-b.position.x)*g,b.position.y+=(Math.max(.3,1.35+w*.5)-b.position.y)*g,b.position.z=11.3+.1;let S=this.main&&this.dir,L=S?-Math.atan2(S.x,S.y):-Math.atan2(E,1.1+Math.max(-.6,w));b.rotation.z+=Math.atan2(Math.sin(L-b.rotation.z),Math.cos(L-b.rotation.z))*g,this.r.render(this.s,this.c)}};var Ha=typeof self<"u"?self:{};function iv(t,e){e:{for(var n=["CLOSURE_FLAGS"],i=Ha,s=0;s<n.length;s++)if((i=i[n[s]])==null){n=null;break e}n=i}return(t=n&&n[t])!=null?t:e}function Et(t,e){t=t.split(".");for(var n,i=Ha;t.length&&(n=t.shift());)t.length||e===void 0?i=i[n]&&i[n]!==Object.prototype[n]?i[n]:i[n]={}:i[n]=e}function Ir(){throw Error("Invalid UTF8")}function Og(t,e){return e=String.fromCharCode.apply(null,e),t==null?e:t+e}var Pf,D3,Gh=void 0,N3=typeof TextDecoder<"u",F3=typeof TextEncoder<"u";function sv(t){if(F3)t=(D3||=new TextEncoder).encode(t);else{let n=0,i=new Uint8Array(3*t.length);for(let s=0;s<t.length;s++){var e=t.charCodeAt(s);if(e<128)i[n++]=e;else{if(e<2048)i[n++]=e>>6|192;else{if(e>=55296&&e<=57343){if(e<=56319&&s<t.length){let r=t.charCodeAt(++s);if(r>=56320&&r<=57343){e=1024*(e-55296)+r-56320+65536,i[n++]=e>>18|240,i[n++]=e>>12&63|128,i[n++]=e>>6&63|128,i[n++]=63&e|128;continue}s--}e=65533}i[n++]=e>>12|224,i[n++]=e>>6&63|128}i[n++]=63&e|128}}t=n===i.length?i:i.subarray(0,n)}return t}var Bg=iv(748402147,!0),U3=iv(1904398745,!1);function kg(){var t=Ha.navigator;return t&&(t=t.userAgent)?t:""}function Su(t){return Su[" "](t),t}Su[" "]=function(){};var rv={},cl=null;function O3(t){var e=t.length,n=3*e/4;n%3?n=Math.floor(n):"=.".indexOf(t[e-1])!=-1&&(n="=.".indexOf(t[e-2])!=-1?n-2:n-1);var i=new Uint8Array(n),s=0;return(function(r,a){function o(c){for(;l<r.length;){let h=r.charAt(l++),u=cl[h];if(u!=null)return u;if(!/^[\s\xa0]*$/.test(h))throw Error("Unknown base64 encoding at char: "+h)}return c}av();for(var l=0;;){let c=o(-1),h=o(0),u=o(64),d=o(64);if(d===64&&c===-1)break;a(c<<2|h>>4),u!=64&&(a(h<<4&240|u>>2),d!=64&&a(u<<6&192|d))}})(t,function(r){i[s++]=r}),s!==n?i.subarray(0,s):i}function av(){if(!cl){cl={};var t="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".split(""),e=["+/=","+/","-_=","-_.","-_"];for(let n=0;n<5;n++){let i=t.concat(e[n].split(""));rv[n]=i;for(let s=0;s<i.length;s++){let r=i[s];cl[r]===void 0&&(cl[r]=s)}}}}var B3=typeof Uint8Array<"u",ov=!(kg().indexOf("Trident")!=-1||kg().indexOf("MSIE")!=-1)&&typeof btoa=="function",zg=/[-_.]/g,k3={"-":"+",_:"/",".":"="};function z3(t){return k3[t]||""}function lv(t){if(!ov)return O3(t);t=zg.test(t)?t.replace(zg,z3):t,t=atob(t);var e=new Uint8Array(t.length);for(let n=0;n<t.length;n++)e[n]=t.charCodeAt(n);return e}function dp(t){return B3&&t!=null&&t instanceof Uint8Array}var Wa={};function fp(t){cv(Wa);var e=t.h;return(e=e==null||dp(e)?e:typeof e=="string"?lv(e):null)==null?e:t.h=e}var G3,ts=class{j(){return new Uint8Array(fp(this)||0)}constructor(t,e){if(cv(e),this.h=t,t!=null&&t.length===0)throw Error("ByteString should be constructed with non-empty values")}};function kr(){return G3||=new ts(null,Wa)}function cv(t){if(t!==Wa)throw Error("illegal external caller")}function hv(t,e){t.__closure__error__context__984382||(t.__closure__error__context__984382={}),t.__closure__error__context__984382.severity=e}var V3=void 0;function ml(t){return hv(t=Error(t),"warning"),t}function Xa(t,e){if(t!=null){var n=V3??={},i=n[t]||0;i>=e||(n[t]=i+1,hv(t=Error(),"incident"),(function(s){Ha.setTimeout(()=>{throw s},0)})(t))}}function Hr(){return typeof BigInt=="function"}var Ka=typeof Symbol=="function"&&typeof Symbol()=="symbol";function Ds(t,e,n=!1){return typeof Symbol=="function"&&typeof Symbol()=="symbol"?n&&Symbol.for&&t?Symbol.for(t):t!=null?Symbol(t):Symbol():e}var sr,H3=Ds("jas",void 0,!0),Gg=Ds(void 0,"0di"),sl=Ds(void 0,"1oa"),ns=Ds(void 0,Symbol()),W3=Ds(void 0,"0ub"),X3=Ds(void 0,"0ubs"),Gf=Ds(void 0,"0ubsb"),$3=Ds(void 0,"0actk"),uv=Ds("m_m","Oa",!0),dv={Fa:{value:0,configurable:!0,writable:!0,enumerable:!1}},fv=Object.defineProperties,Ae=Ka?H3:"Fa",Vg=[];function yl(t,e){Ka||Ae in t||fv(t,dv),t[Ae]|=e}function Yt(t,e){Ka||Ae in t||fv(t,dv),t[Ae]=e}function Qa(t){return yl(t,34),t}function gl(t){return yl(t,8192),t}function pp(t,e){return 2&e&&(t|=2),1|t}Yt(Vg,7),sr=Object.freeze(Vg);var pv={};function $a(t){return t!=null&&t[uv]===pv}function Cn(t,e){return e===void 0?t.j!==zr&&!!(2&t.B[Ae]):!!(2&e)&&t.j!==zr}var zr={};function bu(t,e){if(t!=null){if(typeof t=="string")t=t?new ts(t,Wa):kr();else if(!(t instanceof ts))if(dp(t))t=t.length?new ts(new Uint8Array(t),Wa):kr();else{if(!e)throw Error();t=void 0}}return t}var eu=class{constructor(e,n,i){this.h=e,this.j=n,this.i=i}next(){var e=this.h.next();return e.done||(e.value=this.j.call(this.i,e.value)),e}[Symbol.iterator](){return this}};function mv(t,e,n){var i,s=128&e?0:-1,r=t.length;(i=!!r)&&(i=(i=t[r-1])!=null&&typeof i=="object"&&i.constructor===Object);var a=r+(i?-1:0);for(e=128&e?1:0;e<a;e++)n(e-s,t[e]);if(i){t=t[r-1];for(let o in t)!isNaN(o)&&n(+o,t[o])}}Object.freeze({});var q3={};function rr(t){return 128&t?q3:void 0}function wu(t){return t.Na=!0,t}var Y3=wu(t=>typeof t=="number"),Hg=wu(t=>typeof t=="string"),j3=wu(t=>typeof t=="boolean"),Tu=typeof Ha.BigInt=="function"&&typeof Ha.BigInt(0)=="bigint";function Ot(t){var e=t;if(Hg(e)){if(!/^\s*(?:-?[1-9]\d*|0)?\s*$/.test(e))throw Error(String(e))}else if(Y3(e)&&!Number.isSafeInteger(e))throw Error(String(e));return Tu?BigInt(t):t=j3(t)?t?"1":"0":Hg(t)?t.trim()||"0":String(t)}var Vf=wu(t=>Tu?t>=Z3&&t<=Q3:t[0]==="-"?Wg(t,J3):Wg(t,K3)),J3=Number.MIN_SAFE_INTEGER.toString(),Z3=Tu?BigInt(Number.MIN_SAFE_INTEGER):void 0,K3=Number.MAX_SAFE_INTEGER.toString(),Q3=Tu?BigInt(Number.MAX_SAFE_INTEGER):void 0;function Wg(t,e){if(t.length>e.length)return!1;if(t.length<e.length||t===e)return!0;for(let n=0;n<t.length;n++){let i=t[n],s=e[n];if(i>s)return!1;if(i<s)return!0}}var gv,ew=typeof Uint8Array.prototype.slice=="function";function Wr(t,e,n){var i=t<0;i&&(t=0-t);var s=t>>>0;return t=(t-s)/4294967296>>>0,i?gp(s,t,e,n):e.call(n,s,t)}function mp(t){var e=gv||=new DataView(new ArrayBuffer(8));return e.setFloat32(0,+t,!0),e.getUint32(0,!0)}function _v(t,e){var n=4294967296*e+(t>>>0);return Number.isSafeInteger(n)?n:Gr(t,e)}function tw(t,e){return Ot(Hr()?BigInt.asUintN(64,(BigInt(e>>>0)<<BigInt(32))+BigInt(t>>>0)):Gr(t,e))}function nw(t,e){var n=2147483648&e;return n&&(e=~e>>>0,(t=1+~t>>>0)==0&&(e=e+1>>>0)),typeof(t=_v(t,e))=="number"?n?-t:t:n?"-"+t:t}function vv(t,e){return Hr()?Ot(BigInt.asIntN(64,(BigInt.asUintN(32,BigInt(e))<<BigInt(32))+BigInt.asUintN(32,BigInt(t)))):Ot(Eu(t,e))}function Gr(t,e){if(t>>>=0,(e>>>=0)<=2097151)var n=""+(4294967296*e+t);else Hr()?n=""+(BigInt(e)<<BigInt(32)|BigInt(t)):(t=(16777215&t)+6777216*(n=16777215&(t>>>24|e<<8))+6710656*(e=e>>16&65535),n+=8147497*e,e*=2,t>=1e7&&(n+=t/1e7>>>0,t%=1e7),n>=1e7&&(e+=n/1e7>>>0,n%=1e7),n=e+Xg(n)+Xg(t));return n}function Xg(t){return t=String(t),"0000000".slice(t.length)+t}function Eu(t,e){return 2147483648&e?Hr()?""+(BigInt(0|e)<<BigInt(32)|BigInt(t>>>0)):"-"+gp(t,e,Gr):Gr(t,e)}function Xr(t,e,n){if(t.length<16)return Wr(Number(t),e,n);if(Hr())return t=BigInt(t),e.call(n,Number(t&BigInt(4294967295))>>>0,Number(t>>BigInt(32)&BigInt(4294967295)));var i=+(t[0]==="-"),s=0,r=0,a=t.length;for(let o=0+i,l=(a-i)%6+i;l<=a;o=l,l+=6)r*=1e6,(s=1e6*s+Number(t.slice(o,l)))>=4294967296&&(r+=Math.trunc(s/4294967296),s>>>=0),r>>>=0;return i?gp(s,r,e,n):e.call(n,s,r)}function gp(t,e,n,i){return e=~e,t?t=1+~t:e+=1,n.call(i,t>>>0,e>>>0)}function Ri(t){return Array.prototype.slice.call(t)}function xv(t){return(function(e,n=`unexpected value ${e}!`){throw Error(n)})(t,"Unknown format requested type for int64")}var Dr=typeof BigInt=="function"?BigInt.asIntN:void 0,hl=typeof BigInt=="function"?BigInt.asUintN:void 0,Ci=Number.isSafeInteger,Ml=Number.isFinite,ar=Math.trunc,iw=Ot(0);function Hf(t){if(typeof t!="number")throw Error(`Value of float/double field must be a number, found ${typeof t}: ${t}`);return t}function Kn(t){return t==null||typeof t=="number"?t:t==="NaN"||t==="Infinity"||t==="-Infinity"?Number(t):void 0}function tu(t){if(t!=null&&typeof t!="boolean"){var e=typeof t;throw Error(`Expected boolean but got ${e!="object"?e:t?Array.isArray(t)?"array":e:"null"}: ${t}`)}return t}var sw=/^-?([1-9][0-9]*|0)(\.[0-9]+)?$/;function eo(t){switch(typeof t){case"bigint":return!0;case"number":return Ml(t);case"string":return sw.test(t);default:return!1}}function Is(t){if(t!=null){if(!Ml(t))throw ml("enum");t|=0}return t}function $r(t){if(t==null)return t;if(typeof t=="string"&&t)t=+t;else if(typeof t!="number")return;return Ml(t)?0|t:void 0}function yv(t){if(t==null)return t;if(typeof t=="string"&&t)t=+t;else if(typeof t!="number")return;return Ml(t)?t>>>0:void 0}function Mv(t,e){if(e??=1024,!eo(t))throw ml("int64");var n=typeof t;switch(e){case 512:switch(n){case"string":return nu(t);case"bigint":return String(Dr(64,t));default:return Wf(t)}case 1024:switch(n){case"string":return Tv(t);case"bigint":return Ot(Dr(64,t));default:return Ot(Ci(t)?t:Wf(t))}case 0:switch(n){case"string":return nu(t);case"bigint":return Ot(Dr(64,t));default:return _p(t)}default:return xv(e)}}function Lf(t){return t==null?t:Mv(t)}function Sv(t){if(t[0]==="-")return!1;var e=t.length;return e<20||e===20&&t<="18446744073709551615"}function bv(t){var e=t.length;return t[0]==="-"?e<20||e===20&&t<="-9223372036854775808":e<19||e===19&&t<="9223372036854775807"}function _p(t){return t=ar(t),Ci(t)?t:Wr(t,nw)}function wv(t){return(t=ar(t))>=0&&Ci(t)?t:Wr(t,_v)}function Wf(t){return t=ar(t),Ci(t)?String(t):Wr(t,Eu)}function $g(t){return(t=ar(t))>=0&&Ci(t)?String(t):Wr(t,Gr)}function nu(t){var e=ar(Number(t));return Ci(e)?String(e):((e=t.indexOf("."))!==-1&&(t=t.substring(0,e)),bv(t)?t:Xr(t,Eu))}function Tv(t){var e=ar(Number(t));return Ci(e)?Ot(e):((e=t.indexOf("."))!==-1&&(t=t.substring(0,e)),Hr()?Ot(Dr(64,BigInt(t))):Ot(bv(t)?t:Xr(t,Eu)))}function Xf(t){var e=ar(Number(t));return Ci(e)&&e>=0?String(e):((e=t.indexOf("."))!==-1&&(t=t.substring(0,e)),Sv(t)?t:Xr(t,Gr))}function iu(t){var e=typeof t;return t==null?t:e==="bigint"?Ot(Dr(64,t)):eo(t)?e==="string"?Tv(t):Ot(Ci(t)?t:Wf(t)):void 0}function vp(t){if(t==null)return t;var e=typeof t;if(e==="bigint")return Ot(Dr(64,t));if(eo(t)){if(e==="string")return nu(t);if(e==="number")return _p(t)}}function Ev(t){if(t==null||typeof t=="string"||t instanceof ts)return t}function Av(t){if(typeof t!="string")throw Error();return t}function As(t){if(t!=null&&typeof t!="string")throw Error();return t}function dn(t){return t==null||typeof t=="string"?t:void 0}function xp(t,e,n,i){return $a(t)?t:Array.isArray(t)?((i=(n=0|t[Ae])|32&i|2&i)!==n&&Yt(t,i),new e(t)):(n?2&i?((t=e[Gg])||(Qa((t=new e).B),t=e[Gg]=t),e=t):e=new e:e=void 0,e)}function rw(t,e,n){return e?Mv(t,1024):iu(t)??(n?iw:void 0)}function aw(t){return t}var ow={},lw=(function(){try{return Su(new class extends Map{constructor(){super()}}),!1}catch{return!0}})(),dl=class{constructor(){this.h=new Map}get(e){return this.h.get(e)}set(e,n){return this.h.set(e,n),this.size=this.h.size,this}delete(e){return e=this.h.delete(e),this.size=this.h.size,e}clear(){this.h.clear(),this.size=this.h.size}has(e){return this.h.has(e)}entries(){return this.h.entries()}keys(){return this.h.keys()}values(){return this.h.values()}forEach(e,n){return this.h.forEach(e,n)}[Symbol.iterator](){return this.entries()}},cw=lw?(Object.setPrototypeOf(dl.prototype,Map.prototype),Object.defineProperties(dl.prototype,{size:{value:0,configurable:!0,enumerable:!0,writable:!0}}),dl):class extends Map{constructor(){super()}};function qg(t){return t}function Df(t){if(2&t.N)throw Error("Cannot mutate an immutable Map")}var hw,Ps=class extends cw{constructor(t,e,n=qg,i=qg){super(),this.N=0|t[Ae],this.P=e,this.aa=n,this.pa=this.P?uw:i;for(let s=0;s<t.length;s++){let r=t[s],a=n(r[0],!1,!0),o=r[1];e?o===void 0&&(o=null):o=i(r[1],!1,!0,void 0,void 0,this.N),super.set(a,o)}}da(t){return gl(Array.from(super.entries(),t))}clear(){Df(this),super.clear()}delete(t){return Df(this),super.delete(this.aa(t,!0,!1))}entries(){if(this.P){var t=super.keys();t=new eu(t,dw,this)}else t=super.entries();return t}values(){if(this.P){var t=super.keys();t=new eu(t,Ps.prototype.get,this)}else t=super.values();return t}forEach(t,e){this.P?super.forEach((n,i,s)=>{t.call(e,s.get(i),i,s)}):super.forEach(t,e)}set(t,e){return Df(this),(t=this.aa(t,!0,!1))==null?this:e==null?(super.delete(t),this):super.set(t,this.pa(e,!0,!0,this.P,!1,this.N))}Ka(t){var e=this.aa(t[0],!1,!0);t=t[1],t=this.P?t===void 0?null:t:this.pa(t,!1,!0,void 0,!1,this.N),super.set(e,t)}has(t){return super.has(this.aa(t,!1,!1))}get(t){t=this.aa(t,!1,!1);var e=super.get(t);if(e!==void 0){var n=this.P;return n?((n=this.pa(e,!1,!0,n,this.Da,this.N))!==e&&super.set(t,n),n):e}}[Symbol.iterator](){return this.entries()}};function uw(t,e,n,i,s,r){return t=xp(t,i,n,r),s&&(t=Mp(t)),t}function dw(t){return[t,this.get(t)]}function Yg(){return hw||=new Ps(Qa([]),void 0,void 0,void 0,ow)}function Au(t){return ns?t[ns]:void 0}function su(t,e){for(let n in t)!isNaN(n)&&e(t,+n,t[n])}Ps.prototype.toJSON=void 0;var fw,pw,mw,$f=class{};function gw(t,e){e<100||Xa(X3,1)}function Ru(t,e,n,i){var s=i!==void 0;i=!!i;var r,a=ns;!s&&Ka&&a&&(r=t[a])&&su(r,gw),a=[];var o=t.length;r=4294967295;var l=!1,c=!!(64&e),h=c?128&e?0:-1:void 0;if(!(1&e)){var u=o&&t[o-1];u!=null&&typeof u=="object"&&u.constructor===Object?r=--o:u=void 0,!c||128&e||s||(l=!0,r=(fw??aw)(r-h,h,t,u,void 0)+h)}e=void 0;for(var d=0;d<o;d++){let p=t[d];if(p!=null&&(p=n(p,i))!=null)if(c&&d>=r){let _=d-h;(e??={})[_]=p}else a[d]=p}if(u)for(let p in u){if((o=u[p])==null||(o=n(o,i))==null)continue;let _;d=+p,c&&!Number.isNaN(d)&&(_=d+h)<r?a[_]=o:(e??={})[p]=o}return e&&(l?a.push(e):a[r]=e),s&&(n=ns)&&(t=Au(t))&&t instanceof $f&&(a[n]=(function(p){var _=new $f;return su(p,(v,f,m)=>{_[f]=Ri(m)}),_.h=p.h,_})(t)),a}function _w(t){return t[0]=_l(t[0]),t[1]=_l(t[1]),t}function _l(t){switch(typeof t){case"number":return Number.isFinite(t)?t:""+t;case"bigint":return Vf(t)?Number(t):""+t;case"boolean":return t?1:0;case"object":if(Array.isArray(t)){var e=0|t[Ae];return t.length===0&&1&e?void 0:Ru(t,e,_l)}if($a(t))return Rv(t);if(t instanceof ts){if((e=t.h)==null)t="";else if(typeof e=="string")t=e;else{if(ov){for(var n="",i=0,s=e.length-10240;i<s;)n+=String.fromCharCode.apply(null,e.subarray(i,i+=10240));n+=String.fromCharCode.apply(null,i?e.subarray(i):e),e=btoa(n)}else{n===void 0&&(n=0),av(),n=rv[n],i=Array(Math.floor(e.length/3)),s=n[64]||"";let c=0,h=0;for(;c<e.length-2;c+=3){var r=e[c],a=e[c+1],o=e[c+2],l=n[r>>2];r=n[(3&r)<<4|a>>4],a=n[(15&a)<<2|o>>6],o=n[63&o],i[h++]=l+r+a+o}switch(l=0,o=s,e.length-c){case 2:o=n[(15&(l=e[c+1]))<<2]||s;case 1:e=e[c],i[h]=n[e>>2]+n[(3&e)<<4|l>>4]+o+s}e=i.join("")}t=t.h=e}return t}return t instanceof Ps?t=t.size!==0?t.da(_w):void 0:void 0}return t}function Rv(t){return Ru(t=t.B,0|t[Ae],_l)}function Nr(t,e){return Cv(t,e[0],e[1])}function Cv(t,e,n,i=0){if(t==null){var s=32;n?(t=[n],s|=128):t=[],e&&(s=-16760833&s|(1023&e)<<14)}else{if(!Array.isArray(t))throw Error("narr");if(s=0|t[Ae],Bg&&1&s)throw Error("rfarr");if(2048&s&&!(2&s)&&(function(){if(Bg)throw Error("carr");Xa($3,5)})(),256&s)throw Error("farr");if(64&s)return(s|i)!==s&&Yt(t,s|i),t;if(n&&(s|=128,n!==t[0]))throw Error("mid");e:{s|=64;var r=(n=t).length;if(r){var a=r-1;let l=n[a];if(l!=null&&typeof l=="object"&&l.constructor===Object){if((a-=e=128&s?0:-1)>=1024)throw Error("pvtlmt");for(var o in l)(r=+o)<a&&(n[r+e]=l[o],delete l[o]);s=-16760833&s|(1023&a)<<14;break e}}if(e){if((o=Math.max(e,r-(128&s?0:-1)))>1024)throw Error("spvt");s=-16760833&s|(1023&o)<<14}}}return Yt(t,64|s|i),t}function vw(t,e){if(typeof t!="object")return t;if(Array.isArray(t)){var n=0|t[Ae];return t.length===0&&1&n?void 0:jg(t,n,e)}if($a(t))return Jg(t);if(t instanceof Ps){if(2&(e=t.N))return t;if(!t.size)return;if(n=Qa(t.da()),t.P)for(t=0;t<n.length;t++){let i=n[t],s=i[1];s=s==null||typeof s!="object"?void 0:$a(s)?Jg(s):Array.isArray(s)?jg(s,0|s[Ae],!!(32&e)):void 0,i[1]=s}return n}return t instanceof ts?t:void 0}function jg(t,e,n){return 2&e||(!n||4096&e||16&e?t=to(t,e,!1,n&&!(16&e)):(yl(t,34),4&e&&Object.freeze(t))),t}function yp(t,e,n){return t=new t.constructor(e),n&&(t.j=zr),t.o=zr,t}function Jg(t){var e=t.B,n=0|e[Ae];return Cn(t,n)?t:Sp(t,e,n)?yp(t,e):to(e,n)}function Iv(t){var e=t.B,n=0|e[Ae];return Sp(t,e,n)?yp(t,e,!0):new t.constructor(to(e,n,!1))}function to(t,e,n,i){return i??=!!(34&e),t=Ru(t,e,vw,i),i=32,n&&(i|=2),Yt(t,e=16769217&e|i),t}function Mp(t){var e=t.B,n=0|e[Ae];return Cn(t,n)?Sp(t,e,n)?yp(t,e,!0):new t.constructor(to(e,n,!1)):t}function no(t){if(t.j!==zr)return!1;var e=t.B;return yl(e=to(e,0|e[Ae]),2048),t.B=e,t.j=void 0,t.o=void 0,!0}function qr(t){if(!no(t)&&Cn(t,0|t.B[Ae]))throw Error()}function or(t,e){e===void 0&&(e=0|t[Ae]),32&e&&!(4096&e)&&Yt(t,4096|e)}function Sp(t,e,n){return!!(2&n)||!(!(32&n)||4096&n)&&(Yt(e,2|n),t.j=zr,!0)}var Pv=Ot(0),er={};function Lt(t,e,n,i){if((e=is(t.B,e,void 0,i))!==null||n&&t.o!==zr)return e}function is(t,e,n,i){if(e===-1)return null;var s=e+(n?0:-1),r=t.length-1;if(!(r<1+(n?0:-1))){if(s>=r){var a=t[r];if(a!=null&&typeof a=="object"&&a.constructor===Object){n=a[e];var o=!0}else{if(s!==r)return;n=a}}else n=t[s];if(i&&n!=null){if((i=i(n))==null)return i;if(!Object.is(i,n))return o?a[e]=i:t[s]=i,i}return n}}function $e(t,e,n,i){qr(t);var s=t.B;return qt(s,0|s[Ae],e,n,i),t}function qt(t,e,n,i,s){var r=n+(s?0:-1),a=t.length-1;if(a>=1+(s?0:-1)&&r>=a){let o=t[a];if(o!=null&&typeof o=="object"&&o.constructor===Object)return o[n]=i,e}return r<=a?(t[r]=i,e):(i!==void 0&&(n>=(a=(e??=0|t[Ae])>>14&1023||536870912)?i!=null&&(t[a+(s?0:-1)]={[n]:i}):t[r]=i),e)}function Lv(t,e){return $a(t=is(t.B,e))||Array.isArray(t)}function Dv(t,e,n){return Lv(t,e=Ov(t,n)===e?e:-1)}function Pr(t,e,n,i,s){var r=t.B,a=0|r[Ae];i=i&&i!==4?i!==1&&(t?Cn(t,a):2&a)?1:i:4,s=!!s||i===3,i===2&&no(t)&&(a=0|(r=t.B)[Ae]);var o=(t=bp(r,e))===sr?7:0|t[Ae],l=pp(o,a),c=!(4&l);if(c){let h=0,u=0;for(;h<t.length;h++){let d=n(t[h]);d!=null&&(t[u++]=d)}u<h&&(t.length=u),n=-513&l|4,l=n&=-1025,l&=-4097}return l!==o&&(Yt(t,l),2&l&&Object.freeze(t)),Nv(t,l,r,a,e,i,c,s)}function Nv(t,e,n,i,s,r,a,o){var l=e,c=qa(e);return c&&r===2&&(t=Ri(t),l=0,e=Fr(e,i),i=qt(n,i,s,t),c=!1),c||(r===1||r===4&&(2&e||!(16&e)&&32&i)?((e|=!t.length||a&&!(4096&e)||32&i&&!(4096&e||16&e)?2:256)!==l&&Yt(t,e),Object.freeze(t)):(o||(e|=16),e!==l&&Yt(t,e))),2&e||!(4096&e||16&e)||or(n,i),t}function bp(t,e,n){return t=is(t,e,n),Array.isArray(t)?t:sr}function qa(t){return!!(2&t)&&!!(4&t)||!!(256&t)}function Fv(t){return bu(t,!0)}function Uv(t){t=Ri(t);for(let e=0;e<t.length;e++){let n=t[e]=Ri(t[e]);Array.isArray(n[1])&&(n[1]=Qa(n[1]))}return gl(t)}function Ba(t,e,n,i){qr(t),qt(t=t.B,0|t[Ae],e,(i==="0"?Number(n)===0:n===i)?void 0:n)}function lr(t,e,n){if(2&e)throw Error();var i=rr(e),s=bp(t,n,i),r=s===sr?7:0|s[Ae],a=pp(r,e);return(2&a||qa(a)||16&a)&&(a===r||qa(a)||Yt(s,a),s=Ri(s),r=0,a=Fr(a,e),qt(t,e,n,s,i)),(a&=-1549)!==r&&Yt(s,a),s}function Ov(t,e){return Tp(wp(t=t.B),t,void 0,e)}function wp(t){if(Ka)return t[sl]??(t[sl]=new Map);if(sl in t)return t[sl];var e=new Map;return Object.defineProperty(t,sl,{value:e}),e}function Bv(t,e,n,i,s){var r=wp(t),a=Tp(r,t,e,n,s);return a!==i&&(a&&(e=qt(t,e,a,void 0,s)),r.set(n,i)),e}function Tp(t,e,n,i,s){var r=t.get(i);if(r!=null)return r;r=0;for(let a=0;a<i.length;a++){let o=i[a];is(e,o,s)!=null&&(r!==0&&(n=qt(e,n,r,void 0,s)),r=o)}return t.set(i,r),r}function Ep(t,e,n){var i=0|t[Ae],s=rr(i),r=is(t,n,s);if($a(r)){if(!Cn(r))return no(r),r.B;var a=r.B}else Array.isArray(r)&&(a=r,2&i&&Qa(a));if(a){let o=0|a[Ae];2&o&&(a=to(a,o))}return(a=Nr(a,e))!==r&&qt(t,i,n,a,s),a}function xw(t,e,n,i,s){var r=!1;if(i=(function(a,o,l,c){return is(a,o,l,c)})(t,i,s,a=>{var o=xp(a,n,!1,e);return r=o!==a&&o!=null,o}),i!=null)return r&&!Cn(i)&&or(t,e),i}function pt(t,e,n,i){var s=t.B,r=0|s[Ae];if((e=xw(s,r,e,n,i))==null)return e;if(!Cn(t,r=0|s[Ae])){let a=Mp(e);a!==e&&(no(t)&&(r=0|(s=t.B)[Ae]),or(s,r=qt(s,r,n,e=a,i)))}return e}function kv(t,e,n,i,s,r,a,o){r=r&&r!==4?r!==1&&(t?Cn(t,n):2&n)?1:r:4,a=!!a||r===3;var l=!!o&&!(t?Cn(t,n):2&n);(r===2||l)&&t&&no(t)&&(n=0|(e=t.B)[Ae]);var c=(t=bp(e,s))===sr?7:0|t[Ae],h=pp(c,n);if(o=!(4&h)){var u=t,d=n;let p=!!(2&h);p&&(d|=2);let _=!p,v=!0,f=0,m=0;for(;f<u.length;f++){let M=xp(u[f],i,!1,d);if(M instanceof i){if(!p){let E=Cn(M);_&&=!E,v&&=E}u[m++]=M}}m<f&&(u.length=m),h|=4,h=v?-4097&h:4096|h,h=_?8|h:-9&h}if(h!==c&&(Yt(t,h),2&h&&Object.freeze(t)),l&&!(8&h||!t.length&&(r===1||r===4&&(2&h||!(16&h)&&32&n)))){for(qa(h)&&(t=Ri(t),h=Fr(h,n),n=qt(e,n,s,t)),i=t,l=h,c=0;c<i.length;c++)(u=i[c])!==(h=Mp(u))&&(i[c]=h);l|=8,Yt(t,h=l=i.length?4096|l:-4097&l)}return Nv(t,h,e,n,s,r,o,a)}function Yr(t,e,n){var i=t.B;return kv(t,i,0|i[Ae],e,n,void 0,!1,!0)}function zv(t){return t==null&&(t=void 0),t}function Ne(t,e,n,i,s){return $e(t,n,i=zv(i),s),i&&!Cn(i)&&or(t.B),t}function Rs(t,e,n,i){e:{var s=i=zv(i);qr(t);let r=t.B,a=0|r[Ae];if(s==null){let o=wp(r);if(Tp(o,r,a,n)!==e)break e;o.set(n,0)}else a=Bv(r,a,n,e);qt(r,a,e,s)}return i&&!Cn(i)&&or(t.B),t}function qf(t,e,n){qr(t);var i=t.B,s=0|i[Ae];if(n==null)qt(i,s,e);else{var r=n===sr?7:0|n[Ae],a=r,o=qa(r),l=o||Object.isFrozen(n),c=!0,h=!0;for(let d=0;d<n.length;d++){var u=n[d];o||(u=Cn(u),c&&=!u,h&&=u)}o||(r=c?13:5,r=h?-4097&r:4096|r),l&&r===a||(n=Ri(n),a=0,r=Fr(r,s)),r!==a&&Yt(n,r),s=qt(i,s,e,n),2&r||!(4096&r||16&r)||or(i,s)}return t}function Fr(t,e){return-273&(2&e?2|t:-3&t)}function ru(t,e,n,i){qr(t);var s=t.B;t=kv(t,s,0|s[Ae],n,e,2,!0),i=i??new n,t.push(i),e=n=t===sr?7:0|t[Ae],(i=Cn(i))?(n&=-9,t.length===1&&(n&=-4097)):n|=4096,n!==e&&Yt(t,n),i||or(s)}function hi(t,e,n){return $r(Lt(t,e,n))}function Rn(t,e){return Lt(t,e,void 0,Kn)??0}function Yf(t,e,n,i){return pt(t,e,n=Ov(t,i)===n?n:-1,void 0)}function Ii(t,e,n){if(n!=null){if(typeof n!="number"||!Ml(n))throw ml("int32");n|=0}$e(t,e,n)}function $h(t,e,n){return $e(t,e,n==null?n:(function(i){if(r??=1024,!eo(i))throw ml("uint64");var s=typeof i;switch(r){case 512:switch(s){case"string":return Xf(i);case"bigint":return String(hl(64,i));default:return $g(i)}case 1024:switch(s){case"string":var r=ar(Number(i));return Ci(r)&&r>=0?i=Ot(r):((r=i.indexOf("."))!==-1&&(i=i.substring(0,r)),i=Hr()?Ot(hl(64,BigInt(i))):Ot(Sv(i)?i:Xr(i,Gr))),i;case"bigint":return Ot(hl(64,i));default:return Ot(i>=0&&Ci(i)?i:$g(i))}case 0:switch(s){case"string":return Xf(i);case"bigint":return Ot(hl(64,i));default:return wv(i)}default:return xv(r)}})(n))}function Le(t,e,n){$e(t,e,n==null?n:Hf(n))}function ui(t,e,n){Ba(t,e,As(n),"")}function au(t,e,n){{qr(t);let a=t.B,o=0|a[Ae];if(n==null)qt(a,o,e);else{var i=t=n===sr?7:0|n[Ae],s=qa(t),r=s||Object.isFrozen(n);for(s||(t=0),r||(n=Ri(n),i=0,t=Fr(t,o),r=!1),t|=5,t|=(4&t?512&t?512:1024&t?1024:0:void 0)??1024,s=0;s<n.length;s++){let l=n[s],c=Av(l);Object.is(l,c)||(r&&(n=Ri(n),i=0,t=Fr(t,o),r=!1),n[s]=c)}t!==i&&(r&&(n=Ri(n),t=Fr(t,o)),Yt(n,t)),qt(a,o,e,n)}}}function Cu(t,e,n){qr(t),Pr(t,e,dn,2,!0).push(Av(n))}var Na=class{constructor(t,e,n){if(this.buffer=t,n&&!e)throw Error();this.h=e}};function Iu(t,e){if(typeof t=="string")return new Na(lv(t),e);if(Array.isArray(t))return new Na(new Uint8Array(t),e);if(t.constructor===Uint8Array)return new Na(t,!1);if(t.constructor===ArrayBuffer)return t=new Uint8Array(t),new Na(t,!1);if(t.constructor===ts)return e=fp(t)||new Uint8Array(0),new Na(e,!0,t);if(t instanceof Uint8Array)return t=t.constructor===Uint8Array?t:new Uint8Array(t.buffer,t.byteOffset,t.byteLength),new Na(t,!1);throw Error()}function Ap(t,e){var n=0,i=0,s=0,r=t.j,a=t.h;do{var o=r[a++];n|=(127&o)<<s,s+=7}while(s<32&&128&o);if(s>32)for(i|=(127&o)>>4,s=3;s<32&&128&o;s+=7)i|=(127&(o=r[a++]))<<s;if(Ur(t,a),!(128&o))return e(n>>>0,i>>>0);throw Error()}function Rp(t){for(var e=0,n=t.h,i=n+10,s=t.j;n<i;){let r=s[n++];if(e|=r,!(128&r))return Ur(t,n),!!(127&e)}throw Error()}function Ls(t){return Gv(t,!1)}function Gv(t,e){var n=t.j,i=t.h,s=n[i++],r=127&s;if(128&s&&(r|=(127&(s=n[i++]))<<7,128&s&&(r|=(127&(s=n[i++]))<<14,128&s&&(r|=(127&(s=n[i++]))<<21,128&s)))){if(r|=(s=n[i++])<<28,e){if(240&s)throw Error()}else if(128&s&&128&n[i++]&&128&n[i++]&&128&n[i++]&&128&n[i++]&&128&n[i++])throw Error()}return Ur(t,i),r}function ss(t){return Ls(t)>>>0}function ou(t){return Ap(t,vv)}function jf(t){var e=t.j,n=t.h,i=e[n+0],s=e[n+1],r=e[n+2];return e=e[n+3],Ur(t,t.h+4),(i|s<<8|r<<16|e<<24)>>>0}function lu(t){var e=jf(t);t=2*(e>>31)+1;var n=e>>>23&255;return e&=8388607,n==255?e?NaN:t*(1/0):n==0?1401298464324817e-60*t*e:t*Math.pow(2,n-150)*(e+8388608)}function yw(t){return Ls(t)}function Ur(t,e){if(t.h=e,e>t.i)throw Error()}function Vv(t,e){if(e<0)throw Error();var n=t.h;if((e=n+e)>t.i)throw Error();return t.h=e,n}function Hv(t,e){if(e==0)return kr();var n=Vv(t,e);return t.fa&&t.v?n=t.j.subarray(n,n+e):(t=t.j,n=n===(e=n+e)?new Uint8Array(0):ew?t.slice(n,e):new Uint8Array(t.subarray(n,e))),n.length==0?kr():new ts(n,Wa)}var Mw=class{constructor(t,e,n,i){this.j=null,this.v=!1,this.h=this.i=this.o=0,this.init(t,e,n,i)}init(t,e,n,{fa:i=!1,oa:s=!1}={}){this.fa=i,this.oa=s,t&&(t=Iu(t,this.oa),this.j=t.buffer,this.v=t.h,this.o=e||0,this.i=n!==void 0?this.o+n:this.j.length,this.h=this.o)}clear(){this.j=null,this.v=!1,this.h=this.i=this.o=0,this.fa=!1}},Zg=[],Ya=0;function Wv(t,e,n,i){if(cu.length){let s=cu.pop();return s.C(i),s.h.init(t,e,n,i),s}return new Sw(t,e,n,i)}function Xv(t){t.h.clear(),t.i=-1,t.j=-1,cu.length<100&&cu.push(t)}function $v(t){var e=t.h;if(e.h==e.i)return!1;t.o=t.h.h;var n=U3?Gv(t.h,!0)>>>0:ss(t.h);if(e=n>>>3,!((n&=7)>=0&&n<=5)||e<1)throw Error();return t.i=e,t.j=n,!0}function qh(t){try{switch(t.j){case 0:t.j!=0?qh(t):Rp(t.h);break;case 1:var e=t.h;Ur(e,e.h+8);break;case 2:if(t.j!=2)qh(t);else{var n=ss(t.h),i=t.h;Ur(i,i.h+n)}break;case 5:var s=t.h;Ur(s,s.h+4);break;case 3:qv();let r=t.i;try{for(;;){if(!$v(t))throw Error();if(t.j==4){if(t.i!=r)throw Error();break}qh(t)}}catch(a){throw a instanceof RangeError?new SyntaxError:a}finally{Ya>0&&Ya--}break;default:throw Error()}}catch(r){throw r instanceof RangeError?new SyntaxError:r}}function qv(){if(Ya>=100)throw new SyntaxError;Ya++}function Sl(t,e,n){var i=t.h.i,s=ss(t.h),r=(s=t.h.h+s)-i;if(r<=0&&(t.h.i=s,n(e,t,void 0,void 0,void 0),r=s-t.h.h),r)throw Error();return t.h.h=s,t.h.i=i,e}function Cp(t){var e=ss(t.h),n=Vv(t=t.h,e);if(t=t.j,N3){var i,s=t;(i=Pf)||(i=Pf=new TextDecoder("utf-8",{fatal:!0})),e=n+e,s=n===0&&e===s.length?s:s.subarray(n,e);try{var r=i.decode(s)}catch(o){if(Gh===void 0){try{i.decode(new Uint8Array([128]))}catch{}try{i.decode(new Uint8Array([97])),Gh=!0}catch{Gh=!1}}throw!Gh&&(Pf=void 0),o}}else{e=(r=n)+e,n=[];let o,l=null;for(;r<e;){var a=t[r++];a<128?n.push(a):a<224?r>=e?Ir():(o=t[r++],a<194||(192&o)!=128?(r--,Ir()):n.push((31&a)<<6|63&o)):a<240?r>=e-1?Ir():(o=t[r++],(192&o)!=128||a===224&&o<160||a===237&&o>=160||(192&(i=t[r++]))!=128?(r--,Ir()):n.push((15&a)<<12|(63&o)<<6|63&i)):a<=244?r>=e-2?Ir():(o=t[r++],(192&o)!=128||o-144+(a<<28)>>30||(192&(i=t[r++]))!=128||(192&(s=t[r++]))!=128?(r--,Ir()):(a=(7&a)<<18|(63&o)<<12|(63&i)<<6|63&s,a-=65536,n.push(55296+(a>>10&1023),56320+(1023&a)))):Ir(),n.length>=8192&&(l=Og(l,n),n.length=0)}r=Og(l,n)}return r}function Ip(t){var e=ss(t.h);return Hv(t.h,e)}function bl(t,e,n){var i=ss(t.h);for(i=t.h.h+i;t.h.h<i;)n.push(e(t.h))}var Sw=class{constructor(t,e,n,i){if(Zg.length){let s=Zg.pop();s.init(t,e,n,i),t=s}else t=new Mw(t,e,n,i);this.h=t,this.o=this.h.h,this.j=this.i=-1,this.C(i)}C({ua:t=!1}={}){this.ua=t}},cu=[];function bw(t,e){return new hu(t,e)}function ww(t,e){return new uu(t,e)}function Tw(t){return new hu(4294967295&t,Math.floor(t/4294967296))}var Ew,hu=class{constructor(t,e){this.j=t>>>0,this.h=e>>>0}};function Aw(t){return new uu(4294967295&t,Math.floor(t/4294967296))}var Rw,Kg,Qg,e_,Nf,t_,rl,Vh,uu=class{constructor(t,e){this.j=t>>>0,this.h=e>>>0}};function Yv(t,e,n){return typeof BigInt64Array<"u"?(rl||(rl=new BigInt64Array(1),Vh=new Uint32Array(rl.buffer),rl[0]=BigInt(1),t_=Vh[0]===1),rl[0]=t,new e(Vh[t=t_?0:1],Vh[1-t])):(Nf||(Kg=BigInt(Number.MIN_SAFE_INTEGER),Qg=BigInt(Number.MAX_SAFE_INTEGER),e_=BigInt(4294967295),Nf=BigInt(32)),t>=Kg&&t<=Qg?n(Number(t)):(t=BigInt.asUintN(64,t),new e(Number(t&e_),Number(t>>Nf))))}function nr(t,e,n){for(;n>0||e>127;)t.h.push(127&e|128),e=(e>>>7|n<<25)>>>0,n>>>=7;t.h.push(e)}function vl(t,e){t.h.push(e>>>0&255),t.h.push(e>>>8&255),t.h.push(e>>>16&255),t.h.push(e>>>24&255)}function io(t,e){for(;e>127;)t.h.push(127&e|128),e>>>=7;t.h.push(e)}function wl(t,e){if(e>=0)io(t,e);else{for(let n=0;n<9;n++)t.h.push(127&e|128),e>>=7;t.h.push(1)}}var Cw=class{constructor(){this.h=[]}length(){return this.h.length}end(){var t=this.h;return this.h=[],t}};function jv(t,e){nr(this,t,e)}function Iw(t,e){var n=e>>31;nr(this,(t<<1^n)>>>0,e=((e<<1|t>>>31)^n)>>>0)}function ja(t,e){e.length!==0&&(t.i.push(e),t.j+=e.length)}function Pn(t,e,n){io(t.h,8*e+n)}function Pp(t,e){return Pn(t,e,2),e=t.h.end(),ja(t,e),e.push(t.j),e}function Lp(t,e){var n=e.pop();for(n=t.j+t.h.length()-n;n>127;)e.push(127&n|128),n>>>=7,t.j++;e.push(n),t.j++}function Jv(t,e,n){if(n!=null)switch(Pn(t,e,0),typeof n){case"number":Wr(n,jv,t.h);break;case"bigint":e=Yv(n,uu,Aw),nr(t.h,e.j,e.h);break;default:e=n?/^-?\d+$/.test(n)?Xr(n,ww):null:Rw||=new uu(0,0),nr(t.h,e.j,e.h)}}function Tl(t,e,n){Pn(t,e,2),io(t.h,n.length),ja(t,t.h.end()),ja(t,n)}function du(t,e,n,i){n!=null&&(e=Pp(t,e),i(n,t),Lp(t,e))}var Pw=class{constructor(){this.i=[],this.j=0,this.h=new Cw}};function fi(){var t=class{constructor(){throw Error()}};return Object.setPrototypeOf(t,t.prototype),t}var Dp=fi(),Zv=fi(),Np=fi(),Pu=fi(),Fp=fi(),Lu=fi(),Lw=fi(),Dw=fi(),Du=fi(),Nw=fi(),Nu=fi(),Up=fi();function Ns(t,e,n){var i=t.B;ns&&ns in i&&(i=i[ns])&&delete i[e.h],i=rr(0|t.B[Ae]),e.j?e.o(t,e.j,e.h,n,i):e.o(t,e.h,n,i)}var ye=class{constructor(t,e){this.B=Cv(t,e,void 0,2048)}toJSON(){return Rv(this)}v(){var t=AT,e=this.B,n=t.h,i=ns;return Ka&&i&&e[i]?.[n]!=null&&Xa(W3,3),e=rr(0|this.B[Ae]),t.j?t.i(this,t.j,t.h,e):t.i(this,t.h,t.defaultValue,e)}};ye.prototype[uv]=pv,ye.prototype.toString=function(){return this.B.toString()};var so=class{constructor(t,e,n){this.h=t,this.j=e,t=Dp,this.i=!!t&&n===t||!1}};function Fu(t,e){return new so(t,e,Dp)}function Kv(t,e,n,i,s){du(t,n,n1(e,i),s)}var Qv,e1,Fw=Fu(function(t,e,n,i,s){return t.j===2&&(Sl(t,Ep(e,i,n),s),!0)},Kv),Uw=Fu(function(t,e,n,i,s){return t.j===2&&(Sl(t,Ep(e,i,n),s),!0)},Kv),Uu=Symbol(),Ou=Symbol(),Jf=Symbol(),n_=Symbol(),i_=Symbol();function jr(t,e,n,i){var s=i[t];if(s)return s;(s={}).Ca=i,s.ba=(function(u){switch(typeof u){case"boolean":return pw||=[0,void 0,!0];case"number":return u>0?void 0:u===0?mw||=[0,void 0]:[-u,void 0];case"string":return[0,u];case"object":return u}})(i[0]);var r=i[1],a=1;r&&r.constructor===Object&&(s.extensions=r,typeof(r=i[++a])=="function"&&r.length>0&&(s.va=!0,Qv??=r,e1??=i[a+1],r=i[a+=2]));for(var o={};r&&Array.isArray(r)&&r.length&&typeof r[0]=="number"&&r[0]>0;){for(var l=0;l<r.length;l++)o[r[l]]=r;r=i[++a]}for(l=1;r!==void 0;){let u;typeof r=="number"&&(l+=r,r=i[++a]);var c=void 0;if(r instanceof so?u=r:(u=Fw,a--),u?.i){r=i[++a],c=i;var h=a;typeof r=="function"&&(r=r(),c[h]=r),c=r}for(h=l+1,typeof(r=i[++a])=="number"&&r<0&&(h-=r,r=i[++a]);l<h;l++){let d=o[l];c?n(s,l,u,c,d):e(s,l,u,d)}}return i[t]=s}function t1(t){return Array.isArray(t)?t[0]instanceof so?t:[Uw,t]:[t,void 0]}function n1(t,e){return t instanceof ye?t.B:Array.isArray(t)?Nr(t,e):void 0}function Op(t,e,n,i){var s=n.h;t[e]=i?(r,a,o)=>s(r,a,o,i):s}function Bp(t,e,n,i,s){var r,a,o=n.h;t[e]=(l,c,h)=>o(l,c,h,a||=jr(Ou,Op,Bp,i).ba,r||=kp(i),s)}function kp(t){var e=t[Jf];if(e!=null)return e;var n=jr(Ou,Op,Bp,t);return e=n.va?(i,s)=>Qv(i,s,n):(i,s)=>{e:{qv();try{for(;$v(s)&&s.j!=4;){let d=s.i,p=n[d];if(p==null){let _=n.extensions;if(_){let v=_[d];if(v){let f=Bw(v);f!=null&&(p=n[d]=f)}}}if(p==null||!p(s,i,d)){var r=s;let _=r.o;if(qh(r),r.ua)var a=void 0;else{let v=r.h.h-_;r.h.h=_,a=Hv(r.h,v)}r=void 0;var o=i,l=d,c=a;c&&((r=o[ns]??(o[ns]=new $f))[l]??(r[l]=[])).push(c)}}let u=Au(i);u&&(u.h=n.Ca[i_]);var h=!0;break e}catch(u){throw u instanceof RangeError?new SyntaxError:u}finally{Ya>0&&Ya--}h=void 0}return h},t[Jf]=e,t[i_]=Ow.bind(t),e}function Ow(t,e,n,i){var s=this[Ou],r=this[Jf],a=Nr(void 0,s.ba),o=Au(t);if(o){var l=!1,c=s.extensions;if(c){if(s=(h,u,d)=>{if(d.length!==0)if(c[u])for(let p of d){h=Wv(p);try{l=!0,r(a,h)}finally{Xv(h)}}else i?.(t,u,d)},e==null)su(o,s);else if(o!=null){let h=o[e];h&&s(o,e,h)}if(l){let h=0|t[Ae];if(2&h&&2048&h&&!n?.Qa)throw Error();let u=rr(h),d=(p,_)=>{if(is(t,p,u)!=null){if(n?.Pa===1)return;throw Error()}_!=null&&(h=qt(t,h,p,_,u)),delete o[p]};e==null?mv(a,0|a[Ae],(p,_)=>{d(p,_)}):d(e,is(a,e,u))}}}}function Bw(t){var e=(t=t1(t))[0].h;if(t=t[1]){let n=kp(t),i=jr(Ou,Op,Bp,t).ba;return(s,r,a)=>e(s,r,a,i,n)}return e}function Bu(t,e,n){t[e]=n.j}function ku(t,e,n,i){var s,r,a=n.j;t[e]=(o,l,c)=>a(o,l,c,r||=jr(Uu,Bu,ku,i).ba,s||=i1(i))}function i1(t){var e=t[n_];if(!e){let n=jr(Uu,Bu,ku,t);e=(i,s)=>s1(i,s,n),t[n_]=e}return e}function s1(t,e,n){mv(t,0|t[Ae],(i,s)=>{if(s!=null){var r=(function(a,o){var l=a[o];if(l)return l;if((l=a.extensions)&&(l=l[o])){var c=(l=t1(l))[0].j;if(l=l[1]){let h=i1(l),u=jr(Uu,Bu,ku,l).ba;l=a.va?e1(u,h):(d,p,_)=>c(d,p,_,u,h)}else l=c;return a[o]=l}})(n,i);r?r(e,s,i):i<500||Xa(Gf,3)}}),(t=Au(t))&&su(t,(i,s,r)=>{for(ja(e,e.h.end()),i=0;i<r.length;i++)ja(e,fp(r[i])||new Uint8Array(0))})}var kw=Ot(0);function Fs(t,e,n){if(Array.isArray(e)){var i=0|e[Ae];if(4&i)return e;for(var s=0,r=0;s<e.length;s++){let a=t(e[s]);a!=null&&(e[r++]=a)}return r<s&&(e.length=r),t=1|i,n&&(t=-1537&t|4),t!==i&&Yt(e,t),n&&2&t&&Object.freeze(e),e}}var r1=(t,e)=>{var n=new Pw;s1(t.B,n,jr(Uu,Bu,ku,e)),ja(n,n.h.end()),t=new Uint8Array(n.j);var i=(e=n.i).length,s=0;for(let r=0;r<i;r++){let a=e[r];t.set(a,s),s+=a.length}return n.i=[t],t};function Vt(t,e,n){return new so(t,e,n)}function Us(t,e,n){return new so(t,e,n)}function sn(t,e,n){qt(t,0|t[Ae],e,n,rr(0|t[Ae]))}var zw=Fu(function(t,e,n,i,s){if(t.j!==2)return!1;if(t=Ri(t=Sl(t,Nr([void 0,void 0],i),s)),s=rr(i=0|e[Ae]),2&i)throw Error();var r=is(e,n,s);if(r instanceof Ps)2&r.N?((r=r.da()).push(t),qt(e,i,n,r,s)):r.Ka(t);else if(Array.isArray(r)){var a=0|r[Ae];8192&a||Yt(r,a|=8192),2&a&&qt(e,i,n,r=Uv(r),s),r.push(t)}else qt(e,i,n,gl([t]),s);return!0},function(t,e,n,i,s){if(e instanceof Ps)e.forEach((r,a)=>{du(t,n,Nr([a,r],i),s)});else if(Array.isArray(e)){for(let r=0;r<e.length;r++){let a=e[r];Array.isArray(a)&&du(t,n,Nr(a,i),s)}gl(e)}});function a1(t,e,n){(e=Kn(e))!=null&&(Pn(t,n,5),vl(t.h,mp(e)))}function zp(t,e,n){(e=vp(e))!=null&&Jv(t,n,e)}function o1(t,e,n){(e=$r(e))!=null&&e!=null&&(Pn(t,n,0),wl(t.h,e))}function l1(t,e,n){(e=e==null||typeof e=="boolean"?e:typeof e=="number"?!!e:void 0)!=null&&(Pn(t,n,0),t.h.h.push(e?1:0))}function c1(t,e,n){(e=dn(e))!=null&&Tl(t,n,sv(e))}function h1(t,e,n,i,s){du(t,n,n1(e,i),s)}function Gp(t,e,n){(e=Ev(e))!=null&&Tl(t,n,Iu(e,!0).buffer)}function u1(t,e,n){(e=yv(e))!=null&&e!=null&&(Pn(t,n,0),io(t.h,e))}function d1(t,e,n){(e=$r(e))!=null&&(e=parseInt(e,10),Pn(t,n,0),wl(t.h,e))}function f1(t,e,n){return(t.j===5||t.j===2)&&(e=lr(e,0|e[Ae],n),t.j==2?bl(t,lu,e):e.push(lu(t.h)),!0)}function p1(t,e,n){return t.j===0&&(sn(e,n,ou(t.h)),!0)}function m1(t,e,n){return(t.j===0||t.j===2)&&(e=lr(e,0|e[Ae],n),t.j==2?bl(t,Ls,e):e.push(Ls(t.h)),!0)}function g1(t,e,n){return t.j===2&&(sn(e,n,(t=Ip(t))===kr()?void 0:t),!0)}var s_=Vt(function(t,e,n){if(t.j!==1)return!1;var i=t.h;t=jf(i);var s=jf(i);i=2*(s>>31)+1;var r=s>>>20&2047;return t=4294967296*(1048575&s)+t,sn(e,n,r==2047?t?NaN:i*(1/0):r==0?5e-324*i*t:i*Math.pow(2,r-1075)*(t+4503599627370496)),!0},function(t,e,n){(e=Kn(e))!=null&&(Pn(t,n,1),t=t.h,(n=gv||=new DataView(new ArrayBuffer(8))).setFloat64(0,+e,!0),e=n.getUint32(0,!0),n=n.getUint32(4,!0),vl(t,e),vl(t,n))},Nw),Bt=Vt(function(t,e,n){return t.j===5&&(sn(e,n,lu(t.h)),!0)},a1,Du),Gw=Us(f1,function(t,e,n){if((e=Fs(Kn,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&(Pn(i,s,5),vl(i.h,mp(r)))}},Du),Vp=Us(f1,function(t,e,n){if((e=Fs(Kn,e,!0))!=null&&e.length)for(Pn(t,n,2),io(t.h,4*e.length),n=0;n<e.length;n++)vl(t.h,mp(e[n]))},Du),Vw=Vt(function(t,e,n){return t.j===5&&(sn(e,n,(t=lu(t.h))===0?void 0:t),!0)},a1,Du),al=Vt(function(t,e,n){return p1(t,e,n)},zp,Lu),Tt=Vt(function(t,e,n){return p1(t,e,n)},zp,Lu),Hw=Us(function(t,e,n){return t.j!==0&&t.j!==2?t=!1:(e=lr(e,0|e[Ae],n),t.j==2?bl(t,ou,e):e.push(ou(t.h)),t=!0),t},function(t,e,n){if((e=Fs(vp,e,!1))!=null)for(let i=0;i<e.length;i++)Jv(t,n,e[i])},Lu),Yh=Vt(function(t,e,n){return t.j!==0?e=!1:(sn(e,n,(t=ou(t.h))===kw?void 0:t),e=!0),e},zp,Lu),fu=Vt(function(t,e,n){return t.j!==0?t=!1:(sn(e,n,Ap(t.h,tw)),t=!0),t},function(t,e,n){if(e=(function(i){if(i==null)return i;var s=typeof i;if(s==="bigint")return Ot(hl(64,i));if(eo(i)){if(s==="string")return Xf(i);if(s==="number")return wv(i)}})(e),e!=null&&e!=null)switch(Pn(t,n,0),typeof e){case"number":Wr(e,jv,t.h);break;case"bigint":n=Yv(e,hu,Tw),nr(t.h,n.j,n.h);break;default:n=e?/^\d+$/.test(e)?Xr(e,bw):null:Ew||=new hu(0,0),nr(t.h,n.j,n.h)}},Lw),et=Vt(function(t,e,n){return t.j===0&&(sn(e,n,Ls(t.h)),!0)},o1,Pu),r_=Us(m1,function(t,e,n){if((e=Fs($r,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&(Pn(i,s,0),wl(i.h,r))}},Pu),ro=Us(m1,function(t,e,n){if((e=Fs($r,e,!0))!=null&&e.length){n=Pp(t,n);for(let i=0;i<e.length;i++)wl(t.h,e[i]);Lp(t,n)}},Pu),Lr=Vt(function(t,e,n){return t.j===0&&(sn(e,n,(t=Ls(t.h))===0?void 0:t),!0)},o1,Pu),Ue=Vt(function(t,e,n){return t.j===0&&(sn(e,n,Rp(t.h)),!0)},l1,Zv),Or=Vt(function(t,e,n){return t.j===0&&(sn(e,n,(t=Rp(t.h))===!1?void 0:t),!0)},l1,Zv),tn=Us(function(t,e,n){return t.j===2&&(t=Cp(t),lr(e,0|e[Ae],n).push(t),!0)},function(t,e,n){if((e=Fs(dn,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&Tl(i,s,sv(r))}},Np),Ts=Vt(function(t,e,n){return t.j===2&&(sn(e,n,(t=Cp(t))===""?void 0:t),!0)},c1,Np),se=Vt(function(t,e,n){return t.j===2&&(sn(e,n,Cp(t)),!0)},c1,Np),At=(function(t,e,n=Dp){return new so(t,e,n)})(function(t,e,n,i,s){return t.j===2&&(i=Nr(void 0,i),lr(e,0|e[Ae],n).push(i),Sl(t,i,s),!0)},function(t,e,n,i,s){if(Array.isArray(e)){for(let r=0;r<e.length;r++)h1(t,e[r],n,i,s);1&(t=0|e[Ae])||Yt(e,1|t)}}),ht=Fu(function(t,e,n,i,s,r){if(t.j!==2)return!1;var a=0|e[Ae];return Bv(e,a,r,n,rr(a)),Sl(t,e=Ep(e,i,n),s),!0},h1),ka=Vt(function(t,e,n){return t.j===2&&(sn(e,n,Ip(t)),!0)},Gp,Nu),_1=Us(function(t,e,n){return t.j===2&&(t=Ip(t),lr(e,0|e[Ae],n).push(t),!0)},function(t,e,n){if((e=Fs(Ev,e,!1))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&Tl(i,s,Iu(r,!0).buffer)}},Nu),v1=Vt(function(t,e,n){return t.j===0&&(sn(e,n,ss(t.h)),!0)},u1,Fp),Ww=Us(function(t,e,n){return(t.j===0||t.j===2)&&(e=lr(e,0|e[Ae],n),t.j==2?bl(t,ss,e):e.push(ss(t.h)),!0)},function(t,e,n){if((e=Fs(yv,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&(Pn(i,s,0),io(i.h,r))}},Fp),Xw=Vt(function(t,e,n){return t.j===0&&(sn(e,n,(t=ss(t.h))===0?void 0:t),!0)},u1,Fp),be=Vt(function(t,e,n){return t.j===0&&(sn(e,n,Ls(t.h)),!0)},d1,Up),jh=Vt(function(t,e,n){return t.j===0&&(sn(e,n,(t=Ls(t.h))===0?void 0:t),!0)},d1,Up),$w=Vt(function(t,e,n){return t.j!==0?t=!1:(sn(e,n,(function(i){return Ap(i,(s,r)=>{var a=-(1&s);return vv(s=(s>>>1|r<<31)^a,r>>>1^a)})})(t.h)),t=!0),t},function(t,e,n){if((e=vp(e))!=null&&e!=null)switch(Pn(t,n,0),typeof e){case"number":var i=e;n=i<0,i=((i=2*Math.abs(i))-(e=i>>>0))/4294967296>>>0,n&&(e==0?i==0?i=e=4294967295:(i--,e=4294967295):e--),nr(t.h,e,i);break;case"bigint":n=e<<BigInt(1)^e>>BigInt(63),nr(t.h,Number(BigInt.asUintN(32,n)),Number(BigInt.asUintN(32,n>>BigInt(32))));break;default:Xr(e,Iw,t.h)}},Dw),Zf=class{constructor(e,n){this.h=e,this.j=n,this.i=pt,this.o=Ne,this.defaultValue=void 0}register(){Su(this)}};function rs(t,e){return new Zf(t,e)}function cr(t,e){return(n,i)=>{e:{let r={oa:!0};i&&Object.assign(r,i),n=Wv(n,void 0,void 0,r);try{let a=new t,o=a.B;kp(e)(o,n);var s=a;break e}catch(a){throw a instanceof RangeError?new SyntaxError:a}finally{Xv(n)}s=void 0}return s}}function Hp(t){return e=>r1(e,t)}function zu(t){return function(){return r1(this,t)}}var qw=[0,ka,_1,Ue,se],Yw=[0,Ts,[0,jh,[0,Yh,Lr],jh,-1,[0,be],jh,-1],Vt(g1,Gp,Nu)],Ff,a_=class extends ye{constructor(t){super(t)}},o_=[0,Ts,Vt(g1,function(t,e,n){if(e!=null){if(e instanceof ye){let i=e.Ra;return void(i?(e=i(e),e!=null&&Tl(t,n,Iu(e,!0).buffer)):Xa(Gf,3))}if(Array.isArray(e))return void Xa(Gf,3)}Gp(t,e,n)},Nu)],jw=[0,1,[0,12,et,10,Ue],[0,7,[0,et,-1]]],l_=globalThis.trustedTypes,Jw=class{constructor(t){this.h=t}toString(){return this.h+""}};function c_(t){var e;return Ff===void 0&&(Ff=(function(){var n=null;if(!l_)return n;try{let i=s=>s;n=l_.createPolicy("goog#html",{createHTML:i,createScript:i,createScriptURL:i})}catch{}return n})()),t=(e=Ff)?e.createScriptURL(t):t,new Jw(t)}function Zw(t,...e){if(e.length===0)return c_(t[0]);var n=t[0];for(let i=0;i<e.length;i++)n+=encodeURIComponent(e[i])+t[i+1];return c_(n)}var x1=[0,et,be,Ue,-1,ro,be,-1,Ue,-1],y1=[0,be,-1,Ue],M1=class extends ye{constructor(t){super(t)}},S1=[0,Ue,se,Ue,be,-1,Us(function(t,e,n){return(t.j===0||t.j===2)&&(e=lr(e,0|e[Ae],n),t.j==2?bl(t,yw,e):e.push(Ls(t.h)),!0)},function(t,e,n){if((e=Fs($r,e,!0))!=null&&e.length){n=Pp(t,n);for(let i=0;i<e.length;i++)wl(t.h,e[i]);Lp(t,n)}},Up),se,-1,[0,Ue,-1],be,Ue,-1,y1],Kw=class extends ye{constructor(t){super(t)}},Qw=class extends ye{constructor(t){super(t)}},b1=class extends ye{constructor(t){super(t)}h(){return Lv(this,9)}},w1=[0,3,Ue,-1,2,[0,[2],et,ht,[0,v1]],[0,be,Ue,be,Ue,be,4,[0,Ue,se,-1,Ue,et,-1,Ue],be,Ue,-4,be,tn,Ue,tn,Ue,-1,et,Ue,-3,[0,Ue,et],[0,se,et,-1],[0,Ue],[0,Ue,-1],[0,Ue,et,-1]],[0,[3,4],se,-1,ht,[0,et,be],ht,[0,be,-2]],[0],se,Ue],T1=[0,se,-2],h_=class extends ye{constructor(t){super(t)}},E1=[0],eT=class extends ye{constructor(t){super(t)}},A1=[0,et,Ue,1,Ue,-4],Pi=class extends ye{constructor(t){super(t,2)}},nn={};nn[336783863]=[0,se,Ue,-1,et,[0,[1,2,3,4,5,6,7,8,9],ht,E1,ht,S1,ht,T1,ht,A1,ht,x1,ht,[0,se,-2],ht,[0,se,be],ht,w1,ht,y1],[0,se],Ue,[0,[1,3],[2,4],ht,[0,ro],-1,ht,[0,tn],-1,At,[0,se,-1]],se];var u_=[0,Yh,-1,Or,-3,Yh,ro,Ts,Lr,Yh,-1,Or,Lr,Or,-2,Ts];function kt(t,e){Cu(t,3,e)}function ft(t,e){Cu(t,4,e)}var Qn=class extends ye{constructor(t){super(t,500)}C(t){return Ne(this,0,7,t)}},fl=[-1,{}],d_=[0,se,1,fl],f_=[0,se,tn,fl];function Li(t,e){ru(t,1,Qn,e)}function jt(t,e){Cu(t,10,e)}function vt(t,e){Cu(t,15,e)}var pi=class extends ye{constructor(t){super(t,500)}C(t){return Ne(this,0,1001,t)}},R1=[-500,At,[-500,Ts,-1,tn,-3,[-2,nn,Ue],At,o_,Lr,-1,d_,f_,At,[0,Ts,Or],Ts,u_,Lr,tn,987,tn],4,At,[-500,se,-1,[-1,{}],998,se],At,[-500,se,tn,-1,[-2,{},Ue],997,tn,-1],Lr,At,[-500,se,tn,fl,998,tn],tn,Lr,d_,f_,At,[0,Ts,-1,fl],tn,-2,u_,Ts,-1,Or,[0,Or,Xw],978,fl,At,o_];pi.prototype.h=zu(R1);var tT=cr(pi,R1),nT=class extends ye{constructor(t){super(t)}},C1=class extends ye{constructor(t){super(t)}h(){return Yr(this,nT,1)}},I1=[0,At,[0,et,Bt,se,-1]],Gu=cr(C1,I1),iT=class extends ye{constructor(t){super(t)}},sT=class extends ye{constructor(t){super(t)}},Uf=class extends ye{constructor(t){super(t)}i(){return pt(this,iT,2)}h(){return Yr(this,sT,5)}},P1=cr(class extends ye{constructor(t){super(t)}},[0,tn,ro,Vp,[0,be,[0,et,-3],[0,Bt,-3],[0,et,-1,[0,At,[0,et,-2]]],At,[0,Bt,-1,se,Bt]],se,-1,Tt,At,[0,et,Bt],tn,Tt]),rT=class extends ye{constructor(t){super(t)}},za=cr(class extends ye{constructor(t){super(t)}},[0,At,[0,Bt,-4]]),aT=class extends ye{constructor(t){super(t)}},El=cr(class extends ye{constructor(t){super(t)}},[0,At,[0,Bt,-4]]),oT=class extends ye{constructor(t){super(t)}},lT=[0,et,-1,Vp,be],L1=class extends ye{constructor(t){super(t)}};L1.prototype.h=zu([0,Bt,-4,Tt]);var cT=class extends ye{constructor(t){super(t)}},hT=cr(class extends ye{constructor(t){super(t)}},[0,At,[0,1,et,se,I1],Tt]),uT=class extends ye{constructor(t){super(t)}},dT=class extends ye{constructor(t){super(t)}h(){var t=Lt(this,1,void 0,Fv);return t??kr()}},fT=class extends ye{constructor(t){super(t)}},Jh=[1,2],pT=cr(class extends ye{constructor(t){super(t)}},[0,At,[0,Jh,ht,[0,Vp],ht,[0,ka],et,se],Tt]),Wp=class extends ye{constructor(t){super(t)}},D1=[0,se,et,Bt,tn,-1],p_=class extends ye{constructor(t){super(t)}},mT=[0,Ue,-1],pu=class extends ye{constructor(t){super(t)}h(){return Dv(this,2,Cs)}i(){return Yf(this,b1,6,Cs)}},Cs=[1,2,3,4,5,6],mu=class extends ye{constructor(t){super(t)}h(){return Lt(this,1,void 0,Fv)!=null}i(){return dn(Lt(this,2))!=null}},zt=class extends ye{constructor(t){super(t)}},N1=[0,ka,se,[0,et,Tt,-1],[0,fu,Tt]],Gt=[0,N1,Ue,[0,Cs,ht,A1,ht,S1,ht,x1,ht,E1,ht,T1,ht,w1],be],gT=Hp(Gt),Vu=class extends ye{constructor(t){super(t)}},Xp=[0,Gt,Bt,-1,et],_T=rs(502141897,Vu);nn[502141897]=Xp;var vT=cr(class extends ye{constructor(t){super(t)}},[0,[0,be,-1,Gw,Ww],lT]),F1=class extends ye{constructor(t){super(t)}},U1=class extends ye{constructor(t){super(t)}},Kf=[0,Gt,Bt,[0,Gt],Ue],xT=rs(508968150,U1);nn[508968150]=[0,Gt,Xp,Kf,Bt,[0,[0,N1]]],nn[508968149]=Kf;var Fa=class extends ye{constructor(t){super(t)}i(){return pt(this,Wp,2)}h(){$e(this,2)}},O1=[0,Gt,D1];nn[478825465]=O1;var yT=class extends ye{constructor(t){super(t)}},B1=class extends ye{constructor(t){super(t)}},$p=class extends ye{constructor(t){super(t)}},qp=class extends ye{constructor(t){super(t)}},k1=class extends ye{constructor(t){super(t)}},m_=[0,Gt,[0,Gt],O1,-1],z1=[0,Gt,Bt,et],Yp=[0,Gt,Bt],G1=[0,Gt,z1,Yp,Bt],MT=rs(479097054,k1);nn[479097054]=[0,Gt,G1,m_],nn[463370452]=m_,nn[464864288]=z1;var ST=rs(462713202,qp);nn[462713202]=G1,nn[474472470]=Yp;var bT=class extends ye{constructor(t){super(t)}},V1=class extends ye{constructor(t){super(t)}},H1=class extends ye{constructor(t){super(t)}},W1=class extends ye{constructor(t){super(t)}},jp=[0,Gt,Bt,-1,et],Qf=[0,Gt,Bt,Ue];W1.prototype.h=zu([0,Gt,Yp,[0,Gt],Xp,Kf,jp,Qf]);var X1=class extends ye{constructor(t){super(t)}},wT=rs(456383383,X1);nn[456383383]=[0,Gt,D1];var $1=class extends ye{constructor(t){super(t)}},TT=rs(476348187,$1);nn[476348187]=[0,Gt,mT];var ET=class extends ye{constructor(t){super(t)}},g_=class extends ye{constructor(t){super(t)}},q1=[0,be,-1],AT=rs(458105876,class extends ye{constructor(t){super(t)}h(){var t=this.B,e=0|t[Ae],n=Cn(this,e);return t=(function(i,s,r,a){var o=g_;!a&&no(i)&&(r=0|(s=i.B)[Ae]);var l=is(s,2);if(i=!1,l==null){if(a)return Yg();l=[]}else if(l.constructor===Ps){if(!(2&l.N)||a)return l;l=l.da()}else Array.isArray(l)?i=!!(2&l[Ae]):l=[];if(a){if(!l.length)return Yg();i||(i=!0,Qa(l))}else i&&(i=!1,gl(l),l=Uv(l));return!i&&32&r&&yl(l,32),r=qt(s,r,2,a=new Ps(l,o,rw,void 0)),i||or(s,r),a})(this,t,e,n),!n&&g_&&(t.Da=!0),t}});nn[458105876]=[0,q1,zw,[!0,Tt,[0,se,-1,tn]],[0,ro,Ue,be],Ue];var Y1=class extends ye{constructor(t){super(t)}},RT=rs(458105758,Y1);nn[458105758]=[0,Gt,se,q1];var CT=class extends ye{constructor(t){super(t)}},IT=class extends ye{constructor(t){super(t)}},PT=class extends ye{constructor(t){super(t)}},LT=Hp([0,At,[0,jh,At,[0,Vw,-1],Or]]),j1=class extends ye{constructor(t){super(t)}},DT=rs(443442058,j1);nn[443442058]=[0,Gt,se,et,Bt,tn,-1,Ue,Bt],nn[514774813]=jp;var J1=class extends ye{constructor(t){super(t)}},NT=rs(516587230,J1);function ep(t,e){return e=e?Iv(e):new Wp,t.displayNamesLocale!==void 0?$e(e,1,As(t.displayNamesLocale)):t.displayNamesLocale===void 0&&$e(e,1),t.maxResults!==void 0?Ii(e,2,t.maxResults):"maxResults"in t&&$e(e,2),t.scoreThreshold!==void 0?Le(e,3,t.scoreThreshold):"scoreThreshold"in t&&$e(e,3),t.categoryAllowlist!==void 0?au(e,4,t.categoryAllowlist):"categoryAllowlist"in t&&$e(e,4),t.categoryDenylist!==void 0?au(e,5,t.categoryDenylist):"categoryDenylist"in t&&$e(e,5),e}function Z1(t){var e=Number(t);return Number.isSafeInteger(e)?e:String(t)}function Jp(t,e=-1,n=""){return{categories:t.map(i=>({index:hi(i,1)??0??-1,score:Rn(i,2)??0,categoryName:dn(Lt(i,3))??""??"",displayName:dn(Lt(i,4))??""??""})),headIndex:e,headName:n}}function FT(t){var e={classifications:Yr(t,cT,1).map(n=>Jp(pt(n,C1,4)?.h()??[],hi(n,2)??0,dn(Lt(n,3))??""))};return(function(n){return n==null?n:typeof n=="bigint"?(Vf(n)?n=Number(n):(n=Dr(64,n),n=Vf(n)?Number(n):String(n)),n):eo(n)?typeof n=="number"?_p(n):nu(n):void 0})(Lt(t,2,void 0,iu))!=null&&(e.timestampMs=Z1(Lt(t,2,void 0,iu)??Pv)),e}function K1(t){var e=Pr(t,3,Kn),n=Pr(t,2,$r),i=Pr(t,1,dn),s=Pr(t,9,dn),r={categories:[],keypoints:[]};for(let a=0;a<e.length;a++)r.categories.push({score:e[a],index:n[a]??-1,categoryName:i[a]??"",displayName:s[a]??""});if((e=pt(t,Uf,4)?.i())&&(r.boundingBox={originX:hi(e,1,er)??0,originY:hi(e,2,er)??0,width:hi(e,3,er)??0,height:hi(e,4,er)??0,angle:0}),pt(t,Uf,4)?.h().length)for(let a of pt(t,Uf,4).h())r.keypoints.push({x:Lt(a,1,er,Kn)??0,y:Lt(a,2,er,Kn)??0,score:Lt(a,4,er,Kn)??0,label:dn(Lt(a,3,er))??""});return r}function Al(t){var e=[];for(let n of Yr(t,aT,1))t={x:Rn(n,1)??0,y:Rn(n,2)??0,z:Rn(n,3)??0,visibility:Rn(n,4)??0},Lt(n,5,void 0,Kn)!=null&&(t.presence=Rn(n,5)??0),e.push(t);return e}function Ga(t){var e=[];for(let n of Yr(t,rT,1))t={x:Rn(n,1)??0,y:Rn(n,2)??0,z:Rn(n,3)??0,visibility:Rn(n,4)??0},Lt(n,5,void 0,Kn)!=null&&(t.presence=Rn(n,5)??0),e.push(t);return e}function __(t){return Array.from(t,e=>e>127?e-256:e)}function v_(t,e){if(t.length!==e.length)throw Error(`Cannot compute cosine similarity between embeddings of different sizes (${t.length} vs. ${e.length}).`);var n=0,i=0,s=0;for(let r=0;r<t.length;r++)n+=t[r]*e[r],i+=t[r]*t[r],s+=e[r]*e[r];if(i<=0||s<=0)throw Error("Cannot compute cosine similarity on embedding with 0 norm.");return n/Math.sqrt(i*s)}function x_(t){!t.h&&t.j.length>0&&(t.h=!0,t.j.shift()())}nn[516587230]=[0,Gt,jp,Qf,Bt],nn[518928384]=Qf;var UT=class{constructor(){this.h=!1,this.j=[]}};function Oa(t,e,n){n=`wasm${n?"_module":""}_internal`;var i="https://www.gstatic.com/mediapipe/tasks-{task}/1.5.0".replace("{task}",t),s=e==null;return e=s?i:e,Promise.resolve({wasmLoaderPath:`${e}/${t}_${n}.js`,wasmBinaryPath:`${e}/${t}_${n}.wasm`,...s?{crossOriginStorage:"*"}:{}})}function Br(t,e=!1){return Oa("vision",t,e)}var Ua=class{};async function Va(t,e,n){if(e!==void 0)t={O:t,value:e};else{if(typeof t=="object"&&t!==null&&"wasmLoaderPath"in t&&"wasmBinaryPath"in t)throw Error("Missing required argument after WasmFileset.");t={value:t}}var{O:i,value:s}=t;return{O:i??await n(),value:s}}function y_(t){return $e(new tp,1,Is(t))}Ua.forMaskTracker=function(t,e=!1){return Oa("mask_tracker",t??Zw``,e)},Ua.forVisionTasks=Br,Ua.forTextTasks=function(t,e=!1){return Oa("text",t,e)},Ua.forRetrievalTasks=function(t,e=!1){return Oa("retrieval",t,e)},Ua.forDecisionTasks=function(t,e=!1){return Oa("decision",t,e)},Ua.forAudioTasks=function(t,e=!1){return Oa("audio",t,e)};var tp=class extends ye{constructor(t){super(t)}},OT=class extends ye{constructor(t){super(t)}},M_=[0,be,2,fu,-2,Tt,At,[0,be,Tt]],BT=class extends ye{constructor(t){super(t)}},kT=class extends ye{constructor(t){super(t)}};function np(t,e){return $e(t,1,Is(e))}function ip(t,e){return $e(t,2,Is(e))}var sp=class extends ye{constructor(t){super(t)}},gu=[3,4,5,6,7],zT=class extends ye{constructor(t){super(t)}},Q1=class extends ye{constructor(t){super(t)}};Q1.prototype.h=zu([0,[0,be,se,-3,be],[0,gu,be,-1,ht,[0,be,se,fu],ht,M_,ht,[0,1,M_],ht,[0,be],ht,[0,be,se,fu]]]);var GT=class{constructor(){this.h=typeof AbortController<"u"}async send(t,e,n){var i=!!t.keepalive&&(function(a){return a?typeof a=="string"?new TextEncoder().encode(a).length:a.byteLength:0})(t.body)<=61440,s=this.h&&!i?new AbortController:void 0,r=s&&t.na>0?setTimeout(()=>{s.abort()},t.na):void 0;try{let a=await fetch(t.url,{method:t.Ja,headers:{...t.Ia},...t.body&&{body:t.body},...t.withCredentials&&{credentials:"include"},...i&&{keepalive:!0},signal:t.na&&s?s.signal:null});a.ok?e?.(await a.text()):n?.(a.status)}catch(a){a?.name==="AbortError"?n?.(408):n?.(0)}finally{clearTimeout(r)}}},VT=class extends ye{constructor(t){super(t,38)}},S_=[-4,{},jw,be,Yw],b_=[0,se,be,1,se,-1,be,1,be,1,Tt],w_=[0,be,se,-2],T_=[0,se,be],E_=[0,se,be],A_=[0,Ue,-3],R_=[0,be,se,-1,Tt,et,-1,se,-5,At,[0,se,-4],-1,Ue,[0,Ue,-3],be],HT=class extends ye{constructor(t){super(t,19)}},WT=Hp([-19,{},[0,be,1,[0,se,-6,Tt,et,se,-1,Tt],1,[0,se,1,se,-5],se,-1,[0,be,se,-8],[0,se,-3],[0,se,be,se,-2],[0,se,-1,be,se,-1,be,se,-1,[0,At,[0,se,-1],Ue,se,-5],[0,be,Ue,et,-2]],Tt,[0,se,-3,Tt,et,se,-1],[0,be,se,-1],[0,se,-9],[0,se,-6,be,se,1,se,Ue,be,-1,Ue,se,-2,be,se,be,se,et,-1],1,[0,be],1,[0,se,-4],1,b_,[0,[1,2,3,4,5,6],ht,b_,ht,T_,ht,E_,ht,[0,be],ht,R_,ht,w_],T_,E_,R_,[0,[0,be,se,-1,Tt,et,-1,se,-4,At,[0,se,-4],-1,1,A_],[0,be,se,-1,Tt,et,-1,se,-4,A_]],w_,[0,se,[0,et,-3,be],be,-2,[0,et,-1],Ue],4,[0,se,be,se,-1,Tt,be,se,-1,be,et,-1]],be,At,[-38,{},al,se,At,[0,se,-1],ka,1,ka,[0,tn,-1,r_,Hw,-1],se,[0,et,se,-1],Ue,et,Tt,se,-1,$w,qw,al,ka,be,r_,Tt,-1,[0,be,-1],se,Ue,se,ro,se,-1,s_,1,s_,S_,Ue,[0,be,[0,Bt,et,-2],[0,Bt]],[0,be,Tt],se],al,_1,se,-1,al,be,-1,[0,Ue,-1,be,Ue],[0,Tt,-1,se],[0,al,Ue,Tt],Tt,1,v1,1,S_]),XT=class{constructor(t){this.j=[],this.o=new GT,this.i=t??"",this.h=setInterval(()=>{this.flush()},6e4)}close(){this.h!==void 0&&(clearInterval(this.h),this.h=void 0),this.flush()}flush(t,e){if(this.error)e?.("net-send-failed");else if(this.j.length===0)t?.();else{var n=this.j;this.j=[],n=(function(i){var s=new HT;return qf(s=$e(s,2,Is(1786)),3,i)})(n),n=WT(n),this.o.send({url:"https://odml.pa.googleapis.com/v1/log",Ja:"POST",na:1e4,body:n,Ma:2,Ia:{"Content-Type":"application/x-protobuf","x-goog-api-key":this.i},withCredentials:!1},()=>{t?.()},i=>{this.error=Error(`Logging failed with HTTP error: ${i}`),this.j=[],this.h!==void 0&&(clearInterval(this.h),this.h=void 0),e?.("net-send-failed",i)})}}},_u=class{constructor(){this.Z=this.T=this.Y=this.S=this.W=this.X=this.V=0}};function rp(t,e){var n=new Q1;n=Ne(n,0,1,t.A),n=Ne(n,0,2,e),e=$e(e=new VT,6,bu(n=n.h(),!1)),(t=t.m).error||t.j.push(e)}function C_(t,e){var n={V:e.V-t.i.V,X:e.X-t.i.X,W:e.W-t.i.W,S:e.S-t.i.S,Y:e.Y-t.i.Y,T:e.T,Z:e.Z},i=ip(np(new sp,t.D),1);n=ex(t,n),rp(t,i=Rs(i,4,gu,n)),t.i=e}function ex(t,e){var n=new OT;return t=$e(n,1,Is(t.F)),t=$h(t=$e(t,7,Lf(e.S)),5,e.T),t=$h(t,6,e.Z),e.W>0&&$h(t,4,e.Y/e.W),e.V!==0&&(n=$e(n=y_(3),2,Lf(e.V)),ru(t,8,tp,n)),e.X!==0&&(e=$e(n=y_(4),2,Lf(e.X)),ru(t,8,tp,e)),t}var $T=class{constructor(t,e,n){this.u=performance.now(),this.o=performance.now(),this.j=new Map,this.v=0,this.h=new _u,this.i=new _u,this.m=new XT(n),this.D=(function(i){switch(i){case"AudioClassifier":return 4;case"AudioEmbedder":return 5;case"TextClassifier":return 6;case"TextEmbedder":return 7;case"GestureRecognizer":return 8;case"HandDetector":return 9;case"HandLandmarker":return 10;case"ImageClassifier":return 11;case"ImageEmbedder":return 12;case"ImageSegmenter":return 13;case"ObjectDetector":return 14;case"FaceDetector":return 15;case"FaceLandmarker":return 16;case"InteractiveSegmenter":return 18;case"HolisticLandmarker":return 20;case"LlmInference":return 21;case"LanguageDetector":return 22;case"PoseLandmarker":return 23;case"UniversalEmbedder":return 28;case"SemanticRetriever":return 29;case"DecisionMaker":return 30;case"TextSummarizer":return 26;case"TextProofreader":return 27;case"AudioTranscriber":return 31;case"TextToSpeech":return 32;case"AudioDictation":return 33;case"MaskTracker":return 35;default:return 0}})(t),this.F=(function(i){switch(i){case"IMAGE":return 11;case"VIDEO":return 12;case"LIVE_STREAM":return 13;case"AUDIO_CLIPS":return 14;case"AUDIO_STREAM":return 15;default:return 10}})(e),t=new zT,typeof navigator>"u"?e=0:(e=navigator.userAgent,e=/Android/i.test(e)?1:/iPhone|iPad|iPod/i.test(e)?2:/Windows/i.test(e)?5:/Macintosh/i.test(e)?4:/Linux/i.test(e)?3:0),t=$e(t,1,Is(e)),t=$e(t,2,As("")),t=$e(t,3,As("")),t=$e(t,4,As("1.5.0")),t=$e(t,5,As("")),this.A=$e(t,6,Is((function(){var i=globalThis.__HOST_ENVIRONMENT__;if(typeof i=="string")switch(i){case"ANDROID":return 1;case"IOS":return 2;case"PYTHON":return 3;case"WEB":break;case"FLUTTER":return 5;case"FLUTTER_WEB":return 6;default:return 0}return 4})()))}ja(){var t=new kT;t=$h(t=$e(t,1,Is(this.F)),3,performance.now()-this.u),rp(this,t=Rs(ip(np(new sp,this.D),0),3,gu,t)),this.o=performance.now()}ka(t){++this.h.V,this.j.set(t,performance.now())}la(t){++this.h.X,this.j.set(t,performance.now())}ma(t){var e=this.j.get(t);if(e!==void 0&&(this.j.delete(t),t=performance.now()-e,++this.h.W,this.h.Y+=t,this.h.T=Math.max(this.h.T,t),this.v=Math.max(this.v,t),performance.now()>this.o+3e4)){for(let[n,i]of this.j.entries())t=n,i<e&&(this.h.S++,this.j.delete(t));e={...this.h,Z:performance.now()-this.o},this.h.T=0,this.o=performance.now(),C_(this,e)}}ia(){var t={...this.h,S:this.h.S+this.j.size,T:this.v,Z:performance.now()-this.u};C_(this,t);var e=new BT;e=Ne(e,0,2,t=ex(this,t)),rp(this,e=Rs(t=ip(np(new sp,this.D),2),5,gu,e))}close(){var t=this.m;typeof t.close=="function"?t.close():t.flush()}};function tx(t,e,n){return new $T(t,e,n)}function nx(){try{let t=globalThis.navigator?.crossOriginStorage;if(t&&typeof t.getFileHandle=="function")return t}catch{}}function pl(t){if(typeof t=="object"&&t!==null&&"name"in t&&typeof(t=t.name)=="string")return t}function ix(t){if(t.buffer instanceof ArrayBuffer&&t.byteOffset===0&&t.byteLength===t.buffer.byteLength)return t.buffer;var e=new Uint8Array(t.byteLength);return e.set(t),e.buffer}async function Of(t,e){var n=await fetch(t);if(!n.ok)throw Error(`${e} ${t} (${n.status})`);return new Uint8Array(await n.arrayBuffer())}async function qT(t,e,n,i,s){if(t=await(async function(r,a,o,l){try{var c=await r.getFileHandle({algorithm:"SHA-256",value:o},l==="same-site"?{create:!0}:Array.isArray(l)?{create:!0,origins:[...l]}:{create:!0,origins:l})}catch(h){if((r=pl(h))==="TypeError"||r==="SyntaxError")throw h;return void(r!=="QuotaExceededError"&&console.warn(`Cross-Origin Storage write could not start for ${a} (sha256: ${o}); continuing without verification:`,h))}if(c&&typeof c.createWritable=="function")try{return await c.createWritable()}catch(h){pl(h)!=="QuotaExceededError"&&console.warn(`Cross-Origin Storage write could not start for ${a} (sha256: ${o}); continuing without verification:`,h)}})(t,e,n,i)){i=!1;try{await t.write(ix(s)),i=!0,await t.close()}catch(r){if(i||typeof t.abort!="function"||await t.abort(r).catch(()=>{}),(s=pl(r))==="DataError")throw Error(`SHA-256 mismatch for ${e}: downloaded bytes did not match expected hash ${n}.`);s!=="QuotaExceededError"&&console.warn(`Cross-Origin Storage write failed for ${e} (sha256: ${n}); continuing without verification:`,r)}}}async function sx(t,e,n,i="Failed to fetch:"){e=e.toLowerCase();var s=nx();if(!s)return Of(t,i);var r=await(async function(a,o){try{var l=await a.getFileHandle({algorithm:"SHA-256",value:o})}catch(c){if((a=pl(c))==="NotFoundError")return{status:"miss"};if(a==="TypeError"||a==="SyntaxError")throw c;return a==="SecurityError"||a==="NotAllowedError"||console.warn(`Cross-Origin Storage lookup failed for sha256 ${o}; falling back to network:`,c),{status:"unavailable"}}if(!l||typeof l.getFile!="function")return{status:"unavailable"};try{return{status:"hit",file:await l.getFile()}}catch(c){return(a=pl(c))==="NotFoundError"?{status:"miss"}:(a==="SecurityError"||a==="NotAllowedError"||console.warn(`Cross-Origin Storage lookup failed for sha256 ${o}; falling back to network:`,c),{status:"unavailable"})}})(s,e);return r.status==="unavailable"?Of(t,i):r.status==="hit"?new Uint8Array(await r.file.arrayBuffer()):(i=await Of(t,i),await qT(s,t,e,n,i),i)}function Zp(){var t=navigator;return typeof OffscreenCanvas<"u"&&(!(function(e=navigator){return(e=e.userAgent).includes("Safari")&&!e.includes("Chrome")})(t)||!!((t=t.userAgent.match(/Version\/([\d]+).*Safari/))&&t.length>=1&&Number(t[1])>=17))}async function I_(t){if(typeof importScripts!="function"){let e=document.createElement("script");return e.src=t.toString(),e.crossOrigin="anonymous",new Promise((n,i)=>{e.addEventListener("load",()=>{n()},!1),e.addEventListener("error",s=>{i(s)},!1),document.body.appendChild(e)})}try{importScripts(t.toString())}catch(e){if(!(e instanceof TypeError))throw e;{let n=self.import;n?await n(t.toString()):await import(t.toString())}}}function Kp(t){return t.videoWidth!==void 0?[t.videoWidth,t.videoHeight]:t.naturalWidth!==void 0?[t.naturalWidth,t.naturalHeight]:t.displayWidth!==void 0?[t.displayWidth,t.displayHeight]:[t.width,t.height]}function Pe(t,e,n){t.o||console.error("No wasm multistream support detected: ensure dependency inclusion of :gl_graph_runner_internal_multi_input target"),n(e=t.l.stringToNewUTF8(e)),t.l._free(e)}function rx(t,e,n){if(!t.l.canvas)throw Error("No OpenGL canvas configured.");if(n?t.l._bindTextureToStream(n):t.l._bindTextureToCanvas(),!(n=t.l.canvas.getContext("webgl2")||t.l.canvas.getContext("webgl")))throw Error("Failed to obtain WebGL context from the provided canvas. `getContext()` should only be invoked with `webgl` or `webgl2`.");t.l.gpuOriginForWebTexturesIsBottomLeft&&n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!0),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,e),t.l.gpuOriginForWebTexturesIsBottomLeft&&n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1);var[i,s]=Kp(e);return!t.i||i===t.l.canvas.width&&s===t.l.canvas.height||(t.l.canvas.width=i,t.l.canvas.height=s),[i,s]}function P_(t,e,n){t.o||console.error("No wasm multistream support detected: ensure dependency inclusion of :gl_graph_runner_internal_multi_input target");var i=new Uint32Array(e.length);for(let s=0;s<e.length;s++)i[s]=t.l.stringToNewUTF8(e[s]);e=t.l._malloc(4*i.length),t.l.HEAPU32.set(i,e>>2),n(e);for(let s of i)t.l._free(s);t.l._free(e)}function Qi(t,e,n){t.l.simpleListeners=t.l.simpleListeners||{},t.l.simpleListeners[e]=n}function tr(t,e,n){var i=[];t.l.simpleListeners=t.l.simpleListeners||{},t.l.simpleListeners[e]=(s,r,a)=>{r?(n(i,a),i=[]):i.push(s)}}var ax=class{constructor(t,e){this.i=!0,this.l=t,this.h=null,this.j=0,this.o=typeof this.l._addIntToInputStream=="function",e!==void 0?this.l.canvas=e:Zp()?this.l.canvas=new OffscreenCanvas(1,1):(console.warn("OffscreenCanvas not supported and GraphRunner constructor glCanvas parameter is undefined. Creating backup canvas."),this.l.canvas=document.createElement("canvas"))}async initializeGraph(t){var e=await(await fetch(t)).arrayBuffer();t=!(t.endsWith(".pbtxt")||t.endsWith(".textproto")),this.setGraph(new Uint8Array(e),t)}setGraphFromString(t){this.setGraph(new TextEncoder().encode(t),!1)}setGraph(t,e){var n=t.length,i=this.l._malloc(n);this.l.HEAPU8.set(t,i),e?this.l._changeBinaryGraph(n,i):this.l._changeTextGraph(n,i),this.l._free(i)}configureAudio(t,e,n,i,s){this.l._configureAudio||console.warn('Attempting to use configureAudio without support for input audio. Is build dep ":gl_graph_runner_audio" missing?'),Pe(this,i||"input_audio",r=>{Pe(this,s=s||"audio_header",a=>{this.l._configureAudio(r,a,t,e??0,n)})})}setAutoResizeCanvas(t){this.i=t}setAutoRenderToScreen(t){this.l._setAutoRenderToScreen(t)}setGpuBufferVerticalFlip(t){this.l.gpuOriginForWebTexturesIsBottomLeft=t}ga(t){Qi(this,"__graph_config__",e=>{t(e)}),Pe(this,"__graph_config__",e=>{this.l._getGraphConfig(e,void 0)}),delete this.l.simpleListeners.__graph_config__}attachErrorListener(t){this.l.errorListener=t}attachEmptyPacketListener(t,e){this.l.emptyPacketListeners=this.l.emptyPacketListeners||{},this.l.emptyPacketListeners[t]=e}addAudioToStream(t,e,n){this.addAudioToStreamWithShape(t,0,0,e,n)}addAudioToStreamWithShape(t,e,n,i,s){var r=4*t.length;this.j!==r&&(this.h&&this.l._free(this.h),this.h=this.l._malloc(r),this.j=r),this.l.HEAPF32.set(t,this.h/4),Pe(this,i,a=>{this.l._addAudioToInputStream(this.h,e,n,a,s)})}addGpuBufferToStream(t,e,n){Pe(this,e,i=>{var[s,r]=rx(this,t,i);this.l._addBoundTextureToStream(i,s,r,n)})}addBoolToStream(t,e,n){Pe(this,e,i=>{this.l._addBoolToInputStream(t,i,n)})}addDoubleToStream(t,e,n){Pe(this,e,i=>{this.l._addDoubleToInputStream(t,i,n)})}addFloatToStream(t,e,n){Pe(this,e,i=>{this.l._addFloatToInputStream(t,i,n)})}addIntToStream(t,e,n){Pe(this,e,i=>{this.l._addIntToInputStream(t,i,n)})}addUintToStream(t,e,n){Pe(this,e,i=>{this.l._addUintToInputStream(t,i,n)})}addStringToStream(t,e,n){Pe(this,e,i=>{Pe(this,t,s=>{this.l._addStringToInputStream(s,i,n)})})}addStringRecordToStream(t,e,n){Pe(this,e,i=>{P_(this,Object.keys(t),s=>{P_(this,Object.values(t),r=>{this.l._addFlatHashMapToInputStream(s,r,Object.keys(t).length,i,n)})})})}addProtoToStream(t,e,n,i){Pe(this,n,s=>{Pe(this,e,r=>{var a=this.l._malloc(t.length);this.l.HEAPU8.set(t,a),this.l._addProtoToInputStream(a,t.length,r,s,i),this.l._free(a)})})}addEmptyPacketToStream(t,e){Pe(this,t,n=>{this.l._addEmptyPacketToInputStream(n,e)})}addBoolVectorToStream(t,e,n){Pe(this,e,i=>{var s=this.l._allocateBoolVector(t.length);if(!s)throw Error("Unable to allocate new bool vector on heap.");for(let r of t)this.l._addBoolVectorEntry(s,r);this.l._addBoolVectorToInputStream(s,i,n)})}addDoubleVectorToStream(t,e,n){Pe(this,e,i=>{var s=this.l._allocateDoubleVector(t.length);if(!s)throw Error("Unable to allocate new double vector on heap.");for(let r of t)this.l._addDoubleVectorEntry(s,r);this.l._addDoubleVectorToInputStream(s,i,n)})}addFloatVectorToStream(t,e,n){Pe(this,e,i=>{var s=this.l._allocateFloatVector(t.length);if(!s)throw Error("Unable to allocate new float vector on heap.");for(let r of t)this.l._addFloatVectorEntry(s,r);this.l._addFloatVectorToInputStream(s,i,n)})}addIntVectorToStream(t,e,n){Pe(this,e,i=>{var s=this.l._allocateIntVector(t.length);if(!s)throw Error("Unable to allocate new int vector on heap.");for(let r of t)this.l._addIntVectorEntry(s,r);this.l._addIntVectorToInputStream(s,i,n)})}addUintVectorToStream(t,e,n){Pe(this,e,i=>{var s=this.l._allocateUintVector(t.length);if(!s)throw Error("Unable to allocate new unsigned int vector on heap.");for(let r of t)this.l._addUintVectorEntry(s,r);this.l._addUintVectorToInputStream(s,i,n)})}addStringVectorToStream(t,e,n){Pe(this,e,i=>{var s=this.l._allocateStringVector(t.length);if(!s)throw Error("Unable to allocate new string vector on heap.");for(let r of t)Pe(this,r,a=>{this.l._addStringVectorEntry(s,a)});this.l._addStringVectorToInputStream(s,i,n)})}addBoolToInputSidePacket(t,e){Pe(this,e,n=>{this.l._addBoolToInputSidePacket(t,n)})}addDoubleToInputSidePacket(t,e){Pe(this,e,n=>{this.l._addDoubleToInputSidePacket(t,n)})}addFloatToInputSidePacket(t,e){Pe(this,e,n=>{this.l._addFloatToInputSidePacket(t,n)})}addIntToInputSidePacket(t,e){Pe(this,e,n=>{this.l._addIntToInputSidePacket(t,n)})}addUintToInputSidePacket(t,e){Pe(this,e,n=>{this.l._addUintToInputSidePacket(t,n)})}addStringToInputSidePacket(t,e){Pe(this,e,n=>{Pe(this,t,i=>{this.l._addStringToInputSidePacket(i,n)})})}addProtoToInputSidePacket(t,e,n){Pe(this,n,i=>{Pe(this,e,s=>{var r=this.l._malloc(t.length);this.l.HEAPU8.set(t,r),this.l._addProtoToInputSidePacket(r,t.length,s,i),this.l._free(r)})})}addBoolVectorToInputSidePacket(t,e){Pe(this,e,n=>{var i=this.l._allocateBoolVector(t.length);if(!i)throw Error("Unable to allocate new bool vector on heap.");for(let s of t)this.l._addBoolVectorEntry(i,s);this.l._addBoolVectorToInputSidePacket(i,n)})}addDoubleVectorToInputSidePacket(t,e){Pe(this,e,n=>{var i=this.l._allocateDoubleVector(t.length);if(!i)throw Error("Unable to allocate new double vector on heap.");for(let s of t)this.l._addDoubleVectorEntry(i,s);this.l._addDoubleVectorToInputSidePacket(i,n)})}addFloatVectorToInputSidePacket(t,e){Pe(this,e,n=>{var i=this.l._allocateFloatVector(t.length);if(!i)throw Error("Unable to allocate new float vector on heap.");for(let s of t)this.l._addFloatVectorEntry(i,s);this.l._addFloatVectorToInputSidePacket(i,n)})}addIntVectorToInputSidePacket(t,e){Pe(this,e,n=>{var i=this.l._allocateIntVector(t.length);if(!i)throw Error("Unable to allocate new int vector on heap.");for(let s of t)this.l._addIntVectorEntry(i,s);this.l._addIntVectorToInputSidePacket(i,n)})}addUintVectorToInputSidePacket(t,e){Pe(this,e,n=>{var i=this.l._allocateUintVector(t.length);if(!i)throw Error("Unable to allocate new unsigned int vector on heap.");for(let s of t)this.l._addUintVectorEntry(i,s);this.l._addUintVectorToInputSidePacket(i,n)})}addStringVectorToInputSidePacket(t,e){Pe(this,e,n=>{var i=this.l._allocateStringVector(t.length);if(!i)throw Error("Unable to allocate new string vector on heap.");for(let s of t)Pe(this,s,r=>{this.l._addStringVectorEntry(i,r)});this.l._addStringVectorToInputSidePacket(i,n)})}attachBoolListener(t,e){Qi(this,t,e),Pe(this,t,n=>{this.l._attachBoolListener(n)})}attachBoolVectorListener(t,e){tr(this,t,e),Pe(this,t,n=>{this.l._attachBoolVectorListener(n)})}attachIntListener(t,e){Qi(this,t,e),Pe(this,t,n=>{this.l._attachIntListener(n)})}attachIntVectorListener(t,e){tr(this,t,e),Pe(this,t,n=>{this.l._attachIntVectorListener(n)})}attachUintListener(t,e){Qi(this,t,e),Pe(this,t,n=>{this.l._attachUintListener(n)})}attachUintVectorListener(t,e){tr(this,t,e),Pe(this,t,n=>{this.l._attachUintVectorListener(n)})}attachDoubleListener(t,e){Qi(this,t,e),Pe(this,t,n=>{this.l._attachDoubleListener(n)})}attachDoubleVectorListener(t,e){tr(this,t,e),Pe(this,t,n=>{this.l._attachDoubleVectorListener(n)})}attachFloatListener(t,e){Qi(this,t,e),Pe(this,t,n=>{this.l._attachFloatListener(n)})}attachFloatVectorListener(t,e){tr(this,t,e),Pe(this,t,n=>{this.l._attachFloatVectorListener(n)})}attachStringListener(t,e){Qi(this,t,e),Pe(this,t,n=>{this.l._attachStringListener(n)})}attachStringVectorListener(t,e){tr(this,t,e),Pe(this,t,n=>{this.l._attachStringVectorListener(n)})}attachProtoListener(t,e,n){Qi(this,t,e),Pe(this,t,i=>{this.l._attachProtoListener(i,n||!1)})}attachProtoVectorListener(t,e,n){tr(this,t,e),Pe(this,t,i=>{this.l._attachProtoVectorListener(i,n||!1)})}attachAudioListener(t,e,n){this.l._attachAudioListener||console.warn('Attempting to use attachAudioListener without support for output audio. Is build dep ":gl_graph_runner_audio_out" missing?'),Qi(this,t,(i,s)=>{i=new Float32Array(i.buffer,i.byteOffset,i.length/4),e(i,s)}),Pe(this,t,i=>{this.l._attachAudioListener(i,n||!1)})}finishProcessing(){this.l._waitUntilIdle()}closeGraph(){this.l._closeGraph(),this.l.simpleListeners=void 0,this.l.emptyPacketListeners=void 0}},ox=async(t,e,n,i,s)=>{if(e&&await I_(e),!self.ModuleFactory)throw Error("ModuleFactory not set.");var r,a=!1,o=!1;try{let h=self.ModuleFactory.wasmHash;if(n&&(await I_(n),!self.ModuleFactory))throw Error("ModuleFactory not set.");let u=self.ModuleFactory;var l=self.Module;if(o=!0,self.ModuleFactory=void 0,a=!0,s&&s.crossOriginStorage!==void 0&&s.crossOriginStorage!==!1&&!s.instantiateWasm&&!l?.instantiateWasm){let p=s,_=typeof p.locateFile=="function"?v=>p.locateFile(v):void 0;(r=await(async function(v){var f=v.scope===!1?void 0:v.scope;if(f!==void 0&&nx()){if(v.wasmHash){var m=(function(A,b){var g=A?.split(/[?#]/)[0],S=g?.slice(g.lastIndexOf("/")+1),L=S&&/\.m?js$/.test(S)?S.replace(/\.m?js$/,".wasm"):"module.wasm";return b?b(L):A&&g!==void 0?(A=A.slice(g.length),S&&/\.m?js$/.test(S)?`${g.replace(/\.m?js$/,".wasm")}${A}`:`${g.slice(0,g.lastIndexOf("/")+1)}${L}${A}`):L})(v.La,v.locateFile);v=await sx(m,v.wasmHash,f,"Failed to fetch Wasm binary:");var M,E=await WebAssembly.compile(ix(v)),w=!1;return(v=new Promise((A,b)=>{M=b})).catch(()=>{}),{instantiateWasm:(A,b)=>{var g=E;return w||!g||(async()=>{try{let S=await WebAssembly.instantiate(g,A);w||b(S,g)}catch(S){w||M?.(S)}finally{E=M=void 0}})(),{}},Ea:v,cancel(){w=!0,E=M=void 0}}}console.warn("crossOriginStorage is enabled for Wasm fileset, but the Wasm loader script does not carry an embedded wasmHash. Loading Wasm without Cross-Origin Storage.")}})({scope:s.crossOriginStorage,wasmHash:h,La:e?.toString(),locateFile:_}))&&(s={...p,..._?{locateFile:_}:{},instantiateWasm:r.instantiateWasm})}l&&s&&(l.locateFile=s.locateFile,s.mainScriptUrlOrBlob&&(l.mainScriptUrlOrBlob=s.mainScriptUrlOrBlob),s.instantiateWasm&&(l.instantiateWasm=s.instantiateWasm));let d=u(l??s);var c=r?await Promise.race([d,r.Ea]):await d}finally{r?.cancel(),a||(self.ModuleFactory=void 0),(!o||l!==void 0&&self.Module===l)&&(self.Module=void 0)}return new t(c,i)};function lx(t){return class extends t{get ra(){return this.l}ha(){if(typeof this.ra._mediapipeLoggerGetEncodedApiKey=="function"){let e=this.ra._mediapipeLoggerGetEncodedApiKey();return this.ra._decodeBase64(e)}}}}function cx(t){return class extends t{Ha(){this.l._registerModelResourcesGraphService()}}}var YT=lx(cx(ax)),jT=class extends YT{};async function JT(t,e,n,i){return(function(s,r){r=r.runningMode??"";var a=s.h.ha();s.j=tx(s.D(),r,a)})(t=await ox(t,n.wasmLoaderPath,n.assetLoaderPath,e,{locateFile:s=>s.endsWith(".wasm")?n.wasmBinaryPath.toString():n.assetBinaryPath&&s.endsWith(".data")?n.assetBinaryPath.toString():s,...n.crossOriginStorage!==void 0?{crossOriginStorage:n.crossOriginStorage}:{}}),i),await t.C(i),t}async function Zh(t,e,n,i){return JT(t,e,n,i)}function Hh(t,e,n){try{t.h.l.FS_unlink(`/${n}`)}catch{}t.h.l.FS_createDataFile("/",n,e,!0,!1,!0),ap(t,`/${n}`)}function ap(t,e){var n=pt(t.baseOptions,mu,1)||new mu;typeof e=="string"?($e(n,2,As(e)),$e(n,1)):e instanceof Uint8Array&&($e(n,1,bu(e,!1)),$e(n,2)),Ne(t.baseOptions,0,1,n)}function L_(t){try{let e=t.K.length;if(e===1)throw Error(t.K[0].message);if(e>1)throw Error("Encountered multiple errors: "+t.K.map(n=>n.message).join(", "))}finally{t.K=[]}}function Ie(t,e){t.H=Math.max(t.H,e)}function Qp(t,e){t.F=new Qn,ui(t.F,2,"PassThroughCalculator"),kt(t.F,"free_memory"),ft(t.F,"free_memory_unused_out"),jt(e,"free_memory"),Li(e,t.F)}function vu(t,e){kt(t.F,e),ft(t.F,e+"_unused_out")}function em(t){t.h.addBoolToStream(!0,"free_memory",t.H)}var xu=class{constructor(t){this.h=t,this.K=[],this.H=0,this.h.setAutoRenderToScreen(!1)}v(t,e=!0,n=!1,i=!1){if(t.baseOptions?.modelAssetBuffer&&t.baseOptions?.modelAssetPath)throw Error("Cannot set both baseOptions.modelAssetPath and baseOptions.modelAssetBuffer");var s=t.baseOptions?(function(r){var a=r.crossOriginStorage===!1?void 0:r.crossOriginStorage;if(r.modelAssetSha256!==void 0){if(typeof r.modelAssetSha256!="string"||r.modelAssetSha256.length===0)throw Error("baseOptions.modelAssetSha256 must be a non-empty string.");var o=r.modelAssetSha256.toLowerCase()}var l=!!r.modelAssetPath;if(r=!!r.modelAssetBuffer,o!==void 0&&!l)throw Error("baseOptions.modelAssetSha256 can only be set together with baseOptions.modelAssetPath.");if(a!==void 0){if(r)throw Error("baseOptions.crossOriginStorage cannot be used with baseOptions.modelAssetBuffer.");if(!l)throw Error("baseOptions.crossOriginStorage requires baseOptions.modelAssetPath and baseOptions.modelAssetSha256.");if(o===void 0)throw Error("baseOptions.crossOriginStorage with baseOptions.modelAssetPath requires baseOptions.modelAssetSha256.")}return{wa:o,scope:a}})(t.baseOptions):{};if(e){let r=t.baseOptions||{};if(!(pt(this.baseOptions,mu,1)?.h()||pt(this.baseOptions,mu,1)?.i()||t.baseOptions?.modelAssetBuffer||t.baseOptions?.modelAssetPath))throw Error("Either baseOptions.modelAssetPath or baseOptions.modelAssetBuffer must be set");(function(o,l,c=!1){var h=pt(o.baseOptions,pu,3);if(!h){var u=h=new pu,d=new h_;Rs(u,4,Cs,d)}"delegate"in l&&(l.delegate==="GPU"?(l=h,u=new M1,Rs(l,2,Cs,u)):(l=h,u=new h_,Rs(l,4,Cs,u))),c&&(c=h.i(),l=h.h()||c?.h()===!0,c=new b1,l?Ne(c,0,9,l=new Qw):Ne(c,0,8,l=new Kw),Rs(h,6,Cs,c)),Ne(o.baseOptions,0,3,h)})(this,r,i);let a=n?"model.litertlm":"model.dat";if(r.modelAssetPath)return s.scope!==void 0&&s.wa!==void 0?sx(r.modelAssetPath.toString(),s.wa,s.scope).then(o=>{Hh(this,o,a),this.o(),this.J()}):fetch(r.modelAssetPath.toString()).then(o=>{if(o.ok)return o.arrayBuffer();throw Error(`Failed to fetch model: ${r.modelAssetPath} (${o.status})`)}).then(o=>{Hh(this,new Uint8Array(o),a),this.o(),this.J()});if(r.modelAssetBuffer instanceof Uint8Array)n?Hh(this,r.modelAssetBuffer,a):ap(this,r.modelAssetBuffer);else if(r.modelAssetBuffer)return(async function(o){for(var l=[],c=0;;){let{done:h,value:u}=await o.read();if(h)break;l.push(u),c+=u.length}if(l.length===0)return new Uint8Array(0);if(l.length===1)return l[0];o=new Uint8Array(c),c=0;for(let h of l)o.set(h,c),c+=h.length;return o})(r.modelAssetBuffer).then(o=>{n?Hh(this,o,a):ap(this,o),this.o(),this.J()})}return this.o(),this.J(),Promise.resolve()}J(){}ga(){var t;if(this.h.ga(e=>{t=tT(e)}),!t)throw Error("Failed to retrieve CalculatorGraphConfig");return t}setGraph(t,e){this.h.attachErrorListener((n,i)=>{this.K.push(Error(i))}),this.h.Ha(),this.h.setGraph(t,e),this.j?.ja(),this.F=void 0,this.H=0,L_(this)}finishProcessing(t){this.h.finishProcessing(),L_(this),this.j&&t!==void 0&&this.j.ma(t)}close(){this.F=void 0,this.j?.ia(),this.j?.close(),this.h.closeGraph()}};xu.prototype.close=xu.prototype.close;var ZT=["shader-f16","subgroups"],KT=["maxBufferSize","maxStorageBufferBindingSize","maxStorageBuffersPerShaderStage","maxComputeWorkgroupStorageSize","maxTextureDimension2D"];async function QT(t){var e=typeof navigator<"u"?navigator.gpu:void 0;t=(function(i){i=[i];var s=globalThis.Module;return typeof s=="object"&&s!=null&&i.push(s),i})(t);var n=t[0].preinitializedWebGPUDevice;if(!n){if(!e)return!1;try{let i=await e.requestAdapter({powerPreference:"high-performance"});if(!i||(function(r){return!!r.isFallbackAdapter||(r=r.info,/swiftshader|llvmpipe|software|lavapipe/i.test(`${r?.vendor??""} ${r?.architecture??""} ${r?.description??""}`))})(i))return!1;e={};let s=i.limits;for(let r of KT){let a=s[r];typeof a=="number"&&(e[r]=a)}if(!(n=await i.requestDevice({requiredFeatures:ZT.filter(r=>i.features.has(r)),requiredLimits:e})).adapterInfo&&i.info)try{Object.defineProperty(n,"adapterInfo",{value:i.info,writable:!0,configurable:!0})}catch{}}catch(i){return console.warn("WebGPU device initialization failed:",i),!1}}for(let i of t)i.preinitializedWebGPUDevice=n;return!0}function In(t,e){if(!t)throw Error(`Unable to obtain required WebGL resource: ${e}`);return t}var op=class{constructor(e,n,i,s){this.h=e,this.j=n,this.o=i,this.i=s}bind(){this.h.bindVertexArray(this.j)}close(){this.h.deleteVertexArray(this.j),this.h.deleteBuffer(this.o),this.h.deleteBuffer(this.i)}};function D_(t,e,n){var i=t.h;if(n=In(i.createShader(n),"Failed to create WebGL shader"),i.shaderSource(n,e),i.compileShader(n),!i.getShaderParameter(n,i.COMPILE_STATUS))throw Error(`Could not compile WebGL shader: ${i.getShaderInfoLog(n)}`);return i.attachShader(t.j,n),n}function N_(t,e){var n=t.h,i=In(n.createVertexArray(),"Failed to create vertex array");n.bindVertexArray(i);var s=In(n.createBuffer(),"Failed to create buffer");n.bindBuffer(n.ARRAY_BUFFER,s),n.enableVertexAttribArray(t.K),n.vertexAttribPointer(t.K,2,n.FLOAT,!1,0,0),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),n.STATIC_DRAW);var r=In(n.createBuffer(),"Failed to create buffer");return n.bindBuffer(n.ARRAY_BUFFER,r),n.enableVertexAttribArray(t.J),n.vertexAttribPointer(t.J,2,n.FLOAT,!1,0,0),n.bufferData(n.ARRAY_BUFFER,new Float32Array(e?[0,1,0,0,1,0,1,1]:[0,0,0,1,1,1,1,0]),n.STATIC_DRAW),n.bindBuffer(n.ARRAY_BUFFER,null),n.bindVertexArray(null),new op(n,i,s,r)}function tm(t,e){if(t.h){if(e!==t.h)throw Error("Cannot change GL context once initialized")}else t.h=e}function Rl(t,e,n,i){return tm(t,e),t.j||(t.o(),t.H()),n?(t.m||(t.m=N_(t,!0)),n=t.m):(t.F||(t.F=N_(t,!1)),n=t.F),e.useProgram(t.j),n.bind(),t.i(),t=i(),n.h.bindVertexArray(null),t}function ir(t,e,n){return tm(t,e),t=In(e.createTexture(),"Failed to create texture"),e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,n??e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,n??e.LINEAR),e.bindTexture(e.TEXTURE_2D,null),t}function Hu(t,e,n){tm(t,e),t.D||(t.D=In(e.createFramebuffer(),"Failed to create framebuffe.")),e.bindFramebuffer(e.FRAMEBUFFER,t.D),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,n,0)}function nm(t){t.h?.bindFramebuffer(t.h.FRAMEBUFFER,null)}var Jr=class{A(){return`
  precision mediump float;
  varying vec2 vTex;
  uniform sampler2D inputTexture;
  void main() {
    gl_FragColor = texture2D(inputTexture, vTex);
  }
 `}o(){var t=this.h;if(this.j=In(t.createProgram(),"Failed to create WebGL program"),this.U=D_(this,`
  attribute vec2 aVertex;
  attribute vec2 aTex;
  varying vec2 vTex;
  void main(void) {
    gl_Position = vec4(aVertex, 0.0, 1.0);
    vTex = aTex;
  }`,t.VERTEX_SHADER),this.R=D_(this,this.A(),t.FRAGMENT_SHADER),t.linkProgram(this.j),!t.getProgramParameter(this.j,t.LINK_STATUS))throw Error(`Error during program linking: ${t.getProgramInfoLog(this.j)}`);this.K=t.getAttribLocation(this.j,"aVertex"),this.J=t.getAttribLocation(this.j,"aTex")}H(){}i(){}close(){if(this.j){let t=this.h;t.deleteProgram(this.j),t.deleteShader(this.U),t.deleteShader(this.R)}this.D&&this.h.deleteFramebuffer(this.D),this.F&&this.F.close(),this.m&&this.m.close()}},eE=class extends Jr{A(){return`
  precision mediump float;
  uniform sampler2D backgroundTexture;
  uniform sampler2D maskTexture;
  uniform sampler2D colorMappingTexture;
  varying vec2 vTex;
  void main() {
    vec4 backgroundColor = texture2D(backgroundTexture, vTex);
    float category = texture2D(maskTexture, vTex).r;
    vec4 categoryColor = texture2D(colorMappingTexture, vec2(category, 0.0));
    gl_FragColor = mix(backgroundColor, categoryColor, categoryColor.a);
  }
 `}H(){var t=this.h;t.activeTexture(t.TEXTURE1),this.u=ir(this,t,t.LINEAR),t.activeTexture(t.TEXTURE2),this.v=ir(this,t,t.NEAREST)}o(){super.o();var t=this.h;this.I=In(t.getUniformLocation(this.j,"backgroundTexture"),"Uniform location"),this.M=In(t.getUniformLocation(this.j,"colorMappingTexture"),"Uniform location"),this.L=In(t.getUniformLocation(this.j,"maskTexture"),"Uniform location")}i(){super.i();var t=this.h;t.uniform1i(this.L,0),t.uniform1i(this.I,1),t.uniform1i(this.M,2)}close(){this.u&&this.h.deleteTexture(this.u),this.v&&this.h.deleteTexture(this.v),super.close()}},tE=class extends Jr{A(){return`
  precision mediump float;
  uniform sampler2D maskTexture;
  uniform sampler2D defaultTexture;
  uniform sampler2D overlayTexture;
  varying vec2 vTex;
  void main() {
    float confidence = texture2D(maskTexture, vTex).r;
    vec4 defaultColor = texture2D(defaultTexture, vTex);
    vec4 overlayColor = texture2D(overlayTexture, vTex);
    // Apply the alpha from the overlay and merge in the default color
    overlayColor = mix(defaultColor, overlayColor, overlayColor.a);
    gl_FragColor = mix(defaultColor, overlayColor, confidence);
  }
 `}H(){var t=this.h;t.activeTexture(t.TEXTURE1),this.v=ir(this,t),t.activeTexture(t.TEXTURE2),this.u=ir(this,t)}o(){super.o();var t=this.h;this.L=In(t.getUniformLocation(this.j,"defaultTexture"),"Uniform location"),this.I=In(t.getUniformLocation(this.j,"overlayTexture"),"Uniform location"),this.G=In(t.getUniformLocation(this.j,"maskTexture"),"Uniform location")}i(){super.i();var t=this.h;t.uniform1i(this.G,0),t.uniform1i(this.L,1),t.uniform1i(this.I,2)}close(){this.v&&this.h.deleteTexture(this.v),this.u&&this.h.deleteTexture(this.u),super.close()}};function Es(t,e){switch(e){case 0:return t.h.find(n=>n instanceof Uint8Array);case 1:return t.h.find(n=>n instanceof Float32Array);case 2:return t.h.find(n=>typeof WebGLTexture<"u"&&n instanceof WebGLTexture);default:throw Error(`Type is not supported: ${e}`)}}function lp(t){var e=Es(t,1);if(!e){if(e=Es(t,0))e=new Float32Array(e).map(i=>i/255);else{e=new Float32Array(t.width*t.height);let i=Ja(t);var n=im(t);if(Hu(n,i,hx(t)),"iPad Simulator;iPhone Simulator;iPod Simulator;iPad;iPhone;iPod".split(";").includes(navigator.platform)||navigator.userAgent.includes("Mac")&&"document"in self&&"ontouchend"in self.document){n=new Float32Array(t.width*t.height*4),i.readPixels(0,0,t.width,t.height,i.RGBA,i.FLOAT,n);for(let s=0,r=0;s<e.length;++s,r+=4)e[s]=n[r]}else i.readPixels(0,0,t.width,t.height,i.RED,i.FLOAT,e)}t.h.push(e)}return e}function hx(t){var e=Es(t,2);if(!e){let n=Ja(t);e=dx(t);let i=lp(t),s=ux(t);n.texImage2D(n.TEXTURE_2D,0,s,t.width,t.height,0,n.RED,n.FLOAT,i),cp(t)}return e}function Ja(t){if(!t.canvas)throw Error("Conversion to different image formats require that a canvas is passed when initializing the image.");return t.i||(t.i=In(t.canvas.getContext("webgl2"),"You cannot use a canvas that is already bound to a different type of rendering context.")),t.i}function ux(t){if(t=Ja(t),!Wh)if(t.getExtension("EXT_color_buffer_float")&&t.getExtension("OES_texture_float_linear")&&t.getExtension("EXT_float_blend"))Wh=t.R32F;else{if(!t.getExtension("EXT_color_buffer_half_float"))throw Error("GPU does not fully support 4-channel float32 or float16 formats");Wh=t.R16F}return Wh}function im(t){return t.o||(t.o=new Jr),t.o}function dx(t){var e=Ja(t);e.viewport(0,0,t.width,t.height),e.activeTexture(e.TEXTURE0);var n=Es(t,2);return n||(n=ir(im(t),e,t.v?e.LINEAR:e.NEAREST),t.h.push(n),t.m=!0),e.bindTexture(e.TEXTURE_2D,n),n}function cp(t){t.i.bindTexture(t.i.TEXTURE_2D,null)}var Wh,$t=class{constructor(t,e,n,i,s,r,a){this.h=t,this.v=e,this.m=n,this.canvas=i,this.o=s,this.width=r,this.height=a,this.m&&--F_===0&&console.error("You seem to be creating MPMask instances without invoking .close(). This leaks resources.")}J(){return!!Es(this,0)}H(){return!!Es(this,1)}D(){return!!Es(this,2)}A(){return(e=Es(t=this,0))||(e=lp(t),e=new Uint8Array(e.map(n=>Math.round(255*n))),t.h.push(e)),e;var t,e}u(){return lp(this)}j(){return hx(this)}F(){var t=[];for(let e of this.h){let n;if(e instanceof Uint8Array)n=new Uint8Array(e);else if(e instanceof Float32Array)n=new Float32Array(e);else{if(!(e instanceof WebGLTexture))throw Error(`Type is not supported: ${e}`);{let i=Ja(this),s=im(this);i.activeTexture(i.TEXTURE1),n=ir(s,i,this.v?i.LINEAR:i.NEAREST),i.bindTexture(i.TEXTURE_2D,n);let r=ux(this);i.texImage2D(i.TEXTURE_2D,0,r,this.width,this.height,0,i.RED,i.FLOAT,null),i.bindTexture(i.TEXTURE_2D,null),Hu(s,i,n),Rl(s,i,!1,()=>{dx(this),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),i.drawArrays(i.TRIANGLE_FAN,0,4),cp(this)}),nm(s),cp(this)}}t.push(n)}return new $t(t,this.v,this.D(),this.canvas,this.o,this.width,this.height)}close(){this.m&&Ja(this).deleteTexture(Es(this,2)),F_=-1}};$t.prototype.close=$t.prototype.close,$t.prototype.clone=$t.prototype.F,$t.prototype.getAsWebGLTexture=$t.prototype.j,$t.prototype.getAsFloat32Array=$t.prototype.u,$t.prototype.getAsUint8Array=$t.prototype.A,$t.prototype.hasWebGLTexture=$t.prototype.D,$t.prototype.hasFloat32Array=$t.prototype.H,$t.prototype.hasUint8Array=$t.prototype.J;var F_=250,nE={color:"white",lineWidth:4,radius:6};function Bf(t){return{...nE,fillColor:(t=t||{}).color,...t}}function bs(t,e){return t instanceof Function?t(e):t}function U_(t,e,n){return Math.max(Math.min(e,n),Math.min(Math.max(e,n),t))}function ol(t){if(!t.i)throw Error("CPU rendering requested but CanvasRenderingContext2D not provided.");return t.i}function xl(t){if(!t.v)throw Error("GPU rendering requested but WebGL2RenderingContext not provided.");return t.v}function O_(t,e,n){if(e.D())n(e.j());else{let i=e.H()?e.u():e.A();t.o=t.o??new Jr;let s=xl(t);n((t=new $t([i],e.v,!1,s.canvas,t.o,e.width,e.height)).j()),t.close()}}function B_(t,e,n,i){var s=(function(o){return o.h||(o.h=new eE),o.h})(t),r=xl(t),a=Array.isArray(n)?new ImageData(new Uint8ClampedArray(n),1,1):n;Rl(s,r,!0,()=>{(function(l,c,h,u){var d=l.h;if(d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,c),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,l.u),d.texImage2D(d.TEXTURE_2D,0,d.RGBA,d.RGBA,d.UNSIGNED_BYTE,h),l.G&&(function(p,_){if(p!==_)return!1;p=p.entries(),_=_.entries();for(let[v,f]of p){p=v;let m=f,M=_.next();if(M.done)return!1;let[E,w]=M.value;if(p!==E||m[0]!==w[0]||m[1]!==w[1]||m[2]!==w[2]||m[3]!==w[3])return!1}return!!_.next().done})(l.G,u))d.activeTexture(d.TEXTURE2),d.bindTexture(d.TEXTURE_2D,l.v);else{l.G=u;let p=Array(1024).fill(0);u.forEach((_,v)=>{if(_.length!==4)throw Error(`Color at index ${v} is not a four-channel value.`);p[4*v]=_[0],p[4*v+1]=_[1],p[4*v+2]=_[2],p[4*v+3]=_[3]}),d.activeTexture(d.TEXTURE2),d.bindTexture(d.TEXTURE_2D,l.v),d.texImage2D(d.TEXTURE_2D,0,d.RGBA,256,1,0,d.RGBA,d.UNSIGNED_BYTE,new Uint8Array(p))}})(s,e,a,i),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),r.drawArrays(r.TRIANGLE_FAN,0,4);var o=s.h;o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,null),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,null),o.activeTexture(o.TEXTURE2),o.bindTexture(o.TEXTURE_2D,null)})}function k_(t,e,n,i){var s=xl(t),r=(function(l){return l.j||(l.j=new tE),l.j})(t),a=Array.isArray(n)?new ImageData(new Uint8ClampedArray(n),1,1):n,o=Array.isArray(i)?new ImageData(new Uint8ClampedArray(i),1,1):i;Rl(r,s,!0,()=>{var l=r.h;l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,e),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,r.v),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,a),l.activeTexture(l.TEXTURE2),l.bindTexture(l.TEXTURE_2D,r.u),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,o),s.clearColor(0,0,0,0),s.clear(s.COLOR_BUFFER_BIT),s.drawArrays(s.TRIANGLE_FAN,0,4),s.bindTexture(s.TEXTURE_2D,null),(l=r.h).activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,null),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,null),l.activeTexture(l.TEXTURE2),l.bindTexture(l.TEXTURE_2D,null)})}var On=class{constructor(t,e){typeof CanvasRenderingContext2D<"u"&&t instanceof CanvasRenderingContext2D||t instanceof OffscreenCanvasRenderingContext2D?(this.i=t,this.v=e):this.v=t}A(t,e){if(t){var n=ol(this);e=Bf(e),n.save();var i=n.canvas,s=0;for(let r of t)n.fillStyle=bs(e.fillColor,{index:s,from:r}),n.strokeStyle=bs(e.color,{index:s,from:r}),n.lineWidth=bs(e.lineWidth,{index:s,from:r}),(t=new Path2D).arc(r.x*i.width,r.y*i.height,bs(e.radius,{index:s,from:r}),0,2*Math.PI),n.fill(t),n.stroke(t),++s;n.restore()}}u(t,e,n){if(t&&e){var i=ol(this);n=Bf(n),i.save();var s=i.canvas,r=0;for(let a of e){i.beginPath(),e=t[a.start];let o=t[a.end];e&&o&&(i.strokeStyle=bs(n.color,{index:r,from:e,to:o}),i.lineWidth=bs(n.lineWidth,{index:r,from:e,to:o}),i.moveTo(e.x*s.width,e.y*s.height),i.lineTo(o.x*s.width,o.y*s.height)),++r,i.stroke()}i.restore()}}D(t,e){var n=ol(this);e=Bf(e),n.save(),n.beginPath(),n.lineWidth=bs(e.lineWidth,{}),n.strokeStyle=bs(e.color,{}),n.fillStyle=bs(e.fillColor,{}),n.moveTo(t.originX,t.originY),n.lineTo(t.originX+t.width,t.originY),n.lineTo(t.originX+t.width,t.originY+t.height),n.lineTo(t.originX,t.originY+t.height),n.lineTo(t.originX,t.originY),n.stroke(),n.fill(),n.restore()}m(t,e,n=[0,0,0,255]){this.i?(function(i,s,r,a){var o=xl(i);O_(i,s,l=>{B_(i,l,r,a),(l=ol(i)).drawImage(o.canvas,0,0,l.canvas.width,l.canvas.height)})})(this,t,n,e):B_(this,t.j(),n,e)}F(t,e,n){this.i?(function(i,s,r,a){var o=xl(i);O_(i,s,l=>{k_(i,l,r,a),(l=ol(i)).drawImage(o.canvas,0,0,l.canvas.width,l.canvas.height)})})(this,t,e,n):k_(this,t.j(),e,n)}close(){this.h?.close(),this.h=void 0,this.j?.close(),this.j=void 0,this.o?.close(),this.o=void 0}};function es(t,e){switch(e){case 0:return t.h.find(n=>n instanceof ImageData);case 1:return t.h.find(n=>typeof ImageBitmap<"u"&&n instanceof ImageBitmap);case 2:return t.h.find(n=>typeof WebGLTexture<"u"&&n instanceof WebGLTexture);default:throw Error(`Type is not supported: ${e}`)}}function fx(t){var e=es(t,0);if(!e){e=Za(t);let n=Wu(t),i=new Uint8Array(t.width*t.height*4);Hu(n,e,Kh(t)),e.readPixels(0,0,t.width,t.height,e.RGBA,e.UNSIGNED_BYTE,i),nm(n),e=new ImageData(new Uint8ClampedArray(i.buffer),t.width,t.height),t.h.push(e)}return e}function Kh(t){var e=es(t,2);if(!e){let n=Za(t);e=Qh(t);let i=es(t,1)||fx(t);n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,i),ul(t)}return e}function Za(t){if(!t.canvas)throw Error("Conversion to different image formats require that a canvas is passed when initializing the image.");return t.j||(t.j=In(t.canvas.getContext("webgl2"),"You cannot use a canvas that is already bound to a different type of rendering context.")),t.j}function Wu(t){return t.i||(t.i=new Jr),t.i}function Qh(t){var e=Za(t);e.viewport(0,0,t.width,t.height),e.activeTexture(e.TEXTURE0);var n=es(t,2);return n||(n=ir(Wu(t),e),t.h.push(n),t.o=!0),e.bindTexture(e.TEXTURE_2D,n),n}function ul(t){t.j.bindTexture(t.j.TEXTURE_2D,null)}function z_(t){var e=Za(t);return Rl(Wu(t),e,!0,()=>(function(n,i){var s=n.canvas;if(s.width===n.width&&s.height===n.height)return i();var r=s.width,a=s.height;return s.width=n.width,s.height=n.height,n=i(),s.width=r,s.height=a,n})(t,()=>{if(e.bindFramebuffer(e.FRAMEBUFFER,null),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLE_FAN,0,4),!(t.canvas instanceof OffscreenCanvas))throw Error("Conversion to ImageBitmap requires that the MediaPipe Tasks is initialized with an OffscreenCanvas");return t.canvas.transferToImageBitmap()}))}On.prototype.close=On.prototype.close,On.prototype.drawConfidenceMask=On.prototype.F,On.prototype.drawCategoryMask=On.prototype.m,On.prototype.drawBoundingBox=On.prototype.D,On.prototype.drawConnectors=On.prototype.u,On.prototype.drawLandmarks=On.prototype.A,On.lerp=function(t,e,n,i,s){return U_(i*(1-(t-e)/(n-e))+s*(1-(n-t)/(n-e)),i,s)},On.clamp=U_;var hn=class{constructor(t,e,n,i,s,r,a){this.h=t,this.v=e,this.o=n,this.canvas=i,this.i=s,this.width=r,this.height=a,(this.v||this.o)&&--G_===0&&console.error("You seem to be creating MPImage instances without invoking .close(). This leaks resources.")}J(){return!!es(this,0)}m(){return!!es(this,1)}D(){return!!es(this,2)}H(){return fx(this)}A(){var t=es(this,1);return t||(Kh(this),Qh(this),t=z_(this),ul(this),this.h.push(t),this.v=!0),t}u(){return Kh(this)}F(){var t=[];for(let e of this.h){let n;if(e instanceof ImageData)n=new ImageData(e.data,this.width,this.height);else if(e instanceof WebGLTexture){let i=Za(this),s=Wu(this);i.activeTexture(i.TEXTURE1),n=ir(s,i),i.bindTexture(i.TEXTURE_2D,n),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,this.width,this.height,0,i.RGBA,i.UNSIGNED_BYTE,null),i.bindTexture(i.TEXTURE_2D,null),Hu(s,i,n),Rl(s,i,!1,()=>{Qh(this),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),i.drawArrays(i.TRIANGLE_FAN,0,4),ul(this)}),nm(s),ul(this)}else{if(!(e instanceof ImageBitmap))throw Error(`Type is not supported: ${e}`);Kh(this),Qh(this),n=z_(this),ul(this)}t.push(n)}return new hn(t,this.m(),this.D(),this.canvas,this.i,this.width,this.height)}close(){this.v&&es(this,1).close(),this.o&&Za(this).deleteTexture(es(this,2)),G_=-1}};hn.prototype.close=hn.prototype.close,hn.prototype.clone=hn.prototype.F,hn.prototype.getAsWebGLTexture=hn.prototype.u,hn.prototype.getAsImageBitmap=hn.prototype.A,hn.prototype.getAsImageData=hn.prototype.H,hn.prototype.hasWebGLTexture=hn.prototype.D,hn.prototype.hasImageBitmap=hn.prototype.m,hn.prototype.hasImageData=hn.prototype.J;var G_=250;function Di(...t){return t.map(([e,n])=>({start:e,end:n}))}var V_,iE=cx((V_=lx(ax),class extends V_{get qa(){return this.l}Ba(t,e,n){Pe(this,e,i=>{var[s,r]=rx(this,t,i);this.qa._addBoundTextureAsImageToStream(i,s,r,n)})}sa(t,e){Qi(this,t,e),Pe(this,t,n=>{this.qa._attachImageListener(n)})}ta(t,e){tr(this,t,e),Pe(this,t,n=>{this.qa._attachImageVectorListener(n)})}})),as=class extends iE{};async function sm(t,e,n){return Zh(t,n.canvas??(Zp()?void 0:document.createElement("canvas")),e,n)}async function os(t,e,n){var{O:i,value:s}=await Va(e,n,()=>Br());return sm(t,i,s)}async function ls(t,e,n){var{O:i,value:s}=await Va(e,n,()=>Br());return sm(t,i,{baseOptions:{modelAssetBuffer:s}})}async function cs(t,e,n){var{O:i,value:s}=await Va(e,n,()=>Br());return sm(t,i,{baseOptions:{modelAssetPath:s}})}function px(t,e,n,i){if(t.j&&i!==void 0){var s=pt(t.baseOptions,pu,3);s?.h()||s?.i()?.h()?t.j.la(i):t.j.ka(i)}if(t.ca){if(s=new L1,n?.regionOfInterest){if(!t.Aa)throw Error("This task doesn't support region-of-interest.");let r=n.regionOfInterest;if(r.left>=r.right||r.top>=r.bottom)throw Error("Expected RectF with left < right and top < bottom.");if(r.left<0||r.top<0||r.right>1||r.bottom>1)throw Error("Expected RectF values to be in [0,1].");Le(s,1,(r.left+r.right)/2),Le(s,2,(r.top+r.bottom)/2),Le(s,4,r.right-r.left),Le(s,3,r.bottom-r.top)}else Le(s,1,.5),Le(s,2,.5),Le(s,4,1),Le(s,3,1);if(n?.rotationDegrees){if(n?.rotationDegrees%90!=0)throw Error("Expected rotation to be a multiple of 90°.");if(Le(s,5,-Math.PI*n.rotationDegrees/180),n?.rotationDegrees%180!=0){let[r,a]=Kp(e);n=Rn(s,4)*r/a,Le(s,4,Rn(s,3)*a/r),Le(s,3,n)}}t.h.addProtoToStream(s.h(),"mediapipe.NormalizedRect",t.ca,i)}t.h.Ba(e,t.za,i??performance.now()),t.finishProcessing(i)}function hs(t,e,n){if(t.L)throw Error("Task is not initialized with image mode. 'runningMode' must be set to 'IMAGE'.");px(t,e,n,t.H+1)}function us(t,e,n,i){if(!t.L)throw Error("Task is not initialized with video mode. 'runningMode' must be set to 'VIDEO'.");px(t,e,n,i)}function yu(t,e,n,i){var s=e.data,r=e.width,a=r*(e=e.height);if((s instanceof Uint8Array||s instanceof Float32Array)&&s.length!==a)throw Error("Unsupported channel count: "+s.length/a);return t=new $t([s],n,!1,t.h.l.canvas,t.U,r,e),i?t.F():t}var di=class extends xu{constructor(t,e,n,i){super(t),this.h=t,this.za=e,this.ca=n,this.Aa=i,this.U=new Jr,this.L=!1}v(t,e=!0,n=!1,i=!1){if("runningMode"in t&&(this.L=!!t.runningMode&&t.runningMode!=="IMAGE",$e(this.baseOptions,2,tu(this.L))),t.canvas!==void 0&&this.h.l.canvas!==t.canvas)throw Error("You must create a new task to reset the canvas.");return super.v(t,e,n,i)}close(){this.U.close(),super.close()}};di.prototype.close=di.prototype.close;var oi=class extends di{constructor(t,e){super(new as(t,e),"image_in","norm_rect_in",!1),this.m={detections:[]},Ne(t=this.i=new Vu,0,1,e=new zt),Le(this.i,2,.5),Le(this.i,3,.3)}D(){return"FaceDetector"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){return"minDetectionConfidence"in t&&Le(this.i,2,t.minDetectionConfidence??.5),"minSuppressionThreshold"in t&&Le(this.i,3,t.minSuppressionThreshold??.3),this.v(t)}u(t,e){return this.m={detections:[]},hs(this,t,e),this.m}A(t,e,n){return this.m={detections:[]},us(this,t,n,e),this.m}o(){var t=new pi;jt(t,"image_in"),jt(t,"norm_rect_in"),vt(t,"detections");var e=new Pi;Ns(e,_T,this.i);var n=new Qn;ui(n,2,"mediapipe.tasks.vision.face_detector.FaceDetectorGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect_in"),ft(n,"DETECTIONS:detections"),n.C(e),Li(t,n),this.h.attachProtoVectorListener("detections",(i,s)=>{for(let r of i)i=P1(r),this.m.detections.push(K1(i));Ie(this,s)}),this.h.attachEmptyPacketListener("detections",i=>{Ie(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};oi.prototype.detectForVideo=oi.prototype.A,oi.prototype.detect=oi.prototype.u,oi.prototype.setOptions=oi.prototype.C,oi.createFromModelPath=function(t,e){return cs(oi,t,e)},oi.createFromModelBuffer=function(t,e){return ls(oi,t,e)},oi.createFromOptions=function(t,e){return os(oi,t,e)};var rm=Di([61,146],[146,91],[91,181],[181,84],[84,17],[17,314],[314,405],[405,321],[321,375],[375,291],[61,185],[185,40],[40,39],[39,37],[37,0],[0,267],[267,269],[269,270],[270,409],[409,291],[78,95],[95,88],[88,178],[178,87],[87,14],[14,317],[317,402],[402,318],[318,324],[324,308],[78,191],[191,80],[80,81],[81,82],[82,13],[13,312],[312,311],[311,310],[310,415],[415,308]),am=Di([263,249],[249,390],[390,373],[373,374],[374,380],[380,381],[381,382],[382,362],[263,466],[466,388],[388,387],[387,386],[386,385],[385,384],[384,398],[398,362]),om=Di([276,283],[283,282],[282,295],[295,285],[300,293],[293,334],[334,296],[296,336]),mx=Di([474,475],[475,476],[476,477],[477,474]),lm=Di([33,7],[7,163],[163,144],[144,145],[145,153],[153,154],[154,155],[155,133],[33,246],[246,161],[161,160],[160,159],[159,158],[158,157],[157,173],[173,133]),cm=Di([46,53],[53,52],[52,65],[65,55],[70,63],[63,105],[105,66],[66,107]),gx=Di([469,470],[470,471],[471,472],[472,469]),hm=Di([10,338],[338,297],[297,332],[332,284],[284,251],[251,389],[389,356],[356,454],[454,323],[323,361],[361,288],[288,397],[397,365],[365,379],[379,378],[378,400],[400,377],[377,152],[152,148],[148,176],[176,149],[149,150],[150,136],[136,172],[172,58],[58,132],[132,93],[93,234],[234,127],[127,162],[162,21],[21,54],[54,103],[103,67],[67,109],[109,10]),_x=[...rm,...am,...om,...lm,...cm,...hm],vx=Di([127,34],[34,139],[139,127],[11,0],[0,37],[37,11],[232,231],[231,120],[120,232],[72,37],[37,39],[39,72],[128,121],[121,47],[47,128],[232,121],[121,128],[128,232],[104,69],[69,67],[67,104],[175,171],[171,148],[148,175],[118,50],[50,101],[101,118],[73,39],[39,40],[40,73],[9,151],[151,108],[108,9],[48,115],[115,131],[131,48],[194,204],[204,211],[211,194],[74,40],[40,185],[185,74],[80,42],[42,183],[183,80],[40,92],[92,186],[186,40],[230,229],[229,118],[118,230],[202,212],[212,214],[214,202],[83,18],[18,17],[17,83],[76,61],[61,146],[146,76],[160,29],[29,30],[30,160],[56,157],[157,173],[173,56],[106,204],[204,194],[194,106],[135,214],[214,192],[192,135],[203,165],[165,98],[98,203],[21,71],[71,68],[68,21],[51,45],[45,4],[4,51],[144,24],[24,23],[23,144],[77,146],[146,91],[91,77],[205,50],[50,187],[187,205],[201,200],[200,18],[18,201],[91,106],[106,182],[182,91],[90,91],[91,181],[181,90],[85,84],[84,17],[17,85],[206,203],[203,36],[36,206],[148,171],[171,140],[140,148],[92,40],[40,39],[39,92],[193,189],[189,244],[244,193],[159,158],[158,28],[28,159],[247,246],[246,161],[161,247],[236,3],[3,196],[196,236],[54,68],[68,104],[104,54],[193,168],[168,8],[8,193],[117,228],[228,31],[31,117],[189,193],[193,55],[55,189],[98,97],[97,99],[99,98],[126,47],[47,100],[100,126],[166,79],[79,218],[218,166],[155,154],[154,26],[26,155],[209,49],[49,131],[131,209],[135,136],[136,150],[150,135],[47,126],[126,217],[217,47],[223,52],[52,53],[53,223],[45,51],[51,134],[134,45],[211,170],[170,140],[140,211],[67,69],[69,108],[108,67],[43,106],[106,91],[91,43],[230,119],[119,120],[120,230],[226,130],[130,247],[247,226],[63,53],[53,52],[52,63],[238,20],[20,242],[242,238],[46,70],[70,156],[156,46],[78,62],[62,96],[96,78],[46,53],[53,63],[63,46],[143,34],[34,227],[227,143],[123,117],[117,111],[111,123],[44,125],[125,19],[19,44],[236,134],[134,51],[51,236],[216,206],[206,205],[205,216],[154,153],[153,22],[22,154],[39,37],[37,167],[167,39],[200,201],[201,208],[208,200],[36,142],[142,100],[100,36],[57,212],[212,202],[202,57],[20,60],[60,99],[99,20],[28,158],[158,157],[157,28],[35,226],[226,113],[113,35],[160,159],[159,27],[27,160],[204,202],[202,210],[210,204],[113,225],[225,46],[46,113],[43,202],[202,204],[204,43],[62,76],[76,77],[77,62],[137,123],[123,116],[116,137],[41,38],[38,72],[72,41],[203,129],[129,142],[142,203],[64,98],[98,240],[240,64],[49,102],[102,64],[64,49],[41,73],[73,74],[74,41],[212,216],[216,207],[207,212],[42,74],[74,184],[184,42],[169,170],[170,211],[211,169],[170,149],[149,176],[176,170],[105,66],[66,69],[69,105],[122,6],[6,168],[168,122],[123,147],[147,187],[187,123],[96,77],[77,90],[90,96],[65,55],[55,107],[107,65],[89,90],[90,180],[180,89],[101,100],[100,120],[120,101],[63,105],[105,104],[104,63],[93,137],[137,227],[227,93],[15,86],[86,85],[85,15],[129,102],[102,49],[49,129],[14,87],[87,86],[86,14],[55,8],[8,9],[9,55],[100,47],[47,121],[121,100],[145,23],[23,22],[22,145],[88,89],[89,179],[179,88],[6,122],[122,196],[196,6],[88,95],[95,96],[96,88],[138,172],[172,136],[136,138],[215,58],[58,172],[172,215],[115,48],[48,219],[219,115],[42,80],[80,81],[81,42],[195,3],[3,51],[51,195],[43,146],[146,61],[61,43],[171,175],[175,199],[199,171],[81,82],[82,38],[38,81],[53,46],[46,225],[225,53],[144,163],[163,110],[110,144],[52,65],[65,66],[66,52],[229,228],[228,117],[117,229],[34,127],[127,234],[234,34],[107,108],[108,69],[69,107],[109,108],[108,151],[151,109],[48,64],[64,235],[235,48],[62,78],[78,191],[191,62],[129,209],[209,126],[126,129],[111,35],[35,143],[143,111],[117,123],[123,50],[50,117],[222,65],[65,52],[52,222],[19,125],[125,141],[141,19],[221,55],[55,65],[65,221],[3,195],[195,197],[197,3],[25,7],[7,33],[33,25],[220,237],[237,44],[44,220],[70,71],[71,139],[139,70],[122,193],[193,245],[245,122],[247,130],[130,33],[33,247],[71,21],[21,162],[162,71],[170,169],[169,150],[150,170],[188,174],[174,196],[196,188],[216,186],[186,92],[92,216],[2,97],[97,167],[167,2],[141,125],[125,241],[241,141],[164,167],[167,37],[37,164],[72,38],[38,12],[12,72],[38,82],[82,13],[13,38],[63,68],[68,71],[71,63],[226,35],[35,111],[111,226],[101,50],[50,205],[205,101],[206,92],[92,165],[165,206],[209,198],[198,217],[217,209],[165,167],[167,97],[97,165],[220,115],[115,218],[218,220],[133,112],[112,243],[243,133],[239,238],[238,241],[241,239],[214,135],[135,169],[169,214],[190,173],[173,133],[133,190],[171,208],[208,32],[32,171],[125,44],[44,237],[237,125],[86,87],[87,178],[178,86],[85,86],[86,179],[179,85],[84,85],[85,180],[180,84],[83,84],[84,181],[181,83],[201,83],[83,182],[182,201],[137,93],[93,132],[132,137],[76,62],[62,183],[183,76],[61,76],[76,184],[184,61],[57,61],[61,185],[185,57],[212,57],[57,186],[186,212],[214,207],[207,187],[187,214],[34,143],[143,156],[156,34],[79,239],[239,237],[237,79],[123,137],[137,177],[177,123],[44,1],[1,4],[4,44],[201,194],[194,32],[32,201],[64,102],[102,129],[129,64],[213,215],[215,138],[138,213],[59,166],[166,219],[219,59],[242,99],[99,97],[97,242],[2,94],[94,141],[141,2],[75,59],[59,235],[235,75],[24,110],[110,228],[228,24],[25,130],[130,226],[226,25],[23,24],[24,229],[229,23],[22,23],[23,230],[230,22],[26,22],[22,231],[231,26],[112,26],[26,232],[232,112],[189,190],[190,243],[243,189],[221,56],[56,190],[190,221],[28,56],[56,221],[221,28],[27,28],[28,222],[222,27],[29,27],[27,223],[223,29],[30,29],[29,224],[224,30],[247,30],[30,225],[225,247],[238,79],[79,20],[20,238],[166,59],[59,75],[75,166],[60,75],[75,240],[240,60],[147,177],[177,215],[215,147],[20,79],[79,166],[166,20],[187,147],[147,213],[213,187],[112,233],[233,244],[244,112],[233,128],[128,245],[245,233],[128,114],[114,188],[188,128],[114,217],[217,174],[174,114],[131,115],[115,220],[220,131],[217,198],[198,236],[236,217],[198,131],[131,134],[134,198],[177,132],[132,58],[58,177],[143,35],[35,124],[124,143],[110,163],[163,7],[7,110],[228,110],[110,25],[25,228],[356,389],[389,368],[368,356],[11,302],[302,267],[267,11],[452,350],[350,349],[349,452],[302,303],[303,269],[269,302],[357,343],[343,277],[277,357],[452,453],[453,357],[357,452],[333,332],[332,297],[297,333],[175,152],[152,377],[377,175],[347,348],[348,330],[330,347],[303,304],[304,270],[270,303],[9,336],[336,337],[337,9],[278,279],[279,360],[360,278],[418,262],[262,431],[431,418],[304,408],[408,409],[409,304],[310,415],[415,407],[407,310],[270,409],[409,410],[410,270],[450,348],[348,347],[347,450],[422,430],[430,434],[434,422],[313,314],[314,17],[17,313],[306,307],[307,375],[375,306],[387,388],[388,260],[260,387],[286,414],[414,398],[398,286],[335,406],[406,418],[418,335],[364,367],[367,416],[416,364],[423,358],[358,327],[327,423],[251,284],[284,298],[298,251],[281,5],[5,4],[4,281],[373,374],[374,253],[253,373],[307,320],[320,321],[321,307],[425,427],[427,411],[411,425],[421,313],[313,18],[18,421],[321,405],[405,406],[406,321],[320,404],[404,405],[405,320],[315,16],[16,17],[17,315],[426,425],[425,266],[266,426],[377,400],[400,369],[369,377],[322,391],[391,269],[269,322],[417,465],[465,464],[464,417],[386,257],[257,258],[258,386],[466,260],[260,388],[388,466],[456,399],[399,419],[419,456],[284,332],[332,333],[333,284],[417,285],[285,8],[8,417],[346,340],[340,261],[261,346],[413,441],[441,285],[285,413],[327,460],[460,328],[328,327],[355,371],[371,329],[329,355],[392,439],[439,438],[438,392],[382,341],[341,256],[256,382],[429,420],[420,360],[360,429],[364,394],[394,379],[379,364],[277,343],[343,437],[437,277],[443,444],[444,283],[283,443],[275,440],[440,363],[363,275],[431,262],[262,369],[369,431],[297,338],[338,337],[337,297],[273,375],[375,321],[321,273],[450,451],[451,349],[349,450],[446,342],[342,467],[467,446],[293,334],[334,282],[282,293],[458,461],[461,462],[462,458],[276,353],[353,383],[383,276],[308,324],[324,325],[325,308],[276,300],[300,293],[293,276],[372,345],[345,447],[447,372],[352,345],[345,340],[340,352],[274,1],[1,19],[19,274],[456,248],[248,281],[281,456],[436,427],[427,425],[425,436],[381,256],[256,252],[252,381],[269,391],[391,393],[393,269],[200,199],[199,428],[428,200],[266,330],[330,329],[329,266],[287,273],[273,422],[422,287],[250,462],[462,328],[328,250],[258,286],[286,384],[384,258],[265,353],[353,342],[342,265],[387,259],[259,257],[257,387],[424,431],[431,430],[430,424],[342,353],[353,276],[276,342],[273,335],[335,424],[424,273],[292,325],[325,307],[307,292],[366,447],[447,345],[345,366],[271,303],[303,302],[302,271],[423,266],[266,371],[371,423],[294,455],[455,460],[460,294],[279,278],[278,294],[294,279],[271,272],[272,304],[304,271],[432,434],[434,427],[427,432],[272,407],[407,408],[408,272],[394,430],[430,431],[431,394],[395,369],[369,400],[400,395],[334,333],[333,299],[299,334],[351,417],[417,168],[168,351],[352,280],[280,411],[411,352],[325,319],[319,320],[320,325],[295,296],[296,336],[336,295],[319,403],[403,404],[404,319],[330,348],[348,349],[349,330],[293,298],[298,333],[333,293],[323,454],[454,447],[447,323],[15,16],[16,315],[315,15],[358,429],[429,279],[279,358],[14,15],[15,316],[316,14],[285,336],[336,9],[9,285],[329,349],[349,350],[350,329],[374,380],[380,252],[252,374],[318,402],[402,403],[403,318],[6,197],[197,419],[419,6],[318,319],[319,325],[325,318],[367,364],[364,365],[365,367],[435,367],[367,397],[397,435],[344,438],[438,439],[439,344],[272,271],[271,311],[311,272],[195,5],[5,281],[281,195],[273,287],[287,291],[291,273],[396,428],[428,199],[199,396],[311,271],[271,268],[268,311],[283,444],[444,445],[445,283],[373,254],[254,339],[339,373],[282,334],[334,296],[296,282],[449,347],[347,346],[346,449],[264,447],[447,454],[454,264],[336,296],[296,299],[299,336],[338,10],[10,151],[151,338],[278,439],[439,455],[455,278],[292,407],[407,415],[415,292],[358,371],[371,355],[355,358],[340,345],[345,372],[372,340],[346,347],[347,280],[280,346],[442,443],[443,282],[282,442],[19,94],[94,370],[370,19],[441,442],[442,295],[295,441],[248,419],[419,197],[197,248],[263,255],[255,359],[359,263],[440,275],[275,274],[274,440],[300,383],[383,368],[368,300],[351,412],[412,465],[465,351],[263,467],[467,466],[466,263],[301,368],[368,389],[389,301],[395,378],[378,379],[379,395],[412,351],[351,419],[419,412],[436,426],[426,322],[322,436],[2,164],[164,393],[393,2],[370,462],[462,461],[461,370],[164,0],[0,267],[267,164],[302,11],[11,12],[12,302],[268,12],[12,13],[13,268],[293,300],[300,301],[301,293],[446,261],[261,340],[340,446],[330,266],[266,425],[425,330],[426,423],[423,391],[391,426],[429,355],[355,437],[437,429],[391,327],[327,326],[326,391],[440,457],[457,438],[438,440],[341,382],[382,362],[362,341],[459,457],[457,461],[461,459],[434,430],[430,394],[394,434],[414,463],[463,362],[362,414],[396,369],[369,262],[262,396],[354,461],[461,457],[457,354],[316,403],[403,402],[402,316],[315,404],[404,403],[403,315],[314,405],[405,404],[404,314],[313,406],[406,405],[405,313],[421,418],[418,406],[406,421],[366,401],[401,361],[361,366],[306,408],[408,407],[407,306],[291,409],[409,408],[408,291],[287,410],[410,409],[409,287],[432,436],[436,410],[410,432],[434,416],[416,411],[411,434],[264,368],[368,383],[383,264],[309,438],[438,457],[457,309],[352,376],[376,401],[401,352],[274,275],[275,4],[4,274],[421,428],[428,262],[262,421],[294,327],[327,358],[358,294],[433,416],[416,367],[367,433],[289,455],[455,439],[439,289],[462,370],[370,326],[326,462],[2,326],[326,370],[370,2],[305,460],[460,455],[455,305],[254,449],[449,448],[448,254],[255,261],[261,446],[446,255],[253,450],[450,449],[449,253],[252,451],[451,450],[450,252],[256,452],[452,451],[451,256],[341,453],[453,452],[452,341],[413,464],[464,463],[463,413],[441,413],[413,414],[414,441],[258,442],[442,441],[441,258],[257,443],[443,442],[442,257],[259,444],[444,443],[443,259],[260,445],[445,444],[444,260],[467,342],[342,445],[445,467],[459,458],[458,250],[250,459],[289,392],[392,290],[290,289],[290,328],[328,460],[460,290],[376,433],[433,435],[435,376],[250,290],[290,392],[392,250],[411,416],[416,433],[433,411],[341,463],[463,464],[464,341],[453,464],[464,465],[465,453],[357,465],[465,412],[412,357],[343,412],[412,399],[399,343],[360,363],[363,440],[440,360],[437,399],[399,456],[456,437],[420,456],[456,363],[363,420],[401,435],[435,288],[288,401],[372,383],[383,353],[353,372],[339,255],[255,249],[249,339],[448,261],[261,255],[255,448],[133,243],[243,190],[190,133],[133,155],[155,112],[112,133],[33,246],[246,247],[247,33],[33,130],[130,25],[25,33],[398,384],[384,286],[286,398],[362,398],[398,414],[414,362],[362,463],[463,341],[341,362],[263,359],[359,467],[467,263],[263,249],[249,255],[255,263],[466,467],[467,260],[260,466],[75,60],[60,166],[166,75],[238,239],[239,79],[79,238],[162,127],[127,139],[139,162],[72,11],[11,37],[37,72],[121,232],[232,120],[120,121],[73,72],[72,39],[39,73],[114,128],[128,47],[47,114],[233,232],[232,128],[128,233],[103,104],[104,67],[67,103],[152,175],[175,148],[148,152],[119,118],[118,101],[101,119],[74,73],[73,40],[40,74],[107,9],[9,108],[108,107],[49,48],[48,131],[131,49],[32,194],[194,211],[211,32],[184,74],[74,185],[185,184],[191,80],[80,183],[183,191],[185,40],[40,186],[186,185],[119,230],[230,118],[118,119],[210,202],[202,214],[214,210],[84,83],[83,17],[17,84],[77,76],[76,146],[146,77],[161,160],[160,30],[30,161],[190,56],[56,173],[173,190],[182,106],[106,194],[194,182],[138,135],[135,192],[192,138],[129,203],[203,98],[98,129],[54,21],[21,68],[68,54],[5,51],[51,4],[4,5],[145,144],[144,23],[23,145],[90,77],[77,91],[91,90],[207,205],[205,187],[187,207],[83,201],[201,18],[18,83],[181,91],[91,182],[182,181],[180,90],[90,181],[181,180],[16,85],[85,17],[17,16],[205,206],[206,36],[36,205],[176,148],[148,140],[140,176],[165,92],[92,39],[39,165],[245,193],[193,244],[244,245],[27,159],[159,28],[28,27],[30,247],[247,161],[161,30],[174,236],[236,196],[196,174],[103,54],[54,104],[104,103],[55,193],[193,8],[8,55],[111,117],[117,31],[31,111],[221,189],[189,55],[55,221],[240,98],[98,99],[99,240],[142,126],[126,100],[100,142],[219,166],[166,218],[218,219],[112,155],[155,26],[26,112],[198,209],[209,131],[131,198],[169,135],[135,150],[150,169],[114,47],[47,217],[217,114],[224,223],[223,53],[53,224],[220,45],[45,134],[134,220],[32,211],[211,140],[140,32],[109,67],[67,108],[108,109],[146,43],[43,91],[91,146],[231,230],[230,120],[120,231],[113,226],[226,247],[247,113],[105,63],[63,52],[52,105],[241,238],[238,242],[242,241],[124,46],[46,156],[156,124],[95,78],[78,96],[96,95],[70,46],[46,63],[63,70],[116,143],[143,227],[227,116],[116,123],[123,111],[111,116],[1,44],[44,19],[19,1],[3,236],[236,51],[51,3],[207,216],[216,205],[205,207],[26,154],[154,22],[22,26],[165,39],[39,167],[167,165],[199,200],[200,208],[208,199],[101,36],[36,100],[100,101],[43,57],[57,202],[202,43],[242,20],[20,99],[99,242],[56,28],[28,157],[157,56],[124,35],[35,113],[113,124],[29,160],[160,27],[27,29],[211,204],[204,210],[210,211],[124,113],[113,46],[46,124],[106,43],[43,204],[204,106],[96,62],[62,77],[77,96],[227,137],[137,116],[116,227],[73,41],[41,72],[72,73],[36,203],[203,142],[142,36],[235,64],[64,240],[240,235],[48,49],[49,64],[64,48],[42,41],[41,74],[74,42],[214,212],[212,207],[207,214],[183,42],[42,184],[184,183],[210,169],[169,211],[211,210],[140,170],[170,176],[176,140],[104,105],[105,69],[69,104],[193,122],[122,168],[168,193],[50,123],[123,187],[187,50],[89,96],[96,90],[90,89],[66,65],[65,107],[107,66],[179,89],[89,180],[180,179],[119,101],[101,120],[120,119],[68,63],[63,104],[104,68],[234,93],[93,227],[227,234],[16,15],[15,85],[85,16],[209,129],[129,49],[49,209],[15,14],[14,86],[86,15],[107,55],[55,9],[9,107],[120,100],[100,121],[121,120],[153,145],[145,22],[22,153],[178,88],[88,179],[179,178],[197,6],[6,196],[196,197],[89,88],[88,96],[96,89],[135,138],[138,136],[136,135],[138,215],[215,172],[172,138],[218,115],[115,219],[219,218],[41,42],[42,81],[81,41],[5,195],[195,51],[51,5],[57,43],[43,61],[61,57],[208,171],[171,199],[199,208],[41,81],[81,38],[38,41],[224,53],[53,225],[225,224],[24,144],[144,110],[110,24],[105,52],[52,66],[66,105],[118,229],[229,117],[117,118],[227,34],[34,234],[234,227],[66,107],[107,69],[69,66],[10,109],[109,151],[151,10],[219,48],[48,235],[235,219],[183,62],[62,191],[191,183],[142,129],[129,126],[126,142],[116,111],[111,143],[143,116],[118,117],[117,50],[50,118],[223,222],[222,52],[52,223],[94,19],[19,141],[141,94],[222,221],[221,65],[65,222],[196,3],[3,197],[197,196],[45,220],[220,44],[44,45],[156,70],[70,139],[139,156],[188,122],[122,245],[245,188],[139,71],[71,162],[162,139],[149,170],[170,150],[150,149],[122,188],[188,196],[196,122],[206,216],[216,92],[92,206],[164,2],[2,167],[167,164],[242,141],[141,241],[241,242],[0,164],[164,37],[37,0],[11,72],[72,12],[12,11],[12,38],[38,13],[13,12],[70,63],[63,71],[71,70],[31,226],[226,111],[111,31],[36,101],[101,205],[205,36],[203,206],[206,165],[165,203],[126,209],[209,217],[217,126],[98,165],[165,97],[97,98],[237,220],[220,218],[218,237],[237,239],[239,241],[241,237],[210,214],[214,169],[169,210],[140,171],[171,32],[32,140],[241,125],[125,237],[237,241],[179,86],[86,178],[178,179],[180,85],[85,179],[179,180],[181,84],[84,180],[180,181],[182,83],[83,181],[181,182],[194,201],[201,182],[182,194],[177,137],[137,132],[132,177],[184,76],[76,183],[183,184],[185,61],[61,184],[184,185],[186,57],[57,185],[185,186],[216,212],[212,186],[186,216],[192,214],[214,187],[187,192],[139,34],[34,156],[156,139],[218,79],[79,237],[237,218],[147,123],[123,177],[177,147],[45,44],[44,4],[4,45],[208,201],[201,32],[32,208],[98,64],[64,129],[129,98],[192,213],[213,138],[138,192],[235,59],[59,219],[219,235],[141,242],[242,97],[97,141],[97,2],[2,141],[141,97],[240,75],[75,235],[235,240],[229,24],[24,228],[228,229],[31,25],[25,226],[226,31],[230,23],[23,229],[229,230],[231,22],[22,230],[230,231],[232,26],[26,231],[231,232],[233,112],[112,232],[232,233],[244,189],[189,243],[243,244],[189,221],[221,190],[190,189],[222,28],[28,221],[221,222],[223,27],[27,222],[222,223],[224,29],[29,223],[223,224],[225,30],[30,224],[224,225],[113,247],[247,225],[225,113],[99,60],[60,240],[240,99],[213,147],[147,215],[215,213],[60,20],[20,166],[166,60],[192,187],[187,213],[213,192],[243,112],[112,244],[244,243],[244,233],[233,245],[245,244],[245,128],[128,188],[188,245],[188,114],[114,174],[174,188],[134,131],[131,220],[220,134],[174,217],[217,236],[236,174],[236,198],[198,134],[134,236],[215,177],[177,58],[58,215],[156,143],[143,124],[124,156],[25,110],[110,7],[7,25],[31,228],[228,25],[25,31],[264,356],[356,368],[368,264],[0,11],[11,267],[267,0],[451,452],[452,349],[349,451],[267,302],[302,269],[269,267],[350,357],[357,277],[277,350],[350,452],[452,357],[357,350],[299,333],[333,297],[297,299],[396,175],[175,377],[377,396],[280,347],[347,330],[330,280],[269,303],[303,270],[270,269],[151,9],[9,337],[337,151],[344,278],[278,360],[360,344],[424,418],[418,431],[431,424],[270,304],[304,409],[409,270],[272,310],[310,407],[407,272],[322,270],[270,410],[410,322],[449,450],[450,347],[347,449],[432,422],[422,434],[434,432],[18,313],[313,17],[17,18],[291,306],[306,375],[375,291],[259,387],[387,260],[260,259],[424,335],[335,418],[418,424],[434,364],[364,416],[416,434],[391,423],[423,327],[327,391],[301,251],[251,298],[298,301],[275,281],[281,4],[4,275],[254,373],[373,253],[253,254],[375,307],[307,321],[321,375],[280,425],[425,411],[411,280],[200,421],[421,18],[18,200],[335,321],[321,406],[406,335],[321,320],[320,405],[405,321],[314,315],[315,17],[17,314],[423,426],[426,266],[266,423],[396,377],[377,369],[369,396],[270,322],[322,269],[269,270],[413,417],[417,464],[464,413],[385,386],[386,258],[258,385],[248,456],[456,419],[419,248],[298,284],[284,333],[333,298],[168,417],[417,8],[8,168],[448,346],[346,261],[261,448],[417,413],[413,285],[285,417],[326,327],[327,328],[328,326],[277,355],[355,329],[329,277],[309,392],[392,438],[438,309],[381,382],[382,256],[256,381],[279,429],[429,360],[360,279],[365,364],[364,379],[379,365],[355,277],[277,437],[437,355],[282,443],[443,283],[283,282],[281,275],[275,363],[363,281],[395,431],[431,369],[369,395],[299,297],[297,337],[337,299],[335,273],[273,321],[321,335],[348,450],[450,349],[349,348],[359,446],[446,467],[467,359],[283,293],[293,282],[282,283],[250,458],[458,462],[462,250],[300,276],[276,383],[383,300],[292,308],[308,325],[325,292],[283,276],[276,293],[293,283],[264,372],[372,447],[447,264],[346,352],[352,340],[340,346],[354,274],[274,19],[19,354],[363,456],[456,281],[281,363],[426,436],[436,425],[425,426],[380,381],[381,252],[252,380],[267,269],[269,393],[393,267],[421,200],[200,428],[428,421],[371,266],[266,329],[329,371],[432,287],[287,422],[422,432],[290,250],[250,328],[328,290],[385,258],[258,384],[384,385],[446,265],[265,342],[342,446],[386,387],[387,257],[257,386],[422,424],[424,430],[430,422],[445,342],[342,276],[276,445],[422,273],[273,424],[424,422],[306,292],[292,307],[307,306],[352,366],[366,345],[345,352],[268,271],[271,302],[302,268],[358,423],[423,371],[371,358],[327,294],[294,460],[460,327],[331,279],[279,294],[294,331],[303,271],[271,304],[304,303],[436,432],[432,427],[427,436],[304,272],[272,408],[408,304],[395,394],[394,431],[431,395],[378,395],[395,400],[400,378],[296,334],[334,299],[299,296],[6,351],[351,168],[168,6],[376,352],[352,411],[411,376],[307,325],[325,320],[320,307],[285,295],[295,336],[336,285],[320,319],[319,404],[404,320],[329,330],[330,349],[349,329],[334,293],[293,333],[333,334],[366,323],[323,447],[447,366],[316,15],[15,315],[315,316],[331,358],[358,279],[279,331],[317,14],[14,316],[316,317],[8,285],[285,9],[9,8],[277,329],[329,350],[350,277],[253,374],[374,252],[252,253],[319,318],[318,403],[403,319],[351,6],[6,419],[419,351],[324,318],[318,325],[325,324],[397,367],[367,365],[365,397],[288,435],[435,397],[397,288],[278,344],[344,439],[439,278],[310,272],[272,311],[311,310],[248,195],[195,281],[281,248],[375,273],[273,291],[291,375],[175,396],[396,199],[199,175],[312,311],[311,268],[268,312],[276,283],[283,445],[445,276],[390,373],[373,339],[339,390],[295,282],[282,296],[296,295],[448,449],[449,346],[346,448],[356,264],[264,454],[454,356],[337,336],[336,299],[299,337],[337,338],[338,151],[151,337],[294,278],[278,455],[455,294],[308,292],[292,415],[415,308],[429,358],[358,355],[355,429],[265,340],[340,372],[372,265],[352,346],[346,280],[280,352],[295,442],[442,282],[282,295],[354,19],[19,370],[370,354],[285,441],[441,295],[295,285],[195,248],[248,197],[197,195],[457,440],[440,274],[274,457],[301,300],[300,368],[368,301],[417,351],[351,465],[465,417],[251,301],[301,389],[389,251],[394,395],[395,379],[379,394],[399,412],[412,419],[419,399],[410,436],[436,322],[322,410],[326,2],[2,393],[393,326],[354,370],[370,461],[461,354],[393,164],[164,267],[267,393],[268,302],[302,12],[12,268],[312,268],[268,13],[13,312],[298,293],[293,301],[301,298],[265,446],[446,340],[340,265],[280,330],[330,425],[425,280],[322,426],[426,391],[391,322],[420,429],[429,437],[437,420],[393,391],[391,326],[326,393],[344,440],[440,438],[438,344],[458,459],[459,461],[461,458],[364,434],[434,394],[394,364],[428,396],[396,262],[262,428],[274,354],[354,457],[457,274],[317,316],[316,402],[402,317],[316,315],[315,403],[403,316],[315,314],[314,404],[404,315],[314,313],[313,405],[405,314],[313,421],[421,406],[406,313],[323,366],[366,361],[361,323],[292,306],[306,407],[407,292],[306,291],[291,408],[408,306],[291,287],[287,409],[409,291],[287,432],[432,410],[410,287],[427,434],[434,411],[411,427],[372,264],[264,383],[383,372],[459,309],[309,457],[457,459],[366,352],[352,401],[401,366],[1,274],[274,4],[4,1],[418,421],[421,262],[262,418],[331,294],[294,358],[358,331],[435,433],[433,367],[367,435],[392,289],[289,439],[439,392],[328,462],[462,326],[326,328],[94,2],[2,370],[370,94],[289,305],[305,455],[455,289],[339,254],[254,448],[448,339],[359,255],[255,446],[446,359],[254,253],[253,449],[449,254],[253,252],[252,450],[450,253],[252,256],[256,451],[451,252],[256,341],[341,452],[452,256],[414,413],[413,463],[463,414],[286,441],[441,414],[414,286],[286,258],[258,441],[441,286],[258,257],[257,442],[442,258],[257,259],[259,443],[443,257],[259,260],[260,444],[444,259],[260,467],[467,445],[445,260],[309,459],[459,250],[250,309],[305,289],[289,290],[290,305],[305,290],[290,460],[460,305],[401,376],[376,435],[435,401],[309,250],[250,392],[392,309],[376,411],[411,433],[433,376],[453,341],[341,464],[464,453],[357,453],[453,465],[465,357],[343,357],[357,412],[412,343],[437,343],[343,399],[399,437],[344,360],[360,440],[440,344],[420,437],[437,456],[456,420],[360,420],[420,363],[363,360],[361,401],[401,288],[288,361],[265,372],[372,353],[353,265],[390,339],[339,249],[249,390],[339,448],[448,255],[255,339]);function H_(t){t.m={faceLandmarks:[],faceBlendshapes:[],facialTransformationMatrixes:[]}}var ut=class extends di{constructor(t,e){super(new as(t,e),"image_in","norm_rect",!1),this.m={faceLandmarks:[],faceBlendshapes:[],facialTransformationMatrixes:[]},this.outputFacialTransformationMatrixes=this.outputFaceBlendshapes=!1,Ne(t=this.i=new U1,0,1,e=new zt),this.A=new F1,Ne(this.i,0,3,this.A),this.u=new Vu,Ne(this.i,0,2,this.u),Ii(this.u,4,1),Le(this.u,2,.5),Le(this.A,2,.5),Le(this.i,4,.5)}D(){return"FaceLandmarker"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){return"numFaces"in t&&Ii(this.u,4,t.numFaces??1),"minFaceDetectionConfidence"in t&&Le(this.u,2,t.minFaceDetectionConfidence??.5),"minTrackingConfidence"in t&&Le(this.i,4,t.minTrackingConfidence??.5),"minFacePresenceConfidence"in t&&Le(this.A,2,t.minFacePresenceConfidence??.5),"outputFaceBlendshapes"in t&&(this.outputFaceBlendshapes=!!t.outputFaceBlendshapes),"outputFacialTransformationMatrixes"in t&&(this.outputFacialTransformationMatrixes=!!t.outputFacialTransformationMatrixes),this.v(t)}G(t,e){return H_(this),hs(this,t,e),this.m}I(t,e,n){return H_(this),us(this,t,n,e),this.m}o(){var t=new pi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"face_landmarks");var e=new Pi;Ns(e,xT,this.i);var n=new Qn;ui(n,2,"mediapipe.tasks.vision.face_landmarker.FaceLandmarkerGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ft(n,"NORM_LANDMARKS:face_landmarks"),n.C(e),Li(t,n),this.h.attachProtoVectorListener("face_landmarks",(i,s)=>{for(let r of i)i=El(r),this.m.faceLandmarks.push(Al(i));Ie(this,s)}),this.h.attachEmptyPacketListener("face_landmarks",i=>{Ie(this,i)}),this.outputFaceBlendshapes&&(vt(t,"blendshapes"),ft(n,"BLENDSHAPES:blendshapes"),this.h.attachProtoVectorListener("blendshapes",(i,s)=>{if(this.outputFaceBlendshapes)for(let r of i)i=Gu(r),this.m.faceBlendshapes.push(Jp(i.h()??[]));Ie(this,s)}),this.h.attachEmptyPacketListener("blendshapes",i=>{Ie(this,i)})),this.outputFacialTransformationMatrixes&&(vt(t,"face_geometry"),ft(n,"FACE_GEOMETRY:face_geometry"),this.h.attachProtoVectorListener("face_geometry",(i,s)=>{if(this.outputFacialTransformationMatrixes)for(let r of i)(i=pt(i=vT(r),oT,2))&&this.m.facialTransformationMatrixes.push({rows:hi(i,1)??0??0,columns:hi(i,2)??0??0,data:Pr(i,3,Kn).slice()??[]});Ie(this,s)}),this.h.attachEmptyPacketListener("face_geometry",i=>{Ie(this,i)})),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};ut.prototype.detectForVideo=ut.prototype.I,ut.prototype.detect=ut.prototype.G,ut.prototype.setOptions=ut.prototype.C,ut.createFromModelPath=function(t,e){return cs(ut,t,e)},ut.createFromModelBuffer=function(t,e){return ls(ut,t,e)},ut.createFromOptions=function(t,e){return os(ut,t,e)},ut.FACE_LANDMARKS_LIPS=rm,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LIPS",ut.FACE_LANDMARKS_LIPS),ut.FACE_LANDMARKS_LEFT_EYE=am,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_EYE",ut.FACE_LANDMARKS_LEFT_EYE),ut.FACE_LANDMARKS_LEFT_EYEBROW=om,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW",ut.FACE_LANDMARKS_LEFT_EYEBROW),ut.FACE_LANDMARKS_LEFT_IRIS=mx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS",ut.FACE_LANDMARKS_LEFT_IRIS),ut.FACE_LANDMARKS_RIGHT_EYE=lm,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE",ut.FACE_LANDMARKS_RIGHT_EYE),ut.FACE_LANDMARKS_RIGHT_EYEBROW=cm,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW",ut.FACE_LANDMARKS_RIGHT_EYEBROW),ut.FACE_LANDMARKS_RIGHT_IRIS=gx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS",ut.FACE_LANDMARKS_RIGHT_IRIS),ut.FACE_LANDMARKS_FACE_OVAL=hm,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_FACE_OVAL",ut.FACE_LANDMARKS_FACE_OVAL),ut.FACE_LANDMARKS_CONTOURS=_x,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_CONTOURS",ut.FACE_LANDMARKS_CONTOURS),ut.FACE_LANDMARKS_TESSELATION=vx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_TESSELATION",ut.FACE_LANDMARKS_TESSELATION);var um=Di([0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]);function W_(t){t.gestures=[],t.landmarks=[],t.worldLandmarks=[],t.handedness=[]}function X_(t){return t.gestures.length===0?{gestures:[],landmarks:[],worldLandmarks:[],handedness:[],handednesses:[]}:{gestures:t.gestures,landmarks:t.landmarks,worldLandmarks:t.worldLandmarks,handedness:t.handedness,handednesses:t.handedness}}function $_(t,e=!0){var n=[];for(let s of t){var i=Gu(s);t=[];for(let r of i.h())i=e&&hi(r,1)!=null?hi(r,1)??0:-1,t.push({score:Rn(r,2)??0,index:i,categoryName:dn(Lt(r,3))??""??"",displayName:dn(Lt(r,4))??""??""});n.push(t)}return n}var Bn=class extends di{constructor(t,e){super(new as(t,e),"image_in","norm_rect",!1),this.gestures=[],this.landmarks=[],this.worldLandmarks=[],this.handedness=[],Ne(t=this.m=new k1,0,1,e=new zt),this.A=new qp,Ne(this.m,0,2,this.A),this.G=new $p,Ne(this.A,0,3,this.G),this.u=new B1,Ne(this.A,0,2,this.u),this.i=new yT,Ne(this.m,0,3,this.i),Ii(this.u,3,1),Le(this.u,2,.5),Le(this.A,4,.5),Le(this.G,2,.5)}D(){return"GestureRecognizer"}get baseOptions(){return pt(this.m,zt,1)}set baseOptions(t){Ne(this.m,0,1,t)}C(t){if("numHands"in t&&Ii(this.u,3,t.numHands??1),"minHandDetectionConfidence"in t&&Le(this.u,2,t.minHandDetectionConfidence??.5),"minTrackingConfidence"in t&&Le(this.A,4,t.minTrackingConfidence??.5),"minHandPresenceConfidence"in t&&Le(this.G,2,t.minHandPresenceConfidence??.5),t.cannedGesturesClassifierOptions){var e=new Fa,n=e,i=ep(t.cannedGesturesClassifierOptions,pt(this.i,Fa,3)?.i());Ne(n,0,2,i),Ne(this.i,0,3,e)}else"cannedGesturesClassifierOptions"in t&&pt(this.i,Fa,3)?.h();return t.customGesturesClassifierOptions?(Ne(n=e=new Fa,0,2,i=ep(t.customGesturesClassifierOptions,pt(this.i,Fa,4)?.i())),Ne(this.i,0,4,e)):"customGesturesClassifierOptions"in t&&pt(this.i,Fa,4)?.h(),this.v(t)}I(t,e){return W_(this),hs(this,t,e),X_(this)}M(t,e,n){return W_(this),us(this,t,n,e),X_(this)}o(){var t=new pi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"hand_gestures"),vt(t,"hand_landmarks"),vt(t,"world_hand_landmarks"),vt(t,"handedness");var e=new Pi;Ns(e,MT,this.m);var n=new Qn;ui(n,2,"mediapipe.tasks.vision.gesture_recognizer.GestureRecognizerGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ft(n,"HAND_GESTURES:hand_gestures"),ft(n,"LANDMARKS:hand_landmarks"),ft(n,"WORLD_LANDMARKS:world_hand_landmarks"),ft(n,"HANDEDNESS:handedness"),n.C(e),Li(t,n),this.h.attachProtoVectorListener("hand_landmarks",(i,s)=>{for(let r of i)i=El(r),this.landmarks.push(Al(i));Ie(this,s)}),this.h.attachEmptyPacketListener("hand_landmarks",i=>{Ie(this,i)}),this.h.attachProtoVectorListener("world_hand_landmarks",(i,s)=>{for(let r of i)i=za(r),this.worldLandmarks.push(Ga(i));Ie(this,s)}),this.h.attachEmptyPacketListener("world_hand_landmarks",i=>{Ie(this,i)}),this.h.attachProtoVectorListener("hand_gestures",(i,s)=>{this.gestures.push(...$_(i,!1)),Ie(this,s)}),this.h.attachEmptyPacketListener("hand_gestures",i=>{Ie(this,i)}),this.h.attachProtoVectorListener("handedness",(i,s)=>{this.handedness.push(...$_(i)),Ie(this,s)}),this.h.attachEmptyPacketListener("handedness",i=>{Ie(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};function q_(t){return{landmarks:t.landmarks,worldLandmarks:t.worldLandmarks,handednesses:t.handedness,handedness:t.handedness}}Bn.prototype.recognizeForVideo=Bn.prototype.M,Bn.prototype.recognize=Bn.prototype.I,Bn.prototype.setOptions=Bn.prototype.C,Bn.createFromModelPath=function(t,e){return cs(Bn,t,e)},Bn.createFromModelBuffer=function(t,e){return ls(Bn,t,e)},Bn.createFromOptions=function(t,e){return os(Bn,t,e)},Bn.HAND_CONNECTIONS=um,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$gesture_recognizer$gesture_recognizer.GestureRecognizer.HAND_CONNECTIONS",Bn.HAND_CONNECTIONS);var kn=class extends di{constructor(t,e){super(new as(t,e),"image_in","norm_rect",!1),this.landmarks=[],this.worldLandmarks=[],this.handedness=[],Ne(t=this.i=new qp,0,1,e=new zt),this.u=new $p,Ne(this.i,0,3,this.u),this.m=new B1,Ne(this.i,0,2,this.m),Ii(this.m,3,1),Le(this.m,2,.5),Le(this.u,2,.5),Le(this.i,4,.5)}D(){return"HandLandmarker"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){return"numHands"in t&&Ii(this.m,3,t.numHands??1),"minHandDetectionConfidence"in t&&Le(this.m,2,t.minHandDetectionConfidence??.5),"minTrackingConfidence"in t&&Le(this.i,4,t.minTrackingConfidence??.5),"minHandPresenceConfidence"in t&&Le(this.u,2,t.minHandPresenceConfidence??.5),this.v(t)}A(t,e){return this.landmarks=[],this.worldLandmarks=[],this.handedness=[],hs(this,t,e),q_(this)}G(t,e,n){return this.landmarks=[],this.worldLandmarks=[],this.handedness=[],us(this,t,n,e),q_(this)}o(){var t=new pi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"hand_landmarks"),vt(t,"world_hand_landmarks"),vt(t,"handedness");var e=new Pi;Ns(e,ST,this.i);var n=new Qn;ui(n,2,"mediapipe.tasks.vision.hand_landmarker.HandLandmarkerGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ft(n,"LANDMARKS:hand_landmarks"),ft(n,"WORLD_LANDMARKS:world_hand_landmarks"),ft(n,"HANDEDNESS:handedness"),n.C(e),Li(t,n),this.h.attachProtoVectorListener("hand_landmarks",(i,s)=>{for(let r of i)i=El(r),this.landmarks.push(Al(i));Ie(this,s)}),this.h.attachEmptyPacketListener("hand_landmarks",i=>{Ie(this,i)}),this.h.attachProtoVectorListener("world_hand_landmarks",(i,s)=>{for(let r of i)i=za(r),this.worldLandmarks.push(Ga(i));Ie(this,s)}),this.h.attachEmptyPacketListener("world_hand_landmarks",i=>{Ie(this,i)}),this.h.attachProtoVectorListener("handedness",(i,s)=>{var r=this.handedness,a=r.push,o=[];for(let l of i){i=Gu(l);let c=[];for(let h of i.h())c.push({score:Rn(h,2)??0,index:hi(h,1)??0??-1,categoryName:dn(Lt(h,3))??""??"",displayName:dn(Lt(h,4))??""??""});o.push(c)}a.call(r,...o),Ie(this,s)}),this.h.attachEmptyPacketListener("handedness",i=>{Ie(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};kn.prototype.detectForVideo=kn.prototype.G,kn.prototype.detect=kn.prototype.A,kn.prototype.setOptions=kn.prototype.C,kn.createFromModelPath=function(t,e){return cs(kn,t,e)},kn.createFromModelBuffer=function(t,e){return ls(kn,t,e)},kn.createFromOptions=function(t,e){return os(kn,t,e)},kn.HAND_CONNECTIONS=um,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$hand_landmarker$hand_landmarker.HandLandmarker.HAND_CONNECTIONS",kn.HAND_CONNECTIONS);var xx=Di([0,1],[1,2],[2,3],[3,7],[0,4],[4,5],[5,6],[6,8],[9,10],[11,12],[11,13],[13,15],[15,17],[15,19],[15,21],[17,19],[12,14],[14,16],[16,18],[16,20],[16,22],[18,20],[11,23],[12,24],[23,24],[23,25],[24,26],[25,27],[26,28],[27,29],[28,30],[29,31],[30,32],[27,31],[28,32]);function Y_(t){t.i={faceLandmarks:[],faceBlendshapes:[],poseLandmarks:[],poseWorldLandmarks:[],poseSegmentationMasks:[],leftHandLandmarks:[],leftHandWorldLandmarks:[],rightHandLandmarks:[],rightHandWorldLandmarks:[]}}function j_(t){try{if(!t.G)return t.i;t.G(t.i)}finally{em(t)}}function Xh(t,e){t=El(t),e.push(Al(t))}var ot=class extends di{constructor(t,e){super(new as(t,e),"input_frames_image",null,!1),this.i={faceLandmarks:[],faceBlendshapes:[],poseLandmarks:[],poseWorldLandmarks:[],poseSegmentationMasks:[],leftHandLandmarks:[],leftHandWorldLandmarks:[],rightHandLandmarks:[],rightHandWorldLandmarks:[]},this.outputPoseSegmentationMasks=this.outputFaceBlendshapes=!1,Ne(t=this.m=new W1,0,1,e=new zt),this.M=new $p,Ne(this.m,0,2,this.M),this.ya=new bT,Ne(this.m,0,3,this.ya),this.u=new Vu,Ne(this.m,0,4,this.u),this.I=new F1,Ne(this.m,0,5,this.I),this.A=new V1,Ne(this.m,0,6,this.A),this.R=new H1,Ne(this.m,0,7,this.R),Le(this.u,2,.5),Le(this.u,3,.3),Le(this.I,2,.5),Le(this.A,2,.5),Le(this.A,3,.3),Le(this.R,2,.5),Le(this.M,2,.5)}D(){return"HolisticLandmarker"}get baseOptions(){return pt(this.m,zt,1)}set baseOptions(t){Ne(this.m,0,1,t)}C(t){return"minFaceDetectionConfidence"in t&&Le(this.u,2,t.minFaceDetectionConfidence??.5),"minFaceSuppressionThreshold"in t&&Le(this.u,3,t.minFaceSuppressionThreshold??.3),"minFacePresenceConfidence"in t&&Le(this.I,2,t.minFacePresenceConfidence??.5),"outputFaceBlendshapes"in t&&(this.outputFaceBlendshapes=!!t.outputFaceBlendshapes),"minPoseDetectionConfidence"in t&&Le(this.A,2,t.minPoseDetectionConfidence??.5),"minPoseSuppressionThreshold"in t&&Le(this.A,3,t.minPoseSuppressionThreshold??.3),"minPosePresenceConfidence"in t&&Le(this.R,2,t.minPosePresenceConfidence??.5),"outputPoseSegmentationMasks"in t&&(this.outputPoseSegmentationMasks=!!t.outputPoseSegmentationMasks),"minHandLandmarksConfidence"in t&&Le(this.M,2,t.minHandLandmarksConfidence??.5),this.v(t)}ea(t,e,n){var i=typeof e!="function"?e:{};return this.G=typeof e=="function"?e:n,Y_(this),hs(this,t,i),j_(this)}xa(t,e,n,i){var s=typeof n!="function"?n:{};return this.G=typeof n=="function"?n:i,Y_(this),us(this,t,s,e),j_(this)}o(){var t=new pi;jt(t,"input_frames_image"),vt(t,"pose_landmarks"),vt(t,"pose_world_landmarks"),vt(t,"face_landmarks"),vt(t,"left_hand_landmarks"),vt(t,"left_hand_world_landmarks"),vt(t,"right_hand_landmarks"),vt(t,"right_hand_world_landmarks");var e=new Pi,n=new a_;ui(n,1,"type.googleapis.com/mediapipe.tasks.vision.holistic_landmarker.proto.HolisticLandmarkerGraphOptions"),(function(s,r){if(r!=null)if(Array.isArray(r))$e(s,2,Ru(r,0,_l));else{if(!(typeof r=="string"||r instanceof ts||dp(r)))throw Error("invalid value in Any.value field: "+r+" expected a ByteString, a base64 encoded string, a Uint8Array or a jspb array");Ba(s,2,bu(r,!1),kr())}})(n,this.m.h());var i=new Qn;ui(i,2,"mediapipe.tasks.vision.holistic_landmarker.HolisticLandmarkerGraph"),ru(i,8,a_,n),kt(i,"IMAGE:input_frames_image"),ft(i,"POSE_LANDMARKS:pose_landmarks"),ft(i,"POSE_WORLD_LANDMARKS:pose_world_landmarks"),ft(i,"FACE_LANDMARKS:face_landmarks"),ft(i,"LEFT_HAND_LANDMARKS:left_hand_landmarks"),ft(i,"LEFT_HAND_WORLD_LANDMARKS:left_hand_world_landmarks"),ft(i,"RIGHT_HAND_LANDMARKS:right_hand_landmarks"),ft(i,"RIGHT_HAND_WORLD_LANDMARKS:right_hand_world_landmarks"),i.C(e),Li(t,i),Qp(this,t),this.h.attachProtoListener("pose_landmarks",(s,r)=>{Xh(s,this.i.poseLandmarks),Ie(this,r)}),this.h.attachEmptyPacketListener("pose_landmarks",s=>{Ie(this,s)}),this.h.attachProtoListener("pose_world_landmarks",(s,r)=>{var a=this.i.poseWorldLandmarks;s=za(s),a.push(Ga(s)),Ie(this,r)}),this.h.attachEmptyPacketListener("pose_world_landmarks",s=>{Ie(this,s)}),this.outputPoseSegmentationMasks&&(ft(i,"POSE_SEGMENTATION_MASK:pose_segmentation_mask"),vu(this,"pose_segmentation_mask"),this.h.sa("pose_segmentation_mask",(s,r)=>{this.i.poseSegmentationMasks=[yu(this,s,!0,!this.G)],Ie(this,r)}),this.h.attachEmptyPacketListener("pose_segmentation_mask",s=>{this.i.poseSegmentationMasks=[],Ie(this,s)})),this.h.attachProtoListener("face_landmarks",(s,r)=>{Xh(s,this.i.faceLandmarks),Ie(this,r)}),this.h.attachEmptyPacketListener("face_landmarks",s=>{Ie(this,s)}),this.outputFaceBlendshapes&&(vt(t,"extra_blendshapes"),ft(i,"FACE_BLENDSHAPES:extra_blendshapes"),this.h.attachProtoListener("extra_blendshapes",(s,r)=>{var a=this.i.faceBlendshapes;this.outputFaceBlendshapes&&(s=Gu(s),a.push(Jp(s.h()??[]))),Ie(this,r)}),this.h.attachEmptyPacketListener("extra_blendshapes",s=>{Ie(this,s)})),this.h.attachProtoListener("left_hand_landmarks",(s,r)=>{Xh(s,this.i.leftHandLandmarks),Ie(this,r)}),this.h.attachEmptyPacketListener("left_hand_landmarks",s=>{Ie(this,s)}),this.h.attachProtoListener("left_hand_world_landmarks",(s,r)=>{var a=this.i.leftHandWorldLandmarks;s=za(s),a.push(Ga(s)),Ie(this,r)}),this.h.attachEmptyPacketListener("left_hand_world_landmarks",s=>{Ie(this,s)}),this.h.attachProtoListener("right_hand_landmarks",(s,r)=>{Xh(s,this.i.rightHandLandmarks),Ie(this,r)}),this.h.attachEmptyPacketListener("right_hand_landmarks",s=>{Ie(this,s)}),this.h.attachProtoListener("right_hand_world_landmarks",(s,r)=>{var a=this.i.rightHandWorldLandmarks;s=za(s),a.push(Ga(s)),Ie(this,r)}),this.h.attachEmptyPacketListener("right_hand_world_landmarks",s=>{Ie(this,s)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};ot.prototype.detectForVideo=ot.prototype.xa,ot.prototype.detect=ot.prototype.ea,ot.prototype.setOptions=ot.prototype.C,ot.createFromModelPath=function(t,e){return cs(ot,t,e)},ot.createFromModelBuffer=function(t,e){return ls(ot,t,e)},ot.createFromOptions=function(t,e){return os(ot,t,e)},ot.HAND_CONNECTIONS=um,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.HAND_CONNECTIONS",ot.HAND_CONNECTIONS),ot.POSE_CONNECTIONS=xx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.POSE_CONNECTIONS",ot.POSE_CONNECTIONS),ot.FACE_LANDMARKS_LIPS=rm,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LIPS",ot.FACE_LANDMARKS_LIPS),ot.FACE_LANDMARKS_LEFT_EYE=am,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_EYE",ot.FACE_LANDMARKS_LEFT_EYE),ot.FACE_LANDMARKS_LEFT_EYEBROW=om,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_EYEBROW",ot.FACE_LANDMARKS_LEFT_EYEBROW),ot.FACE_LANDMARKS_LEFT_IRIS=mx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_IRIS",ot.FACE_LANDMARKS_LEFT_IRIS),ot.FACE_LANDMARKS_RIGHT_EYE=lm,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_EYE",ot.FACE_LANDMARKS_RIGHT_EYE),ot.FACE_LANDMARKS_RIGHT_EYEBROW=cm,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW",ot.FACE_LANDMARKS_RIGHT_EYEBROW),ot.FACE_LANDMARKS_RIGHT_IRIS=gx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_IRIS",ot.FACE_LANDMARKS_RIGHT_IRIS),ot.FACE_LANDMARKS_FACE_OVAL=hm,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_FACE_OVAL",ot.FACE_LANDMARKS_FACE_OVAL),ot.FACE_LANDMARKS_CONTOURS=_x,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_CONTOURS",ot.FACE_LANDMARKS_CONTOURS),ot.FACE_LANDMARKS_TESSELATION=vx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_TESSELATION",ot.FACE_LANDMARKS_TESSELATION);var li=class extends di{constructor(t,e){super(new as(t,e),"input_image","norm_rect",!0),this.m={classifications:[]},Ne(t=this.i=new X1,0,1,e=new zt)}D(){return"ImageClassifier"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){return Ne(this.i,0,2,ep(t,pt(this.i,Wp,2))),this.v(t)}u(t,e){return this.m={classifications:[]},hs(this,t,e),this.m}A(t,e,n){return this.m={classifications:[]},us(this,t,n,e),this.m}o(){var t=new pi;jt(t,"input_image"),jt(t,"norm_rect"),vt(t,"classifications");var e=new Pi;Ns(e,wT,this.i);var n=new Qn;ui(n,2,"mediapipe.tasks.vision.image_classifier.ImageClassifierGraph"),kt(n,"IMAGE:input_image"),kt(n,"NORM_RECT:norm_rect"),ft(n,"CLASSIFICATIONS:classifications"),n.C(e),Li(t,n),this.h.attachProtoListener("classifications",(i,s)=>{this.m=FT(hT(i)),Ie(this,s)}),this.h.attachEmptyPacketListener("classifications",i=>{Ie(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};li.prototype.classifyForVideo=li.prototype.A,li.prototype.classify=li.prototype.u,li.prototype.setOptions=li.prototype.C,li.createFromModelPath=function(t,e){return cs(li,t,e)},li.createFromModelBuffer=function(t,e){return ls(li,t,e)},li.createFromOptions=function(t,e){return os(li,t,e)};var Zn=class extends di{constructor(t,e){super(new as(t,e),"image_in","norm_rect",!0),this.i=new $1,this.embeddings={embeddings:[]},Ne(t=this.i,0,1,e=new zt)}D(){return"ImageEmbedder"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){var e=this.i,n=pt(this.i,p_,2);return n=n?Iv(n):new p_,t.l2Normalize!==void 0?$e(n,1,tu(t.l2Normalize)):"l2Normalize"in t&&$e(n,1),t.quantize!==void 0?$e(n,2,tu(t.quantize)):"quantize"in t&&$e(n,2),Ne(e,0,2,n),this.v(t)}m(t,e){return hs(this,t,e),this.embeddings}u(t,e,n){return us(this,t,n,e),this.embeddings}o(){var t=new pi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"embeddings_out");var e=new Pi;Ns(e,TT,this.i);var n=new Qn;ui(n,2,"mediapipe.tasks.vision.image_embedder.ImageEmbedderGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ft(n,"EMBEDDINGS:embeddings_out"),n.C(e),Li(t,n),this.h.attachProtoListener("embeddings_out",(i,s)=>{i=pT(i),this.embeddings=(function(r){return{embeddings:Yr(r,fT,1).map(a=>{var o={headIndex:hi(a,3)??0??-1,headName:dn(Lt(a,4))??""??""};if(Dv(a,1,Jh))a=Pr(a=Yf(a,uT,1,Jh),1,Kn),o.floatEmbedding=a.slice();else{let l=new Uint8Array(0);o.quantizedEmbedding=Yf(a,dT,2,Jh)?.h()?.j()??l}return o}),timestampMs:Z1(Lt(r,2,void 0,iu)??Pv)}})(i),Ie(this,s)}),this.h.attachEmptyPacketListener("embeddings_out",i=>{Ie(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};Zn.cosineSimilarity=function(t,e){if(t.floatEmbedding&&e.floatEmbedding)t=v_(t.floatEmbedding,e.floatEmbedding);else{if(!t.quantizedEmbedding||!e.quantizedEmbedding)throw Error("Cannot compute cosine similarity between quantized and float embeddings.");t=v_(__(t.quantizedEmbedding),__(e.quantizedEmbedding))}return t},Zn.prototype.embedForVideo=Zn.prototype.u,Zn.prototype.embed=Zn.prototype.m,Zn.prototype.setOptions=Zn.prototype.C,Zn.createFromModelPath=function(t,e){return cs(Zn,t,e)},Zn.createFromModelBuffer=function(t,e){return ls(Zn,t,e)},Zn.createFromOptions=function(t,e){return os(Zn,t,e)};var hp=class{constructor(t,e,n){this.confidenceMasks=t,this.categoryMask=e,this.qualityScores=n}close(){this.confidenceMasks?.forEach(t=>{t.close()}),this.categoryMask?.close()}};function sE(t){var e=(function(n){return Yr(n,Qn,1)})(t.ga()).filter(n=>(dn(Lt(n,1))??"").includes("mediapipe.tasks.TensorsToSegmentationCalculator"));if(t.u=[],e.length>1)throw Error("The graph has more than one mediapipe.tasks.TensorsToSegmentationCalculator.");e.length===1&&(pt(e[0],Pi,7)?.v()?.h()??new Map).forEach((n,i)=>{t.u[Number(i)]=dn(Lt(n,1))??""})}function J_(t){t.categoryMask=void 0,t.confidenceMasks=void 0,t.qualityScores=void 0}function Z_(t){try{let e=new hp(t.confidenceMasks,t.categoryMask,t.qualityScores);if(!t.m)return e;t.m(e)}finally{em(t)}}hp.prototype.close=hp.prototype.close;var zn=class extends di{constructor(t,e){super(new as(t,e),"image_in","norm_rect",!1),this.u=[],this.outputCategoryMask=!1,this.outputConfidenceMasks=!0,this.i=new Y1,this.I=new ET,Ne(this.i,0,3,this.I),Ne(t=this.i,0,1,e=new zt)}D(){return"ImageSegmenter"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){return t.displayNamesLocale!==void 0?$e(this.i,2,As(t.displayNamesLocale)):"displayNamesLocale"in t&&$e(this.i,2),"outputCategoryMask"in t&&(this.outputCategoryMask=t.outputCategoryMask??!1),"outputConfidenceMasks"in t&&(this.outputConfidenceMasks=t.outputConfidenceMasks??!0),super.v(t)}J(){sE(this)}segment(t,e,n){var i=typeof e!="function"?e:{};return this.m=typeof e=="function"?e:n,J_(this),hs(this,t,i),Z_(this)}G(t,e,n,i){var s=typeof n!="function"?n:{};return this.m=typeof n=="function"?n:i,J_(this),us(this,t,s,e),Z_(this)}A(){return this.u}o(){var t=new pi;jt(t,"image_in"),jt(t,"norm_rect");var e=new Pi;Ns(e,RT,this.i);var n=new Qn;ui(n,2,"mediapipe.tasks.vision.image_segmenter.ImageSegmenterGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),n.C(e),Li(t,n),Qp(this,t),this.outputConfidenceMasks&&(vt(t,"confidence_masks"),ft(n,"CONFIDENCE_MASKS:confidence_masks"),vu(this,"confidence_masks"),this.h.ta("confidence_masks",(i,s)=>{this.confidenceMasks=i.map(r=>yu(this,r,!0,!this.m)),Ie(this,s)}),this.h.attachEmptyPacketListener("confidence_masks",i=>{this.confidenceMasks=[],Ie(this,i)})),this.outputCategoryMask&&(vt(t,"category_mask"),ft(n,"CATEGORY_MASK:category_mask"),vu(this,"category_mask"),this.h.sa("category_mask",(i,s)=>{this.categoryMask=yu(this,i,!1,!this.m),Ie(this,s)}),this.h.attachEmptyPacketListener("category_mask",i=>{this.categoryMask=void 0,Ie(this,i)})),vt(t,"quality_scores"),ft(n,"QUALITY_SCORES:quality_scores"),this.h.attachFloatVectorListener("quality_scores",(i,s)=>{this.qualityScores=i,Ie(this,s)}),this.h.attachEmptyPacketListener("quality_scores",i=>{this.categoryMask=void 0,Ie(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};zn.prototype.getLabels=zn.prototype.A,zn.prototype.segmentForVideo=zn.prototype.G,zn.prototype.segment=zn.prototype.segment,zn.prototype.setOptions=zn.prototype.C,zn.createFromModelPath=function(t,e){return cs(zn,t,e)},zn.createFromModelBuffer=function(t,e){return ls(zn,t,e)},zn.createFromOptions=function(t,e){return os(zn,t,e)};var rE={0:0,1:1,2:2,3:3};function kf(){return Zp()?void 0:document.createElement("canvas")}var Gn=class extends xu{constructor(t,e){super(new jT(t,e)),this.u=new Jr,this.delegate="CPU",this.i=0,this.baseOptions=new zt,this.A=this.m=0}D(){return"InteractiveSegmenter"}get l(){return this.h.l}C(t){return this.delegate=t.baseOptions?.delegate??"CPU",super.v(t)}G(t){if(this.i===0)throw Error("Segmenter is not initialized.");var e;if(this.m!==0&&(this.l._free(this.m),this.m=0),!(e=typeof ImageData<"u"&&t instanceof ImageData))if(typeof t!="object"||t===null)e=!1;else{e=t.data;var n=t.width,i=t.height;e=Number.isInteger(n)&&n>0&&Number.isInteger(i)&&i>0&&(e instanceof Uint8ClampedArray||e instanceof Uint8Array)}if(e)e=t.width,n=t.height,t=t.data;else{if([e,n]=Kp(t),typeof OffscreenCanvas<"u")i=new OffscreenCanvas(e,n);else{if(typeof document>"u")throw Error("Canvas is not supported in this environment.");i=document.createElement("canvas")}if(i.width=e,i.height=n,!(i=i.getContext("2d")))throw Error("Canvas 2D context is not supported in this environment.");i.drawImage(t,0,0),t=i.getImageData(0,0,e,n).data}if(!t)throw Error("Unsupported image source or failed to extract image pixels.");i=(function({Ga:r,width:a,height:o}){if(a<=0||o<=0)throw Error(`Invalid image dimensions: ${a}x${o}. Dimensions must be positive.`);if(r%(a*o)!==0)throw Error(`Invalid image dimensions or pixel data length. Pixel data length ${r} is not a multiple of the number of pixels (${a*o}).`);if((r/=a*o)!==4&&r!==3&&r!==1)throw Error(`Invalid image dimensions or pixel data length. Calculated channels: ${r}. Expected 1, 3, or 4.`);return r})({Ga:t.length,width:e,height:n});var s=this.l._malloc(t.length);if(this.l.HEAPU8.set(t,s),this.m=s,!this.l._interactive_segmenter_set_image(this.i,s,e,n,i))throw Error("Failed to set image on native engine.")}segment(t){if(this.i===0)throw Error("Segmenter is not initialized.");var e=(function(l){l=l.map(({isCompleted:h,brushMode:u,point:d})=>{u=rE[u]??0,d=d.map(({x:_,y:v})=>{var f=new CT;return Ba(f,1,_==null?_:Hf(_),0),Ba(f,2,v==null?v:Hf(v),0),f});var p=new IT;return Ba(p,3,tu(h),!1),Ba(p,1,Is(u),0),qf(p,2,d),p});var c=new PT;return qf(c,1,l),LT(c)})(t);t=this.l._malloc(e.length),this.l.HEAPU8.set(e,t);var n=this.l._malloc(12),i=n+4,s=n+8,r=0,a=this.A++;try{if(this.j&&(this.delegate==="GPU"?this.j.la(a):this.j.ka(a)),(r=this.l._interactive_segmenter_segment(this.i,t,e.length,n,i,s))===0)throw Error("Segmentation failed.");this.j?.ma(a);let l=this.l.HEAPU32[n/4],c=this.l.HEAPU32[i/4];var o=new Float32Array(this.l.HEAPU8.buffer,r,this.l.HEAPU32[s/4]/4);let h=new Float32Array(o);if(o=l*c,(h instanceof Uint8Array||h instanceof Float32Array)&&h.length!==o)throw Error("Unsupported channel count: "+h.length/o);return new $t([h],!0,!1,this.h.l.canvas??void 0,this.u,l,c)}finally{t!==0&&this.l._free(t),n!==0&&this.l._free(n),r!==0&&this.l._free(r)}}o(){this.i!==0&&(this.j?.ia(),this.l._interactive_segmenter_close(this.i),this.i=0),this.m!==0&&(this.l._free(this.m),this.m=0);var t=new pu;if(this.delegate==="GPU"){var e=new M1;Rs(t,2,Cs,e)}else Ii(e=new eT,1,4),Rs(t,1,Cs,e);if(Ne(this.baseOptions,0,3,t),t=gT(this.baseOptions),e=this.l._malloc(t.length),this.l.HEAPU8.set(t,e),this.i=this.l._interactive_segmenter_create(e,t.length),this.l._free(e),this.i===0)throw Error("Failed to create native InteractiveSegmenter engine.");this.j?.ja()}close(){this.i!==0&&(this.l._interactive_segmenter_close(this.i),this.i=0),this.m!==0&&(this.l._free(this.m),this.m=0),this.u.close(),super.close()}};async function aE(t){var e=t.modelAssetBuffer;if(t=t.modelAssetPath,e&&t)throw Error("Cannot set both baseOptions.modelAssetPath and baseOptions.modelAssetBuffer.");if(e instanceof Uint8Array)return e;if(e)return(async function(n){for(var i=[],s=0;;){let{done:r,value:a}=await n.read();if(r)break;i.push(a),s+=a.byteLength}n=new Uint8Array(s),s=0;for(let r of i)n.set(r,s),s+=r.byteLength;return n})(e);if(!t)throw Error("Specify either baseOptions.modelAssetPath or modelAssetBuffer.");if(!(e=await fetch(t.toString())).ok)throw Error(`Failed to fetch model (${e.status}): ${t}`);return new Uint8Array(await e.arrayBuffer())}function Vr(t,e){if(!Number.isInteger(e)||e<=0||e>2**31-1)throw Error(`Cannot allocate ${e} bytes of Wasm memory.`);if(!(t=t._malloc(e)))throw Error(`Failed to allocate ${e} bytes of Wasm memory.`);return t}function ll(t){if(!Number.isInteger(t)||t<-(2**31)||t>2**31-1)throw Error(`The object id must be a 32-bit integer, got ${t}.`)}async function zf(t,e){var n=e.baseOptions??{},i=(function(u){if((u=u??"GPU")!=="CPU"&&u!=="GPU")throw Error(`Unsupported delegate: ${String(u)}`);return u})(n.delegate),s=e.gpuOptions?.device,r=(function(u){switch(u){case"NONE":return 0;case"OBJECT_MASKS":return 1;case"CATEGORY_MASK":return 2;default:throw Error(`Unsupported maskType: ${u}`)}})(e.maskType??"OBJECT_MASKS"),a=e.maskColors??[];for(var o of a)if(o.length!==4)throw Error("Each maskColors entry must be [r, g, b, a].");if((n=await aE(n)).byteLength===0)throw Error("The model asset is empty.");(o=await ox(Ut,t.wasmLoaderPath,null,null,{locateFile:u=>u.endsWith(".wasm")?t.wasmBinaryPath.toString():u})).delegate=i,o.i=tx("MaskTracker","VIDEO",o.ha());var l=o.h,c=0,h=0;try{if(i==="GPU"&&s)l.preinitializedWebGPUDevice=s;else if(i==="GPU"){let d=l.preinitializedWebGPUDevice!==void 0;if(!await QT(l))throw Error("The GPU delegate needs WebGPU on a hardware GPU, which is not available.");d||(o.u=l.preinitializedWebGPUDevice??null)}if(c=Vr(l,n.byteLength),l.HEAPU8.set(n,c),a.length>0)for(h=Vr(l,4*a.length*4),s=0;s<a.length;++s)l.HEAPF32.set(a[s],(h>>2)+4*s);let u=await l.ccall("mask_tracker_create","number","number number number number number number number".split(" "),[c,n.byteLength,i==="GPU"?1:0,r,e.enableRoiTracking===!1?0:1,h,a.length],{async:!0});if(!u)throw Error(`MaskTracker.create failed: ${dm(o)}`);return o.handle=u,o.i.ja(),o}catch(u){try{o.i.close()}finally{yx(o)}throw u}finally{c&&l._free(c),h&&l._free(h)}}function dm(t,e=0){return t.D.splice(e).join(" ")||"Unknown error"}function yx(t){var e=t.u;e&&(t.u=null,(t=t.h).preinitializedWebGPUDevice===e&&(t.preinitializedWebGPUDevice=void 0),t=typeof(t=globalThis.Module)=="object"&&t!==null?t:null,t?.preinitializedWebGPUDevice===e&&(t.preinitializedWebGPUDevice=void 0),e.destroy())}function Mu(t,e,n,i,s){var r=t.D.length;if(n=t.h.ccall(n,"number",i,s),t=dm(t,r),!n)throw Error(`${e} failed: ${t}`)}function ws(t){if(!t.handle||t.m)throw Error("MaskTracker is closed.")}function K_(t,e,n,i,s){var r=s.positivePoints??[],a=s.negativePoints??[],o=r.length+a.length,l=0;try{if(o>0){let h=(l=Vr(t.h,3*o*4))>>2;for(let u=0;u<r.length;++u)t.h.HEAPF32[h]=r[u].x,t.h.HEAPF32[h+1]=r[u].y,t.h.HEAPF32[h+2]=1,h+=3;for(r=0;r<a.length;++r)t.h.HEAPF32[h]=a[r].x,t.h.HEAPF32[h+1]=a[r].y,t.h.HEAPF32[h+2]=0,h+=3}let c=s.box;Mu(t,e,n,"number number number number number number number number number".split(" "),[t.handle,i,l,o,c?1:0,c?c.left:0,c?c.top:0,c?c.right:0,c?c.bottom:0])}finally{l&&t.h._free(l)}}function Q_(t,e,n,i,s){var r=s.positiveStrokes??[];s=s.negativeStrokes??[];var a=[...r,...s],o=0;for(var l of a)o+=l.points.length;var c=l=0;try{a.length>0&&(l=Vr(t.h,4*a.length)),o>0&&(c=Vr(t.h,2*o*4)),o=c>>2;for(let h=0;h<a.length;++h){let u=a[h].points;t.h.HEAP32[(l>>2)+h]=u.length;for(let d of u)t.h.HEAPF32[o]=d.x,t.h.HEAPF32[o+1]=d.y,o+=2}Mu(t,e,n,"number number number number number number".split(" "),[t.handle,i,c,l,r.length,s.length])}finally{l&&t.h._free(l),c&&t.h._free(c)}}function ev(t){if(!t.H){t.H=!0;try{if(t.j&&(t.h._free(t.j),t.j=0,t.F=0),t.handle){let e=t.handle;t.handle=0,t.h.ccall("mask_tracker_close",null,["number"],[e])}}finally{try{t.i?.ia(),t.i?.close()}finally{yx(t)}}}}Gn.prototype.close=Gn.prototype.close,Gn.prototype.segment=Gn.prototype.segment,Gn.prototype.setImage=Gn.prototype.G,Gn.prototype.setOptions=Gn.prototype.C,Gn.createFromModelPath=async function(t,e){var{O:n,value:i}=await Va(t,e,()=>Br());return Zh(Gn,kf(),n,{baseOptions:{modelAssetPath:i}})},Gn.createFromModelBuffer=async function(t,e){var{O:n,value:i}=await Va(t,e,()=>Br());return Zh(Gn,kf(),n,{baseOptions:{modelAssetBuffer:i}})},Gn.createFromOptions=async function(t,e){var{O:n,value:i}=await Va(t,e,()=>Br());return t=i.canvas??kf(),Zh(Gn,t,n,i)};var Ut=class{constructor(t){this.handle=0,this.delegate="GPU",this.J=0,this.u=null,this.U=new UT,this.H=this.m=this.A=!1,this.F=this.j=0,this.v=this.o=null,this.D=[],this.h=t,this.h.errorListener=(e,n)=>{this.D.push(n)}}G(t,e){ws(this),ll(t),K_(this,`addObject(${t})`,"mask_tracker_add_object",t,e)}L(t,e){ws(this),ll(t),Q_(this,`addObjectFromStrokes(${t})`,"mask_tracker_add_object_from_strokes",t,e)}ca(t,e){ws(this),ll(t),K_(this,`updateObject(${t})`,"mask_tracker_update_object",t,e)}ea(t,e){ws(this),ll(t),Q_(this,`updateObjectFromStrokes(${t})`,"mask_tracker_update_object_from_strokes",t,e)}M(){return ws(this),this.h.ccall("mask_tracker_supports_strokes","number",["number"],[this.handle])!==0}I(t){ws(this),ll(t),Mu(this,`removeObject(${t})`,"mask_tracker_remove_object",["number","number"],[this.handle,t])}K(){ws(this),Mu(this,"reset()","mask_tracker_reset",["number"],[this.handle])}async R(t,e){if(ws(this),!Number.isFinite(e)||Math.abs(e)>Number.MAX_SAFE_INTEGER)throw Error(`timestampMs must be a finite number, got ${e}.`);var n=(function(a,o){if(typeof ImageData<"u"?o instanceof ImageData:"data"in o)return o;var l=typeof HTMLVideoElement<"u"&&o instanceof HTMLVideoElement?o.videoWidth:o.width,c=typeof HTMLVideoElement<"u"&&o instanceof HTMLVideoElement?o.videoHeight:o.height;if(l<=0||c<=0)throw Error("Input video/canvas has zero dimensions.");if(!a.o)if(typeof document<"u"){var h=document.createElement("canvas");a.o=h,a.v=h.getContext("2d",{willReadFrequently:!0})}else{if(typeof OffscreenCanvas>"u")throw Error("Canvas is not supported in this environment.");h=new OffscreenCanvas(l,c),a.o=h,a.v=h.getContext("2d",{willReadFrequently:!0})}if(a.o.width===l&&a.o.height===c||(a.o.width=l,a.o.height=c),!a.v)throw Error("Failed to obtain 2D canvas context.");return a.v.clearRect(0,0,l,c),a.v.drawImage(o,0,0,l,c),a.v.getImageData(0,0,l,c)})(this,t);t=n.width;var i=n.height,s=n.data,r=s.byteLength;if(!(s instanceof Uint8ClampedArray)||t<=0||i<=0||r!==t*i*4)throw Error("The input image must hold 8-bit RGBA pixels.");return await(async function(a,o){return new Promise((l,c)=>{a.j.push(()=>{o().then(l,c).finally(()=>{a.h=!1,x_(a)})}),x_(a)})})(this.U,()=>(async function(a,o,l){ws(a);var c=o.width,h=o.height,u=(o=o.data).byteLength;u>a.F&&(a.j&&(a.h._free(a.j),a.j=0,a.F=0),a.j=Vr(a.h,u),a.F=u),a.h.HEAPU8.set(o,a.j),a.A=!0;try{var d=a.J++;a.delegate==="GPU"?a.i?.la(d):a.i?.ka(d);try{var p=await a.h.ccall("mask_tracker_track_for_video","number","number number number number number number".split(" "),[a.handle,a.j,u,c,h,l],{async:!0})}catch(w){throw a.D.length=0,w}if(!p)throw Error(`trackForVideo() failed: ${dm(a)}`);a.D.length=0,a.i?.ma(d);let _=a.h.ccall("mask_tracker_result_object_count","number",["number"],[a.handle]),v=a.h.ccall("mask_tracker_result_mask_width","number",["number"],[a.handle]),f=a.h.ccall("mask_tracker_result_mask_height","number",["number"],[a.handle]),m=Vr(a.h,28);c=m+4,h=[];try{for(d=0;d<_;++d){if(!a.h.ccall("mask_tracker_result_object_meta","number",["number","number","number","number"],[a.handle,d,m,c]))throw Error(`trackForVideo() failed to read object ${d}.`);p=c>>2;let w,A=a.h.ccall("mask_tracker_result_object_mask_ptr","number",["number","number"],[a.handle,d]);if(A&&v>0&&f>0){let b=new Uint8ClampedArray(v*f*4);b.set(a.h.HEAPU8.subarray(A,A+b.length)),w=new ImageData(b,v,f)}h.push({id:a.h.HEAP32[m>>2],score:a.h.HEAPF32[p],iouPrediction:a.h.HEAPF32[p+1],boundingBox:{left:a.h.HEAPF32[p+2],top:a.h.HEAPF32[p+3],right:a.h.HEAPF32[p+4],bottom:a.h.HEAPF32[p+5]},mask:w})}}finally{a.h._free(m)}let M,E=a.h.ccall("mask_tracker_result_category_mask_ptr","number",["number"],[a.handle]);if(E&&v>0&&f>0){let w=new Uint8ClampedArray(v*f*4);w.set(a.h.HEAPU8.subarray(E,E+w.length)),M=new ImageData(w,v,f)}return{objects:h,categoryMask:M,timestampMs:l}}finally{if(a.A=!1,a.m)try{ev(a)}catch(_){console.error("MaskTracker.close() failed:",_)}}})(this,n,e))}close(){this.m||(this.m=!0,this.A||ev(this))}ha(){if(typeof this.h._mediapipeLoggerGetEncodedApiKey=="function")try{let t=this.h._mediapipeLoggerGetEncodedApiKey();return t?atob(this.h.UTF8ToString(t)):void 0}catch{}}};Ut.prototype.close=Ut.prototype.close,Ut.prototype.trackForVideo=Ut.prototype.R,Ut.prototype.reset=Ut.prototype.K,Ut.prototype.removeObject=Ut.prototype.I,Ut.prototype.supportsStrokes=Ut.prototype.M,Ut.prototype.updateObjectFromStrokes=Ut.prototype.ea,Ut.prototype.updateObject=Ut.prototype.ca,Ut.prototype.addObjectFromStrokes=Ut.prototype.L,Ut.prototype.addObject=Ut.prototype.G,Ut.createFromModelBuffer=function(t,e,n="GPU"){return zf(t,{baseOptions:{modelAssetBuffer:e,delegate:n}})},Ut.createFromModelPath=function(t,e,n="GPU"){return zf(t,{baseOptions:{modelAssetPath:e,delegate:n}})},Ut.createFromOptions=zf;var ci=class extends di{constructor(t,e){super(new as(t,e),"input_frame_gpu","norm_rect",!1),this.m={detections:[]},Ne(t=this.i=new j1,0,1,e=new zt)}D(){return"ObjectDetector"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){return t.displayNamesLocale!==void 0?$e(this.i,2,As(t.displayNamesLocale)):"displayNamesLocale"in t&&$e(this.i,2),t.maxResults!==void 0?Ii(this.i,3,t.maxResults):"maxResults"in t&&$e(this.i,3),t.scoreThreshold!==void 0?Le(this.i,4,t.scoreThreshold):"scoreThreshold"in t&&$e(this.i,4),t.categoryAllowlist!==void 0?au(this.i,5,t.categoryAllowlist):"categoryAllowlist"in t&&$e(this.i,5),t.categoryDenylist!==void 0?au(this.i,6,t.categoryDenylist):"categoryDenylist"in t&&$e(this.i,6),this.v(t)}u(t,e){return this.m={detections:[]},hs(this,t,e),this.m}A(t,e,n){return this.m={detections:[]},us(this,t,n,e),this.m}o(){var t=new pi;jt(t,"input_frame_gpu"),jt(t,"norm_rect"),vt(t,"detections");var e=new Pi;Ns(e,DT,this.i);var n=new Qn;ui(n,2,"mediapipe.tasks.vision.ObjectDetectorGraph"),kt(n,"IMAGE:input_frame_gpu"),kt(n,"NORM_RECT:norm_rect"),ft(n,"DETECTIONS:detections"),n.C(e),Li(t,n),this.h.attachProtoVectorListener("detections",(i,s)=>{for(let r of i)i=P1(r),this.m.detections.push(K1(i));Ie(this,s)}),this.h.attachEmptyPacketListener("detections",i=>{Ie(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};ci.prototype.detectForVideo=ci.prototype.A,ci.prototype.detect=ci.prototype.u,ci.prototype.setOptions=ci.prototype.C,ci.createFromModelPath=function(t,e){return cs(ci,t,e)},ci.createFromModelBuffer=function(t,e){return ls(ci,t,e)},ci.createFromOptions=function(t,e){return os(ci,t,e)};var up=class{constructor(t,e,n){this.landmarks=t,this.worldLandmarks=e,this.segmentationMasks=n}close(){this.segmentationMasks?.forEach(t=>{t.close()})}};function tv(t){t.landmarks=[],t.worldLandmarks=[],t.segmentationMasks=void 0}function nv(t){try{let e=new up(t.landmarks,t.worldLandmarks,t.segmentationMasks);if(!t.u)return e;t.u(e)}finally{em(t)}}up.prototype.close=up.prototype.close;var un=class extends di{constructor(t,e){super(new as(t,e),"image_in","norm_rect",!1),this.landmarks=[],this.worldLandmarks=[],this.outputSegmentationMasks=!1,Ne(t=this.i=new J1,0,1,e=new zt),this.A=new H1,Ne(this.i,0,3,this.A),this.m=new V1,Ne(this.i,0,2,this.m),Ii(this.m,4,1),Le(this.m,2,.5),Le(this.A,2,.5),Le(this.i,4,.5)}D(){return"PoseLandmarker"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){return"numPoses"in t&&Ii(this.m,4,t.numPoses??1),"minPoseDetectionConfidence"in t&&Le(this.m,2,t.minPoseDetectionConfidence??.5),"minTrackingConfidence"in t&&Le(this.i,4,t.minTrackingConfidence??.5),"minPosePresenceConfidence"in t&&Le(this.A,2,t.minPosePresenceConfidence??.5),"outputSegmentationMasks"in t&&(this.outputSegmentationMasks=t.outputSegmentationMasks??!1),this.v(t)}G(t,e,n){var i=typeof e!="function"?e:{};return this.u=typeof e=="function"?e:n,tv(this),hs(this,t,i),nv(this)}I(t,e,n,i){var s=typeof n!="function"?n:{};return this.u=typeof n=="function"?n:i,tv(this),us(this,t,s,e),nv(this)}o(){var t=new pi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"normalized_landmarks"),vt(t,"world_landmarks"),vt(t,"segmentation_masks");var e=new Pi;Ns(e,NT,this.i);var n=new Qn;ui(n,2,"mediapipe.tasks.vision.pose_landmarker.PoseLandmarkerGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ft(n,"NORM_LANDMARKS:normalized_landmarks"),ft(n,"WORLD_LANDMARKS:world_landmarks"),n.C(e),Li(t,n),Qp(this,t),this.h.attachProtoVectorListener("normalized_landmarks",(i,s)=>{this.landmarks=[];for(let r of i)i=El(r),this.landmarks.push(Al(i));Ie(this,s)}),this.h.attachEmptyPacketListener("normalized_landmarks",i=>{this.landmarks=[],Ie(this,i)}),this.h.attachProtoVectorListener("world_landmarks",(i,s)=>{this.worldLandmarks=[];for(let r of i)i=za(r),this.worldLandmarks.push(Ga(i));Ie(this,s)}),this.h.attachEmptyPacketListener("world_landmarks",i=>{this.worldLandmarks=[],Ie(this,i)}),this.outputSegmentationMasks&&(ft(n,"SEGMENTATION_MASK:segmentation_masks"),vu(this,"segmentation_masks"),this.h.ta("segmentation_masks",(i,s)=>{this.segmentationMasks=i.map(r=>yu(this,r,!0,!this.u)),Ie(this,s)}),this.h.attachEmptyPacketListener("segmentation_masks",i=>{this.segmentationMasks=[],Ie(this,i)})),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};un.prototype.detectForVideo=un.prototype.I,un.prototype.detect=un.prototype.G,un.prototype.setOptions=un.prototype.C,un.createFromModelPath=function(t,e){return cs(un,t,e)},un.createFromModelBuffer=function(t,e){return ls(un,t,e)},un.createFromOptions=function(t,e){return os(un,t,e)},un.POSE_CONNECTIONS=xx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$pose_landmarker$pose_landmarker.PoseLandmarker.POSE_CONNECTIONS",un.POSE_CONNECTIONS);var Zr,oE=t=>document.getElementById(t),lE={},hr=(t,e,n)=>lE[t]??=cE(t,e,n);async function cE(t,e,n){let i=oE(t);if(!i)return e;let s=Uint8Array.from(atob(i.textContent.trim()),a=>a.charCodeAt(0)),r=await new Response(new Blob([s]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();return URL.createObjectURL(new Blob([r],{type:n}))}async function Mx(){if(Zr)return Zr;let t={wasmLoaderPath:await hr("ia-js","./ia/vision.js","text/javascript"),wasmBinaryPath:await hr("ia-wasm","./ia/vision.wasm","application/wasm")},e=await hr("ia-modele","./ia/pose_lite.task","application/octet-stream"),n=i=>({baseOptions:{modelAssetPath:e,delegate:i},runningMode:"VIDEO",numPoses:1,minPoseDetectionConfidence:.5,minTrackingConfidence:.5});try{Zr=await un.createFromOptions(t,n("GPU"))}catch(i){console.warn("GPU indisponible",i),Zr=await un.createFromOptions(t,n("CPU"))}return Zr}var Xu=class{constructor(e){this.v=e,this.fps=0,this.dernier=0}async ouvre(e){this.ferme();let n={width:{ideal:640},height:{ideal:480},frameRate:{ideal:60}};e==="avant"?n.facingMode="user":e==="arriere"?n.facingMode={ideal:"environment"}:n.deviceId={exact:e};let i=this.flux=await navigator.mediaDevices.getUserMedia({video:n,audio:!1});this.v.srcObject=i,await this.v.play(),this.n=(this.n||0)+1,this.boucle(this.n)}ferme(){this.flux?.getTracks().forEach(e=>e.stop()),this.flux=null,this.n=(this.n||0)+1}boucle(e){let n=(s,r)=>{if(e!==this.n)return;let a=r?.presentedFrames;if(a){let o=performance.now();this.pf?o-this.pf[1]>2e3&&(this.brut=Math.round((a-this.pf[0])/(o-this.pf[1])*1e3),this.pf=[a,o]):this.pf=[a,o]}if(Zr&&this.v.videoWidth){let o=Math.max(this.dernier+1,performance.now()),l=r?.captureTime??s??o;if(Math.abs(o-l)>400&&(l=o),this.dernier){let c=1e3/(o-this.dernier);this.fps=this.fps?this.fps+(c-this.fps)*.05:c}this.dernier=o;try{let c=Zr.detectForVideo(this.v,o);this.points=c.landmarks[0]||null;let h=performance.now()-o;this.duree=this.duree?this.duree+(h-this.duree)*.05:h,this.quand?.(this.points,this.v.videoWidth/this.v.videoHeight,l/1e3)}catch(c){console.error(c)}}i()},i=()=>this.v.requestVideoFrameCallback?this.v.requestVideoFrameCallback(n):requestAnimationFrame(s=>n(s));i()}};var fm=300,hE=(t,e,n,i)=>{let s=n*(i?3.2:2.2);return{x:t-s/2,y:e-s/2,c:s}};function uE(t,e,n,i,s){let r=e.c/fm,a=null;for(let o of t){let l=e.x+o.originX*r,c=e.y+o.originY*r,h=o.width*r,u=o.height*r;Math.hypot(Math.max(l-n,n-l-h,0),Math.max(c-i,i-c-u,0))>s*.5||Math.max(h,u)>s*2.6||(!a||o.score>a.score)&&(a={score:o.score,x:l,y:c,w:h,h:u,bx:n+2*(l+h/2-n),by:i+2*(c+u/2-i)})}return a}var $u=class{constructor(){this.pret=!1,this.occupe=!1,this.dernier=0,this.vue=null,this.essais=0,this.vues=0}async charge(){if(this.w)return;let e=async r=>r.startsWith("blob:")?(await fetch(r)).blob():new URL(r,document.baseURI).href,n=await hr("ia-raquette","./raquette.js?v=6","text/javascript"),i={wasmLoaderPath:await e(await hr("ia-js","./ia/vision.js","text/javascript")),wasmBinaryPath:await e(await hr("ia-wasm","./ia/vision.wasm","application/wasm"))},s=await e(await hr("ia-objets","./ia/objets.tflite","application/octet-stream"));this.w=new Worker(n),this.w.onerror=r=>{this.erreur=r.message||"erreur",this.pret=!1},this.w.onmessage=({data:r})=>{if(r.pret){this.pret=!0;return}if(r.erreur){this.erreur=r.erreur,this.occupe=!1,r.boites||(this.pret=!1),console.warn("raquette",r.erreur);return}this.occupe=!1;let a=this.demande;if(!a)return;let o=uE(r.boites,a.z,a.mx,a.my,a.buste);this.essais++,this.duree=performance.now()-a.t0,o||(this.large=!this.large),o&&(this.vues++,this.vue={...o,mx:a.mx,my:a.my,buste:a.buste,t:a.t}),this.quand?.(o,a)},this.w.postMessage({charge:{wasm:i,modele:s}})}async cherche(e,n,i,s,r,a=250){let o=performance.now();if(!this.pret||this.occupe||o-this.dernier<Math.max(a,(this.duree||0)*1.6))return;this.occupe=!0,this.dernier=o;let l=e.videoWidth,c=e.videoHeight,h=n.x*l,u=n.y*c,d=i*c,p=hE(h,u,d,this.large);try{let _=await createImageBitmap(e,Math.round(p.x),Math.round(p.y),Math.round(p.c),Math.round(p.c),{resizeWidth:fm,resizeHeight:fm});this.demande={z:p,mx:h,my:u,buste:d,t:s,t0:o,vite:r},this.w.postMessage({image:_},[_])}catch{this.occupe=!1}}};var qu=class{constructor(e,n,i){Object.assign(this,{jeu:e,video:n,points:i}),this.c=document.createElement("canvas"),this.c.width=854,this.c.height=480,this.g=this.c.getContext("2d")}demarre(e){this.jette(),this.der=0,this.t0=e;let n=[],i=["video/mp4;codecs=avc1.42E01F","video/webm;codecs=vp8","video/webm"].find(s=>window.MediaRecorder?.isTypeSupported(s));if(!i||!this.c.captureStream)return!1;try{this.r=new MediaRecorder(this.c.captureStream(15),{mimeType:i,videoBitsPerSecond:16e5})}catch{return!1}return this.ext=i.includes("mp4")?"mp4":"webm",this.r.ondataavailable=s=>s.data.size&&n.push(s.data),this.fin=new Promise(s=>{this.r.onstop=()=>{this.blob=n.length?new Blob(n,{type:i.split(";")[0]}):null,s(this.blob)}}),this.r.start(1e3),!0}image(e,n,i){if(this.r?.state!=="recording"||e-this.der<1/15-.008)return;this.der=e;let s=this.g,r=this.jeu,a=Math.max(854/r.width,480/r.height),o=r.width*a,l=r.height*a;s.drawImage(r,(854-o)/2,(480-l)/2,o,l);let c=this.video;if(c.videoWidth){let u=270*c.videoHeight/c.videoWidth;s.save(),s.translate(846,8),s.scale(-1,1),s.drawImage(c,0,0,270,u),this.points.width&&s.drawImage(this.points,0,0,270,u),s.restore()}s.font="600 20px system-ui";for(let[h,u]of[[n,30],[i,462]])if(h){let d=s.measureText(h).width;s.fillStyle="#14213dcc",s.fillRect(8,u-22,d+16,30),s.fillStyle="#fff",s.fillText(h,16,u)}}async arrete(){return this.r?.state==="recording"&&this.r.stop(),this.fin?await this.fin:null}jette(){this.r?.state==="recording"&&(this.r.onstop=null,this.r.stop()),this.r=this.blob=this.fin=null}};var Sx={D:"cd",R:"rv",S:"sv",A:"autre"},Yu=class{constructor(e,n="http://127.0.0.1:47130/jeu"){this.evt=e,this.url=n,this.etat="coupée",this.frappes=[],this.ecart=1/0,this.tour=0}async connecte(){let e=++this.tour,n=-1;for(this.etat="connexion…";e===this.tour;){let i=new AbortController,s=setTimeout(()=>i.abort(),15e3);try{let r=await(await fetch(n<0?this.url:`${this.url}?d=${n}`,{signal:i.signal,cache:"no-store"})).json();if(e!==this.tour)return;if(!r.ok||!Array.isArray(r.l))throw 0;this.etat!=="reliée"&&(this.etat="Journal trouvé, touche « Jeu TV » sur la montre");for(let a of r.l)this.recoit(a.m,a.recu);n=r.n}catch{if(e!==this.tour)return;this.etat="Journal introuvable sur ce téléphone",n=-1,await new Promise(r=>setTimeout(r,2e3))}finally{clearTimeout(s)}}}recoit(e,n){if(!e||!Array.isArray(e.ev)||!Number.isFinite(e.env))return;this.etat="reliée";let i=n-e.env;this.ecart=Math.abs(i-this.ecart)>2e4?i:Math.min(this.ecart,i);for(let s of e.ev){let r=performance.now()/1e3-(Date.now()-(s.t+this.ecart))/1e3;if(Number.isFinite(r)){if(s.k==="pret")this.evt("pret",{t:r});else if(s.k==="coup"&&Sx[s.c]){let a={t:r,cote:Sx[s.c],rot:Math.round(s.pic)||0};this.frappes.push(a),this.frappes.length>300&&this.frappes.shift(),this.evt("frappe",a)}}}}ferme(){this.tour++,this.etat="coupée"}};function bx(t,e,n=1){let i=[];t.forEach((r,a)=>{r.montre=null,e.forEach((o,l)=>{let c=Math.abs(o.t-(r.tc+(r.dt||0)));c<=n&&i.push([c,a,l])})});let s=new Set;for(let[,r,a]of i.sort((o,l)=>o[0]-l[0]))!t[r].montre&&!s.has(a)&&(t[r].montre=e[a],s.add(a));return e.filter((r,a)=>!s.has(a))}var Ex=[0,11,12,13,14,15,16,23,24],pm=t=>Math.round(t*1e4)/1e4,ur={cd:"Coup droit",rv:"Revers"},Cl={doux:"doucement",moyen:"moyen",fort:"fort"},wx=2.1,fE=2;var Tx=t=>t.length?t.reduce((e,n)=>e+n,0)/t.length:null;function pE(t=3){let e=[{calme:"immobile",texte:"Ne bouge pas",dure:5},{calme:"appuis",texte:"Petits pas sur place, sans frapper",dure:6}];for(let n=1;n<=t;n++)for(let i in ur)for(let s in Cl)e.push({cote:i,force:s,tour:n,texte:`${ur[i]}, ${Cl[s]}`});return e}var Ju=class{constructor({main:e=1,seuil:n=3,evt:i=()=>{},etapes:s=pE()}){Object.assign(this,{main:e,seuil:n,evt:i,etapes:s}),this.i=-1,this.seqs=[],this.t1=0,this.reprises=0}tick(e){if(this.fini)return;if(this.i<0)return this.t1||=e+1,e<this.t1?void 0:this.suivante(e);let n=this.etapes[this.i];if(!n.calme&&!this.top&&e>=this.t0+wx&&(this.top=e,this.evt("top")),this.attend&&e>=this.attend)return this.suivante(e);!this.attend&&e>=this.t0+(n.calme?n.dure+1.5:wx+fE)&&this.cloture(e)}suivante(e){if(this.attend=0,this.i++,this.i>=this.etapes.length){this.fini=!0,this.evt("fin");return}this.t0=e,this.top=0,this.seq={...this.etapes[this.i],trames:[],buste:this.buste||0,total:0},this.evt("consigne",{texte:this.seq.texte,n:this.i+1,sur:this.etapes.length})}trame(e,n,i,s,r){!this.seq||this.attend||this.fini||this.seq.calme&&i<this.t0+1.5||(this.ratio=n,r&&(this.buste=r),this.seq.total++,s&&this.seq.trames.push([Math.round((i-this.t0)*1e3),...Ex.flatMap(a=>[pm(e[a].x),pm(e[a].y),pm(e[a].visibility??1)])]))}cloture(e){let n=this.seq;if(this.attend=e+1.1,n.trames.length<Math.max(8,n.total*.6)&&this.reprises<4){this.reprises++,this.i--,this.evt("vu",{refaire:!0});return}n.topMs=this.top?Math.round((this.top-this.t0)*1e3):null,this.seqs.push(n);let i=ju(n,this.seuil,this.main,this.ratio);this.evt("vu",{calme:n.calme,attendu:n.cote,vus:i})}};function ju(t,e,n,i){let s=new ia({main:n,seuil:e}),r=[];s.buste=t.buste;for(let a of t.trames){let o=Array.from({length:33},()=>({x:.5,y:.5,visibility:0}));Ex.forEach((c,h)=>o[c]={x:a[1+3*h],y:a[2+3*h],visibility:a[3+3*h]});let l=s.ajoute(o,i,a[0]/1e3);l&&r.push(l)}return r}function Ax(t,e,n,i){let s=t.filter(f=>f.cote),r=t.filter(f=>f.calme),a=f=>{let m=0,M=0,E=0;for(let w of s){let A=ju(w,f,e,n);A[0]?.cote===w.cote&&m++,M+=Math.max(0,A.length-1)}for(let w of r)E+=ju(w,f,e,n).length;return{th:f,ok:m,doubles:M,faux:E,n:m*2-M-E*1.5}},o=[];for(let f=2;f<=9;f+=.5)o.push(a(f));let l=Math.max(...o.map(f=>f.n)),c=o.filter(f=>f.n===l),h=a(i),u=h.n>=l||Math.max(...o.map(f=>f.ok))<s.length/2?h:c[c.length>>1],d=s.map(f=>{let m=ju(f,u.th,e,n),M=m[0];return{cote:f.cote,force:f.force,tour:f.tour,vu:M?.cote||null,v:M?+M.vitesse.toFixed(1):null,montee:M?+M.montee.toFixed(2):null,apresTop:M&&f.topMs?Math.round(M.t*1e3-f.topMs):null,nb:m.length}}),p={},_={};for(let f in ur){p[f]={};for(let E in Cl)p[f][E]=Tx(d.filter(w=>w.cote===f&&w.force===E&&w.vu===f).map(w=>w.v));let{doux:m,fort:M}=p[f];m&&M&&M>m*1.2&&(_[f]=[+m.toFixed(1),+M.toFixed(1)])}let v=t.flatMap(f=>f.trames.slice(1).map((m,M)=>m[0]-f.trames[M][0])).filter(f=>f>0);return{seuil:u.th,avant:h,choisi:u,detail:d,vit:p,echelle:_,fps:v.length?Math.round(1e3/Tx(v)):0,trou:v.length?Math.max(...v):0}}var mm=t=>Math.round(t*.5*3.6);var Z=t=>document.getElementById(t),id=(t,e)=>{try{return JSON.parse(localStorage.getItem(t))??e}catch{return e}},Bs=(t,e)=>{try{localStorage.setItem(t,JSON.stringify(e))}catch{}},Ux=/Android|iPhone|iPad/i.test(navigator.userAgent),_e=Object.assign({niveau:"moyen",mode:"robot",lieu:"milieu",vitesse:"lent",depl:2,ecartBalle:"loin",balles:20,filmer:!0,main:1,cam:"avant",jeux:3,seuil:3,voix:!0,retard:null,echelle:null},id("tennis-tv-opt",{})),Ui=new zh(Z("jeu")),fn=new Xu(Z("video")),Sn=new $u,fr=new qu(Z("jeu"),Z("video"),Z("points")),Fi=null,Ox=null,He=null,qe=null,Jt="menu",an=null,Qr=null,ei=!1,Qu=0,Kr=0,ea=0,Mm=0,ao=null,Rx=0,ta=!1,mi=()=>performance.now()/1e3,Sm={robot:"Robot",match:"Match",cd:"Coup droit",rv:"Revers",alterne:"Alterné",hasard:"Au hasard",reglage:"Réglage du retard",enreg:"Enregistrement"},Ni,na=(t,e,n,i="triangle",s=0)=>{if(!Ni)return;let r=Ni.currentTime,a=Ni.createGain();a.gain.setValueAtTime(n,r),a.gain.exponentialRampToValueAtTime(.001,r+e),a.connect(Ni.destination);let o=Ni.createOscillator();if(o.type=i,o.frequency.setValueAtTime(t,r),o.frequency.exponentialRampToValueAtTime(t*.5,r+e),o.connect(a),o.start(r),o.stop(r+e),s){let l=Ni.sampleRate*e|0,c=Ni.createBuffer(1,l,Ni.sampleRate),h=c.getChannelData(0);for(let d=0;d<l;d++)h[d]=(Math.random()*2-1)*(1-d/l)*s;let u=Ni.createBufferSource();u.buffer=c,u.connect(a),u.start()}},gE=t=>{_e.voix&&bm(t)},bm=t=>{if(!window.speechSynthesis)return;speechSynthesis.cancel();let e=new SpeechSynthesisUtterance(t);e.lang="fr-FR",e.rate=1.1,speechSynthesis.speak(e)};function pr(t){Jt=t;for(let e of["menu","place","bilan"])Z(e).hidden=e!==t;Z("hud").hidden=t!=="jeu",Z("vue").hidden=ei||t==="menu"||t==="bilan",Z("vue").className=t,Z("pause").hidden=!0}var lo=t=>`${Math.round(t*20)*5} cm`,ed=()=>_e.mode==="robot"&&_e.lieu==="dg"?(hd[_e.ecartBalle]-.8)/_e.depl:0;function sd(){document.querySelectorAll("[data-o]").forEach(n=>{let[i,s]=n.dataset.o.split(":");n.classList.toggle("on",String(_e[i])===s)});let t=_e.mode==="robot";for(let[n,i]of[["ro",!t],["ma",t],["jx",_e.mode!=="match"]])document.querySelectorAll("."+n).forEach(s=>s.hidden=i);document.querySelectorAll(".dg").forEach(n=>n.hidden=!t||_e.lieu!=="dg"),Z("besoin").textContent=ed()?`Un vrai pas d'environ ${lo(ed())} de chaque côté`:"",Z("filmer").checked=_e.filmer,Z("seuil").value=13-_e.seuil,Z("voix").checked=_e.voix,Z("retard").textContent=_e.retard?`Retard réglé : coup droit ${Math.round(_e.retard.cd*1e3)} ms, revers ${Math.round(_e.retard.rv*1e3)} ms.`:"Retard pas encore réglé : avec le robot, il se règle tout seul sur tes 5 premières frappes.";let e=id("tennis-tv-seances",[]).slice(-10).reverse();Z("histo").innerHTML=e.length?"<tr><th>Date</th><th>Séance</th><th>Résultat</th><th>Coup droit</th><th>Revers</th><th>Échange</th><th></th></tr>"+e.map((n,i)=>`<tr><td>${new Date(n.debut).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"})}</td><td>${Sm[n.mode]}, ${kl[n.niveau].nom.toLowerCase()}</td><td>${n.score||"-"}</td><td>${_m(n.cd)}</td><td>${_m(n.rv)}</td><td>${n.echange_max||"-"}</td><td><button data-copie="${i}">📋 Copier</button></td></tr>`).join(""):"<tr><td>Aucune séance pour le moment.</td></tr>"}var _m=t=>t.n?`${t.ok}/${t.n} (${Math.round(t.ok/t.n*100)} %)`:"-";document.addEventListener("click",t=>{let e=t.target.closest("[data-o]");if(!e)return;let[n,i]=e.dataset.o.split(":");_e[n]=isNaN(i)?i:+i,Bs("tennis-tv-opt",_e),sd()});Z("seuil").oninput=t=>{_e.seuil=13-t.target.value,Bs("tennis-tv-opt",_e)};Z("filmer").onchange=t=>{_e.filmer=t.target.checked,Bs("tennis-tv-opt",_e)};Z("voix").onchange=t=>{_e.voix=t.target.checked,Bs("tennis-tv-opt",_e)};async function _E(){try{let t=(await navigator.mediaDevices.enumerateDevices()).filter(e=>e.kind==="videoinput"&&e.label);if(t.length<2||Ux)return;Z("cams").innerHTML=t.map(e=>`<button data-o="cam:${e.deviceId}">${e.label.replace(/[<>&]/g,"")}</button>`).join(""),sd()}catch{}}var Mn="match",wm;async function rd(t,e){Mn=t,ei=e,Ni||=new(window.AudioContext||window.webkitAudioContext),Ni.resume();try{await document.documentElement.requestFullscreen?.(),Ux&&await screen.orientation?.lock?.("landscape")}catch{}try{wm=await navigator.wakeLock?.request("screen")}catch{}if(qe=new ia({main:_e.main,seuil:_e.seuil}),Ui.main=null,He=null,Fi=null,Z("suivi").textContent="",Z("consigne").className="",Sn.vue=null,e)return Tm();pr("place"),Kr=Os=Ku=0,Am=-9,nd=xm=td=!1,Z("demarre").hidden=!0,ta=!0;try{dr("Chargement de l'analyse du mouvement…");let n=Mx();await fn.ouvre(_e.cam).catch(i=>{throw{cam:i}}),_E(),await n,xm=!0,Z("demarre").hidden=!1,Sn.charge().catch(i=>{Sn.erreur=String(i)})}catch(n){console.error(n);let i=n.cam?.name;dr(navigator.mediaDevices?i==="NotAllowedError"?"Caméra refusée : autorise-la dans la barre d'adresse, puis recommence.":n.cam?"Caméra introuvable ou déjà utilisée par une autre appli.":"L'analyse du mouvement n'a pas pu démarrer sur cet appareil.":"La caméra est bloquée ici : ouvre le jeu depuis une adresse https ou directement sur l'ordinateur.")}}var dr=t=>{Z("consigne").textContent!==t&&(Z("consigne").textContent=t)};function Tm(){if(Mn==="enreg")return bE();pr("jeu"),an=null,Qu=0,Mm=0,ao=null,ea=Date.now(),Qr=qe?.pos?.corps??0,ta=!0;let t=ei?{cd:0,rv:0}:_e.retard||{cd:.04,rv:.04};He=new Bl({niveau:_e.niveau,mode:Mn,jeux:_e.jeux,main:_e.main,retard:{...t},lieu:_e.lieu,vitesse:_e.vitesse,ecartBalle:_e.ecartBalle,depl:_e.depl,autoRetard:!ei&&!_e.retard,echelle:_e.echelle,balles:Mn==="reglage"?14:Mn==="robot"?_e.balles:20,evt:vE}),Il(Mn==="reglage"?"Frappe quand la balle est dans le cercle":Sm[Mn],2),Z("retour").textContent="",vm(),Z("jauge").hidden=!0,co=1e18,fr.jette(),Mn==="robot"&&_e.filmer&&fr.demarre(mi())}fn.quand=(t,e,n)=>{if(AE(t),!qe)return;if(!t){qe.complet=!1,n-qe.hautVu>.35&&(qe.leve=0),Jt==="place"&&(td=!1);return}let i=qe.ajoute(t,e,n),s=mi(),r=qe.leve&&n-qe.leve>.6;if(qe.complet&&(Jt==="jeu"&&He?.phase==="versJoueur"&&Math.abs(s-He.tc)<.45||Sn.cherche(fn.v,t[_e.main>0?16:15],qe.buste,s,qe.v>qe.seuil,Jt==="jeu"?350:250),SE(s)),Jt==="enreg"){Fi?.trame(t,e,s,qe.complet,qe.buste);return}if(qe.leve||(ta=!1),Jt==="place")td=!0,qe.complet&&(Am=s);else if(Jt==="jeu"&&qe.complet){if(Qu=0,Ui.main=qe.pos,an){(an.auto||r&&!ta)&&od();return}let a=qe.pos.corps;He.pas=(a-Qr)/.5,ao===null?ao=a:Math.abs(a-ao)>.08&&(Mm+=Math.abs(a-ao),ao=a),He.phase==="attente"&&Mn!=="robot"&&(Qr+=(a-Qr)*.03),i&&He.frappe(i,s)}};function ad(t){an||Jt!=="jeu"||He.fini||(an={t:mi(),auto:t},ta=!0,Z("pause").hidden=!1,Z("ptxt").textContent=t?"Je ne te vois plus. Reviens devant la caméra pour reprendre.":"Pause. Lève la main pour reprendre.")}function od(){let t=mi()-an.t;an=null,Z("pause").hidden=!0,He.decale(t),Ui.advCoup+=t,Dl+=t,co+=t}var Cx=0,co=1e18,Dl=1e18,Bx=0;function Il(t,e=1.6){Z("msg").textContent=t,Bx=mi()+e}var Ix={lift:"liftée",slice:"coupée",plat:"à plat"};function vE(t,e){let n=mi();if(t==="retard"){_e.retard={...e},Bs("tennis-tv-opt",_e);return}if(t==="frappeAdv"&&e.robot&&(Cx=He.pas*.5),(t==="frappeJoueur"||t==="rate")&&Mn==="robot"&&!ei){let i=He.journal.at(-1);i.de=Cx,i.a=He.pas*.5}if(t==="frappeAdv"&&e.robot&&(Z("jauge").hidden=!0,Z("retour").textContent="",vm(),queueMicrotask(()=>{co=He.tc})),t==="frappeAdv")na(210,.12,.25,"triangle",.5),Ui.advCoup=n-.15,Px();else if(t==="frappeJoueur"){na(160+e.q*90,.16,.6,"triangle",.9),Px();let i=He.N.fenetre,s=Math.abs(e.dt)<i*.3?"bon timing":e.dt<0?"un peu tôt":"un peu tard";if(Z("retour").textContent=[e.cote==="cd"?"Coup droit":"Revers",Ix[e.effet],s,`≈ ${Math.round(e.kmh)} km/h`].join(" · ")+(e.bonCote?e.ecart>.9&&He.N.gain?" · trop loin de la balle":"":` · il fallait un ${e.attendu==="cd"?"coup droit":"revers"}`),Mn==="robot"){let r=Math.round(Math.abs(e.dt)*1e3),a=e.reglage;a?Il(a<5?`Réglage ${a} / 5`:"Réglage terminé",1.5):(Il(r<=70?"Parfait !":e.dt<0?"Trop tôt":"Trop tard",1.8),Z("jauge").hidden=!1,Z("jauge").querySelector("b").style.left=50+Math.max(-.4,Math.min(.4,e.dt))/.4*48+"%"),Z("retour").textContent=[e.cote==="cd"?"Coup droit":"Revers",Ix[e.effet],a?"":r<=70?"bon moment":`${r} ms ${e.dt<0?"trop tôt":"trop tard"}`,ym(e.place)].filter(Boolean).join(" · ")}Mn==="reglage"&&Il(`${He.st.cd.n+He.st.rv.n} / ${He.balles}`)}else if(t==="rate")Z("retour").textContent=e.tropTot?"Geste trop tôt":"Pas touchée";else if(t==="point"){if(Dl=co=1e18,(!e.muet&&Mn!=="robot"||e.qui)&&Il(e.jeu?e.qui?"Jeu pour l'adversaire":"Jeu pour toi !":e.texte,2),Mn==="match"){let[i,s]=He.score(),r={0:"zéro","Av.":"avantage"};gE(e.jeu?e.qui?"Jeu adversaire":"Jeu, bien joué":i==="Av."?"Avantage pour toi":s==="Av."?"Avantage adversaire":i===s?i==="40"?"Égalité":`${r[i]||i} partout`:`${r[i]||i}, ${r[s]||s}`)}vm()}else t==="fin"&&setTimeout(xE,1800)}var Px=()=>queueMicrotask(()=>{let t=He.balle;Dl=t&&!t.filet?t.t0+t.T:1e18});function vm(){let t=He,[e,n]=t.score();Z("score").innerHTML=t.mode==="match"?`<tr><td>Toi</td><td>${t.jx[0]}</td><td class="p">${e}</td></tr><tr><td>Adversaire</td><td>${t.jx[1]}</td><td class="p">${n}</td></tr>`:t.mode==="robot"?`<tr><td>Robot</td><td class="p">${t.st.lances} / ${t.balles}</td></tr>`:`<tr><td>${Sm[t.mode]}</td><td class="p">${t.st.cd.ok+t.st.rv.ok} / ${t.st.cd.n+t.st.rv.n}</td></tr>`}var Vn;function xE(){if(!He?.fini||Jt!=="jeu")return;let t=He,e=t.st;if(ta=!0,Z("revoir").hidden=!0,Z("balles").innerHTML="",t.mode==="reglage"){let a=t.ecarts.cd,o=t.ecarts.rv,l=a.length>=3&&o.length>=3,c=h=>Math.max(-.1,Math.min(.6,vr(h)));l&&(_e.retard={cd:c(a),rv:c(o)},Bs("tennis-tv-opt",_e)),Z("titre").textContent=l?"Réglage terminé":"Réglage à refaire",Z("detail").innerHTML="",Z("conseils").innerHTML=`<li>${l?"Le jeu est calé sur tes gestes et ta TV. Refais ce réglage si tu changes de TV, de câble ou de caméra.":`Je n'ai reconnu que ${a.length} coups droits et ${o.length} revers. Fais des gestes amples, avec plus de lumière, ou augmente la sensibilité dans le menu.`}</li>`,Z("copier").hidden=Z("fichier").hidden=!0,l&&(Mn=_e.mode),pr("bilan");return}let n=a=>({n:a.n,ok:a.ok,lift:a.lift,slice:a.slice,plat:a.plat});Vn={v:1,appli:"tennis-tv",act:"Tennis TV",debut:new Date(ea).toISOString(),duree_s:Math.round((Date.now()-ea)/1e3),mode:t.mode,niveau:t.cle,score:t.mode==="match"?t.jx.join("-"):"",cd:n(e.cd),rv:n(e.rv),echange_max:t.mode==="match"?e.echangeMax:0,depl_m:Math.round(Mm)};let i={...Vn,images_s:Math.round(fn.fps),camera_s:fn.brut||null,retard:_e.retard,seuil:_e.seuil,coups:e.coups};Z("titre").textContent=t.mode==="match"?`${t.fini==="gagne"?"Gagné":"Perdu"} ${t.jx.join(" - ")}`:"Série terminée";let s=(a,o)=>`<tr><td>${a}</td><td>${o(e.cd)}</td><td>${o(e.rv)}</td></tr>`,r=a=>{let o=vr(a.dt);return o===null?"-":Math.abs(o)<.03?"juste":`${Math.round(Math.abs(o)*1e3)} ms ${o<0?"trop tôt":"en retard"}`};Z("detail").innerHTML="<tr><th></th><th>Coup droit</th><th>Revers</th></tr>"+s("Réussite",_m)+s("Balles manquées",a=>a.rates)+s("Liftées / à plat / coupées",a=>`${a.lift} / ${a.plat} / ${a.slice}`)+s("Timing habituel",r)+s("Causes des ratés",a=>{let o=a===e.cd?"cd":"rv",l={};for(let c of e.coups)c[0]===o&&c[5]!=="bon"&&(l[c[5]]=(l[c[5]]||0)+1);return Object.entries(l).map(([c,h])=>`${{"non vu":"geste non vu","trop tot":"trop tôt",long:"trop long",large:"trop large"}[c]||c} ${h}`).join(", ")||"-"})+`<tr><td>Durée</td><td colspan="2">${Math.floor(Vn.duree_s/60)} min ${Vn.duree_s%60} s</td></tr>`+(Vn.echange_max?`<tr><td>Plus long échange</td><td colspan="2">${Vn.echange_max} de tes frappes</td></tr>`:"")+(ei?"":`<tr><td>Déplacements latéraux</td><td colspan="2">environ ${Vn.depl_m} m</td></tr>`),Z("conseils").innerHTML=Gm(e,t.cle).map(a=>`<li>${a}</li>`).join(""),Z("copier").hidden=!1,Z("fichier").hidden=!0,Z("copier").textContent="📋 Copier la séance",Vn=i,t.mode==="robot"&&EE(t),pr("bilan"),ei||Bs("tennis-tv-seances",[...id("tennis-tv-seances",[]),Vn].map((a,o,l)=>{if(o>=l.length-60)return a;let{coups:c,robot:h,...u}=a;return u}))}function yE(){Z("film").pause(),fr.jette(),fn.ferme(),Fi=null,wm?.release?.(),He=null,an=null,ei=!1,sd(),pr("menu"),document.fullscreenElement&&document.exitFullscreen()}Z("go").onclick=()=>rd(_e.mode,!1);Z("enreg").onclick=()=>rd("enreg",!1);Z("regler").onclick=()=>rd("reglage",!1);Z("essai").onclick=()=>rd(_e.mode,!0);Z("rejoue").onclick=Tm;Z("versmenu").onclick=Z("annule").onclick=Z("quitte").onclick=yE;Z("bpause").onclick=()=>ad(!1);Z("reprise").onclick=()=>an&&od();async function kx(t,e){let n=JSON.stringify(e),i=t.textContent,s=Z("copie"),r=!0;try{await navigator.clipboard.writeText(n)}catch{s.hidden=!1,s.value=n,t.after(s),s.select(),r=document.execCommand("copy")}s.hidden=r,t.textContent=r?"✔ Copié":"Copie le texte affiché",setTimeout(()=>{t.textContent=i},2500)}Z("copier").onclick=()=>kx(Z("copier"),Vn);Z("histo").onclick=t=>{let e=t.target.closest("[data-copie]");e&&kx(e,id("tennis-tv-seances",[]).slice(-10).reverse()[+e.dataset.copie])};addEventListener("keydown",t=>{if(Jt!=="jeu"||t.repeat)return;if(t.code==="Space")return t.preventDefault(),an?od():ad(!1);let e={ArrowLeft:-1,ArrowRight:1}[t.key];if(!e||!ei||an)return;let n=e===_e.main?"cd":"rv";zx(n,e)});function zx(t,e){Ui.elan=mi(),Ui.elanS=e,He.pas=He.N.gain?He.besoin/He.N.gain:0,He.frappe({t:mi(),cote:t,vitesse:10,montee:.6},mi())}Z("jeu").addEventListener("pointerdown",t=>{if(ei&&He&&!an&&Jt==="jeu"){let e=t.clientX>innerWidth/2?1:-1;zx(e===_e.main?"cd":"rv",e)}});addEventListener("resize",()=>Ui.taille());document.addEventListener("visibilitychange",async()=>{if(document.hidden)ad(!1);else if(Jt!=="menu")try{wm=await navigator.wakeLock?.request("screen")}catch{}});var Gx=-9,Nl=new Yu((t,e)=>{t==="pret"&&(Gx=e.t,Jt==="jeu"&&an&&!an.auto&&od())}),Vx=()=>{_e.montre?Nl.connecte():Nl.ferme()};Z("bmontre").onclick=()=>{_e.montre=!_e.montre,Bs("tennis-tv-opt",_e),Vx(),Em()};function Em(){Z("bmontre").textContent=_e.montre?"Ne plus utiliser la montre":"Utiliser ma montre",Z("emontre").textContent=_e.montre?`Montre : ${Nl.etat}.`:"Facultatif : Amazfit, avec Journal ESSAI sur ce téléphone."}Vx();Em();setInterval(Em,1e3);var Lx=0,td=!1,Am=-9,Os=0,Ku=0,nd=!1,xm=!1,gm=0;function ME(t){if(!xm)return;let e=t-Am<1,n=ed(),i=e&&n&&qe.place<n+.1;if(e?gm||=t:gm=0,!e&&!nd?(Kr=Os=Ku=0,Z("consigne").className="",dr(td?"Recule un peu : je dois te voir de la tête aux genoux.":"Place-toi devant la caméra, à 2 ou 3 mètres.")):!Os&&!nd&&i&&t-gm<20?(Kr=0,dr(`Recule : il faut ${lo(n+.1)} de chaque côté, la caméra en voit ${lo(Math.max(0,qe.place))}.`)):Os||(Kr||=t,dr("Raquette devant toi, à hauteur de ventre, et ne bouge plus."),(qe.enGarde&&t-Kr>1||t-Kr>8||Gx>Kr)&&(Os=t+3,bm("Prêt"))),Os){let l=Math.ceil(Os-t);if(l<=0){Os=0,Tm();return}l!==Ku&&(Ku=l,Z("consigne").className="top",dr(`Ça commence dans ${l}`),na(660,.12,.35,"sine"))}let s=Math.round(fn.fps),r=e&&qe.buste>.28,a=e&&qe.buste<.16,o=e&&qe.nez>.48;Z("suivi").textContent=(o?"Incline l’appareil vers le bas : il filme trop le plafond · ":r?"Recule d’un pas, la raquette risque de sortir de l’image · ":a?"Avance d’un pas, tu es petit dans l’image · ":"")+(Sn.erreur?"":Sn.pret?Hx(t,1.5)?"Raquette vue ✔":"Raquette pas encore vue, ce n’est pas bloquant":"Chargement de la détection de raquette…")+(s?` · ${s} images/s`:"")+(s&&s<12?" : trop lent, ouvre le jeu dans Chrome":"")}Z("demarre").onclick=()=>{nd=!0,Os=mi()+5};var Hx=(t,e=qe?.v>qe?.seuil?.15:.5)=>Sn.vue&&t-Sn.vue.t<e?Sn.vue:null,Dx=null,Zu=0;function SE(t){let e=Sn.vue,n=qe.pos,i=Math.atan2(n.dy,n.dx);if(e&&e!==Dx&&t-e.t<.4&&qe.v<qe.seuil){Dx=e;let r=Math.atan2(-(e.by-e.my),-(e.bx-e.mx))-i,a=Math.atan2(Math.sin(r-Zu),Math.cos(r-Zu));Zu+=a*.4}let s=i+Zu;Ui.dir={x:Math.cos(s),y:Math.sin(s)}}var oo;function bE(){pr("place"),Jt="enreg",Z("demarre").hidden=!0,Z("consigne").className="",dr("On commence. Tiens-toi prêt."),Z("suivi").textContent="Frappe à chaque bip, sans vraie balle.",ea=Date.now(),oo={lent:[0,0],vite:[0,0]},Sn.quand=(t,e)=>{let n=oo[e.vite?"vite":"lent"];n[0]++,t&&n[1]++},Fi=new Ju({main:_e.main,seuil:_e.seuil,evt:(t,e)=>{let n=Z("consigne");t==="consigne"?(n.className="",dr(e.texte),Z("suivi").textContent=`${e.n} / ${e.sur}`,bm(e.texte)):t==="top"?(n.className="top",na(880,.18,.5,"sine")):t==="vu"?(n.className="",Z("suivi").textContent=e.refaire?"Tu es sorti de l’image, on refait ce geste.":e.calme?e.vus.length?"Mouvement pris pour une frappe":"Bien, aucune fausse frappe":e.vus.length?`Vu : ${ur[e.vus[0].cote].toLowerCase()}, main à ≈ ${mm(e.vus[0].vitesse)} km/h`:"Frappe non vue"):t==="fin"&&wE()}})}function wE(){Z("revoir").hidden=!0,Z("balles").innerHTML="";let t=Ax(Fi.seqs,_e.main,Fi.ratio,_e.seuil),e=t.detail.length,n=c=>c[0]?Math.round(c[1]/c[0]*100):null,i=_e.seuil;_e.seuil=t.seuil,_e.echelle=Object.keys(t.echelle).length?t.echelle:_e.echelle,Bs("tennis-tv-opt",_e),qe.seuil=t.seuil;let s=n(oo.lent),r=n(oo.vite);Vn={v:1,appli:"tennis-tv",type:"enregistrement",date:new Date(ea).toISOString(),main:_e.main,camera:`${fn.v.videoWidth}x${fn.v.videoHeight}`,choixCamera:["avant","arriere"].includes(_e.cam)?_e.cam:"autre",images_s:t.fps,camera_s:fn.brut||null,analyse_ms:Math.round(fn.duree||0),buste:+qe.buste.toFixed(2),trou_ms:t.trou,seuil:[i,t.seuil],avant:t.avant,choisi:t.choisi,echelle:t.echelle,raquette:{lent:oo.lent,vite:oo.vite,ms:Math.round(Sn.duree||0),erreur:Sn.erreur||null},place_m:+(qe.place||0).toFixed(2),suivi:qe.pieds?"pieds":"hanches",coups:t.detail},Ox={...Vn,ratio:Fi.ratio,points:"t puis x,y,visibilité de 0,11,12,13,14,15,16,23,24",sequences:Fi.seqs},Fi=null;let a=(c,h)=>{let u=t.detail.filter(p=>p.cote===c&&p.force===h),d=t.vit[c][h];return`${u.filter(p=>p.vu===c).length}/${u.length}${d?`, main ≈ ${mm(d)} km/h`:""}`};Z("titre").textContent=`${t.choisi.ok} gestes reconnus sur ${e}`,Z("detail").innerHTML="<tr><th></th><th>Coup droit</th><th>Revers</th></tr>"+Object.keys(Cl).map(c=>`<tr><td>${{doux:"Doucement",moyen:"Moyen",fort:"Fort"}[c]}</td><td>${a("cd",c)}</td><td>${a("rv",c)}</td></tr>`).join("")+`<tr><td>Fausses frappes</td><td colspan="2">${t.choisi.faux} au repos, ${t.choisi.doubles} en trop après un geste</td></tr><tr><td>Caméra</td><td colspan="2">${t.fps} images/s analysées${fn.brut?`, ${fn.brut} filmées`:""}</td></tr><tr><td>Raquette vue</td><td colspan="2">${Sn.erreur?"détection indisponible sur cet appareil":`${s===null?"-":s+" %"} à l'arrêt, ${r===null?"-":r+" %"} pendant les gestes rapides`}</td></tr>`;let o=[];o.push(t.choisi.ok<e/2?"Trop peu de gestes reconnus pour régler la sensibilité. Ajoute de la lumière, recule un peu et recommence.":t.seuil===i?"Ta sensibilité était déjà la bonne, je la garde.":`Sensibilité ajustée à tes gestes : ${t.avant.ok} reconnus avant, ${t.choisi.ok} maintenant.`);let l=t.detail.filter(c=>c.vu&&c.vu!==c.cote).length;l&&o.push(`${l} geste${l>1?"s":""} pris pour l'autre côté.`);for(let c in ur)o.push(t.echelle[c]?`${ur[c]} : doux et fort sont bien distingués, la puissance du jeu est réglée sur toi.`:`${ur[c]} : pas assez d'écart entre doux et fort pour régler la puissance.`);t.fps&&t.fps<24&&o.push(fn.brut&&fn.brut<24?"La caméra filme lentement : ajoute de la lumière.":"L’appareil est un peu lent pour analyser : essaie le S23."),qe.buste>.28&&o.push("Tu es près de la caméra : recule d’un pas pour garder la raquette dans l’image."),r!==null&&r<50&&o.push("Pendant les gestes rapides la raquette est souvent floue : le jeu suit alors ton avant-bras."),Z("conseils").innerHTML=o.map(c=>`<li>${c}</li>`).join(""),Z("copier").hidden=Z("fichier").hidden=!1,Z("copier").textContent="📋 Copier le résultat",Mn=_e.mode,ta=!0,Sn.quand=null,pr("bilan"),na(660,.3,.4,"sine")}Z("fichier").onclick=()=>{let t=URL.createObjectURL(new Blob([JSON.stringify(Ox)],{type:"application/json"})),e=document.createElement("a");e.href=t,e.download=`tennis-gestes-${new Date(ea).toISOString().slice(0,16).replace(/[T:]/g,"-")}.json`,e.click(),setTimeout(()=>URL.revokeObjectURL(t),5e3)};var Pl=0,TE=t=>{if(t.a==null)return"-";let e=t.a-t.de;return Math.abs(e)<.1?"sur place":`${lo(Math.abs(e))} à ${e>0?"droite":"gauche"}`},ym=t=>t==null?"":t<.45?"trop près de la balle":t>1.15?"trop loin de la balle":"bien placé";async function EE(t){let e=t.journal.filter(v=>!v.rate&&!v.reglage),n=e.map(v=>v.dt),i=vr(n),s=i===null?null:vr(n.map(v=>Math.abs(v-i))),r=n.filter(v=>Math.abs(v)<=.07).length,a=v=>`${Math.round(Math.abs(v)*1e3)} ms ${v<0?"trop tôt":"trop tard"}`;Z("titre").textContent=`${r} frappe${r>1?"s":""} au bon moment sur ${e.length}`,Z("detail").innerHTML=`<tr><td>Balles lancées</td><td>${t.st.lances}</td></tr><tr><td>Touchées</td><td>${t.journal.filter(v=>!v.rate).length}</td></tr><tr><td>Timing habituel</td><td>${i===null?"-":Math.abs(i)<.03?"juste":a(i)}</td></tr><tr><td>Régularité</td><td>${s===null?"-":`± ${Math.round(s*1e3)} ms`}</td></tr><tr><td>Bien placé</td><td>${t.journal.filter(v=>ym(v.place)==="bien placé").length} / ${t.journal.filter(v=>!v.rate).length}</td></tr>`;let o=t.journal[0]?.tc-2,l=bx(t.journal,Nl.frappes.filter(v=>v.t>o)),c=t.journal.some(v=>v.montre),h={cd:"coup droit",rv:"revers",sv:"service",autre:"autre geste"};if(c){let v=t.journal.filter(m=>m.montre&&!m.rate),f=v.filter(m=>m.montre.cote===m.cote).length;Z("detail").innerHTML+=`<tr><td>Caméra et montre d'accord</td><td>${f} / ${v.length}</td></tr><tr><td>Vus par la caméra seule</td><td>${t.journal.filter(m=>!m.rate&&!m.montre).length}</td></tr><tr><td>Vus par la montre seule</td><td>${t.journal.filter(m=>m.rate&&m.montre).length+l.length}</td></tr>`}let u=[];e.length>=5?(Math.abs(i)>.05&&u.push(i<0?"Tu pars trop tôt : attends d’entendre le rebond avant de lancer le bras.":"Tu pars trop tard : prépare la raquette dès que le robot lance."),s>.08&&u.push("Ton moment de frappe change beaucoup : garde le même rythme, lancer, rebond, frappe."),u.length||u.push("Timing juste et régulier. Essaie une vitesse au-dessus.")):u.push("Pas assez de frappes pour juger. Refais une série."),Z("conseils").innerHTML=u.map(v=>`<li>${v}</li>`).join(""),Vn.robot={lieu:t.lieu,vitesse:t.vitesse,retard_utilise:t.retard,film:!!fr.r,balles:t.journal.map(v=>[v.attendu,v.cote,v.dt==null?null:Math.round(v.dt*1e3),v.vitesse?+v.vitesse.toFixed(1):null,v.reglage||0,v.place==null?null:+v.place.toFixed(2),v.montre?[v.montre.cote,v.montre.rot,Math.round((v.montre.t-v.tc-(v.dt||0))*1e3)]:null,v.a==null?null:[+v.de.toFixed(2),+v.a.toFixed(2)]]),distance:t.ecartBalle,suivi:qe?.pieds?"pieds":"hanches",place_m:qe?.place?+qe.place.toFixed(2):null,depart_m:+Qr.toFixed(2),montre_en_trop:l.map(v=>v.cote),depl:t.N.gain*2};let d=fr.t0,p=await fr.arrete(),_=Z("film");He===t&&(Z("balles").innerHTML=`<tr><th>Balle</th><th>${c?"Caméra":"Geste"}</th>${c?"<th>Montre</th>":""}<th>Moment</th><th>Placement</th><th>Ton pas</th>${p?"<th>Vidéo</th>":""}</tr>`+t.journal.map((v,f)=>`<tr><td>${f+1}</td><td>${v.rate?"manquée":v.cote==="cd"?"coup droit":"revers"}</td>${c?`<td>${v.montre?h[v.montre.cote]:"rien vu"}</td>`:""}<td>${v.reglage?"réglage":v.dt==null?"-":Math.abs(v.dt)<=.07?"bon":a(v.dt)}</td><td>${ym(v.place)||"-"}</td><td>${TE(v)}</td>${p?`<td><button data-t="${(v.tc-d).toFixed(2)}">Revoir</button></td>`:""}</tr>`).join(""),p&&(Z("revoir").hidden=!1,_.src&&URL.revokeObjectURL(_.src),_.src=URL.createObjectURL(p),Pl=0,_.onloadedmetadata=()=>{_.duration===1/0?(_.currentTime=1e7,_.ontimeupdate=()=>{_.ontimeupdate=Nx,_.currentTime=0}):_.ontimeupdate=Nx}))}var Nx=()=>{let t=Z("film");Pl&&t.currentTime>=Pl&&(t.pause(),Pl=0)};Z("balles").onclick=t=>{let e=t.target.closest("[data-t]");if(!e)return;let n=Z("film"),i=+e.dataset.t;n.currentTime=Math.max(0,i-1.3),Pl=i+.9,n.playbackRate=.25,n.play(),n.scrollIntoView({block:"center"})};document.querySelectorAll("[data-v]").forEach(t=>t.onclick=()=>{Z("film").playbackRate=+t.dataset.v,Z("film").play()});Z("sauve").onclick=()=>{let t=document.createElement("a");t.href=Z("film").src,t.download=`tennis-robot-${new Date(ea).toISOString().slice(0,16).replace(/[T:]/g,"-")}.${fr.ext}`,t.click()};function AE(t){let e=Z("points"),n=e.getContext("2d"),i=Z("video");if(e.width!==i.videoWidth&&(e.width=i.videoWidth,e.height=i.videoHeight),n.clearRect(0,0,e.width,e.height),!t)return;n.lineWidth=6,n.lineCap="round",n.strokeStyle="#ffd21f";let s=(f,m)=>({x:(t[f].x+t[m].x)/2,y:(t[f].y+t[m].y)/2}),r=(f,m)=>Math.min(t[f].visibility??1,t[m].visibility??1)>.4,a=_e.main>0?[12,14,16]:[11,13,15],o=f=>{n.beginPath(),f.forEach((m,M)=>n[M?"lineTo":"moveTo"](m.x*e.width,m.y*e.height)),n.stroke()};o([t[0],s(11,12),s(23,24),...r(27,28)?[s(27,28)]:r(25,26)?[s(25,26)]:[]]),o(a.map(f=>t[f]));let l=_e.main>0,c=t[l?16:15],h=t[l?14:13],u=mi(),d=e.width,p=e.height,_=(qe?.buste||0)*p,v=Hx(u);if(_){let f,m,M;v?(f=v.bx-v.mx,m=v.by-v.my,M=Math.hypot(f,m)):(f=-(Ui.dir?.x??0),m=-(Ui.dir?.y??1),M=_*1.3);let E=Math.hypot(f,m)||1;f/=E,m/=E,M=Math.max(_*.5,Math.min(_*1.6,M));let w=c.x*d,A=c.y*p;n.save(),n.strokeStyle=v?"#2fe06b":"#ff9a2e",v||n.setLineDash([12,12]),n.beginPath(),n.moveTo(w,A),n.lineTo(w+f*M*.55,A+m*M*.55),n.stroke(),n.beginPath(),n.ellipse(w+f*M*.78,A+m*M*.78,M*.23,M*.18,Math.atan2(m,f),0,7),n.stroke(),n.restore()}n.fillStyle="#e5342c",n.beginPath(),n.arc(c.x*e.width,c.y*e.height,12,0,7),n.fill()}var Ll=Z("regle"),Fx=Ll.querySelectorAll(".bord"),RE=Ll.querySelectorAll(".but");function CE(){let t=He?.mode==="robot"&&!ei&&!!qe?.place;if(Ll.hidden=!t,Z("hud").classList.toggle("regle",t),!t)return;let e=_e.depl,n=He.pas*.5,i=Math.max(1,ed()+.4),s=h=>Math.max(0,Math.min(100,50+h/i*50)),r=s(-qe.place-Qr),a=s(qe.place-Qr);Fx[0].style.cssText=`left:0;width:${r}%`,Fx[1].style.cssText=`left:${a}%;right:0`;let o=null;RE.forEach((h,u)=>{let d=He.phase==="versJoueur"?He.zones?.[u]:void 0;if(h.hidden=d===void 0,h.hidden)return;let p=Math.abs(d/e-n)<.35/e;h.style.cssText=`left:${s((d-.35)/e)}%;width:${s((d+.35)/e)-s((d-.35)/e)}%`,h.classList.toggle("ok",p),He.zones.length===1&&(o=p?0:d/e-n)}),Ll.querySelector("b").style.left=s(n)+"%";let l=o===0?"Bien placé":o?`Encore ${lo(Math.max(.05,Math.abs(o)))} à ${o>0?"droite":"gauche"}`:Math.abs(n)<.08?"Au centre":`Tu es à ${lo(Math.abs(n))} à ${n>0?"droite":"gauche"} du centre`,c=Ll.querySelector("span");c.textContent!==l&&(c.textContent=l)}function Wx(){requestAnimationFrame(Wx);let t=mi(),e=Math.min(.1,t-Rx);if(Rx=t,Jt==="jeu"&&He){if(!ei&&!an&&!qe.complet&&(Qu+=e,Qu>2.5&&ad(!0)),!an){He.tick(t),t>=co&&(co=1e18,na(1150,.07,.3,"sine")),t>=Dl&&(Dl=1e18,na(520,.13,.9,"triangle",.5));let n=He.phase==="versJoueur"&&He.N.gain?He.besoin:0;Z("pas").textContent=Math.abs(n)>.45?n>0?"Un pas à droite ▶":"◀ Un pas à gauche":""}CE(),t>Bx&&(Z("msg").textContent=""),Z("fps").textContent=ei?"":`${Math.round(fn.fps)} images/s`}Jt==="place"&&ME(t),Jt==="enreg"&&!document.hidden&&Fi?.tick(t),!((Jt==="place"||Jt==="enreg")&&t-Lx<.25)&&(Lx=t,Ui.image(He,an?an.t:t,e,_e.main),Jt==="jeu"&&He&&fr.image(t,He.mode==="robot"?`Balle ${He.st.lances} / ${He.balles}`:"",Z("retour").textContent))}window.__tennis={amazfit:Nl,raq:Sn,get enr(){return Fi},get seance(){return Vn},get partie(){return He},get geste(){return qe},cam:fn,opt:_e};sd();pr("menu");Wx();})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
