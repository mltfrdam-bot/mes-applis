(()=>{var Nl={facile:{nom:"Facile",vol:[1.35,1.6],fenetre:.32,pas:0,gain:0,course:2.6,faute:.16,effets:.1,faible:0,large:1.8,aide:!0},moyen:{nom:"Moyen",vol:[1.05,1.35],fenetre:.24,pas:.7,gain:1.6,course:3.5,faute:.1,effets:.35,faible:.25,large:2.8,aide:!0},avance:{nom:"Avancé",vol:[.78,1.1],fenetre:.17,pas:1.1,gain:2.2,course:4.5,faute:.05,effets:.6,faible:.5,large:3.6,aide:!1}},Nx={plat:9.8,lift:13,slice:7.6},Fx={plat:[.74,.74],lift:[.8,.8],slice:[.55,.66]},ii=(t,e,n)=>Math.max(e,Math.min(n,t));function Ll(t,e,n,i,s,r,a=!1){let o=Nx[s],[l,c]=Fx[s],h=.04,u;for(let S=0;S<30;S++){u=(h-t.y+.5*o*i*i)/i;let A=i*(0-t.z)/(n-t.z),w=t.y+u*A-.5*o*A*A;if(a||w>.914+.15)break;i*=1.04}let d=(e-t.x)/i,p=(n-t.z)/i,_=-t.z/p,v=Math.min(5.2,-(u-o*i)*l),f=2*v/9.8,g={t0:r,T:i,T2:f,effet:s,filet:a,tn:_,p0:t,bx:e,bz:n,kmh:Math.hypot(d,p)*3.6,vz:p};return g.pos=S=>{let A=Math.max(0,S-r);if(a&&A>_){let w=A-_;return{x:t.x+d*_,y:Math.max(h,.6-4.9*w*w),z:-Math.sign(p)*Math.min(.5,.15+w*.5)}}return a?{x:t.x+d*A,y:t.y+(.6-t.y)*(A/_)+1.2*(A/_)*(1-A/_),z:t.z+p*A}:A<=i?{x:t.x+d*A,y:t.y+u*A-.5*o*A*A,z:t.z+p*A}:(A-=i,{x:e+d*c*A,y:Math.max(h,h+v*A-4.9*A*A),z:n+p*c*A})},g.tPlan=S=>r+i+(S-n)/(p*c),g}function Ux(t,e){let n=t.t0;return{...t,T:t.T/e,T2:t.T2/e,tn:t.tn/e,pos:i=>t.pos(n+(i-n)*e),tPlan:i=>n+(t.tPlan(i)-n)/e}}var Ox={ralenti:.6,lent:.8,normal:1},lo=-7,Dl=class{constructor({niveau:e="moyen",mode:n="match",jeux:i=3,main:s=1,retard:r={cd:.1,rv:.1},balles:a=20,echelle:o=null,lieu:l="milieu",vitesse:c="lent",autoRetard:h=!1,rnd:u=Math.random,evt:d=()=>{}}){Object.assign(this,{mode:n,jeux:i,main:s,retard:r,balles:a,echelle:o,lieu:l,vitesse:c,autoRetard:h,rnd:u,evt:d}),this.cle=e,this.N={...Nl[e]},n==="reglage"&&Object.assign(this.N,{vol:[1.4,1.4],fenetre:.75,pas:0,gain:0,effets:0,large:1,aide:!0}),n==="robot"&&Object.assign(this.N,{fenetre:.5,pas:0,gain:.5,effets:0,aide:!0}),this.journal=[],this.phase="attente",this.tPhase=null,this.balle=null,this.pts=[0,0],this.jx=[0,0],this.fini=null,this.adv={x:0,de:0,vers:0,t0:0,t1:1},this.autoX=0,this.auto={de:0,vers:0,t0:0,t1:1},this.pas=0,this.st={cd:Cm(),rv:Cm(),echange:0,echangeMax:0,lances:0,avant:0,coups:[]},this.ecarts={cd:[],rv:[]}}get xJ(){return ii(this.autoX+ii(this.pas*this.N.gain,-2,2),-5,5)}al(e,n){return e+(n-e)*this.rnd()}signe(e){return(e==="cd"?1:-1)*this.main}tick(e){this.fini||(this.t=e,this.tPhase===null&&(this.tPhase=e+1.5),this.adv.x=Im(this.adv,e),this.autoX=Im(this.auto,e),this.phase==="attente"&&e>=this.tPhase?this.engage(e):this.phase==="versJoueur"&&e>this.tc+this.N.fenetre+this.retard[this.cote]+.12?this.rate(e):this.phase==="versAdv"&&e>=this.tc?this.tourAdv(e):this.phase==="finPoint"&&e>=this.tPhase&&this.conclut(e))}choixCote(){if(this.mode==="robot")return this.lieu==="rv"?"rv":"cd";if(this.mode==="cd"||this.mode==="rv")return this.mode;if(this.mode==="alterne"||this.mode==="reglage")return this.st.lances%2?"rv":"cd";let e=i=>{let s=this.st[i];return s.n>2?s.ok/s.n:.7},n=e("cd")<e("rv")?"cd":"rv";return this.rnd()<this.N.faible?n:this.rnd()<.5?"cd":"rv"}engage(e){if(this.mode==="robot")return this.lance(e);this.st.echange=0,this.adv.de=this.adv.vers=this.adv.x,this.versJoueur(e,{x:this.adv.x+.4,y:1.1,z:-11.6},!0)}lance(e){this.cote=this.choixCote(),this.st.lances++,this.hors=null,this.besoin=0;let n=this.lieu==="milieu"?0:this.signe(this.cote)*.8,i=7.4,s=(i-lo)/(11.3-lo);this.balle=Ux(Ll({x:0,y:1,z:lo},n*s,i,1.15,"plat",e),Ox[this.vitesse]),this.tc=this.balle.tPlan(11.3),this.contact=this.balle.pos(this.tc),this.phase="versJoueur",this.evt("frappeAdv",{effet:"plat",robot:!0})}versJoueur(e,n,i){let s=this.N,r=this.cote=this.choixCote(),a=this.signe(r);this.st.lances++,this.hors=null;let o=ii(a*this.al(-.3,s.large),-3.7,3.7),l=this.rnd()<s.effets?this.rnd()<.6?"lift":"slice":"plat",c=this.al(...s.vol);i&&(c=Math.max(c,s.vol[1])),l==="slice"&&(c*=1.15);let h=this.al(7,9.3),u=(h-n.z)/(11.3-n.z);this.balle=Ll(n,n.x+(o-n.x)*u,h,c,l,e),this.tc=this.balle.tPlan(11.3),this.contact=this.balle.pos(this.tc);let d=this.contact.x-a*.8,p=a*s.pas*(s.pas?this.al(.4,1):0);this.besoin=p,this.auto={de:this.autoX,vers:d-p,t0:e+.1,t1:e+.1+(this.tc-e)*.65},this.adv.de=this.adv.x,this.adv.vers=this.al(-.5,.5),this.adv.t0=e+.25,this.adv.t1=e+.25+Math.max(.3,Math.abs(this.adv.vers-this.adv.x)/s.course),this.phase="versJoueur",this.evt("frappeAdv",{effet:l,engagement:i})}frappe(e,n){if(this.phase!=="versJoueur")return!1;this.mode==="robot"&&this.lieu==="milieu"&&(this.cote=e.cote);let i=this.N,s=e.t-this.tc,r=0;if(this.autoRetard&&Math.abs(s)<.5){let F=this.ecarts.cd;F.push(s),r=F.length;let L=ii(vr(F),-.1,.4);this.retard={cd:L,rv:L},F.length>=5&&(this.autoRetard=!1,this.evt("retard",this.retard))}let a=s-this.retard[e.cote];if(Math.abs(a)>i.fenetre)return a<0&&a>-.7&&(this.tropTot=!0),(this.hors==null||Math.abs(a)<Math.abs(this.hors))&&(this.hors=a),!1;let o=this.st[this.cote],l=e.cote===this.cote;o.n++,o.v.push(e.vitesse),this.tropTot=!1,this.mode==="reglage"&&l&&this.ecarts[e.cote].push(s);let c=this.mode==="robot"?0:Math.abs(this.xJ+this.signe(this.cote)*.8-this.contact.x),h=1-Math.abs(a)/i.fenetre,u=ii(1-(c-.45)/1.3,0,1),d=(.25+.75*Math.sqrt(h))*(.35+.65*u)*(l?1:.5);o.dt.push(a);let p=e.montee>.35?"lift":e.montee<-.3?"slice":"plat",_=this.echelle?.[e.cote],v=ii(_?.1+.8*(e.vitesse-_[0])/(_[1]-_[0]):(e.vitesse-4)/14,0,1),f=a/i.fenetre*4.5*this.signe(e.cote)+this.al(-1,1)*(1-d)*1.5,g=1.5-.65*v-.1*d+(p==="slice"?.15:0),S=-ii(this.al(7.2,9.6)+(v>.6&&p==="plat"?this.al(0,2.6)*v:0)+(1-d)*this.al(-3,2.5),3.5,14);this.journal.push({tc:this.tc,cote:e.cote,attendu:this.cote,dt:a,vitesse:e.vitesse,effet:p,reglage:r});let A=this.mode==="robot"||this.cle==="facile"||this.mode==="reglage",w=this.rnd()<(A?.1:.45)*(1-d)*(p==="lift"?.6:1);A&&(f=ii(f,-3.6,3.6),S=Math.max(S,-11));let T=this.balle.pos(Math.max(n,this.tc));T.y=ii(T.y,.5,1.4),T.z=11.3,this.balle=Ll(T,f,S,g,p,n,w);let x=!w&&Math.abs(f)<=4.115+.03&&S>=-11.885-.03;if(this.st.coups.push([this.cote,e.cote,Math.round(a*1e3),+c.toFixed(1),+e.vitesse.toFixed(1),w?"filet":x?"bon":Math.abs(f)>4.115+.03?"large":"long"]),this.hors=null,x&&(o.ok++,this.st.echange++,this.st.echangeMax=Math.max(this.st.echangeMax,this.st.echange)),o[p]++,this.auto={de:this.autoX,vers:0,t0:n+.1,t1:n+1},this.besoin=0,this.evt("frappeJoueur",{reglage:r,dt:a,q:d,effet:p,bon:x,filet:w,bonCote:l,cote:e.cote,attendu:this.cote,ecart:c,vitesse:e.vitesse,kmh:this.balle.kmh}),!x)return this.point(1,w?"Filet":"Dehors",n+(w?this.balle.tn+.5:this.balle.T+.2)),!0;let m=this.balle.tPlan(-11.6),b=this.balle.pos(m).x,C=m-n-.28,R=Math.abs(b-.4-this.adv.x);this.pression=R/Math.max(.05,C*i.course),this.tc=m,this.contact=this.balle.pos(m);let N=Math.min(1,1/this.pression);return this.adv.de=this.adv.x,this.adv.vers=this.adv.x+(b-.4-this.adv.x)*N,this.adv.t0=n+.28,this.adv.t1=Math.max(n+.5,this.adv.t0+Math.min(C,R/i.course)),this.phase="versAdv",!0}tourAdv(e){if(this.mode!=="match"){this.point(0,"Bien",e+.3,!0);return}if(this.pression>1){this.st.avant++,this.point(0,"Point gagnant !",e+.8);return}let n={x:this.contact.x,y:ii(this.contact.y,.6,1.5),z:-11.6};if(this.rnd()<this.N.faute+Math.max(0,this.pression-.6)*.8){let i=this.rnd()<.5;this.balle=Ll(n,this.al(-3,3),i?8:13.2,1.1,"plat",e,i),this.evt("frappeAdv",{effet:"plat"}),this.point(0,i?"Filet de l'adversaire":"Dehors, ta balle",e+(i?this.balle.tn+.5:this.balle.T+.15));return}this.versJoueur(e,n,!1)}rate(e){let n=this.st[this.cote];n.n++,n.rates++,this.st.coups.push([this.cote,null,this.hors==null?null:Math.round(this.hors*1e3),null,null,this.hors==null?"non vu":this.hors<0?"trop tot":"trop tard"]),this.journal.push({tc:this.tc,cote:null,attendu:this.cote,dt:this.hors,rate:!0}),this.hors=null,this.evt("rate",{tropTot:!!this.tropTot}),this.point(1,this.tropTot?"Trop tôt":"Balle manquée",e+.5),this.tropTot=!1}point(e,n,i,s){this.phase="finPoint",this.tPhase=i,this.res={qui:e,texte:n,muet:s}}conclut(e){let{qui:n,texte:i,muet:s}=this.res;this.balle=null,this.besoin=0,this.auto={de:this.autoX,vers:0,t0:e,t1:e+.8};let r=i,a=2.2;if(this.mode==="match"){let o=this.pts;o[n]++,o[n]>=4&&o[n]-o[1-n]>=2&&(this.jx[n]++,this.pts=[0,0],a=3.2,this.jx[n]>=this.jeux&&(this.fini=n===0?"gagne":"perdu"))}else a=this.mode==="robot"?1.6:this.mode==="reglage"?1.2:{facile:1.4,moyen:1,avance:.6}[this.cle],this.st.lances>=this.balles&&(this.fini="termine");this.phase="attente",this.tPhase=e+a,this.evt("point",{qui:n,texte:r,muet:s,jeu:this.mode==="match"&&!this.pts[0]&&!this.pts[1]}),this.fini&&this.evt("fin",{resultat:this.fini})}score(){let[e,n]=this.pts,i=["0","15","30","40"];return e>=3&&n>=3?e===n?["40","40"]:e>n?["Av.","40"]:["40","Av."]:[i[e],i[n]]}decale(e){for(let n of[this.adv,this.auto])n.t0+=e,n.t1+=e;if(this.tPhase!==null&&(this.tPhase+=e),this.tc&&(this.tc+=e),this.balle){let n=this.balle.pos;this.balle={...this.balle,pos:i=>n(i-e)}}}},Cm=()=>({n:0,ok:0,rates:0,plat:0,lift:0,slice:0,dt:[],v:[]}),Im=(t,e)=>{let n=ii((e-t.t0)/Math.max(.01,t.t1-t.t0),0,1);return t.de+(t.vers-t.de)*n*(2-n)},vr=t=>{if(!t.length)return null;let e=[...t].sort((n,i)=>n-i);return e[e.length>>1]};function Pm(t,e){let n=[],i=Nl[e].fenetre;for(let[a,o]of[["cd","Coup droit"],["rv","Revers"]]){let l=t[a],c=vr(l.dt);l.n<5||(c<-i*.3?n.push(`${o} : tu frappes trop tôt, laisse venir la balle.`):c>i*.3&&n.push(`${o} : tu frappes en retard, prépare la raquette dès que l'adversaire touche la balle.`),l.rates>l.n*.35&&n.push(`${o} : beaucoup de balles manquées, fais un geste plus ample et plus franc.`),l.lift<l.dt.length*.25&&l.ok<l.n*.6&&l.dt.length>4&&n.push(`${o} : termine le geste plus haut pour lifter, tu feras moins de fautes.`))}let s=t.cd,r=t.rv;return s.n>=5&&r.n>=5&&Math.abs(s.ok/s.n-r.ok/r.n)>.15&&n.push(`À travailler en priorité : le ${s.ok/s.n<r.ok/r.n?"coup droit":"revers"}.`),n.length?n:["Pas de défaut net sur cette séance. Essaie le niveau au-dessus ou une séance plus longue."]}var ea=class{constructor({main:e=1,seuil:n=3}={}){this.main=e,this.seuil=n,this.h=[],this.buste=0,this.dernier=-1e9,this.enCours=null,this.leve=0,this.hautVu=-1e9,this.pos=null}ajoute(e,n,i){let s=x=>e[x].visibility??1,r=Lm(e[11],e[12]),a=Lm(e[23],e[24]),o=Math.hypot((r.x-a.x)*n,r.y-a.y);if(this.complet=Math.min(s(11),s(12),s(23),s(24))>.5&&o>.08&&a.y<1,!this.complet)return this.h.length=0,this.enCours=null,i-this.hautVu>.35&&(this.leve=0),null;this.buste=this.buste?this.buste+(o-this.buste)*.05:o;let l=this.buste,c=e[this.main>0?16:15],h=-(c.x-a.x)*n/l*this.main,u=-(c.y-r.y)/l;this.nez=e[0].y,this.pos={corps:-(a.x-.5)*n/l*.5,mx:h*this.main,my:u,dx:0,dy:1};let d=e[this.main>0?14:13];s(this.main>0?14:13)>.3&&(this.pos.dx=-(c.x-d.x)*n/l,this.pos.dy=-(c.y-d.y)/l);let p=e[0];Math.min(e[15].y,e[16].y)<p.y-.05*l?(this.hautVu=i,this.leve||=i):i-this.hautVu>.35&&(this.leve=0);let v=this.h;for(v.length&&i-v[v.length-1].t>.25&&(v.length=0,this.enCours=null),v.push({t:i,x:h,y:u});v.length>1&&i-v[0].t>.5;)v.shift();if(v.length<3)return this.v=0,null;let f=Bx(v,i-.1),g=(h-f.x)/(i-f.t),S=(u-f.y)/(i-f.t),A=this.v=Math.hypot(g,S);if(this.enCours){let x=this.enCours,m=x.cote==="cd"?-1:1;return A>x.v&&(x.v=A),(h-x.xf)*m>0&&(x.xf=h,x.yf=u),A<x.v*.8||i-x.debut>.13?Math.abs(x.xf-x.x0)<.55?(g*m<this.seuil*.4&&(this.enCours=null),null):x.yf<-.35&&x.y0<-.1?(i-x.debut>.4&&(this.enCours=null),null):(this.enCours=null,this.dernier=i,this.dernierCote=x.cote,{t:kx(v,x.cote==="cd"?.3:.1,m)??(i+f.t)/2,cote:x.cote,vitesse:x.v,montee:Math.max(-1.5,Math.min(1.5,(x.yf-x.y0)/Math.max(.3,Math.abs(x.xf-x.x0))))}):null}if(Math.abs(g)<this.seuil*(S<0?1.7:1))return null;let w=g<0?"cd":"rv",T=v.reduce((x,m)=>(w==="cd"?m.x>=x.x:m.x<=x.x)?m:x,v[0]);return(w==="cd"?T.x<.3:T.x>-.1)||i-this.dernier<(w===this.dernierCote?.35:.8)||(this.enCours={cote:w,debut:i,v:A,x0:T.x,y0:T.y,xf:h,yf:u}),null}};function Bx(t,e){let n=t.length-2;for(;n>0&&t[n].t>e;)n--;let i=t[n],s=t[n+1],r=Math.max(0,Math.min(.9,(e-i.t)/(s.t-i.t)));return{t:i.t+(s.t-i.t)*r,x:i.x+(s.x-i.x)*r,y:i.y+(s.y-i.y)*r}}function kx(t,e,n){for(let i=t.length-1;i>0;i--){let s=t[i-1],r=t[i];if((s.x-e)*n<=0&&(r.x-e)*n>0)return s.t+(r.t-s.t)*(e-s.x)/(r.x-s.x)}return null}var Lm=(t,e)=>({x:(t.x+e.x)/2,y:(t.y+e.y)/2});var o0=0,Dd=1,l0=2;var Go=1,c0=2,Ea=3,js=0,En=1,Dn=2,wr=0,Aa=1,Nd=2,Fd=3,Ud=4,h0=5;var Tr=100,u0=101,d0=102,f0=103,p0=104,m0=200,g0=201,_0=202,v0=203,Od=204,Bd=205,x0=206,y0=207,M0=208,S0=209,b0=210,w0=211,T0=212,E0=213,A0=214,cc=0,hc=1,uc=2,ga=3,dc=4,fc=5,pc=6,mc=7,kc=0,R0=1,C0=2,qi=0,kd=1,zd=2,Gd=3,Vd=4,Hd=5,Wd=6,Xd=7;var $d=300,ys=301,Js=302,Vo=303,Ho=304,_a=1e3,zi=1001,gc=1002,Dt=1003,zc=1004;var qd=1005;var bn=1006,I0=1007;var Er=1008;var Nn=1009,Yd=1010,jd=1011,Ra=1012,Gc=1013,wi=1014,Yn=1015,Ti=1016,Vc=1017,Hc=1018,Ar=1020,Jd=35902,Zd=35899,Kd=1021,Qd=1022,Ei=1023,Vi=1026,Yi=1027,Wc=1028,Xc=1029,Zs=1030,$c=1031;var qc=1033,Wo=33776,Xo=33777,$o=33778,qo=33779,Yc=35840,jc=35841,Jc=35842,Zc=35843,Kc=36196,Qc=37492,eh=37496,th=37488,nh=37489,Yo=37490,ih=37491,sh=37808,rh=37809,ah=37810,oh=37811,lh=37812,ch=37813,hh=37814,uh=37815,dh=37816,fh=37817,ph=37818,mh=37819,gh=37820,_h=37821,vh=36492,xh=36494,yh=36495,Mh=36283,Sh=36284,jo=36285,bh=36286;var go=2300,_c=2301,oc=2302,Ed=2303,Ad=2400,Rd=2401,Cd=2402;var P0=3200;var wh=0,L0=1,Ms="",Wn="srgb",_o="srgb-linear",vo="linear",mt="srgb";var lc=7680;var D0=519,N0=512,F0=513,U0=514,ef=515,O0=516,B0=517,tf=518,nf=519,k0=35044;var sf="300 es",ri=2e3,va=2001;function zx(t){for(let e=t.length-1;e>=0;--e)if(t[e]>=65535)return!0;return!1}var Gx={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Gx.Float16Array=Float16Array);function Vx(t){return ArrayBuffer.isView(t)&&!(t instanceof DataView)}function xo(t){return document.createElementNS("http://www.w3.org/1999/xhtml",t)}function z0(){let t=xo("canvas");return t.style.display="block",t}var Dm={},xa=null;function rf(...t){let e="THREE."+t.shift();xa?xa("log",e,...t):console.log(e,...t)}function G0(t){let e=t[0];if(typeof e=="string"&&e.startsWith("TSL:")){let n=t[1];n&&n.isStackTrace?t[0]+=" "+n.getLocation():t[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return t}function Ve(...t){t=G0(t);let e="THREE."+t.shift();if(xa)xa("warn",e,...t);else{let n=t[0];n&&n.isStackTrace?console.warn(n.getError(e)):console.warn(e,...t)}}function ze(...t){t=G0(t);let e="THREE."+t.shift();if(xa)xa("error",e,...t);else{let n=t[0];n&&n.isStackTrace?console.error(n.getError(e)):console.error(e,...t)}}function Gi(...t){let e=t.join(" ");e in Dm||(Dm[e]=!0,Ve(...t))}function V0(t,e,n){return new Promise(function(i,s){function r(){switch(t.clientWaitSync(e,t.SYNC_FLUSH_COMMANDS_BIT,0)){case t.WAIT_FAILED:s();break;case t.TIMEOUT_EXPIRED:setTimeout(r,n);break;default:i()}}setTimeout(r,n)})}var H0={[cc]:cc,[uc]:pc,[dc]:dc,[ga]:fc,[hc]:hc,[pc]:uc,[mc]:mc,[fc]:ga},Hi=class{addEventListener(e,n){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(n)===-1&&i[e].push(n)}hasEventListener(e,n){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(n)!==-1}removeEventListener(e,n){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(n);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let n=this._listeners;if(n===void 0)return;let i=n[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},pn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var nd=Math.PI/180,vc=180/Math.PI;function Jo(){let t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(pn[t&255]+pn[t>>8&255]+pn[t>>16&255]+pn[t>>24&255]+"-"+pn[e&255]+pn[e>>8&255]+"-"+pn[e>>16&15|64]+pn[e>>24&255]+"-"+pn[n&63|128]+pn[n>>8&255]+"-"+pn[n>>16&255]+pn[n>>24&255]+pn[i&255]+pn[i>>8&255]+pn[i>>16&255]+pn[i>>24&255]).toLowerCase()}function rt(t,e,n){return Math.max(e,Math.min(n,t))}function Hx(t,e){return(t%e+e)%e}function id(t,e,n){return(1-n)*t+n*e}function Th(t){return Math.pow(2,Math.floor(Math.log2(t)))}function af(t){switch(t.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Wx(t,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return t;let n=af(e);if(n===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(t/n,-1)}function Xx(t,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return t;let n=af(e);if(n===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(t*n)}var Ye=class{static{this.prototype.isVector2=!0}constructor(e=0,n=0){this.x=e,this.y=n}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,n){return this.x=e,this.y=n,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,n){switch(e){case 0:this.x=n;break;case 1:this.y=n;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,n){return this.x=e.x+n.x,this.y=e.y+n.y,this}addScaledVector(e,n){return this.x+=e.x*n,this.y+=e.y*n,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,n){return this.x=e.x-n.x,this.y=e.y-n.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let n=this.x,i=this.y,s=e.elements;return this.x=s[0]*n+s[3]*i+s[6],this.y=s[1]*n+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,n){return this.x=rt(this.x,e.x,n.x),this.y=rt(this.y,e.y,n.y),this}clampScalar(e,n){return this.x=rt(this.x,e,n),this.y=rt(this.y,e,n),this}clampLength(e,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(rt(i,e,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let n=Math.sqrt(this.lengthSq()*e.lengthSq());if(n===0)return Math.PI/2;let i=this.dot(e)/n;return Math.acos(rt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let n=this.x-e.x,i=this.y-e.y;return n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,n){return this.x+=(e.x-this.x)*n,this.y+=(e.y-this.y)*n,this}lerpVectors(e,n,i){return this.x=e.x+(n.x-e.x)*i,this.y=e.y+(n.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,n=0){return this.x=e[n],this.y=e[n+1],this}toArray(e=[],n=0){return e[n]=this.x,e[n+1]=this.y,e}fromBufferAttribute(e,n){return this.x=e.getX(n),this.y=e.getY(n),this}rotateAround(e,n){let i=Math.cos(n),s=Math.sin(n),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Wi=class{constructor(e=0,n=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=n,this._z=i,this._w=s}static slerpFlat(e,n,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],d=r[a+0],p=r[a+1],_=r[a+2],v=r[a+3];if(u!==v||l!==d||c!==p||h!==_){let f=l*d+c*p+h*_+u*v;f<0&&(d=-d,p=-p,_=-_,v=-v,f=-f);let g=1-o;if(f<.9995){let S=Math.acos(f),A=Math.sin(S);g=Math.sin(g*S)/A,o=Math.sin(o*S)/A,l=l*g+d*o,c=c*g+p*o,h=h*g+_*o,u=u*g+v*o}else{l=l*g+d*o,c=c*g+p*o,h=h*g+_*o,u=u*g+v*o;let S=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=S,c*=S,h*=S,u*=S}}e[n]=l,e[n+1]=c,e[n+2]=h,e[n+3]=u}static multiplyQuaternionsFlat(e,n,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[a],d=r[a+1],p=r[a+2],_=r[a+3];return e[n]=o*_+h*u+l*p-c*d,e[n+1]=l*_+h*d+c*u-o*p,e[n+2]=c*_+h*p+o*d-l*u,e[n+3]=h*_-o*u-l*d-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,n,i,s){return this._x=e,this._y=n,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,n=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),u=o(r/2),d=l(i/2),p=l(s/2),_=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*p*_,this._y=c*p*u-d*h*_,this._z=c*h*_+d*p*u,this._w=c*h*u-d*p*_;break;case"YXZ":this._x=d*h*u+c*p*_,this._y=c*p*u-d*h*_,this._z=c*h*_-d*p*u,this._w=c*h*u+d*p*_;break;case"ZXY":this._x=d*h*u-c*p*_,this._y=c*p*u+d*h*_,this._z=c*h*_+d*p*u,this._w=c*h*u-d*p*_;break;case"ZYX":this._x=d*h*u-c*p*_,this._y=c*p*u+d*h*_,this._z=c*h*_-d*p*u,this._w=c*h*u+d*p*_;break;case"YZX":this._x=d*h*u+c*p*_,this._y=c*p*u+d*h*_,this._z=c*h*_-d*p*u,this._w=c*h*u-d*p*_;break;case"XZY":this._x=d*h*u-c*p*_,this._y=c*p*u-d*h*_,this._z=c*h*_+d*p*u,this._w=c*h*u+d*p*_;break;default:Ve("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return n===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,n){let i=n/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let n=e.elements,i=n[0],s=n[4],r=n[8],a=n[1],o=n[5],l=n[9],c=n[2],h=n[6],u=n[10],d=i+o+u;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(i>o&&i>u){let p=2*Math.sqrt(1+i-o-u);this._w=(h-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>u){let p=2*Math.sqrt(1+o-i-u);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+u-i-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,n){let i=e.dot(n)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*n.z-e.z*n.y,this._y=e.z*n.x-e.x*n.z,this._z=e.x*n.y-e.y*n.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(rt(this.dot(e),-1,1)))}rotateTowards(e,n){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,n/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,n){let i=e._x,s=e._y,r=e._z,a=e._w,o=n._x,l=n._y,c=n._z,h=n._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,n){let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-n;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,n=Math.sin(n*c)/h,this._x=this._x*l+i*n,this._y=this._y*l+s*n,this._z=this._z*l+r*n,this._w=this._w*l+a*n,this._onChangeCallback()}else this._x=this._x*l+i*n,this._y=this._y*l+s*n,this._z=this._z*l+r*n,this._w=this._w*l+a*n,this.normalize();return this}slerpQuaternions(e,n,i){return this.copy(e).slerp(n,i)}random(){let e=2*Math.PI*Math.random(),n=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(n),r*Math.cos(n))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,n=0){return this._x=e[n],this._y=e[n+1],this._z=e[n+2],this._w=e[n+3],this._onChangeCallback(),this}toArray(e=[],n=0){return e[n]=this._x,e[n+1]=this._y,e[n+2]=this._z,e[n+3]=this._w,e}fromBufferAttribute(e,n){return this._x=e.getX(n),this._y=e.getY(n),this._z=e.getZ(n),this._w=e.getW(n),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},z=class{static{this.prototype.isVector3=!0}constructor(e=0,n=0,i=0){this.x=e,this.y=n,this.z=i}set(e,n,i){return i===void 0&&(i=this.z),this.x=e,this.y=n,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,n){switch(e){case 0:this.x=n;break;case 1:this.y=n;break;case 2:this.z=n;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,n){return this.x=e.x+n.x,this.y=e.y+n.y,this.z=e.z+n.z,this}addScaledVector(e,n){return this.x+=e.x*n,this.y+=e.y*n,this.z+=e.z*n,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,n){return this.x=e.x-n.x,this.y=e.y-n.y,this.z=e.z-n.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,n){return this.x=e.x*n.x,this.y=e.y*n.y,this.z=e.z*n.z,this}applyEuler(e){return this.applyQuaternion(Nm.setFromEuler(e))}applyAxisAngle(e,n){return this.applyQuaternion(Nm.setFromAxisAngle(e,n))}applyMatrix3(e){let n=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*n+r[3]*i+r[6]*s,this.y=r[1]*n+r[4]*i+r[7]*s,this.z=r[2]*n+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let n=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*n+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*n+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*n+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*n+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let n=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),h=2*(o*n-r*s),u=2*(r*i-a*n);return this.x=n+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let n=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*n+r[4]*i+r[8]*s,this.y=r[1]*n+r[5]*i+r[9]*s,this.z=r[2]*n+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,n){return this.x=rt(this.x,e.x,n.x),this.y=rt(this.y,e.y,n.y),this.z=rt(this.z,e.z,n.z),this}clampScalar(e,n){return this.x=rt(this.x,e,n),this.y=rt(this.y,e,n),this.z=rt(this.z,e,n),this}clampLength(e,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(rt(i,e,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,n){return this.x+=(e.x-this.x)*n,this.y+=(e.y-this.y)*n,this.z+=(e.z-this.z)*n,this}lerpVectors(e,n,i){return this.x=e.x+(n.x-e.x)*i,this.y=e.y+(n.y-e.y)*i,this.z=e.z+(n.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,n){let i=e.x,s=e.y,r=e.z,a=n.x,o=n.y,l=n.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let n=e.lengthSq();if(n===0)return this.set(0,0,0);let i=e.dot(this)/n;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return sd.copy(this).projectOnVector(e),this.sub(sd)}reflect(e){return this.sub(sd.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let n=Math.sqrt(this.lengthSq()*e.lengthSq());if(n===0)return Math.PI/2;let i=this.dot(e)/n;return Math.acos(rt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let n=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return n*n+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,n,i){let s=Math.sin(n)*e;return this.x=s*Math.sin(i),this.y=Math.cos(n)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,n,i){return this.x=e*Math.sin(n),this.y=i,this.z=e*Math.cos(n),this}setFromMatrixPosition(e){let n=e.elements;return this.x=n[12],this.y=n[13],this.z=n[14],this}setFromMatrixScale(e){let n=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=n,this.y=i,this.z=s,this}setFromMatrixColumn(e,n){return this.fromArray(e.elements,n*4)}setFromMatrix3Column(e,n){return this.fromArray(e.elements,n*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,n=0){return this.x=e[n],this.y=e[n+1],this.z=e[n+2],this}toArray(e=[],n=0){return e[n]=this.x,e[n+1]=this.y,e[n+2]=this.z,e}fromBufferAttribute(e,n){return this.x=e.getX(n),this.y=e.getY(n),this.z=e.getZ(n),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,n=Math.random()*2-1,i=Math.sqrt(1-n*n);return this.x=i*Math.cos(e),this.y=n,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},sd=new z,Nm=new Wi,He=class{static{this.prototype.isMatrix3=!0}constructor(e,n,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,n,i,s,r,a,o,l,c)}set(e,n,i,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=n,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let n=this.elements,i=e.elements;return n[0]=i[0],n[1]=i[1],n[2]=i[2],n[3]=i[3],n[4]=i[4],n[5]=i[5],n[6]=i[6],n[7]=i[7],n[8]=i[8],this}extractBasis(e,n,i){return e.setFromMatrix3Column(this,0),n.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let n=e.elements;return this.set(n[0],n[4],n[8],n[1],n[5],n[9],n[2],n[6],n[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,n){let i=e.elements,s=n.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],p=i[5],_=i[8],v=s[0],f=s[3],g=s[6],S=s[1],A=s[4],w=s[7],T=s[2],x=s[5],m=s[8];return r[0]=a*v+o*S+l*T,r[3]=a*f+o*A+l*x,r[6]=a*g+o*w+l*m,r[1]=c*v+h*S+u*T,r[4]=c*f+h*A+u*x,r[7]=c*g+h*w+u*m,r[2]=d*v+p*S+_*T,r[5]=d*f+p*A+_*x,r[8]=d*g+p*w+_*m,this}multiplyScalar(e){let n=this.elements;return n[0]*=e,n[3]*=e,n[6]*=e,n[1]*=e,n[4]*=e,n[7]*=e,n[2]*=e,n[5]*=e,n[8]*=e,this}determinant(){let e=this.elements,n=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return n*a*h-n*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,n=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*r,p=c*r-a*l,_=n*u+i*d+s*p;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/_;return e[0]=u*v,e[1]=(s*c-h*i)*v,e[2]=(o*i-s*a)*v,e[3]=d*v,e[4]=(h*n-s*l)*v,e[5]=(s*r-o*n)*v,e[6]=p*v,e[7]=(i*l-c*n)*v,e[8]=(a*n-i*r)*v,this}transpose(){let e,n=this.elements;return e=n[1],n[1]=n[3],n[3]=e,e=n[2],n[2]=n[6],n[6]=e,e=n[5],n[5]=n[7],n[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let n=this.elements;return e[0]=n[0],e[1]=n[3],e[2]=n[6],e[3]=n[1],e[4]=n[4],e[5]=n[7],e[6]=n[2],e[7]=n[5],e[8]=n[8],this}setUvTransform(e,n,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+n,0,0,1),this}scale(e,n){return Gi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(rd.makeScale(e,n)),this}rotate(e){return Gi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(rd.makeRotation(-e)),this}translate(e,n){return Gi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(rd.makeTranslation(e,n)),this}makeTranslation(e,n){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,n,0,0,1),this}makeRotation(e){let n=Math.cos(e),i=Math.sin(e);return this.set(n,-i,0,i,n,0,0,0,1),this}makeScale(e,n){return this.set(e,0,0,0,n,0,0,0,1),this}equals(e){let n=this.elements,i=e.elements;for(let s=0;s<9;s++)if(n[s]!==i[s])return!1;return!0}fromArray(e,n=0){for(let i=0;i<9;i++)this.elements[i]=e[i+n];return this}toArray(e=[],n=0){let i=this.elements;return e[n]=i[0],e[n+1]=i[1],e[n+2]=i[2],e[n+3]=i[3],e[n+4]=i[4],e[n+5]=i[5],e[n+6]=i[6],e[n+7]=i[7],e[n+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},rd=new He,Fm=new He().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Um=new He().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function $x(){let t={enabled:!0,workingColorSpace:_o,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===mt&&(s.r=ms(s.r),s.g=ms(s.g),s.b=ms(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===mt&&(s.r=ma(s.r),s.g=ma(s.g),s.b=ma(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ms?vo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],i=[.3127,.329];return t.define({[_o]:{primaries:e,whitePoint:i,transfer:vo,toXYZ:Fm,fromXYZ:Um,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Wn},outputColorSpaceConfig:{drawingBufferColorSpace:Wn}},[Wn]:{primaries:e,whitePoint:i,transfer:mt,toXYZ:Fm,fromXYZ:Um,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Wn}}}),t}var st=$x();function ms(t){return t<.04045?t*.0773993808:Math.pow(t*.9478672986+.0521327014,2.4)}function ma(t){return t<.0031308?t*12.92:1.055*Math.pow(t,.41666)-.055}var ta,xc=class{static getDataURL(e,n="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{ta===void 0&&(ta=xo("canvas")),ta.width=e.width,ta.height=e.height;let s=ta.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=ta}return i.toDataURL(n)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let n=xo("canvas");n.width=e.width,n.height=e.height;let i=n.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ms(r[a]/255)*255;return i.putImageData(s,0,0),n}else if(e.data){let n=e.data.slice(0);for(let i=0;i<n.length;i++)n instanceof Uint8Array||n instanceof Uint8ClampedArray?n[i]=Math.floor(ms(n[i]/255)*255):n[i]=ms(n[i]);return{data:n,width:e.width,height:e.height}}else return Ve("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},qx=0,ya=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:qx++}),this.uuid=Jo(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let n=this.data;return typeof HTMLVideoElement<"u"&&n instanceof HTMLVideoElement?e.set(n.videoWidth,n.videoHeight,0):typeof VideoFrame<"u"&&n instanceof VideoFrame?e.set(n.displayWidth,n.displayHeight,0):n!==null?e.set(n.width||0,n.height||0,n.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let n=e===void 0||typeof e=="string";if(!n&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(ad(s[a].image)):r.push(ad(s[a]))}else r=ad(s);i.url=r}return n||(e.images[this.uuid]=i),i}};function ad(t){return typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap?xc.getDataURL(t):t.data?{data:Array.from(t.data),width:t.width,height:t.height,type:t.data.constructor.name}:(Ve("Texture: Unable to serialize Texture."),{})}var Yx=0,od=new z,wn=class t extends Hi{constructor(e=t.DEFAULT_IMAGE,n=t.DEFAULT_MAPPING,i=zi,s=zi,r=bn,a=Er,o=Ei,l=Nn,c=t.DEFAULT_ANISOTROPY,h=Ms){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Yx++}),this.uuid=Jo(),this.name="",this.source=new ya(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ye(0,0),this.repeat=new Ye(1,1),this.center=new Ye(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new He,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(od).x}get height(){return this.source.getSize(od).y}get depth(){return this.source.getSize(od).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,n){this.updateRanges.push({start:e,count:n})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let n in e){let i=e[n];if(i===void 0){Ve(`Texture.setValues(): parameter '${n}' has value of undefined.`);continue}let s=this[n];if(s===void 0){Ve(`Texture.setValues(): property '${n}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[n]=i}}toJSON(e){let n=e===void 0||typeof e=="string";if(!n&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),n||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==$d)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case _a:e.x=e.x-Math.floor(e.x);break;case zi:e.x=e.x<0?0:1;break;case gc:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case _a:e.y=e.y-Math.floor(e.y);break;case zi:e.y=e.y<0?0:1;break;case gc:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};wn.DEFAULT_IMAGE=null;wn.DEFAULT_MAPPING=$d;wn.DEFAULT_ANISOTROPY=1;var St=class{static{this.prototype.isVector4=!0}constructor(e=0,n=0,i=0,s=1){this.x=e,this.y=n,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,n,i,s){return this.x=e,this.y=n,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,n){switch(e){case 0:this.x=n;break;case 1:this.y=n;break;case 2:this.z=n;break;case 3:this.w=n;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,n){return this.x=e.x+n.x,this.y=e.y+n.y,this.z=e.z+n.z,this.w=e.w+n.w,this}addScaledVector(e,n){return this.x+=e.x*n,this.y+=e.y*n,this.z+=e.z*n,this.w+=e.w*n,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,n){return this.x=e.x-n.x,this.y=e.y-n.y,this.z=e.z-n.z,this.w=e.w-n.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let n=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*n+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*n+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*n+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*n+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let n=rt(e.w,-1,1);this.w=2*Math.acos(n);let i=Math.sqrt(1-n*n);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let n,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],p=l[5],_=l[9],v=l[2],f=l[6],g=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-v)<.01&&Math.abs(_-f)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+v)<.1&&Math.abs(_+f)<.1&&Math.abs(c+p+g-3)<.1)return this.set(1,0,0,0),this;n=Math.PI;let A=(c+1)/2,w=(p+1)/2,T=(g+1)/2,x=(h+d)/4,m=(u+v)/4,b=(_+f)/4;return A>w&&A>T?A<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(A),s=x/i,r=m/i):w>T?w<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),i=x/s,r=b/s):T<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),i=m/r,s=b/r),this.set(i,s,r,n),this}let S=Math.sqrt((f-_)*(f-_)+(u-v)*(u-v)+(d-h)*(d-h));return Math.abs(S)<.001&&(S=1),this.x=(f-_)/S,this.y=(u-v)/S,this.z=(d-h)/S,this.w=Math.acos((c+p+g-1)/2),this}setFromMatrixPosition(e){let n=e.elements;return this.x=n[12],this.y=n[13],this.z=n[14],this.w=n[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,n){return this.x=rt(this.x,e.x,n.x),this.y=rt(this.y,e.y,n.y),this.z=rt(this.z,e.z,n.z),this.w=rt(this.w,e.w,n.w),this}clampScalar(e,n){return this.x=rt(this.x,e,n),this.y=rt(this.y,e,n),this.z=rt(this.z,e,n),this.w=rt(this.w,e,n),this}clampLength(e,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(rt(i,e,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,n){return this.x+=(e.x-this.x)*n,this.y+=(e.y-this.y)*n,this.z+=(e.z-this.z)*n,this.w+=(e.w-this.w)*n,this}lerpVectors(e,n,i){return this.x=e.x+(n.x-e.x)*i,this.y=e.y+(n.y-e.y)*i,this.z=e.z+(n.z-e.z)*i,this.w=e.w+(n.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,n=0){return this.x=e[n],this.y=e[n+1],this.z=e[n+2],this.w=e[n+3],this}toArray(e=[],n=0){return e[n]=this.x,e[n+1]=this.y,e[n+2]=this.z,e[n+3]=this.w,e}fromBufferAttribute(e,n){return this.x=e.getX(n),this.y=e.getY(n),this.z=e.getZ(n),this.w=e.getW(n),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},yc=class extends Hi{constructor(e=1,n=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:bn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=n,this.depth=i.depth,this.scissor=new St(0,0,e,n),this.scissorTest=!1,this.viewport=new St(0,0,e,n),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new wn({width:e,height:n,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let n={minFilter:bn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(n.mapping=e.mapping),e.wrapS!==void 0&&(n.wrapS=e.wrapS),e.wrapT!==void 0&&(n.wrapT=e.wrapT),e.wrapR!==void 0&&(n.wrapR=e.wrapR),e.magFilter!==void 0&&(n.magFilter=e.magFilter),e.minFilter!==void 0&&(n.minFilter=e.minFilter),e.format!==void 0&&(n.format=e.format),e.type!==void 0&&(n.type=e.type),e.anisotropy!==void 0&&(n.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(n.colorSpace=e.colorSpace),e.flipY!==void 0&&(n.flipY=e.flipY),e.generateMipmaps!==void 0&&(n.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(n.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(n.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(n)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,n,i=1){if(this.width!==e||this.height!==n||this.depth!==i){this.width=e,this.height=n,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=n,l.depth=i,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=n,s.image.depth=i),this.dispose()}this.viewport.set(0,0,e,n),this.scissor.set(0,0,e,n)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,i=e.textures.length;n<i;n++){this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0,this.textures[n].renderTarget=this;let s=Object.assign({},e.textures[n].image);this.textures[n].source=new ya(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let n=e.depthTexture.clone();n.renderTarget=null,this.depthTexture=n}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},$n=class extends yc{constructor(e=1,n=1,i={}){super(e,n,i),this.isWebGLRenderTarget=!0}},yo=class extends wn{constructor(e=null,n=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:n,height:i,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=zi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Mc=class extends wn{constructor(e=null,n=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:n,height:i,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=zi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var yt=class t{static{this.prototype.isMatrix4=!0}constructor(e,n,i,s,r,a,o,l,c,h,u,d,p,_,v,f){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,n,i,s,r,a,o,l,c,h,u,d,p,_,v,f)}set(e,n,i,s,r,a,o,l,c,h,u,d,p,_,v,f){let g=this.elements;return g[0]=e,g[4]=n,g[8]=i,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=d,g[3]=p,g[7]=_,g[11]=v,g[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new t().fromArray(this.elements)}copy(e){let n=this.elements,i=e.elements;return n[0]=i[0],n[1]=i[1],n[2]=i[2],n[3]=i[3],n[4]=i[4],n[5]=i[5],n[6]=i[6],n[7]=i[7],n[8]=i[8],n[9]=i[9],n[10]=i[10],n[11]=i[11],n[12]=i[12],n[13]=i[13],n[14]=i[14],n[15]=i[15],this}copyPosition(e){let n=this.elements,i=e.elements;return n[12]=i[12],n[13]=i[13],n[14]=i[14],this}setFromMatrix3(e){let n=e.elements;return this.set(n[0],n[3],n[6],0,n[1],n[4],n[7],0,n[2],n[5],n[8],0,0,0,0,1),this}extractBasis(e,n,i){return this.determinantAffine()===0?(e.set(1,0,0),n.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),n.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,n,i){return this.set(e.x,n.x,i.x,0,e.y,n.y,i.y,0,e.z,n.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let n=this.elements,i=e.elements,s=1/na.setFromMatrixColumn(e,0).length(),r=1/na.setFromMatrixColumn(e,1).length(),a=1/na.setFromMatrixColumn(e,2).length();return n[0]=i[0]*s,n[1]=i[1]*s,n[2]=i[2]*s,n[3]=0,n[4]=i[4]*r,n[5]=i[5]*r,n[6]=i[6]*r,n[7]=0,n[8]=i[8]*a,n[9]=i[9]*a,n[10]=i[10]*a,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromEuler(e){let n=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=a*h,p=a*u,_=o*h,v=o*u;n[0]=l*h,n[4]=-l*u,n[8]=c,n[1]=p+_*c,n[5]=d-v*c,n[9]=-o*l,n[2]=v-d*c,n[6]=_+p*c,n[10]=a*l}else if(e.order==="YXZ"){let d=l*h,p=l*u,_=c*h,v=c*u;n[0]=d+v*o,n[4]=_*o-p,n[8]=a*c,n[1]=a*u,n[5]=a*h,n[9]=-o,n[2]=p*o-_,n[6]=v+d*o,n[10]=a*l}else if(e.order==="ZXY"){let d=l*h,p=l*u,_=c*h,v=c*u;n[0]=d-v*o,n[4]=-a*u,n[8]=_+p*o,n[1]=p+_*o,n[5]=a*h,n[9]=v-d*o,n[2]=-a*c,n[6]=o,n[10]=a*l}else if(e.order==="ZYX"){let d=a*h,p=a*u,_=o*h,v=o*u;n[0]=l*h,n[4]=_*c-p,n[8]=d*c+v,n[1]=l*u,n[5]=v*c+d,n[9]=p*c-_,n[2]=-c,n[6]=o*l,n[10]=a*l}else if(e.order==="YZX"){let d=a*l,p=a*c,_=o*l,v=o*c;n[0]=l*h,n[4]=v-d*u,n[8]=_*u+p,n[1]=u,n[5]=a*h,n[9]=-o*h,n[2]=-c*h,n[6]=p*u+_,n[10]=d-v*u}else if(e.order==="XZY"){let d=a*l,p=a*c,_=o*l,v=o*c;n[0]=l*h,n[4]=-u,n[8]=c*h,n[1]=d*u+v,n[5]=a*h,n[9]=p*u-_,n[2]=_*u-p,n[6]=o*h,n[10]=v*u+d}return n[3]=0,n[7]=0,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromQuaternion(e){return this.compose(jx,e,Jx)}lookAt(e,n,i){let s=this.elements;return Vn.subVectors(e,n),Vn.lengthSq()===0&&(Vn.z=1),Vn.normalize(),Os.crossVectors(i,Vn),Os.lengthSq()===0&&(Math.abs(i.z)===1?Vn.x+=1e-4:Vn.z+=1e-4,Vn.normalize(),Os.crossVectors(i,Vn)),Os.normalize(),Fl.crossVectors(Vn,Os),s[0]=Os.x,s[4]=Fl.x,s[8]=Vn.x,s[1]=Os.y,s[5]=Fl.y,s[9]=Vn.y,s[2]=Os.z,s[6]=Fl.z,s[10]=Vn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,n){let i=e.elements,s=n.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],p=i[13],_=i[2],v=i[6],f=i[10],g=i[14],S=i[3],A=i[7],w=i[11],T=i[15],x=s[0],m=s[4],b=s[8],C=s[12],R=s[1],N=s[5],F=s[9],L=s[13],B=s[2],H=s[6],j=s[10],V=s[14],Z=s[3],W=s[7],K=s[11],ve=s[15];return r[0]=a*x+o*R+l*B+c*Z,r[4]=a*m+o*N+l*H+c*W,r[8]=a*b+o*F+l*j+c*K,r[12]=a*C+o*L+l*V+c*ve,r[1]=h*x+u*R+d*B+p*Z,r[5]=h*m+u*N+d*H+p*W,r[9]=h*b+u*F+d*j+p*K,r[13]=h*C+u*L+d*V+p*ve,r[2]=_*x+v*R+f*B+g*Z,r[6]=_*m+v*N+f*H+g*W,r[10]=_*b+v*F+f*j+g*K,r[14]=_*C+v*L+f*V+g*ve,r[3]=S*x+A*R+w*B+T*Z,r[7]=S*m+A*N+w*H+T*W,r[11]=S*b+A*F+w*j+T*K,r[15]=S*C+A*L+w*V+T*ve,this}multiplyScalar(e){let n=this.elements;return n[0]*=e,n[4]*=e,n[8]*=e,n[12]*=e,n[1]*=e,n[5]*=e,n[9]*=e,n[13]*=e,n[2]*=e,n[6]*=e,n[10]*=e,n[14]*=e,n[3]*=e,n[7]*=e,n[11]*=e,n[15]*=e,this}determinant(){let e=this.elements,n=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],p=e[14],_=e[3],v=e[7],f=e[11],g=e[15],S=l*p-c*d,A=o*p-c*u,w=o*d-l*u,T=a*p-c*h,x=a*d-l*h,m=a*u-o*h;return n*(v*S-f*A+g*w)-i*(_*S-f*T+g*x)+s*(_*A-v*T+g*m)-r*(_*w-v*x+f*m)}determinantAffine(){let e=this.elements,n=e[0],i=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return n*(a*h-o*c)-i*(r*h-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,n;return n=e[1],e[1]=e[4],e[4]=n,n=e[2],e[2]=e[8],e[8]=n,n=e[6],e[6]=e[9],e[9]=n,n=e[3],e[3]=e[12],e[12]=n,n=e[7],e[7]=e[13],e[13]=n,n=e[11],e[11]=e[14],e[14]=n,this}setPosition(e,n,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=n,s[14]=i),this}invert(){let e=this.elements,n=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],p=e[11],_=e[12],v=e[13],f=e[14],g=e[15],S=n*o-i*a,A=n*l-s*a,w=n*c-r*a,T=i*l-s*o,x=i*c-r*o,m=s*c-r*l,b=h*v-u*_,C=h*f-d*_,R=h*g-p*_,N=u*f-d*v,F=u*g-p*v,L=d*g-p*f,B=S*L-A*F+w*N+T*R-x*C+m*b;if(B===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/B;return e[0]=(o*L-l*F+c*N)*H,e[1]=(s*F-i*L-r*N)*H,e[2]=(v*m-f*x+g*T)*H,e[3]=(d*x-u*m-p*T)*H,e[4]=(l*R-a*L-c*C)*H,e[5]=(n*L-s*R+r*C)*H,e[6]=(f*w-_*m-g*A)*H,e[7]=(h*m-d*w+p*A)*H,e[8]=(a*F-o*R+c*b)*H,e[9]=(i*R-n*F-r*b)*H,e[10]=(_*x-v*w+g*S)*H,e[11]=(u*w-h*x-p*S)*H,e[12]=(o*C-a*N-l*b)*H,e[13]=(n*N-i*C+s*b)*H,e[14]=(v*A-_*T-f*S)*H,e[15]=(h*T-u*A+d*S)*H,this}scale(e){let n=this.elements,i=e.x,s=e.y,r=e.z;return n[0]*=i,n[4]*=s,n[8]*=r,n[1]*=i,n[5]*=s,n[9]*=r,n[2]*=i,n[6]*=s,n[10]*=r,n[3]*=i,n[7]*=s,n[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,n=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(n,i,s))}makeTranslation(e,n,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,n,0,0,1,i,0,0,0,1),this}makeRotationX(e){let n=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,n,-i,0,0,i,n,0,0,0,0,1),this}makeRotationY(e){let n=Math.cos(e),i=Math.sin(e);return this.set(n,0,i,0,0,1,0,0,-i,0,n,0,0,0,0,1),this}makeRotationZ(e){let n=Math.cos(e),i=Math.sin(e);return this.set(n,-i,0,0,i,n,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,n){let i=Math.cos(n),s=Math.sin(n),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,n,i){return this.set(e,0,0,0,0,n,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,n,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,n,s,1,0,0,0,0,1),this}compose(e,n,i){let s=this.elements,r=n._x,a=n._y,o=n._z,l=n._w,c=r+r,h=a+a,u=o+o,d=r*c,p=r*h,_=r*u,v=a*h,f=a*u,g=o*u,S=l*c,A=l*h,w=l*u,T=i.x,x=i.y,m=i.z;return s[0]=(1-(v+g))*T,s[1]=(p+w)*T,s[2]=(_-A)*T,s[3]=0,s[4]=(p-w)*x,s[5]=(1-(d+g))*x,s[6]=(f+S)*x,s[7]=0,s[8]=(_+A)*m,s[9]=(f-S)*m,s[10]=(1-(d+v))*m,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,n,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),n.identity(),this;let a=na.set(s[0],s[1],s[2]).length(),o=na.set(s[4],s[5],s[6]).length(),l=na.set(s[8],s[9],s[10]).length();r<0&&(a=-a),vi.copy(this);let c=1/a,h=1/o,u=1/l;return vi.elements[0]*=c,vi.elements[1]*=c,vi.elements[2]*=c,vi.elements[4]*=h,vi.elements[5]*=h,vi.elements[6]*=h,vi.elements[8]*=u,vi.elements[9]*=u,vi.elements[10]*=u,n.setFromRotationMatrix(vi),i.x=a,i.y=o,i.z=l,this}makePerspective(e,n,i,s,r,a,o=ri,l=!1){let c=this.elements,h=2*r/(n-e),u=2*r/(i-s),d=(n+e)/(n-e),p=(i+s)/(i-s),_,v;if(l)_=r/(a-r),v=a*r/(a-r);else if(o===ri)_=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===va)_=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=_,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,n,i,s,r,a,o=ri,l=!1){let c=this.elements,h=2/(n-e),u=2/(i-s),d=-(n+e)/(n-e),p=-(i+s)/(i-s),_,v;if(l)_=1/(a-r),v=a/(a-r);else if(o===ri)_=-2/(a-r),v=-(a+r)/(a-r);else if(o===va)_=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=_,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let n=this.elements,i=e.elements;for(let s=0;s<16;s++)if(n[s]!==i[s])return!1;return!0}fromArray(e,n=0){for(let i=0;i<16;i++)this.elements[i]=e[i+n];return this}toArray(e=[],n=0){let i=this.elements;return e[n]=i[0],e[n+1]=i[1],e[n+2]=i[2],e[n+3]=i[3],e[n+4]=i[4],e[n+5]=i[5],e[n+6]=i[6],e[n+7]=i[7],e[n+8]=i[8],e[n+9]=i[9],e[n+10]=i[10],e[n+11]=i[11],e[n+12]=i[12],e[n+13]=i[13],e[n+14]=i[14],e[n+15]=i[15],e}},na=new z,vi=new yt,jx=new z(0,0,0),Jx=new z(1,1,1),Os=new z,Fl=new z,Vn=new z,Om=new yt,Bm=new Wi,gs=class t{constructor(e=0,n=0,i=0,s=t.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=n,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,n,i,s=this._order){return this._x=e,this._y=n,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,n=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],p=s[10];switch(n){case"XYZ":this._y=Math.asin(rt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-rt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(rt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-rt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(rt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-rt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:Ve("Euler: .setFromRotationMatrix() encountered an unknown order: "+n)}return this._order=n,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,n,i){return Om.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Om,n,i)}setFromVector3(e,n=this._order){return this.set(e.x,e.y,e.z,n)}reorder(e){return Bm.setFromEuler(this),this.setFromQuaternion(Bm,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],n=0){return e[n]=this._x,e[n+1]=this._y,e[n+2]=this._z,e[n+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};gs.DEFAULT_ORDER="XYZ";var Mo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Zx=0,km=new z,ia=new Wi,hs=new yt,Ul=new z,co=new z,Kx=new z,Qx=new Wi,zm=new z(1,0,0),Gm=new z(0,1,0),Vm=new z(0,0,1),Hm={type:"added"},ey={type:"removed"},sa={type:"childadded",child:null},ld={type:"childremoved",child:null},cd=!0,hd=!0,gn=class t extends Hi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Zx++}),this.uuid=Jo(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=t.DEFAULT_UP.clone();let e=new z,n=new gs,i=new Wi,s=new z(1,1,1);function r(){i.setFromEuler(n,!1)}function a(){n.setFromQuaternion(i,void 0,!1)}n._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new yt},normalMatrix:{value:new He}}),this.matrix=new yt,this.matrixWorld=new yt,this.matrixAutoUpdate=cd,this.matrixWorldAutoUpdate=hd,this.matrixWorldNeedsUpdate=!1,this.layers=new Mo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,n){this.quaternion.setFromAxisAngle(e,n)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,n){return ia.setFromAxisAngle(e,n),this.quaternion.multiply(ia),this}rotateOnWorldAxis(e,n){return ia.setFromAxisAngle(e,n),this.quaternion.premultiply(ia),this}rotateX(e){return this.rotateOnAxis(zm,e)}rotateY(e){return this.rotateOnAxis(Gm,e)}rotateZ(e){return this.rotateOnAxis(Vm,e)}translateOnAxis(e,n){return km.copy(e).applyQuaternion(this.quaternion),this.position.add(km.multiplyScalar(n)),this}translateX(e){return this.translateOnAxis(zm,e)}translateY(e){return this.translateOnAxis(Gm,e)}translateZ(e){return this.translateOnAxis(Vm,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(hs.copy(this.matrixWorld).invert())}lookAt(e,n,i){e.isVector3?Ul.copy(e):Ul.set(e,n,i);let s=this.parent;this.updateWorldMatrix(!0,!1),co.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?hs.lookAt(co,Ul,this.up):hs.lookAt(Ul,co,this.up),this.quaternion.setFromRotationMatrix(hs),s&&(hs.extractRotation(s.matrixWorld),ia.setFromRotationMatrix(hs),this.quaternion.premultiply(ia.invert()))}add(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.add(arguments[n]);return this}return e===this?(ze("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Hm),sa.child=e,this.dispatchEvent(sa),sa.child=null):ze("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let n=this.children.indexOf(e);return n!==-1&&(e.parent=null,this.children.splice(n,1),e.dispatchEvent(ey),ld.child=e,this.dispatchEvent(ld),ld.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),hs.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),hs.multiply(e.parent.matrixWorld)),e.applyMatrix4(hs),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Hm),sa.child=e,this.dispatchEvent(sa),sa.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,n){if(this[e]===n)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,n);if(a!==void 0)return a}}getObjectsByProperty(e,n,i=[]){this[e]===n&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,n,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(co,e,Kx),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(co,Qx,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let n=this.matrixWorld.elements;return e.set(n[8],n[9],n[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].traverseVisible(e)}traverseAncestors(e){let n=this.parent;n!==null&&(e(n),n.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let n=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=n-r[0]*n-r[4]*i-r[8]*s,r[13]+=i-r[1]*n-r[5]*i-r[9]*s,r[14]+=s-r[2]*n-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].updateMatrixWorld(e)}updateWorldMatrix(e,n,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),n===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(e){let n=e===void 0||typeof e=="string",i={};n&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(n){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),p=a(e.animations),_=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),p.length>0&&(i.animations=p),_.length>0&&(i.nodes=_)}return i.object=s,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,n=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),n===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Gi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),cd}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Gi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),cd=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Gi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),hd}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Gi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),hd=e}};gn.DEFAULT_UP=new z(0,1,0);var Xn=class extends gn{constructor(){super(),this.isGroup=!0,this.type="Group"}},ty={type:"move"},Ma=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Xn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Xn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Xn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let n=this._hand;if(n)for(let i of e.hand.values())this._getHandJoint(n,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,n,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&n.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let v of e.hand.values()){let f=n.getJointPose(v,i),g=this._getHandJoint(c,v);f!==null&&(g.matrix.fromArray(f.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=f.radius),g.visible=f!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),p=.02,_=.005;c.inputState.pinching&&d>p+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=p-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=n.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=n.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ty)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,n){if(e.joints[n.jointName]===void 0){let i=new Xn;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[n.jointName]=i,e.add(i)}return e.joints[n.jointName]}},W0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},xi={h:0,s:0,l:0},xr={h:0,s:0,l:0};function ud(t,e,n){return n<0&&(n+=1),n>1&&(n-=1),n<1/6?t+(e-t)*6*n:n<1/2?e:n<2/3?t+(e-t)*6*(2/3-n):t}var je=class{constructor(e,n,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,n,i)}set(e,n,i){if(n===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,n,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,n=Wn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,st.colorSpaceToWorking(this,n),this}setRGB(e,n,i,s=st.workingColorSpace){return this.r=e,this.g=n,this.b=i,st.colorSpaceToWorking(this,s),this}setHSL(e,n,i,s=st.workingColorSpace){if(e=Hx(e,1),n=rt(n,0,1),i=rt(i,0,1),n===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+n):i+n-i*n,a=2*i-r;this.r=ud(a,r,e+1/3),this.g=ud(a,r,e),this.b=ud(a,r,e-1/3)}return st.colorSpaceToWorking(this,s),this}setStyle(e,n=Wn){function i(r){r!==void 0&&parseFloat(r)<1&&Ve("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,n);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,n);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,n);break;default:Ve("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,n);if(a===6)return this.setHex(parseInt(r,16),n);Ve("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,n);return this}setColorName(e,n=Wn){let i=W0[e.toLowerCase()];return i!==void 0?this.setHex(i,n):Ve("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ms(e.r),this.g=ms(e.g),this.b=ms(e.b),this}copyLinearToSRGB(e){return this.r=ma(e.r),this.g=ma(e.g),this.b=ma(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Wn){return st.workingToColorSpace(mn.copy(this),e),Math.round(rt(mn.r*255,0,255))*65536+Math.round(rt(mn.g*255,0,255))*256+Math.round(rt(mn.b*255,0,255))}getHexString(e=Wn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,n=st.workingColorSpace){st.workingToColorSpace(mn.copy(this),n);let i=mn.r,s=mn.g,r=mn.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,n=st.workingColorSpace){return st.workingToColorSpace(mn.copy(this),n),e.r=mn.r,e.g=mn.g,e.b=mn.b,e}getStyle(e=Wn){st.workingToColorSpace(mn.copy(this),e);let n=mn.r,i=mn.g,s=mn.b;return e!==Wn?`color(${e} ${n.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(n*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,n,i){return this.getHSL(xi),this.setHSL(xi.h+e,xi.s+n,xi.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,n){return this.r=e.r+n.r,this.g=e.g+n.g,this.b=e.b+n.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,n){return this.r+=(e.r-this.r)*n,this.g+=(e.g-this.g)*n,this.b+=(e.b-this.b)*n,this}lerpColors(e,n,i){return this.r=e.r+(n.r-e.r)*i,this.g=e.g+(n.g-e.g)*i,this.b=e.b+(n.b-e.b)*i,this}lerpHSL(e,n){this.getHSL(xi),e.getHSL(xr),xi.s===0&&(xi.h=xr.h),xr.s===0&&(xr.h=xi.h);let i=id(xi.h,xr.h,n),s=id(xi.s,xr.s,n),r=id(xi.l,xr.l,n);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let n=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*n+r[3]*i+r[6]*s,this.g=r[1]*n+r[4]*i+r[7]*s,this.b=r[2]*n+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,n=0){return this.r=e[n],this.g=e[n+1],this.b=e[n+2],this}toArray(e=[],n=0){return e[n]=this.r,e[n+1]=this.g,e[n+2]=this.b,e}fromBufferAttribute(e,n){return this.r=e.getX(n),this.g=e.getY(n),this.b=e.getZ(n),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},mn=new je;je.NAMES=W0;var So=class t{constructor(e,n=1,i=1e3){this.isFog=!0,this.name="",this.color=new je(e),this.near=n,this.far=i}clone(){return new t(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},bo=class extends gn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new gs,this.environmentIntensity=1,this.environmentRotation=new gs,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,n){return super.copy(e,n),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let n=super.toJSON(e);return this.fog!==null&&(n.object.fog=this.fog.toJSON()),n.object.backgroundBlurriness=this.backgroundBlurriness,n.object.backgroundIntensity=this.backgroundIntensity,n.object.backgroundRotation=this.backgroundRotation.toArray(),n.object.environmentIntensity=this.environmentIntensity,n.object.environmentRotation=this.environmentRotation.toArray(),n}},yi=new z,us=new z,dd=new z,ds=new z,ra=new z,aa=new z,Wm=new z,fd=new z,pd=new z,md=new z,gd=new St,_d=new St,vd=new St,wo=class t{constructor(e=new z,n=new z,i=new z){this.a=e,this.b=n,this.c=i}static getNormal(e,n,i,s){s.subVectors(i,n),yi.subVectors(e,n),s.cross(yi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,n,i,s,r){yi.subVectors(s,n),us.subVectors(i,n),dd.subVectors(e,n);let a=yi.dot(yi),o=yi.dot(us),l=yi.dot(dd),c=us.dot(us),h=us.dot(dd),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,p=(c*l-o*h)*d,_=(a*h-o*l)*d;return r.set(1-p-_,_,p)}static containsPoint(e,n,i,s){return this.getBarycoord(e,n,i,s,ds)===null?!1:ds.x>=0&&ds.y>=0&&ds.x+ds.y<=1}static getInterpolation(e,n,i,s,r,a,o,l){return this.getBarycoord(e,n,i,s,ds)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ds.x),l.addScaledVector(a,ds.y),l.addScaledVector(o,ds.z),l)}static getInterpolatedAttribute(e,n,i,s,r,a){return gd.setScalar(0),_d.setScalar(0),vd.setScalar(0),gd.fromBufferAttribute(e,n),_d.fromBufferAttribute(e,i),vd.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(gd,r.x),a.addScaledVector(_d,r.y),a.addScaledVector(vd,r.z),a}static isFrontFacing(e,n,i,s){return yi.subVectors(i,n),us.subVectors(e,n),yi.cross(us).dot(s)<0}set(e,n,i){return this.a.copy(e),this.b.copy(n),this.c.copy(i),this}setFromPointsAndIndices(e,n,i,s){return this.a.copy(e[n]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,n,i,s){return this.a.fromBufferAttribute(e,n),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return yi.subVectors(this.c,this.b),us.subVectors(this.a,this.b),yi.cross(us).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return t.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,n){return t.getBarycoord(e,this.a,this.b,this.c,n)}getInterpolation(e,n,i,s,r){return t.getInterpolation(e,this.a,this.b,this.c,n,i,s,r)}containsPoint(e){return t.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return t.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,n){let i=this.a,s=this.b,r=this.c,a,o;ra.subVectors(s,i),aa.subVectors(r,i),fd.subVectors(e,i);let l=ra.dot(fd),c=aa.dot(fd);if(l<=0&&c<=0)return n.copy(i);pd.subVectors(e,s);let h=ra.dot(pd),u=aa.dot(pd);if(h>=0&&u<=h)return n.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),n.copy(i).addScaledVector(ra,a);md.subVectors(e,r);let p=ra.dot(md),_=aa.dot(md);if(_>=0&&p<=_)return n.copy(r);let v=p*c-l*_;if(v<=0&&c>=0&&_<=0)return o=c/(c-_),n.copy(i).addScaledVector(aa,o);let f=h*_-p*u;if(f<=0&&u-h>=0&&p-_>=0)return Wm.subVectors(r,s),o=(u-h)/(u-h+(p-_)),n.copy(s).addScaledVector(Wm,o);let g=1/(f+v+d);return a=v*g,o=d*g,n.copy(i).addScaledVector(ra,a).addScaledVector(aa,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Xi=class{constructor(e=new z(1/0,1/0,1/0),n=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=n}set(e,n){return this.min.copy(e),this.max.copy(n),this}setFromArray(e){this.makeEmpty();for(let n=0,i=e.length;n<i;n+=3)this.expandByPoint(Mi.fromArray(e,n));return this}setFromBufferAttribute(e){this.makeEmpty();for(let n=0,i=e.count;n<i;n++)this.expandByPoint(Mi.fromBufferAttribute(e,n));return this}setFromPoints(e){this.makeEmpty();for(let n=0,i=e.length;n<i;n++)this.expandByPoint(e[n]);return this}setFromCenterAndSize(e,n){let i=Mi.copy(n).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,n=!1){return this.makeEmpty(),this.expandByObject(e,n)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,n=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(n===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Mi):Mi.fromBufferAttribute(r,a),Mi.applyMatrix4(e.matrixWorld),this.expandByPoint(Mi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ol.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ol.copy(i.boundingBox)),Ol.applyMatrix4(e.matrixWorld),this.union(Ol)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],n);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,n){return n.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Mi),Mi.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let n,i;return e.normal.x>0?(n=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(n=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(n+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(n+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(n+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(n+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),n<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(ho),Bl.subVectors(this.max,ho),oa.subVectors(e.a,ho),la.subVectors(e.b,ho),ca.subVectors(e.c,ho),!xd(ny,oa,la,ca,Bl)))return!1;Bs.subVectors(la,oa),ks.subVectors(ca,la),yr.subVectors(oa,ca);let n=[0,-Bs.z,Bs.y,0,-ks.z,ks.y,0,-yr.z,yr.y,Bs.z,0,-Bs.x,ks.z,0,-ks.x,yr.z,0,-yr.x,-Bs.y,Bs.x,0,-ks.y,ks.x,0,-yr.y,yr.x,0];return xd(n,oa,la,ca,Bl)?(kl.crossVectors(Bs,ks),n=[kl.x,kl.y,kl.z],xd(n,oa,la,ca,Bl)):!1}clampPoint(e,n){return n.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Mi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Mi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(fs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),fs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),fs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),fs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),fs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),fs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),fs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),fs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(fs),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},fs=[new z,new z,new z,new z,new z,new z,new z,new z],Mi=new z,Ol=new Xi,oa=new z,la=new z,ca=new z,Bs=new z,ks=new z,yr=new z,ho=new z,Bl=new z,kl=new z,Mr=new z,ny=[1,0,0,0,1,0,0,0,1];function xd(t,e,n,i,s){for(let r=0,a=t.length-3;r<=a;r+=3){Mr.fromArray(t,r);let o=s.x*Math.abs(Mr.x)+s.y*Math.abs(Mr.y)+s.z*Math.abs(Mr.z),l=e.dot(Mr),c=n.dot(Mr),h=i.dot(Mr);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Xt=new z,zl=new Ye,iy=0,bi=class extends Hi{constructor(e,n,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:iy++}),this.name="",this.array=e,this.itemSize=n,this.count=e!==void 0?e.length/n:0,this.normalized=i,this.usage=k0,this.updateRanges=[],this.gpuType=Yn,this.version=0,this._normalizationScale=e!==void 0?af(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,n){this.updateRanges.push({start:e,count:n})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,n,i){e*=this.itemSize,i*=n.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=n.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let n=0,i=this.count;n<i;n++)zl.fromBufferAttribute(this,n),zl.applyMatrix3(e),this.setXY(n,zl.x,zl.y);else if(this.itemSize===3)for(let n=0,i=this.count;n<i;n++)Xt.fromBufferAttribute(this,n),Xt.applyMatrix3(e),this.setXYZ(n,Xt.x,Xt.y,Xt.z);return this}applyMatrix4(e){for(let n=0,i=this.count;n<i;n++)Xt.fromBufferAttribute(this,n),Xt.applyMatrix4(e),this.setXYZ(n,Xt.x,Xt.y,Xt.z);return this}applyNormalMatrix(e){for(let n=0,i=this.count;n<i;n++)Xt.fromBufferAttribute(this,n),Xt.applyNormalMatrix(e),this.setXYZ(n,Xt.x,Xt.y,Xt.z);return this}transformDirection(e){for(let n=0,i=this.count;n<i;n++)Xt.fromBufferAttribute(this,n),Xt.transformDirection(e),this.setXYZ(n,Xt.x,Xt.y,Xt.z);return this}set(e,n=0){return this.array.set(e,n),this}getComponent(e,n){let i=this.array[e*this.itemSize+n];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,n,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+n]=i,this}getX(e){let n=this.array[e*this.itemSize];return this.normalized&&(n=this._denormalize(n)),n}setX(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize]=n,this}getY(e){let n=this.array[e*this.itemSize+1];return this.normalized&&(n=this._denormalize(n)),n}setY(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+1]=n,this}getZ(e){let n=this.array[e*this.itemSize+2];return this.normalized&&(n=this._denormalize(n)),n}setZ(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+2]=n,this}getW(e){let n=this.array[e*this.itemSize+3];return this.normalized&&(n=this._denormalize(n)),n}setW(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+3]=n,this}setXY(e,n,i){return e*=this.itemSize,this.normalized&&(n=this._normalize(n),i=this._normalize(i)),this.array[e+0]=n,this.array[e+1]=i,this}setXYZ(e,n,i,s){return e*=this.itemSize,this.normalized&&(n=this._normalize(n),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=n,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,n,i,s,r){return e*=this.itemSize,this.normalized&&(n=this._normalize(n),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=n,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let n=this._normalizationScale;return n!==void 0?Math.max(e/n,-1):Wx(e,this.array)}_normalize(e){let n=this._normalizationScale;return n!==void 0?Math.round(e*n):Xx(e,this.array)}};var To=class extends bi{constructor(e,n,i){super(new Uint16Array(e),n,i)}};var Eo=class extends bi{constructor(e,n,i){super(new Uint32Array(e),n,i)}};var gt=class extends bi{constructor(e,n,i){super(new Float32Array(e),n,i)}},sy=new Xi,uo=new z,yd=new z,Gs=class{constructor(e=new z,n=-1){this.isSphere=!0,this.center=e,this.radius=n}set(e,n){return this.center.copy(e),this.radius=n,this}setFromPoints(e,n){let i=this.center;n!==void 0?i.copy(n):sy.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let n=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=n*n}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,n){let i=this.center.distanceToSquared(e);return n.copy(e),i>this.radius*this.radius&&(n.sub(this.center).normalize(),n.multiplyScalar(this.radius).add(this.center)),n}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;uo.subVectors(e,this.center);let n=uo.lengthSq();if(n>this.radius*this.radius){let i=Math.sqrt(n),s=(i-this.radius)*.5;this.center.addScaledVector(uo,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(yd.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(uo.copy(e.center).add(yd)),this.expandByPoint(uo.copy(e.center).sub(yd))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ry=0,si=new yt,Md=new gn,ha=new z,Hn=new Xi,fo=new Xi,Bi=new z,Gl=new z,Vl=new z,Pn=class t extends Hi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ry++}),this.uuid=Jo(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(zx(e)?Eo:To)(e,1):this.index=e,this}setIndirect(e,n=0){return this.indirect=e,this.indirectOffset=n,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,n){return this.attributes[e]=n,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,n,i=0){this.groups.push({start:e,count:n,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,n){this.drawRange.start=e,this.drawRange.count=n}applyMatrix4(e){let n=this.attributes.position;n!==void 0&&(n.applyMatrix4(e),n.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new He().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return si.makeRotationFromQuaternion(e),this.applyMatrix4(si),this}rotateX(e){return si.makeRotationX(e),this.applyMatrix4(si),this}rotateY(e){return si.makeRotationY(e),this.applyMatrix4(si),this}rotateZ(e){return si.makeRotationZ(e),this.applyMatrix4(si),this}translate(e,n,i){return si.makeTranslation(e,n,i),this.applyMatrix4(si),this}scale(e,n,i){return si.makeScale(e,n,i),this.applyMatrix4(si),this}lookAt(e){return Md.lookAt(e),Md.updateMatrix(),this.applyMatrix4(Md.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ha).negate(),this.translate(ha.x,ha.y,ha.z),this}setFromPoints(e){let n=this.getAttribute("position");if(n===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new gt(i,3))}else{let i=Math.min(e.length,n.count);for(let s=0;s<i;s++){let r=e[s];n.setXYZ(s,r.x,r.y,r.z||0)}e.length>n.count&&Ve("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),n.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Xi);let e=this.attributes.position,n=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ze("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),n)for(let i=0,s=n.length;i<s;i++){let r=n[i];Hn.setFromBufferAttribute(r),this.morphTargetsRelative?(Gl.addVectors(this.boundingBox.min,Hn.min),Vl.addVectors(this.boundingBox.max,Hn.max),this.boundingBox.expandByPoint(Gl),this.boundingBox.expandByPoint(Vl)):(this.boundingBox.expandByPoint(Hn.min),this.boundingBox.expandByPoint(Hn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ze('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Gs);let e=this.attributes.position,n=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ze("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(e){let i=this.boundingSphere.center;if(Hn.setFromBufferAttribute(e),n)for(let r=0,a=n.length;r<a;r++){let o=n[r];fo.setFromBufferAttribute(o),this.morphTargetsRelative?(Gl.addVectors(Hn.min,fo.min),Vl.addVectors(Hn.max,fo.max),Hn.expandByPoint(Gl),Hn.expandByPoint(Vl)):(Hn.expandByPoint(fo.min),Hn.expandByPoint(fo.max))}Hn.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Bi.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Bi));if(n)for(let r=0,a=n.length;r<a;r++){let o=n[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Bi.fromBufferAttribute(o,c),l&&(ha.fromBufferAttribute(e,c),Bi.add(ha)),s=Math.max(s,i.distanceToSquared(Bi))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ze('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,n=this.attributes;if(e===null||n.position===void 0||n.normal===void 0||n.uv===void 0){ze("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=n.position,s=n.normal,r=n.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new bi(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let C=0;C<i.count;C++)o[C]=new z,l[C]=new z;let h=new z,u=new z,d=new z,p=new Ye,_=new Ye,v=new Ye,f=new z,g=new z;function S(C,R,N){c[C]=c[R]=c[N]=1,h.fromBufferAttribute(i,C),u.fromBufferAttribute(i,R),d.fromBufferAttribute(i,N),p.fromBufferAttribute(r,C),_.fromBufferAttribute(r,R),v.fromBufferAttribute(r,N),u.sub(h),d.sub(h),_.sub(p),v.sub(p);let F=1/(_.x*v.y-v.x*_.y);isFinite(F)&&(f.copy(u).multiplyScalar(v.y).addScaledVector(d,-_.y).multiplyScalar(F),g.copy(d).multiplyScalar(_.x).addScaledVector(u,-v.x).multiplyScalar(F),o[C].add(f),o[R].add(f),o[N].add(f),l[C].add(g),l[R].add(g),l[N].add(g))}let A=this.groups;A.length===0&&(A=[{start:0,count:e.count}]);for(let C=0,R=A.length;C<R;++C){let N=A[C],F=N.start,L=N.count;for(let B=F,H=Math.min(e.count,F+L);B<H;B+=3)S(e.getX(B+0),e.getX(B+1),e.getX(B+2))}let w=new z,T=new z,x=new z,m=new z;function b(C){x.fromBufferAttribute(s,C),m.copy(x);let R=o[C];w.copy(R),w.sub(x.multiplyScalar(x.dot(R))).normalize(),w.lengthSq()===0&&(Math.abs(m.x)<.9?w.set(1,0,0):w.set(0,1,0),w.crossVectors(m,w).normalize()),T.crossVectors(m,R);let F=T.dot(l[C])<0?-1:1;a.setXYZW(C,w.x,w.y,w.z,F)}for(let C=0,R=i.count;C<R;++C)c[C]&&b(C);this._transformed=!0}computeVertexNormals(){let e=this.index,n=this.getAttribute("position");if(n!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==n.count)i=new bi(new Float32Array(n.count*3),3),this.setAttribute("normal",i);else for(let d=0,p=i.count;d<p;d++)i.setXYZ(d,0,0,0);let s=new z,r=new z,a=new z,o=new z,l=new z,c=new z,h=new z,u=new z;if(e)for(let d=0,p=e.count;d<p;d+=3){let _=e.getX(d+0),v=e.getX(d+1),f=e.getX(d+2);s.fromBufferAttribute(n,_),r.fromBufferAttribute(n,v),a.fromBufferAttribute(n,f),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,_),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,f),o.add(h),l.add(h),c.add(h),i.setXYZ(_,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(f,c.x,c.y,c.z)}else for(let d=0,p=n.count;d<p;d+=3)s.fromBufferAttribute(n,d+0),r.fromBufferAttribute(n,d+1),a.fromBufferAttribute(n,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let n=0,i=e.count;n<i;n++)Bi.fromBufferAttribute(e,n),Bi.normalize(),e.setXYZ(n,Bi.x,Bi.y,Bi.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),p=0,_=0;for(let v=0,f=l.length;v<f;v++){o.isInterleavedBufferAttribute?p=l[v]*o.data.stride+o.offset:p=l[v]*h;for(let g=0;g<h;g++)d[_++]=c[p++]}return new bi(d,h,u)}if(this.index===null)return Ve("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let n=new t,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);n.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],p=e(d,i);l.push(p)}n.morphAttributes[o]=l}n.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];n.addGroup(c.start,c.count,c.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let n=this.index;n!==null&&(e.data.index={type:n.array.constructor.name,array:Array.prototype.slice.call(n.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let p=c[u];h.push(p.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let n={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(n))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,p=u.length;d<p;d++)h.push(u[d].clone(n));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Sd=new z,ay=new z,oy=new He,Si=class{constructor(e=new z(1,0,0),n=0){this.isPlane=!0,this.normal=e,this.constant=n}set(e,n){return this.normal.copy(e),this.constant=n,this}setComponents(e,n,i,s){return this.normal.set(e,n,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,n){return this.normal.copy(e),this.constant=-n.dot(this.normal),this}setFromCoplanarPoints(e,n,i){let s=Sd.subVectors(i,n).cross(ay.subVectors(e,n)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,n){return n.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,n,i=!0){let s=e.delta(Sd),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?n.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:n.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let n=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return n<0&&i>0||i<0&&n>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,n){let i=n||oy.getNormalMatrix(e),s=this.coplanarPoint(Sd).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},ly=0,Vs=class extends Hi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ly++}),this.uuid=Jo(),this.name="",this.type="Material",this.blending=Aa,this.side=js,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Od,this.blendDst=Bd,this.blendEquation=Tr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new je(0,0,0),this.blendAlpha=0,this.depthFunc=ga,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=D0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=lc,this.stencilZFail=lc,this.stencilZPass=lc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let n in e){let i=e[n];if(i===void 0){Ve(`Material: parameter '${n}' has value of undefined.`);continue}let s=this[n];if(s===void 0){Ve(`Material: '${n}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[n]=i}}toJSON(e){let n=e===void 0||typeof e=="string";n&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(n){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,n){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new je().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Si().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=n[e.map]||null),e.matcap!==void 0&&(this.matcap=n[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=n[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=n[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=n[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Ye().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=n[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=n[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=n[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=n[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=n[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=n[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=n[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=n[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=n[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=n[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=n[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=n[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=n[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=n[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ye().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=n[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=n[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=n[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=n[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=n[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=n[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=n[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=n[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let n=e.clippingPlanes,i=null;if(n!==null){let s=n.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=n[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var ps=new z,bd=new z,Hl=new z,Wl=new z,Sc=class{constructor(e=new z,n=new z(0,0,-1)){this.origin=e,this.direction=n}set(e,n){return this.origin.copy(e),this.direction.copy(n),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,n){return n.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ps)),this}closestPointToPoint(e,n){n.subVectors(e,this.origin);let i=n.dot(this.direction);return i<0?n.copy(this.origin):n.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let n=ps.subVectors(e,this.origin).dot(this.direction);return n<0?this.origin.distanceToSquared(e):(ps.copy(this.origin).addScaledVector(this.direction,n),ps.distanceToSquared(e))}distanceSqToSegment(e,n,i,s){bd.copy(e).add(n).multiplyScalar(.5),Hl.copy(n).sub(e).normalize(),Wl.copy(this.origin).sub(bd);let r=e.distanceTo(n)*.5,a=-this.direction.dot(Hl),o=Wl.dot(this.direction),l=-Wl.dot(Hl),c=Wl.lengthSq(),h=Math.abs(1-a*a),u,d,p,_;if(h>0)if(u=a*l-o,d=a*o-l,_=r*h,u>=0)if(d>=-_)if(d<=_){let v=1/h;u*=v,d*=v,p=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;else d<=-_?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c):d<=_?(u=0,d=Math.min(Math.max(-r,-l),r),p=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(bd).addScaledVector(Hl,d),p}intersectSphere(e,n){if(e.radius<0)return null;ps.subVectors(e.center,this.origin);let i=ps.dot(this.direction),s=ps.dot(ps)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,n):this.at(o,n)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let n=e.normal.dot(this.direction);if(n===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/n;return i>=0?i:null}intersectPlane(e,n){let i=this.distanceToPlane(e);return i===null?null:this.at(i,n)}intersectsPlane(e){let n=e.distanceToPoint(this.origin);return n===0||e.normal.dot(this.direction)*n<0}intersectBox(e,n){let i,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(i=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,n)}intersectsBox(e){return this.intersectBox(e,ps)!==null}intersectTriangle(e,n,i,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=e.x-a.x,d=e.y-a.y,p=e.z-a.z,_=n.x-a.x,v=n.y-a.y,f=n.z-a.z,g=i.x-a.x,S=i.y-a.y,A=i.z-a.z,w=Math.abs(l),T=Math.abs(c),x=Math.abs(h),m,b,C,R,N,F,L,B,H,j,V,Z;if(w>=T&&w>=x?(C=l,F=u,H=_,Z=g,l>=0?(m=c,b=h,R=d,N=p,L=v,B=f,j=S,V=A):(m=h,b=c,R=p,N=d,L=f,B=v,j=A,V=S)):T>=x?(C=c,F=d,H=v,Z=S,c>=0?(m=h,b=l,R=p,N=u,L=f,B=_,j=A,V=g):(m=l,b=h,R=u,N=p,L=_,B=f,j=g,V=A)):(C=h,F=p,H=f,Z=A,h>=0?(m=l,b=c,R=u,N=d,L=_,B=v,j=g,V=S):(m=c,b=l,R=d,N=u,L=v,B=_,j=S,V=g)),C===0)return null;let W=m/C,K=b/C,ve=1/C,ye=R-W*F,tt=N-K*F,Y=L-W*H,me=B-K*H,be=j-W*Z,Fe=V-K*Z,ge=be*me-Fe*Y,$e=ye*Fe-tt*be,Ht=Y*tt-me*ye;if(s){if(ge<0||$e<0||Ht<0)return null}else if((ge<0||$e<0||Ht<0)&&(ge>0||$e>0||Ht>0))return null;let Oe=ge+$e+Ht;if(Oe===0)return null;let _t=ve*(ge*F+$e*H+Ht*Z);return(Oe>0?_t<0:_t>0)?null:this.at(_t/Oe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Tn=class extends Vs{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gs,this.combine=kc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Xm=new yt,Sr=new Sc,Xl=new Gs,$m=new z,$l=new z,ql=new z,Yl=new z,qm=new z,Ym=new z,jm=new z,jl=new Ye,Jl=new Ye,Zl=new Ye,wd=new St,Kl=new St,Jm=new z,Ql=new z,dt=class extends gn{constructor(e=new Pn,n=new Tn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=n,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,n){return super.copy(e,n),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let n=this.geometry.morphAttributes,i=Object.keys(n);if(i.length>0){let s=n[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,n){return this.getVertexAttribute("position",e,n)}getVertexAttribute(e,n,i){let s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;i.fromBufferAttribute(r,n);let l=this.morphTargetInfluences;if(a&&l){Kl.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(wd.fromBufferAttribute(a[c],n),o?Kl.addScaledVector(wd,u):Kl.addScaledVector(wd.sub(i),u))}i.add(Kl)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,n){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Xl.copy(i.boundingSphere),Xl.applyMatrix4(r),Sr.copy(e.ray).recast(e.near),!(Xl.containsPoint(Sr.origin)===!1&&(Sr.intersectSphere(Xl,$m)===null||Sr.origin.distanceToSquared($m)>(e.far-e.near)**2))&&(Xm.copy(r).invert(),Sr.copy(e.ray).applyMatrix4(Xm),!(i.boundingBox!==null&&Sr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,n,Sr)))}_computeIntersections(e,n,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,v=d.length;_<v;_++){let f=d[_],g=a[f.materialIndex],S=Math.max(f.start,p.start),A=Math.min(o.count,Math.min(f.start+f.count,p.start+p.count));for(let w=S,T=A;w<T;w+=3){let x=o.getX(w),m=o.getX(w+1),b=o.getX(w+2);s=ec(this,g,e,i,c,h,u,x,m,b),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=f.materialIndex,n.push(s))}}else{let _=Math.max(0,p.start),v=Math.min(o.count,p.start+p.count);for(let f=_,g=v;f<g;f+=3){let S=o.getX(f),A=o.getX(f+1),w=o.getX(f+2);s=ec(this,a,e,i,c,h,u,S,A,w),s&&(s.faceIndex=Math.floor(f/3),n.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,v=d.length;_<v;_++){let f=d[_],g=a[f.materialIndex],S=Math.max(f.start,p.start),A=Math.min(l.count,Math.min(f.start+f.count,p.start+p.count));for(let w=S,T=A;w<T;w+=3){let x=w,m=w+1,b=w+2;s=ec(this,g,e,i,c,h,u,x,m,b),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=f.materialIndex,n.push(s))}}else{let _=Math.max(0,p.start),v=Math.min(l.count,p.start+p.count);for(let f=_,g=v;f<g;f+=3){let S=f,A=f+1,w=f+2;s=ec(this,a,e,i,c,h,u,S,A,w),s&&(s.faceIndex=Math.floor(f/3),n.push(s))}}}};function cy(t,e,n,i,s,r,a,o){let l;if(e.side===En?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===js,o),l===null)return null;Ql.copy(o),Ql.applyMatrix4(t.matrixWorld);let c=n.ray.origin.distanceTo(Ql);return c<n.near||c>n.far?null:{distance:c,point:Ql.clone(),object:t}}function ec(t,e,n,i,s,r,a,o,l,c){t.getVertexAttribute("position",o,$l),t.getVertexAttribute("position",l,ql),t.getVertexAttribute("position",c,Yl);let h=cy(t,e,n,i,$l,ql,Yl,Jm);if(h){let u=new z;wo.getBarycoord(Jm,$l,ql,Yl,u),s&&(t.getVertexAttribute("uv",o,jl),t.getVertexAttribute("uv",l,Jl),t.getVertexAttribute("uv",c,Zl),h.uv=new Ye().addScaledVector(jl,u.x).addScaledVector(Jl,u.y).addScaledVector(Zl,u.z)),r&&(t.getVertexAttribute("uv1",o,jl),t.getVertexAttribute("uv1",l,Jl),t.getVertexAttribute("uv1",c,Zl),h.uv1=new Ye().addScaledVector(jl,u.x).addScaledVector(Jl,u.y).addScaledVector(Zl,u.z)),a&&(t.getVertexAttribute("normal",o,qm),t.getVertexAttribute("normal",l,Ym),t.getVertexAttribute("normal",c,jm),h.normal=new z().addScaledVector(qm,u.x).addScaledVector(Ym,u.y).addScaledVector(jm,u.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new z,materialIndex:0};wo.getNormal($l,ql,Yl,d.normal),h.face=d,h.barycoord=u}return h}var Ao=class extends wn{constructor(e=null,n=1,i=1,s,r,a,o,l,c=Dt,h=Dt,u,d){super(null,a,o,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:n,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ro=class extends bi{constructor(e,n,i,s=1){super(e,n,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ua=new yt,Zm=new yt,tc=[],Km=new Xi,hy=new yt,po=new dt,mo=new Gs,Co=class extends dt{constructor(e,n,i){super(e,n),this.isInstancedMesh=!0,this.instanceMatrix=new Ro(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,hy)}computeBoundingBox(){let e=this.geometry,n=this.count;this.boundingBox===null&&(this.boundingBox=new Xi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<n;i++)this.getMatrixAt(i,ua),Km.copy(e.boundingBox).applyMatrix4(ua),this.boundingBox.union(Km)}computeBoundingSphere(){let e=this.geometry,n=this.count;this.boundingSphere===null&&(this.boundingSphere=new Gs),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<n;i++)this.getMatrixAt(i,ua),mo.copy(e.boundingSphere).applyMatrix4(ua),this.boundingSphere.union(mo)}copy(e,n){return super.copy(e,n),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,n){return this.instanceColor===null?n.setRGB(1,1,1):n.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,n){return n.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,n){let i=n.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,n){let i=this.matrixWorld,s=this.count;if(po.geometry=this.geometry,po.material=this.material,po.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),mo.copy(this.boundingSphere),mo.applyMatrix4(i),e.ray.intersectsSphere(mo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ua),Zm.multiplyMatrices(i,ua),po.matrixWorld=Zm,po.raycast(e,tc);for(let a=0,o=tc.length;a<o;a++){let l=tc[a];l.instanceId=r,l.object=this,n.push(l)}tc.length=0}}setColorAt(e,n){return this.instanceColor===null&&(this.instanceColor=new Ro(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),n.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,n){return n.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,n){let i=n.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Ao(new Float32Array(s*this.count),s,this.count,Wc,Yn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},br=new Gs,uy=new Ye(.5,.5),nc=new z,Hs=class{constructor(e=new Si,n=new Si,i=new Si,s=new Si,r=new Si,a=new Si){this.planes=[e,n,i,s,r,a]}set(e,n,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(n),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let n=this.planes;for(let i=0;i<6;i++)n[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,n=ri,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],p=r[7],_=r[8],v=r[9],f=r[10],g=r[11],S=r[12],A=r[13],w=r[14],T=r[15];if(s[0].setComponents(c-a,p-h,g-_,T-S).normalize(),s[1].setComponents(c+a,p+h,g+_,T+S).normalize(),s[2].setComponents(c+o,p+u,g+v,T+A).normalize(),s[3].setComponents(c-o,p-u,g-v,T-A).normalize(),i)s[4].setComponents(l,d,f,w).normalize(),s[5].setComponents(c-l,p-d,g-f,T-w).normalize();else if(s[4].setComponents(c-l,p-d,g-f,T-w).normalize(),n===ri)s[5].setComponents(c+l,p+d,g+f,T+w).normalize();else if(n===va)s[5].setComponents(l,d,f,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+n);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),br.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let n=e.geometry;n.boundingSphere===null&&n.computeBoundingSphere(),br.copy(n.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(br)}intersectsSprite(e){br.center.set(0,0,0);let n=uy.distanceTo(e.center);return br.radius=.7071067811865476+n,br.applyMatrix4(e.matrixWorld),this.intersectsSphere(br)}intersectsSphere(e){let n=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(n[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let n=this.planes;for(let i=0;i<6;i++){let s=n[i];if(nc.x=s.normal.x>0?e.max.x:e.min.x,nc.y=s.normal.y>0?e.max.y:e.min.y,nc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(nc)<0)return!1}return!0}containsPoint(e){let n=this.planes;for(let i=0;i<6;i++)if(n[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Qm=new yt,bc=class t{constructor(){this.coordinateSystem=ri,this._frustums=[],this._count=0}setFromArrayCamera(e){let n=e.cameras,i=this._frustums;for(let s=0;s<n.length;s++){let r=n[s];Qm.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new Hs),i[s].setFromProjectionMatrix(Qm,r.coordinateSystem,r.reversedDepth)}return this._count=n.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsBox(e))return!0;return!1}containsPoint(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let n=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)n[s]===void 0&&(n[s]=new Hs),n[s].copy(i[s]);return this._count=e._count,this}clone(){return new t().copy(this)}};var Io=class extends wn{constructor(e=[],n=ys,i,s,r,a,o,l,c,h){super(e,n,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Po=class extends wn{constructor(e,n,i,s,r,a,o,l,c){super(e,n,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var _s=class extends wn{constructor(e,n,i=wi,s,r,a,o=Dt,l=Dt,c,h=Vi,u=1){if(h!==Vi&&h!==Yi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:n,depth:u};super(d,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ya(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let n=super.toJSON(e);return n.compareFunction=this.compareFunction,n}},Lo=class extends _s{constructor(e,n=wi,i=ys,s,r,a=Dt,o=Dt,l,c=Vi){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,n,i,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Do=class extends wn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ln=class t extends Pn{constructor(e=1,n=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:n,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,p=0;_("z","y","x",-1,-1,i,n,e,a,r,0),_("z","y","x",1,-1,i,n,-e,a,r,1),_("x","z","y",1,1,e,i,n,s,a,2),_("x","z","y",1,-1,e,i,-n,s,a,3),_("x","y","z",1,-1,e,n,i,s,r,4),_("x","y","z",-1,-1,e,n,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new gt(c,3)),this.setAttribute("normal",new gt(h,3)),this.setAttribute("uv",new gt(u,2));function _(v,f,g,S,A,w,T,x,m,b,C){let R=w/m,N=T/b,F=w/2,L=T/2,B=x/2,H=m+1,j=b+1,V=0,Z=0,W=new z;for(let K=0;K<j;K++){let ve=K*N-L;for(let ye=0;ye<H;ye++){let tt=ye*R-F;W[v]=tt*S,W[f]=ve*A,W[g]=B,c.push(W.x,W.y,W.z),W[v]=0,W[f]=0,W[g]=x>0?1:-1,h.push(W.x,W.y,W.z),u.push(ye/m),u.push(1-K/b),V+=1}}for(let K=0;K<b;K++)for(let ve=0;ve<m;ve++){let ye=d+ve+H*K,tt=d+ve+H*(K+1),Y=d+(ve+1)+H*(K+1),me=d+(ve+1)+H*K;l.push(ye,tt,me),l.push(tt,Y,me),Z+=6}o.addGroup(p,Z,C),p+=Z,d+=V}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},Ws=class t extends Pn{constructor(e=1,n=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:n,capSegments:i,radialSegments:s,heightSegments:r},n=Math.max(0,n),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=n/2,u=Math.PI/2*e,d=n,p=2*u+d,_=i*2+r,v=s+1,f=new z,g=new z;for(let S=0;S<=_;S++){let A=0,w=0,T=0,x=0;if(S<=i){let C=S/i,R=C*Math.PI/2;w=-h-e*Math.cos(R),T=e*Math.sin(R),x=-e*Math.cos(R),A=C*u}else if(S<=i+r){let C=(S-i)/r;w=-h+C*n,T=e,x=0,A=u+C*d}else{let C=(S-i-r)/i,R=C*Math.PI/2;w=h+e*Math.sin(R),T=e*Math.cos(R),x=e*Math.sin(R),A=u+d+C*u}let m=Math.max(0,Math.min(1,A/p)),b=0;S===0?b=-.5/s:S===_&&(b=.5/s);for(let C=0;C<=s;C++){let R=C/s,N=R*Math.PI*2,F=Math.sin(N),L=Math.cos(N);g.x=-T*L,g.y=w,g.z=T*F,o.push(g.x,g.y,g.z),f.set(-T*L,x,T*F),f.normalize(),l.push(f.x,f.y,f.z),c.push(R+b,m)}if(S>0){let C=(S-1)*v;for(let R=0;R<s;R++){let N=C+R,F=C+R+1,L=S*v+R,B=S*v+R+1;a.push(N,F,L),a.push(F,B,L)}}}this.setIndex(a),this.setAttribute("position",new gt(o,3)),this.setAttribute("normal",new gt(l,3)),this.setAttribute("uv",new gt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Sa=class t extends Pn{constructor(e=1,n=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:n,thetaStart:i,thetaLength:s},n=Math.max(3,n);let r=[],a=[],o=[],l=[],c=new z,h=new Ye;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=n;u++,d+=3){let p=i+u/n*s;c.x=e*Math.cos(p),c.y=e*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/e+1)/2,h.y=(a[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=n;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new gt(a,3)),this.setAttribute("normal",new gt(o,3)),this.setAttribute("uv",new gt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Xs=class t extends Pn{constructor(e=1,n=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:n,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],p=[],_=0,v=[],f=i/2,g=0;S(),a===!1&&(e>0&&A(!0),n>0&&A(!1)),this.setIndex(h),this.setAttribute("position",new gt(u,3)),this.setAttribute("normal",new gt(d,3)),this.setAttribute("uv",new gt(p,2));function S(){let w=new z,T=new z,x=0,m=(n-e)/i;for(let b=0;b<=r;b++){let C=[],R=b/r,N=R*(n-e)+e;for(let F=0;F<=s;F++){let L=F/s,B=L*l+o,H=Math.sin(B),j=Math.cos(B);T.x=N*H,T.y=-R*i+f,T.z=N*j,u.push(T.x,T.y,T.z),w.set(H,m,j).normalize(),d.push(w.x,w.y,w.z),p.push(L,1-R),C.push(_++)}v.push(C)}for(let b=0;b<s;b++)for(let C=0;C<r;C++){let R=v[C][b],N=v[C+1][b],F=v[C+1][b+1],L=v[C][b+1];(e>0||C!==0)&&(h.push(R,N,L),x+=3),(n>0||C!==r-1)&&(h.push(N,F,L),x+=3)}c.addGroup(g,x,0),g+=x}function A(w){let T=_,x=new Ye,m=new z,b=0,C=w===!0?e:n,R=w===!0?1:-1;for(let F=1;F<=s;F++)u.push(0,f*R,0),d.push(0,R,0),p.push(.5,.5),_++;let N=_;for(let F=0;F<=s;F++){let B=F/s*l+o,H=Math.cos(B),j=Math.sin(B);m.x=C*j,m.y=f*R,m.z=C*H,u.push(m.x,m.y,m.z),d.push(0,R,0),x.x=H*.5+.5,x.y=j*.5*R+.5,p.push(x.x,x.y),_++}for(let F=0;F<s;F++){let L=T+F,B=N+F;w===!0?h.push(B,B+1,L):h.push(B+1,B,L),b+=3}c.addGroup(g,b,w===!0?1:2),g+=b}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var vs=class t extends Pn{constructor(e=1,n=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:n,widthSegments:i,heightSegments:s};let r=e/2,a=n/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,u=e/o,d=n/l,p=[],_=[],v=[],f=[];for(let g=0;g<h;g++){let S=g*d-a;for(let A=0;A<c;A++){let w=A*u-r;_.push(w,-S,0),v.push(0,0,1),f.push(A/o),f.push(1-g/l)}}for(let g=0;g<l;g++)for(let S=0;S<o;S++){let A=S+c*g,w=S+c*(g+1),T=S+1+c*(g+1),x=S+1+c*g;p.push(A,w,x),p.push(w,T,x)}this.setIndex(p),this.setAttribute("position",new gt(_,3)),this.setAttribute("normal",new gt(v,3)),this.setAttribute("uv",new gt(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.width,e.height,e.widthSegments,e.heightSegments)}},ba=class t extends Pn{constructor(e=.5,n=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:n,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],h=[],u=e,d=(n-e)/s,p=new z,_=new Ye;for(let v=0;v<=s;v++){for(let f=0;f<=i;f++){let g=r+f/i*a;p.x=u*Math.cos(g),p.y=u*Math.sin(g),l.push(p.x,p.y,p.z),c.push(0,0,1),_.x=(p.x/n+1)/2,_.y=(p.y/n+1)/2,h.push(_.x,_.y)}u+=d}for(let v=0;v<s;v++){let f=v*(i+1);for(let g=0;g<i;g++){let S=g+f,A=S,w=S+i+1,T=S+i+2,x=S+1;o.push(A,w,x),o.push(w,T,x)}}this.setIndex(o),this.setAttribute("position",new gt(l,3)),this.setAttribute("normal",new gt(c,3)),this.setAttribute("uv",new gt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var xs=class t extends Pn{constructor(e=1,n=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:n,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},n=Math.max(3,Math.floor(n)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new z,d=new z,p=[],_=[],v=[],f=[];for(let g=0;g<=i;g++){let S=[],A=g/i,w=a+A*o,T=e*Math.cos(w),x=Math.sqrt(e*e-T*T),m=0;g===0&&a===0?m=.5/n:g===i&&l===Math.PI&&(m=-.5/n);for(let b=0;b<=n;b++){let C=b/n,R=s+C*r;u.x=-x*Math.cos(R),u.y=T,u.z=x*Math.sin(R),_.push(u.x,u.y,u.z),d.copy(u).normalize(),v.push(d.x,d.y,d.z),f.push(C+m,1-A),S.push(c++)}h.push(S)}for(let g=0;g<i;g++)for(let S=0;S<n;S++){let A=h[g][S+1],w=h[g][S],T=h[g+1][S],x=h[g+1][S+1];(g!==0||a>0)&&p.push(A,w,x),(g!==i-1||l<Math.PI)&&p.push(w,T,x)}this.setIndex(p),this.setAttribute("position",new gt(_,3)),this.setAttribute("normal",new gt(v,3)),this.setAttribute("uv",new gt(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var No=class t extends Pn{constructor(e=1,n=.4,i=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:n,radialSegments:i,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),s=Math.floor(s);let l=[],c=[],h=[],u=[],d=new z,p=new z,_=new z;for(let v=0;v<=i;v++){let f=a+v/i*o;for(let g=0;g<=s;g++){let S=g/s*r;p.x=(e+n*Math.cos(f))*Math.cos(S),p.y=(e+n*Math.cos(f))*Math.sin(S),p.z=n*Math.sin(f),c.push(p.x,p.y,p.z),d.x=e*Math.cos(S),d.y=e*Math.sin(S),_.subVectors(p,d).normalize(),h.push(_.x,_.y,_.z),u.push(g/s),u.push(v/i)}}for(let v=1;v<=i;v++)for(let f=1;f<=s;f++){let g=(s+1)*v+f-1,S=(s+1)*(v-1)+f-1,A=(s+1)*(v-1)+f,w=(s+1)*v+f;l.push(g,S,w),l.push(S,A,w)}this.setIndex(l),this.setAttribute("position",new gt(c,3)),this.setAttribute("normal",new gt(h,3)),this.setAttribute("uv",new gt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function Rr(t){let e={};for(let n in t){e[n]={};for(let i in t[n]){let s=t[n][i];if(e0(s))s.isRenderTargetTexture?(Ve("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[n][i]=null):e[n][i]=s.clone();else if(Array.isArray(s))if(e0(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[n][i]=r}else e[n][i]=s.slice();else e[n][i]=s}}return e}function _n(t){let e={};for(let n=0;n<t.length;n++){let i=Rr(t[n]);for(let s in i)e[s]=i[s]}return e}function e0(t){return t&&(t.isColor||t.isMatrix3||t.isMatrix4||t.isVector2||t.isVector3||t.isVector4||t.isTexture||t.isQuaternion)}function dy(t){let e=[];for(let n=0;n<t.length;n++)e.push(t[n].clone());return e}function of(t){let e=t.getRenderTarget();return e===null?t.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:st.workingColorSpace}var X0={clone:Rr,merge:_n},fy=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,py=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,$i=class extends Vs{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=fy,this.fragmentShader=py,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Rr(e.uniforms),this.uniformsGroups=dy(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let n=super.toJSON(e);n.glslVersion=this.glslVersion,n.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?n.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?n.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?n.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?n.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?n.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?n.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?n.uniforms[s]={type:"m4",value:a.toArray()}:n.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(n.defines=this.defines),n.vertexShader=this.vertexShader,n.fragmentShader=this.fragmentShader,n.lights=this.lights,n.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(n.extensions=i),n}fromJSON(e,n){if(super.fromJSON(e,n),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=n[s.value]||null;break;case"c":this.uniforms[i].value=new je().setHex(s.value);break;case"v2":this.uniforms[i].value=new Ye().fromArray(s.value);break;case"v3":this.uniforms[i].value=new z().fromArray(s.value);break;case"v4":this.uniforms[i].value=new St().fromArray(s.value);break;case"m3":this.uniforms[i].value=new He().fromArray(s.value);break;case"m4":this.uniforms[i].value=new yt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},wc=class extends $i{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var wa=class extends Vs{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new je(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=wh,this.normalScale=new Ye(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gs,this.combine=kc,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Tc=class extends Vs{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=P0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ec=class extends Vs{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function da(t,e){return!t||t.constructor===e?t:typeof e.BYTES_PER_ELEMENT=="number"?new e(t):Array.prototype.slice.call(t)}function ic(t){return t!==void 0&&t.inTangents!==void 0&&t.outTangents!==void 0}var $s=class{constructor(e,n,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new n.constructor(i),this.sampleValues=n,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let n=this.parameterPositions,i=this._cachedIndex,s=n[i],r=n[i-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=n.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=n[++i],e<s)break t}a=n.length;break n}if(!(e>=r)){let o=n[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=n[--i-1],e>=r)break t}a=i,i=0;break n}break e}for(;i<a;){let o=i+a>>>1;e<n[o]?a=o:i=o+1}if(s=n[i],r=n[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=n.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let n=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)n[a]=i[r+a];return n}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ac=class extends $s{constructor(e,n,i,s){super(e,n,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ad,endingEnd:Ad}}intervalChanged_(e,n,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Rd:r=e,o=2*n-i;break;case Cd:r=s.length-2,o=n+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Rd:a=e,l=2*i-n;break;case Cd:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=n}let c=(i-n)*.5,h=this.valueSize;this._weightPrev=c/(n-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,p=this._weightNext,_=(i-n)/(s-n),v=_*_,f=v*_,g=-d*f+2*d*v-d*_,S=(1+d)*f+(-1.5-2*d)*v+(-.5+d)*_+1,A=(-1-p)*f+(1.5+p)*v+.5*_,w=p*f-p*v;for(let T=0;T!==o;++T)r[T]=g*a[h+T]+S*a[c+T]+A*a[l+T]+w*a[u+T];return r}},Rc=class extends $s{constructor(e,n,i,s){super(e,n,i,s)}interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-n)/(s-n),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},Cc=class extends $s{constructor(e,n,i,s){super(e,n,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Ic=class extends $s{interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let _=(i-n)/(s-n),v=1-_;for(let f=0;f!==o;++f)r[f]=a[c+f]*v+a[l+f]*_;return r}let d=o*2,p=e-1;for(let _=0;_!==o;++_){let v=a[c+_],f=a[l+_],g=p*d+_*2,S=u[g],A=u[g+1],w=e*d+_*2,T=h[w],x=h[w+1],m=gy(i,n,S,T,s);r[_]=$0(m,v,A,x,f)}return r}};function $0(t,e,n,i,s){let r=1-t;return r*r*r*e+3*r*r*t*n+3*r*t*t*i+t*t*t*s}function my(t,e,n,i,s){let r=1-t;return 3*r*r*(n-e)+6*r*t*(i-n)+3*t*t*(s-i)}function gy(t,e,n,i,s){let r=(t-e)/(s-e);for(let a=0;a<8;a++){let o=$0(r,e,n,i,s)-t;if(Math.abs(o)<1e-10)break;let l=my(r,e,n,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var qn=class{constructor(e,n,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(n===void 0||n.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=da(n,this.TimeBufferType),this.values=da(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let n=e.constructor,i;if(n.toJSON!==this.toJSON)i=n.toJSON(e);else{i={name:e.name,times:da(e.times,Array),values:da(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),ic(e.settings)&&(i.settings={inTangents:da(e.settings.inTangents,Array),outTangents:da(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Cc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Rc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ac(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let n=new Ic(this.times,this.values,this.getValueSize(),e);return this.settings&&(n.inTangents=this.settings.inTangents,n.outTangents=this.settings.outTangents),n}setInterpolation(e){let n;switch(e){case go:n=this.InterpolantFactoryMethodDiscrete;break;case _c:n=this.InterpolantFactoryMethodLinear;break;case oc:n=this.InterpolantFactoryMethodSmooth;break;case Ed:n=this.InterpolantFactoryMethodBezier;break}if(n===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Ve("KeyframeTrack:",i),this}return this.createInterpolant=n,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return go;case this.InterpolantFactoryMethodLinear:return _c;case this.InterpolantFactoryMethodSmooth:return oc;case this.InterpolantFactoryMethodBezier:return Ed}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let n=this.times;for(let i=0,s=n.length;i!==s;++i)n[i]+=e;ic(this.settings)&&(t0(this.settings.inTangents,e),t0(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let n=this.times;for(let i=0,s=n.length;i!==s;++i)n[i]*=e;ic(this.settings)&&(n0(this.settings.inTangents,e),n0(this.settings.outTangents,e))}return this}trim(e,n){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>n;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,n=this.getValueSize();n-Math.floor(n)!==0&&(ze("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(ze("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){ze("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){ze("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&Vx(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){ze("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),n=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===oc,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let u=o*i,d=u-i,p=u+i;for(let _=0;_!==i;++_){let v=n[u+_];if(v!==n[d+_]||v!==n[p+_]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*i,d=a*i;for(let p=0;p!==i;++p)n[d+p]=n[u+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)n[l+c]=n[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=n.slice(0,a*i)):(this.times=e,this.values=n),this}clone(){let e=this.times.slice(),n=this.values.slice(),i=this.constructor,s=new i(this.name,e,n);return s.createInterpolant=this.createInterpolant,ic(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function t0(t,e){for(let n=0,i=t.length;n!==i;n+=2)t[n]+=e}function n0(t,e){for(let n=0,i=t.length;n!==i;n+=2)t[n]*=e}qn.prototype.ValueTypeName="";qn.prototype.TimeBufferType=Float32Array;qn.prototype.ValueBufferType=Float32Array;qn.prototype.DefaultInterpolation=_c;var qs=class extends qn{constructor(e,n,i){super(e,n,i)}};qs.prototype.ValueTypeName="bool";qs.prototype.ValueBufferType=Array;qs.prototype.DefaultInterpolation=go;qs.prototype.InterpolantFactoryMethodLinear=void 0;qs.prototype.InterpolantFactoryMethodSmooth=void 0;var Pc=class extends qn{constructor(e,n,i,s){super(e,n,i,s)}};Pc.prototype.ValueTypeName="color";var Lc=class extends qn{constructor(e,n,i,s){super(e,n,i,s)}};Lc.prototype.ValueTypeName="number";var Dc=class extends $s{constructor(e,n,i,s){super(e,n,i,s)}interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-n)/(s-n),c=e*o;for(let h=c+o;c!==h;c+=4)Wi.slerpFlat(r,0,a,c-o,a,c,l);return r}},Fo=class extends qn{constructor(e,n,i,s){super(e,n,i,s)}InterpolantFactoryMethodLinear(e){return new Dc(this.times,this.values,this.getValueSize(),e)}};Fo.prototype.ValueTypeName="quaternion";Fo.prototype.InterpolantFactoryMethodSmooth=void 0;var Ys=class extends qn{constructor(e,n,i){super(e,n,i)}};Ys.prototype.ValueTypeName="string";Ys.prototype.ValueBufferType=Array;Ys.prototype.DefaultInterpolation=go;Ys.prototype.InterpolantFactoryMethodLinear=void 0;Ys.prototype.InterpolantFactoryMethodSmooth=void 0;var Nc=class extends qn{constructor(e,n,i,s){super(e,n,i,s)}};Nc.prototype.ValueTypeName="vector";var Fc=class{constructor(e,n,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=n,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let p=c[u],_=c[u+1];if(p.global&&(p.lastIndex=0),p.test(h))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},q0=new Fc,Uc=class{constructor(e){this.manager=e!==void 0?e:q0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,n){let i=this;return new Promise(function(s,r){i.load(e,s,n,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Uc.DEFAULT_MATERIAL_NAME="__DEFAULT";var Uo=class extends gn{static registerNode(e){this.prototype._lightNode=e}constructor(e,n=1){super(),this.isLight=!0,this.type="Light",this.color=new je(e),this.intensity=n}copy(e,n){return super.copy(e,n),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let n=super.toJSON(e);return n.object.color=this.color.getHex(),n.object.intensity=this.intensity,n}},Oo=class extends Uo{constructor(e,n,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(gn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new je(n)}copy(e,n){return super.copy(e,n),this.groundColor.copy(e.groundColor),this}toJSON(e){let n=super.toJSON(e);return n.object.groundColor=this.groundColor.getHex(),n}},Td=new yt,i0=new z,s0=new z,Oc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ye(512,512),this.mapType=Nn,this.map=null,this.mapPass=null,this.matrix=new yt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Hs,this._frameExtents=new Ye(1,1),this._viewportCount=1,this._viewports=[new St(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let n=this.camera;i0.setFromMatrixPosition(e.matrixWorld),n.position.copy(i0),s0.setFromMatrixPosition(e.target.matrixWorld),n.lookAt(s0),n.updateMatrixWorld(),this._updateMatrix(n,this.matrix,this._frustum)}_updateMatrix(e,n,i,s){Td.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Td,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===va||e.reversedDepth?n.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):n.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),n.multiply(Td)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},sc=new z,rc=new Wi,ki=new z,Bo=class extends gn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new yt,this.projectionMatrix=new yt,this.projectionMatrixInverse=new yt,this.coordinateSystem=ri,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,n){return super.copy(e,n),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(sc,rc,ki),ki.x===1&&ki.y===1&&ki.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(sc,rc,ki.set(1,1,1)).invert()}updateWorldMatrix(e,n,i=!1){let s=super.updateWorldMatrix(e,n,i);return this.matrixWorld.decompose(sc,rc,ki),ki.x===1&&ki.y===1&&ki.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(sc,rc,ki.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},zs=new z,r0=new Ye,a0=new Ye,Sn=class extends Bo{constructor(e=50,n=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=n,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,n){return super.copy(e,n),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let n=.5*this.getFilmHeight()/e;this.fov=vc*2*Math.atan(n),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(nd*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return vc*2*Math.atan(Math.tan(nd*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,n,i){zs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(zs.x,zs.y).multiplyScalar(-e/zs.z),zs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(zs.x,zs.y).multiplyScalar(-e/zs.z)}getViewSize(e,n){return this.getViewBounds(e,r0,a0),n.subVectors(a0,r0)}setViewOffset(e,n,i,s,r,a){this.aspect=e/n,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=n,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,n=e*Math.tan(nd*.5*this.fov)/this.zoom,i=2*n,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,n-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,n,n-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let n=super.toJSON(e);return n.object.fov=this.fov,n.object.zoom=this.zoom,n.object.near=this.near,n.object.far=this.far,n.object.focus=this.focus,n.object.aspect=this.aspect,this.view!==null&&(n.object.view=Object.assign({},this.view)),n.object.filmGauge=this.filmGauge,n.object.filmOffset=this.filmOffset,n}};var ko=class extends Bo{constructor(e=-1,n=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=n,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,n){return super.copy(e,n),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,n,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=n,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),n=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+n,l=s-n;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let n=super.toJSON(e);return n.object.zoom=this.zoom,n.object.left=this.left,n.object.right=this.right,n.object.top=this.top,n.object.bottom=this.bottom,n.object.near=this.near,n.object.far=this.far,this.view!==null&&(n.object.view=Object.assign({},this.view)),n}},Id=class extends Oc{constructor(){super(new ko(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},zo=class extends Uo{constructor(e,n){super(e,n),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(gn.DEFAULT_UP),this.updateMatrix(),this.target=new gn,this.shadow=new Id}dispose(){super.dispose(),this.shadow.dispose()}copy(e,n){return super.copy(e,n),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let n=super.toJSON(e);return n.object.shadow=this.shadow.toJSON(),n.object.target=this.target.uuid,n}};var fa=-90,pa=1,Ta=class extends gn{constructor(e,n,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Sn(fa,pa,e,n);s.layers=this.layers,this.add(s);let r=new Sn(fa,pa,e,n);r.layers=this.layers,this.add(r);let a=new Sn(fa,pa,e,n);a.layers=this.layers,this.add(a);let o=new Sn(fa,pa,e,n);o.layers=this.layers,this.add(o);let l=new Sn(fa,pa,e,n);l.layers=this.layers,this.add(l);let c=new Sn(fa,pa,e,n);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,n=this.children.concat(),[i,s,r,a,o,l]=n;for(let c of n)this.remove(c);if(e===ri)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===va)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of n)this.add(c),c.updateMatrixWorld()}update(e,n){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;let v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let f=!1;e.isWebGLRenderer===!0?f=e.state.buffers.depth.getReversed():f=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,r),e.setRenderTarget(i,1,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,a),e.setRenderTarget(i,2,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,o),e.setRenderTarget(i,3,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,l),e.setRenderTarget(i,4,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,c),i.texture.mipmapsAutoUpdate=v,e.setRenderTarget(i,5,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,h),e.setRenderTarget(u,d,p),e.xr.enabled=_,i.texture.needsPMREMUpdate=!0}},Bc=class extends Sn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var lf="\\[\\]\\.:\\/",_y=new RegExp("["+lf+"]","g"),cf="[^"+lf+"]",vy="[^"+lf.replace("\\.","")+"]",xy=/((?:WC+[\/:])*)/.source.replace("WC",cf),yy=/(WCOD+)?/.source.replace("WCOD",vy),My=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",cf),Sy=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",cf),by=new RegExp("^"+xy+yy+My+Sy+"$"),wy=["material","materials","bones","map"],ac=["__proto__","constructor","prototype"],Pd=class{constructor(e,n,i){let s=i||wt.parseTrackName(n);this._targetGroup=e,this._bindings=e.subscribe_(n,s)}getValue(e,n){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,n)}setValue(e,n){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,n)}bind(){let e=this._bindings;for(let n=this._targetGroup.nCachedObjects_,i=e.length;n!==i;++n)e[n].bind()}unbind(){let e=this._bindings;for(let n=this._targetGroup.nCachedObjects_,i=e.length;n!==i;++n)e[n].unbind()}},wt=class t{constructor(e,n,i){this.path=n,this.parsedPath=i||t.parseTrackName(n),this.node=t.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,n,i){return e&&e.isAnimationObjectGroup?new t.Composite(e,n,i):new t(e,n,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(_y,"")}static parseTrackName(e){let n=by.exec(e);if(n===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:n[2],objectName:n[3],objectIndex:n[4],propertyName:n[5],propertyIndex:n[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);wy.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,n){if(n===void 0||n===""||n==="."||n===-1||n===e.name||n===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(n);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===n||o.uuid===n)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,n){e[n]=this.targetObject[this.propertyName]}_getValue_array(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[n++]=i[s]}_getValue_arrayElement(e,n){e[n]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,n){this.resolvedProperty.toArray(e,n)}_setValue_direct(e,n){this.targetObject[this.propertyName]=e[n]}_setValue_direct_setNeedsUpdate(e,n){this.targetObject[this.propertyName]=e[n],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,n){this.targetObject[this.propertyName]=e[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[n++]}_setValue_array_setNeedsUpdate(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[n++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[n++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,n){this.resolvedProperty[this.propertyIndex]=e[n]}_setValue_arrayElement_setNeedsUpdate(e,n){this.resolvedProperty[this.propertyIndex]=e[n],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,n){this.resolvedProperty[this.propertyIndex]=e[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,n){this.resolvedProperty.fromArray(e,n)}_setValue_fromArray_setNeedsUpdate(e,n){this.resolvedProperty.fromArray(e,n),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,n){this.resolvedProperty.fromArray(e,n),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,n){this.bind(),this.getValue(e,n)}_setValue_unbound(e,n){this.bind(),this.setValue(e,n)}bind(){let e=this.node,n=this.parsedPath,i=n.objectName,s=n.propertyName,r=n.propertyIndex;if(e||(e=t.findNode(this.rootNode,n.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ve("PropertyBinding: No target node found for track: "+this.path+".");return}if(ac.includes(i)||ac.includes(n.objectIndex)||ac.includes(s)||ac.includes(r)){ze("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let c=n.objectIndex;switch(i){case"materials":if(!e.material){ze("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ze("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ze("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ze("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ze("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){ze("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){ze("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=n.nodeName;ze("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){ze("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ze("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(a[r]===void 0){ze("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};wt.Composite=Pd;wt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};wt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};wt.prototype.GetterByBindingType=[wt.prototype._getValue_direct,wt.prototype._getValue_array,wt.prototype._getValue_arrayElement,wt.prototype._getValue_toArray];wt.prototype.SetterByBindingTypeAndVersioning=[[wt.prototype._setValue_direct,wt.prototype._setValue_direct_setNeedsUpdate,wt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[wt.prototype._setValue_array,wt.prototype._setValue_array_setNeedsUpdate,wt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[wt.prototype._setValue_arrayElement,wt.prototype._setValue_arrayElement_setNeedsUpdate,wt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[wt.prototype._setValue_fromArray,wt.prototype._setValue_fromArray_setNeedsUpdate,wt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var fE=new Float32Array(1);var Ld=class{static{this.prototype.isMatrix2=!0}constructor(e,n,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,n,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,n=0){for(let i=0;i<4;i++)this.elements[i]=e[i+n];return this}set(e,n,i,s){let r=this.elements;return r[0]=e,r[2]=n,r[1]=i,r[3]=s,this}};function hf(t,e,n,i){let s=Ty(i);switch(n){case Kd:return t*e;case Wc:return t*e/s.components*s.byteLength;case Xc:return t*e/s.components*s.byteLength;case Zs:return t*e*2/s.components*s.byteLength;case $c:return t*e*2/s.components*s.byteLength;case Qd:return t*e*3/s.components*s.byteLength;case Ei:return t*e*4/s.components*s.byteLength;case qc:return t*e*4/s.components*s.byteLength;case Wo:case Xo:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*8;case $o:case qo:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case jc:case Zc:return Math.max(t,16)*Math.max(e,8)/4;case Yc:case Jc:return Math.max(t,8)*Math.max(e,8)/2;case Kc:case Qc:case th:case nh:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*8;case eh:case Yo:case ih:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case sh:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case rh:return Math.floor((t+4)/5)*Math.floor((e+3)/4)*16;case ah:return Math.floor((t+4)/5)*Math.floor((e+4)/5)*16;case oh:return Math.floor((t+5)/6)*Math.floor((e+4)/5)*16;case lh:return Math.floor((t+5)/6)*Math.floor((e+5)/6)*16;case ch:return Math.floor((t+7)/8)*Math.floor((e+4)/5)*16;case hh:return Math.floor((t+7)/8)*Math.floor((e+5)/6)*16;case uh:return Math.floor((t+7)/8)*Math.floor((e+7)/8)*16;case dh:return Math.floor((t+9)/10)*Math.floor((e+4)/5)*16;case fh:return Math.floor((t+9)/10)*Math.floor((e+5)/6)*16;case ph:return Math.floor((t+9)/10)*Math.floor((e+7)/8)*16;case mh:return Math.floor((t+9)/10)*Math.floor((e+9)/10)*16;case gh:return Math.floor((t+11)/12)*Math.floor((e+9)/10)*16;case _h:return Math.floor((t+11)/12)*Math.floor((e+11)/12)*16;case vh:case xh:case yh:return Math.ceil(t/4)*Math.ceil(e/4)*16;case Mh:case Sh:return Math.ceil(t/4)*Math.ceil(e/4)*8;case jo:case bh:return Math.ceil(t/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${n} format.`)}function Ty(t){switch(t){case Nn:case Yd:return{byteLength:1,components:1};case Ra:case jd:case Ti:return{byteLength:2,components:1};case Vc:case Hc:return{byteLength:2,components:4};case wi:case Gc:case Yn:return{byteLength:4,components:1};case Jd:case Zd:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${t}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ve("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function mg(){let t=null,e=!1,n=null,i=null;function s(r,a){i=t.requestAnimationFrame(s),n(r,a)}return{start:function(){e!==!0&&n!==null&&t!==null&&(i=t.requestAnimationFrame(s),e=!0)},stop:function(){t!==null&&t.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){n=r},setContext:function(r){t=r}}}function Ay(t){let e=new WeakMap;function n(l,c){let h=l.array,u=l.usage,d=h.byteLength,p=t.createBuffer();t.bindBuffer(c,p),t.bufferData(c,h,u),l.onUploadCallback();let _;if(h instanceof Float32Array)_=t.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)_=t.HALF_FLOAT;else if(h instanceof Uint16Array)_=t.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=t.SHORT;else if(h instanceof Uint32Array)_=t.UNSIGNED_INT;else if(h instanceof Int32Array)_=t.INT;else if(h instanceof Int8Array)_=t.BYTE;else if(h instanceof Uint8Array)_=t.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=t.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:p,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function i(l,c,h){let u=c.array,d=c.updateRanges;if(t.bindBuffer(h,l),d.length===0)t.bufferSubData(h,0,u);else{d.sort(s);let p=0;for(let _=1;_<d.length;_++){let v=d[p],f=d[_];f.start<=v.start+v.count+1?v.count=Math.max(v.count,f.start+f.count-v.start):(++p,d[p]=f)}d.length=p+1;for(let _=0,v=d.length;_<v;_++){let f=d[_];t.bufferSubData(h,f.start*u.BYTES_PER_ELEMENT,u,f.start,f.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=e.get(l);c&&(t.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=e.get(l);(!u||u.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=e.get(l);if(h===void 0)e.set(l,n(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var Ry=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Cy=`#ifdef USE_ALPHAHASH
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
#endif`,Iy=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Py=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ly=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Dy=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ny=`#ifdef USE_AOMAP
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
#endif`,Fy=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Uy=`#ifdef USE_BATCHING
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
#endif`,Oy=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,By=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ky=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,zy=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Gy=`#ifdef USE_IRIDESCENCE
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
#endif`,Vy=`#ifdef USE_BUMPMAP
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
#endif`,Hy=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Wy=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Xy=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,$y=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,qy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Yy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,jy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Jy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Zy=`#define PI 3.141592653589793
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
} // validated`,Ky=`vec3 transformedNormal = objectNormal;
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
#endif`,Qy=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,e2=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,t2=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,n2=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,i2="gl_FragColor = linearToOutputTexel( gl_FragColor );",s2=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,r2=`#ifdef USE_ENVMAP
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
#endif`,a2=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,o2=`#ifdef USE_ENVMAP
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
#endif`,l2=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,c2=`#ifdef USE_ENVMAP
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
#endif`,h2=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,u2=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,d2=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,f2=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,p2=`#ifdef USE_GRADIENTMAP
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
}`,m2=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,g2=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,_2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,v2=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,x2=`#ifdef USE_ANISOTROPY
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
#endif`,y2=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,M2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,S2=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,b2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,w2=`PhysicalMaterial material;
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
#endif`,T2=`uniform sampler2D dfgLUT;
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
}`,E2=`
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
#endif`,A2=`#if defined( RE_IndirectDiffuse )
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
#endif`,R2=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,C2=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,I2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,P2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,L2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,D2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,N2=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,F2=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,U2=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,O2=`#if defined( USE_POINTS_UV )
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
#endif`,B2=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,k2=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,z2=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,G2=`#if defined( USE_MORPHCOLORS )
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
#endif`,V2=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,H2=`#ifdef USE_MORPHTARGETS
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
#endif`,W2=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,X2=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,$2=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,q2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Y2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,j2=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,J2=`#ifdef USE_NORMALMAP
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
#endif`,Z2=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,K2=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Q2=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,eM=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,tM=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,nM=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,iM=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,sM=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,rM=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,aM=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,oM=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,lM=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,cM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,hM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,uM=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,dM=`float getShadowMask() {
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
}`,fM=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,pM=`#ifdef USE_SKINNING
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
#endif`,mM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,gM=`#ifdef USE_SKINNING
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
#endif`,_M=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,vM=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,xM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,yM=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,MM=`#ifdef USE_TRANSMISSION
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
#endif`,SM=`#ifdef USE_TRANSMISSION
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
#endif`,bM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,wM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,TM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,EM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,AM=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,RM=`uniform sampler2D t2D;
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
}`,CM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,IM=`uniform float backgroundBlurriness;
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
}`,PM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,LM=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,DM=`#include <common>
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
}`,NM=`#if DEPTH_PACKING == 3200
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
}`,FM=`#define DISTANCE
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
}`,UM=`#define DISTANCE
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
}`,OM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,BM=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kM=`uniform float scale;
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
}`,zM=`uniform vec3 diffuse;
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
}`,GM=`#include <common>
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
}`,VM=`uniform vec3 diffuse;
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
}`,HM=`#define LAMBERT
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
}`,WM=`#define LAMBERT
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
}`,XM=`#define MATCAP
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
}`,$M=`#define MATCAP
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
}`,qM=`#define NORMAL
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
}`,YM=`#define NORMAL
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
}`,jM=`#define PHONG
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
}`,JM=`#define PHONG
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
}`,ZM=`#define STANDARD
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
}`,KM=`#define STANDARD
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
}`,QM=`#define TOON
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
}`,eS=`#define TOON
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
}`,tS=`uniform float size;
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
}`,nS=`uniform vec3 diffuse;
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
}`,iS=`#include <common>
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
}`,sS=`uniform vec3 color;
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
}`,rS=`uniform float rotation;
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
}`,aS=`uniform vec3 diffuse;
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
}`,Ze={alphahash_fragment:Ry,alphahash_pars_fragment:Cy,alphamap_fragment:Iy,alphamap_pars_fragment:Py,alphatest_fragment:Ly,alphatest_pars_fragment:Dy,aomap_fragment:Ny,aomap_pars_fragment:Fy,batching_pars_vertex:Uy,batching_vertex:Oy,begin_vertex:By,beginnormal_vertex:ky,bsdfs:zy,iridescence_fragment:Gy,bumpmap_pars_fragment:Vy,clipping_planes_fragment:Hy,clipping_planes_pars_fragment:Wy,clipping_planes_pars_vertex:Xy,clipping_planes_vertex:$y,color_fragment:qy,color_pars_fragment:Yy,color_pars_vertex:jy,color_vertex:Jy,common:Zy,defaultnormal_vertex:Ky,displacementmap_pars_vertex:Qy,displacementmap_vertex:e2,emissivemap_fragment:t2,emissivemap_pars_fragment:n2,colorspace_fragment:i2,colorspace_pars_fragment:s2,envmap_fragment:r2,envmap_common_pars_fragment:a2,envmap_pars_fragment:o2,envmap_pars_vertex:l2,envmap_physical_pars_fragment:x2,envmap_vertex:c2,fog_vertex:h2,fog_pars_vertex:u2,fog_fragment:d2,fog_pars_fragment:f2,gradientmap_pars_fragment:p2,lightmap_pars_fragment:m2,lights_lambert_fragment:g2,lights_lambert_pars_fragment:_2,lights_pars_begin:v2,lights_toon_fragment:y2,lights_toon_pars_fragment:M2,lights_phong_fragment:S2,lights_phong_pars_fragment:b2,lights_physical_fragment:w2,lights_physical_pars_fragment:T2,lights_fragment_begin:E2,lights_fragment_maps:A2,lights_fragment_end:R2,lightprobes_pars_fragment:C2,logdepthbuf_fragment:I2,logdepthbuf_pars_fragment:P2,logdepthbuf_pars_vertex:L2,logdepthbuf_vertex:D2,map_fragment:N2,map_pars_fragment:F2,map_particle_fragment:U2,map_particle_pars_fragment:O2,metalnessmap_fragment:B2,metalnessmap_pars_fragment:k2,morphinstance_vertex:z2,morphcolor_vertex:G2,morphnormal_vertex:V2,morphtarget_pars_vertex:H2,morphtarget_vertex:W2,normal_fragment_begin:X2,normal_fragment_maps:$2,normal_pars_fragment:q2,normal_pars_vertex:Y2,normal_vertex:j2,normalmap_pars_fragment:J2,clearcoat_normal_fragment_begin:Z2,clearcoat_normal_fragment_maps:K2,clearcoat_pars_fragment:Q2,iridescence_pars_fragment:eM,opaque_fragment:tM,packing:nM,premultiplied_alpha_fragment:iM,project_vertex:sM,dithering_fragment:rM,dithering_pars_fragment:aM,roughnessmap_fragment:oM,roughnessmap_pars_fragment:lM,shadowmap_pars_fragment:cM,shadowmap_pars_vertex:hM,shadowmap_vertex:uM,shadowmask_pars_fragment:dM,skinbase_vertex:fM,skinning_pars_vertex:pM,skinning_vertex:mM,skinnormal_vertex:gM,specularmap_fragment:_M,specularmap_pars_fragment:vM,tonemapping_fragment:xM,tonemapping_pars_fragment:yM,transmission_fragment:MM,transmission_pars_fragment:SM,uv_pars_fragment:bM,uv_pars_vertex:wM,uv_vertex:TM,worldpos_vertex:EM,background_vert:AM,background_frag:RM,backgroundCube_vert:CM,backgroundCube_frag:IM,cube_vert:PM,cube_frag:LM,depth_vert:DM,depth_frag:NM,distance_vert:FM,distance_frag:UM,equirect_vert:OM,equirect_frag:BM,linedashed_vert:kM,linedashed_frag:zM,meshbasic_vert:GM,meshbasic_frag:VM,meshlambert_vert:HM,meshlambert_frag:WM,meshmatcap_vert:XM,meshmatcap_frag:$M,meshnormal_vert:qM,meshnormal_frag:YM,meshphong_vert:jM,meshphong_frag:JM,meshphysical_vert:ZM,meshphysical_frag:KM,meshtoon_vert:QM,meshtoon_frag:eS,points_vert:tS,points_frag:nS,shadow_vert:iS,shadow_frag:sS,sprite_vert:rS,sprite_frag:aS},Qo=class extends $n{constructor(e=1,n={}){super(e,e,n),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Io(s),this._setTextureOptions(n),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,n){this.texture.type=n.type,this.texture.colorSpace=n.colorSpace,this.texture.generateMipmaps=n.generateMipmaps,this.texture.minFilter=n.minFilter,this.texture.magFilter=n.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ln(5,5,5),r=new $i({name:"CubemapFromEquirect",uniforms:Rr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:En,blending:wr});r.uniforms.tEquirect.value=n;let a=new dt(s,r),o=n.minFilter;return n.minFilter===Er&&(n.minFilter=bn),new Ta(1,10,this).update(e,a),n.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,n=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(n,i,s);e.setRenderTarget(r)}},Rh=class{constructor(e,n){this._renderer=e,this._name=n,this._cubeCamera=new Ta(1,10,null),this._boxMesh=new dt(new Ln(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,n){let i;return e.mapping===ys||e.mapping===Js?(this._cubemapMaterial===null&&(this._cubemapMaterial=j0(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Y0(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=e,this.render(n,0,i),n}render(e,n,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=n;let a=e.width>>n;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=j0(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Y0(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Ch(t,e,n){return new Qo(t,{minFilter:Er,generateMipmaps:e,type:Ti,colorSpace:_o,depthBuffer:n})}function Ia(t,e,n){return new $i({name:t,uniforms:e,vertexShader:Ze.cube_vert,fragmentShader:n,side:En,blending:wr,depthTest:!1,depthWrite:!1})}function Y0(t){return Ia(t+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function j0(t){return Ia(t+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var oS=256,J0=256,lS=512,ff=class{constructor(e){this._cubeMapGenerator=new Rh(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,n,i=null){let s=n*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Th(6/r),16),oS),o=Math.min(2*a,J0),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=Ch(a,!1,!1),i.texture.minFilter=bn);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=cS());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let n=e.image,s=e.mapping===ys||e.mapping===Js?n[0].width||n[0].image.width:n.width/8,r=Math.min(Math.max(Th(s),J0),lS);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Ch(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function cS(){return Ia("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var pe={common:{diffuse:{value:new je(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new He}},envmap:{envMap:{value:null},envMapRotation:{value:new He},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new He}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new He}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new He},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new He},normalScale:{value:new Ye(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new He},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new He}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new He}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new He}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new je(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new je(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0},uvTransform:{value:new He}},sprite:{diffuse:{value:new je(16777215)},opacity:{value:1},center:{value:new Ye(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}}},Ji={basic:{uniforms:_n([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.fog]),vertexShader:Ze.meshbasic_vert,fragmentShader:Ze.meshbasic_frag},lambert:{uniforms:_n([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new je(0)},envMapIntensity:{value:1}}]),vertexShader:Ze.meshlambert_vert,fragmentShader:Ze.meshlambert_frag},phong:{uniforms:_n([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new je(0)},specular:{value:new je(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ze.meshphong_vert,fragmentShader:Ze.meshphong_frag},standard:{uniforms:_n([pe.common,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.roughnessmap,pe.metalnessmap,pe.fog,pe.lights,{emissive:{value:new je(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ze.meshphysical_vert,fragmentShader:Ze.meshphysical_frag},toon:{uniforms:_n([pe.common,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.gradientmap,pe.fog,pe.lights,{emissive:{value:new je(0)}}]),vertexShader:Ze.meshtoon_vert,fragmentShader:Ze.meshtoon_frag},matcap:{uniforms:_n([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,{matcap:{value:null}}]),vertexShader:Ze.meshmatcap_vert,fragmentShader:Ze.meshmatcap_frag},points:{uniforms:_n([pe.points,pe.fog]),vertexShader:Ze.points_vert,fragmentShader:Ze.points_frag},dashed:{uniforms:_n([pe.common,pe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ze.linedashed_vert,fragmentShader:Ze.linedashed_frag},depth:{uniforms:_n([pe.common,pe.displacementmap]),vertexShader:Ze.depth_vert,fragmentShader:Ze.depth_frag},normal:{uniforms:_n([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,{opacity:{value:1}}]),vertexShader:Ze.meshnormal_vert,fragmentShader:Ze.meshnormal_frag},sprite:{uniforms:_n([pe.sprite,pe.fog]),vertexShader:Ze.sprite_vert,fragmentShader:Ze.sprite_frag},background:{uniforms:{uvTransform:{value:new He},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ze.background_vert,fragmentShader:Ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new He}},vertexShader:Ze.backgroundCube_vert,fragmentShader:Ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ze.cube_vert,fragmentShader:Ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ze.equirect_vert,fragmentShader:Ze.equirect_frag},distance:{uniforms:_n([pe.common,pe.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ze.distance_vert,fragmentShader:Ze.distance_frag},shadow:{uniforms:_n([pe.lights,pe.fog,{color:{value:new je(0)},opacity:{value:1}}]),vertexShader:Ze.shadow_vert,fragmentShader:Ze.shadow_frag}};Ji.physical={uniforms:_n([Ji.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new He},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new He},clearcoatNormalScale:{value:new Ye(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new He},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new He},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new He},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new He},sheen:{value:0},sheenColor:{value:new je(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new He},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new He},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new He},transmissionSamplerSize:{value:new Ye},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new He},attenuationDistance:{value:0},attenuationColor:{value:new je(0)},specularColor:{value:new je(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new He},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new He},anisotropyVector:{value:new Ye},anisotropyMap:{value:null},anisotropyMapTransform:{value:new He}}]),vertexShader:Ze.meshphysical_vert,fragmentShader:Ze.meshphysical_frag};var Eh={r:0,b:0,g:0},hS=new yt,gg=new He;gg.set(-1,0,0,0,1,0,0,0,1);function uS(t,e,n,i,s,r){let a=new je(0),o=s===!0?0:1,l,c,h=null,u=0,d=null,p=new WeakMap,_=null;function v(T){let x=T.isScene===!0?T.background:null;if(x&&x.isTexture){let m=x.mapping;(m===ys||m===Js||m===Vo||m===Ho)&&T.backgroundBlurriness>0&&x.isPMREMTexture===!1?x=f(T):x=e.get(x)}return x}function f(T){let x=T.background,m=p.get(T);m===void 0&&(m={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){m.texture.removeEventListener("dispose",m.onTextureDispose),m.texture=null,m.renderTarget.dispose(),m.renderTarget=null}},p.set(T,m));let b=T.backgroundBlurriness;if(m.texture!==x||m.version!==x.pmremVersion||m.blurriness!==b){let C=x.image;if(!(C&&(x.isCubeTexture===!0?C.length===6&&C.includes(void 0)===!1:C.height>0)))return null;_===null&&(_=new ff(t)),m.renderTarget=_.fromTexture(x,b,m.renderTarget),m.texture!==x&&(m.texture!==null&&m.texture.removeEventListener("dispose",m.onTextureDispose),x.addEventListener("dispose",m.onTextureDispose),m.texture=x),m.version=x.pmremVersion,m.blurriness=b}return m.renderTarget.texture}function g(T){let x=!1,m=v(T);m===null?A(a,o):m&&m.isColor&&(A(m,1),x=!0);let b=t.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(t.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil))}function S(T,x){let m=v(x);m&&m.isCubeTexture?(c===void 0&&(c=new dt(new Ln(1,1,1),new $i({name:"BackgroundCubeMaterial",uniforms:Rr(Ji.backgroundCube.uniforms),vertexShader:Ji.backgroundCube.vertexShader,fragmentShader:Ji.backgroundCube.fragmentShader,side:En,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(b,C,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=m,c.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(hS.makeRotationFromEuler(x.backgroundRotation)).transpose(),m.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(gg),c.material.toneMapped=st.getTransfer(m.colorSpace)!==mt,(h!==m||u!==m.version||d!==t.toneMapping)&&(c.material.needsUpdate=!0,h=m,u=m.version,d=t.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null)):m&&m.isTexture&&(l===void 0&&(l=new dt(new vs(2,2),new $i({name:"BackgroundMaterial",uniforms:Rr(Ji.background.uniforms),vertexShader:Ji.background.vertexShader,fragmentShader:Ji.background.fragmentShader,side:js,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=m,l.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,l.material.toneMapped=st.getTransfer(m.colorSpace)!==mt,m.matrixAutoUpdate===!0&&m.updateMatrix(),l.material.uniforms.uvTransform.value.copy(m.matrix),(h!==m||u!==m.version||d!==t.toneMapping)&&(l.material.needsUpdate=!0,h=m,u=m.version,d=t.toneMapping),l.layers.enableAll(),T.unshift(l,l.geometry,l.material,0,0,null))}function A(T,x){T.getRGB(Eh,of(t)),n.buffers.color.setClear(Eh.r,Eh.g,Eh.b,x,r)}function w(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),p=new WeakMap,_!==null&&(_.dispose(),_=null)}return{getClearColor:function(){return a},setClearColor:function(T,x=1){a.set(T),o=x,A(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(T){o=T,A(a,o)},render:g,addToRenderList:S,dispose:w}}function dS(t,e){let n=t.getParameter(t.MAX_VERTEX_ATTRIBS),i={},s=d(null),r=s,a=!1;function o(N,F,L,B,H){let j=!1,V=u(N,B,L,F);r!==V&&(r=V,c(r.object)),j=p(N,B,L,H),j&&_(N,B,L,H),H!==null&&e.update(H,t.ELEMENT_ARRAY_BUFFER),(j||a)&&(a=!1,w(N,F,L,B),H!==null&&t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function l(){return t.createVertexArray()}function c(N){return t.bindVertexArray(N)}function h(N){return t.deleteVertexArray(N)}function u(N,F,L,B){let H=B.wireframe===!0,j=i[F.id];j===void 0&&(j={},i[F.id]=j);let V=N.isInstancedMesh===!0?N.id:0,Z=j[V];Z===void 0&&(Z={},j[V]=Z);let W=Z[L.id];W===void 0&&(W={},Z[L.id]=W);let K=W[H];return K===void 0&&(K=d(l()),W[H]=K),K}function d(N){let F=[],L=[],B=[];for(let H=0;H<n;H++)F[H]=0,L[H]=0,B[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:L,attributeDivisors:B,object:N,attributes:{},index:null}}function p(N,F,L,B){let H=r.attributes,j=F.attributes,V=0,Z=L.getAttributes();for(let W in Z)if(Z[W].location>=0){let ve=H[W],ye=j[W];if(ye===void 0&&(W==="instanceMatrix"&&N.instanceMatrix&&(ye=N.instanceMatrix),W==="instanceColor"&&N.instanceColor&&(ye=N.instanceColor)),ve===void 0||ve.attribute!==ye||ye&&ve.data!==ye.data)return!0;V++}return r.attributesNum!==V||r.index!==B}function _(N,F,L,B){let H={},j=F.attributes,V=0,Z=L.getAttributes();for(let W in Z)if(Z[W].location>=0){let ve=j[W];ve===void 0&&(W==="instanceMatrix"&&N.instanceMatrix&&(ve=N.instanceMatrix),W==="instanceColor"&&N.instanceColor&&(ve=N.instanceColor));let ye={};ye.attribute=ve,ve&&ve.data&&(ye.data=ve.data),H[W]=ye,V++}r.attributes=H,r.attributesNum=V,r.index=B}function v(){let N=r.newAttributes;for(let F=0,L=N.length;F<L;F++)N[F]=0}function f(N){g(N,0)}function g(N,F){let L=r.newAttributes,B=r.enabledAttributes,H=r.attributeDivisors;L[N]=1,B[N]===0&&(t.enableVertexAttribArray(N),B[N]=1),H[N]!==F&&(t.vertexAttribDivisor(N,F),H[N]=F)}function S(){let N=r.newAttributes,F=r.enabledAttributes;for(let L=0,B=F.length;L<B;L++)F[L]!==N[L]&&(t.disableVertexAttribArray(L),F[L]=0)}function A(N,F,L,B,H,j,V){V===!0?t.vertexAttribIPointer(N,F,L,H,j):t.vertexAttribPointer(N,F,L,B,H,j)}function w(N,F,L,B){v();let H=B.attributes,j=L.getAttributes(),V=F.defaultAttributeValues;for(let Z in j){let W=j[Z];if(W.location>=0){let K=H[Z];if(K===void 0&&(Z==="instanceMatrix"&&N.instanceMatrix&&(K=N.instanceMatrix),Z==="instanceColor"&&N.instanceColor&&(K=N.instanceColor)),K!==void 0){let ve=K.normalized,ye=K.itemSize,tt=e.get(K);if(tt===void 0)continue;let Y=tt.buffer,me=tt.type,be=tt.bytesPerElement,Fe=me===t.INT||me===t.UNSIGNED_INT||K.gpuType===Gc;if(K.isInterleavedBufferAttribute){let ge=K.data,$e=ge.isInterleavedBuffer===!0?ge.stride:ge.itemSize,Ht=K.offset;if(ge.isInstancedInterleavedBuffer||ge.isInstancedBufferAttribute){for(let Oe=0;Oe<W.locationSize;Oe++)g(W.location+Oe,ge.meshPerAttribute);N.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let Oe=0;Oe<W.locationSize;Oe++)f(W.location+Oe);t.bindBuffer(t.ARRAY_BUFFER,Y);for(let Oe=0;Oe<W.locationSize;Oe++)A(W.location+Oe,ye/W.locationSize,me,ve,$e*be,(Ht+ye/W.locationSize*Oe)*be,Fe)}else{if(K.isInstancedBufferAttribute){for(let ge=0;ge<W.locationSize;ge++)g(W.location+ge,K.meshPerAttribute);N.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let ge=0;ge<W.locationSize;ge++)f(W.location+ge);t.bindBuffer(t.ARRAY_BUFFER,Y);for(let ge=0;ge<W.locationSize;ge++)A(W.location+ge,ye/W.locationSize,me,ve,ye*be,ye/W.locationSize*ge*be,Fe)}}else if(V!==void 0){let ve=V[Z];if(ve!==void 0)switch(ve.length){case 2:t.vertexAttrib2fv(W.location,ve);break;case 3:t.vertexAttrib3fv(W.location,ve);break;case 4:t.vertexAttrib4fv(W.location,ve);break;default:t.vertexAttrib1fv(W.location,ve)}}}}S()}function T(){C();for(let N in i){let F=i[N];for(let L in F){let B=F[L];for(let H in B){let j=B[H];for(let V in j)h(j[V].object),delete j[V];delete B[H]}}delete i[N]}}function x(N){if(i[N.id]===void 0)return;let F=i[N.id];for(let L in F){let B=F[L];for(let H in B){let j=B[H];for(let V in j)h(j[V].object),delete j[V];delete B[H]}}delete i[N.id]}function m(N){for(let F in i){let L=i[F];for(let B in L){let H=L[B];if(H[N.id]===void 0)continue;let j=H[N.id];for(let V in j)h(j[V].object),delete j[V];delete H[N.id]}}}function b(N){for(let F in i){let L=i[F],B=N.isInstancedMesh===!0?N.id:0,H=L[B];if(H!==void 0){for(let j in H){let V=H[j];for(let Z in V)h(V[Z].object),delete V[Z];delete H[j]}delete L[B],Object.keys(L).length===0&&delete i[F]}}}function C(){R(),a=!0,r!==s&&(r=s,c(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:C,resetDefaultState:R,dispose:T,releaseStatesOfGeometry:x,releaseStatesOfObject:b,releaseStatesOfProgram:m,initAttributes:v,enableAttribute:f,disableUnusedAttributes:S}}function fS(t,e,n){let i;function s(l){i=l}function r(l,c){t.drawArrays(i,l,c),n.update(c,i,1)}function a(l,c,h){h!==0&&(t.drawArraysInstanced(i,l,c,h),n.update(c,i,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let p=0;p<h;p++)d+=c[p];n.update(d,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function pS(t,e,n,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let m=e.get("EXT_texture_filter_anisotropic");s=t.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(m){return!(m!==Ei&&i.convert(m)!==t.getParameter(t.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(m){let b=m===Ti&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(m!==Nn&&m!==Yn&&!b&&i.convert(m)!==t.getParameter(t.IMPLEMENTATION_COLOR_READ_TYPE))}function l(m){if(m==="highp"){if(t.getShaderPrecisionFormat(t.VERTEX_SHADER,t.HIGH_FLOAT).precision>0&&t.getShaderPrecisionFormat(t.FRAGMENT_SHADER,t.HIGH_FLOAT).precision>0)return"highp";m="mediump"}return m==="mediump"&&t.getShaderPrecisionFormat(t.VERTEX_SHADER,t.MEDIUM_FLOAT).precision>0&&t.getShaderPrecisionFormat(t.FRAGMENT_SHADER,t.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=n.precision!==void 0?n.precision:"highp",h=l(c);h!==c&&(Ve("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=n.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=n.logarithmicDepthBuffer===!0&&u===!1;n.reversedDepthBuffer===!0&&u===!1&&Ve("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),n.logarithmicDepthBuffer===!0&&u===!0&&Ve("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let p=t.getParameter(t.MAX_TEXTURE_IMAGE_UNITS),_=t.getParameter(t.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=t.getParameter(t.MAX_TEXTURE_SIZE),f=t.getParameter(t.MAX_CUBE_MAP_TEXTURE_SIZE),g=t.getParameter(t.MAX_VERTEX_ATTRIBS),S=t.getParameter(t.MAX_VERTEX_UNIFORM_VECTORS),A=t.getParameter(t.MAX_VARYING_VECTORS),w=t.getParameter(t.MAX_FRAGMENT_UNIFORM_VECTORS),T=t.getParameter(t.MAX_SAMPLES),x=t.getParameter(t.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:p,maxVertexTextures:_,maxTextureSize:v,maxCubemapSize:f,maxAttributes:g,maxVertexUniforms:S,maxVaryings:A,maxFragmentUniforms:w,maxSamples:T,samples:x}}function mS(t){let e=this,n=null,i=0,s=!1,r=!1,a=new Si,o=new He,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let p=u.length!==0||d||i!==0||s;return s=d,i=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){n=h(u,d,0)},this.setState=function(u,d,p){let _=u.clippingPlanes,v=u.clipIntersection,f=u.clipShadows,g=t.get(u);if(!s||_===null||_.length===0||r&&!f)r?h(null):c();else{let S=r?0:i,A=S*4,w=g.clippingState||null;l.value=w,w=h(_,d,A,p);for(let T=0;T!==A;++T)w[T]=n[T];g.clippingState=w,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=S}};function c(){l.value!==n&&(l.value=n,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,d,p,_){let v=u!==null?u.length:0,f=null;if(v!==0){if(f=l.value,_!==!0||f===null){let g=p+v*4,S=d.matrixWorldInverse;o.getNormalMatrix(S),(f===null||f.length<g)&&(f=new Float32Array(g));for(let A=0,w=p;A!==v;++A,w+=4)a.copy(u[A]).applyMatrix4(S,o),a.normal.toArray(f,w),f[w+3]=a.constant}l.value=f,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,f}}var Z0=256,gS=3,_S=20,_g=256,vg=16,vS=3,xS=new z,yS=new je,Ih=class t{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Rh(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,n=0,i=.1,s=100,r={}){let{size:a=256,position:o=xS}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);n>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,p=l.autoClearDepth,_=l.autoClearStencil,v=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(e.background=l.getClearColor(yS));let f=new Ta(i,s,h);return f.position.copy(o),f.update(l,e),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=p,l.autoClearStencil=_,e.background=v,n>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,n)),this._applyPMREM(c),c}fromEquirectangular(e,n=null){return this._fromTexture(e,n)}fromCubemap(e,n=null){return this._fromTexture(e,n)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,n){return n>0?1-Math.sqrt(1-e/n):0}_setSize(e){this._cubeSize=Math.max(Z0,Th(e))}_fromTexture(e,n){e.mapping===ys||e.mapping===Js?this._setSize(e.image.length===0?Z0:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=n||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,n=Ch(e,!1,!1),i=Math.log2(e)-gS;for(let s=0;s<=i;s++)n.texture.mipmaps.push({width:e>>s,height:e>>s});return n.texture.name="PMREM",n.texture.isPMREMTexture=!0,n}_getSourceTarget(e=!1){let n=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==n||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Ch(n,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=MS(),this._integrationMaterial=SS());let n=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(n/vg);for(let a=0;a<=i;a++){let o=t.lodToRoughness(a,i);if(a>i-vS)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(n)+.5*Math.log2(6/(_g*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,n){this._blurMaterial===null&&(this._blurMaterial=bS());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(n,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,i),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,i)}};function MS(){return Ia("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${_g}u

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
	`)}function SS(){return Ia("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:vg}},`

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
	`)}function bS(){return Ia("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${_S}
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
	`)}function wS(t){let e=new WeakMap,n=new WeakMap,i=null;function s(d,p=!1){return d==null?null:p?a(d):r(d)}function r(d){if(d&&d.isTexture){let p=d.mapping;if(p===Vo||p===Ho)if(e.has(d)){let _=e.get(d).texture;return o(_,d.mapping)}else{let _=d.image;if(_&&_.height>0){let v=new Qo(_.height);return v.fromEquirectangularTexture(t,d),e.set(d,v),d.addEventListener("dispose",c),o(v.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let p=d.mapping,_=p===Vo||p===Ho,v=p===ys||p===Js;if(_||v){let f=n.get(d),g=f!==void 0?f.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return i===null&&(i=new Ih(t)),f=_?i.fromEquirectangular(d,f):i.fromCubemap(d,f),f.texture.pmremVersion=d.pmremVersion,n.set(d,f),f.texture;if(f!==void 0)return f.texture;{let S=d.image;return _&&S&&S.height>0||v&&S&&l(S)?(i===null&&(i=new Ih(t)),f=_?i.fromEquirectangular(d):i.fromCubemap(d),f.texture.pmremVersion=d.pmremVersion,n.set(d,f),d.addEventListener("dispose",h),f.texture):null}}}return d}function o(d,p){return p===Vo?d.mapping=ys:p===Ho&&(d.mapping=Js),d}function l(d){let p=0,_=6;for(let v=0;v<_;v++)d[v]!==void 0&&p++;return p===_}function c(d){let p=d.target;p.removeEventListener("dispose",c);let _=e.get(p);_!==void 0&&(e.delete(p),_.dispose())}function h(d){let p=d.target;p.removeEventListener("dispose",h);let _=n.get(p);_!==void 0&&(n.delete(p),_.dispose())}function u(){e=new WeakMap,n=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:u}}function TS(t){let e={};function n(i){if(e[i]!==void 0)return e[i];let s=t.getExtension(i);return e[i]=s,s}return{has:function(i){return n(i)!==null},init:function(){n("EXT_color_buffer_float"),n("WEBGL_clip_cull_distance"),n("OES_texture_float_linear"),n("EXT_color_buffer_half_float"),n("WEBGL_multisampled_render_to_texture"),n("WEBGL_render_shared_exponent")},get:function(i){let s=n(i);return s===null&&Gi("WebGLRenderer: "+i+" extension not supported."),s}}}function ES(t,e,n,i){let s={},r=new WeakMap,a=new FinalizationRegistry(_=>delete s[_]);function o(_){l(_.target)}function l(_){_.index!==null&&e.remove(_.index);for(let f in _.attributes)e.remove(_.attributes[f]);_.removeEventListener("dispose",o),delete s[_.id],a.unregister(_);let v=r.get(_);v&&(e.remove(v),r.delete(_)),i.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,n.memory.geometries--}function c(_,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),n.memory.geometries++),v}function h(_){let v=_.attributes;for(let f in v)e.update(v[f],t.ARRAY_BUFFER)}function u(_){let v=_.index,f=_.attributes.position,g=0;if(f===void 0)return;let S=v!==null?v.count:f.count-1,A=f.count>=65535?Eo:To,w=new A(Math.ceil(S/3)*6,1),T=w.array;if(v!==null){let m=v.array;g=v.version;for(let b=0,C=0;b<S;b+=3){let R=m[b+0],N=m[b+1],F=m[b+2];T[C++]=R,T[C++]=N,T[C++]=N,T[C++]=F,T[C++]=F,T[C++]=R}}else{g=f.version;for(let m=0,b=0;m<S;m+=3){let C=m+0,R=m+1,N=m+2;T[b++]=C,T[b++]=R,T[b++]=R,T[b++]=N,T[b++]=N,T[b++]=C}}w.version=g;let x=r.get(_);x&&e.remove(x),r.set(_,w)}function d(_){let v=r.get(_);if(v){let f=_.index;f!==null&&v.version<f.version&&u(_)}else u(_);return r.get(_)}function p(){for(let _ in s){let v=s[_].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:d,dispose:p}}function AS(t,e,n){let i;function s(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){t.drawElements(i,d,r,u*a),n.update(d,i,1)}function c(u,d,p){p!==0&&(t.drawElementsInstanced(i,d,r,u*a,p),n.update(d,i,p))}function h(u,d,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,p);let v=0;for(let f=0;f<p;f++)v+=d[f];n.update(v,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function RS(t){let e={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(n.calls++,a){case t.TRIANGLES:n.triangles+=o*(r/3);break;case t.LINES:n.lines+=o*(r/2);break;case t.LINE_STRIP:n.lines+=o*(r-1);break;case t.LINE_LOOP:n.lines+=o*r;break;case t.POINTS:n.points+=o*r;break;default:ze("WebGLInfo: Unknown draw mode:",a);break}}function s(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:e,render:n,programs:null,autoReset:!0,reset:s,update:i}}function CS(t,e,n){let i=new WeakMap,s=new St;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(o);if(d===void 0||d.count!==u){let C=function(){m.dispose(),i.delete(o),o.removeEventListener("dispose",C)};d!==void 0&&d.texture.dispose();let p=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,f=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],S=o.morphAttributes.color||[],A=0;p===!0&&(A=1),_===!0&&(A=2),v===!0&&(A=3);let w=o.attributes.position.count*A,T=1;w>e.maxTextureSize&&(T=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);let x=new Float32Array(w*T*4*u),m=new yo(x,w,T,u);m.type=Yn,m.needsUpdate=!0;let b=A*4;for(let R=0;R<u;R++){let N=f[R],F=g[R],L=S[R],B=w*T*4*R;for(let H=0;H<N.count;H++){let j=H*b;p===!0&&(s.fromBufferAttribute(N,H),x[B+j+0]=s.x,x[B+j+1]=s.y,x[B+j+2]=s.z,x[B+j+3]=0),_===!0&&(s.fromBufferAttribute(F,H),x[B+j+4]=s.x,x[B+j+5]=s.y,x[B+j+6]=s.z,x[B+j+7]=0),v===!0&&(s.fromBufferAttribute(L,H),x[B+j+8]=s.x,x[B+j+9]=s.y,x[B+j+10]=s.z,x[B+j+11]=L.itemSize===4?s.w:1)}}d={count:u,texture:m,size:new Ye(w,T)},i.set(o,d),o.addEventListener("dispose",C)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(t,"morphTexture",a.morphTexture,n);else{let p=0;for(let v=0;v<c.length;v++)p+=c[v];let _=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(t,"morphTargetBaseInfluence",_),l.getUniforms().setValue(t,"morphTargetInfluences",c)}l.getUniforms().setValue(t,"morphTargetsTexture",d.texture,n),l.getUniforms().setValue(t,"morphTargetsTextureSize",d.size)}return{update:r}}function IS(t,e,n,i,s){let r=new WeakMap;function a(c){let h=s.render.frame,u=c.geometry,d=e.get(c,u);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(n.update(c.instanceMatrix,t.ARRAY_BUFFER),c.instanceColor!==null&&n.update(c.instanceColor,t.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let p=c.skeleton;r.get(p)!==h&&(p.update(),r.set(p,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),n.remove(h.instanceMatrix),h.instanceColor!==null&&n.remove(h.instanceColor)}return{update:a,dispose:o}}var PS={[kd]:"LINEAR_TONE_MAPPING",[zd]:"REINHARD_TONE_MAPPING",[Gd]:"CINEON_TONE_MAPPING",[Vd]:"ACES_FILMIC_TONE_MAPPING",[Wd]:"AGX_TONE_MAPPING",[Xd]:"NEUTRAL_TONE_MAPPING",[Hd]:"CUSTOM_TONE_MAPPING"};function LS(t,e,n,i,s,r){let a=new $n(e,n,{type:t,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Pn;h.setAttribute("position",new gt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new gt([0,2,0,0,2,0],2));let u=new wc({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new dt(h,u),p=new ko(-1,1,1,-1,0,1),_=null,v=null,f=!1,g,S=null,A=[],w=!1,T=performance.now();this.setSize=function(x,m){a.setSize(x,m),o!==null&&o.setSize(x,m),l!==null&&l.setSize(x,m);for(let b=0;b<A.length;b++){let C=A[b];C.setSize&&C.setSize(x,m)}},this.setEffects=function(x){A=x,w=A.length>0&&A[0].isRenderPass===!0;let m=a.width,b=a.height;A.length>0&&o===null&&(o=new $n(m,b,{type:Ti,depthBuffer:!1,stencilBuffer:!1}),l=new $n(m,b,{type:Ti,depthBuffer:!1,stencilBuffer:!1}));let C=s===!0&&A.some(R=>R.needsDepthTexture===!0);C!==(a.depthTexture!==null)&&(C===!0&&c===null&&(c=new _s(m,b),r===!0&&(c.format=Yi,c.type=Ar)),a.dispose(),a.depthTexture=C?c:null,a.resolveDepthBuffer=C,a.storeMultisampledDepthBuffer=C);for(let R=0;R<A.length;R++){let N=A[R];N.setSize&&N.setSize(m,b),C&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(c)}},this.begin=function(x,m){if(f||x.toneMapping===qi&&A.length===0)return!1;if(S=m,m!==null){let b=m.width,C=m.height;(a.width!==b||a.height!==C)&&this.setSize(b,C)}return w===!1&&x.setRenderTarget(a),g=x.toneMapping,x.toneMapping=qi,!0},this.hasRenderPass=function(){return w},this.end=function(x){x.toneMapping=g,f=!0;let m=performance.now(),b=(m-T)/1e3;T=m;let C=a,R=o;for(let N=0;N<A.length;N++){let F=A[N];F.enabled!==!1&&(F.render(x,R,C,b),F.needsSwap!==!1&&(C=R,R=R===o?l:o))}if(_!==x.outputColorSpace||v!==x.toneMapping){_=x.outputColorSpace,v=x.toneMapping,u.defines={},st.getTransfer(_)===mt&&(u.defines.SRGB_TRANSFER="");let N=PS[v];N&&(u.defines[N]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=C.texture,x.setRenderTarget(S),x.render(d,p),S=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var xg=new wn,yg=new _s(1,1),Mg=new Lo(1),Sg=new yo,bg=new Mc,wg=new Io,K0=[],Q0=[],eg=new Float32Array(16),tg=new Float32Array(9),ng=new Float32Array(4);function Pa(t,e,n){let i=t[0];if(i<=0||i>0)return t;let s=e*n,r=K0[s];if(r===void 0&&(r=new Float32Array(s),K0[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=n,t[a].toArray(r,o)}return r}function Qt(t,e){if(t.length!==e.length)return!1;for(let n=0,i=t.length;n<i;n++)if(t[n]!==e[n])return!1;return!0}function en(t,e){for(let n=0,i=e.length;n<i;n++)t[n]=e[n]}function Lh(t,e){let n=Q0[e];n===void 0&&(n=new Int32Array(e),Q0[e]=n);for(let i=0;i!==e;++i)n[i]=t.allocateTextureUnit();return n}function DS(t,e){let n=this.cache;n[0]!==e&&(t.uniform1f(this.addr,e),n[0]=e)}function NS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y)&&(t.uniform2f(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y);else{if(Qt(n,e))return;t.uniform2fv(this.addr,e),en(n,e)}}function FS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)&&(t.uniform3f(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z);else if(e.r!==void 0)(n[0]!==e.r||n[1]!==e.g||n[2]!==e.b)&&(t.uniform3f(this.addr,e.r,e.g,e.b),n[0]=e.r,n[1]=e.g,n[2]=e.b);else{if(Qt(n,e))return;t.uniform3fv(this.addr,e),en(n,e)}}function US(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)&&(t.uniform4f(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w);else{if(Qt(n,e))return;t.uniform4fv(this.addr,e),en(n,e)}}function OS(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(Qt(n,e))return;t.uniformMatrix2fv(this.addr,!1,e),en(n,e)}else{if(Qt(n,i))return;ng.set(i),t.uniformMatrix2fv(this.addr,!1,ng),en(n,i)}}function BS(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(Qt(n,e))return;t.uniformMatrix3fv(this.addr,!1,e),en(n,e)}else{if(Qt(n,i))return;tg.set(i),t.uniformMatrix3fv(this.addr,!1,tg),en(n,i)}}function kS(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(Qt(n,e))return;t.uniformMatrix4fv(this.addr,!1,e),en(n,e)}else{if(Qt(n,i))return;eg.set(i),t.uniformMatrix4fv(this.addr,!1,eg),en(n,i)}}function zS(t,e){let n=this.cache;e=Number(e),n[0]!==e&&(t.uniform1i(this.addr,e),n[0]=e)}function GS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y)&&(t.uniform2i(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y);else{if(Qt(n,e))return;t.uniform2iv(this.addr,e),en(n,e)}}function VS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)&&(t.uniform3i(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z);else{if(Qt(n,e))return;t.uniform3iv(this.addr,e),en(n,e)}}function HS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)&&(t.uniform4i(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w);else{if(Qt(n,e))return;t.uniform4iv(this.addr,e),en(n,e)}}function WS(t,e){let n=this.cache;n[0]!==e&&(t.uniform1ui(this.addr,e),n[0]=e)}function XS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y)&&(t.uniform2ui(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y);else{if(Qt(n,e))return;t.uniform2uiv(this.addr,e),en(n,e)}}function $S(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)&&(t.uniform3ui(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z);else{if(Qt(n,e))return;t.uniform3uiv(this.addr,e),en(n,e)}}function qS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)&&(t.uniform4ui(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w);else{if(Qt(n,e))return;t.uniform4uiv(this.addr,e),en(n,e)}}function Dh(t){return t.version===0&&(t.compareFunction=nf,t.needsUpdate=!0),t}function YS(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s);let r;this.type===t.SAMPLER_2D_SHADOW?r=Dh(yg):r=xg,n.setTexture2D(e||r,s)}function jS(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s),n.setTexture3D(e||bg,s)}function JS(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s);let r;this.type===t.SAMPLER_CUBE_SHADOW?r=Dh(Mg):r=wg,n.setTextureCube(e||r,s)}function ZS(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s),n.setTexture2DArray(e||Sg,s)}function KS(t){switch(t){case 5126:return DS;case 35664:return NS;case 35665:return FS;case 35666:return US;case 35674:return OS;case 35675:return BS;case 35676:return kS;case 5124:case 35670:return zS;case 35667:case 35671:return GS;case 35668:case 35672:return VS;case 35669:case 35673:return HS;case 5125:return WS;case 36294:return XS;case 36295:return $S;case 36296:return qS;case 35678:case 36198:case 36298:case 36306:case 35682:return YS;case 35679:case 36299:case 36307:return jS;case 35680:case 36300:case 36308:case 36293:return JS;case 36289:case 36303:case 36311:case 36292:return ZS}}function QS(t,e){t.uniform1fv(this.addr,e)}function eb(t,e){let n=Pa(e,this.size,2);t.uniform2fv(this.addr,n)}function tb(t,e){let n=Pa(e,this.size,3);t.uniform3fv(this.addr,n)}function nb(t,e){let n=Pa(e,this.size,4);t.uniform4fv(this.addr,n)}function ib(t,e){let n=Pa(e,this.size,4);t.uniformMatrix2fv(this.addr,!1,n)}function sb(t,e){let n=Pa(e,this.size,9);t.uniformMatrix3fv(this.addr,!1,n)}function rb(t,e){let n=Pa(e,this.size,16);t.uniformMatrix4fv(this.addr,!1,n)}function ab(t,e){t.uniform1iv(this.addr,e)}function ob(t,e){t.uniform2iv(this.addr,e)}function lb(t,e){t.uniform3iv(this.addr,e)}function cb(t,e){t.uniform4iv(this.addr,e)}function hb(t,e){t.uniform1uiv(this.addr,e)}function ub(t,e){t.uniform2uiv(this.addr,e)}function db(t,e){t.uniform3uiv(this.addr,e)}function fb(t,e){t.uniform4uiv(this.addr,e)}function pb(t,e,n){let i=this.cache,s=e.length,r=Lh(n,s);Qt(i,r)||(t.uniform1iv(this.addr,r),en(i,r));let a;this.type===t.SAMPLER_2D_SHADOW?a=Dh(yg):a=xg;for(let o=0;o!==s;++o)n.setTexture2D(e[o]||a,r[o])}function mb(t,e,n){let i=this.cache,s=e.length,r=Lh(n,s);Qt(i,r)||(t.uniform1iv(this.addr,r),en(i,r));for(let a=0;a!==s;++a)n.setTexture3D(e[a]||bg,r[a])}function gb(t,e,n){let i=this.cache,s=e.length,r=Lh(n,s);Qt(i,r)||(t.uniform1iv(this.addr,r),en(i,r));let a;this.type===t.SAMPLER_CUBE_SHADOW?a=Dh(Mg):a=wg;for(let o=0;o!==s;++o)n.setTextureCube(e[o]||a,r[o])}function _b(t,e,n){let i=this.cache,s=e.length,r=Lh(n,s);Qt(i,r)||(t.uniform1iv(this.addr,r),en(i,r));for(let a=0;a!==s;++a)n.setTexture2DArray(e[a]||Sg,r[a])}function vb(t){switch(t){case 5126:return QS;case 35664:return eb;case 35665:return tb;case 35666:return nb;case 35674:return ib;case 35675:return sb;case 35676:return rb;case 5124:case 35670:return ab;case 35667:case 35671:return ob;case 35668:case 35672:return lb;case 35669:case 35673:return cb;case 5125:return hb;case 36294:return ub;case 36295:return db;case 36296:return fb;case 35678:case 36198:case 36298:case 36306:case 35682:return pb;case 35679:case 36299:case 36307:return mb;case 35680:case 36300:case 36308:case 36293:return gb;case 36289:case 36303:case 36311:case 36292:return _b}}var pf=class{constructor(e,n,i){this.id=e,this.addr=i,this.cache=[],this.type=n.type,this.setValue=KS(n.type)}},mf=class{constructor(e,n,i){this.id=e,this.addr=i,this.cache=[],this.type=n.type,this.size=n.size,this.setValue=vb(n.type)}},gf=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,n,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,n[o.id],i)}}},uf=/(\w+)(\])?(\[|\.)?/g;function ig(t,e){t.seq.push(e),t.map[e.id]=e}function xb(t,e,n){let i=t.name,s=i.length;for(uf.lastIndex=0;;){let r=uf.exec(i),a=uf.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){ig(n,c===void 0?new pf(o,t,e):new mf(o,t,e));break}else{let u=n.map[o];u===void 0&&(u=new gf(o),ig(n,u)),n=u}}}var Ca=class{constructor(e,n){this.seq=[],this.map={};let i=e.getProgramParameter(n,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(n,a),l=e.getUniformLocation(n,o.name);xb(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,n,i,s){let r=this.map[n];r!==void 0&&r.setValue(e,i,s)}setOptional(e,n,i){let s=n[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,n,i,s){for(let r=0,a=n.length;r!==a;++r){let o=n[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,n){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in n&&i.push(a)}return i}};function sg(t,e,n){let i=t.createShader(e);return t.shaderSource(i,n),t.compileShader(i),i}var yb=37297,Mb=0;function Sb(t,e){let n=t.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,n.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${n[a]}`)}return i.join(`
`)}var rg=new He;function bb(t){st._getMatrix(rg,st.workingColorSpace,t);let e=`mat3( ${rg.elements.map(n=>n.toFixed(4))} )`;switch(st.getTransfer(t)){case vo:return[e,"LinearTransferOETF"];case mt:return[e,"sRGBTransferOETF"];default:return Ve("WebGLProgram: Unsupported color space: ",t),[e,"LinearTransferOETF"]}}function ag(t,e,n){let i=t.getShaderParameter(e,t.COMPILE_STATUS),r=(t.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return n.toUpperCase()+`

`+r+`

`+Sb(t.getShaderSource(e),o)}else return r}function wb(t,e){let n=bb(e);return[`vec4 ${t}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Tb={[kd]:"Linear",[zd]:"Reinhard",[Gd]:"Cineon",[Vd]:"ACESFilmic",[Wd]:"AgX",[Xd]:"Neutral",[Hd]:"Custom"};function Eb(t,e){let n=Tb[e];return n===void 0?(Ve("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+t+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+t+"( vec3 color ) { return "+n+"ToneMapping( color ); }"}var Ah=new z;function Ab(){st.getLuminanceCoefficients(Ah);let t=Ah.x.toFixed(4),e=Ah.y.toFixed(4),n=Ah.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${t}, ${e}, ${n} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Rb(t){return[t.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",t.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ko).join(`
`)}function Cb(t){let e=[];for(let n in t){let i=t[n];i!==!1&&e.push("#define "+n+" "+i)}return e.join(`
`)}function Ib(t,e){let n={},i=t.getProgramParameter(e,t.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=t.getActiveAttrib(e,s),a=r.name,o=1;r.type===t.FLOAT_MAT2&&(o=2),r.type===t.FLOAT_MAT3&&(o=3),r.type===t.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:t.getAttribLocation(e,a),locationSize:o}}return n}function Ko(t){return t!==""}function og(t,e){let n=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return t.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function lg(t,e){return t.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Pb=/^[ \t]*#include +<([\w\d./]+)>/gm;function _f(t){return t.replace(Pb,Lb)}function Lb(t,e){let n=Ze[e];if(n===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return _f(n)}var Db=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function cg(t){return t.replace(Db,Nb)}function Nb(t,e,n,i){let s="";for(let r=parseInt(e);r<parseInt(n);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function hg(t){let e=`precision ${t.precision} float;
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
#define LOW_PRECISION`),e}var Fb={[Go]:"SHADOWMAP_TYPE_PCF",[Ea]:"SHADOWMAP_TYPE_VSM"};function Ub(t){return Fb[t.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Ob={[Js]:"ENVMAP_MODE_REFRACTION"};function Bb(t){return t.envMap===!1?"ENVMAP_MODE_REFLECTION":Ob[t.envMapMode]||"ENVMAP_MODE_REFLECTION"}var kb={[kc]:"ENVMAP_BLENDING_MULTIPLY",[R0]:"ENVMAP_BLENDING_MIX",[C0]:"ENVMAP_BLENDING_ADD"};function zb(t){return t.envMap===!1?"ENVMAP_BLENDING_NONE":kb[t.combine]||"ENVMAP_BLENDING_NONE"}function Gb(t,e,n,i){let s=t.getContext(),r=n.defines,a=n.vertexShader,o=n.fragmentShader,l=Ub(n),c=n.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Bb(n),u=zb(n),d=Rb(n),p=Cb(r),_=s.createProgram(),v,f,g=n.glslVersion?"#version "+n.glslVersion+`
`:"";n.isRawShaderMaterial?(v=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p].filter(Ko).join(`
`),v.length>0&&(v+=`
`),f=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p].filter(Ko).join(`
`),f.length>0&&(f+=`
`)):(v=[hg(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p,n.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",n.batching?"#define USE_BATCHING":"",n.batchingColor?"#define USE_BATCHING_COLOR":"",n.instancing?"#define USE_INSTANCING":"",n.instancingColor?"#define USE_INSTANCING_COLOR":"",n.instancingMorph?"#define USE_INSTANCING_MORPH":"",n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.map?"#define USE_MAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+h:"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.displacementMap?"#define USE_DISPLACEMENTMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.mapUv?"#define MAP_UV "+n.mapUv:"",n.alphaMapUv?"#define ALPHAMAP_UV "+n.alphaMapUv:"",n.lightMapUv?"#define LIGHTMAP_UV "+n.lightMapUv:"",n.aoMapUv?"#define AOMAP_UV "+n.aoMapUv:"",n.emissiveMapUv?"#define EMISSIVEMAP_UV "+n.emissiveMapUv:"",n.bumpMapUv?"#define BUMPMAP_UV "+n.bumpMapUv:"",n.normalMapUv?"#define NORMALMAP_UV "+n.normalMapUv:"",n.displacementMapUv?"#define DISPLACEMENTMAP_UV "+n.displacementMapUv:"",n.metalnessMapUv?"#define METALNESSMAP_UV "+n.metalnessMapUv:"",n.roughnessMapUv?"#define ROUGHNESSMAP_UV "+n.roughnessMapUv:"",n.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+n.anisotropyMapUv:"",n.clearcoatMapUv?"#define CLEARCOATMAP_UV "+n.clearcoatMapUv:"",n.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+n.clearcoatNormalMapUv:"",n.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+n.clearcoatRoughnessMapUv:"",n.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+n.diffuseRoughnessMapUv:"",n.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+n.iridescenceMapUv:"",n.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+n.iridescenceThicknessMapUv:"",n.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+n.sheenColorMapUv:"",n.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+n.sheenRoughnessMapUv:"",n.specularMapUv?"#define SPECULARMAP_UV "+n.specularMapUv:"",n.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+n.specularColorMapUv:"",n.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+n.specularIntensityMapUv:"",n.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+n.transmissionMapUv:"",n.thicknessMapUv?"#define THICKNESSMAP_UV "+n.thicknessMapUv:"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexNormals?"#define HAS_NORMAL":"",n.vertexColors?"#define USE_COLOR":"",n.vertexAlphas?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.flatShading?"#define FLAT_SHADED":"",n.skinning?"#define USE_SKINNING":"",n.morphTargets?"#define USE_MORPHTARGETS":"",n.morphNormals&&n.flatShading===!1?"#define USE_MORPHNORMALS":"",n.morphColors?"#define USE_MORPHCOLORS":"",n.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+n.morphTextureStride:"",n.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+n.morphTargetsCount:"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+l:"",n.sizeAttenuation?"#define USE_SIZEATTENUATION":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ko).join(`
`),f=[hg(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p,n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",n.map?"#define USE_MAP":"",n.matcap?"#define USE_MATCAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+c:"",n.envMap?"#define "+h:"",n.envMap?"#define "+u:"",n.envMapPMREM?"#define ENVMAP_MAX_LOD "+n.envMapMaxLod+".0":"",n.envMapPMREM?"#define ENVMAP_SIZE "+n.envMapSize+".0":"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoat?"#define USE_CLEARCOAT":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",n.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",n.dispersion?"#define USE_DISPERSION":"",n.retroreflection?"#define USE_RETROREFLECTION":"",n.iridescence?"#define USE_IRIDESCENCE":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaTest?"#define USE_ALPHATEST":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.sheen?"#define USE_SHEEN":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexColors||n.instancingColor?"#define USE_COLOR":"",n.vertexAlphas||n.batchingColor?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.gradientMap?"#define USE_GRADIENTMAP":"",n.flatShading?"#define FLAT_SHADED":"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+l:"",n.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",n.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",n.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",n.toneMapping!==qi?"#define TONE_MAPPING":"",n.toneMapping!==qi?Ze.tonemapping_pars_fragment:"",n.toneMapping!==qi?Eb("toneMapping",n.toneMapping):"",n.dithering?"#define DITHERING":"",n.opaque?"#define OPAQUE":"",Ze.colorspace_pars_fragment,wb("linearToOutputTexel",n.outputColorSpace),Ab(),n.useDepthPacking?"#define DEPTH_PACKING "+n.depthPacking:"",`
`].filter(Ko).join(`
`)),a=_f(a),a=og(a,n),a=lg(a,n),o=_f(o),o=og(o,n),o=lg(o,n),a=cg(a),o=cg(o),n.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,v=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,f=["#define varying in",n.glslVersion===sf?"":"layout(location = 0) out highp vec4 pc_fragColor;",n.glslVersion===sf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let S=g+v+a,A=g+f+o,w=sg(s,s.VERTEX_SHADER,S),T=sg(s,s.FRAGMENT_SHADER,A);s.attachShader(_,w),s.attachShader(_,T),n.index0AttributeName!==void 0?s.bindAttribLocation(_,0,n.index0AttributeName):n.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function x(R){if(t.debug.checkShaderErrors){let N=s.getProgramInfoLog(_)||"",F=s.getShaderInfoLog(w)||"",L=s.getShaderInfoLog(T)||"",B=N.trim(),H=F.trim(),j=L.trim(),V=!0,Z=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(V=!1,typeof t.debug.onShaderError=="function")t.debug.onShaderError(s,_,w,T);else{let W=ag(s,w,"vertex"),K=ag(s,T,"fragment");ze("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+B+`
`+W+`
`+K)}else B!==""?Ve("WebGLProgram: Program Info Log:",B):(H===""||j==="")&&(Z=!1);Z&&(R.diagnostics={runnable:V,programLog:B,vertexShader:{log:H,prefix:v},fragmentShader:{log:j,prefix:f}})}s.deleteShader(w),s.deleteShader(T),m=new Ca(s,_),b=Ib(s,_)}let m;this.getUniforms=function(){return m===void 0&&x(this),m};let b;this.getAttributes=function(){return b===void 0&&x(this),b};let C=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=s.getProgramParameter(_,yb)),C},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Mb++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=w,this.fragmentShader=T,this}var Vb=0,vf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,n,i){let s=this._getShaderCacheForMaterial(e);return s.has(n)===!1&&(s.add(n),n.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let n=this.materialCache.get(e);for(let i of n)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let n=this.materialCache,i=n.get(e);return i===void 0&&(i=new Set,n.set(e,i)),i}_getShaderStage(e){let n=this.shaderCache,i=n.get(e);return i===void 0&&(i=new xf(e),n.set(e,i)),i}},xf=class{constructor(e){this.id=Vb++,this.code=e,this.usedTimes=0}};function Hb(t){return t===Zs||t===Yo||t===jo}function Wb(t,e,n,i,s,r){let a=new Mo,o=new vf,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(m){return l.add(m),m===0?"uv":`uv${m}`}function _(m,b,C,R,N,F){let L=R.fog,B=N.geometry,H=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?R.environment:null,j=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,V=e.get(m.envMap||H,j),Z=d[m.type],W=i.precision;m.precision!==null&&(W=i.getMaxPrecision(m.precision),W!==m.precision&&Ve("WebGLProgram.getParameters:",m.precision,"not supported, using",W,"instead."));let K=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,ve=K!==void 0?K.length:0,ye=0;B.morphAttributes.position!==void 0&&(ye=1),B.morphAttributes.normal!==void 0&&(ye=2),B.morphAttributes.color!==void 0&&(ye=3);let tt,Y,me,be;if(Z){let fe=Ji[Z];tt=fe.vertexShader,Y=fe.fragmentShader}else{tt=m.vertexShader,Y=m.fragmentShader;let fe=o.getVertexShaderStage(m),Je=o.getFragmentShaderStage(m);o.update(m,fe,Je),me=fe.id,be=Je.id}let Fe=t.getRenderTarget(),ge=t.state.buffers.depth.getReversed(),$e=N.isInstancedMesh===!0,Ht=N.isBatchedMesh===!0,Oe=!!m.map,_t=!!m.matcap,Rt=!!V,nt=Rt&&V.isPMREMTexture===!0,an=!!m.aoMap,Nt=!!m.lightMap,Qn=!!m.bumpMap&&m.wireframe===!1,Ct=!!m.normalMap,mi=!!m.displacementMap,on=!!m.emissiveMap,Gn=!!m.metalnessMap,ei=!!m.roughnessMap,ti=m.anisotropy>0,D=m.clearcoat>0,ni=m.diffuseRoughness>0,It=m.dispersion>0,Pt=m.retroreflectivity>0,oe=m.iridescence>0,Zt=m.sheen>0,Be=m.transmission>0,We=ti&&!!m.anisotropyMap,E=D&&!!m.clearcoatMap,y=D&&!!m.clearcoatNormalMap,U=D&&!!m.clearcoatRoughnessMap,ee=ni&&!!m.diffuseRoughnessMap,J=oe&&!!m.iridescenceMap,re=oe&&!!m.iridescenceThicknessMap,le=Zt&&!!m.sheenColorMap,$=Zt&&!!m.sheenRoughnessMap,q=!!m.specularMap,ae=!!m.specularColorMap,Me=!!m.specularIntensityMap,I=Be&&!!m.transmissionMap,X=Be&&!!m.thicknessMap,te=!!m.gradientMap,ie=!!m.alphaMap,ue=m.alphaTest>0,de=!!m.alphaHash,ke=!!m.extensions,ne=qi;m.toneMapped&&(Fe===null||Fe.isXRRenderTarget===!0)&&(ne=t.toneMapping);let qe=nt?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,Re={shaderID:Z,shaderType:m.type,shaderName:m.name,vertexShader:tt,fragmentShader:Y,defines:m.defines,customVertexShaderID:me,customFragmentShaderID:be,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:W,batching:Ht,batchingColor:Ht&&N._colorsTexture!==null,instancing:$e,instancingColor:$e&&N.instanceColor!==null,instancingMorph:$e&&N.morphTexture!==null,outputColorSpace:Fe===null?t.outputColorSpace:Fe.isXRRenderTarget===!0?Fe.texture.colorSpace:st.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:Oe,matcap:_t,envMap:Rt,envMapMode:Rt&&V.mapping,envMapPMREM:nt,envMapMaxLod:nt?qe.length-1:null,envMapSize:nt?qe[0].width:null,aoMap:an,lightMap:Nt,bumpMap:Qn,normalMap:Ct,displacementMap:mi,emissiveMap:on,normalMapObjectSpace:Ct&&m.normalMapType===L0,normalMapTangentSpace:Ct&&m.normalMapType===wh,packedNormalMap:Ct&&m.normalMapType===wh&&Hb(m.normalMap.format),metalnessMap:Gn,roughnessMap:ei,anisotropy:ti,anisotropyMap:We,clearcoat:D,clearcoatMap:E,clearcoatNormalMap:y,clearcoatRoughnessMap:U,diffuseRoughness:ni,diffuseRoughnessMap:ee,dispersion:It,retroreflection:Pt,iridescence:oe,iridescenceMap:J,iridescenceThicknessMap:re,sheen:Zt,sheenColorMap:le,sheenRoughnessMap:$,specularMap:q,specularColorMap:ae,specularIntensityMap:Me,transmission:Be,transmissionMap:I,thicknessMap:X,gradientMap:te,opaque:m.transparent===!1&&m.blending===Aa&&m.alphaToCoverage===!1,alphaMap:ie,alphaTest:ue,alphaHash:de,combine:m.combine,mapUv:Oe&&p(m.map.channel),aoMapUv:an&&p(m.aoMap.channel),lightMapUv:Nt&&p(m.lightMap.channel),bumpMapUv:Qn&&p(m.bumpMap.channel),normalMapUv:Ct&&p(m.normalMap.channel),displacementMapUv:mi&&p(m.displacementMap.channel),emissiveMapUv:on&&p(m.emissiveMap.channel),metalnessMapUv:Gn&&p(m.metalnessMap.channel),roughnessMapUv:ei&&p(m.roughnessMap.channel),anisotropyMapUv:We&&p(m.anisotropyMap.channel),clearcoatMapUv:E&&p(m.clearcoatMap.channel),clearcoatNormalMapUv:y&&p(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:U&&p(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ee&&p(m.diffuseRoughnessMap.channel),iridescenceMapUv:J&&p(m.iridescenceMap.channel),iridescenceThicknessMapUv:re&&p(m.iridescenceThicknessMap.channel),sheenColorMapUv:le&&p(m.sheenColorMap.channel),sheenRoughnessMapUv:$&&p(m.sheenRoughnessMap.channel),specularMapUv:q&&p(m.specularMap.channel),specularColorMapUv:ae&&p(m.specularColorMap.channel),specularIntensityMapUv:Me&&p(m.specularIntensityMap.channel),transmissionMapUv:I&&p(m.transmissionMap.channel),thicknessMapUv:X&&p(m.thicknessMap.channel),alphaMapUv:ie&&p(m.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(Ct||ti),vertexNormals:!!B.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!B.attributes.uv&&(Oe||ie),fog:!!L,useFog:m.fog===!0,fogExp2:!!L&&L.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||B.attributes.normal===void 0&&Ct===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ge,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:B.attributes.position!==void 0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:ve,morphTextureStride:ye,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbeGrids:F.filter(fe=>fe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:m.dithering,shadowMapEnabled:t.shadowMap.enabled&&C.length>0,shadowMapType:t.shadowMap.type,toneMapping:ne,decodeVideoTexture:Oe&&m.map.isVideoTexture===!0&&st.getTransfer(m.map.colorSpace)===mt,decodeVideoTextureEmissive:on&&m.emissiveMap.isVideoTexture===!0&&st.getTransfer(m.emissiveMap.colorSpace)===mt,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===Dn,flipSided:m.side===En,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:ke&&m.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ke&&m.extensions.multiDraw===!0||Ht)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return Re.vertexUv1s=l.has(1),Re.vertexUv2s=l.has(2),Re.vertexUv3s=l.has(3),l.clear(),Re}function v(m){let b=[];if(m.shaderID?b.push(m.shaderID):(b.push(m.customVertexShaderID),b.push(m.customFragmentShaderID)),m.defines!==void 0)for(let C in m.defines)b.push(C),b.push(m.defines[C]);return m.isRawShaderMaterial===!1&&(f(b,m),g(b,m)),b.push(m.customProgramCacheKey),b.join()}function f(m,b){m.push(b.precision),m.push(b.outputColorSpace),m.push(b.envMapMode),m.push(b.envMapPMREM),m.push(b.envMapMaxLod),m.push(b.envMapSize),m.push(b.mapUv),m.push(b.alphaMapUv),m.push(b.lightMapUv),m.push(b.aoMapUv),m.push(b.bumpMapUv),m.push(b.normalMapUv),m.push(b.displacementMapUv),m.push(b.emissiveMapUv),m.push(b.metalnessMapUv),m.push(b.roughnessMapUv),m.push(b.anisotropyMapUv),m.push(b.clearcoatMapUv),m.push(b.clearcoatNormalMapUv),m.push(b.clearcoatRoughnessMapUv),m.push(b.diffuseRoughnessMapUv),m.push(b.iridescenceMapUv),m.push(b.iridescenceThicknessMapUv),m.push(b.sheenColorMapUv),m.push(b.sheenRoughnessMapUv),m.push(b.specularMapUv),m.push(b.specularColorMapUv),m.push(b.specularIntensityMapUv),m.push(b.transmissionMapUv),m.push(b.thicknessMapUv),m.push(b.combine),m.push(b.fogExp2),m.push(b.sizeAttenuation),m.push(b.morphTargetsCount),m.push(b.numSunLights),m.push(b.numDirLights),m.push(b.numPointLights),m.push(b.numSpotLights),m.push(b.numSpotLightMaps),m.push(b.numHemiLights),m.push(b.numRectAreaLights),m.push(b.numSunLightShadows),m.push(b.numDirLightShadows),m.push(b.numPointLightShadows),m.push(b.numSpotLightShadows),m.push(b.numSpotLightShadowsWithMaps),m.push(b.numLightProbeGrids),m.push(b.shadowMapType),m.push(b.toneMapping),m.push(b.numClippingPlanes),m.push(b.numClipIntersection),m.push(b.depthPacking)}function g(m,b){a.disableAll(),b.instancing&&a.enable(0),b.instancingColor&&a.enable(1),b.instancingMorph&&a.enable(2),b.matcap&&a.enable(3),b.envMap&&a.enable(4),b.normalMapObjectSpace&&a.enable(5),b.normalMapTangentSpace&&a.enable(6),b.clearcoat&&a.enable(7),b.iridescence&&a.enable(8),b.alphaTest&&a.enable(9),b.vertexColors&&a.enable(10),b.vertexAlphas&&a.enable(11),b.vertexUv1s&&a.enable(12),b.vertexUv2s&&a.enable(13),b.vertexUv3s&&a.enable(14),b.vertexTangents&&a.enable(15),b.anisotropy&&a.enable(16),b.alphaHash&&a.enable(17),b.batching&&a.enable(18),b.dispersion&&a.enable(19),b.retroreflection&&a.enable(24),b.diffuseRoughness&&a.enable(25),b.batchingColor&&a.enable(20),b.gradientMap&&a.enable(21),b.packedNormalMap&&a.enable(22),b.vertexNormals&&a.enable(23),m.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),b.numLightProbeGrids>0&&a.enable(22),b.hasPositionAttribute&&a.enable(23),m.push(a.mask)}function S(m){let b=d[m.type],C;if(b){let R=Ji[b];C=X0.clone(R.uniforms)}else C=m.uniforms;return C}function A(m,b){let C=h.get(b);return C!==void 0?++C.usedTimes:(C=new Gb(t,b,m,s),c.push(C),h.set(b,C)),C}function w(m){if(--m.usedTimes===0){let b=c.indexOf(m);c[b]=c[c.length-1],c.pop(),h.delete(m.cacheKey),m.destroy()}}function T(m){o.remove(m)}function x(){o.dispose()}return{getParameters:_,getProgramCacheKey:v,getUniforms:S,acquireProgram:A,releaseProgram:w,releaseShaderCache:T,programs:c,dispose:x}}function Xb(){let t=new WeakMap;function e(a){return t.has(a)}function n(a){let o=t.get(a);return o===void 0&&(o={},t.set(a,o)),o}function i(a){t.delete(a)}function s(a,o,l){t.get(a)[o]=l}function r(){t=new WeakMap}return{has:e,get:n,remove:i,update:s,dispose:r}}function $b(t,e){return t.groupOrder!==e.groupOrder?t.groupOrder-e.groupOrder:t.renderOrder!==e.renderOrder?t.renderOrder-e.renderOrder:t.material.id!==e.material.id?t.material.id-e.material.id:t.materialVariant!==e.materialVariant?t.materialVariant-e.materialVariant:t.z!==e.z?t.z-e.z:t.id-e.id}function ug(t,e){return t.groupOrder!==e.groupOrder?t.groupOrder-e.groupOrder:t.renderOrder!==e.renderOrder?t.renderOrder-e.renderOrder:t.z!==e.z?e.z-t.z:t.id-e.id}function dg(){let t=[],e=0,n=[],i=[],s=[];function r(){e=0,n.length=0,i.length=0,s.length=0}function a(d){let p=0;return d.isInstancedMesh&&(p+=2),d.isSkinnedMesh&&(p+=1),p}function o(d,p,_,v,f,g){let S=t[e];return S===void 0?(S={id:d.id,object:d,geometry:p,material:_,materialVariant:a(d),groupOrder:v,renderOrder:d.renderOrder,z:f,group:g},t[e]=S):(S.id=d.id,S.object=d,S.geometry=p,S.material=_,S.materialVariant=a(d),S.groupOrder=v,S.renderOrder=d.renderOrder,S.z=f,S.group=g),e++,S}function l(d,p,_,v,f,g,S){S.reversedDepth===!0&&(f=-f);let A=o(d,p,_,v,f,g);_.transmission>0?i.push(A):_.transparent===!0?s.push(A):n.push(A)}function c(d,p,_,v,f,g){let S=o(d,p,_,v,f,g);_.transmission>0?i.unshift(S):_.transparent===!0?s.unshift(S):n.unshift(S)}function h(d,p){n.length>1&&n.sort(d||$b),i.length>1&&i.sort(p||ug),s.length>1&&s.sort(p||ug)}function u(){for(let d=e,p=t.length;d<p;d++){let _=t[d];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:n,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function qb(){let t=new WeakMap;function e(i,s){let r=t.get(i),a;return r===void 0?(a=new dg,t.set(i,[a])):s>=r.length?(a=new dg,r.push(a)):a=r[s],a}function n(){t=new WeakMap}return{get:e,dispose:n}}function Yb(){let t={};return{get:function(e){if(t[e.id]!==void 0)return t[e.id];let n;switch(e.type){case"SunLight":case"DirectionalLight":n={direction:new z,color:new je};break;case"SpotLight":n={position:new z,direction:new z,color:new je,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":n={position:new z,color:new je,distance:0,decay:0};break;case"HemisphereLight":n={direction:new z,skyColor:new je,groundColor:new je};break;case"RectAreaLight":n={color:new je,position:new z,halfWidth:new z,halfHeight:new z};break}return t[e.id]=n,n}}}function jb(){let t={};return{get:function(e){if(t[e.id]!==void 0)return t[e.id];let n;switch(e.type){case"SunLight":case"DirectionalLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye};break;case"SpotLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye};break;case"PointLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye,shadowCameraNear:1,shadowCameraFar:1e3};break}return t[e.id]=n,n}}}var Jb=0;function Zb(t,e){return(e.castShadow?2:0)-(t.castShadow?2:0)+(e.map?1:0)-(t.map?1:0)}function Kb(t){let e=new Yb,n=jb(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new z,r=new yt,a=new yt;function o(c){let h=0,u=0,d=0,p=0,_=0,v=0,f=0,g=0,S=0,A=0,w=0,T=0,x=0,m=0,b=0,C=0;c.sort(Zb);for(let N=0,F=c.length;N<F;N++){let L=c[N],B=L.color,H=L.intensity,j=L.distance,V=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===Zs?V=L.shadow.map.texture:V=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=B.r*H,u+=B.g*H,d+=B.b*H;else if(L.isSunLight){let Z=e.get(L);if(Z.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let W=L.shadow,K=n.get(L);K.shadowIntensity=W.intensity,K.shadowBias=W.bias,K.shadowNormalBias=W.normalBias,K.shadowRadius=W.radius,K.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),i.sunShadow[_]=K,i.sunShadowMap[_]=V;let ve=W.getViewportCount();for(let ye=0;ye<ve;ye++)i.sunShadowMatrix[v+ye]=W.getMatrix(ye),i.sunShadowCascade[v+ye]=W._cascadeData[ye];v+=ve,_++}i.sun[p]=Z,p++}else if(L.isDirectionalLight){let Z=e.get(L);if(Z.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let W=L.shadow,K=n.get(L);K.shadowIntensity=W.intensity,K.shadowBias=W.bias,K.shadowNormalBias=W.normalBias,K.shadowRadius=W.radius,K.shadowMapSize=W.mapSize,i.directionalShadow[f]=K,i.directionalShadowMap[f]=V,i.directionalShadowMatrix[f]=L.shadow.matrix,T++}i.directional[f]=Z,f++}else if(L.isSpotLight){let Z=e.get(L);Z.position.setFromMatrixPosition(L.matrixWorld),Z.color.copy(B).multiplyScalar(H),Z.distance=j,Z.coneCos=Math.cos(L.angle),Z.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),Z.decay=L.decay,i.spot[S]=Z;let W=L.shadow;if(L.map&&(i.spotLightMap[b]=L.map,b++,W.updateMatrices(L),L.castShadow&&C++),i.spotLightMatrix[S]=W.matrix,L.castShadow){let K=n.get(L);K.shadowIntensity=W.intensity,K.shadowBias=W.bias,K.shadowNormalBias=W.normalBias,K.shadowRadius=W.radius,K.shadowMapSize=W.mapSize,i.spotShadow[S]=K,i.spotShadowMap[S]=V,m++}S++}else if(L.isRectAreaLight){let Z=e.get(L);Z.color.copy(B).multiplyScalar(H),Z.halfWidth.set(L.width*.5,0,0),Z.halfHeight.set(0,L.height*.5,0),i.rectArea[A]=Z,A++}else if(L.isPointLight){let Z=e.get(L);if(Z.color.copy(L.color).multiplyScalar(L.intensity),Z.distance=L.distance,Z.decay=L.decay,L.castShadow){let W=L.shadow,K=n.get(L);K.shadowIntensity=W.intensity,K.shadowBias=W.bias,K.shadowNormalBias=W.normalBias,K.shadowRadius=W.radius,K.shadowMapSize=W.mapSize,K.shadowCameraNear=W.camera.near,K.shadowCameraFar=W.camera.far,i.pointShadow[g]=K,i.pointShadowMap[g]=V,i.pointShadowMatrix[g]=L.shadow.matrix,x++}i.point[g]=Z,g++}else if(L.isHemisphereLight){let Z=e.get(L);Z.skyColor.copy(L.color).multiplyScalar(H),Z.groundColor.copy(L.groundColor).multiplyScalar(H),i.hemi[w]=Z,w++}}A>0&&(t.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=pe.LTC_FLOAT_1,i.rectAreaLTC2=pe.LTC_FLOAT_2):(i.rectAreaLTC1=pe.LTC_HALF_1,i.rectAreaLTC2=pe.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let R=i.hash;(R.sunLength!==p||R.directionalLength!==f||R.pointLength!==g||R.spotLength!==S||R.rectAreaLength!==A||R.hemiLength!==w||R.numSunShadows!==_||R.numDirectionalShadows!==T||R.numPointShadows!==x||R.numSpotShadows!==m||R.numSpotMaps!==b)&&(i.sun.length=p,i.directional.length=f,i.spot.length=S,i.rectArea.length=A,i.point.length=g,i.hemi.length=w,i.sunShadow.length=_,i.sunShadowMap.length=_,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=x,i.pointShadowMap.length=x,i.pointShadowMatrix.length=x,i.spotShadow.length=m,i.spotShadowMap.length=m,i.spotLightMatrix.length=m+b-C,i.spotLightMap.length=b,i.numSpotLightShadowsWithMaps=C,R.sunLength=p,R.directionalLength=f,R.pointLength=g,R.spotLength=S,R.rectAreaLength=A,R.hemiLength=w,R.numSunShadows=_,R.numDirectionalShadows=T,R.numPointShadows=x,R.numSpotShadows=m,R.numSpotMaps=b,i.version=Jb++)}function l(c,h){let u=0,d=0,p=0,_=0,v=0,f=0,g=h.matrixWorldInverse;for(let S=0,A=c.length;S<A;S++){let w=c[S];if(w.isSunLight){let T=i.sun[u];T.direction.setFromMatrixPosition(w.matrixWorld),T.direction.transformDirection(g),u++}else if(w.isDirectionalLight){let T=i.directional[d];T.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(g),d++}else if(w.isSpotLight){let T=i.spot[_];T.position.setFromMatrixPosition(w.matrixWorld),T.position.applyMatrix4(g),T.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(g),_++}else if(w.isRectAreaLight){let T=i.rectArea[v];T.position.setFromMatrixPosition(w.matrixWorld),T.position.applyMatrix4(g),a.identity(),r.copy(w.matrixWorld),r.premultiply(g),a.extractRotation(r),T.halfWidth.set(w.width*.5,0,0),T.halfHeight.set(0,w.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),v++}else if(w.isPointLight){let T=i.point[p];T.position.setFromMatrixPosition(w.matrixWorld),T.position.applyMatrix4(g),p++}else if(w.isHemisphereLight){let T=i.hemi[f];T.direction.setFromMatrixPosition(w.matrixWorld),T.direction.transformDirection(g),f++}}}return{setup:o,setupView:l,state:i}}function fg(t){let e=new Kb(t),n=[],i=[],s=[];function r(u){h.camera=u,n.length=0,i.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):n.push(u)}function o(u){i.push(u)}function l(){e.setup(n),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){e.setupView(n,u)}let h={lightsArray:n,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Qb(t){let e=new WeakMap;function n(s,r=0){let a=e.get(s),o;return a===void 0?(o=new fg(t),e.set(s,[o])):r>=a.length?(o=new fg(t),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:n,dispose:i}}var e3=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,t3=`uniform sampler2D shadow_pass;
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
}`,n3=[new z(1,0,0),new z(-1,0,0),new z(0,1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1)],i3=[new z(0,-1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1),new z(0,-1,0),new z(0,-1,0)],pg=new yt,Zo=new z,df=new z;function s3(t,e,n){let i=new Hs,s=new Ye,r=new Ye,a=new St,o=new Tc,l=new Ec,c={},h=n.maxTextureSize,u={[js]:En,[En]:js,[Dn]:Dn},d=new $i({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ye},radius:{value:4}},vertexShader:e3,fragmentShader:t3}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let _=new Pn;_.setAttribute("position",new bi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new dt(_,d),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Go;let g=this.type;this.render=function(x,m,b){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||x.length===0)return;this.type===c0&&(Ve("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Go);let C=t.getRenderTarget(),R=t.getActiveCubeFace(),N=t.getActiveMipmapLevel(),F=t.state;F.setBlending(wr),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let L=g!==this.type;L&&m.traverse(function(B){B.material&&(Array.isArray(B.material)?B.material.forEach(H=>H.needsUpdate=!0):B.material.needsUpdate=!0)});for(let B=0,H=x.length;B<H;B++){let j=x[B],V=j.shadow;if(V===void 0){Ve("WebGLShadowMap:",j,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let Z=V.getFrameExtents();s.multiply(Z),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Z.x),s.x=r.x*Z.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Z.y),s.y=r.y*Z.y,V.mapSize.y=r.y));let W=t.state.buffers.depth.getReversed();if(V.camera._reversedDepth=W,V.map===null||L===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Ea){if(j.isPointLight){Ve("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new $n(s.x,s.y,{format:Zs,type:Ti,minFilter:bn,magFilter:bn,generateMipmaps:!1}),V.map.texture.name=j.name+".shadowMap",V.map.depthTexture=new _s(s.x,s.y,Yn),V.map.depthTexture.name=j.name+".shadowMapDepth",V.map.depthTexture.format=Vi,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Dt,V.map.depthTexture.magFilter=Dt}else j.isPointLight?(V.map=new Qo(s.x),V.map.depthTexture=new Lo(s.x,wi)):(V.map=new $n(s.x,s.y),V.map.depthTexture=new _s(s.x,s.y,wi)),V.map.depthTexture.name=j.name+".shadowMap",V.map.depthTexture.format=Vi,this.type===Go?(V.map.depthTexture.compareFunction=W?tf:ef,V.map.depthTexture.minFilter=bn,V.map.depthTexture.magFilter=bn):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Dt,V.map.depthTexture.magFilter=Dt);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let K=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();j.isPointLight!==!0&&V.updateMatrices(j,b);let ve=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:b.layers;for(let ye=0;ye<K;ye++){let tt=V.getCamera(ye);if(j.isPointLight){let Y=V.camera,me=V.matrix,be=j.distance||Y.far;be!==Y.far&&(Y.far=be,Y.updateProjectionMatrix()),Zo.setFromMatrixPosition(j.matrixWorld),Y.position.copy(Zo),df.copy(Y.position),df.add(n3[ye]),Y.up.copy(i3[ye]),Y.lookAt(df),Y.updateMatrixWorld(),me.makeTranslation(-Zo.x,-Zo.y,-Zo.z),pg.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),V._frustum.setFromProjectionMatrix(pg,Y.coordinateSystem,Y.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)t.setRenderTarget(V.map,ye),t.clear();else{ye===0&&(t.setRenderTarget(V.map),t.clear());let Y=V.getViewport(ye);a.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),F.viewport(a)}i=V.getFrustum(ye),w(m,b,tt,j,ve,this.type)}V.isPointLightShadow!==!0&&this.type===Ea&&S(V,b),V.needsUpdate=!1}g=this.type,f.needsUpdate=!1,t.setRenderTarget(C,R,N)};function S(x,m){let b=e.update(v);d.defines.VSM_SAMPLES!==x.blurSamples&&(d.defines.VSM_SAMPLES=x.blurSamples,p.defines.VSM_SAMPLES=x.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),x.mapPass===null?x.mapPass=new $n(s.x,s.y,{format:Zs,type:Ti}):(x.mapPass.width!==x.map.width||x.mapPass.height!==x.map.height)&&x.mapPass.setSize(x.map.width,x.map.height),d.uniforms.shadow_pass.value=x.map.depthTexture,d.uniforms.resolution.value.set(x.map.width,x.map.height),d.uniforms.radius.value=x.radius,t.setRenderTarget(x.mapPass),t.clear(),t.renderBufferDirect(m,null,b,d,v,null),p.uniforms.shadow_pass.value=x.mapPass.texture,p.uniforms.resolution.value.set(x.map.width,x.map.height),p.uniforms.radius.value=x.radius,t.setRenderTarget(x.map),t.clear(),t.renderBufferDirect(m,null,b,p,v,null)}function A(x,m,b,C){let R=null,N=b.isPointLight===!0?x.customDistanceMaterial:x.customDepthMaterial;if(N!==void 0)R=N;else if(R=b.isPointLight===!0?l:o,t.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){let F=R.uuid,L=m.uuid,B=c[F];B===void 0&&(B={},c[F]=B);let H=B[L];H===void 0&&(H=R.clone(),B[L]=H,m.addEventListener("dispose",T)),R=H}if(R.visible=m.visible,R.wireframe=m.wireframe,C===Ea?R.side=m.shadowSide!==null?m.shadowSide:m.side:R.side=m.shadowSide!==null?m.shadowSide:u[m.side],R.alphaMap=m.alphaMap,R.alphaTest=m.alphaToCoverage===!0?.5:m.alphaTest,R.map=m.map,R.clipShadows=m.clipShadows,R.clippingPlanes=m.clippingPlanes,R.clipIntersection=m.clipIntersection,R.displacementMap=m.displacementMap,R.displacementScale=m.displacementScale,R.displacementBias=m.displacementBias,R.wireframeLinewidth=m.wireframeLinewidth,R.linewidth=m.linewidth,b.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let F=t.properties.get(R);F.light=b}return R}function w(x,m,b,C,R,N){if(x.visible===!1)return;if(x.layers.test(R)&&(x.isMesh||x.isLine||x.isPoints)&&(x.castShadow||x.receiveShadow&&N===Ea)&&(!x.frustumCulled||x.intersectsFrustum(i))){x.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,x.matrixWorld);let B=e.update(x),H=x.material;if(Array.isArray(H)){let j=B.groups;for(let V=0,Z=j.length;V<Z;V++){let W=j[V],K=H[W.materialIndex];if(K&&K.visible){let ve=A(x,K,C,N);x.onBeforeShadow(t,x,m,b,B,ve,W),t.renderBufferDirect(b,null,B,ve,x,W),x.onAfterShadow(t,x,m,b,B,ve,W)}}}else if(H.visible){let j=A(x,H,C,N);x.onBeforeShadow(t,x,m,b,B,j,null),t.renderBufferDirect(b,null,B,j,x,null),x.onAfterShadow(t,x,m,b,B,j,null)}}let L=x.children;for(let B=0,H=L.length;B<H;B++)w(L[B],m,b,C,R,N)}function T(x){x.target.removeEventListener("dispose",T);for(let b in c){let C=c[b],R=x.target.uuid;R in C&&(C[R].dispose(),delete C[R])}}}function r3(t,e){function n(){let I=!1,X=new St,te=null,ie=new St(0,0,0,0);return{setMask:function(ue){te!==ue&&!I&&(t.colorMask(ue,ue,ue,ue),te=ue)},setLocked:function(ue){I=ue},setClear:function(ue,de,ke,ne,qe){qe===!0&&(ue*=ne,de*=ne,ke*=ne),X.set(ue,de,ke,ne),ie.equals(X)===!1&&(t.clearColor(ue,de,ke,ne),ie.copy(X))},reset:function(){I=!1,te=null,ie.set(-1,0,0,0)}}}function i(){let I=!1,X=!1,te=null,ie=null,ue=null;return{setReversed:function(de){if(X!==de){let ke=e.get("EXT_clip_control");de?ke.clipControlEXT(ke.LOWER_LEFT_EXT,ke.ZERO_TO_ONE_EXT):ke.clipControlEXT(ke.LOWER_LEFT_EXT,ke.NEGATIVE_ONE_TO_ONE_EXT),X=de;let ne=ue;ue=null,this.setClear(ne)}},getReversed:function(){return X},setTest:function(de){de?ge(t.DEPTH_TEST):$e(t.DEPTH_TEST)},setMask:function(de){te!==de&&!I&&(t.depthMask(de),te=de)},setFunc:function(de){if(X&&(de=H0[de]),ie!==de){switch(de){case cc:t.depthFunc(t.NEVER);break;case hc:t.depthFunc(t.ALWAYS);break;case uc:t.depthFunc(t.LESS);break;case ga:t.depthFunc(t.LEQUAL);break;case dc:t.depthFunc(t.EQUAL);break;case fc:t.depthFunc(t.GEQUAL);break;case pc:t.depthFunc(t.GREATER);break;case mc:t.depthFunc(t.NOTEQUAL);break;default:t.depthFunc(t.LEQUAL)}ie=de}},setLocked:function(de){I=de},setClear:function(de){ue!==de&&(ue=de,X&&(de=1-de),t.clearDepth(de))},reset:function(){I=!1,te=null,ie=null,ue=null,X=!1}}}function s(){let I=!1,X=null,te=null,ie=null,ue=null,de=null,ke=null,ne=null,qe=null;return{setTest:function(Re){I||(Re?ge(t.STENCIL_TEST):$e(t.STENCIL_TEST))},setMask:function(Re){X!==Re&&!I&&(t.stencilMask(Re),X=Re)},setFunc:function(Re,fe,Je){(te!==Re||ie!==fe||ue!==Je)&&(t.stencilFunc(Re,fe,Je),te=Re,ie=fe,ue=Je)},setOp:function(Re,fe,Je){(de!==Re||ke!==fe||ne!==Je)&&(t.stencilOp(Re,fe,Je),de=Re,ke=fe,ne=Je)},setLocked:function(Re){I=Re},setClear:function(Re){qe!==Re&&(t.clearStencil(Re),qe=Re)},reset:function(){I=!1,X=null,te=null,ie=null,ue=null,de=null,ke=null,ne=null,qe=null}}}let r=new n,a=new i,o=new s,l={},c=new WeakMap,h={},u={},d={},p=new WeakMap,_=[],v=null,f=!1,g=null,S=null,A=null,w=null,T=null,x=null,m=null,b=new je(0,0,0),C=0,R=!1,N=null,F=null,L=null,B=null,H=null,j=t.getParameter(t.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,Z=0,W=t.getParameter(t.VERSION);W.indexOf("WebGL")!==-1?(Z=parseFloat(/^WebGL (\d)/.exec(W)[1]),V=Z>=1):W.indexOf("OpenGL ES")!==-1&&(Z=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),V=Z>=2);let K=null,ve={},ye=t.getParameter(t.SCISSOR_BOX),tt=t.getParameter(t.VIEWPORT),Y=new St().fromArray(ye),me=new St().fromArray(tt);function be(I,X,te,ie){let ue=new Uint8Array(4),de=t.createTexture();t.bindTexture(I,de),t.texParameteri(I,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(I,t.TEXTURE_MAG_FILTER,t.NEAREST);for(let ke=0;ke<te;ke++)I===t.TEXTURE_3D||I===t.TEXTURE_2D_ARRAY?t.texImage3D(X,0,t.RGBA,1,1,ie,0,t.RGBA,t.UNSIGNED_BYTE,ue):t.texImage2D(X+ke,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,ue);return de}let Fe={};Fe[t.TEXTURE_2D]=be(t.TEXTURE_2D,t.TEXTURE_2D,1),Fe[t.TEXTURE_CUBE_MAP]=be(t.TEXTURE_CUBE_MAP,t.TEXTURE_CUBE_MAP_POSITIVE_X,6),Fe[t.TEXTURE_2D_ARRAY]=be(t.TEXTURE_2D_ARRAY,t.TEXTURE_2D_ARRAY,1,1),Fe[t.TEXTURE_3D]=be(t.TEXTURE_3D,t.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ge(t.DEPTH_TEST),a.setFunc(ga),Ct(!1),mi(Dd),ge(t.CULL_FACE),Nt(wr);function ge(I){h[I]!==!0&&(t.enable(I),h[I]=!0)}function $e(I){h[I]!==!1&&(t.disable(I),h[I]=!1)}function Ht(I,X){return I===t.FRAMEBUFFER?d[t.DRAW_FRAMEBUFFER]===X&&d[t.READ_FRAMEBUFFER]===X?!1:(t.bindFramebuffer(t.FRAMEBUFFER,X),d[t.DRAW_FRAMEBUFFER]=X,d[t.READ_FRAMEBUFFER]=X,!0):d[I]===X?!1:(t.bindFramebuffer(I,X),d[I]=X,!0)}function Oe(I){return I===t.FRAMEBUFFER&&(I=t.DRAW_FRAMEBUFFER),d[I]||null}function _t(I,X){let te=_,ie=!1;if(I){te=p.get(X),te===void 0&&(te=[],p.set(X,te));let ue=I.textures;if(te.length!==ue.length||te[0]!==t.COLOR_ATTACHMENT0){for(let de=0,ke=ue.length;de<ke;de++)te[de]=t.COLOR_ATTACHMENT0+de;te.length=ue.length,ie=!0}}else te[0]!==t.BACK&&(te[0]=t.BACK,ie=!0);ie&&t.drawBuffers(te)}function Rt(I){return v!==I?(t.useProgram(I),v=I,!0):!1}let nt={[Tr]:t.FUNC_ADD,[u0]:t.FUNC_SUBTRACT,[d0]:t.FUNC_REVERSE_SUBTRACT};nt[f0]=t.MIN,nt[p0]=t.MAX;let an={[m0]:t.ZERO,[g0]:t.ONE,[_0]:t.SRC_COLOR,[Od]:t.SRC_ALPHA,[b0]:t.SRC_ALPHA_SATURATE,[M0]:t.DST_COLOR,[x0]:t.DST_ALPHA,[v0]:t.ONE_MINUS_SRC_COLOR,[Bd]:t.ONE_MINUS_SRC_ALPHA,[S0]:t.ONE_MINUS_DST_COLOR,[y0]:t.ONE_MINUS_DST_ALPHA,[w0]:t.CONSTANT_COLOR,[T0]:t.ONE_MINUS_CONSTANT_COLOR,[E0]:t.CONSTANT_ALPHA,[A0]:t.ONE_MINUS_CONSTANT_ALPHA};function Nt(I,X,te,ie,ue,de,ke,ne,qe,Re){if(I===wr){f===!0&&($e(t.BLEND),f=!1);return}if(f===!1&&(ge(t.BLEND),f=!0),I!==h0){if(I!==g||Re!==R){if((S!==Tr||T!==Tr)&&(t.blendEquation(t.FUNC_ADD),S=Tr,T=Tr),Re)switch(I){case Aa:t.blendFuncSeparate(t.ONE,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);break;case Nd:t.blendFunc(t.ONE,t.ONE);break;case Fd:t.blendFuncSeparate(t.ZERO,t.ONE_MINUS_SRC_COLOR,t.ZERO,t.ONE);break;case Ud:t.blendFuncSeparate(t.DST_COLOR,t.ONE_MINUS_SRC_ALPHA,t.ZERO,t.ONE);break;default:ze("WebGLState: Invalid blending: ",I);break}else switch(I){case Aa:t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);break;case Nd:t.blendFuncSeparate(t.SRC_ALPHA,t.ONE,t.ONE,t.ONE);break;case Fd:ze("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ud:ze("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ze("WebGLState: Invalid blending: ",I);break}A=null,w=null,x=null,m=null,b.set(0,0,0),C=0,g=I,R=Re}return}ue=ue||X,de=de||te,ke=ke||ie,(X!==S||ue!==T)&&(t.blendEquationSeparate(nt[X],nt[ue]),S=X,T=ue),(te!==A||ie!==w||de!==x||ke!==m)&&(t.blendFuncSeparate(an[te],an[ie],an[de],an[ke]),A=te,w=ie,x=de,m=ke),(ne.equals(b)===!1||qe!==C)&&(t.blendColor(ne.r,ne.g,ne.b,qe),b.copy(ne),C=qe),g=I,R=!1}function Qn(I,X){I.side===Dn?$e(t.CULL_FACE):ge(t.CULL_FACE);let te=I.side===En;X&&(te=!te),Ct(te),I.blending===Aa&&I.transparent===!1?Nt(wr):Nt(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),r.setMask(I.colorWrite);let ie=I.stencilWrite;o.setTest(ie),ie&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),Gn(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?ge(t.SAMPLE_ALPHA_TO_COVERAGE):$e(t.SAMPLE_ALPHA_TO_COVERAGE)}function Ct(I){N!==I&&(I?t.frontFace(t.CW):t.frontFace(t.CCW),N=I)}function mi(I){I!==o0?(ge(t.CULL_FACE),I!==F&&(I===Dd?t.cullFace(t.BACK):I===l0?t.cullFace(t.FRONT):t.cullFace(t.FRONT_AND_BACK))):$e(t.CULL_FACE),F=I}function on(I){I!==L&&(V&&t.lineWidth(I),L=I)}function Gn(I,X,te){I?(ge(t.POLYGON_OFFSET_FILL),(B!==X||H!==te)&&(B=X,H=te,a.getReversed()&&(X=-X,te=-te),t.polygonOffset(X,te))):$e(t.POLYGON_OFFSET_FILL)}function ei(I){I?ge(t.SCISSOR_TEST):$e(t.SCISSOR_TEST)}function ti(I){I===void 0&&(I=t.TEXTURE0+j-1),K!==I&&(t.activeTexture(I),K=I)}function D(I,X,te){te===void 0&&(K===null?te=t.TEXTURE0+j-1:te=K);let ie=ve[te];ie===void 0&&(ie={type:void 0,texture:void 0},ve[te]=ie),(ie.type!==I||ie.texture!==X)&&(K!==te&&(t.activeTexture(te),K=te),t.bindTexture(I,X||Fe[I]),ie.type=I,ie.texture=X)}function ni(){let I=ve[K];I!==void 0&&I.type!==void 0&&(t.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function It(){try{t.compressedTexImage2D(...arguments)}catch(I){ze("WebGLState:",I)}}function Pt(){try{t.compressedTexImage3D(...arguments)}catch(I){ze("WebGLState:",I)}}function oe(){try{t.texSubImage2D(...arguments)}catch(I){ze("WebGLState:",I)}}function Zt(){try{t.texSubImage3D(...arguments)}catch(I){ze("WebGLState:",I)}}function Be(){try{t.compressedTexSubImage2D(...arguments)}catch(I){ze("WebGLState:",I)}}function We(){try{t.compressedTexSubImage3D(...arguments)}catch(I){ze("WebGLState:",I)}}function E(){try{t.texStorage2D(...arguments)}catch(I){ze("WebGLState:",I)}}function y(){try{t.texStorage3D(...arguments)}catch(I){ze("WebGLState:",I)}}function U(){try{t.texImage2D(...arguments)}catch(I){ze("WebGLState:",I)}}function ee(){try{t.texImage3D(...arguments)}catch(I){ze("WebGLState:",I)}}function J(I){return u[I]!==void 0?u[I]:t.getParameter(I)}function re(I,X){u[I]!==X&&(t.pixelStorei(I,X),u[I]=X)}function le(I){Y.equals(I)===!1&&(t.scissor(I.x,I.y,I.z,I.w),Y.copy(I))}function $(I){me.equals(I)===!1&&(t.viewport(I.x,I.y,I.z,I.w),me.copy(I))}function q(I,X){let te=c.get(X);te===void 0&&(te=new WeakMap,c.set(X,te));let ie=te.get(I);ie===void 0&&(ie=t.getUniformBlockIndex(X,I.name),t.uniformBlockBinding(X,ie,ie),te.set(I,ie))}function ae(I,X,te){let ue=c.get(X).get(I);l[ue]!==te&&(t.bindBufferBase(t.UNIFORM_BUFFER,ue,te),l[ue]=te)}function Me(){t.disable(t.BLEND),t.disable(t.CULL_FACE),t.disable(t.DEPTH_TEST),t.disable(t.POLYGON_OFFSET_FILL),t.disable(t.SCISSOR_TEST),t.disable(t.STENCIL_TEST),t.disable(t.SAMPLE_ALPHA_TO_COVERAGE),t.blendEquation(t.FUNC_ADD),t.blendFunc(t.ONE,t.ZERO),t.blendFuncSeparate(t.ONE,t.ZERO,t.ONE,t.ZERO),t.blendColor(0,0,0,0),t.colorMask(!0,!0,!0,!0),t.clearColor(0,0,0,0),t.depthMask(!0),t.depthFunc(t.LESS),a.setReversed(!1),t.clearDepth(1),t.stencilMask(4294967295),t.stencilFunc(t.ALWAYS,0,4294967295),t.stencilOp(t.KEEP,t.KEEP,t.KEEP),t.clearStencil(0),t.cullFace(t.BACK),t.frontFace(t.CCW),t.polygonOffset(0,0),t.activeTexture(t.TEXTURE0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),t.useProgram(null),t.lineWidth(1),t.scissor(0,0,t.canvas.width,t.canvas.height),t.viewport(0,0,t.canvas.width,t.canvas.height),t.pixelStorei(t.PACK_ALIGNMENT,4),t.pixelStorei(t.UNPACK_ALIGNMENT,4),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,t.BROWSER_DEFAULT_WEBGL),t.pixelStorei(t.PACK_ROW_LENGTH,0),t.pixelStorei(t.PACK_SKIP_PIXELS,0),t.pixelStorei(t.PACK_SKIP_ROWS,0),t.pixelStorei(t.UNPACK_ROW_LENGTH,0),t.pixelStorei(t.UNPACK_IMAGE_HEIGHT,0),t.pixelStorei(t.UNPACK_SKIP_PIXELS,0),t.pixelStorei(t.UNPACK_SKIP_ROWS,0),t.pixelStorei(t.UNPACK_SKIP_IMAGES,0),h={},u={},K=null,ve={},d={},l={},p=new WeakMap,_=[],v=null,f=!1,g=null,S=null,A=null,w=null,T=null,x=null,m=null,b=new je(0,0,0),C=0,R=!1,N=null,F=null,L=null,B=null,H=null,Y.set(0,0,t.canvas.width,t.canvas.height),me.set(0,0,t.canvas.width,t.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ge,disable:$e,bindFramebuffer:Ht,getBoundFramebuffer:Oe,drawBuffers:_t,useProgram:Rt,setBlending:Nt,setMaterial:Qn,setFlipSided:Ct,setCullFace:mi,setLineWidth:on,setPolygonOffset:Gn,setScissorTest:ei,activeTexture:ti,bindTexture:D,unbindTexture:ni,compressedTexImage2D:It,compressedTexImage3D:Pt,texImage2D:U,texImage3D:ee,pixelStorei:re,getParameter:J,updateUBOMapping:q,uniformBlockBinding:ae,texStorage2D:E,texStorage3D:y,texSubImage2D:oe,texSubImage3D:Zt,compressedTexSubImage2D:Be,compressedTexSubImage3D:We,scissor:le,viewport:$,reset:Me}}function a3(t,e,n,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ye,h=new WeakMap,u=new Set,d,p=new WeakMap,_=new Set,v=new FinalizationRegistry(E=>_.delete(E)),f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(E,y){return f?new OffscreenCanvas(E,y):xo("canvas")}function S(E,y,U){let ee=1,J=We(E);if((J.width>U||J.height>U)&&(ee=U/Math.max(J.width,J.height)),ee<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){let re=Math.floor(ee*J.width),le=Math.floor(ee*J.height);d===void 0&&(d=g(re,le));let $=y?g(re,le):d;return $.width=re,$.height=le,$.getContext("2d").drawImage(E,0,0,re,le),Ve("WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+re+"x"+le+")."),$}else return"data"in E&&Ve("WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+")."),E;return E}function A(E){return E.type===Yn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:E.generateMipmaps}function w(E){t.generateMipmap(E)}function T(E){return E.isWebGLCubeRenderTarget?t.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?t.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?t.TEXTURE_2D_ARRAY:t.TEXTURE_2D}function x(E,y,U,ee,J,re=!1){if(E!==null){if(t[E]!==void 0)return t[E];Ve("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let le;ee&&(le=e.get("EXT_texture_norm16"),le||Ve("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let $=y;if(y===t.RED&&(U===t.FLOAT&&($=t.R32F),U===t.HALF_FLOAT&&($=t.R16F),U===t.UNSIGNED_BYTE&&($=t.R8),U===t.UNSIGNED_SHORT&&le&&($=le.R16_EXT),U===t.SHORT&&le&&($=le.R16_SNORM_EXT)),y===t.RED_INTEGER&&(U===t.UNSIGNED_BYTE&&($=t.R8UI),U===t.UNSIGNED_SHORT&&($=t.R16UI),U===t.UNSIGNED_INT&&($=t.R32UI),U===t.BYTE&&($=t.R8I),U===t.SHORT&&($=t.R16I),U===t.INT&&($=t.R32I)),y===t.RG&&(U===t.FLOAT&&($=t.RG32F),U===t.HALF_FLOAT&&($=t.RG16F),U===t.UNSIGNED_BYTE&&($=t.RG8),U===t.UNSIGNED_SHORT&&le&&($=le.RG16_EXT),U===t.SHORT&&le&&($=le.RG16_SNORM_EXT)),y===t.RG_INTEGER&&(U===t.UNSIGNED_BYTE&&($=t.RG8UI),U===t.UNSIGNED_SHORT&&($=t.RG16UI),U===t.UNSIGNED_INT&&($=t.RG32UI),U===t.BYTE&&($=t.RG8I),U===t.SHORT&&($=t.RG16I),U===t.INT&&($=t.RG32I)),y===t.RGB_INTEGER&&(U===t.UNSIGNED_BYTE&&($=t.RGB8UI),U===t.UNSIGNED_SHORT&&($=t.RGB16UI),U===t.UNSIGNED_INT&&($=t.RGB32UI),U===t.BYTE&&($=t.RGB8I),U===t.SHORT&&($=t.RGB16I),U===t.INT&&($=t.RGB32I)),y===t.RGBA_INTEGER&&(U===t.UNSIGNED_BYTE&&($=t.RGBA8UI),U===t.UNSIGNED_SHORT&&($=t.RGBA16UI),U===t.UNSIGNED_INT&&($=t.RGBA32UI),U===t.BYTE&&($=t.RGBA8I),U===t.SHORT&&($=t.RGBA16I),U===t.INT&&($=t.RGBA32I)),y===t.RGB&&(U===t.UNSIGNED_SHORT&&le&&($=le.RGB16_EXT),U===t.SHORT&&le&&($=le.RGB16_SNORM_EXT),U===t.UNSIGNED_INT_5_9_9_9_REV&&($=t.RGB9_E5),U===t.UNSIGNED_INT_10F_11F_11F_REV&&($=t.R11F_G11F_B10F)),y===t.RGBA){let q=re?vo:st.getTransfer(J);U===t.FLOAT&&($=t.RGBA32F),U===t.HALF_FLOAT&&($=t.RGBA16F),U===t.UNSIGNED_BYTE&&($=q===mt?t.SRGB8_ALPHA8:t.RGBA8),U===t.UNSIGNED_SHORT&&le&&($=le.RGBA16_EXT),U===t.SHORT&&le&&($=le.RGBA16_SNORM_EXT),U===t.UNSIGNED_SHORT_4_4_4_4&&($=t.RGBA4),U===t.UNSIGNED_SHORT_5_5_5_1&&($=t.RGB5_A1)}return($===t.R16F||$===t.R32F||$===t.RG16F||$===t.RG32F||$===t.RGBA16F||$===t.RGBA32F)&&e.get("EXT_color_buffer_float"),$}function m(E,y){let U;return E?y===null||y===wi||y===Ar?U=t.DEPTH24_STENCIL8:y===Yn?U=t.DEPTH32F_STENCIL8:y===Ra&&(U=t.DEPTH24_STENCIL8,Ve("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===wi||y===Ar?U=t.DEPTH_COMPONENT24:y===Yn?U=t.DEPTH_COMPONENT32F:y===Ra&&(U=t.DEPTH_COMPONENT16),U}function b(E,y){return A(E)===!0||E.isFramebufferTexture&&E.minFilter!==Dt&&E.minFilter!==bn?Math.log2(Math.max(y.width,y.height))+1:E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?y.mipmaps.length:1}function C(E){let y=new WeakRef(E);i.get(E).__ref=y,_.add(y),v.register(E,y,y)}function R(E){let y=i.get(E).__ref;y!==void 0&&(_.delete(y),v.unregister(y))}function N(E){L(E.target)}function F(E){B(E.target)}function L(E){E.removeEventListener("dispose",N),R(E),j(E),E.isVideoTexture&&h.delete(E),E.isHTMLTexture&&u.delete(E)}function B(E){E.removeEventListener("dispose",F),R(E),Z(E)}function H(){for(let E of _){let y=E.deref();y!==void 0&&(y.isRenderTarget===!0?B(y):L(y))}_.clear(),u.clear()}function j(E){let y=i.get(E);if(y.__webglInit===void 0)return;let U=E.source,ee=p.get(U);if(ee){let J=ee[y.__cacheKey];J.usedTimes--,J.usedTimes===0&&V(E),Object.keys(ee).length===0&&p.delete(U)}i.remove(E)}function V(E){let y=i.get(E);t.deleteTexture(y.__webglTexture);let U=E.source,ee=p.get(U);delete ee[y.__cacheKey],a.memory.textures--}function Z(E){let y=i.get(E);y.__depthDisposeCallback&&y.__depthDisposeCallback();let U=E.depthTexture;if(U&&U.renderTarget===E&&L(U),E.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(y.__webglFramebuffer[J]))for(let re=0;re<y.__webglFramebuffer[J].length;re++)t.deleteFramebuffer(y.__webglFramebuffer[J][re]);else t.deleteFramebuffer(y.__webglFramebuffer[J]);y.__webglDepthbuffer&&t.deleteRenderbuffer(y.__webglDepthbuffer[J])}else{if(Array.isArray(y.__webglFramebuffer))for(let J=0;J<y.__webglFramebuffer.length;J++)t.deleteFramebuffer(y.__webglFramebuffer[J]);else t.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&t.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&t.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let J=0;J<y.__webglColorRenderbuffer.length;J++)y.__webglColorRenderbuffer[J]&&t.deleteRenderbuffer(y.__webglColorRenderbuffer[J]);y.__webglDepthRenderbuffer&&t.deleteRenderbuffer(y.__webglDepthRenderbuffer)}let ee=E.textures;for(let J=0,re=ee.length;J<re;J++){let le=i.get(ee[J]);le.__webglTexture&&(t.deleteTexture(le.__webglTexture),a.memory.textures--),i.remove(ee[J])}i.remove(E)}let W=0;function K(){W=0}function ve(){return W}function ye(E){W=E}function tt(){let E=W;return E>=s.maxTextures&&Ve("WebGLTextures: Trying to use "+(E+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,E}function Y(E){let y=[];return y.push(E.wrapS),y.push(E.wrapT),y.push(E.wrapR||0),y.push(E.magFilter),y.push(E.minFilter),y.push(E.anisotropy),y.push(E.internalFormat),y.push(E.format),y.push(E.type),y.push(E.generateMipmaps),y.push(E.mipmapsAutoUpdate),y.push(E.premultiplyAlpha),y.push(E.flipY),y.push(E.unpackAlignment),y.push(E.colorSpace),y.join()}function me(E,y){let U=i.get(E);if(E.isVideoTexture&&Zt(E),E.isRenderTargetTexture===!1&&E.isExternalTexture!==!0&&E.version>0&&U.__version!==E.version){let ee=E.image;if(ee===null)Ve("WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)Ve("WebGLRenderer: Texture marked for update but image is incomplete");else{Nt(U,E,y);return}}else E.isExternalTexture&&(U.__webglTexture=E.sourceTexture?E.sourceTexture:null);n.bindTexture(t.TEXTURE_2D,U.__webglTexture,t.TEXTURE0+y)}function be(E,y){let U=i.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&U.__version!==E.version){Nt(U,E,y);return}else E.isExternalTexture&&(U.__webglTexture=E.sourceTexture?E.sourceTexture:null);n.bindTexture(t.TEXTURE_2D_ARRAY,U.__webglTexture,t.TEXTURE0+y)}function Fe(E,y){let U=i.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&U.__version!==E.version){Nt(U,E,y);return}n.bindTexture(t.TEXTURE_3D,U.__webglTexture,t.TEXTURE0+y)}function ge(E,y){let U=i.get(E);if(E.version>0&&U.__version!==E.version){Qn(U,E,y);return}n.bindTexture(t.TEXTURE_CUBE_MAP,U.__webglTexture,t.TEXTURE0+y)}let $e={[_a]:t.REPEAT,[zi]:t.CLAMP_TO_EDGE,[gc]:t.MIRRORED_REPEAT},Ht={[Dt]:t.NEAREST,[zc]:t.NEAREST_MIPMAP_NEAREST,[qd]:t.NEAREST_MIPMAP_LINEAR,[bn]:t.LINEAR,[I0]:t.LINEAR_MIPMAP_NEAREST,[Er]:t.LINEAR_MIPMAP_LINEAR},Oe={[N0]:t.NEVER,[nf]:t.ALWAYS,[F0]:t.LESS,[ef]:t.LEQUAL,[U0]:t.EQUAL,[tf]:t.GEQUAL,[O0]:t.GREATER,[B0]:t.NOTEQUAL};function _t(E,y){let U=y.magFilter,ee=y.minFilter;if(y.type===Yn&&y.format!==Vi&&y.format!==Yi&&e.has("OES_texture_float_linear")===!1&&((U!==Dt||ee!==Dt&&ee!==zc)&&Gi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),U=Dt,ee=ee!==Dt&&ee!==bn&&y.mipmaps.length>0?zc:Dt),t.texParameteri(E,t.TEXTURE_WRAP_S,$e[y.wrapS]),t.texParameteri(E,t.TEXTURE_WRAP_T,$e[y.wrapT]),(E===t.TEXTURE_3D||E===t.TEXTURE_2D_ARRAY)&&t.texParameteri(E,t.TEXTURE_WRAP_R,$e[y.wrapR]),t.texParameteri(E,t.TEXTURE_MAG_FILTER,Ht[U]),t.texParameteri(E,t.TEXTURE_MIN_FILTER,Ht[ee]),y.compareFunction&&(t.texParameteri(E,t.TEXTURE_COMPARE_MODE,t.COMPARE_REF_TO_TEXTURE),t.texParameteri(E,t.TEXTURE_COMPARE_FUNC,Oe[y.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===Dt||y.minFilter!==qd&&y.minFilter!==Er||y.type===Yn&&e.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||i.get(y).__currentAnisotropy){let J=e.get("EXT_texture_filter_anisotropic");t.texParameterf(E,J.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),i.get(y).__currentAnisotropy=y.anisotropy}}}function Rt(E,y){let U=!1;E.__webglInit===void 0&&(E.__webglInit=!0,y.addEventListener("dispose",N),C(y));let ee=y.source,J=p.get(ee);J===void 0&&(J={},p.set(ee,J));let re=Y(y);if(re!==E.__cacheKey){J[re]===void 0&&(J[re]={texture:t.createTexture(),usedTimes:0},a.memory.textures++,U=!0),J[re].usedTimes++;let le=J[E.__cacheKey];le!==void 0&&(J[E.__cacheKey].usedTimes--,le.usedTimes===0&&V(y)),E.__cacheKey=re,E.__webglTexture=J[re].texture}return U}function nt(E,y,U){return Math.floor(Math.floor(E/U)/y)}function an(E,y,U,ee){let re=E.updateRanges;if(re.length===0)n.texSubImage2D(t.TEXTURE_2D,0,0,0,y.width,y.height,U,ee,y.data);else{re.sort((Me,I)=>Me.start-I.start);let le=0;for(let Me=1;Me<re.length;Me++){let I=re[le],X=re[Me],te=I.start+I.count,ie=nt(X.start,y.width,4),ue=nt(I.start,y.width,4);X.start<=te+1&&ie===ue&&nt(X.start+X.count-1,y.width,4)===ie?I.count=Math.max(I.count,X.start+X.count-I.start):(++le,re[le]=X)}re.length=le+1;let $=n.getParameter(t.UNPACK_ROW_LENGTH),q=n.getParameter(t.UNPACK_SKIP_PIXELS),ae=n.getParameter(t.UNPACK_SKIP_ROWS);n.pixelStorei(t.UNPACK_ROW_LENGTH,y.width);for(let Me=0,I=re.length;Me<I;Me++){let X=re[Me],te=Math.floor(X.start/4),ie=Math.ceil(X.count/4),ue=te%y.width,de=Math.floor(te/y.width),ke=ie,ne=1;n.pixelStorei(t.UNPACK_SKIP_PIXELS,ue),n.pixelStorei(t.UNPACK_SKIP_ROWS,de),n.texSubImage2D(t.TEXTURE_2D,0,ue,de,ke,ne,U,ee,y.data)}E.clearUpdateRanges(),n.pixelStorei(t.UNPACK_ROW_LENGTH,$),n.pixelStorei(t.UNPACK_SKIP_PIXELS,q),n.pixelStorei(t.UNPACK_SKIP_ROWS,ae)}}function Nt(E,y,U){let ee=t.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(ee=t.TEXTURE_2D_ARRAY),y.isData3DTexture&&(ee=t.TEXTURE_3D);let J=Rt(E,y),re=y.source;n.bindTexture(ee,E.__webglTexture,t.TEXTURE0+U);let le=i.get(re);if(re.version!==le.__version||J===!0){if(n.activeTexture(t.TEXTURE0+U),(typeof ImageBitmap<"u"&&y.image instanceof ImageBitmap)===!1){let ne=st.getPrimaries(st.workingColorSpace),qe=y.colorSpace===Ms?null:st.getPrimaries(y.colorSpace),Re=y.colorSpace===Ms||ne===qe?t.NONE:t.BROWSER_DEFAULT_WEBGL;n.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,y.flipY),n.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),n.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,Re)}n.pixelStorei(t.UNPACK_ALIGNMENT,y.unpackAlignment);let q=S(y.image,!1,s.maxTextureSize);q=Be(y,q);let ae=r.convert(y.format,y.colorSpace),Me=r.convert(y.type),I=x(y.internalFormat,ae,Me,y.normalized,y.colorSpace,y.isVideoTexture);_t(ee,y);let X,te=y.mipmaps,ie=y.isVideoTexture!==!0,ue=le.__version===void 0||J===!0,de=re.dataReady,ke=b(y,q);if(y.isDepthTexture)I=m(y.format===Yi,y.type),ue&&(ie?n.texStorage2D(t.TEXTURE_2D,1,I,q.width,q.height):n.texImage2D(t.TEXTURE_2D,0,I,q.width,q.height,0,ae,Me,null));else if(y.isDataTexture)if(te.length>0){ie&&ue&&n.texStorage2D(t.TEXTURE_2D,ke,I,te[0].width,te[0].height);for(let ne=0,qe=te.length;ne<qe;ne++)X=te[ne],ie?de&&n.texSubImage2D(t.TEXTURE_2D,ne,0,0,X.width,X.height,ae,Me,X.data):n.texImage2D(t.TEXTURE_2D,ne,I,X.width,X.height,0,ae,Me,X.data);y.generateMipmaps=!1}else ie?(ue&&n.texStorage2D(t.TEXTURE_2D,ke,I,q.width,q.height),de&&an(y,q,ae,Me)):n.texImage2D(t.TEXTURE_2D,0,I,q.width,q.height,0,ae,Me,q.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){ie&&ue&&n.texStorage3D(t.TEXTURE_2D_ARRAY,ke,I,te[0].width,te[0].height,q.depth);for(let ne=0,qe=te.length;ne<qe;ne++)if(X=te[ne],y.format!==Ei)if(ae!==null)if(ie){if(de)if(y.layerUpdates.size>0){let Re=hf(X.width,X.height,y.format,y.type);for(let fe of y.layerUpdates){let Je=X.data.subarray(fe*Re/X.data.BYTES_PER_ELEMENT,(fe+1)*Re/X.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,ne,0,0,fe,X.width,X.height,1,ae,Je)}}else n.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,ne,0,0,0,X.width,X.height,q.depth,ae,X.data)}else n.compressedTexImage3D(t.TEXTURE_2D_ARRAY,ne,I,X.width,X.height,q.depth,0,X.data,0,0);else Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ie?de&&n.texSubImage3D(t.TEXTURE_2D_ARRAY,ne,0,0,0,X.width,X.height,q.depth,ae,Me,X.data):n.texImage3D(t.TEXTURE_2D_ARRAY,ne,I,X.width,X.height,q.depth,0,ae,Me,X.data);y.layerUpdates.size>0&&y.clearLayerUpdates()}else{ie&&ue&&n.texStorage2D(t.TEXTURE_2D,ke,I,te[0].width,te[0].height);for(let ne=0,qe=te.length;ne<qe;ne++)X=te[ne],y.format!==Ei?ae!==null?ie?de&&n.compressedTexSubImage2D(t.TEXTURE_2D,ne,0,0,X.width,X.height,ae,X.data):n.compressedTexImage2D(t.TEXTURE_2D,ne,I,X.width,X.height,0,X.data):Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ie?de&&n.texSubImage2D(t.TEXTURE_2D,ne,0,0,X.width,X.height,ae,Me,X.data):n.texImage2D(t.TEXTURE_2D,ne,I,X.width,X.height,0,ae,Me,X.data)}else if(y.isDataArrayTexture)if(ie){if(ue&&n.texStorage3D(t.TEXTURE_2D_ARRAY,ke,I,q.width,q.height,q.depth),de)if(y.layerUpdates.size>0){let ne=hf(q.width,q.height,y.format,y.type);for(let qe of y.layerUpdates){let Re=q.data.subarray(qe*ne/q.data.BYTES_PER_ELEMENT,(qe+1)*ne/q.data.BYTES_PER_ELEMENT);n.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,qe,q.width,q.height,1,ae,Me,Re)}y.clearLayerUpdates()}else n.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,0,q.width,q.height,q.depth,ae,Me,q.data)}else n.texImage3D(t.TEXTURE_2D_ARRAY,0,I,q.width,q.height,q.depth,0,ae,Me,q.data);else if(y.isData3DTexture)ie?(ue&&n.texStorage3D(t.TEXTURE_3D,ke,I,q.width,q.height,q.depth),de&&n.texSubImage3D(t.TEXTURE_3D,0,0,0,0,q.width,q.height,q.depth,ae,Me,q.data)):n.texImage3D(t.TEXTURE_3D,0,I,q.width,q.height,q.depth,0,ae,Me,q.data);else if(y.isFramebufferTexture){if(ue)if(ie)n.texStorage2D(t.TEXTURE_2D,ke,I,q.width,q.height);else{let ne=q.width,qe=q.height;for(let Re=0;Re<ke;Re++)n.texImage2D(t.TEXTURE_2D,Re,I,ne,qe,0,ae,Me,null),ne>>=1,qe>>=1}}else if(y.isHTMLTexture){if(typeof t.texElementSubImage2D=="function"){let ne=t.canvas;if(ne.getAttribute("content")!=="drawable"&&ne.setAttribute("content","drawable"),q.hasAttribute("drawable")||q.setAttribute("drawable",""),q.parentNode!==ne){ne.appendChild(q),u.add(y),ne.onpaint=Je=>{let Wt=Je.changedElements;for(let gi of u)Wt.includes(gi.image)&&(gi.needsUpdate=!0)},ne.requestPaint();return}let qe;try{qe=ne.getElementImageDefaultSize(q)}catch(Je){if(Je.name!=="InvalidStateError")throw Je;ne.requestPaint();return}let Re=Math.ceil(qe.width),fe=Math.ceil(qe.height);if(Re===0||fe===0)return;(ue||E.__width!==Re||E.__height!==fe)&&(n.texImage2D(t.TEXTURE_2D,0,t.RGBA8,Re,fe,0,t.RGBA,t.UNSIGNED_BYTE,null),E.__width=Re,E.__height=fe),t.texElementSubImage2D(t.TEXTURE_2D,0,0,0,q,{width:Re,height:fe}),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE)}}else if(te.length>0){if(ie&&ue){let ne=We(te[0]);n.texStorage2D(t.TEXTURE_2D,ke,I,ne.width,ne.height)}for(let ne=0,qe=te.length;ne<qe;ne++)X=te[ne],ie?de&&n.texSubImage2D(t.TEXTURE_2D,ne,0,0,ae,Me,X):n.texImage2D(t.TEXTURE_2D,ne,I,ae,Me,X);y.generateMipmaps=!1}else if(ie){if(ue){let ne=We(q);n.texStorage2D(t.TEXTURE_2D,ke,I,ne.width,ne.height)}de&&n.texSubImage2D(t.TEXTURE_2D,0,0,0,ae,Me,q)}else n.texImage2D(t.TEXTURE_2D,0,I,ae,Me,q);A(y)&&y.mipmapsAutoUpdate===!0&&w(ee),le.__version=re.version,y.onUpdate&&y.onUpdate(y)}E.__version=y.version}function Qn(E,y,U){if(y.image.length!==6)return;let ee=Rt(E,y),J=y.source;n.bindTexture(t.TEXTURE_CUBE_MAP,E.__webglTexture,t.TEXTURE0+U);let re=i.get(J);if(J.version!==re.__version||ee===!0){n.activeTexture(t.TEXTURE0+U);let le=st.getPrimaries(st.workingColorSpace),$=y.colorSpace===Ms?null:st.getPrimaries(y.colorSpace),q=y.colorSpace===Ms||le===$?t.NONE:t.BROWSER_DEFAULT_WEBGL;n.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,y.flipY),n.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),n.pixelStorei(t.UNPACK_ALIGNMENT,y.unpackAlignment),n.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,q);let ae=y.isCompressedTexture||y.image[0].isCompressedTexture,Me=y.image[0]&&y.image[0].isDataTexture,I=[];for(let fe=0;fe<6;fe++)!ae&&!Me?I[fe]=S(y.image[fe],!0,s.maxCubemapSize):I[fe]=Me?y.image[fe].image:y.image[fe],I[fe]=Be(y,I[fe]);let X=I[0],te=r.convert(y.format,y.colorSpace),ie=r.convert(y.type),ue=x(y.internalFormat,te,ie,y.normalized,y.colorSpace),de=y.isVideoTexture!==!0,ke=re.__version===void 0||ee===!0,ne=J.dataReady,qe=b(y,X);_t(t.TEXTURE_CUBE_MAP,y);let Re;if(y.isDepthTexture){if(ue=m(y.format===Yi,y.type),ke)if(de)n.texStorage2D(t.TEXTURE_CUBE_MAP,1,ue,X.width,X.height);else for(let fe=0;fe<6;fe++)n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,ue,X.width,X.height,0,te,ie,null)}else if(ae){de&&ke&&n.texStorage2D(t.TEXTURE_CUBE_MAP,qe,ue,X.width,X.height);for(let fe=0;fe<6;fe++){Re=I[fe].mipmaps;for(let Je=0;Je<Re.length;Je++){let Wt=Re[Je];y.format!==Ei?te!==null?de?ne&&n.compressedTexSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Je,0,0,Wt.width,Wt.height,te,Wt.data):n.compressedTexImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Je,ue,Wt.width,Wt.height,0,Wt.data):Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):de?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Je,0,0,Wt.width,Wt.height,te,ie,Wt.data):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Je,ue,Wt.width,Wt.height,0,te,ie,Wt.data)}}}else{if(Re=y.mipmaps,de&&ke){Re.length>0&&qe++;let fe=We(I[0]);n.texStorage2D(t.TEXTURE_CUBE_MAP,qe,ue,fe.width,fe.height)}for(let fe=0;fe<6;fe++)if(Me){de?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,0,0,I[fe].width,I[fe].height,te,ie,I[fe].data):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,ue,I[fe].width,I[fe].height,0,te,ie,I[fe].data);for(let Je=0;Je<Re.length;Je++){let gi=Re[Je].image[fe].image;de?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Je+1,0,0,gi.width,gi.height,te,ie,gi.data):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Je+1,ue,gi.width,gi.height,0,te,ie,gi.data)}}else{de?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,0,0,te,ie,I[fe]):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,ue,te,ie,I[fe]);for(let Je=0;Je<Re.length;Je++){let Wt=Re[Je];de?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Je+1,0,0,te,ie,Wt.image[fe]):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Je+1,ue,te,ie,Wt.image[fe])}}}A(y)&&y.mipmapsAutoUpdate===!0&&w(t.TEXTURE_CUBE_MAP),re.__version=J.version,y.onUpdate&&y.onUpdate(y)}E.__version=y.version}function Ct(E,y,U,ee,J,re){let le=r.convert(U.format,U.colorSpace),$=r.convert(U.type),q=x(U.internalFormat,le,$,U.normalized,U.colorSpace),ae=i.get(y),Me=i.get(U);if(Me.__renderTarget=y,!ae.__hasExternalTextures){let I=Math.max(1,y.width>>re),X=Math.max(1,y.height>>re);J===t.TEXTURE_3D||J===t.TEXTURE_2D_ARRAY?n.texImage3D(J,re,q,I,X,y.depth,0,le,$,null):n.texImage2D(J,re,q,I,X,0,le,$,null)}n.bindFramebuffer(t.FRAMEBUFFER,E),oe(y)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,ee,J,Me.__webglTexture,0,Pt(y)):(J===t.TEXTURE_2D||J>=t.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=t.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&t.framebufferTexture2D(t.FRAMEBUFFER,ee,J,Me.__webglTexture,re),n.bindFramebuffer(t.FRAMEBUFFER,null)}function mi(E,y,U){if(t.bindRenderbuffer(t.RENDERBUFFER,E),y.depthBuffer){let ee=y.depthTexture,J=ee&&ee.isDepthTexture?ee.type:null,re=m(y.stencilBuffer,J),le=y.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;oe(y)?o.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,Pt(y),re,y.width,y.height):U?t.renderbufferStorageMultisample(t.RENDERBUFFER,Pt(y),re,y.width,y.height):t.renderbufferStorage(t.RENDERBUFFER,re,y.width,y.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,le,t.RENDERBUFFER,E)}else{let ee=y.textures;for(let J=0;J<ee.length;J++){let re=ee[J],le=r.convert(re.format,re.colorSpace),$=r.convert(re.type),q=x(re.internalFormat,le,$,re.normalized,re.colorSpace);oe(y)?o.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,Pt(y),q,y.width,y.height):U?t.renderbufferStorageMultisample(t.RENDERBUFFER,Pt(y),q,y.width,y.height):t.renderbufferStorage(t.RENDERBUFFER,q,y.width,y.height)}}t.bindRenderbuffer(t.RENDERBUFFER,null)}function on(E,y,U){let ee=y.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(t.FRAMEBUFFER,E),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let J=i.get(y.depthTexture);J.__renderTarget=y;let re=ee?y.depthTexture.image[0]:y.depthTexture.image;(!J.__webglTexture||re.width!==y.width||re.height!==y.height)&&(re.width=y.width,re.height=y.height,y.depthTexture.needsUpdate=!0),ee?ge(y.depthTexture,0):me(y.depthTexture,0);let le=J.__webglTexture,$=Pt(y),q=ee?t.TEXTURE_CUBE_MAP_POSITIVE_X+U:t.TEXTURE_2D,ae=y.depthTexture.format===Yi?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;if(y.depthTexture.format===Vi)oe(y)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,ae,q,le,0,$):t.framebufferTexture2D(t.FRAMEBUFFER,ae,q,le,0);else if(y.depthTexture.format===Yi)oe(y)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,ae,q,le,0,$):t.framebufferTexture2D(t.FRAMEBUFFER,ae,q,le,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Gn(E){let y=i.get(E),U=E.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==E.depthTexture){let ee=E.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),ee){let J=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,ee.removeEventListener("dispose",J)};ee.addEventListener("dispose",J),y.__depthDisposeCallback=J}y.__boundDepthTexture=ee}if(E.depthTexture&&!y.__autoAllocateDepthBuffer)if(U)for(let ee=0;ee<6;ee++)on(y.__webglFramebuffer[ee],E,ee);else E.texture.mipmaps.length>0?on(y.__webglFramebuffer[0],E,0):on(y.__webglFramebuffer,E,0);else if(U){y.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(n.bindFramebuffer(t.FRAMEBUFFER,y.__webglFramebuffer[ee]),y.__webglDepthbuffer[ee]===void 0)y.__webglDepthbuffer[ee]=t.createRenderbuffer(),mi(y.__webglDepthbuffer[ee],E,!1);else{let J=E.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,re=y.__webglDepthbuffer[ee];t.bindRenderbuffer(t.RENDERBUFFER,re),t.framebufferRenderbuffer(t.FRAMEBUFFER,J,t.RENDERBUFFER,re)}}else if(E.texture.mipmaps.length>0?n.bindFramebuffer(t.FRAMEBUFFER,y.__webglFramebuffer[0]):n.bindFramebuffer(t.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=t.createRenderbuffer(),mi(y.__webglDepthbuffer,E,!1);else{let J=E.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,re=y.__webglDepthbuffer;t.bindRenderbuffer(t.RENDERBUFFER,re),t.framebufferRenderbuffer(t.FRAMEBUFFER,J,t.RENDERBUFFER,re)}n.bindFramebuffer(t.FRAMEBUFFER,null)}function ei(E,y,U){let ee=i.get(E);y!==void 0&&Ct(ee.__webglFramebuffer,E,E.texture,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,0),U!==void 0&&Gn(E)}function ti(E){let y=E.texture,U=i.get(E),ee=i.get(y);E.addEventListener("dispose",F),C(E);let J=E.textures,re=E.isWebGLCubeRenderTarget===!0,le=J.length>1;if(le||(ee.__webglTexture===void 0&&(ee.__webglTexture=t.createTexture()),ee.__version=y.version,a.memory.textures++),re){U.__webglFramebuffer=[];for(let $=0;$<6;$++)if(y.mipmaps.length>0){U.__webglFramebuffer[$]=[];for(let q=0;q<y.mipmaps.length;q++)U.__webglFramebuffer[$][q]=t.createFramebuffer()}else U.__webglFramebuffer[$]=t.createFramebuffer()}else{if(y.mipmaps.length>0){U.__webglFramebuffer=[];for(let $=0;$<y.mipmaps.length;$++)U.__webglFramebuffer[$]=t.createFramebuffer()}else U.__webglFramebuffer=t.createFramebuffer();if(le)for(let $=0,q=J.length;$<q;$++){let ae=i.get(J[$]);ae.__webglTexture===void 0&&(ae.__webglTexture=t.createTexture(),a.memory.textures++)}if(E.samples>0&&oe(E)===!1){U.__webglMultisampledFramebuffer=t.createFramebuffer(),U.__webglColorRenderbuffer=[],n.bindFramebuffer(t.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let $=0;$<J.length;$++){let q=J[$];U.__webglColorRenderbuffer[$]=t.createRenderbuffer(),t.bindRenderbuffer(t.RENDERBUFFER,U.__webglColorRenderbuffer[$]);let ae=r.convert(q.format,q.colorSpace),Me=r.convert(q.type),I=x(q.internalFormat,ae,Me,q.normalized,q.colorSpace,E.isXRRenderTarget===!0),X=Pt(E);t.renderbufferStorageMultisample(t.RENDERBUFFER,X,I,E.width,E.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+$,t.RENDERBUFFER,U.__webglColorRenderbuffer[$])}t.bindRenderbuffer(t.RENDERBUFFER,null),E.depthBuffer&&(U.__webglDepthRenderbuffer=t.createRenderbuffer(),mi(U.__webglDepthRenderbuffer,E,!0)),n.bindFramebuffer(t.FRAMEBUFFER,null)}}if(re){n.bindTexture(t.TEXTURE_CUBE_MAP,ee.__webglTexture),_t(t.TEXTURE_CUBE_MAP,y);for(let $=0;$<6;$++)if(y.mipmaps.length>0)for(let q=0;q<y.mipmaps.length;q++)Ct(U.__webglFramebuffer[$][q],E,y,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+$,q);else Ct(U.__webglFramebuffer[$],E,y,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);A(y)?w(t.TEXTURE_CUBE_MAP):y.mipmaps.length>0&&t.texParameteri(t.TEXTURE_CUBE_MAP,t.TEXTURE_MAX_LEVEL,y.mipmaps.length-1),n.unbindTexture()}else if(le){for(let $=0,q=J.length;$<q;$++){let ae=J[$],Me=i.get(ae),I=t.TEXTURE_2D;(E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(I=E.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),n.bindTexture(I,Me.__webglTexture),_t(I,ae),Ct(U.__webglFramebuffer,E,ae,t.COLOR_ATTACHMENT0+$,I,0),A(ae)&&w(I)}n.unbindTexture()}else{let $=t.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&($=E.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),n.bindTexture($,ee.__webglTexture),_t($,y),y.mipmaps.length>0)for(let q=0;q<y.mipmaps.length;q++)Ct(U.__webglFramebuffer[q],E,y,t.COLOR_ATTACHMENT0,$,q);else Ct(U.__webglFramebuffer,E,y,t.COLOR_ATTACHMENT0,$,0);A(y)?w($):y.mipmaps.length>0&&t.texParameteri($,t.TEXTURE_MAX_LEVEL,y.mipmaps.length-1),n.unbindTexture()}E.depthBuffer&&Gn(E)}function D(E){let y=E.textures;for(let U=0,ee=y.length;U<ee;U++){let J=y[U];if(A(J)&&J.mipmapsAutoUpdate===!0){let re=T(E),le=i.get(J).__webglTexture;n.bindTexture(re,le),w(re),n.unbindTexture()}}}let ni=[];function It(E){if(E.samples>0){if(oe(E)===!1){let y=E.textures,U=E.width,ee=E.height,J=t.COLOR_BUFFER_BIT,re=E.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,le=i.get(E),$=y.length>1;if($)for(let ae=0;ae<y.length;ae++)n.bindFramebuffer(t.FRAMEBUFFER,le.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+ae,t.RENDERBUFFER,null),n.bindFramebuffer(t.FRAMEBUFFER,le.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+ae,t.TEXTURE_2D,null,0);n.bindFramebuffer(t.READ_FRAMEBUFFER,le.__webglMultisampledFramebuffer),E.texture.mipmaps.length>0?n.bindFramebuffer(t.DRAW_FRAMEBUFFER,le.__webglFramebuffer[0]):n.bindFramebuffer(t.DRAW_FRAMEBUFFER,le.__webglFramebuffer);for(let ae=0;ae<y.length;ae++){if(E.resolveDepthBuffer&&(E.depthBuffer&&(J|=t.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&(J|=t.STENCIL_BUFFER_BIT)),$){t.framebufferRenderbuffer(t.READ_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,le.__webglColorRenderbuffer[ae]);let Me=i.get(y[ae]).__webglTexture;t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,Me,0)}t.blitFramebuffer(0,0,U,ee,0,0,U,ee,J,t.NEAREST),l===!0&&(ni.length=0,ni.push(t.COLOR_ATTACHMENT0+ae),E.depthBuffer&&E.storeMultisampledDepthBuffer===!1&&ni.push(re),t.invalidateFramebuffer(t.READ_FRAMEBUFFER,ni))}if(n.bindFramebuffer(t.READ_FRAMEBUFFER,null),n.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),$)for(let ae=0;ae<y.length;ae++){n.bindFramebuffer(t.FRAMEBUFFER,le.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+ae,t.RENDERBUFFER,le.__webglColorRenderbuffer[ae]);let Me=i.get(y[ae]).__webglTexture;n.bindFramebuffer(t.FRAMEBUFFER,le.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+ae,t.TEXTURE_2D,Me,0)}n.bindFramebuffer(t.DRAW_FRAMEBUFFER,le.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.storeMultisampledDepthBuffer===!1&&l){let y=E.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER,[y])}}}function Pt(E){return Math.min(s.maxSamples,E.samples)}function oe(E){let y=i.get(E);return E.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function Zt(E){let y=a.render.frame;h.get(E)!==y&&(h.set(E,y),E.update())}function Be(E,y){let U=E.colorSpace,ee=E.format,J=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||U!==_o&&U!==Ms&&(st.getTransfer(U)===mt?(ee!==Ei||J!==Nn)&&Ve("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ze("WebGLTextures: Unsupported texture color space:",U)),y}function We(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(c.width=E.naturalWidth||E.width,c.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(c.width=E.displayWidth,c.height=E.displayHeight):(c.width=E.width,c.height=E.height),c}this.allocateTextureUnit=tt,this.resetTextureUnits=K,this.getTextureUnits=ve,this.setTextureUnits=ye,this.setTexture2D=me,this.setTexture2DArray=be,this.setTexture3D=Fe,this.setTextureCube=ge,this.rebindTextures=ei,this.setupRenderTarget=ti,this.updateRenderTargetMipmap=D,this.updateMultisampleRenderTarget=It,this.setupDepthRenderbuffer=Gn,this.setupFrameBufferTexture=Ct,this.useMultisampledRTT=oe,this.dispose=H}function o3(t,e){function n(i,s=Ms){let r,a=st.getTransfer(s);if(i===Nn)return t.UNSIGNED_BYTE;if(i===Vc)return t.UNSIGNED_SHORT_4_4_4_4;if(i===Hc)return t.UNSIGNED_SHORT_5_5_5_1;if(i===Jd)return t.UNSIGNED_INT_5_9_9_9_REV;if(i===Zd)return t.UNSIGNED_INT_10F_11F_11F_REV;if(i===Yd)return t.BYTE;if(i===jd)return t.SHORT;if(i===Ra)return t.UNSIGNED_SHORT;if(i===Gc)return t.INT;if(i===wi)return t.UNSIGNED_INT;if(i===Yn)return t.FLOAT;if(i===Ti)return t.HALF_FLOAT;if(i===Kd)return t.ALPHA;if(i===Qd)return t.RGB;if(i===Ei)return t.RGBA;if(i===Vi)return t.DEPTH_COMPONENT;if(i===Yi)return t.DEPTH_STENCIL;if(i===Wc)return t.RED;if(i===Xc)return t.RED_INTEGER;if(i===Zs)return t.RG;if(i===$c)return t.RG_INTEGER;if(i===qc)return t.RGBA_INTEGER;if(i===Wo||i===Xo||i===$o||i===qo)if(a===mt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Wo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Xo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===$o)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===qo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Wo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Xo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===$o)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===qo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Yc||i===jc||i===Jc||i===Zc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Yc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===jc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Jc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Zc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Kc||i===Qc||i===eh||i===th||i===nh||i===Yo||i===ih)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Kc||i===Qc)return a===mt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===eh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===th)return r.COMPRESSED_R11_EAC;if(i===nh)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Yo)return r.COMPRESSED_RG11_EAC;if(i===ih)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===sh||i===rh||i===ah||i===oh||i===lh||i===ch||i===hh||i===uh||i===dh||i===fh||i===ph||i===mh||i===gh||i===_h)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===sh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===rh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===ah)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===oh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===lh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===ch)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===hh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===uh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===dh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===fh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===ph)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===mh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===gh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===_h)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===vh||i===xh||i===yh)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===vh)return a===mt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===xh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===yh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Mh||i===Sh||i===jo||i===bh)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Mh)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Sh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===jo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===bh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ar?t.UNSIGNED_INT_24_8:t[i]!==void 0?t[i]:null}return{convert:n}}var l3=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,c3=`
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

}`,yf=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,n){if(this.texture===null){let i=new Do(e.texture);(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let n=e.cameras[0].viewport,i=new $i({vertexShader:l3,fragmentShader:c3,uniforms:{depthColor:{value:this.texture},depthWidth:{value:n.z},depthHeight:{value:n.w}}});this.mesh=new dt(new vs(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Mf=class extends Hi{constructor(e,n){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,p=null,_=null,v=typeof XRWebGLBinding<"u",f=new yf,g={},S=n.getContextAttributes(),A=null,w=null,T=[],x=[],m=new Ye,b=null,C=null,R=new Sn;R.viewport=new St;let N=new Sn;N.viewport=new St;let F=[R,N],L=new Bc,B=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let me=T[Y];return me===void 0&&(me=new Ma,T[Y]=me),me.getTargetRaySpace()},this.getControllerGrip=function(Y){let me=T[Y];return me===void 0&&(me=new Ma,T[Y]=me),me.getGripSpace()},this.getHand=function(Y){let me=T[Y];return me===void 0&&(me=new Ma,T[Y]=me),me.getHandSpace()};function j(Y){let me=x.indexOf(Y.inputSource);if(me===-1)return;let be=T[me];be!==void 0&&(be.update(Y.inputSource,Y.frame,c||a),be.dispatchEvent({type:Y.type,data:Y.inputSource}))}function V(){s.removeEventListener("select",j),s.removeEventListener("selectstart",j),s.removeEventListener("selectend",j),s.removeEventListener("squeeze",j),s.removeEventListener("squeezestart",j),s.removeEventListener("squeezeend",j),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",Z);for(let Y=0;Y<T.length;Y++){let me=x[Y];me!==null&&(x[Y]=null,T[Y].disconnect(me))}B=null,H=null,f.reset();for(let Y in g)delete g[Y];if(e.setRenderTarget(A),p=null,d=null,u=null,s=null,w=null,tt.stop(),i.isPresenting=!1,e.setPixelRatio(b),e.setSize(m.width,m.height,!1),C!==null){let Y=C.camera;Y.fov=C.fov,Y.zoom=C.zoom,Y.updateProjectionMatrix(),C=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,i.isPresenting===!0&&Ve("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,i.isPresenting===!0&&Ve("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(s,n)),u},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(A=e.getRenderTarget(),s.addEventListener("select",j),s.addEventListener("selectstart",j),s.addEventListener("selectend",j),s.addEventListener("squeeze",j),s.addEventListener("squeezestart",j),s.addEventListener("squeezeend",j),s.addEventListener("end",V),s.addEventListener("inputsourceschange",Z),S.xrCompatible!==!0&&await n.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(m),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let be=null,Fe=null,ge=null;S.depth&&(ge=S.stencil?n.DEPTH24_STENCIL8:n.DEPTH_COMPONENT24,be=S.stencil?Yi:Vi,Fe=S.stencil?Ar:wi);let $e={colorFormat:n.RGBA8,depthFormat:ge,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer($e),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),w=new $n(d.textureWidth,d.textureHeight,{format:Ei,type:Nn,depthTexture:new _s(d.textureWidth,d.textureHeight,Fe,void 0,void 0,void 0,void 0,void 0,void 0,be),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let be={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,n,be),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),w=new $n(p.framebufferWidth,p.framebufferHeight,{format:Ei,type:Nn,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),tt.setContext(s),tt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};function Z(Y){for(let me=0;me<Y.removed.length;me++){let be=Y.removed[me],Fe=x.indexOf(be);Fe>=0&&(x[Fe]=null,T[Fe].disconnect(be))}for(let me=0;me<Y.added.length;me++){let be=Y.added[me],Fe=x.indexOf(be);if(Fe===-1){for(let $e=0;$e<T.length;$e++)if($e>=x.length){x.push(be),Fe=$e;break}else if(x[$e]===null){x[$e]=be,Fe=$e;break}if(Fe===-1)break}let ge=T[Fe];ge&&ge.connect(be)}}function W(Y,me){me===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(me.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let me=Y.near,be=Y.far;f.texture!==null&&(f.depthNear>0&&(me=f.depthNear),f.depthFar>0&&(be=f.depthFar)),L.near=N.near=R.near=me,L.far=N.far=R.far=be,(B!==L.near||H!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),B=L.near,H=L.far),L.layers.mask=Y.layers.mask|6,R.layers.mask=L.layers.mask&-5,N.layers.mask=L.layers.mask&-3;let Fe=Y.parent,ge=L.cameras;W(L,Fe);for(let $e=0;$e<ge.length;$e++)W(ge[$e],Fe);L.projectionMatrix.copy(R.projectionMatrix),L.projectionMatrixInverse.copy(R.projectionMatrixInverse),C===null&&Y.isPerspectiveCamera&&(C={camera:Y,fov:Y.fov,zoom:Y.zoom}),K(Y,L,Fe)};function K(Y,me,be){be===null?Y.matrix.copy(me.matrixWorld):(Y.matrix.copy(be.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(me.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(me.projectionMatrix),Y.projectionMatrixInverse.copy(me.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=vc*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(d===null&&p===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=Y)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(L)},this.getCameraTexture=function(Y){return g[Y]};let ve=null;function ye(Y,me){if(h=me.getViewerPose(c||a),_=me,h!==null){let be=h.views;p!==null&&(e.setRenderTargetFramebuffer(w,p.framebuffer),e.setRenderTarget(w));let Fe=!1;be.length!==L.cameras.length&&(L.cameras.length=0,Fe=!0);for(let Oe=0;Oe<be.length;Oe++){let _t=be[Oe],Rt=null;if(p!==null)Rt=p.getViewport(_t);else{let an=u.getViewSubImage(d,_t);Rt=an.viewport,Oe===0&&(e.setRenderTargetTextures(w,an.colorTexture,an.depthStencilTexture),e.setRenderTarget(w))}let nt=F[Oe];nt===void 0&&(nt=new Sn,nt.layers.enable(Oe),nt.viewport=new St,F[Oe]=nt),nt.matrix.fromArray(_t.transform.matrix),nt.matrix.decompose(nt.position,nt.quaternion,nt.scale),nt.projectionMatrix.fromArray(_t.projectionMatrix),nt.projectionMatrixInverse.copy(nt.projectionMatrix).invert(),nt.viewport.set(Rt.x,Rt.y,Rt.width,Rt.height),Oe===0&&(L.matrix.copy(nt.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),Fe===!0&&L.cameras.push(nt)}let ge=s.enabledFeatures;if(ge&&ge.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){u=i.getBinding();let Oe=u.getDepthInformation(be[0]);Oe&&Oe.isValid&&Oe.texture&&f.init(Oe,s.renderState)}if(ge&&ge.includes("camera-access")&&v){e.state.unbindTexture(),u=i.getBinding();for(let Oe=0;Oe<be.length;Oe++){let _t=be[Oe].camera;if(_t){let Rt=g[_t];Rt||(Rt=new Do,g[_t]=Rt);let nt=u.getCameraImage(_t);Rt.sourceTexture=nt}}}}for(let be=0;be<T.length;be++){let Fe=x[be],ge=T[be];Fe!==null&&ge!==void 0&&ge.update(Fe,me,c||a)}ve&&ve(Y,me),me.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:me}),_=null}let tt=new mg;tt.setAnimationLoop(ye),this.setAnimationLoop=function(Y){ve=Y},this.dispose=function(){}}},h3=new yt,Tg=new He;Tg.set(-1,0,0,0,1,0,0,0,1);function u3(t,e){function n(f,g){f.matrixAutoUpdate===!0&&f.updateMatrix(),g.value.copy(f.matrix)}function i(f,g){g.color.getRGB(f.fogColor.value,of(t)),g.isFog?(f.fogNear.value=g.near,f.fogFar.value=g.far):g.isFogExp2&&(f.fogDensity.value=g.density)}function s(f,g,S,A,w){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(f,g):g.isMeshLambertMaterial?(r(f,g),g.envMap&&(f.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(f,g),u(f,g)):g.isMeshPhongMaterial?(r(f,g),h(f,g),g.envMap&&(f.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(f,g),d(f,g),g.isMeshPhysicalMaterial&&p(f,g,w)):g.isMeshMatcapMaterial?(r(f,g),_(f,g)):g.isMeshDepthMaterial?r(f,g):g.isMeshDistanceMaterial?(r(f,g),v(f,g)):g.isMeshNormalMaterial?r(f,g):g.isLineBasicMaterial?(a(f,g),g.isLineDashedMaterial&&o(f,g)):g.isPointsMaterial?l(f,g,S,A):g.isSpriteMaterial?c(f,g):g.isShadowMaterial?(f.color.value.copy(g.color),f.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(f,g){f.opacity.value=g.opacity,g.color&&f.diffuse.value.copy(g.color),g.emissive&&f.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(f.map.value=g.map,n(g.map,f.mapTransform)),g.alphaMap&&(f.alphaMap.value=g.alphaMap,n(g.alphaMap,f.alphaMapTransform)),g.bumpMap&&(f.bumpMap.value=g.bumpMap,n(g.bumpMap,f.bumpMapTransform),f.bumpScale.value=g.bumpScale,g.side===En&&(f.bumpScale.value*=-1)),g.normalMap&&(f.normalMap.value=g.normalMap,n(g.normalMap,f.normalMapTransform),f.normalScale.value.copy(g.normalScale),g.side===En&&f.normalScale.value.negate()),g.displacementMap&&(f.displacementMap.value=g.displacementMap,n(g.displacementMap,f.displacementMapTransform),f.displacementScale.value=g.displacementScale,f.displacementBias.value=g.displacementBias),g.emissiveMap&&(f.emissiveMap.value=g.emissiveMap,n(g.emissiveMap,f.emissiveMapTransform)),g.specularMap&&(f.specularMap.value=g.specularMap,n(g.specularMap,f.specularMapTransform)),g.alphaTest>0&&(f.alphaTest.value=g.alphaTest);let S=e.get(g),A=S.envMap,w=S.envMapRotation;A&&(f.envMap.value=A,f.envMapRotation.value.setFromMatrix4(h3.makeRotationFromEuler(w)).transpose(),A.isCubeTexture&&A.isRenderTargetTexture===!1&&f.envMapRotation.value.premultiply(Tg),f.reflectivity.value=g.reflectivity,f.ior.value=g.ior,f.refractionRatio.value=g.refractionRatio),g.lightMap&&(f.lightMap.value=g.lightMap,f.lightMapIntensity.value=g.lightMapIntensity,n(g.lightMap,f.lightMapTransform)),g.aoMap&&(f.aoMap.value=g.aoMap,f.aoMapIntensity.value=g.aoMapIntensity,n(g.aoMap,f.aoMapTransform))}function a(f,g){f.diffuse.value.copy(g.color),f.opacity.value=g.opacity,g.map&&(f.map.value=g.map,n(g.map,f.mapTransform))}function o(f,g){f.dashSize.value=g.dashSize,f.totalSize.value=g.dashSize+g.gapSize,f.scale.value=g.scale}function l(f,g,S,A){f.diffuse.value.copy(g.color),f.opacity.value=g.opacity,f.size.value=g.size*S,f.scale.value=A*.5,g.map&&(f.map.value=g.map,n(g.map,f.uvTransform)),g.alphaMap&&(f.alphaMap.value=g.alphaMap,n(g.alphaMap,f.alphaMapTransform)),g.alphaTest>0&&(f.alphaTest.value=g.alphaTest)}function c(f,g){f.diffuse.value.copy(g.color),f.opacity.value=g.opacity,f.rotation.value=g.rotation,g.map&&(f.map.value=g.map,n(g.map,f.mapTransform)),g.alphaMap&&(f.alphaMap.value=g.alphaMap,n(g.alphaMap,f.alphaMapTransform)),g.alphaTest>0&&(f.alphaTest.value=g.alphaTest)}function h(f,g){f.specular.value.copy(g.specular),f.shininess.value=Math.max(g.shininess,1e-4)}function u(f,g){g.gradientMap&&(f.gradientMap.value=g.gradientMap)}function d(f,g){f.metalness.value=g.metalness,g.metalnessMap&&(f.metalnessMap.value=g.metalnessMap,n(g.metalnessMap,f.metalnessMapTransform)),f.roughness.value=g.roughness,g.roughnessMap&&(f.roughnessMap.value=g.roughnessMap,n(g.roughnessMap,f.roughnessMapTransform)),g.envMap&&(f.envMapIntensity.value=g.envMapIntensity)}function p(f,g,S){f.ior.value=g.ior,g.diffuseRoughness>0&&(f.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(f.diffuseRoughnessMap.value=g.diffuseRoughnessMap,n(g.diffuseRoughnessMap,f.diffuseRoughnessMapTransform))),g.sheen>0&&(f.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),f.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(f.sheenColorMap.value=g.sheenColorMap,n(g.sheenColorMap,f.sheenColorMapTransform)),g.sheenRoughnessMap&&(f.sheenRoughnessMap.value=g.sheenRoughnessMap,n(g.sheenRoughnessMap,f.sheenRoughnessMapTransform))),g.clearcoat>0&&(f.clearcoat.value=g.clearcoat,f.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(f.clearcoatMap.value=g.clearcoatMap,n(g.clearcoatMap,f.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,n(g.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(f.clearcoatNormalMap.value=g.clearcoatNormalMap,n(g.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===En&&f.clearcoatNormalScale.value.negate())),g.dispersion>0&&(f.dispersion.value=g.dispersion),g.retroreflectivity>0&&(f.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(f.iridescence.value=g.iridescence,f.iridescenceIOR.value=g.iridescenceIOR,f.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,f.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(f.iridescenceMap.value=g.iridescenceMap,n(g.iridescenceMap,f.iridescenceMapTransform)),g.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=g.iridescenceThicknessMap,n(g.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),g.transmission>0&&(f.transmission.value=g.transmission,f.transmissionSamplerMap.value=S.texture,f.transmissionSamplerSize.value.set(S.width,S.height),g.transmissionMap&&(f.transmissionMap.value=g.transmissionMap,n(g.transmissionMap,f.transmissionMapTransform)),f.thickness.value=g.thickness,g.thicknessMap&&(f.thicknessMap.value=g.thicknessMap,n(g.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=g.attenuationDistance,f.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(f.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(f.anisotropyMap.value=g.anisotropyMap,n(g.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=g.specularIntensity,f.specularColor.value.copy(g.specularColor),g.specularColorMap&&(f.specularColorMap.value=g.specularColorMap,n(g.specularColorMap,f.specularColorMapTransform)),g.specularIntensityMap&&(f.specularIntensityMap.value=g.specularIntensityMap,n(g.specularIntensityMap,f.specularIntensityMapTransform))}function _(f,g){g.matcap&&(f.matcap.value=g.matcap)}function v(f,g){let S=e.get(g).light;f.referencePosition.value.setFromMatrixPosition(S.matrixWorld),f.nearDistance.value=S.shadow.camera.near,f.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function d3(t,e,n,i){let s={},r={};function a(S,A){let w=A.program;i.uniformBlockBinding(S,w,s[S.id])}function o(S,A){let w=s[S.id];w===void 0&&(_(S),w=l(S),s[S.id]=w,S.addEventListener("dispose",f));let T=A.program;i.updateUBOMapping(S,T);let x=e.render.frame;r[S.id]!==x&&(c(S),r[S.id]=x)}function l(S){let A=t.createBuffer(),w=S.__size,T=S.usage;return t.bindBuffer(t.UNIFORM_BUFFER,A),t.bufferData(t.UNIFORM_BUFFER,w,T),t.bindBuffer(t.UNIFORM_BUFFER,null),A}function c(S){let A=s[S.id],w=S.uniforms,T=S.__cache;t.bindBuffer(t.UNIFORM_BUFFER,A);for(let x=0,m=w.length;x<m;x++){let b=w[x];if(Array.isArray(b))for(let C=0,R=b.length;C<R;C++)h(b[C],x,C,T);else h(b,x,0,T)}t.bindBuffer(t.UNIFORM_BUFFER,null)}function h(S,A,w,T){if(d(S,A,w,T)===!0){let x=S.__offset,m=S.value;if(Array.isArray(m)){let b=0;for(let C=0;C<m.length;C++){let R=m[C],N=v(R,!0);u(R,S.__data,b),b+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else u(m,S.__data,0);t.bufferSubData(t.UNIFORM_BUFFER,x,S.__data)}}function u(S,A,w){typeof S=="number"||typeof S=="boolean"?A[w]=S:S.isMatrix3?(A[w]=S.elements[0],A[w+1]=S.elements[1],A[w+2]=S.elements[2],A[w+3]=0,A[w+4]=S.elements[3],A[w+5]=S.elements[4],A[w+6]=S.elements[5],A[w+7]=0,A[w+8]=S.elements[6],A[w+9]=S.elements[7],A[w+10]=S.elements[8],A[w+11]=0):ArrayBuffer.isView(S)?A.set(S.subarray(0,A.length-w),w):S.toArray(A,w)}function d(S,A,w,T){let x=S.value,m=A+"_"+w;if(Array.isArray(x)){T[m]===void 0&&(T[m]=[]);let b=T[m],C=!1;for(let R=0;R<x.length;R++)p(x[R],b,R)===!0&&(C=!0);return C}return p(x,T,m)}function p(S,A,w){if(A[w]===void 0)return typeof S=="number"||typeof S=="boolean"?A[w]=S:ArrayBuffer.isView(S)?A[w]=S.slice():A[w]=S.clone(),!0;{let T=A[w];if(typeof S=="number"||typeof S=="boolean"){if(T!==S)return A[w]=S,!0}else{if(ArrayBuffer.isView(S))return!0;if(T.equals(S)===!1)return T.copy(S),!0}}return!1}function _(S){let A=S.uniforms,w=0,T=16;for(let m=0,b=A.length;m<b;m++){let C=Array.isArray(A[m])?A[m]:[A[m]];for(let R=0,N=C.length;R<N;R++){let F=C[R],L=Array.isArray(F.value)?F.value:[F.value],B=Array.isArray(A[m])||Array.isArray(F.value),H=w;for(let V=0,Z=L.length;V<Z;V++){let W=L[V],K=v(W,B),ve=w%T,ye=ve%K.boundary,tt=ve+ye;w+=ye,tt!==0&&T-tt<K.storage&&(w+=T-tt),V===0&&(H=w),w+=K.storage}let j=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new j((w-H)/Float32Array.BYTES_PER_ELEMENT),F.__offset=H}}let x=w%T;return x>0&&(w+=T-x),S.__size=w,S.__cache={},this}function v(S,A){let w={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(w.boundary=4,w.storage=4):S.isVector2?(w.boundary=8,w.storage=8):S.isVector3||S.isColor?(w.boundary=16,w.storage=12):S.isVector4?(w.boundary=16,w.storage=16):S.isMatrix3?(w.boundary=16,w.storage=48):S.isMatrix4?(w.boundary=16,w.storage=64):S.isTexture?Ve("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(S)?(w.boundary=16,w.storage=S.byteLength):Ve("WebGLRenderer: Unsupported uniform value type.",S),A===!0&&(w.boundary=16,w.storage=Math.ceil(w.storage/16)*16),w}function f(S){let A=S.target;A.removeEventListener("dispose",f),t.deleteBuffer(s[A.id]),delete s[A.id],delete r[A.id]}function g(){for(let S in s)t.deleteBuffer(s[S]);s={},r={}}return{bind:a,update:o,dispose:g}}var f3=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ji=null;function p3(){return ji===null&&(ji=new Ao(f3,16,16,Zs,Ti),ji.name="DFG_LUT",ji.minFilter=bn,ji.magFilter=bn,ji.wrapS=zi,ji.wrapT=zi,ji.generateMipmaps=!1,ji.needsUpdate=!0),ji}var Ph=class{constructor(e={}){let{canvas:n=z0(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:p=Nn}=e;this.isWebGLRenderer=!0;let _;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=i.getContextAttributes().alpha}else _=a;let v=p,f=new Set([qc,$c,Xc]),g=new Set([Nn,wi,Ra,Ar,Vc,Hc]),S=new Uint32Array(4),A=new Int32Array(4),w={textures:[],min:[],max:[],resolution:[],intensity:[]},T=null,x=null,m=[],b=[],C=null;this.domElement=n,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=qi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,N=!1,F=null,L=null,B=null,H=null;this._outputColorSpace=Wn;let j=0,V=0,Z=null,W=-1,K=null,ve=new St,ye=new St,tt=null,Y=new je(0),me=0,be=n.width,Fe=n.height,ge=1,$e=null,Ht=null,Oe=new St(0,0,be,Fe),_t=new St(0,0,be,Fe),Rt=!1,nt=new Hs,an=new bc,Nt=!1,Qn=!1,Ct=new yt,mi=new z,on=new St,Gn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ei=!1;function ti(){return Z===null?ge:1}let D=i;function ni(M,P){return n.getContext(M,P)}let It,Pt,oe,Zt,Be,We,E,y,U,ee,J,re,le,$,q,ae,Me,I,X,te,ie,ue,de;try{let M={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in n&&n.setAttribute("data-engine",`three.js r${"188"}`),n.addEventListener("webglcontextlost",qe,!1),n.addEventListener("webglcontextrestored",Re,!1),n.addEventListener("webglcontextcreationerror",fe,!1),D===null){let P="webgl2";if(D=ni(P,M),D===null)throw ni(P)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ke()}catch(M){throw n.removeEventListener("webglcontextlost",qe,!1),n.removeEventListener("webglcontextrestored",Re,!1),n.removeEventListener("webglcontextcreationerror",fe,!1),ze("WebGLRenderer: "+M.message),M}function ke(){It=new TS(D),It.init(),ie=new o3(D,It),Pt=new pS(D,It,e,ie),oe=new r3(D,It),Pt.reversedDepthBuffer&&d&&oe.buffers.depth.setReversed(!0),L=D.createFramebuffer(),B=D.createFramebuffer(),H=D.createFramebuffer(),Zt=new RS(D),Be=new Xb,We=new a3(D,It,oe,Be,Pt,ie,Zt),E=new wS(R),y=new Ay(D),ue=new dS(D,y),U=new ES(D,y,Zt,ue),ee=new IS(D,U,y,ue,Zt),I=new CS(D,Pt,We),q=new mS(Be),J=new Wb(R,E,It,Pt,ue,q),re=new u3(R,Be),le=new qb,$=new Qb(It),Me=new uS(R,E,oe,ee,_,l),ae=new s3(R,ee,Pt),de=new d3(D,Zt,Pt,oe),X=new fS(D,It,Zt),te=new AS(D,It,Zt),Zt.programs=J.programs,R.capabilities=Pt,R.extensions=It,R.properties=Be,R.renderLists=le,R.shadowMap=ae,R.state=oe,R.info=Zt}v!==Nn&&(C=new LS(v,n.width,n.height,o,s,r));let ne=new Mf(R,D);this.xr=ne,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let M=It.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){let M=It.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return ge},this.setPixelRatio=function(M){M===void 0||M===ge||(ge=M,this.setSize(be,Fe,!1))},this.getSize=function(M){return M.set(be,Fe)},this.setSize=function(M,P,G=!0){if(ne.isPresenting){Ve("WebGLRenderer: Can't change size while VR device is presenting.");return}be=M,Fe=P,n.width=Math.floor(M*ge),n.height=Math.floor(P*ge),G===!0&&(n.style.width=M+"px",n.style.height=P+"px"),C!==null&&C.setSize(n.width,n.height),this.setViewport(0,0,M,P)},this.getDrawingBufferSize=function(M){return M.set(be*ge,Fe*ge).floor()},this.setDrawingBufferSize=function(M,P,G){be=M,Fe=P,ge=G,n.width=Math.floor(M*G),n.height=Math.floor(P*G),C!==null&&C.setSize(n.width,n.height),this.setViewport(0,0,M,P)},this.setEffects=function(M){if(v===Nn){ze("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(M){for(let P=0;P<M.length;P++)if(M[P].isOutputPass===!0){Ve("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(M||[])},this.getCurrentViewport=function(M){return M.copy(ve)},this.getViewport=function(M){return M.copy(Oe)},this.setViewport=function(M,P,G,O){M.isVector4?Oe.set(M.x,M.y,M.z,M.w):Oe.set(M,P,G,O),oe.viewport(ve.copy(Oe).multiplyScalar(ti()).round())},this.getScissor=function(M){return M.copy(_t)},this.setScissor=function(M,P,G,O){M.isVector4?_t.set(M.x,M.y,M.z,M.w):_t.set(M,P,G,O),oe.scissor(ye.copy(_t).multiplyScalar(ti()).round())},this.getScissorTest=function(){return Rt},this.setScissorTest=function(M){oe.setScissorTest(Rt=M)},this.setOpaqueSort=function(M){$e=M},this.setTransparentSort=function(M){Ht=M},this.getClearColor=function(M){return M.copy(Me.getClearColor())},this.setClearColor=function(){Me.setClearColor(...arguments)},this.getClearAlpha=function(){return Me.getClearAlpha()},this.setClearAlpha=function(){Me.setClearAlpha(...arguments)},this.clear=function(M=!0,P=!0,G=!0){let O=0;if(M){let k=!1;if(Z!==null){let ce=Z.texture.format;k=f.has(ce)}if(k){let ce=Z.texture.type,we=g.has(ce),he=Me.getClearColor(),_e=Me.getClearAlpha(),De=he.r,Ge=he.g,it=he.b;we?(S[0]=De,S[1]=Ge,S[2]=it,S[3]=_e,D.clearBufferuiv(D.COLOR,0,S)):(A[0]=De,A[1]=Ge,A[2]=it,A[3]=_e,D.clearBufferiv(D.COLOR,0,A))}else O|=D.COLOR_BUFFER_BIT}P&&(O|=D.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),G&&(O|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),O!==0&&D.clear(O)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(M){M.setRenderer(this),F=M},this.dispose=function(){n.removeEventListener("webglcontextlost",qe,!1),n.removeEventListener("webglcontextrestored",Re,!1),n.removeEventListener("webglcontextcreationerror",fe,!1),C!==null&&C.dispose(),Me.dispose(),le.dispose(),$.dispose(),We.dispose(),Be.dispose(),E.dispose(),ee.dispose(),U.dispose(),ue.dispose(),de.dispose(),J.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",xm),ne.removeEventListener("sessionend",ym),mr.stop()};function qe(M){M.preventDefault(),rf("WebGLRenderer: Context Lost."),N=!0}function Re(){rf("WebGLRenderer: Context Restored."),N=!1;let M=Zt.autoReset,P=ae.enabled,G=ae.autoUpdate,O=ae.needsUpdate,k=ae.type;ke(),Zt.autoReset=M,ae.enabled=P,ae.autoUpdate=G,ae.needsUpdate=O,ae.type=k}function fe(M){ze("WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function Je(M){let P=M.target;P.removeEventListener("dispose",Je),Wt(P)}function Wt(M){gi(M),Be.remove(M)}function gi(M){let P=Be.get(M).programs;P!==void 0&&(P.forEach(function(G){J.releaseProgram(G)}),(M.isShaderMaterial||M.isNodeMaterial)&&J.releaseShaderCache(M))}this.renderBufferDirect=function(M,P,G,O,k,ce){P===null&&(P=Gn);let we=k.isMesh&&k.matrixWorld.determinantAffine()<0,he=Px(M,P,G,O,k);oe.setMaterial(O,we);let _e=G.index,De=1;if(O.wireframe===!0){if(_e=U.getWireframeAttribute(G),_e===void 0)return;De=2}let Ge=G.drawRange,it=G.attributes.position,Ae=Ge.start*De,et=(Ge.start+Ge.count)*De;ce!==null&&(Ae=Math.max(Ae,ce.start*De),et=Math.min(et,(ce.start+ce.count)*De)),_e!==null?(Ae=Math.max(Ae,0),et=Math.min(et,_e.count)):it!=null&&(Ae=Math.max(Ae,0),et=Math.min(et,it.count));let Ft=et-Ae;if(Ft<0||Ft===1/0)return;ue.setup(k,O,he,G,_e);let Mt,xt=X;if(_e!==null&&(Mt=y.get(_e),xt=te,xt.setIndex(Mt)),k.isMesh)O.wireframe===!0?(oe.setLineWidth(O.wireframeLinewidth*ti()),xt.setMode(D.LINES)):xt.setMode(D.TRIANGLES);else if(k.isLine){let dn=O.linewidth;dn===void 0&&(dn=1),oe.setLineWidth(dn*ti()),k.isLineSegments?xt.setMode(D.LINES):k.isLineLoop?xt.setMode(D.LINE_LOOP):xt.setMode(D.LINE_STRIP)}else k.isPoints?xt.setMode(D.POINTS):k.isSprite&&xt.setMode(D.TRIANGLES);if(k.isBatchedMesh)if(It.get("WEBGL_multi_draw"))xt.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{let dn=k._multiDrawStarts,Te=k._multiDrawCounts,Mn=k._multiDrawCount,ut=_e?y.get(_e).bytesPerElement:1,gr=Be.get(O).currentProgram.getUniforms();for(let fn=0;fn<Mn;fn++)gr.setValue(D,"_gl_DrawID",fn),xt.render(dn[fn]/ut,Te[fn])}else if(k.isInstancedMesh)xt.renderInstances(Ae,Ft,k.count);else if(G.isInstancedBufferGeometry){let dn=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,Te=Math.min(G.instanceCount,dn);xt.renderInstances(Ae,Ft,Te)}else xt.render(Ae,Ft)};function vm(M,P,G,O){F!==null&&M.isNodeMaterial&&F.setObject(O,M),Nt===!0&&q.setState(M,G,!1),M.transparent===!0&&M.side===Dn&&M.forceSinglePass===!1?(M.side=En,M.needsUpdate=!0,oo(M,P,O),M.side=js,M.needsUpdate=!0,oo(M,P,O),M.side=Dn):oo(M,P,O)}this.compile=function(M,P,G=null){G===null&&(G=M),F!==null&&F.renderStart(M,P,G),x=$.get(G),x.init(P),b.push(x),G.traverseVisible(function(k){k.isLight&&k.layers.test(P.layers)&&(x.pushLight(k),k.castShadow&&x.pushShadow(k))}),M!==G&&M.traverseVisible(function(k){k.isLight&&k.layers.test(P.layers)&&(x.pushLight(k),k.castShadow&&x.pushShadow(k))}),x.setupLights(),F!==null&&F.updateLights(x.state.lightsArray),Qn=this.localClippingEnabled,Nt=q.init(this.clippingPlanes,Qn),Nt===!0&&q.setGlobalState(this.clippingPlanes,P),F!==null&&ae.render(x.state.shadowsArray,G,P);let O=new Set;return M.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;let ce=k.material;if(ce)if(Array.isArray(ce))for(let we=0;we<ce.length;we++){let he=ce[we];vm(he,G,P,k),O.add(he)}else vm(ce,G,P,k),O.add(ce)}),x=b.pop(),F!==null&&F.renderEnd(),O},this.compileAsync=function(M,P,G=null){let O=this.compile(M,P,G);return new Promise(k=>{function ce(){if(O.forEach(function(we){let _e=Be.get(we).currentProgram;(_e===void 0||_e.isReady())&&O.delete(we)}),O.size===0){k(M);return}setTimeout(ce,10)}It.get("KHR_parallel_shader_compile")!==null?ce():setTimeout(ce,10)})};let ed=null;function Cx(M){ed&&ed(M)}function xm(){mr.stop()}function ym(){mr.start()}let mr=new mg;mr.setAnimationLoop(Cx),typeof self<"u"&&mr.setContext(self),this.setAnimationLoop=function(M){ed=M,ne.setAnimationLoop(M),M===null?mr.stop():mr.start()},ne.addEventListener("sessionstart",xm),ne.addEventListener("sessionend",ym),this.render=function(M,P){if(P!==void 0&&P.isCamera!==!0){ze("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;F!==null&&F.renderStart(M,P);let G=ne.enabled===!0&&ne.isPresenting===!0,O=C!==null&&(Z===null||G)&&C.begin(R,Z);if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),P.parent===null&&P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(P),P=ne.getCamera()),M.isScene===!0&&M.onBeforeRender(R,M,P,Z),x=$.get(M,b.length),x.init(P),x.state.textureUnits=We.getTextureUnits(),b.push(x),Ct.multiplyMatrices(P.projectionMatrix,P.matrixWorldInverse),P.isArrayCamera?an.setFromArrayCamera(P):nt.setFromProjectionMatrix(Ct,ri,P.reversedDepth),Qn=this.localClippingEnabled,Nt=q.init(this.clippingPlanes,Qn),T=le.get(M,m.length),T.init(),m.push(T),this.info.render.frame++,ne.enabled===!0&&ne.isPresenting===!0){let we=R.xr.getDepthSensingMesh();we!==null&&td(we,P,-1/0,R.sortObjects)}td(M,P,0,R.sortObjects),T.finish(),F!==null&&F.updateLights(x.state.lightsArray),R.sortObjects===!0&&T.sort($e,Ht),ei=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,ei&&Me.addToRenderList(T,M),this.info.autoReset===!0&&this.info.reset(),Nt===!0&&q.beginShadows();let k=x.state.shadowsArray;if(ae.render(k,M,P),Nt===!0&&q.endShadows(),(O&&C.hasRenderPass())===!1){let we=T.opaque,he=T.transmissive;if(x.setupLights(),P.isArrayCamera){let _e=P.cameras;if(he.length>0)for(let De=0,Ge=_e.length;De<Ge;De++){let it=_e[De];Sm(we,he,M,it)}ei&&Me.render(M);for(let De=0,Ge=_e.length;De<Ge;De++){let it=_e[De];Mm(T,M,it,it.viewport)}}else he.length>0&&Sm(we,he,M,P),ei&&Me.render(M),Mm(T,M,P)}Z!==null&&V===0&&(We.updateMultisampleRenderTarget(Z),We.updateRenderTargetMipmap(Z)),O&&C.end(R),M.isScene===!0&&M.onAfterRender(R,M,P),ue.resetDefaultState(),W=-1,K=null,b.pop(),b.length>0?(x=b[b.length-1],We.setTextureUnits(x.state.textureUnits),Nt===!0&&q.setGlobalState(R.clippingPlanes,x.state.camera)):x=null,m.pop(),m.length>0?T=m[m.length-1]:T=null,F!==null&&F.renderEnd()};function td(M,P,G,O){if(M.visible===!1)return;if(M.layers.test(P.layers)){if(M.isGroup)G=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(P);else if(M.isLight)x.pushLight(M),M.castShadow&&x.pushShadow(M);else if(M.isSprite){let we=P.isArrayCamera?an:nt;if(!M.frustumCulled||M.intersectsFrustum(we)){O&&on.setFromMatrixPosition(M.matrixWorld).applyMatrix4(Ct);let he=ee.update(M),_e=M.material;_e.visible&&T.push(M,he,_e,G,on.z,null,P)}}else if(M.isMesh||M.isLine||M.isPoints){let we=P.isArrayCamera?an:nt;if(!M.frustumCulled||M.intersectsFrustum(we)){let he=ee.update(M),_e=M.material;if(O&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),on.copy(M.boundingSphere.center)):(he.boundingSphere===null&&he.computeBoundingSphere(),on.copy(he.boundingSphere.center)),on.applyMatrix4(M.matrixWorld).applyMatrix4(Ct)),Array.isArray(_e)){let De=he.groups;for(let Ge=0,it=De.length;Ge<it;Ge++){let Ae=De[Ge],et=_e[Ae.materialIndex];et&&et.visible&&T.push(M,he,et,G,on.z,Ae,P)}}else _e.visible&&T.push(M,he,_e,G,on.z,null,P)}}}let ce=M.children;for(let we=0,he=ce.length;we<he;we++)td(ce[we],P,G,O)}function Mm(M,P,G,O){let{opaque:k,transmissive:ce,transparent:we}=M;x.setupLightsView(G),Nt===!0&&q.setGlobalState(R.clippingPlanes,G),O&&oe.viewport(ve.copy(O)),k.length>0&&Il(k,P,G),ce.length>0&&Il(ce,P,G),we.length>0&&Il(we,P,G),oe.buffers.depth.setTest(!0),oe.buffers.depth.setMask(!0),oe.buffers.color.setMask(!0),oe.setPolygonOffset(!1)}function Sm(M,P,G,O){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[O.id]===void 0){let Ae=It.has("EXT_color_buffer_half_float")||It.has("EXT_color_buffer_float");x.state.transmissionRenderTarget[O.id]=new $n(1,1,{generateMipmaps:!0,type:Ae?Ti:Nn,minFilter:Er,samples:Math.max(4,Pt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:st.workingColorSpace})}let ce=x.state.transmissionRenderTarget[O.id],we=O.viewport||ve;ce.setSize(we.z*R.transmissionResolutionScale,we.w*R.transmissionResolutionScale);let he=R.getRenderTarget(),_e=R.getActiveCubeFace(),De=R.getActiveMipmapLevel();R.setRenderTarget(ce),R.getClearColor(Y),me=R.getClearAlpha(),me<1&&R.setClearColor(16777215,.5),R.clear(),ei&&Me.render(G);let Ge=R.toneMapping;R.toneMapping=qi;let it=O.viewport;if(O.viewport!==void 0&&(O.viewport=void 0),x.setupLightsView(O),Nt===!0&&q.setGlobalState(R.clippingPlanes,O),Il(M,G,O),We.updateMultisampleRenderTarget(ce),We.updateRenderTargetMipmap(ce),It.has("WEBGL_multisampled_render_to_texture")===!1){let Ae=!1;for(let et=0,Ft=P.length;et<Ft;et++){let Mt=P[et],{object:xt,geometry:dn,material:Te,group:Mn}=Mt;if(Te.side===Dn&&xt.layers.test(O.layers)){let ut=Te.side;Te.side=En,Te.needsUpdate=!0,bm(xt,G,O,dn,Te,Mn),Te.side=ut,Te.needsUpdate=!0,Ae=!0}}Ae===!0&&(We.updateMultisampleRenderTarget(ce),We.updateRenderTargetMipmap(ce))}R.setRenderTarget(he,_e,De),R.setClearColor(Y,me),it!==void 0&&(O.viewport=it),R.toneMapping=Ge}function Il(M,P,G){let O=P.isScene===!0?P.overrideMaterial:null;for(let k=0,ce=M.length;k<ce;k++){let we=M[k],{object:he,geometry:_e,group:De}=we,Ge=we.material;Ge.allowOverride===!0&&O!==null&&(Ge=O),he.layers.test(G.layers)&&bm(he,P,G,_e,Ge,De)}}function bm(M,P,G,O,k,ce){F!==null&&k.isNodeMaterial&&F.setObject(M,k),M.onBeforeRender(R,P,G,O,k,ce),M.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),k.onBeforeRender(R,P,G,O,M,ce),k.transparent===!0&&k.side===Dn&&k.forceSinglePass===!1?(k.side=En,k.needsUpdate=!0,R.renderBufferDirect(G,P,O,k,M,ce),k.side=js,k.needsUpdate=!0,R.renderBufferDirect(G,P,O,k,M,ce),k.side=Dn):R.renderBufferDirect(G,P,O,k,M,ce),M.onAfterRender(R,P,G,O,k,ce)}function wm(M){let P=0;for(let G of M)G.texture!==null&&P++;return P}function oo(M,P,G){P.isScene!==!0&&(P=Gn);let O=Be.get(M),k=x.state.lights,ce=x.state.shadowsArray,we=k.state.version,he=J.getParameters(M,k.state,ce,P,G,x.state.lightProbeGridArray),_e=J.getProgramCacheKey(he),De=O.programs;O.environment=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?P.environment:null,O.fog=P.fog;let Ge=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap;O.envMap=E.get(M.envMap||O.environment,Ge),O.envMapRotation=O.environment!==null&&M.envMap===null?P.environmentRotation:M.envMapRotation,De===void 0&&(M.addEventListener("dispose",Je),De=new Map,O.programs=De,O.programVariants=new Map);let it=De.get(_e);if(it!==void 0){if(O.currentProgram===it&&O.lightsStateVersion===we)return Em(M,he),it}else he.uniforms=J.getUniforms(M),F!==null&&M.isNodeMaterial&&F.build(M,G,he),M.onBeforeCompile(he,R),it=J.acquireProgram(he,_e),De.set(_e,it),O.uniforms=he.uniforms;let Ae=O.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(Ae.clippingPlanes=q.uniform),Em(M,he),O.needsLights=Dx(M),O.lightsStateVersion=we,O.needsLights&&(Ae.ambientLightColor.value=k.state.ambient,Ae.sunLights.value=k.state.sun,Ae.sunLightShadows.value=k.state.sunShadow,Ae.directionalLights.value=k.state.directional,Ae.directionalLightShadows.value=k.state.directionalShadow,Ae.spotLights.value=k.state.spot,Ae.spotLightShadows.value=k.state.spotShadow,Ae.rectAreaLights.value=k.state.rectArea,Ae.ltc_1.value=k.state.rectAreaLTC1,Ae.ltc_2.value=k.state.rectAreaLTC2,Ae.pointLights.value=k.state.point,Ae.pointLightShadows.value=k.state.pointShadow,Ae.hemisphereLights.value=k.state.hemi,Ae.sunShadowMatrix.value=k.state.sunShadowMatrix,Ae.sunShadowCascade.value=k.state.sunShadowCascade,Ae.directionalShadowMatrix.value=k.state.directionalShadowMatrix,Ae.spotLightMatrix.value=k.state.spotLightMatrix,Ae.spotLightMap.value=k.state.spotLightMap,Ae.pointShadowMatrix.value=k.state.pointShadowMatrix),O.numLightProbeGrids=wm(x.state.lightProbeGridArray),O.currentProgram=it,O.uniformsList=null,it}function Ix(M,P,G,O,k){let ce=Be.get(M),we=ce.currentProgram.id+","+O+","+k,he=ce.programVariants.get(we);return he===void 0?(he=oo(M,P,G),ce.programVariants.set(we,he)):(ce.currentProgram=he,ce.uniformsList=null,ce.outputColorSpace=O,ce.toneMapping=k),he}function Tm(M){if(M.uniformsList===null){let P=M.currentProgram.getUniforms();M.uniformsList=Ca.seqWithValue(P.seq,M.uniforms)}return M.uniformsList}function Em(M,P){let G=Be.get(M);G.outputColorSpace=P.outputColorSpace,G.batching=P.batching,G.batchingColor=P.batchingColor,G.instancing=P.instancing,G.instancingColor=P.instancingColor,G.instancingMorph=P.instancingMorph,G.skinning=P.skinning,G.morphTargets=P.morphTargets,G.morphNormals=P.morphNormals,G.morphColors=P.morphColors,G.morphTargetsCount=P.morphTargetsCount,G.numClippingPlanes=P.numClippingPlanes,G.numIntersection=P.numClipIntersection,G.vertexAlphas=P.vertexAlphas,G.vertexTangents=P.vertexTangents,G.toneMapping=P.toneMapping}function Px(M,P,G,O,k){P.isScene!==!0&&(P=Gn),We.resetTextureUnits();let ce=P.fog,we=O.isMeshStandardMaterial||O.isMeshLambertMaterial||O.isMeshPhongMaterial?P.environment:null,he=Z===null?R.outputColorSpace:Z.isXRRenderTarget===!0?Z.texture.colorSpace:st.workingColorSpace,_e=O.isMeshStandardMaterial||O.isMeshLambertMaterial&&!O.envMap||O.isMeshPhongMaterial&&!O.envMap,De=E.get(O.envMap||we,_e),Ge=O.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,it=!!G.attributes.tangent&&(!!O.normalMap||O.anisotropy>0),Ae=!!G.morphAttributes.position,et=!!G.morphAttributes.normal,Ft=!!G.morphAttributes.color,Mt=qi;O.toneMapped&&(Z===null||Z.isXRRenderTarget===!0)&&(Mt=R.toneMapping);let xt=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,dn=xt!==void 0?xt.length:0,Te=Be.get(O),Mn=x.state.lights;if(Nt===!0&&(Qn===!0||M!==K)){let bt=M===K&&O.id===W;q.setState(O,M,bt)}let ut=!1,gr=!1;O.version===Te.__version?Te.needsLights&&Te.lightsStateVersion!==Mn.state.version||k.isBatchedMesh&&Te.batching===!1||!k.isBatchedMesh&&Te.batching===!0||k.isBatchedMesh&&Te.batchingColor===!0&&k._colorsTexture===null||k.isBatchedMesh&&Te.batchingColor===!1&&k._colorsTexture!==null||k.isInstancedMesh&&Te.instancing===!1||!k.isInstancedMesh&&Te.instancing===!0||k.isSkinnedMesh&&Te.skinning===!1||!k.isSkinnedMesh&&Te.skinning===!0||k.isInstancedMesh&&Te.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&Te.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&Te.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&Te.instancingMorph===!1&&k.morphTexture!==null||Te.envMap!==De||O.fog===!0&&Te.fog!==ce||Te.numClippingPlanes!==void 0&&(Te.numClippingPlanes!==q.numPlanes||Te.numIntersection!==q.numIntersection)||Te.vertexAlphas!==Ge||Te.vertexTangents!==it||Te.morphTargets!==Ae||Te.morphNormals!==et||Te.morphColors!==Ft||Te.morphTargetsCount!==dn||Te.numLightProbeGrids!==wm(x.state.lightProbeGridArray)?ut=!0:(Te.outputColorSpace!==he||Te.toneMapping!==Mt)&&(gr=!0):(ut=!0,Te.__version=O.version);let fn=Te.currentProgram;(ut===!0||gr===!0)&&(fn=gr===!0?Ix(O,P,k,he,Mt):oo(O,P,k),F&&O.isNodeMaterial&&F.onUpdateProgram(O,fn,Te));let Pl=!1,Us=!1,_r=!1,lt=fn.getUniforms(),rn=Te.uniforms;if(oe.useProgram(fn.program)&&(Pl=!0,Us=!0,_r=!0),O.id!==W&&(W=O.id,Us=!0),Pl||K!==M){oe.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),lt.setValue(D,"projectionMatrix",M.projectionMatrix),lt.setValue(D,"viewMatrix",M.matrixWorldInverse);let Kt=lt.map.cameraPosition;Kt!==void 0&&Kt.setValue(D,mi.setFromMatrixPosition(M.matrixWorld)),Pt.logarithmicDepthBuffer&&lt.setValue(D,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(O.isMeshPhongMaterial||O.isMeshToonMaterial||O.isMeshLambertMaterial||O.isMeshBasicMaterial||O.isMeshStandardMaterial||O.isShaderMaterial)&&lt.setValue(D,"isOrthographic",M.isOrthographicCamera===!0),K!==M&&(K=M,Us=!0,_r=!0)}if(Te.needsLights&&(Mn.state.sunShadowMap.length>0&&lt.setValue(D,"sunShadowMap",Mn.state.sunShadowMap,We),Mn.state.directionalShadowMap.length>0&&lt.setValue(D,"directionalShadowMap",Mn.state.directionalShadowMap,We),Mn.state.spotShadowMap.length>0&&lt.setValue(D,"spotShadowMap",Mn.state.spotShadowMap,We),Mn.state.pointShadowMap.length>0&&lt.setValue(D,"pointShadowMap",Mn.state.pointShadowMap,We)),k.isSkinnedMesh){lt.setOptional(D,k,"bindMatrix"),lt.setOptional(D,k,"bindMatrixInverse");let bt=k.skeleton;bt&&(bt.boneTexture===null&&bt.computeBoneTexture(),lt.setValue(D,"boneTexture",bt.boneTexture,We))}k.isBatchedMesh&&(lt.setOptional(D,k,"batchingTexture"),lt.setValue(D,"batchingTexture",k._matricesTexture,We),lt.setOptional(D,k,"batchingIdTexture"),lt.setValue(D,"batchingIdTexture",k._indirectTexture,We),lt.setOptional(D,k,"batchingColorTexture"),k._colorsTexture!==null&&lt.setValue(D,"batchingColorTexture",k._colorsTexture,We));let _i=G.morphAttributes;if((_i.position!==void 0||_i.normal!==void 0||_i.color!==void 0)&&I.update(k,G,fn),(Us||Te.receiveShadow!==k.receiveShadow)&&(Te.receiveShadow=k.receiveShadow,lt.setValue(D,"receiveShadow",k.receiveShadow)),(O.isMeshStandardMaterial||O.isMeshLambertMaterial||O.isMeshPhongMaterial)&&O.envMap===null&&P.environment!==null&&(rn.envMapIntensity.value=P.environmentIntensity),rn.dfgLUT!==void 0&&(rn.dfgLUT.value=p3()),Us){if(lt.setValue(D,"toneMappingExposure",R.toneMappingExposure),Te.needsLights&&Lx(rn,_r),ce&&O.fog===!0&&re.refreshFogUniforms(rn,ce),re.refreshMaterialUniforms(rn,O,ge,Fe,x.state.transmissionRenderTarget[M.id]),Te.needsLights&&Te.numLightProbeGrids>0){let bt=w,Kt=0;for(let Oi of x.state.lightProbeGridArray)Oi.texture!==null&&(bt.textures[Kt]=Oi.texture,bt.min[Kt]=Oi.boundingBox.min,bt.max[Kt]=Oi.boundingBox.max,bt.resolution[Kt]=Oi.resolution,bt.intensity[Kt]=Oi.intensity,Kt++);for(let Oi in bt)bt[Oi].length=Kt;rn.probesSH.value=bt.textures,rn.probesMin.value=bt.min,rn.probesMax.value=bt.max,rn.probesResolution.value=bt.resolution,rn.probesIntensity.value=bt.intensity}Ca.upload(D,Tm(Te),rn,We)}if(O.isShaderMaterial&&O.uniformsNeedUpdate===!0&&(Ca.upload(D,Tm(Te),rn,We),O.uniformsNeedUpdate=!1),O.isSpriteMaterial&&lt.setValue(D,"center",k.center),lt.setValue(D,"modelViewMatrix",k.modelViewMatrix),lt.setValue(D,"normalMatrix",k.normalMatrix),lt.setValue(D,"modelMatrix",k.matrixWorld),O.uniformsGroups!==void 0){let bt=O.uniformsGroups;for(let Kt=0,Oi=bt.length;Kt<Oi;Kt++){let Rm=bt[Kt];de.update(Rm,fn),de.bind(Rm,fn)}}return fn}function Lx(M,P){M.ambientLightColor.needsUpdate=P,M.sunLights.needsUpdate=P,M.sunLightShadows.needsUpdate=P,M.directionalLights.needsUpdate=P,M.directionalLightShadows.needsUpdate=P,M.pointLights.needsUpdate=P,M.pointLightShadows.needsUpdate=P,M.spotLights.needsUpdate=P,M.spotLightShadows.needsUpdate=P,M.rectAreaLights.needsUpdate=P,M.hemisphereLights.needsUpdate=P}function Dx(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return Z},this.setRenderTargetTextures=function(M,P,G){let O=Be.get(M);O.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,O.__autoAllocateDepthBuffer===!1&&(O.__useRenderToTexture=!1),Be.get(M.texture).__webglTexture=P,Be.get(M.depthTexture).__webglTexture=O.__autoAllocateDepthBuffer?void 0:G,O.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,P){let G=Be.get(M);G.__webglFramebuffer=P,G.__useDefaultFramebuffer=P===void 0},this.setRenderTarget=function(M,P=0,G=0){Z=M,j=P,V=G;let O=null,k=!1,ce=!1;if(M){let he=Be.get(M);if(he.__useDefaultFramebuffer!==void 0){oe.bindFramebuffer(D.FRAMEBUFFER,he.__webglFramebuffer),ve.copy(M.viewport),ye.copy(M.scissor),tt=M.scissorTest,oe.viewport(ve),oe.scissor(ye),oe.setScissorTest(tt),W=-1;return}else if(he.__webglFramebuffer===void 0)We.setupRenderTarget(M);else if(he.__hasExternalTextures)We.rebindTextures(M,Be.get(M.texture).__webglTexture,Be.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){let Ge=M.depthTexture;if(he.__boundDepthTexture!==Ge){if(Ge!==null&&Be.has(Ge)&&(M.width!==Ge.image.width||M.height!==Ge.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");We.setupDepthRenderbuffer(M)}}let _e=M.texture;(_e.isData3DTexture||_e.isDataArrayTexture||_e.isCompressedArrayTexture)&&(ce=!0);let De=Be.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(De[P])?O=De[P][G]:O=De[P],k=!0):M.samples>0&&We.useMultisampledRTT(M)===!1?O=Be.get(M).__webglMultisampledFramebuffer:Array.isArray(De)?O=De[G]:O=De,ve.copy(M.viewport),ye.copy(M.scissor),tt=M.scissorTest}else ve.copy(Oe).multiplyScalar(ge).round(),ye.copy(_t).multiplyScalar(ge).round(),tt=Rt;if(G!==0&&(O=L),oe.bindFramebuffer(D.FRAMEBUFFER,O)&&oe.drawBuffers(M,O),oe.viewport(ve),oe.scissor(ye),oe.setScissorTest(tt),k){let he=Be.get(M.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+P,he.__webglTexture,G)}else if(ce){let he=P;for(let _e=0;_e<M.textures.length;_e++){let De=Be.get(M.textures[_e]);D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0+_e,De.__webglTexture,G,he)}}else if(M!==null&&G!==0){let he=Be.get(M.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,he.__webglTexture,G)}W=-1};function Am(M){let P=Be.get(M);return(P.__readFormat!==M.format||P.__readType!==M.type)&&(P.__readFormat=M.format,P.__readType=M.type,P.__formatReadable=Pt.textureFormatReadable(M.format),P.__typeReadable=Pt.textureTypeReadable(M.type)),P}this.readRenderTargetPixels=function(M,P,G,O,k,ce,we,he=0){if(!(M&&M.isWebGLRenderTarget)){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _e=Be.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&we!==void 0&&(_e=_e[we]),Array.isArray(_e)&&(_e=_e[0]),_e){let De=oe.getBoundFramebuffer(D.READ_FRAMEBUFFER);oe.bindFramebuffer(D.READ_FRAMEBUFFER,_e);try{let Ge=M.textures[he],it=Ge.format,Ae=Ge.type;M.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+he);let et=Am(Ge);if(et.__formatReadable===!1){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(et.__typeReadable===!1){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}P>=0&&P<=M.width-O&&G>=0&&G<=M.height-k&&D.readPixels(P,G,O,k,ie.convert(it),ie.convert(Ae),ce)}finally{oe.bindFramebuffer(D.READ_FRAMEBUFFER,De)}}},this.readRenderTargetPixelsAsync=async function(M,P,G,O,k,ce,we,he=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _e=Be.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&we!==void 0&&(_e=_e[we]),Array.isArray(_e)&&(_e=_e[0]),_e)if(P>=0&&P<=M.width-O&&G>=0&&G<=M.height-k){let De=oe.getBoundFramebuffer(D.READ_FRAMEBUFFER);oe.bindFramebuffer(D.READ_FRAMEBUFFER,_e);let Ge=M.textures[he],it=Ge.format,Ae=Ge.type;M.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+he);let et=Am(Ge);if(et.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(et.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ft=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,Ft),D.bufferData(D.PIXEL_PACK_BUFFER,ce.byteLength,D.STREAM_READ),D.readPixels(P,G,O,k,ie.convert(it),ie.convert(Ae),0),D.bindBuffer(D.PIXEL_PACK_BUFFER,null),oe.bindFramebuffer(D.READ_FRAMEBUFFER,De);let Mt=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await V0(D,Mt,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,Ft),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,ce),D.bindBuffer(D.PIXEL_PACK_BUFFER,null),D.deleteBuffer(Ft),D.deleteSync(Mt),ce}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,P=null,G=0){let O=Math.pow(2,-G),k=Math.floor(M.image.width*O),ce=Math.floor(M.image.height*O),we=P!==null?P.x:0,he=P!==null?P.y:0;We.setTexture2D(M,0),oe.activeTexture(D.TEXTURE0),D.copyTexSubImage2D(D.TEXTURE_2D,G,0,0,we,he,k,ce),oe.unbindTexture()},this.copyTextureToTexture=function(M,P,G=null,O=null,k=0,ce=0){let we,he,_e,De,Ge,it,Ae,et,Ft,Mt=M.isCompressedTexture?M.mipmaps[ce]:M.image;if(G!==null)we=G.max.x-G.min.x,he=G.max.y-G.min.y,_e=G.isBox3?G.max.z-G.min.z:1,De=G.min.x,Ge=G.min.y,it=G.isBox3?G.min.z:0;else{let lt=Math.pow(2,-k);we=Math.floor(M.width*lt),he=Math.floor(M.height*lt),M.isDataArrayTexture?_e=Mt.depth:M.isData3DTexture?_e=Math.floor(Mt.depth*lt):_e=1,De=0,Ge=0,it=0}O!==null?(Ae=O.x,et=O.y,Ft=O.z):(Ae=0,et=0,Ft=0);let xt=ie.convert(P.format),dn=ie.convert(P.type),Te;P.isData3DTexture?(We.setTexture3D(P,0),Te=D.TEXTURE_3D):P.isDataArrayTexture||P.isCompressedArrayTexture?(We.setTexture2DArray(P,0),Te=D.TEXTURE_2D_ARRAY):(We.setTexture2D(P,0),Te=D.TEXTURE_2D),oe.activeTexture(D.TEXTURE0),oe.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,P.flipY),oe.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),oe.pixelStorei(D.UNPACK_ALIGNMENT,P.unpackAlignment);let Mn=oe.getParameter(D.UNPACK_ROW_LENGTH),ut=oe.getParameter(D.UNPACK_IMAGE_HEIGHT),gr=oe.getParameter(D.UNPACK_SKIP_PIXELS),fn=oe.getParameter(D.UNPACK_SKIP_ROWS),Pl=oe.getParameter(D.UNPACK_SKIP_IMAGES);oe.pixelStorei(D.UNPACK_ROW_LENGTH,Mt.width),oe.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Mt.height),oe.pixelStorei(D.UNPACK_SKIP_PIXELS,De),oe.pixelStorei(D.UNPACK_SKIP_ROWS,Ge),oe.pixelStorei(D.UNPACK_SKIP_IMAGES,it);let Us=M.isDataArrayTexture||M.isData3DTexture,_r=P.isDataArrayTexture||P.isData3DTexture;if(M.isDepthTexture){let lt=Be.get(M),rn=Be.get(P),_i=Be.get(lt.__renderTarget),bt=Be.get(rn.__renderTarget);oe.bindFramebuffer(D.READ_FRAMEBUFFER,_i.__webglFramebuffer),oe.bindFramebuffer(D.DRAW_FRAMEBUFFER,bt.__webglFramebuffer);for(let Kt=0;Kt<_e;Kt++)Us&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Be.get(M).__webglTexture,k,it+Kt),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Be.get(P).__webglTexture,ce,Ft+Kt)),D.blitFramebuffer(De,Ge,De+we,Ge+he,Ae,et,Ae+we,et+he,D.DEPTH_BUFFER_BIT,D.NEAREST);oe.bindFramebuffer(D.READ_FRAMEBUFFER,null),oe.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(k!==0||M.isRenderTargetTexture||Be.has(M)){let lt=Be.get(M),rn=Be.get(P);oe.bindFramebuffer(D.READ_FRAMEBUFFER,B),oe.bindFramebuffer(D.DRAW_FRAMEBUFFER,H);for(let _i=0;_i<_e;_i++)Us?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,lt.__webglTexture,k,it+_i):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,lt.__webglTexture,k),_r?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,rn.__webglTexture,ce,Ft+_i):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,rn.__webglTexture,ce),k!==0?D.blitFramebuffer(De,Ge,De+we,Ge+he,Ae,et,Ae+we,et+he,D.COLOR_BUFFER_BIT,D.NEAREST):_r?D.copyTexSubImage3D(Te,ce,Ae,et,Ft+_i,De,Ge,we,he):D.copyTexSubImage2D(Te,ce,Ae,et,De,Ge,we,he);oe.bindFramebuffer(D.READ_FRAMEBUFFER,null),oe.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else _r?M.isDataTexture||M.isData3DTexture?D.texSubImage3D(Te,ce,Ae,et,Ft,we,he,_e,xt,dn,Mt.data):P.isCompressedArrayTexture?D.compressedTexSubImage3D(Te,ce,Ae,et,Ft,Mt.width,Mt.height,_e,xt,Mt.data):D.texSubImage3D(Te,ce,Ae,et,Ft,we,he,_e,xt,dn,Mt):M.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,ce,Ae,et,we,he,xt,dn,Mt.data):M.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,ce,Ae,et,Mt.width,Mt.height,xt,Mt.data):D.texSubImage2D(D.TEXTURE_2D,ce,Ae,et,we,he,xt,dn,Mt);oe.pixelStorei(D.UNPACK_ROW_LENGTH,Mn),oe.pixelStorei(D.UNPACK_IMAGE_HEIGHT,ut),oe.pixelStorei(D.UNPACK_SKIP_PIXELS,gr),oe.pixelStorei(D.UNPACK_SKIP_ROWS,fn),oe.pixelStorei(D.UNPACK_SKIP_IMAGES,Pl),ce===0&&P.generateMipmaps===!0&&P.mipmapsAutoUpdate===!0&&D.generateMipmap(Te),oe.unbindTexture()},this.initRenderTarget=function(M){Be.get(M).__webglFramebuffer===void 0&&We.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?We.setTextureCube(M,0):M.isData3DTexture?We.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?We.setTexture2DArray(M,0):We.setTexture2D(M,0),oe.unbindTexture()},this.resetState=function(){j=0,V=0,Z=null,oe.reset(),ue.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ri}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let n=this.getContext();n.drawingBufferColorSpace=st._getDrawingBufferColorSpace(e),n.unpackColorSpace=st._getUnpackColorSpace()}};var vn=t=>new wa({color:t}),Nh=class{constructor(e){let n=this.r=new Ph({canvas:e,antialias:!0,powerPreference:"high-performance"}),i=/Android|iPhone|iPad/i.test(navigator.userAgent);n.setPixelRatio(i?1:Math.min(devicePixelRatio,1.5)),n.shadowMap.enabled=!i;let s=this.s=new bo;s.background=new je(10473714),s.fog=new So(10473714,45,110),this.c=new Sn(50,1,.1,150),s.add(new Oo(16777215,7311224,2.1));let r=new zo(16773853,2.2);r.position.set(-9,20,8),r.castShadow=!0,Object.assign(r.shadow.camera,{left:-11,right:11,top:17,bottom:-17,far:50}),r.shadow.mapSize.set(2048,2048),s.add(r);let a=(x,m,b,C)=>{let R=new dt(new vs(x,m),vn(b));return R.rotation.x=-Math.PI/2,R.position.y=C,R.receiveShadow=!0,s.add(R),R};a(140,140,5212763,-.02),a(20,38,3112283,-.01),a(10.97,11.885*2,2779312,0);let o=(x,m,b,C)=>{let R=new dt(new vs(b,C),new Tn({color:16777215}));R.rotation.x=-Math.PI/2,R.position.set(x,.012,m),s.add(R)};for(let x of[-1,1])o(x*4.115,0,.07,11.885*2),o(x*5.485,0,.07,11.885*2),o(0,x*11.885,10.97,.1),o(0,x*6.4,4.115*2,.07),o(0,x*(11.885-.1),.07,.2);o(0,0,.07,12.8);let l=document.createElement("canvas");l.width=l.height=32;let c=l.getContext("2d");c.strokeStyle="#111a",c.lineWidth=3,c.strokeRect(0,0,32,32);let h=new Po(l);h.wrapS=h.wrapT=_a,h.repeat.set(160,12);let u=new dt(new vs(12.8,.9),new Tn({map:h,transparent:!0,side:Dn}));u.position.y=.45,s.add(u);let d=new dt(new Ln(12.8,.07,.03),new Tn({color:16777215}));d.position.y=.91,s.add(d);for(let x of[-1,1]){let m=new dt(new Xs(.05,.05,1.07),vn(3355443));m.position.set(x*6.4,.53,0),s.add(m)}let p=(x,m,b,C)=>{let R=new dt(new Ln(x,1.5,.2),vn(1920827));R.position.set(m,.75,b),R.rotation.y=C,s.add(R)};p(21,0,-19,0),p(42,-10.5,1,Math.PI/2),p(42,10.5,1,Math.PI/2);let _=1100,v=new Co(new xs(.24,6,5),vn(16777215),_),f=new gn,g=new je,S=(x,m,b,C,R)=>{let N=new dt(new Ln(x,.7,1),vn(4017249));N.position.set(m,1+R*.7,b),N.rotation.y=C,s.add(N)};for(let x=0;x<6;x++)S(24,0,-20.5-x,0,x),S(40,-11.8-x,0,Math.PI/2,x),S(40,11.8+x,0,Math.PI/2,x);for(let x=0;x<_;x++){let m=Math.floor(Math.random()*6),b=x%3,C=1.65+m*.7;b===0?f.position.set((Math.random()-.5)*23,C,-20.5-m):f.position.set((b===1?-1:1)*(11.8+m),C,(Math.random()-.5)*38),f.updateMatrix(),v.setMatrixAt(x,f.matrix),v.setColorAt(x,g.setHSL(.58+Math.random()*.1,.25,.16+Math.random()*.2))}s.add(v),this.balle=new dt(new xs(.075,16,12),new wa({color:14876475,emissive:7833600})),this.balle.castShadow=!0,s.add(this.balle),this.ombre=new dt(new Sa(.1,20),new Tn({color:0,transparent:!0,opacity:.45})),this.ombre.rotation.x=-Math.PI/2,s.add(this.ombre),this.fil=new dt(new Ln(.018,1,.018),new Tn({color:16777215,transparent:!0,opacity:.55})),this.fil.visible=!1,s.add(this.fil),this.trace=[];for(let x=0;x<10;x++){let m=new dt(this.balle.geometry,new Tn({color:15990682,transparent:!0,opacity:.3*(1-x/10)}));m.scale.setScalar(1-x*.07),s.add(m),this.trace.push(m)}let A=(x,m,b)=>{let C=new dt(new ba(x,m,40),new Tn({color:b,transparent:!0,opacity:.85,side:Dn,depthTest:!1}));return s.add(C),C};this.cible=A(.13,.16,16777215),this.cercle=A(.96,1,16765471),this.sol=new dt(new ba(.2,.32,36),new Tn({color:16747039,transparent:!0,opacity:.95})),this.sol.rotation.x=-Math.PI/2,this.sol.position.y=.02,s.add(this.sol);let w=this.robot=new Xn,T=(x,m,b,C,R)=>{let N=new dt(x,m);return N.position.set(b,C,R),N.castShadow=!0,w.add(N),N};T(new Ln(.75,.75,.6),vn(15922423),0,.55,0),T(new Ln(.95,.3,.75),vn(13774639),0,1.35,-.15),T(new Xs(.13,.16,.55,18),vn(2239290),0,1,.35).rotation.x=Math.PI/2;for(let x of[-1,1])T(new Xs(.17,.17,.1,18),vn(2236962),x*.42,.17,0).rotation.z=Math.PI/2;this.lampe=T(new xs(.11,14,10),new Tn({color:6710886}),0,1.65,0),w.scale.setScalar(1.35),w.position.z=lo-.9,s.add(w),this.adv=this.perso(),s.add(this.adv.g),this.raq=this.raquette(13774639),s.add(this.raq),this.elan=-9,this.elanS=1,this.advCoup=-9,this.camX=0,this.taille()}raquette(e){let n=new Xn,i=vn(e),s=new dt(new No(.14,.014,8,28),i);s.scale.y=1.25,s.position.y=.48;let r=new dt(new Sa(.135,24),new Tn({color:16777215,transparent:!0,opacity:.35,side:Dn}));r.scale.y=1.25,r.position.y=.48;let a=new dt(new Xs(.018,.02,.32),vn(2236962));return a.position.y=.15,n.add(s,r,a),n}perso(){let e=new Xn,n=vn(13208931),i=vn(15755805),s=vn(2240586),r=(h,u,d,p,_,v=e)=>{let f=new dt(h,u);return f.position.set(d,p,_),f.castShadow=!0,v.add(f),f};r(new Ws(.19,.4,6,14),i,0,1.22,0),r(new Ws(.17,.12,6,14),s,0,.88,0),r(new xs(.125,18,14),n,0,1.72,0),r(new xs(.13,18,10,0,7,0,1.5),vn(16777215),0,1.75,0);let a=h=>{let u=new Xn;return u.position.set(h,.85,0),e.add(u),r(new Ws(.07,.62,4,10),n,0,-.38,0,u),r(new Ln(.11,.09,.27),vn(16777215),0,-.79,.05,u),u},o=h=>{let u=new Xn;return u.position.set(h,1.45,0),e.add(u),r(new Ws(.05,.48,4,10),n,0,-.28,0,u),u},l={g:e,jg:a(-.1),jd:a(.1),bg:o(.25),bd:o(-.25)},c=this.raquette(1925074);return c.position.y=-.55,c.rotation.x=Math.PI,l.bd.add(c),e.scale.setScalar(1.2),l}taille(){let e=innerWidth,n=innerHeight;this.r.setSize(e,n,!1),this.c.aspect=e/n,this.c.fov=e>n?50:75,this.c.updateProjectionMatrix()}image(e,n,i,s){let r=e?e.xJ:0;this.camX+=((e?.mode==="robot"?0:r*.85)-this.camX)*Math.min(1,i*7),this.c.position.set(this.camX,1.95,14.1),this.c.lookAt(this.camX*.55,.75,-2);let a=e?.mode==="robot";this.robot.visible=a,this.adv.g.visible=!a,a&&this.lampe.material.color.set(e.phase==="attente"&&e.tPhase-n<.8?2351196:6710886);let o=e?.balle,l=!!o;if(this.balle.visible=this.ombre.visible=l,l){let C=o.pos(n);if(this.balle.position.copy(C),a){let R=e.phase==="versJoueur"?Math.max(0,Math.min(1.1,(n-o.t0-o.T)/(e.tc-o.t0-o.T))):0;this.balle.scale.setScalar(1.5+Math.max(0,7.4-C.z)*.13+R*1.4)}else this.balle.scale.setScalar(1);this.fil.visible=a&&C.y>.15,this.fil.position.set(C.x,C.y/2,C.z),this.fil.scale.y=C.y,this.ombre.position.set(C.x,.02,C.z),this.ombre.scale.setScalar(1+C.y*.5),this.trace.forEach((R,N)=>{let F=n-(N+1)*.014;R.visible=F>o.t0,R.visible&&R.position.copy(o.pos(F))})}else this.fil.visible=!1,this.trace.forEach(C=>C.visible=!1);let c=l&&e.phase==="versJoueur"&&e.N.aide&&n<e.tc;if(this.cible.visible=this.cercle.visible=c,c){let C=e.contact,R=Math.max(0,e.tc-n);this.cible.position.set(C.x,C.y,11.3),this.cercle.position.copy(this.cible.position),this.cercle.visible=R<1.1,this.cercle.scale.setScalar(.16+R*.5)}if(c&&a){let C=n>=o.t0+o.T,R=Math.max(0,e.tc-n)/(e.tc-o.t0-o.T);this.cible.visible=this.cercle.visible=C,this.cercle.scale.setScalar(.17+R*.45)}this.sol.visible=c&&a&&n<o.t0+o.T,this.sol.visible&&this.sol.position.set(o.bx,.02,o.bz),c&&this.cercle.material.color.set(a&&e.tc-n<.13?3137643:16765471);let h=this.adv,u=e?e.adv.x:0,d=(u-(this.ax??u))/Math.max(i,.001);this.ax=u,h.g.position.set(u,0,-11.6-.3);let p=Math.min(1,Math.abs(d)/2.5),_=Math.sin(n*13)*.8*p;h.jg.rotation.x=_,h.jd.rotation.x=-_,h.g.rotation.y=Math.max(-.7,Math.min(.7,d*.2)),h.g.position.y=p<.1?Math.abs(Math.sin(n*5))*.04:0;let v=(n-this.advCoup)/.4,f=e?.phase==="versAdv"?Math.max(0,1-Math.max(0,e.tc-n)/.6):0;h.bd.rotation.set(-.5,0,-.5-f*.9),h.bg.rotation.set(-.7,0,.35),v<1&&h.bd.rotation.set(-1.5*Math.sin(v*Math.PI)-.5,0,-1.4+v*2.2);let g=this.main||{mx:.5*s,my:-.6},S=g.mx,A=g.my,w=(n-this.elan)/.28;!this.main&&w>=0&&w<1&&(S=this.elanS*(1.4-2.6*w),A=-.7+w*.9);let T=this.raq,x=Math.min(1,i*25);T.position.x+=(r+S*.55-T.position.x)*x,T.position.y+=(Math.max(.3,1.35+A*.5)-T.position.y)*x,T.position.z=11.3+.1;let m=this.main&&this.dir,b=m?-Math.atan2(m.x,m.y):-Math.atan2(S,1.1+Math.max(-.6,A));T.rotation.z+=Math.atan2(Math.sin(b-T.rotation.z),Math.cos(b-T.rotation.z))*x,this.r.render(this.s,this.c)}};var Ga=typeof self<"u"?self:{};function Y_(t,e){e:{for(var n=["CLOSURE_FLAGS"],i=Ga,s=0;s<n.length;s++)if((i=i[n[s]])==null){n=null;break e}n=i}return(t=n&&n[t])!=null?t:e}function Et(t,e){t=t.split(".");for(var n,i=Ga;t.length&&(n=t.shift());)t.length||e===void 0?i=i[n]&&i[n]!==Object.prototype[n]?i[n]:i[n]={}:i[n]=e}function Cr(){throw Error("Invalid UTF8")}function Rg(t,e){return e=String.fromCharCode.apply(null,e),t==null?e:t+e}var Sf,_3,Fh=void 0,v3=typeof TextDecoder<"u",x3=typeof TextEncoder<"u";function j_(t){if(x3)t=(_3||=new TextEncoder).encode(t);else{let n=0,i=new Uint8Array(3*t.length);for(let s=0;s<t.length;s++){var e=t.charCodeAt(s);if(e<128)i[n++]=e;else{if(e<2048)i[n++]=e>>6|192;else{if(e>=55296&&e<=57343){if(e<=56319&&s<t.length){let r=t.charCodeAt(++s);if(r>=56320&&r<=57343){e=1024*(e-55296)+r-56320+65536,i[n++]=e>>18|240,i[n++]=e>>12&63|128,i[n++]=e>>6&63|128,i[n++]=63&e|128;continue}s--}e=65533}i[n++]=e>>12|224,i[n++]=e>>6&63|128}i[n++]=63&e|128}}t=n===i.length?i:i.subarray(0,n)}return t}var Cg=Y_(748402147,!0),y3=Y_(1904398745,!1);function Ig(){var t=Ga.navigator;return t&&(t=t.userAgent)?t:""}function gu(t){return gu[" "](t),t}gu[" "]=function(){};var J_={},al=null;function M3(t){var e=t.length,n=3*e/4;n%3?n=Math.floor(n):"=.".indexOf(t[e-1])!=-1&&(n="=.".indexOf(t[e-2])!=-1?n-2:n-1);var i=new Uint8Array(n),s=0;return(function(r,a){function o(c){for(;l<r.length;){let h=r.charAt(l++),u=al[h];if(u!=null)return u;if(!/^[\s\xa0]*$/.test(h))throw Error("Unknown base64 encoding at char: "+h)}return c}Z_();for(var l=0;;){let c=o(-1),h=o(0),u=o(64),d=o(64);if(d===64&&c===-1)break;a(c<<2|h>>4),u!=64&&(a(h<<4&240|u>>2),d!=64&&a(u<<6&192|d))}})(t,function(r){i[s++]=r}),s!==n?i.subarray(0,s):i}function Z_(){if(!al){al={};var t="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".split(""),e=["+/=","+/","-_=","-_.","-_"];for(let n=0;n<5;n++){let i=t.concat(e[n].split(""));J_[n]=i;for(let s=0;s<i.length;s++){let r=i[s];al[r]===void 0&&(al[r]=s)}}}}var S3=typeof Uint8Array<"u",K_=!(Ig().indexOf("Trident")!=-1||Ig().indexOf("MSIE")!=-1)&&typeof btoa=="function",Pg=/[-_.]/g,b3={"-":"+",_:"/",".":"="};function w3(t){return b3[t]||""}function Q_(t){if(!K_)return M3(t);t=Pg.test(t)?t.replace(Pg,w3):t,t=atob(t);var e=new Uint8Array(t.length);for(let n=0;n<t.length;n++)e[n]=t.charCodeAt(n);return e}function ip(t){return S3&&t!=null&&t instanceof Uint8Array}var Va={};function sp(t){ev(Va);var e=t.h;return(e=e==null||ip(e)?e:typeof e=="string"?Q_(e):null)==null?e:t.h=e}var T3,Qi=class{j(){return new Uint8Array(sp(this)||0)}constructor(t,e){if(ev(e),this.h=t,t!=null&&t.length===0)throw Error("ByteString should be constructed with non-empty values")}};function Br(){return T3||=new Qi(null,Va)}function ev(t){if(t!==Va)throw Error("illegal external caller")}function tv(t,e){t.__closure__error__context__984382||(t.__closure__error__context__984382={}),t.__closure__error__context__984382.severity=e}var E3=void 0;function dl(t){return tv(t=Error(t),"warning"),t}function Ha(t,e){if(t!=null){var n=E3??={},i=n[t]||0;i>=e||(n[t]=i+1,tv(t=Error(),"incident"),(function(s){Ga.setTimeout(()=>{throw s},0)})(t))}}function Vr(){return typeof BigInt=="function"}var Ja=typeof Symbol=="function"&&typeof Symbol()=="symbol";function Ls(t,e,n=!1){return typeof Symbol=="function"&&typeof Symbol()=="symbol"?n&&Symbol.for&&t?Symbol.for(t):t!=null?Symbol(t):Symbol():e}var nr,A3=Ls("jas",void 0,!0),Lg=Ls(void 0,"0di"),tl=Ls(void 0,"1oa"),es=Ls(void 0,Symbol()),R3=Ls(void 0,"0ub"),C3=Ls(void 0,"0ubs"),Lf=Ls(void 0,"0ubsb"),I3=Ls(void 0,"0actk"),nv=Ls("m_m","Oa",!0),iv={Fa:{value:0,configurable:!0,writable:!0,enumerable:!1}},sv=Object.defineProperties,Ee=Ja?A3:"Fa",Dg=[];function _l(t,e){Ja||Ee in t||sv(t,iv),t[Ee]|=e}function Yt(t,e){Ja||Ee in t||sv(t,iv),t[Ee]=e}function Za(t){return _l(t,34),t}function fl(t){return _l(t,8192),t}function rp(t,e){return 2&e&&(t|=2),1|t}Yt(Dg,7),nr=Object.freeze(Dg);var rv={};function Wa(t){return t!=null&&t[nv]===rv}function Rn(t,e){return e===void 0?t.j!==kr&&!!(2&t.B[Ee]):!!(2&e)&&t.j!==kr}var kr={};function _u(t,e){if(t!=null){if(typeof t=="string")t=t?new Qi(t,Va):Br();else if(!(t instanceof Qi))if(ip(t))t=t.length?new Qi(new Uint8Array(t),Va):Br();else{if(!e)throw Error();t=void 0}}return t}var Yh=class{constructor(e,n,i){this.h=e,this.j=n,this.i=i}next(){var e=this.h.next();return e.done||(e.value=this.j.call(this.i,e.value)),e}[Symbol.iterator](){return this}};function av(t,e,n){var i,s=128&e?0:-1,r=t.length;(i=!!r)&&(i=(i=t[r-1])!=null&&typeof i=="object"&&i.constructor===Object);var a=r+(i?-1:0);for(e=128&e?1:0;e<a;e++)n(e-s,t[e]);if(i){t=t[r-1];for(let o in t)!isNaN(o)&&n(+o,t[o])}}Object.freeze({});var P3={};function ir(t){return 128&t?P3:void 0}function vu(t){return t.Na=!0,t}var L3=vu(t=>typeof t=="number"),Ng=vu(t=>typeof t=="string"),D3=vu(t=>typeof t=="boolean"),xu=typeof Ga.BigInt=="function"&&typeof Ga.BigInt(0)=="bigint";function Ot(t){var e=t;if(Ng(e)){if(!/^\s*(?:-?[1-9]\d*|0)?\s*$/.test(e))throw Error(String(e))}else if(L3(e)&&!Number.isSafeInteger(e))throw Error(String(e));return xu?BigInt(t):t=D3(t)?t?"1":"0":Ng(t)?t.trim()||"0":String(t)}var Df=vu(t=>xu?t>=F3&&t<=O3:t[0]==="-"?Fg(t,N3):Fg(t,U3)),N3=Number.MIN_SAFE_INTEGER.toString(),F3=xu?BigInt(Number.MIN_SAFE_INTEGER):void 0,U3=Number.MAX_SAFE_INTEGER.toString(),O3=xu?BigInt(Number.MAX_SAFE_INTEGER):void 0;function Fg(t,e){if(t.length>e.length)return!1;if(t.length<e.length||t===e)return!0;for(let n=0;n<t.length;n++){let i=t[n],s=e[n];if(i>s)return!1;if(i<s)return!0}}var ov,B3=typeof Uint8Array.prototype.slice=="function";function Hr(t,e,n){var i=t<0;i&&(t=0-t);var s=t>>>0;return t=(t-s)/4294967296>>>0,i?op(s,t,e,n):e.call(n,s,t)}function ap(t){var e=ov||=new DataView(new ArrayBuffer(8));return e.setFloat32(0,+t,!0),e.getUint32(0,!0)}function lv(t,e){var n=4294967296*e+(t>>>0);return Number.isSafeInteger(n)?n:zr(t,e)}function k3(t,e){return Ot(Vr()?BigInt.asUintN(64,(BigInt(e>>>0)<<BigInt(32))+BigInt(t>>>0)):zr(t,e))}function z3(t,e){var n=2147483648&e;return n&&(e=~e>>>0,(t=1+~t>>>0)==0&&(e=e+1>>>0)),typeof(t=lv(t,e))=="number"?n?-t:t:n?"-"+t:t}function cv(t,e){return Vr()?Ot(BigInt.asIntN(64,(BigInt.asUintN(32,BigInt(e))<<BigInt(32))+BigInt.asUintN(32,BigInt(t)))):Ot(yu(t,e))}function zr(t,e){if(t>>>=0,(e>>>=0)<=2097151)var n=""+(4294967296*e+t);else Vr()?n=""+(BigInt(e)<<BigInt(32)|BigInt(t)):(t=(16777215&t)+6777216*(n=16777215&(t>>>24|e<<8))+6710656*(e=e>>16&65535),n+=8147497*e,e*=2,t>=1e7&&(n+=t/1e7>>>0,t%=1e7),n>=1e7&&(e+=n/1e7>>>0,n%=1e7),n=e+Ug(n)+Ug(t));return n}function Ug(t){return t=String(t),"0000000".slice(t.length)+t}function yu(t,e){return 2147483648&e?Vr()?""+(BigInt(0|e)<<BigInt(32)|BigInt(t>>>0)):"-"+op(t,e,zr):zr(t,e)}function Wr(t,e,n){if(t.length<16)return Hr(Number(t),e,n);if(Vr())return t=BigInt(t),e.call(n,Number(t&BigInt(4294967295))>>>0,Number(t>>BigInt(32)&BigInt(4294967295)));var i=+(t[0]==="-"),s=0,r=0,a=t.length;for(let o=0+i,l=(a-i)%6+i;l<=a;o=l,l+=6)r*=1e6,(s=1e6*s+Number(t.slice(o,l)))>=4294967296&&(r+=Math.trunc(s/4294967296),s>>>=0),r>>>=0;return i?op(s,r,e,n):e.call(n,s,r)}function op(t,e,n,i){return e=~e,t?t=1+~t:e+=1,n.call(i,t>>>0,e>>>0)}function Ai(t){return Array.prototype.slice.call(t)}function hv(t){return(function(e,n=`unexpected value ${e}!`){throw Error(n)})(t,"Unknown format requested type for int64")}var Lr=typeof BigInt=="function"?BigInt.asIntN:void 0,ol=typeof BigInt=="function"?BigInt.asUintN:void 0,Ri=Number.isSafeInteger,vl=Number.isFinite,sr=Math.trunc,G3=Ot(0);function Nf(t){if(typeof t!="number")throw Error(`Value of float/double field must be a number, found ${typeof t}: ${t}`);return t}function Jn(t){return t==null||typeof t=="number"?t:t==="NaN"||t==="Infinity"||t==="-Infinity"?Number(t):void 0}function jh(t){if(t!=null&&typeof t!="boolean"){var e=typeof t;throw Error(`Expected boolean but got ${e!="object"?e:t?Array.isArray(t)?"array":e:"null"}: ${t}`)}return t}var V3=/^-?([1-9][0-9]*|0)(\.[0-9]+)?$/;function Ka(t){switch(typeof t){case"bigint":return!0;case"number":return vl(t);case"string":return V3.test(t);default:return!1}}function Cs(t){if(t!=null){if(!vl(t))throw dl("enum");t|=0}return t}function Xr(t){if(t==null)return t;if(typeof t=="string"&&t)t=+t;else if(typeof t!="number")return;return vl(t)?0|t:void 0}function uv(t){if(t==null)return t;if(typeof t=="string"&&t)t=+t;else if(typeof t!="number")return;return vl(t)?t>>>0:void 0}function dv(t,e){if(e??=1024,!Ka(t))throw dl("int64");var n=typeof t;switch(e){case 512:switch(n){case"string":return Jh(t);case"bigint":return String(Lr(64,t));default:return Ff(t)}case 1024:switch(n){case"string":return gv(t);case"bigint":return Ot(Lr(64,t));default:return Ot(Ri(t)?t:Ff(t))}case 0:switch(n){case"string":return Jh(t);case"bigint":return Ot(Lr(64,t));default:return lp(t)}default:return hv(e)}}function bf(t){return t==null?t:dv(t)}function fv(t){if(t[0]==="-")return!1;var e=t.length;return e<20||e===20&&t<="18446744073709551615"}function pv(t){var e=t.length;return t[0]==="-"?e<20||e===20&&t<="-9223372036854775808":e<19||e===19&&t<="9223372036854775807"}function lp(t){return t=sr(t),Ri(t)?t:Hr(t,z3)}function mv(t){return(t=sr(t))>=0&&Ri(t)?t:Hr(t,lv)}function Ff(t){return t=sr(t),Ri(t)?String(t):Hr(t,yu)}function Og(t){return(t=sr(t))>=0&&Ri(t)?String(t):Hr(t,zr)}function Jh(t){var e=sr(Number(t));return Ri(e)?String(e):((e=t.indexOf("."))!==-1&&(t=t.substring(0,e)),pv(t)?t:Wr(t,yu))}function gv(t){var e=sr(Number(t));return Ri(e)?Ot(e):((e=t.indexOf("."))!==-1&&(t=t.substring(0,e)),Vr()?Ot(Lr(64,BigInt(t))):Ot(pv(t)?t:Wr(t,yu)))}function Uf(t){var e=sr(Number(t));return Ri(e)&&e>=0?String(e):((e=t.indexOf("."))!==-1&&(t=t.substring(0,e)),fv(t)?t:Wr(t,zr))}function Zh(t){var e=typeof t;return t==null?t:e==="bigint"?Ot(Lr(64,t)):Ka(t)?e==="string"?gv(t):Ot(Ri(t)?t:Ff(t)):void 0}function cp(t){if(t==null)return t;var e=typeof t;if(e==="bigint")return Ot(Lr(64,t));if(Ka(t)){if(e==="string")return Jh(t);if(e==="number")return lp(t)}}function _v(t){if(t==null||typeof t=="string"||t instanceof Qi)return t}function vv(t){if(typeof t!="string")throw Error();return t}function Es(t){if(t!=null&&typeof t!="string")throw Error();return t}function hn(t){return t==null||typeof t=="string"?t:void 0}function hp(t,e,n,i){return Wa(t)?t:Array.isArray(t)?((i=(n=0|t[Ee])|32&i|2&i)!==n&&Yt(t,i),new e(t)):(n?2&i?((t=e[Lg])||(Za((t=new e).B),t=e[Lg]=t),e=t):e=new e:e=void 0,e)}function H3(t,e,n){return e?dv(t,1024):Zh(t)??(n?G3:void 0)}function W3(t){return t}var X3={},$3=(function(){try{return gu(new class extends Map{constructor(){super()}}),!1}catch{return!0}})(),cl=class{constructor(){this.h=new Map}get(e){return this.h.get(e)}set(e,n){return this.h.set(e,n),this.size=this.h.size,this}delete(e){return e=this.h.delete(e),this.size=this.h.size,e}clear(){this.h.clear(),this.size=this.h.size}has(e){return this.h.has(e)}entries(){return this.h.entries()}keys(){return this.h.keys()}values(){return this.h.values()}forEach(e,n){return this.h.forEach(e,n)}[Symbol.iterator](){return this.entries()}},q3=$3?(Object.setPrototypeOf(cl.prototype,Map.prototype),Object.defineProperties(cl.prototype,{size:{value:0,configurable:!0,enumerable:!0,writable:!0}}),cl):class extends Map{constructor(){super()}};function Bg(t){return t}function wf(t){if(2&t.N)throw Error("Cannot mutate an immutable Map")}var Y3,Is=class extends q3{constructor(t,e,n=Bg,i=Bg){super(),this.N=0|t[Ee],this.P=e,this.aa=n,this.pa=this.P?j3:i;for(let s=0;s<t.length;s++){let r=t[s],a=n(r[0],!1,!0),o=r[1];e?o===void 0&&(o=null):o=i(r[1],!1,!0,void 0,void 0,this.N),super.set(a,o)}}da(t){return fl(Array.from(super.entries(),t))}clear(){wf(this),super.clear()}delete(t){return wf(this),super.delete(this.aa(t,!0,!1))}entries(){if(this.P){var t=super.keys();t=new Yh(t,J3,this)}else t=super.entries();return t}values(){if(this.P){var t=super.keys();t=new Yh(t,Is.prototype.get,this)}else t=super.values();return t}forEach(t,e){this.P?super.forEach((n,i,s)=>{t.call(e,s.get(i),i,s)}):super.forEach(t,e)}set(t,e){return wf(this),(t=this.aa(t,!0,!1))==null?this:e==null?(super.delete(t),this):super.set(t,this.pa(e,!0,!0,this.P,!1,this.N))}Ka(t){var e=this.aa(t[0],!1,!0);t=t[1],t=this.P?t===void 0?null:t:this.pa(t,!1,!0,void 0,!1,this.N),super.set(e,t)}has(t){return super.has(this.aa(t,!1,!1))}get(t){t=this.aa(t,!1,!1);var e=super.get(t);if(e!==void 0){var n=this.P;return n?((n=this.pa(e,!1,!0,n,this.Da,this.N))!==e&&super.set(t,n),n):e}}[Symbol.iterator](){return this.entries()}};function j3(t,e,n,i,s,r){return t=hp(t,i,n,r),s&&(t=dp(t)),t}function J3(t){return[t,this.get(t)]}function kg(){return Y3||=new Is(Za([]),void 0,void 0,void 0,X3)}function Mu(t){return es?t[es]:void 0}function Kh(t,e){for(let n in t)!isNaN(n)&&e(t,+n,t[n])}Is.prototype.toJSON=void 0;var Z3,K3,Q3,Of=class{};function ew(t,e){e<100||Ha(C3,1)}function Su(t,e,n,i){var s=i!==void 0;i=!!i;var r,a=es;!s&&Ja&&a&&(r=t[a])&&Kh(r,ew),a=[];var o=t.length;r=4294967295;var l=!1,c=!!(64&e),h=c?128&e?0:-1:void 0;if(!(1&e)){var u=o&&t[o-1];u!=null&&typeof u=="object"&&u.constructor===Object?r=--o:u=void 0,!c||128&e||s||(l=!0,r=(Z3??W3)(r-h,h,t,u,void 0)+h)}e=void 0;for(var d=0;d<o;d++){let p=t[d];if(p!=null&&(p=n(p,i))!=null)if(c&&d>=r){let _=d-h;(e??={})[_]=p}else a[d]=p}if(u)for(let p in u){if((o=u[p])==null||(o=n(o,i))==null)continue;let _;d=+p,c&&!Number.isNaN(d)&&(_=d+h)<r?a[_]=o:(e??={})[p]=o}return e&&(l?a.push(e):a[r]=e),s&&(n=es)&&(t=Mu(t))&&t instanceof Of&&(a[n]=(function(p){var _=new Of;return Kh(p,(v,f,g)=>{_[f]=Ai(g)}),_.h=p.h,_})(t)),a}function tw(t){return t[0]=pl(t[0]),t[1]=pl(t[1]),t}function pl(t){switch(typeof t){case"number":return Number.isFinite(t)?t:""+t;case"bigint":return Df(t)?Number(t):""+t;case"boolean":return t?1:0;case"object":if(Array.isArray(t)){var e=0|t[Ee];return t.length===0&&1&e?void 0:Su(t,e,pl)}if(Wa(t))return xv(t);if(t instanceof Qi){if((e=t.h)==null)t="";else if(typeof e=="string")t=e;else{if(K_){for(var n="",i=0,s=e.length-10240;i<s;)n+=String.fromCharCode.apply(null,e.subarray(i,i+=10240));n+=String.fromCharCode.apply(null,i?e.subarray(i):e),e=btoa(n)}else{n===void 0&&(n=0),Z_(),n=J_[n],i=Array(Math.floor(e.length/3)),s=n[64]||"";let c=0,h=0;for(;c<e.length-2;c+=3){var r=e[c],a=e[c+1],o=e[c+2],l=n[r>>2];r=n[(3&r)<<4|a>>4],a=n[(15&a)<<2|o>>6],o=n[63&o],i[h++]=l+r+a+o}switch(l=0,o=s,e.length-c){case 2:o=n[(15&(l=e[c+1]))<<2]||s;case 1:e=e[c],i[h]=n[e>>2]+n[(3&e)<<4|l>>4]+o+s}e=i.join("")}t=t.h=e}return t}return t instanceof Is?t=t.size!==0?t.da(tw):void 0:void 0}return t}function xv(t){return Su(t=t.B,0|t[Ee],pl)}function Dr(t,e){return yv(t,e[0],e[1])}function yv(t,e,n,i=0){if(t==null){var s=32;n?(t=[n],s|=128):t=[],e&&(s=-16760833&s|(1023&e)<<14)}else{if(!Array.isArray(t))throw Error("narr");if(s=0|t[Ee],Cg&&1&s)throw Error("rfarr");if(2048&s&&!(2&s)&&(function(){if(Cg)throw Error("carr");Ha(I3,5)})(),256&s)throw Error("farr");if(64&s)return(s|i)!==s&&Yt(t,s|i),t;if(n&&(s|=128,n!==t[0]))throw Error("mid");e:{s|=64;var r=(n=t).length;if(r){var a=r-1;let l=n[a];if(l!=null&&typeof l=="object"&&l.constructor===Object){if((a-=e=128&s?0:-1)>=1024)throw Error("pvtlmt");for(var o in l)(r=+o)<a&&(n[r+e]=l[o],delete l[o]);s=-16760833&s|(1023&a)<<14;break e}}if(e){if((o=Math.max(e,r-(128&s?0:-1)))>1024)throw Error("spvt");s=-16760833&s|(1023&o)<<14}}}return Yt(t,64|s|i),t}function nw(t,e){if(typeof t!="object")return t;if(Array.isArray(t)){var n=0|t[Ee];return t.length===0&&1&n?void 0:zg(t,n,e)}if(Wa(t))return Gg(t);if(t instanceof Is){if(2&(e=t.N))return t;if(!t.size)return;if(n=Za(t.da()),t.P)for(t=0;t<n.length;t++){let i=n[t],s=i[1];s=s==null||typeof s!="object"?void 0:Wa(s)?Gg(s):Array.isArray(s)?zg(s,0|s[Ee],!!(32&e)):void 0,i[1]=s}return n}return t instanceof Qi?t:void 0}function zg(t,e,n){return 2&e||(!n||4096&e||16&e?t=Qa(t,e,!1,n&&!(16&e)):(_l(t,34),4&e&&Object.freeze(t))),t}function up(t,e,n){return t=new t.constructor(e),n&&(t.j=kr),t.o=kr,t}function Gg(t){var e=t.B,n=0|e[Ee];return Rn(t,n)?t:fp(t,e,n)?up(t,e):Qa(e,n)}function Mv(t){var e=t.B,n=0|e[Ee];return fp(t,e,n)?up(t,e,!0):new t.constructor(Qa(e,n,!1))}function Qa(t,e,n,i){return i??=!!(34&e),t=Su(t,e,nw,i),i=32,n&&(i|=2),Yt(t,e=16769217&e|i),t}function dp(t){var e=t.B,n=0|e[Ee];return Rn(t,n)?fp(t,e,n)?up(t,e,!0):new t.constructor(Qa(e,n,!1)):t}function eo(t){if(t.j!==kr)return!1;var e=t.B;return _l(e=Qa(e,0|e[Ee]),2048),t.B=e,t.j=void 0,t.o=void 0,!0}function $r(t){if(!eo(t)&&Rn(t,0|t.B[Ee]))throw Error()}function rr(t,e){e===void 0&&(e=0|t[Ee]),32&e&&!(4096&e)&&Yt(t,4096|e)}function fp(t,e,n){return!!(2&n)||!(!(32&n)||4096&n)&&(Yt(e,2|n),t.j=kr,!0)}var Sv=Ot(0),Ks={};function Lt(t,e,n,i){if((e=ts(t.B,e,void 0,i))!==null||n&&t.o!==kr)return e}function ts(t,e,n,i){if(e===-1)return null;var s=e+(n?0:-1),r=t.length-1;if(!(r<1+(n?0:-1))){if(s>=r){var a=t[r];if(a!=null&&typeof a=="object"&&a.constructor===Object){n=a[e];var o=!0}else{if(s!==r)return;n=a}}else n=t[s];if(i&&n!=null){if((i=i(n))==null)return i;if(!Object.is(i,n))return o?a[e]=i:t[s]=i,i}return n}}function Xe(t,e,n,i){$r(t);var s=t.B;return qt(s,0|s[Ee],e,n,i),t}function qt(t,e,n,i,s){var r=n+(s?0:-1),a=t.length-1;if(a>=1+(s?0:-1)&&r>=a){let o=t[a];if(o!=null&&typeof o=="object"&&o.constructor===Object)return o[n]=i,e}return r<=a?(t[r]=i,e):(i!==void 0&&(n>=(a=(e??=0|t[Ee])>>14&1023||536870912)?i!=null&&(t[a+(s?0:-1)]={[n]:i}):t[r]=i),e)}function bv(t,e){return Wa(t=ts(t.B,e))||Array.isArray(t)}function wv(t,e,n){return bv(t,e=Rv(t,n)===e?e:-1)}function Ir(t,e,n,i,s){var r=t.B,a=0|r[Ee];i=i&&i!==4?i!==1&&(t?Rn(t,a):2&a)?1:i:4,s=!!s||i===3,i===2&&eo(t)&&(a=0|(r=t.B)[Ee]);var o=(t=pp(r,e))===nr?7:0|t[Ee],l=rp(o,a),c=!(4&l);if(c){let h=0,u=0;for(;h<t.length;h++){let d=n(t[h]);d!=null&&(t[u++]=d)}u<h&&(t.length=u),n=-513&l|4,l=n&=-1025,l&=-4097}return l!==o&&(Yt(t,l),2&l&&Object.freeze(t)),Tv(t,l,r,a,e,i,c,s)}function Tv(t,e,n,i,s,r,a,o){var l=e,c=Xa(e);return c&&r===2&&(t=Ai(t),l=0,e=Nr(e,i),i=qt(n,i,s,t),c=!1),c||(r===1||r===4&&(2&e||!(16&e)&&32&i)?((e|=!t.length||a&&!(4096&e)||32&i&&!(4096&e||16&e)?2:256)!==l&&Yt(t,e),Object.freeze(t)):(o||(e|=16),e!==l&&Yt(t,e))),2&e||!(4096&e||16&e)||rr(n,i),t}function pp(t,e,n){return t=ts(t,e,n),Array.isArray(t)?t:nr}function Xa(t){return!!(2&t)&&!!(4&t)||!!(256&t)}function Ev(t){return _u(t,!0)}function Av(t){t=Ai(t);for(let e=0;e<t.length;e++){let n=t[e]=Ai(t[e]);Array.isArray(n[1])&&(n[1]=Za(n[1]))}return fl(t)}function Ua(t,e,n,i){$r(t),qt(t=t.B,0|t[Ee],e,(i==="0"?Number(n)===0:n===i)?void 0:n)}function ar(t,e,n){if(2&e)throw Error();var i=ir(e),s=pp(t,n,i),r=s===nr?7:0|s[Ee],a=rp(r,e);return(2&a||Xa(a)||16&a)&&(a===r||Xa(a)||Yt(s,a),s=Ai(s),r=0,a=Nr(a,e),qt(t,e,n,s,i)),(a&=-1549)!==r&&Yt(s,a),s}function Rv(t,e){return gp(mp(t=t.B),t,void 0,e)}function mp(t){if(Ja)return t[tl]??(t[tl]=new Map);if(tl in t)return t[tl];var e=new Map;return Object.defineProperty(t,tl,{value:e}),e}function Cv(t,e,n,i,s){var r=mp(t),a=gp(r,t,e,n,s);return a!==i&&(a&&(e=qt(t,e,a,void 0,s)),r.set(n,i)),e}function gp(t,e,n,i,s){var r=t.get(i);if(r!=null)return r;r=0;for(let a=0;a<i.length;a++){let o=i[a];ts(e,o,s)!=null&&(r!==0&&(n=qt(e,n,r,void 0,s)),r=o)}return t.set(i,r),r}function _p(t,e,n){var i=0|t[Ee],s=ir(i),r=ts(t,n,s);if(Wa(r)){if(!Rn(r))return eo(r),r.B;var a=r.B}else Array.isArray(r)&&(a=r,2&i&&Za(a));if(a){let o=0|a[Ee];2&o&&(a=Qa(a,o))}return(a=Dr(a,e))!==r&&qt(t,i,n,a,s),a}function iw(t,e,n,i,s){var r=!1;if(i=(function(a,o,l,c){return ts(a,o,l,c)})(t,i,s,a=>{var o=hp(a,n,!1,e);return r=o!==a&&o!=null,o}),i!=null)return r&&!Rn(i)&&rr(t,e),i}function pt(t,e,n,i){var s=t.B,r=0|s[Ee];if((e=iw(s,r,e,n,i))==null)return e;if(!Rn(t,r=0|s[Ee])){let a=dp(e);a!==e&&(eo(t)&&(r=0|(s=t.B)[Ee]),rr(s,r=qt(s,r,n,e=a,i)))}return e}function Iv(t,e,n,i,s,r,a,o){r=r&&r!==4?r!==1&&(t?Rn(t,n):2&n)?1:r:4,a=!!a||r===3;var l=!!o&&!(t?Rn(t,n):2&n);(r===2||l)&&t&&eo(t)&&(n=0|(e=t.B)[Ee]);var c=(t=pp(e,s))===nr?7:0|t[Ee],h=rp(c,n);if(o=!(4&h)){var u=t,d=n;let p=!!(2&h);p&&(d|=2);let _=!p,v=!0,f=0,g=0;for(;f<u.length;f++){let S=hp(u[f],i,!1,d);if(S instanceof i){if(!p){let A=Rn(S);_&&=!A,v&&=A}u[g++]=S}}g<f&&(u.length=g),h|=4,h=v?-4097&h:4096|h,h=_?8|h:-9&h}if(h!==c&&(Yt(t,h),2&h&&Object.freeze(t)),l&&!(8&h||!t.length&&(r===1||r===4&&(2&h||!(16&h)&&32&n)))){for(Xa(h)&&(t=Ai(t),h=Nr(h,n),n=qt(e,n,s,t)),i=t,l=h,c=0;c<i.length;c++)(u=i[c])!==(h=dp(u))&&(i[c]=h);l|=8,Yt(t,h=l=i.length?4096|l:-4097&l)}return Tv(t,h,e,n,s,r,o,a)}function qr(t,e,n){var i=t.B;return Iv(t,i,0|i[Ee],e,n,void 0,!1,!0)}function Pv(t){return t==null&&(t=void 0),t}function Ne(t,e,n,i,s){return Xe(t,n,i=Pv(i),s),i&&!Rn(i)&&rr(t.B),t}function As(t,e,n,i){e:{var s=i=Pv(i);$r(t);let r=t.B,a=0|r[Ee];if(s==null){let o=mp(r);if(gp(o,r,a,n)!==e)break e;o.set(n,0)}else a=Cv(r,a,n,e);qt(r,a,e,s)}return i&&!Rn(i)&&rr(t.B),t}function Bf(t,e,n){$r(t);var i=t.B,s=0|i[Ee];if(n==null)qt(i,s,e);else{var r=n===nr?7:0|n[Ee],a=r,o=Xa(r),l=o||Object.isFrozen(n),c=!0,h=!0;for(let d=0;d<n.length;d++){var u=n[d];o||(u=Rn(u),c&&=!u,h&&=u)}o||(r=c?13:5,r=h?-4097&r:4096|r),l&&r===a||(n=Ai(n),a=0,r=Nr(r,s)),r!==a&&Yt(n,r),s=qt(i,s,e,n),2&r||!(4096&r||16&r)||rr(i,s)}return t}function Nr(t,e){return-273&(2&e?2|t:-3&t)}function Qh(t,e,n,i){$r(t);var s=t.B;t=Iv(t,s,0|s[Ee],n,e,2,!0),i=i??new n,t.push(i),e=n=t===nr?7:0|t[Ee],(i=Rn(i))?(n&=-9,t.length===1&&(n&=-4097)):n|=4096,n!==e&&Yt(t,n),i||rr(s)}function ci(t,e,n){return Xr(Lt(t,e,n))}function An(t,e){return Lt(t,e,void 0,Jn)??0}function kf(t,e,n,i){return pt(t,e,n=Rv(t,i)===n?n:-1,void 0)}function Ci(t,e,n){if(n!=null){if(typeof n!="number"||!vl(n))throw dl("int32");n|=0}Xe(t,e,n)}function zh(t,e,n){return Xe(t,e,n==null?n:(function(i){if(r??=1024,!Ka(i))throw dl("uint64");var s=typeof i;switch(r){case 512:switch(s){case"string":return Uf(i);case"bigint":return String(ol(64,i));default:return Og(i)}case 1024:switch(s){case"string":var r=sr(Number(i));return Ri(r)&&r>=0?i=Ot(r):((r=i.indexOf("."))!==-1&&(i=i.substring(0,r)),i=Vr()?Ot(ol(64,BigInt(i))):Ot(fv(i)?i:Wr(i,zr))),i;case"bigint":return Ot(ol(64,i));default:return Ot(i>=0&&Ri(i)?i:Og(i))}case 0:switch(s){case"string":return Uf(i);case"bigint":return Ot(ol(64,i));default:return mv(i)}default:return hv(r)}})(n))}function Le(t,e,n){Xe(t,e,n==null?n:Nf(n))}function hi(t,e,n){Ua(t,e,Es(n),"")}function eu(t,e,n){{$r(t);let a=t.B,o=0|a[Ee];if(n==null)qt(a,o,e);else{var i=t=n===nr?7:0|n[Ee],s=Xa(t),r=s||Object.isFrozen(n);for(s||(t=0),r||(n=Ai(n),i=0,t=Nr(t,o),r=!1),t|=5,t|=(4&t?512&t?512:1024&t?1024:0:void 0)??1024,s=0;s<n.length;s++){let l=n[s],c=vv(l);Object.is(l,c)||(r&&(n=Ai(n),i=0,t=Nr(t,o),r=!1),n[s]=c)}t!==i&&(r&&(n=Ai(n),t=Nr(t,o)),Yt(n,t)),qt(a,o,e,n)}}}function bu(t,e,n){$r(t),Ir(t,e,hn,2,!0).push(vv(n))}var La=class{constructor(t,e,n){if(this.buffer=t,n&&!e)throw Error();this.h=e}};function wu(t,e){if(typeof t=="string")return new La(Q_(t),e);if(Array.isArray(t))return new La(new Uint8Array(t),e);if(t.constructor===Uint8Array)return new La(t,!1);if(t.constructor===ArrayBuffer)return t=new Uint8Array(t),new La(t,!1);if(t.constructor===Qi)return e=sp(t)||new Uint8Array(0),new La(e,!0,t);if(t instanceof Uint8Array)return t=t.constructor===Uint8Array?t:new Uint8Array(t.buffer,t.byteOffset,t.byteLength),new La(t,!1);throw Error()}function vp(t,e){var n=0,i=0,s=0,r=t.j,a=t.h;do{var o=r[a++];n|=(127&o)<<s,s+=7}while(s<32&&128&o);if(s>32)for(i|=(127&o)>>4,s=3;s<32&&128&o;s+=7)i|=(127&(o=r[a++]))<<s;if(Fr(t,a),!(128&o))return e(n>>>0,i>>>0);throw Error()}function xp(t){for(var e=0,n=t.h,i=n+10,s=t.j;n<i;){let r=s[n++];if(e|=r,!(128&r))return Fr(t,n),!!(127&e)}throw Error()}function Ps(t){return Lv(t,!1)}function Lv(t,e){var n=t.j,i=t.h,s=n[i++],r=127&s;if(128&s&&(r|=(127&(s=n[i++]))<<7,128&s&&(r|=(127&(s=n[i++]))<<14,128&s&&(r|=(127&(s=n[i++]))<<21,128&s)))){if(r|=(s=n[i++])<<28,e){if(240&s)throw Error()}else if(128&s&&128&n[i++]&&128&n[i++]&&128&n[i++]&&128&n[i++]&&128&n[i++])throw Error()}return Fr(t,i),r}function ns(t){return Ps(t)>>>0}function tu(t){return vp(t,cv)}function zf(t){var e=t.j,n=t.h,i=e[n+0],s=e[n+1],r=e[n+2];return e=e[n+3],Fr(t,t.h+4),(i|s<<8|r<<16|e<<24)>>>0}function nu(t){var e=zf(t);t=2*(e>>31)+1;var n=e>>>23&255;return e&=8388607,n==255?e?NaN:t*(1/0):n==0?1401298464324817e-60*t*e:t*Math.pow(2,n-150)*(e+8388608)}function sw(t){return Ps(t)}function Fr(t,e){if(t.h=e,e>t.i)throw Error()}function Dv(t,e){if(e<0)throw Error();var n=t.h;if((e=n+e)>t.i)throw Error();return t.h=e,n}function Nv(t,e){if(e==0)return Br();var n=Dv(t,e);return t.fa&&t.v?n=t.j.subarray(n,n+e):(t=t.j,n=n===(e=n+e)?new Uint8Array(0):B3?t.slice(n,e):new Uint8Array(t.subarray(n,e))),n.length==0?Br():new Qi(n,Va)}var rw=class{constructor(t,e,n,i){this.j=null,this.v=!1,this.h=this.i=this.o=0,this.init(t,e,n,i)}init(t,e,n,{fa:i=!1,oa:s=!1}={}){this.fa=i,this.oa=s,t&&(t=wu(t,this.oa),this.j=t.buffer,this.v=t.h,this.o=e||0,this.i=n!==void 0?this.o+n:this.j.length,this.h=this.o)}clear(){this.j=null,this.v=!1,this.h=this.i=this.o=0,this.fa=!1}},Vg=[],$a=0;function Fv(t,e,n,i){if(iu.length){let s=iu.pop();return s.C(i),s.h.init(t,e,n,i),s}return new aw(t,e,n,i)}function Uv(t){t.h.clear(),t.i=-1,t.j=-1,iu.length<100&&iu.push(t)}function Ov(t){var e=t.h;if(e.h==e.i)return!1;t.o=t.h.h;var n=y3?Lv(t.h,!0)>>>0:ns(t.h);if(e=n>>>3,!((n&=7)>=0&&n<=5)||e<1)throw Error();return t.i=e,t.j=n,!0}function Gh(t){try{switch(t.j){case 0:t.j!=0?Gh(t):xp(t.h);break;case 1:var e=t.h;Fr(e,e.h+8);break;case 2:if(t.j!=2)Gh(t);else{var n=ns(t.h),i=t.h;Fr(i,i.h+n)}break;case 5:var s=t.h;Fr(s,s.h+4);break;case 3:Bv();let r=t.i;try{for(;;){if(!Ov(t))throw Error();if(t.j==4){if(t.i!=r)throw Error();break}Gh(t)}}catch(a){throw a instanceof RangeError?new SyntaxError:a}finally{$a>0&&$a--}break;default:throw Error()}}catch(r){throw r instanceof RangeError?new SyntaxError:r}}function Bv(){if($a>=100)throw new SyntaxError;$a++}function xl(t,e,n){var i=t.h.i,s=ns(t.h),r=(s=t.h.h+s)-i;if(r<=0&&(t.h.i=s,n(e,t,void 0,void 0,void 0),r=s-t.h.h),r)throw Error();return t.h.h=s,t.h.i=i,e}function yp(t){var e=ns(t.h),n=Dv(t=t.h,e);if(t=t.j,v3){var i,s=t;(i=Sf)||(i=Sf=new TextDecoder("utf-8",{fatal:!0})),e=n+e,s=n===0&&e===s.length?s:s.subarray(n,e);try{var r=i.decode(s)}catch(o){if(Fh===void 0){try{i.decode(new Uint8Array([128]))}catch{}try{i.decode(new Uint8Array([97])),Fh=!0}catch{Fh=!1}}throw!Fh&&(Sf=void 0),o}}else{e=(r=n)+e,n=[];let o,l=null;for(;r<e;){var a=t[r++];a<128?n.push(a):a<224?r>=e?Cr():(o=t[r++],a<194||(192&o)!=128?(r--,Cr()):n.push((31&a)<<6|63&o)):a<240?r>=e-1?Cr():(o=t[r++],(192&o)!=128||a===224&&o<160||a===237&&o>=160||(192&(i=t[r++]))!=128?(r--,Cr()):n.push((15&a)<<12|(63&o)<<6|63&i)):a<=244?r>=e-2?Cr():(o=t[r++],(192&o)!=128||o-144+(a<<28)>>30||(192&(i=t[r++]))!=128||(192&(s=t[r++]))!=128?(r--,Cr()):(a=(7&a)<<18|(63&o)<<12|(63&i)<<6|63&s,a-=65536,n.push(55296+(a>>10&1023),56320+(1023&a)))):Cr(),n.length>=8192&&(l=Rg(l,n),n.length=0)}r=Rg(l,n)}return r}function Mp(t){var e=ns(t.h);return Nv(t.h,e)}function yl(t,e,n){var i=ns(t.h);for(i=t.h.h+i;t.h.h<i;)n.push(e(t.h))}var aw=class{constructor(t,e,n,i){if(Vg.length){let s=Vg.pop();s.init(t,e,n,i),t=s}else t=new rw(t,e,n,i);this.h=t,this.o=this.h.h,this.j=this.i=-1,this.C(i)}C({ua:t=!1}={}){this.ua=t}},iu=[];function ow(t,e){return new su(t,e)}function lw(t,e){return new ru(t,e)}function cw(t){return new su(4294967295&t,Math.floor(t/4294967296))}var hw,su=class{constructor(t,e){this.j=t>>>0,this.h=e>>>0}};function uw(t){return new ru(4294967295&t,Math.floor(t/4294967296))}var dw,Hg,Wg,Xg,Tf,$g,nl,Uh,ru=class{constructor(t,e){this.j=t>>>0,this.h=e>>>0}};function kv(t,e,n){return typeof BigInt64Array<"u"?(nl||(nl=new BigInt64Array(1),Uh=new Uint32Array(nl.buffer),nl[0]=BigInt(1),$g=Uh[0]===1),nl[0]=t,new e(Uh[t=$g?0:1],Uh[1-t])):(Tf||(Hg=BigInt(Number.MIN_SAFE_INTEGER),Wg=BigInt(Number.MAX_SAFE_INTEGER),Xg=BigInt(4294967295),Tf=BigInt(32)),t>=Hg&&t<=Wg?n(Number(t)):(t=BigInt.asUintN(64,t),new e(Number(t&Xg),Number(t>>Tf))))}function er(t,e,n){for(;n>0||e>127;)t.h.push(127&e|128),e=(e>>>7|n<<25)>>>0,n>>>=7;t.h.push(e)}function ml(t,e){t.h.push(e>>>0&255),t.h.push(e>>>8&255),t.h.push(e>>>16&255),t.h.push(e>>>24&255)}function to(t,e){for(;e>127;)t.h.push(127&e|128),e>>>=7;t.h.push(e)}function Ml(t,e){if(e>=0)to(t,e);else{for(let n=0;n<9;n++)t.h.push(127&e|128),e>>=7;t.h.push(1)}}var fw=class{constructor(){this.h=[]}length(){return this.h.length}end(){var t=this.h;return this.h=[],t}};function zv(t,e){er(this,t,e)}function pw(t,e){var n=e>>31;er(this,(t<<1^n)>>>0,e=((e<<1|t>>>31)^n)>>>0)}function qa(t,e){e.length!==0&&(t.i.push(e),t.j+=e.length)}function In(t,e,n){to(t.h,8*e+n)}function Sp(t,e){return In(t,e,2),e=t.h.end(),qa(t,e),e.push(t.j),e}function bp(t,e){var n=e.pop();for(n=t.j+t.h.length()-n;n>127;)e.push(127&n|128),n>>>=7,t.j++;e.push(n),t.j++}function Gv(t,e,n){if(n!=null)switch(In(t,e,0),typeof n){case"number":Hr(n,zv,t.h);break;case"bigint":e=kv(n,ru,uw),er(t.h,e.j,e.h);break;default:e=n?/^-?\d+$/.test(n)?Wr(n,lw):null:dw||=new ru(0,0),er(t.h,e.j,e.h)}}function Sl(t,e,n){In(t,e,2),to(t.h,n.length),qa(t,t.h.end()),qa(t,n)}function au(t,e,n,i){n!=null&&(e=Sp(t,e),i(n,t),bp(t,e))}var mw=class{constructor(){this.i=[],this.j=0,this.h=new fw}};function di(){var t=class{constructor(){throw Error()}};return Object.setPrototypeOf(t,t.prototype),t}var wp=di(),Vv=di(),Tp=di(),Tu=di(),Ep=di(),Eu=di(),gw=di(),_w=di(),Au=di(),vw=di(),Ru=di(),Ap=di();function Ds(t,e,n){var i=t.B;es&&es in i&&(i=i[es])&&delete i[e.h],i=ir(0|t.B[Ee]),e.j?e.o(t,e.j,e.h,n,i):e.o(t,e.h,n,i)}var xe=class{constructor(t,e){this.B=yv(t,e,void 0,2048)}toJSON(){return xv(this)}v(){var t=uT,e=this.B,n=t.h,i=es;return Ja&&i&&e[i]?.[n]!=null&&Ha(R3,3),e=ir(0|this.B[Ee]),t.j?t.i(this,t.j,t.h,e):t.i(this,t.h,t.defaultValue,e)}};xe.prototype[nv]=rv,xe.prototype.toString=function(){return this.B.toString()};var no=class{constructor(t,e,n){this.h=t,this.j=e,t=wp,this.i=!!t&&n===t||!1}};function Cu(t,e){return new no(t,e,wp)}function Hv(t,e,n,i,s){au(t,n,qv(e,i),s)}var Wv,Xv,xw=Cu(function(t,e,n,i,s){return t.j===2&&(xl(t,_p(e,i,n),s),!0)},Hv),yw=Cu(function(t,e,n,i,s){return t.j===2&&(xl(t,_p(e,i,n),s),!0)},Hv),Iu=Symbol(),Pu=Symbol(),Gf=Symbol(),qg=Symbol(),Yg=Symbol();function Yr(t,e,n,i){var s=i[t];if(s)return s;(s={}).Ca=i,s.ba=(function(u){switch(typeof u){case"boolean":return K3||=[0,void 0,!0];case"number":return u>0?void 0:u===0?Q3||=[0,void 0]:[-u,void 0];case"string":return[0,u];case"object":return u}})(i[0]);var r=i[1],a=1;r&&r.constructor===Object&&(s.extensions=r,typeof(r=i[++a])=="function"&&r.length>0&&(s.va=!0,Wv??=r,Xv??=i[a+1],r=i[a+=2]));for(var o={};r&&Array.isArray(r)&&r.length&&typeof r[0]=="number"&&r[0]>0;){for(var l=0;l<r.length;l++)o[r[l]]=r;r=i[++a]}for(l=1;r!==void 0;){let u;typeof r=="number"&&(l+=r,r=i[++a]);var c=void 0;if(r instanceof no?u=r:(u=xw,a--),u?.i){r=i[++a],c=i;var h=a;typeof r=="function"&&(r=r(),c[h]=r),c=r}for(h=l+1,typeof(r=i[++a])=="number"&&r<0&&(h-=r,r=i[++a]);l<h;l++){let d=o[l];c?n(s,l,u,c,d):e(s,l,u,d)}}return i[t]=s}function $v(t){return Array.isArray(t)?t[0]instanceof no?t:[yw,t]:[t,void 0]}function qv(t,e){return t instanceof xe?t.B:Array.isArray(t)?Dr(t,e):void 0}function Rp(t,e,n,i){var s=n.h;t[e]=i?(r,a,o)=>s(r,a,o,i):s}function Cp(t,e,n,i,s){var r,a,o=n.h;t[e]=(l,c,h)=>o(l,c,h,a||=Yr(Pu,Rp,Cp,i).ba,r||=Ip(i),s)}function Ip(t){var e=t[Gf];if(e!=null)return e;var n=Yr(Pu,Rp,Cp,t);return e=n.va?(i,s)=>Wv(i,s,n):(i,s)=>{e:{Bv();try{for(;Ov(s)&&s.j!=4;){let d=s.i,p=n[d];if(p==null){let _=n.extensions;if(_){let v=_[d];if(v){let f=Sw(v);f!=null&&(p=n[d]=f)}}}if(p==null||!p(s,i,d)){var r=s;let _=r.o;if(Gh(r),r.ua)var a=void 0;else{let v=r.h.h-_;r.h.h=_,a=Nv(r.h,v)}r=void 0;var o=i,l=d,c=a;c&&((r=o[es]??(o[es]=new Of))[l]??(r[l]=[])).push(c)}}let u=Mu(i);u&&(u.h=n.Ca[Yg]);var h=!0;break e}catch(u){throw u instanceof RangeError?new SyntaxError:u}finally{$a>0&&$a--}h=void 0}return h},t[Gf]=e,t[Yg]=Mw.bind(t),e}function Mw(t,e,n,i){var s=this[Pu],r=this[Gf],a=Dr(void 0,s.ba),o=Mu(t);if(o){var l=!1,c=s.extensions;if(c){if(s=(h,u,d)=>{if(d.length!==0)if(c[u])for(let p of d){h=Fv(p);try{l=!0,r(a,h)}finally{Uv(h)}}else i?.(t,u,d)},e==null)Kh(o,s);else if(o!=null){let h=o[e];h&&s(o,e,h)}if(l){let h=0|t[Ee];if(2&h&&2048&h&&!n?.Qa)throw Error();let u=ir(h),d=(p,_)=>{if(ts(t,p,u)!=null){if(n?.Pa===1)return;throw Error()}_!=null&&(h=qt(t,h,p,_,u)),delete o[p]};e==null?av(a,0|a[Ee],(p,_)=>{d(p,_)}):d(e,ts(a,e,u))}}}}function Sw(t){var e=(t=$v(t))[0].h;if(t=t[1]){let n=Ip(t),i=Yr(Pu,Rp,Cp,t).ba;return(s,r,a)=>e(s,r,a,i,n)}return e}function Lu(t,e,n){t[e]=n.j}function Du(t,e,n,i){var s,r,a=n.j;t[e]=(o,l,c)=>a(o,l,c,r||=Yr(Iu,Lu,Du,i).ba,s||=Yv(i))}function Yv(t){var e=t[qg];if(!e){let n=Yr(Iu,Lu,Du,t);e=(i,s)=>jv(i,s,n),t[qg]=e}return e}function jv(t,e,n){av(t,0|t[Ee],(i,s)=>{if(s!=null){var r=(function(a,o){var l=a[o];if(l)return l;if((l=a.extensions)&&(l=l[o])){var c=(l=$v(l))[0].j;if(l=l[1]){let h=Yv(l),u=Yr(Iu,Lu,Du,l).ba;l=a.va?Xv(u,h):(d,p,_)=>c(d,p,_,u,h)}else l=c;return a[o]=l}})(n,i);r?r(e,s,i):i<500||Ha(Lf,3)}}),(t=Mu(t))&&Kh(t,(i,s,r)=>{for(qa(e,e.h.end()),i=0;i<r.length;i++)qa(e,sp(r[i])||new Uint8Array(0))})}var bw=Ot(0);function Ns(t,e,n){if(Array.isArray(e)){var i=0|e[Ee];if(4&i)return e;for(var s=0,r=0;s<e.length;s++){let a=t(e[s]);a!=null&&(e[r++]=a)}return r<s&&(e.length=r),t=1|i,n&&(t=-1537&t|4),t!==i&&Yt(e,t),n&&2&t&&Object.freeze(e),e}}var Jv=(t,e)=>{var n=new mw;jv(t.B,n,Yr(Iu,Lu,Du,e)),qa(n,n.h.end()),t=new Uint8Array(n.j);var i=(e=n.i).length,s=0;for(let r=0;r<i;r++){let a=e[r];t.set(a,s),s+=a.length}return n.i=[t],t};function Vt(t,e,n){return new no(t,e,n)}function Fs(t,e,n){return new no(t,e,n)}function sn(t,e,n){qt(t,0|t[Ee],e,n,ir(0|t[Ee]))}var ww=Cu(function(t,e,n,i,s){if(t.j!==2)return!1;if(t=Ai(t=xl(t,Dr([void 0,void 0],i),s)),s=ir(i=0|e[Ee]),2&i)throw Error();var r=ts(e,n,s);if(r instanceof Is)2&r.N?((r=r.da()).push(t),qt(e,i,n,r,s)):r.Ka(t);else if(Array.isArray(r)){var a=0|r[Ee];8192&a||Yt(r,a|=8192),2&a&&qt(e,i,n,r=Av(r),s),r.push(t)}else qt(e,i,n,fl([t]),s);return!0},function(t,e,n,i,s){if(e instanceof Is)e.forEach((r,a)=>{au(t,n,Dr([a,r],i),s)});else if(Array.isArray(e)){for(let r=0;r<e.length;r++){let a=e[r];Array.isArray(a)&&au(t,n,Dr(a,i),s)}fl(e)}});function Zv(t,e,n){(e=Jn(e))!=null&&(In(t,n,5),ml(t.h,ap(e)))}function Pp(t,e,n){(e=cp(e))!=null&&Gv(t,n,e)}function Kv(t,e,n){(e=Xr(e))!=null&&e!=null&&(In(t,n,0),Ml(t.h,e))}function Qv(t,e,n){(e=e==null||typeof e=="boolean"?e:typeof e=="number"?!!e:void 0)!=null&&(In(t,n,0),t.h.h.push(e?1:0))}function e1(t,e,n){(e=hn(e))!=null&&Sl(t,n,j_(e))}function t1(t,e,n,i,s){au(t,n,qv(e,i),s)}function Lp(t,e,n){(e=_v(e))!=null&&Sl(t,n,wu(e,!0).buffer)}function n1(t,e,n){(e=uv(e))!=null&&e!=null&&(In(t,n,0),to(t.h,e))}function i1(t,e,n){(e=Xr(e))!=null&&(e=parseInt(e,10),In(t,n,0),Ml(t.h,e))}function s1(t,e,n){return(t.j===5||t.j===2)&&(e=ar(e,0|e[Ee],n),t.j==2?yl(t,nu,e):e.push(nu(t.h)),!0)}function r1(t,e,n){return t.j===0&&(sn(e,n,tu(t.h)),!0)}function a1(t,e,n){return(t.j===0||t.j===2)&&(e=ar(e,0|e[Ee],n),t.j==2?yl(t,Ps,e):e.push(Ps(t.h)),!0)}function o1(t,e,n){return t.j===2&&(sn(e,n,(t=Mp(t))===Br()?void 0:t),!0)}var jg=Vt(function(t,e,n){if(t.j!==1)return!1;var i=t.h;t=zf(i);var s=zf(i);i=2*(s>>31)+1;var r=s>>>20&2047;return t=4294967296*(1048575&s)+t,sn(e,n,r==2047?t?NaN:i*(1/0):r==0?5e-324*i*t:i*Math.pow(2,r-1075)*(t+4503599627370496)),!0},function(t,e,n){(e=Jn(e))!=null&&(In(t,n,1),t=t.h,(n=ov||=new DataView(new ArrayBuffer(8))).setFloat64(0,+e,!0),e=n.getUint32(0,!0),n=n.getUint32(4,!0),ml(t,e),ml(t,n))},vw),Bt=Vt(function(t,e,n){return t.j===5&&(sn(e,n,nu(t.h)),!0)},Zv,Au),Tw=Fs(s1,function(t,e,n){if((e=Ns(Jn,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&(In(i,s,5),ml(i.h,ap(r)))}},Au),Dp=Fs(s1,function(t,e,n){if((e=Ns(Jn,e,!0))!=null&&e.length)for(In(t,n,2),to(t.h,4*e.length),n=0;n<e.length;n++)ml(t.h,ap(e[n]))},Au),Ew=Vt(function(t,e,n){return t.j===5&&(sn(e,n,(t=nu(t.h))===0?void 0:t),!0)},Zv,Au),il=Vt(function(t,e,n){return r1(t,e,n)},Pp,Eu),Tt=Vt(function(t,e,n){return r1(t,e,n)},Pp,Eu),Aw=Fs(function(t,e,n){return t.j!==0&&t.j!==2?t=!1:(e=ar(e,0|e[Ee],n),t.j==2?yl(t,tu,e):e.push(tu(t.h)),t=!0),t},function(t,e,n){if((e=Ns(cp,e,!1))!=null)for(let i=0;i<e.length;i++)Gv(t,n,e[i])},Eu),Vh=Vt(function(t,e,n){return t.j!==0?e=!1:(sn(e,n,(t=tu(t.h))===bw?void 0:t),e=!0),e},Pp,Eu),ou=Vt(function(t,e,n){return t.j!==0?t=!1:(sn(e,n,vp(t.h,k3)),t=!0),t},function(t,e,n){if(e=(function(i){if(i==null)return i;var s=typeof i;if(s==="bigint")return Ot(ol(64,i));if(Ka(i)){if(s==="string")return Uf(i);if(s==="number")return mv(i)}})(e),e!=null&&e!=null)switch(In(t,n,0),typeof e){case"number":Hr(e,zv,t.h);break;case"bigint":n=kv(e,su,cw),er(t.h,n.j,n.h);break;default:n=e?/^\d+$/.test(e)?Wr(e,ow):null:hw||=new su(0,0),er(t.h,n.j,n.h)}},gw),Ke=Vt(function(t,e,n){return t.j===0&&(sn(e,n,Ps(t.h)),!0)},Kv,Tu),Jg=Fs(a1,function(t,e,n){if((e=Ns(Xr,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&(In(i,s,0),Ml(i.h,r))}},Tu),io=Fs(a1,function(t,e,n){if((e=Ns(Xr,e,!0))!=null&&e.length){n=Sp(t,n);for(let i=0;i<e.length;i++)Ml(t.h,e[i]);bp(t,n)}},Tu),Pr=Vt(function(t,e,n){return t.j===0&&(sn(e,n,(t=Ps(t.h))===0?void 0:t),!0)},Kv,Tu),Ue=Vt(function(t,e,n){return t.j===0&&(sn(e,n,xp(t.h)),!0)},Qv,Vv),Ur=Vt(function(t,e,n){return t.j===0&&(sn(e,n,(t=xp(t.h))===!1?void 0:t),!0)},Qv,Vv),tn=Fs(function(t,e,n){return t.j===2&&(t=yp(t),ar(e,0|e[Ee],n).push(t),!0)},function(t,e,n){if((e=Ns(hn,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&Sl(i,s,j_(r))}},Tp),ws=Vt(function(t,e,n){return t.j===2&&(sn(e,n,(t=yp(t))===""?void 0:t),!0)},e1,Tp),se=Vt(function(t,e,n){return t.j===2&&(sn(e,n,yp(t)),!0)},e1,Tp),At=(function(t,e,n=wp){return new no(t,e,n)})(function(t,e,n,i,s){return t.j===2&&(i=Dr(void 0,i),ar(e,0|e[Ee],n).push(i),xl(t,i,s),!0)},function(t,e,n,i,s){if(Array.isArray(e)){for(let r=0;r<e.length;r++)t1(t,e[r],n,i,s);1&(t=0|e[Ee])||Yt(e,1|t)}}),ct=Cu(function(t,e,n,i,s,r){if(t.j!==2)return!1;var a=0|e[Ee];return Cv(e,a,r,n,ir(a)),xl(t,e=_p(e,i,n),s),!0},t1),Oa=Vt(function(t,e,n){return t.j===2&&(sn(e,n,Mp(t)),!0)},Lp,Ru),l1=Fs(function(t,e,n){return t.j===2&&(t=Mp(t),ar(e,0|e[Ee],n).push(t),!0)},function(t,e,n){if((e=Ns(_v,e,!1))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&Sl(i,s,wu(r,!0).buffer)}},Ru),c1=Vt(function(t,e,n){return t.j===0&&(sn(e,n,ns(t.h)),!0)},n1,Ep),Rw=Fs(function(t,e,n){return(t.j===0||t.j===2)&&(e=ar(e,0|e[Ee],n),t.j==2?yl(t,ns,e):e.push(ns(t.h)),!0)},function(t,e,n){if((e=Ns(uv,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&(In(i,s,0),to(i.h,r))}},Ep),Cw=Vt(function(t,e,n){return t.j===0&&(sn(e,n,(t=ns(t.h))===0?void 0:t),!0)},n1,Ep),Se=Vt(function(t,e,n){return t.j===0&&(sn(e,n,Ps(t.h)),!0)},i1,Ap),Hh=Vt(function(t,e,n){return t.j===0&&(sn(e,n,(t=Ps(t.h))===0?void 0:t),!0)},i1,Ap),Iw=Vt(function(t,e,n){return t.j!==0?t=!1:(sn(e,n,(function(i){return vp(i,(s,r)=>{var a=-(1&s);return cv(s=(s>>>1|r<<31)^a,r>>>1^a)})})(t.h)),t=!0),t},function(t,e,n){if((e=cp(e))!=null&&e!=null)switch(In(t,n,0),typeof e){case"number":var i=e;n=i<0,i=((i=2*Math.abs(i))-(e=i>>>0))/4294967296>>>0,n&&(e==0?i==0?i=e=4294967295:(i--,e=4294967295):e--),er(t.h,e,i);break;case"bigint":n=e<<BigInt(1)^e>>BigInt(63),er(t.h,Number(BigInt.asUintN(32,n)),Number(BigInt.asUintN(32,n>>BigInt(32))));break;default:Wr(e,pw,t.h)}},_w),Vf=class{constructor(e,n){this.h=e,this.j=n,this.i=pt,this.o=Ne,this.defaultValue=void 0}register(){gu(this)}};function is(t,e){return new Vf(t,e)}function or(t,e){return(n,i)=>{e:{let r={oa:!0};i&&Object.assign(r,i),n=Fv(n,void 0,void 0,r);try{let a=new t,o=a.B;Ip(e)(o,n);var s=a;break e}catch(a){throw a instanceof RangeError?new SyntaxError:a}finally{Uv(n)}s=void 0}return s}}function Np(t){return e=>Jv(e,t)}function Nu(t){return function(){return Jv(this,t)}}var Pw=[0,Oa,l1,Ue,se],Lw=[0,ws,[0,Hh,[0,Vh,Pr],Hh,-1,[0,Se],Hh,-1],Vt(o1,Lp,Ru)],Ef,Zg=class extends xe{constructor(t){super(t)}},Kg=[0,ws,Vt(o1,function(t,e,n){if(e!=null){if(e instanceof xe){let i=e.Ra;return void(i?(e=i(e),e!=null&&Sl(t,n,wu(e,!0).buffer)):Ha(Lf,3))}if(Array.isArray(e))return void Ha(Lf,3)}Lp(t,e,n)},Ru)],Dw=[0,1,[0,12,Ke,10,Ue],[0,7,[0,Ke,-1]]],Qg=globalThis.trustedTypes,Nw=class{constructor(t){this.h=t}toString(){return this.h+""}};function e_(t){var e;return Ef===void 0&&(Ef=(function(){var n=null;if(!Qg)return n;try{let i=s=>s;n=Qg.createPolicy("goog#html",{createHTML:i,createScript:i,createScriptURL:i})}catch{}return n})()),t=(e=Ef)?e.createScriptURL(t):t,new Nw(t)}function Fw(t,...e){if(e.length===0)return e_(t[0]);var n=t[0];for(let i=0;i<e.length;i++)n+=encodeURIComponent(e[i])+t[i+1];return e_(n)}var h1=[0,Ke,Se,Ue,-1,io,Se,-1,Ue,-1],u1=[0,Se,-1,Ue],d1=class extends xe{constructor(t){super(t)}},f1=[0,Ue,se,Ue,Se,-1,Fs(function(t,e,n){return(t.j===0||t.j===2)&&(e=ar(e,0|e[Ee],n),t.j==2?yl(t,sw,e):e.push(Ps(t.h)),!0)},function(t,e,n){if((e=Ns(Xr,e,!0))!=null&&e.length){n=Sp(t,n);for(let i=0;i<e.length;i++)Ml(t.h,e[i]);bp(t,n)}},Ap),se,-1,[0,Ue,-1],Se,Ue,-1,u1],Uw=class extends xe{constructor(t){super(t)}},Ow=class extends xe{constructor(t){super(t)}},p1=class extends xe{constructor(t){super(t)}h(){return bv(this,9)}},m1=[0,3,Ue,-1,2,[0,[2],Ke,ct,[0,c1]],[0,Se,Ue,Se,Ue,Se,4,[0,Ue,se,-1,Ue,Ke,-1,Ue],Se,Ue,-4,Se,tn,Ue,tn,Ue,-1,Ke,Ue,-3,[0,Ue,Ke],[0,se,Ke,-1],[0,Ue],[0,Ue,-1],[0,Ue,Ke,-1]],[0,[3,4],se,-1,ct,[0,Ke,Se],ct,[0,Se,-2]],[0],se,Ue],g1=[0,se,-2],t_=class extends xe{constructor(t){super(t)}},_1=[0],Bw=class extends xe{constructor(t){super(t)}},v1=[0,Ke,Ue,1,Ue,-4],Ii=class extends xe{constructor(t){super(t,2)}},nn={};nn[336783863]=[0,se,Ue,-1,Ke,[0,[1,2,3,4,5,6,7,8,9],ct,_1,ct,f1,ct,g1,ct,v1,ct,h1,ct,[0,se,-2],ct,[0,se,Se],ct,m1,ct,u1],[0,se],Ue,[0,[1,3],[2,4],ct,[0,io],-1,ct,[0,tn],-1,At,[0,se,-1]],se];var n_=[0,Vh,-1,Ur,-3,Vh,io,ws,Pr,Vh,-1,Ur,Pr,Ur,-2,ws];function kt(t,e){bu(t,3,e)}function ft(t,e){bu(t,4,e)}var Zn=class extends xe{constructor(t){super(t,500)}C(t){return Ne(this,0,7,t)}},hl=[-1,{}],i_=[0,se,1,hl],s_=[0,se,tn,hl];function Pi(t,e){Qh(t,1,Zn,e)}function jt(t,e){bu(t,10,e)}function vt(t,e){bu(t,15,e)}var fi=class extends xe{constructor(t){super(t,500)}C(t){return Ne(this,0,1001,t)}},x1=[-500,At,[-500,ws,-1,tn,-3,[-2,nn,Ue],At,Kg,Pr,-1,i_,s_,At,[0,ws,Ur],ws,n_,Pr,tn,987,tn],4,At,[-500,se,-1,[-1,{}],998,se],At,[-500,se,tn,-1,[-2,{},Ue],997,tn,-1],Pr,At,[-500,se,tn,hl,998,tn],tn,Pr,i_,s_,At,[0,ws,-1,hl],tn,-2,n_,ws,-1,Ur,[0,Ur,Cw],978,hl,At,Kg];fi.prototype.h=Nu(x1);var kw=or(fi,x1),zw=class extends xe{constructor(t){super(t)}},y1=class extends xe{constructor(t){super(t)}h(){return qr(this,zw,1)}},M1=[0,At,[0,Ke,Bt,se,-1]],Fu=or(y1,M1),Gw=class extends xe{constructor(t){super(t)}},Vw=class extends xe{constructor(t){super(t)}},Af=class extends xe{constructor(t){super(t)}i(){return pt(this,Gw,2)}h(){return qr(this,Vw,5)}},S1=or(class extends xe{constructor(t){super(t)}},[0,tn,io,Dp,[0,Se,[0,Ke,-3],[0,Bt,-3],[0,Ke,-1,[0,At,[0,Ke,-2]]],At,[0,Bt,-1,se,Bt]],se,-1,Tt,At,[0,Ke,Bt],tn,Tt]),Hw=class extends xe{constructor(t){super(t)}},Ba=or(class extends xe{constructor(t){super(t)}},[0,At,[0,Bt,-4]]),Ww=class extends xe{constructor(t){super(t)}},bl=or(class extends xe{constructor(t){super(t)}},[0,At,[0,Bt,-4]]),Xw=class extends xe{constructor(t){super(t)}},$w=[0,Ke,-1,Dp,Se],b1=class extends xe{constructor(t){super(t)}};b1.prototype.h=Nu([0,Bt,-4,Tt]);var qw=class extends xe{constructor(t){super(t)}},Yw=or(class extends xe{constructor(t){super(t)}},[0,At,[0,1,Ke,se,M1],Tt]),jw=class extends xe{constructor(t){super(t)}},Jw=class extends xe{constructor(t){super(t)}h(){var t=Lt(this,1,void 0,Ev);return t??Br()}},Zw=class extends xe{constructor(t){super(t)}},Wh=[1,2],Kw=or(class extends xe{constructor(t){super(t)}},[0,At,[0,Wh,ct,[0,Dp],ct,[0,Oa],Ke,se],Tt]),Fp=class extends xe{constructor(t){super(t)}},w1=[0,se,Ke,Bt,tn,-1],r_=class extends xe{constructor(t){super(t)}},Qw=[0,Ue,-1],lu=class extends xe{constructor(t){super(t)}h(){return wv(this,2,Rs)}i(){return kf(this,p1,6,Rs)}},Rs=[1,2,3,4,5,6],cu=class extends xe{constructor(t){super(t)}h(){return Lt(this,1,void 0,Ev)!=null}i(){return hn(Lt(this,2))!=null}},zt=class extends xe{constructor(t){super(t)}},T1=[0,Oa,se,[0,Ke,Tt,-1],[0,ou,Tt]],Gt=[0,T1,Ue,[0,Rs,ct,v1,ct,f1,ct,h1,ct,_1,ct,g1,ct,m1],Se],eT=Np(Gt),Uu=class extends xe{constructor(t){super(t)}},Up=[0,Gt,Bt,-1,Ke],tT=is(502141897,Uu);nn[502141897]=Up;var nT=or(class extends xe{constructor(t){super(t)}},[0,[0,Se,-1,Tw,Rw],$w]),E1=class extends xe{constructor(t){super(t)}},A1=class extends xe{constructor(t){super(t)}},Hf=[0,Gt,Bt,[0,Gt],Ue],iT=is(508968150,A1);nn[508968150]=[0,Gt,Up,Hf,Bt,[0,[0,T1]]],nn[508968149]=Hf;var Da=class extends xe{constructor(t){super(t)}i(){return pt(this,Fp,2)}h(){Xe(this,2)}},R1=[0,Gt,w1];nn[478825465]=R1;var sT=class extends xe{constructor(t){super(t)}},C1=class extends xe{constructor(t){super(t)}},Op=class extends xe{constructor(t){super(t)}},Bp=class extends xe{constructor(t){super(t)}},I1=class extends xe{constructor(t){super(t)}},a_=[0,Gt,[0,Gt],R1,-1],P1=[0,Gt,Bt,Ke],kp=[0,Gt,Bt],L1=[0,Gt,P1,kp,Bt],rT=is(479097054,I1);nn[479097054]=[0,Gt,L1,a_],nn[463370452]=a_,nn[464864288]=P1;var aT=is(462713202,Bp);nn[462713202]=L1,nn[474472470]=kp;var oT=class extends xe{constructor(t){super(t)}},D1=class extends xe{constructor(t){super(t)}},N1=class extends xe{constructor(t){super(t)}},F1=class extends xe{constructor(t){super(t)}},zp=[0,Gt,Bt,-1,Ke],Wf=[0,Gt,Bt,Ue];F1.prototype.h=Nu([0,Gt,kp,[0,Gt],Up,Hf,zp,Wf]);var U1=class extends xe{constructor(t){super(t)}},lT=is(456383383,U1);nn[456383383]=[0,Gt,w1];var O1=class extends xe{constructor(t){super(t)}},cT=is(476348187,O1);nn[476348187]=[0,Gt,Qw];var hT=class extends xe{constructor(t){super(t)}},o_=class extends xe{constructor(t){super(t)}},B1=[0,Se,-1],uT=is(458105876,class extends xe{constructor(t){super(t)}h(){var t=this.B,e=0|t[Ee],n=Rn(this,e);return t=(function(i,s,r,a){var o=o_;!a&&eo(i)&&(r=0|(s=i.B)[Ee]);var l=ts(s,2);if(i=!1,l==null){if(a)return kg();l=[]}else if(l.constructor===Is){if(!(2&l.N)||a)return l;l=l.da()}else Array.isArray(l)?i=!!(2&l[Ee]):l=[];if(a){if(!l.length)return kg();i||(i=!0,Za(l))}else i&&(i=!1,fl(l),l=Av(l));return!i&&32&r&&_l(l,32),r=qt(s,r,2,a=new Is(l,o,H3,void 0)),i||rr(s,r),a})(this,t,e,n),!n&&o_&&(t.Da=!0),t}});nn[458105876]=[0,B1,ww,[!0,Tt,[0,se,-1,tn]],[0,io,Ue,Se],Ue];var k1=class extends xe{constructor(t){super(t)}},dT=is(458105758,k1);nn[458105758]=[0,Gt,se,B1];var fT=class extends xe{constructor(t){super(t)}},pT=class extends xe{constructor(t){super(t)}},mT=class extends xe{constructor(t){super(t)}},gT=Np([0,At,[0,Hh,At,[0,Ew,-1],Ur]]),z1=class extends xe{constructor(t){super(t)}},_T=is(443442058,z1);nn[443442058]=[0,Gt,se,Ke,Bt,tn,-1,Ue,Bt],nn[514774813]=zp;var G1=class extends xe{constructor(t){super(t)}},vT=is(516587230,G1);function Xf(t,e){return e=e?Mv(e):new Fp,t.displayNamesLocale!==void 0?Xe(e,1,Es(t.displayNamesLocale)):t.displayNamesLocale===void 0&&Xe(e,1),t.maxResults!==void 0?Ci(e,2,t.maxResults):"maxResults"in t&&Xe(e,2),t.scoreThreshold!==void 0?Le(e,3,t.scoreThreshold):"scoreThreshold"in t&&Xe(e,3),t.categoryAllowlist!==void 0?eu(e,4,t.categoryAllowlist):"categoryAllowlist"in t&&Xe(e,4),t.categoryDenylist!==void 0?eu(e,5,t.categoryDenylist):"categoryDenylist"in t&&Xe(e,5),e}function V1(t){var e=Number(t);return Number.isSafeInteger(e)?e:String(t)}function Gp(t,e=-1,n=""){return{categories:t.map(i=>({index:ci(i,1)??0??-1,score:An(i,2)??0,categoryName:hn(Lt(i,3))??""??"",displayName:hn(Lt(i,4))??""??""})),headIndex:e,headName:n}}function xT(t){var e={classifications:qr(t,qw,1).map(n=>Gp(pt(n,y1,4)?.h()??[],ci(n,2)??0,hn(Lt(n,3))??""))};return(function(n){return n==null?n:typeof n=="bigint"?(Df(n)?n=Number(n):(n=Lr(64,n),n=Df(n)?Number(n):String(n)),n):Ka(n)?typeof n=="number"?lp(n):Jh(n):void 0})(Lt(t,2,void 0,Zh))!=null&&(e.timestampMs=V1(Lt(t,2,void 0,Zh)??Sv)),e}function H1(t){var e=Ir(t,3,Jn),n=Ir(t,2,Xr),i=Ir(t,1,hn),s=Ir(t,9,hn),r={categories:[],keypoints:[]};for(let a=0;a<e.length;a++)r.categories.push({score:e[a],index:n[a]??-1,categoryName:i[a]??"",displayName:s[a]??""});if((e=pt(t,Af,4)?.i())&&(r.boundingBox={originX:ci(e,1,Ks)??0,originY:ci(e,2,Ks)??0,width:ci(e,3,Ks)??0,height:ci(e,4,Ks)??0,angle:0}),pt(t,Af,4)?.h().length)for(let a of pt(t,Af,4).h())r.keypoints.push({x:Lt(a,1,Ks,Jn)??0,y:Lt(a,2,Ks,Jn)??0,score:Lt(a,4,Ks,Jn)??0,label:hn(Lt(a,3,Ks))??""});return r}function wl(t){var e=[];for(let n of qr(t,Ww,1))t={x:An(n,1)??0,y:An(n,2)??0,z:An(n,3)??0,visibility:An(n,4)??0},Lt(n,5,void 0,Jn)!=null&&(t.presence=An(n,5)??0),e.push(t);return e}function ka(t){var e=[];for(let n of qr(t,Hw,1))t={x:An(n,1)??0,y:An(n,2)??0,z:An(n,3)??0,visibility:An(n,4)??0},Lt(n,5,void 0,Jn)!=null&&(t.presence=An(n,5)??0),e.push(t);return e}function l_(t){return Array.from(t,e=>e>127?e-256:e)}function c_(t,e){if(t.length!==e.length)throw Error(`Cannot compute cosine similarity between embeddings of different sizes (${t.length} vs. ${e.length}).`);var n=0,i=0,s=0;for(let r=0;r<t.length;r++)n+=t[r]*e[r],i+=t[r]*t[r],s+=e[r]*e[r];if(i<=0||s<=0)throw Error("Cannot compute cosine similarity on embedding with 0 norm.");return n/Math.sqrt(i*s)}function h_(t){!t.h&&t.j.length>0&&(t.h=!0,t.j.shift()())}nn[516587230]=[0,Gt,zp,Wf,Bt],nn[518928384]=Wf;var yT=class{constructor(){this.h=!1,this.j=[]}};function Fa(t,e,n){n=`wasm${n?"_module":""}_internal`;var i="https://www.gstatic.com/mediapipe/tasks-{task}/1.5.0".replace("{task}",t),s=e==null;return e=s?i:e,Promise.resolve({wasmLoaderPath:`${e}/${t}_${n}.js`,wasmBinaryPath:`${e}/${t}_${n}.wasm`,...s?{crossOriginStorage:"*"}:{}})}function Or(t,e=!1){return Fa("vision",t,e)}var Na=class{};async function za(t,e,n){if(e!==void 0)t={O:t,value:e};else{if(typeof t=="object"&&t!==null&&"wasmLoaderPath"in t&&"wasmBinaryPath"in t)throw Error("Missing required argument after WasmFileset.");t={value:t}}var{O:i,value:s}=t;return{O:i??await n(),value:s}}function u_(t){return Xe(new $f,1,Cs(t))}Na.forMaskTracker=function(t,e=!1){return Fa("mask_tracker",t??Fw``,e)},Na.forVisionTasks=Or,Na.forTextTasks=function(t,e=!1){return Fa("text",t,e)},Na.forRetrievalTasks=function(t,e=!1){return Fa("retrieval",t,e)},Na.forDecisionTasks=function(t,e=!1){return Fa("decision",t,e)},Na.forAudioTasks=function(t,e=!1){return Fa("audio",t,e)};var $f=class extends xe{constructor(t){super(t)}},MT=class extends xe{constructor(t){super(t)}},d_=[0,Se,2,ou,-2,Tt,At,[0,Se,Tt]],ST=class extends xe{constructor(t){super(t)}},bT=class extends xe{constructor(t){super(t)}};function qf(t,e){return Xe(t,1,Cs(e))}function Yf(t,e){return Xe(t,2,Cs(e))}var jf=class extends xe{constructor(t){super(t)}},hu=[3,4,5,6,7],wT=class extends xe{constructor(t){super(t)}},W1=class extends xe{constructor(t){super(t)}};W1.prototype.h=Nu([0,[0,Se,se,-3,Se],[0,hu,Se,-1,ct,[0,Se,se,ou],ct,d_,ct,[0,1,d_],ct,[0,Se],ct,[0,Se,se,ou]]]);var TT=class{constructor(){this.h=typeof AbortController<"u"}async send(t,e,n){var i=!!t.keepalive&&(function(a){return a?typeof a=="string"?new TextEncoder().encode(a).length:a.byteLength:0})(t.body)<=61440,s=this.h&&!i?new AbortController:void 0,r=s&&t.na>0?setTimeout(()=>{s.abort()},t.na):void 0;try{let a=await fetch(t.url,{method:t.Ja,headers:{...t.Ia},...t.body&&{body:t.body},...t.withCredentials&&{credentials:"include"},...i&&{keepalive:!0},signal:t.na&&s?s.signal:null});a.ok?e?.(await a.text()):n?.(a.status)}catch(a){a?.name==="AbortError"?n?.(408):n?.(0)}finally{clearTimeout(r)}}},ET=class extends xe{constructor(t){super(t,38)}},f_=[-4,{},Dw,Se,Lw],p_=[0,se,Se,1,se,-1,Se,1,Se,1,Tt],m_=[0,Se,se,-2],g_=[0,se,Se],__=[0,se,Se],v_=[0,Ue,-3],x_=[0,Se,se,-1,Tt,Ke,-1,se,-5,At,[0,se,-4],-1,Ue,[0,Ue,-3],Se],AT=class extends xe{constructor(t){super(t,19)}},RT=Np([-19,{},[0,Se,1,[0,se,-6,Tt,Ke,se,-1,Tt],1,[0,se,1,se,-5],se,-1,[0,Se,se,-8],[0,se,-3],[0,se,Se,se,-2],[0,se,-1,Se,se,-1,Se,se,-1,[0,At,[0,se,-1],Ue,se,-5],[0,Se,Ue,Ke,-2]],Tt,[0,se,-3,Tt,Ke,se,-1],[0,Se,se,-1],[0,se,-9],[0,se,-6,Se,se,1,se,Ue,Se,-1,Ue,se,-2,Se,se,Se,se,Ke,-1],1,[0,Se],1,[0,se,-4],1,p_,[0,[1,2,3,4,5,6],ct,p_,ct,g_,ct,__,ct,[0,Se],ct,x_,ct,m_],g_,__,x_,[0,[0,Se,se,-1,Tt,Ke,-1,se,-4,At,[0,se,-4],-1,1,v_],[0,Se,se,-1,Tt,Ke,-1,se,-4,v_]],m_,[0,se,[0,Ke,-3,Se],Se,-2,[0,Ke,-1],Ue],4,[0,se,Se,se,-1,Tt,Se,se,-1,Se,Ke,-1]],Se,At,[-38,{},il,se,At,[0,se,-1],Oa,1,Oa,[0,tn,-1,Jg,Aw,-1],se,[0,Ke,se,-1],Ue,Ke,Tt,se,-1,Iw,Pw,il,Oa,Se,Jg,Tt,-1,[0,Se,-1],se,Ue,se,io,se,-1,jg,1,jg,f_,Ue,[0,Se,[0,Bt,Ke,-2],[0,Bt]],[0,Se,Tt],se],il,l1,se,-1,il,Se,-1,[0,Ue,-1,Se,Ue],[0,Tt,-1,se],[0,il,Ue,Tt],Tt,1,c1,1,f_]),CT=class{constructor(t){this.j=[],this.o=new TT,this.i=t??"",this.h=setInterval(()=>{this.flush()},6e4)}close(){this.h!==void 0&&(clearInterval(this.h),this.h=void 0),this.flush()}flush(t,e){if(this.error)e?.("net-send-failed");else if(this.j.length===0)t?.();else{var n=this.j;this.j=[],n=(function(i){var s=new AT;return Bf(s=Xe(s,2,Cs(1786)),3,i)})(n),n=RT(n),this.o.send({url:"https://odml.pa.googleapis.com/v1/log",Ja:"POST",na:1e4,body:n,Ma:2,Ia:{"Content-Type":"application/x-protobuf","x-goog-api-key":this.i},withCredentials:!1},()=>{t?.()},i=>{this.error=Error(`Logging failed with HTTP error: ${i}`),this.j=[],this.h!==void 0&&(clearInterval(this.h),this.h=void 0),e?.("net-send-failed",i)})}}},uu=class{constructor(){this.Z=this.T=this.Y=this.S=this.W=this.X=this.V=0}};function Jf(t,e){var n=new W1;n=Ne(n,0,1,t.A),n=Ne(n,0,2,e),e=Xe(e=new ET,6,_u(n=n.h(),!1)),(t=t.m).error||t.j.push(e)}function y_(t,e){var n={V:e.V-t.i.V,X:e.X-t.i.X,W:e.W-t.i.W,S:e.S-t.i.S,Y:e.Y-t.i.Y,T:e.T,Z:e.Z},i=Yf(qf(new jf,t.D),1);n=X1(t,n),Jf(t,i=As(i,4,hu,n)),t.i=e}function X1(t,e){var n=new MT;return t=Xe(n,1,Cs(t.F)),t=zh(t=Xe(t,7,bf(e.S)),5,e.T),t=zh(t,6,e.Z),e.W>0&&zh(t,4,e.Y/e.W),e.V!==0&&(n=Xe(n=u_(3),2,bf(e.V)),Qh(t,8,$f,n)),e.X!==0&&(e=Xe(n=u_(4),2,bf(e.X)),Qh(t,8,$f,e)),t}var IT=class{constructor(t,e,n){this.u=performance.now(),this.o=performance.now(),this.j=new Map,this.v=0,this.h=new uu,this.i=new uu,this.m=new CT(n),this.D=(function(i){switch(i){case"AudioClassifier":return 4;case"AudioEmbedder":return 5;case"TextClassifier":return 6;case"TextEmbedder":return 7;case"GestureRecognizer":return 8;case"HandDetector":return 9;case"HandLandmarker":return 10;case"ImageClassifier":return 11;case"ImageEmbedder":return 12;case"ImageSegmenter":return 13;case"ObjectDetector":return 14;case"FaceDetector":return 15;case"FaceLandmarker":return 16;case"InteractiveSegmenter":return 18;case"HolisticLandmarker":return 20;case"LlmInference":return 21;case"LanguageDetector":return 22;case"PoseLandmarker":return 23;case"UniversalEmbedder":return 28;case"SemanticRetriever":return 29;case"DecisionMaker":return 30;case"TextSummarizer":return 26;case"TextProofreader":return 27;case"AudioTranscriber":return 31;case"TextToSpeech":return 32;case"AudioDictation":return 33;case"MaskTracker":return 35;default:return 0}})(t),this.F=(function(i){switch(i){case"IMAGE":return 11;case"VIDEO":return 12;case"LIVE_STREAM":return 13;case"AUDIO_CLIPS":return 14;case"AUDIO_STREAM":return 15;default:return 10}})(e),t=new wT,typeof navigator>"u"?e=0:(e=navigator.userAgent,e=/Android/i.test(e)?1:/iPhone|iPad|iPod/i.test(e)?2:/Windows/i.test(e)?5:/Macintosh/i.test(e)?4:/Linux/i.test(e)?3:0),t=Xe(t,1,Cs(e)),t=Xe(t,2,Es("")),t=Xe(t,3,Es("")),t=Xe(t,4,Es("1.5.0")),t=Xe(t,5,Es("")),this.A=Xe(t,6,Cs((function(){var i=globalThis.__HOST_ENVIRONMENT__;if(typeof i=="string")switch(i){case"ANDROID":return 1;case"IOS":return 2;case"PYTHON":return 3;case"WEB":break;case"FLUTTER":return 5;case"FLUTTER_WEB":return 6;default:return 0}return 4})()))}ja(){var t=new bT;t=zh(t=Xe(t,1,Cs(this.F)),3,performance.now()-this.u),Jf(this,t=As(Yf(qf(new jf,this.D),0),3,hu,t)),this.o=performance.now()}ka(t){++this.h.V,this.j.set(t,performance.now())}la(t){++this.h.X,this.j.set(t,performance.now())}ma(t){var e=this.j.get(t);if(e!==void 0&&(this.j.delete(t),t=performance.now()-e,++this.h.W,this.h.Y+=t,this.h.T=Math.max(this.h.T,t),this.v=Math.max(this.v,t),performance.now()>this.o+3e4)){for(let[n,i]of this.j.entries())t=n,i<e&&(this.h.S++,this.j.delete(t));e={...this.h,Z:performance.now()-this.o},this.h.T=0,this.o=performance.now(),y_(this,e)}}ia(){var t={...this.h,S:this.h.S+this.j.size,T:this.v,Z:performance.now()-this.u};y_(this,t);var e=new ST;e=Ne(e,0,2,t=X1(this,t)),Jf(this,e=As(t=Yf(qf(new jf,this.D),2),5,hu,e))}close(){var t=this.m;typeof t.close=="function"?t.close():t.flush()}};function $1(t,e,n){return new IT(t,e,n)}function q1(){try{let t=globalThis.navigator?.crossOriginStorage;if(t&&typeof t.getFileHandle=="function")return t}catch{}}function ul(t){if(typeof t=="object"&&t!==null&&"name"in t&&typeof(t=t.name)=="string")return t}function Y1(t){if(t.buffer instanceof ArrayBuffer&&t.byteOffset===0&&t.byteLength===t.buffer.byteLength)return t.buffer;var e=new Uint8Array(t.byteLength);return e.set(t),e.buffer}async function Rf(t,e){var n=await fetch(t);if(!n.ok)throw Error(`${e} ${t} (${n.status})`);return new Uint8Array(await n.arrayBuffer())}async function PT(t,e,n,i,s){if(t=await(async function(r,a,o,l){try{var c=await r.getFileHandle({algorithm:"SHA-256",value:o},l==="same-site"?{create:!0}:Array.isArray(l)?{create:!0,origins:[...l]}:{create:!0,origins:l})}catch(h){if((r=ul(h))==="TypeError"||r==="SyntaxError")throw h;return void(r!=="QuotaExceededError"&&console.warn(`Cross-Origin Storage write could not start for ${a} (sha256: ${o}); continuing without verification:`,h))}if(c&&typeof c.createWritable=="function")try{return await c.createWritable()}catch(h){ul(h)!=="QuotaExceededError"&&console.warn(`Cross-Origin Storage write could not start for ${a} (sha256: ${o}); continuing without verification:`,h)}})(t,e,n,i)){i=!1;try{await t.write(Y1(s)),i=!0,await t.close()}catch(r){if(i||typeof t.abort!="function"||await t.abort(r).catch(()=>{}),(s=ul(r))==="DataError")throw Error(`SHA-256 mismatch for ${e}: downloaded bytes did not match expected hash ${n}.`);s!=="QuotaExceededError"&&console.warn(`Cross-Origin Storage write failed for ${e} (sha256: ${n}); continuing without verification:`,r)}}}async function j1(t,e,n,i="Failed to fetch:"){e=e.toLowerCase();var s=q1();if(!s)return Rf(t,i);var r=await(async function(a,o){try{var l=await a.getFileHandle({algorithm:"SHA-256",value:o})}catch(c){if((a=ul(c))==="NotFoundError")return{status:"miss"};if(a==="TypeError"||a==="SyntaxError")throw c;return a==="SecurityError"||a==="NotAllowedError"||console.warn(`Cross-Origin Storage lookup failed for sha256 ${o}; falling back to network:`,c),{status:"unavailable"}}if(!l||typeof l.getFile!="function")return{status:"unavailable"};try{return{status:"hit",file:await l.getFile()}}catch(c){return(a=ul(c))==="NotFoundError"?{status:"miss"}:(a==="SecurityError"||a==="NotAllowedError"||console.warn(`Cross-Origin Storage lookup failed for sha256 ${o}; falling back to network:`,c),{status:"unavailable"})}})(s,e);return r.status==="unavailable"?Rf(t,i):r.status==="hit"?new Uint8Array(await r.file.arrayBuffer()):(i=await Rf(t,i),await PT(s,t,e,n,i),i)}function Vp(){var t=navigator;return typeof OffscreenCanvas<"u"&&(!(function(e=navigator){return(e=e.userAgent).includes("Safari")&&!e.includes("Chrome")})(t)||!!((t=t.userAgent.match(/Version\/([\d]+).*Safari/))&&t.length>=1&&Number(t[1])>=17))}async function M_(t){if(typeof importScripts!="function"){let e=document.createElement("script");return e.src=t.toString(),e.crossOrigin="anonymous",new Promise((n,i)=>{e.addEventListener("load",()=>{n()},!1),e.addEventListener("error",s=>{i(s)},!1),document.body.appendChild(e)})}try{importScripts(t.toString())}catch(e){if(!(e instanceof TypeError))throw e;{let n=self.import;n?await n(t.toString()):await import(t.toString())}}}function Hp(t){return t.videoWidth!==void 0?[t.videoWidth,t.videoHeight]:t.naturalWidth!==void 0?[t.naturalWidth,t.naturalHeight]:t.displayWidth!==void 0?[t.displayWidth,t.displayHeight]:[t.width,t.height]}function Pe(t,e,n){t.o||console.error("No wasm multistream support detected: ensure dependency inclusion of :gl_graph_runner_internal_multi_input target"),n(e=t.l.stringToNewUTF8(e)),t.l._free(e)}function J1(t,e,n){if(!t.l.canvas)throw Error("No OpenGL canvas configured.");if(n?t.l._bindTextureToStream(n):t.l._bindTextureToCanvas(),!(n=t.l.canvas.getContext("webgl2")||t.l.canvas.getContext("webgl")))throw Error("Failed to obtain WebGL context from the provided canvas. `getContext()` should only be invoked with `webgl` or `webgl2`.");t.l.gpuOriginForWebTexturesIsBottomLeft&&n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!0),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,e),t.l.gpuOriginForWebTexturesIsBottomLeft&&n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1);var[i,s]=Hp(e);return!t.i||i===t.l.canvas.width&&s===t.l.canvas.height||(t.l.canvas.width=i,t.l.canvas.height=s),[i,s]}function S_(t,e,n){t.o||console.error("No wasm multistream support detected: ensure dependency inclusion of :gl_graph_runner_internal_multi_input target");var i=new Uint32Array(e.length);for(let s=0;s<e.length;s++)i[s]=t.l.stringToNewUTF8(e[s]);e=t.l._malloc(4*i.length),t.l.HEAPU32.set(i,e>>2),n(e);for(let s of i)t.l._free(s);t.l._free(e)}function Zi(t,e,n){t.l.simpleListeners=t.l.simpleListeners||{},t.l.simpleListeners[e]=n}function Qs(t,e,n){var i=[];t.l.simpleListeners=t.l.simpleListeners||{},t.l.simpleListeners[e]=(s,r,a)=>{r?(n(i,a),i=[]):i.push(s)}}var Z1=class{constructor(t,e){this.i=!0,this.l=t,this.h=null,this.j=0,this.o=typeof this.l._addIntToInputStream=="function",e!==void 0?this.l.canvas=e:Vp()?this.l.canvas=new OffscreenCanvas(1,1):(console.warn("OffscreenCanvas not supported and GraphRunner constructor glCanvas parameter is undefined. Creating backup canvas."),this.l.canvas=document.createElement("canvas"))}async initializeGraph(t){var e=await(await fetch(t)).arrayBuffer();t=!(t.endsWith(".pbtxt")||t.endsWith(".textproto")),this.setGraph(new Uint8Array(e),t)}setGraphFromString(t){this.setGraph(new TextEncoder().encode(t),!1)}setGraph(t,e){var n=t.length,i=this.l._malloc(n);this.l.HEAPU8.set(t,i),e?this.l._changeBinaryGraph(n,i):this.l._changeTextGraph(n,i),this.l._free(i)}configureAudio(t,e,n,i,s){this.l._configureAudio||console.warn('Attempting to use configureAudio without support for input audio. Is build dep ":gl_graph_runner_audio" missing?'),Pe(this,i||"input_audio",r=>{Pe(this,s=s||"audio_header",a=>{this.l._configureAudio(r,a,t,e??0,n)})})}setAutoResizeCanvas(t){this.i=t}setAutoRenderToScreen(t){this.l._setAutoRenderToScreen(t)}setGpuBufferVerticalFlip(t){this.l.gpuOriginForWebTexturesIsBottomLeft=t}ga(t){Zi(this,"__graph_config__",e=>{t(e)}),Pe(this,"__graph_config__",e=>{this.l._getGraphConfig(e,void 0)}),delete this.l.simpleListeners.__graph_config__}attachErrorListener(t){this.l.errorListener=t}attachEmptyPacketListener(t,e){this.l.emptyPacketListeners=this.l.emptyPacketListeners||{},this.l.emptyPacketListeners[t]=e}addAudioToStream(t,e,n){this.addAudioToStreamWithShape(t,0,0,e,n)}addAudioToStreamWithShape(t,e,n,i,s){var r=4*t.length;this.j!==r&&(this.h&&this.l._free(this.h),this.h=this.l._malloc(r),this.j=r),this.l.HEAPF32.set(t,this.h/4),Pe(this,i,a=>{this.l._addAudioToInputStream(this.h,e,n,a,s)})}addGpuBufferToStream(t,e,n){Pe(this,e,i=>{var[s,r]=J1(this,t,i);this.l._addBoundTextureToStream(i,s,r,n)})}addBoolToStream(t,e,n){Pe(this,e,i=>{this.l._addBoolToInputStream(t,i,n)})}addDoubleToStream(t,e,n){Pe(this,e,i=>{this.l._addDoubleToInputStream(t,i,n)})}addFloatToStream(t,e,n){Pe(this,e,i=>{this.l._addFloatToInputStream(t,i,n)})}addIntToStream(t,e,n){Pe(this,e,i=>{this.l._addIntToInputStream(t,i,n)})}addUintToStream(t,e,n){Pe(this,e,i=>{this.l._addUintToInputStream(t,i,n)})}addStringToStream(t,e,n){Pe(this,e,i=>{Pe(this,t,s=>{this.l._addStringToInputStream(s,i,n)})})}addStringRecordToStream(t,e,n){Pe(this,e,i=>{S_(this,Object.keys(t),s=>{S_(this,Object.values(t),r=>{this.l._addFlatHashMapToInputStream(s,r,Object.keys(t).length,i,n)})})})}addProtoToStream(t,e,n,i){Pe(this,n,s=>{Pe(this,e,r=>{var a=this.l._malloc(t.length);this.l.HEAPU8.set(t,a),this.l._addProtoToInputStream(a,t.length,r,s,i),this.l._free(a)})})}addEmptyPacketToStream(t,e){Pe(this,t,n=>{this.l._addEmptyPacketToInputStream(n,e)})}addBoolVectorToStream(t,e,n){Pe(this,e,i=>{var s=this.l._allocateBoolVector(t.length);if(!s)throw Error("Unable to allocate new bool vector on heap.");for(let r of t)this.l._addBoolVectorEntry(s,r);this.l._addBoolVectorToInputStream(s,i,n)})}addDoubleVectorToStream(t,e,n){Pe(this,e,i=>{var s=this.l._allocateDoubleVector(t.length);if(!s)throw Error("Unable to allocate new double vector on heap.");for(let r of t)this.l._addDoubleVectorEntry(s,r);this.l._addDoubleVectorToInputStream(s,i,n)})}addFloatVectorToStream(t,e,n){Pe(this,e,i=>{var s=this.l._allocateFloatVector(t.length);if(!s)throw Error("Unable to allocate new float vector on heap.");for(let r of t)this.l._addFloatVectorEntry(s,r);this.l._addFloatVectorToInputStream(s,i,n)})}addIntVectorToStream(t,e,n){Pe(this,e,i=>{var s=this.l._allocateIntVector(t.length);if(!s)throw Error("Unable to allocate new int vector on heap.");for(let r of t)this.l._addIntVectorEntry(s,r);this.l._addIntVectorToInputStream(s,i,n)})}addUintVectorToStream(t,e,n){Pe(this,e,i=>{var s=this.l._allocateUintVector(t.length);if(!s)throw Error("Unable to allocate new unsigned int vector on heap.");for(let r of t)this.l._addUintVectorEntry(s,r);this.l._addUintVectorToInputStream(s,i,n)})}addStringVectorToStream(t,e,n){Pe(this,e,i=>{var s=this.l._allocateStringVector(t.length);if(!s)throw Error("Unable to allocate new string vector on heap.");for(let r of t)Pe(this,r,a=>{this.l._addStringVectorEntry(s,a)});this.l._addStringVectorToInputStream(s,i,n)})}addBoolToInputSidePacket(t,e){Pe(this,e,n=>{this.l._addBoolToInputSidePacket(t,n)})}addDoubleToInputSidePacket(t,e){Pe(this,e,n=>{this.l._addDoubleToInputSidePacket(t,n)})}addFloatToInputSidePacket(t,e){Pe(this,e,n=>{this.l._addFloatToInputSidePacket(t,n)})}addIntToInputSidePacket(t,e){Pe(this,e,n=>{this.l._addIntToInputSidePacket(t,n)})}addUintToInputSidePacket(t,e){Pe(this,e,n=>{this.l._addUintToInputSidePacket(t,n)})}addStringToInputSidePacket(t,e){Pe(this,e,n=>{Pe(this,t,i=>{this.l._addStringToInputSidePacket(i,n)})})}addProtoToInputSidePacket(t,e,n){Pe(this,n,i=>{Pe(this,e,s=>{var r=this.l._malloc(t.length);this.l.HEAPU8.set(t,r),this.l._addProtoToInputSidePacket(r,t.length,s,i),this.l._free(r)})})}addBoolVectorToInputSidePacket(t,e){Pe(this,e,n=>{var i=this.l._allocateBoolVector(t.length);if(!i)throw Error("Unable to allocate new bool vector on heap.");for(let s of t)this.l._addBoolVectorEntry(i,s);this.l._addBoolVectorToInputSidePacket(i,n)})}addDoubleVectorToInputSidePacket(t,e){Pe(this,e,n=>{var i=this.l._allocateDoubleVector(t.length);if(!i)throw Error("Unable to allocate new double vector on heap.");for(let s of t)this.l._addDoubleVectorEntry(i,s);this.l._addDoubleVectorToInputSidePacket(i,n)})}addFloatVectorToInputSidePacket(t,e){Pe(this,e,n=>{var i=this.l._allocateFloatVector(t.length);if(!i)throw Error("Unable to allocate new float vector on heap.");for(let s of t)this.l._addFloatVectorEntry(i,s);this.l._addFloatVectorToInputSidePacket(i,n)})}addIntVectorToInputSidePacket(t,e){Pe(this,e,n=>{var i=this.l._allocateIntVector(t.length);if(!i)throw Error("Unable to allocate new int vector on heap.");for(let s of t)this.l._addIntVectorEntry(i,s);this.l._addIntVectorToInputSidePacket(i,n)})}addUintVectorToInputSidePacket(t,e){Pe(this,e,n=>{var i=this.l._allocateUintVector(t.length);if(!i)throw Error("Unable to allocate new unsigned int vector on heap.");for(let s of t)this.l._addUintVectorEntry(i,s);this.l._addUintVectorToInputSidePacket(i,n)})}addStringVectorToInputSidePacket(t,e){Pe(this,e,n=>{var i=this.l._allocateStringVector(t.length);if(!i)throw Error("Unable to allocate new string vector on heap.");for(let s of t)Pe(this,s,r=>{this.l._addStringVectorEntry(i,r)});this.l._addStringVectorToInputSidePacket(i,n)})}attachBoolListener(t,e){Zi(this,t,e),Pe(this,t,n=>{this.l._attachBoolListener(n)})}attachBoolVectorListener(t,e){Qs(this,t,e),Pe(this,t,n=>{this.l._attachBoolVectorListener(n)})}attachIntListener(t,e){Zi(this,t,e),Pe(this,t,n=>{this.l._attachIntListener(n)})}attachIntVectorListener(t,e){Qs(this,t,e),Pe(this,t,n=>{this.l._attachIntVectorListener(n)})}attachUintListener(t,e){Zi(this,t,e),Pe(this,t,n=>{this.l._attachUintListener(n)})}attachUintVectorListener(t,e){Qs(this,t,e),Pe(this,t,n=>{this.l._attachUintVectorListener(n)})}attachDoubleListener(t,e){Zi(this,t,e),Pe(this,t,n=>{this.l._attachDoubleListener(n)})}attachDoubleVectorListener(t,e){Qs(this,t,e),Pe(this,t,n=>{this.l._attachDoubleVectorListener(n)})}attachFloatListener(t,e){Zi(this,t,e),Pe(this,t,n=>{this.l._attachFloatListener(n)})}attachFloatVectorListener(t,e){Qs(this,t,e),Pe(this,t,n=>{this.l._attachFloatVectorListener(n)})}attachStringListener(t,e){Zi(this,t,e),Pe(this,t,n=>{this.l._attachStringListener(n)})}attachStringVectorListener(t,e){Qs(this,t,e),Pe(this,t,n=>{this.l._attachStringVectorListener(n)})}attachProtoListener(t,e,n){Zi(this,t,e),Pe(this,t,i=>{this.l._attachProtoListener(i,n||!1)})}attachProtoVectorListener(t,e,n){Qs(this,t,e),Pe(this,t,i=>{this.l._attachProtoVectorListener(i,n||!1)})}attachAudioListener(t,e,n){this.l._attachAudioListener||console.warn('Attempting to use attachAudioListener without support for output audio. Is build dep ":gl_graph_runner_audio_out" missing?'),Zi(this,t,(i,s)=>{i=new Float32Array(i.buffer,i.byteOffset,i.length/4),e(i,s)}),Pe(this,t,i=>{this.l._attachAudioListener(i,n||!1)})}finishProcessing(){this.l._waitUntilIdle()}closeGraph(){this.l._closeGraph(),this.l.simpleListeners=void 0,this.l.emptyPacketListeners=void 0}},K1=async(t,e,n,i,s)=>{if(e&&await M_(e),!self.ModuleFactory)throw Error("ModuleFactory not set.");var r,a=!1,o=!1;try{let h=self.ModuleFactory.wasmHash;if(n&&(await M_(n),!self.ModuleFactory))throw Error("ModuleFactory not set.");let u=self.ModuleFactory;var l=self.Module;if(o=!0,self.ModuleFactory=void 0,a=!0,s&&s.crossOriginStorage!==void 0&&s.crossOriginStorage!==!1&&!s.instantiateWasm&&!l?.instantiateWasm){let p=s,_=typeof p.locateFile=="function"?v=>p.locateFile(v):void 0;(r=await(async function(v){var f=v.scope===!1?void 0:v.scope;if(f!==void 0&&q1()){if(v.wasmHash){var g=(function(T,x){var m=T?.split(/[?#]/)[0],b=m?.slice(m.lastIndexOf("/")+1),C=b&&/\.m?js$/.test(b)?b.replace(/\.m?js$/,".wasm"):"module.wasm";return x?x(C):T&&m!==void 0?(T=T.slice(m.length),b&&/\.m?js$/.test(b)?`${m.replace(/\.m?js$/,".wasm")}${T}`:`${m.slice(0,m.lastIndexOf("/")+1)}${C}${T}`):C})(v.La,v.locateFile);v=await j1(g,v.wasmHash,f,"Failed to fetch Wasm binary:");var S,A=await WebAssembly.compile(Y1(v)),w=!1;return(v=new Promise((T,x)=>{S=x})).catch(()=>{}),{instantiateWasm:(T,x)=>{var m=A;return w||!m||(async()=>{try{let b=await WebAssembly.instantiate(m,T);w||x(b,m)}catch(b){w||S?.(b)}finally{A=S=void 0}})(),{}},Ea:v,cancel(){w=!0,A=S=void 0}}}console.warn("crossOriginStorage is enabled for Wasm fileset, but the Wasm loader script does not carry an embedded wasmHash. Loading Wasm without Cross-Origin Storage.")}})({scope:s.crossOriginStorage,wasmHash:h,La:e?.toString(),locateFile:_}))&&(s={...p,..._?{locateFile:_}:{},instantiateWasm:r.instantiateWasm})}l&&s&&(l.locateFile=s.locateFile,s.mainScriptUrlOrBlob&&(l.mainScriptUrlOrBlob=s.mainScriptUrlOrBlob),s.instantiateWasm&&(l.instantiateWasm=s.instantiateWasm));let d=u(l??s);var c=r?await Promise.race([d,r.Ea]):await d}finally{r?.cancel(),a||(self.ModuleFactory=void 0),(!o||l!==void 0&&self.Module===l)&&(self.Module=void 0)}return new t(c,i)};function Q1(t){return class extends t{get ra(){return this.l}ha(){if(typeof this.ra._mediapipeLoggerGetEncodedApiKey=="function"){let e=this.ra._mediapipeLoggerGetEncodedApiKey();return this.ra._decodeBase64(e)}}}}function ex(t){return class extends t{Ha(){this.l._registerModelResourcesGraphService()}}}var LT=Q1(ex(Z1)),DT=class extends LT{};async function NT(t,e,n,i){return(function(s,r){r=r.runningMode??"";var a=s.h.ha();s.j=$1(s.D(),r,a)})(t=await K1(t,n.wasmLoaderPath,n.assetLoaderPath,e,{locateFile:s=>s.endsWith(".wasm")?n.wasmBinaryPath.toString():n.assetBinaryPath&&s.endsWith(".data")?n.assetBinaryPath.toString():s,...n.crossOriginStorage!==void 0?{crossOriginStorage:n.crossOriginStorage}:{}}),i),await t.C(i),t}async function Xh(t,e,n,i){return NT(t,e,n,i)}function Oh(t,e,n){try{t.h.l.FS_unlink(`/${n}`)}catch{}t.h.l.FS_createDataFile("/",n,e,!0,!1,!0),Zf(t,`/${n}`)}function Zf(t,e){var n=pt(t.baseOptions,cu,1)||new cu;typeof e=="string"?(Xe(n,2,Es(e)),Xe(n,1)):e instanceof Uint8Array&&(Xe(n,1,_u(e,!1)),Xe(n,2)),Ne(t.baseOptions,0,1,n)}function b_(t){try{let e=t.K.length;if(e===1)throw Error(t.K[0].message);if(e>1)throw Error("Encountered multiple errors: "+t.K.map(n=>n.message).join(", "))}finally{t.K=[]}}function Ce(t,e){t.H=Math.max(t.H,e)}function Wp(t,e){t.F=new Zn,hi(t.F,2,"PassThroughCalculator"),kt(t.F,"free_memory"),ft(t.F,"free_memory_unused_out"),jt(e,"free_memory"),Pi(e,t.F)}function du(t,e){kt(t.F,e),ft(t.F,e+"_unused_out")}function Xp(t){t.h.addBoolToStream(!0,"free_memory",t.H)}var fu=class{constructor(t){this.h=t,this.K=[],this.H=0,this.h.setAutoRenderToScreen(!1)}v(t,e=!0,n=!1,i=!1){if(t.baseOptions?.modelAssetBuffer&&t.baseOptions?.modelAssetPath)throw Error("Cannot set both baseOptions.modelAssetPath and baseOptions.modelAssetBuffer");var s=t.baseOptions?(function(r){var a=r.crossOriginStorage===!1?void 0:r.crossOriginStorage;if(r.modelAssetSha256!==void 0){if(typeof r.modelAssetSha256!="string"||r.modelAssetSha256.length===0)throw Error("baseOptions.modelAssetSha256 must be a non-empty string.");var o=r.modelAssetSha256.toLowerCase()}var l=!!r.modelAssetPath;if(r=!!r.modelAssetBuffer,o!==void 0&&!l)throw Error("baseOptions.modelAssetSha256 can only be set together with baseOptions.modelAssetPath.");if(a!==void 0){if(r)throw Error("baseOptions.crossOriginStorage cannot be used with baseOptions.modelAssetBuffer.");if(!l)throw Error("baseOptions.crossOriginStorage requires baseOptions.modelAssetPath and baseOptions.modelAssetSha256.");if(o===void 0)throw Error("baseOptions.crossOriginStorage with baseOptions.modelAssetPath requires baseOptions.modelAssetSha256.")}return{wa:o,scope:a}})(t.baseOptions):{};if(e){let r=t.baseOptions||{};if(!(pt(this.baseOptions,cu,1)?.h()||pt(this.baseOptions,cu,1)?.i()||t.baseOptions?.modelAssetBuffer||t.baseOptions?.modelAssetPath))throw Error("Either baseOptions.modelAssetPath or baseOptions.modelAssetBuffer must be set");(function(o,l,c=!1){var h=pt(o.baseOptions,lu,3);if(!h){var u=h=new lu,d=new t_;As(u,4,Rs,d)}"delegate"in l&&(l.delegate==="GPU"?(l=h,u=new d1,As(l,2,Rs,u)):(l=h,u=new t_,As(l,4,Rs,u))),c&&(c=h.i(),l=h.h()||c?.h()===!0,c=new p1,l?Ne(c,0,9,l=new Ow):Ne(c,0,8,l=new Uw),As(h,6,Rs,c)),Ne(o.baseOptions,0,3,h)})(this,r,i);let a=n?"model.litertlm":"model.dat";if(r.modelAssetPath)return s.scope!==void 0&&s.wa!==void 0?j1(r.modelAssetPath.toString(),s.wa,s.scope).then(o=>{Oh(this,o,a),this.o(),this.J()}):fetch(r.modelAssetPath.toString()).then(o=>{if(o.ok)return o.arrayBuffer();throw Error(`Failed to fetch model: ${r.modelAssetPath} (${o.status})`)}).then(o=>{Oh(this,new Uint8Array(o),a),this.o(),this.J()});if(r.modelAssetBuffer instanceof Uint8Array)n?Oh(this,r.modelAssetBuffer,a):Zf(this,r.modelAssetBuffer);else if(r.modelAssetBuffer)return(async function(o){for(var l=[],c=0;;){let{done:h,value:u}=await o.read();if(h)break;l.push(u),c+=u.length}if(l.length===0)return new Uint8Array(0);if(l.length===1)return l[0];o=new Uint8Array(c),c=0;for(let h of l)o.set(h,c),c+=h.length;return o})(r.modelAssetBuffer).then(o=>{n?Oh(this,o,a):Zf(this,o),this.o(),this.J()})}return this.o(),this.J(),Promise.resolve()}J(){}ga(){var t;if(this.h.ga(e=>{t=kw(e)}),!t)throw Error("Failed to retrieve CalculatorGraphConfig");return t}setGraph(t,e){this.h.attachErrorListener((n,i)=>{this.K.push(Error(i))}),this.h.Ha(),this.h.setGraph(t,e),this.j?.ja(),this.F=void 0,this.H=0,b_(this)}finishProcessing(t){this.h.finishProcessing(),b_(this),this.j&&t!==void 0&&this.j.ma(t)}close(){this.F=void 0,this.j?.ia(),this.j?.close(),this.h.closeGraph()}};fu.prototype.close=fu.prototype.close;var FT=["shader-f16","subgroups"],UT=["maxBufferSize","maxStorageBufferBindingSize","maxStorageBuffersPerShaderStage","maxComputeWorkgroupStorageSize","maxTextureDimension2D"];async function OT(t){var e=typeof navigator<"u"?navigator.gpu:void 0;t=(function(i){i=[i];var s=globalThis.Module;return typeof s=="object"&&s!=null&&i.push(s),i})(t);var n=t[0].preinitializedWebGPUDevice;if(!n){if(!e)return!1;try{let i=await e.requestAdapter({powerPreference:"high-performance"});if(!i||(function(r){return!!r.isFallbackAdapter||(r=r.info,/swiftshader|llvmpipe|software|lavapipe/i.test(`${r?.vendor??""} ${r?.architecture??""} ${r?.description??""}`))})(i))return!1;e={};let s=i.limits;for(let r of UT){let a=s[r];typeof a=="number"&&(e[r]=a)}if(!(n=await i.requestDevice({requiredFeatures:FT.filter(r=>i.features.has(r)),requiredLimits:e})).adapterInfo&&i.info)try{Object.defineProperty(n,"adapterInfo",{value:i.info,writable:!0,configurable:!0})}catch{}}catch(i){return console.warn("WebGPU device initialization failed:",i),!1}}for(let i of t)i.preinitializedWebGPUDevice=n;return!0}function Cn(t,e){if(!t)throw Error(`Unable to obtain required WebGL resource: ${e}`);return t}var Kf=class{constructor(e,n,i,s){this.h=e,this.j=n,this.o=i,this.i=s}bind(){this.h.bindVertexArray(this.j)}close(){this.h.deleteVertexArray(this.j),this.h.deleteBuffer(this.o),this.h.deleteBuffer(this.i)}};function w_(t,e,n){var i=t.h;if(n=Cn(i.createShader(n),"Failed to create WebGL shader"),i.shaderSource(n,e),i.compileShader(n),!i.getShaderParameter(n,i.COMPILE_STATUS))throw Error(`Could not compile WebGL shader: ${i.getShaderInfoLog(n)}`);return i.attachShader(t.j,n),n}function T_(t,e){var n=t.h,i=Cn(n.createVertexArray(),"Failed to create vertex array");n.bindVertexArray(i);var s=Cn(n.createBuffer(),"Failed to create buffer");n.bindBuffer(n.ARRAY_BUFFER,s),n.enableVertexAttribArray(t.K),n.vertexAttribPointer(t.K,2,n.FLOAT,!1,0,0),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),n.STATIC_DRAW);var r=Cn(n.createBuffer(),"Failed to create buffer");return n.bindBuffer(n.ARRAY_BUFFER,r),n.enableVertexAttribArray(t.J),n.vertexAttribPointer(t.J,2,n.FLOAT,!1,0,0),n.bufferData(n.ARRAY_BUFFER,new Float32Array(e?[0,1,0,0,1,0,1,1]:[0,0,0,1,1,1,1,0]),n.STATIC_DRAW),n.bindBuffer(n.ARRAY_BUFFER,null),n.bindVertexArray(null),new Kf(n,i,s,r)}function $p(t,e){if(t.h){if(e!==t.h)throw Error("Cannot change GL context once initialized")}else t.h=e}function Tl(t,e,n,i){return $p(t,e),t.j||(t.o(),t.H()),n?(t.m||(t.m=T_(t,!0)),n=t.m):(t.F||(t.F=T_(t,!1)),n=t.F),e.useProgram(t.j),n.bind(),t.i(),t=i(),n.h.bindVertexArray(null),t}function tr(t,e,n){return $p(t,e),t=Cn(e.createTexture(),"Failed to create texture"),e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,n??e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,n??e.LINEAR),e.bindTexture(e.TEXTURE_2D,null),t}function Ou(t,e,n){$p(t,e),t.D||(t.D=Cn(e.createFramebuffer(),"Failed to create framebuffe.")),e.bindFramebuffer(e.FRAMEBUFFER,t.D),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,n,0)}function qp(t){t.h?.bindFramebuffer(t.h.FRAMEBUFFER,null)}var jr=class{A(){return`
  precision mediump float;
  varying vec2 vTex;
  uniform sampler2D inputTexture;
  void main() {
    gl_FragColor = texture2D(inputTexture, vTex);
  }
 `}o(){var t=this.h;if(this.j=Cn(t.createProgram(),"Failed to create WebGL program"),this.U=w_(this,`
  attribute vec2 aVertex;
  attribute vec2 aTex;
  varying vec2 vTex;
  void main(void) {
    gl_Position = vec4(aVertex, 0.0, 1.0);
    vTex = aTex;
  }`,t.VERTEX_SHADER),this.R=w_(this,this.A(),t.FRAGMENT_SHADER),t.linkProgram(this.j),!t.getProgramParameter(this.j,t.LINK_STATUS))throw Error(`Error during program linking: ${t.getProgramInfoLog(this.j)}`);this.K=t.getAttribLocation(this.j,"aVertex"),this.J=t.getAttribLocation(this.j,"aTex")}H(){}i(){}close(){if(this.j){let t=this.h;t.deleteProgram(this.j),t.deleteShader(this.U),t.deleteShader(this.R)}this.D&&this.h.deleteFramebuffer(this.D),this.F&&this.F.close(),this.m&&this.m.close()}},BT=class extends jr{A(){return`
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
 `}H(){var t=this.h;t.activeTexture(t.TEXTURE1),this.u=tr(this,t,t.LINEAR),t.activeTexture(t.TEXTURE2),this.v=tr(this,t,t.NEAREST)}o(){super.o();var t=this.h;this.I=Cn(t.getUniformLocation(this.j,"backgroundTexture"),"Uniform location"),this.M=Cn(t.getUniformLocation(this.j,"colorMappingTexture"),"Uniform location"),this.L=Cn(t.getUniformLocation(this.j,"maskTexture"),"Uniform location")}i(){super.i();var t=this.h;t.uniform1i(this.L,0),t.uniform1i(this.I,1),t.uniform1i(this.M,2)}close(){this.u&&this.h.deleteTexture(this.u),this.v&&this.h.deleteTexture(this.v),super.close()}},kT=class extends jr{A(){return`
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
 `}H(){var t=this.h;t.activeTexture(t.TEXTURE1),this.v=tr(this,t),t.activeTexture(t.TEXTURE2),this.u=tr(this,t)}o(){super.o();var t=this.h;this.L=Cn(t.getUniformLocation(this.j,"defaultTexture"),"Uniform location"),this.I=Cn(t.getUniformLocation(this.j,"overlayTexture"),"Uniform location"),this.G=Cn(t.getUniformLocation(this.j,"maskTexture"),"Uniform location")}i(){super.i();var t=this.h;t.uniform1i(this.G,0),t.uniform1i(this.L,1),t.uniform1i(this.I,2)}close(){this.v&&this.h.deleteTexture(this.v),this.u&&this.h.deleteTexture(this.u),super.close()}};function Ts(t,e){switch(e){case 0:return t.h.find(n=>n instanceof Uint8Array);case 1:return t.h.find(n=>n instanceof Float32Array);case 2:return t.h.find(n=>typeof WebGLTexture<"u"&&n instanceof WebGLTexture);default:throw Error(`Type is not supported: ${e}`)}}function Qf(t){var e=Ts(t,1);if(!e){if(e=Ts(t,0))e=new Float32Array(e).map(i=>i/255);else{e=new Float32Array(t.width*t.height);let i=Ya(t);var n=Yp(t);if(Ou(n,i,tx(t)),"iPad Simulator;iPhone Simulator;iPod Simulator;iPad;iPhone;iPod".split(";").includes(navigator.platform)||navigator.userAgent.includes("Mac")&&"document"in self&&"ontouchend"in self.document){n=new Float32Array(t.width*t.height*4),i.readPixels(0,0,t.width,t.height,i.RGBA,i.FLOAT,n);for(let s=0,r=0;s<e.length;++s,r+=4)e[s]=n[r]}else i.readPixels(0,0,t.width,t.height,i.RED,i.FLOAT,e)}t.h.push(e)}return e}function tx(t){var e=Ts(t,2);if(!e){let n=Ya(t);e=ix(t);let i=Qf(t),s=nx(t);n.texImage2D(n.TEXTURE_2D,0,s,t.width,t.height,0,n.RED,n.FLOAT,i),ep(t)}return e}function Ya(t){if(!t.canvas)throw Error("Conversion to different image formats require that a canvas is passed when initializing the image.");return t.i||(t.i=Cn(t.canvas.getContext("webgl2"),"You cannot use a canvas that is already bound to a different type of rendering context.")),t.i}function nx(t){if(t=Ya(t),!Bh)if(t.getExtension("EXT_color_buffer_float")&&t.getExtension("OES_texture_float_linear")&&t.getExtension("EXT_float_blend"))Bh=t.R32F;else{if(!t.getExtension("EXT_color_buffer_half_float"))throw Error("GPU does not fully support 4-channel float32 or float16 formats");Bh=t.R16F}return Bh}function Yp(t){return t.o||(t.o=new jr),t.o}function ix(t){var e=Ya(t);e.viewport(0,0,t.width,t.height),e.activeTexture(e.TEXTURE0);var n=Ts(t,2);return n||(n=tr(Yp(t),e,t.v?e.LINEAR:e.NEAREST),t.h.push(n),t.m=!0),e.bindTexture(e.TEXTURE_2D,n),n}function ep(t){t.i.bindTexture(t.i.TEXTURE_2D,null)}var Bh,$t=class{constructor(t,e,n,i,s,r,a){this.h=t,this.v=e,this.m=n,this.canvas=i,this.o=s,this.width=r,this.height=a,this.m&&--E_===0&&console.error("You seem to be creating MPMask instances without invoking .close(). This leaks resources.")}J(){return!!Ts(this,0)}H(){return!!Ts(this,1)}D(){return!!Ts(this,2)}A(){return(e=Ts(t=this,0))||(e=Qf(t),e=new Uint8Array(e.map(n=>Math.round(255*n))),t.h.push(e)),e;var t,e}u(){return Qf(this)}j(){return tx(this)}F(){var t=[];for(let e of this.h){let n;if(e instanceof Uint8Array)n=new Uint8Array(e);else if(e instanceof Float32Array)n=new Float32Array(e);else{if(!(e instanceof WebGLTexture))throw Error(`Type is not supported: ${e}`);{let i=Ya(this),s=Yp(this);i.activeTexture(i.TEXTURE1),n=tr(s,i,this.v?i.LINEAR:i.NEAREST),i.bindTexture(i.TEXTURE_2D,n);let r=nx(this);i.texImage2D(i.TEXTURE_2D,0,r,this.width,this.height,0,i.RED,i.FLOAT,null),i.bindTexture(i.TEXTURE_2D,null),Ou(s,i,n),Tl(s,i,!1,()=>{ix(this),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),i.drawArrays(i.TRIANGLE_FAN,0,4),ep(this)}),qp(s),ep(this)}}t.push(n)}return new $t(t,this.v,this.D(),this.canvas,this.o,this.width,this.height)}close(){this.m&&Ya(this).deleteTexture(Ts(this,2)),E_=-1}};$t.prototype.close=$t.prototype.close,$t.prototype.clone=$t.prototype.F,$t.prototype.getAsWebGLTexture=$t.prototype.j,$t.prototype.getAsFloat32Array=$t.prototype.u,$t.prototype.getAsUint8Array=$t.prototype.A,$t.prototype.hasWebGLTexture=$t.prototype.D,$t.prototype.hasFloat32Array=$t.prototype.H,$t.prototype.hasUint8Array=$t.prototype.J;var E_=250,zT={color:"white",lineWidth:4,radius:6};function Cf(t){return{...zT,fillColor:(t=t||{}).color,...t}}function Ss(t,e){return t instanceof Function?t(e):t}function A_(t,e,n){return Math.max(Math.min(e,n),Math.min(Math.max(e,n),t))}function sl(t){if(!t.i)throw Error("CPU rendering requested but CanvasRenderingContext2D not provided.");return t.i}function gl(t){if(!t.v)throw Error("GPU rendering requested but WebGL2RenderingContext not provided.");return t.v}function R_(t,e,n){if(e.D())n(e.j());else{let i=e.H()?e.u():e.A();t.o=t.o??new jr;let s=gl(t);n((t=new $t([i],e.v,!1,s.canvas,t.o,e.width,e.height)).j()),t.close()}}function C_(t,e,n,i){var s=(function(o){return o.h||(o.h=new BT),o.h})(t),r=gl(t),a=Array.isArray(n)?new ImageData(new Uint8ClampedArray(n),1,1):n;Tl(s,r,!0,()=>{(function(l,c,h,u){var d=l.h;if(d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,c),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,l.u),d.texImage2D(d.TEXTURE_2D,0,d.RGBA,d.RGBA,d.UNSIGNED_BYTE,h),l.G&&(function(p,_){if(p!==_)return!1;p=p.entries(),_=_.entries();for(let[v,f]of p){p=v;let g=f,S=_.next();if(S.done)return!1;let[A,w]=S.value;if(p!==A||g[0]!==w[0]||g[1]!==w[1]||g[2]!==w[2]||g[3]!==w[3])return!1}return!!_.next().done})(l.G,u))d.activeTexture(d.TEXTURE2),d.bindTexture(d.TEXTURE_2D,l.v);else{l.G=u;let p=Array(1024).fill(0);u.forEach((_,v)=>{if(_.length!==4)throw Error(`Color at index ${v} is not a four-channel value.`);p[4*v]=_[0],p[4*v+1]=_[1],p[4*v+2]=_[2],p[4*v+3]=_[3]}),d.activeTexture(d.TEXTURE2),d.bindTexture(d.TEXTURE_2D,l.v),d.texImage2D(d.TEXTURE_2D,0,d.RGBA,256,1,0,d.RGBA,d.UNSIGNED_BYTE,new Uint8Array(p))}})(s,e,a,i),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),r.drawArrays(r.TRIANGLE_FAN,0,4);var o=s.h;o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,null),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,null),o.activeTexture(o.TEXTURE2),o.bindTexture(o.TEXTURE_2D,null)})}function I_(t,e,n,i){var s=gl(t),r=(function(l){return l.j||(l.j=new kT),l.j})(t),a=Array.isArray(n)?new ImageData(new Uint8ClampedArray(n),1,1):n,o=Array.isArray(i)?new ImageData(new Uint8ClampedArray(i),1,1):i;Tl(r,s,!0,()=>{var l=r.h;l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,e),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,r.v),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,a),l.activeTexture(l.TEXTURE2),l.bindTexture(l.TEXTURE_2D,r.u),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,o),s.clearColor(0,0,0,0),s.clear(s.COLOR_BUFFER_BIT),s.drawArrays(s.TRIANGLE_FAN,0,4),s.bindTexture(s.TEXTURE_2D,null),(l=r.h).activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,null),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,null),l.activeTexture(l.TEXTURE2),l.bindTexture(l.TEXTURE_2D,null)})}var Fn=class{constructor(t,e){typeof CanvasRenderingContext2D<"u"&&t instanceof CanvasRenderingContext2D||t instanceof OffscreenCanvasRenderingContext2D?(this.i=t,this.v=e):this.v=t}A(t,e){if(t){var n=sl(this);e=Cf(e),n.save();var i=n.canvas,s=0;for(let r of t)n.fillStyle=Ss(e.fillColor,{index:s,from:r}),n.strokeStyle=Ss(e.color,{index:s,from:r}),n.lineWidth=Ss(e.lineWidth,{index:s,from:r}),(t=new Path2D).arc(r.x*i.width,r.y*i.height,Ss(e.radius,{index:s,from:r}),0,2*Math.PI),n.fill(t),n.stroke(t),++s;n.restore()}}u(t,e,n){if(t&&e){var i=sl(this);n=Cf(n),i.save();var s=i.canvas,r=0;for(let a of e){i.beginPath(),e=t[a.start];let o=t[a.end];e&&o&&(i.strokeStyle=Ss(n.color,{index:r,from:e,to:o}),i.lineWidth=Ss(n.lineWidth,{index:r,from:e,to:o}),i.moveTo(e.x*s.width,e.y*s.height),i.lineTo(o.x*s.width,o.y*s.height)),++r,i.stroke()}i.restore()}}D(t,e){var n=sl(this);e=Cf(e),n.save(),n.beginPath(),n.lineWidth=Ss(e.lineWidth,{}),n.strokeStyle=Ss(e.color,{}),n.fillStyle=Ss(e.fillColor,{}),n.moveTo(t.originX,t.originY),n.lineTo(t.originX+t.width,t.originY),n.lineTo(t.originX+t.width,t.originY+t.height),n.lineTo(t.originX,t.originY+t.height),n.lineTo(t.originX,t.originY),n.stroke(),n.fill(),n.restore()}m(t,e,n=[0,0,0,255]){this.i?(function(i,s,r,a){var o=gl(i);R_(i,s,l=>{C_(i,l,r,a),(l=sl(i)).drawImage(o.canvas,0,0,l.canvas.width,l.canvas.height)})})(this,t,n,e):C_(this,t.j(),n,e)}F(t,e,n){this.i?(function(i,s,r,a){var o=gl(i);R_(i,s,l=>{I_(i,l,r,a),(l=sl(i)).drawImage(o.canvas,0,0,l.canvas.width,l.canvas.height)})})(this,t,e,n):I_(this,t.j(),e,n)}close(){this.h?.close(),this.h=void 0,this.j?.close(),this.j=void 0,this.o?.close(),this.o=void 0}};function Ki(t,e){switch(e){case 0:return t.h.find(n=>n instanceof ImageData);case 1:return t.h.find(n=>typeof ImageBitmap<"u"&&n instanceof ImageBitmap);case 2:return t.h.find(n=>typeof WebGLTexture<"u"&&n instanceof WebGLTexture);default:throw Error(`Type is not supported: ${e}`)}}function sx(t){var e=Ki(t,0);if(!e){e=ja(t);let n=Bu(t),i=new Uint8Array(t.width*t.height*4);Ou(n,e,$h(t)),e.readPixels(0,0,t.width,t.height,e.RGBA,e.UNSIGNED_BYTE,i),qp(n),e=new ImageData(new Uint8ClampedArray(i.buffer),t.width,t.height),t.h.push(e)}return e}function $h(t){var e=Ki(t,2);if(!e){let n=ja(t);e=qh(t);let i=Ki(t,1)||sx(t);n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,i),ll(t)}return e}function ja(t){if(!t.canvas)throw Error("Conversion to different image formats require that a canvas is passed when initializing the image.");return t.j||(t.j=Cn(t.canvas.getContext("webgl2"),"You cannot use a canvas that is already bound to a different type of rendering context.")),t.j}function Bu(t){return t.i||(t.i=new jr),t.i}function qh(t){var e=ja(t);e.viewport(0,0,t.width,t.height),e.activeTexture(e.TEXTURE0);var n=Ki(t,2);return n||(n=tr(Bu(t),e),t.h.push(n),t.o=!0),e.bindTexture(e.TEXTURE_2D,n),n}function ll(t){t.j.bindTexture(t.j.TEXTURE_2D,null)}function P_(t){var e=ja(t);return Tl(Bu(t),e,!0,()=>(function(n,i){var s=n.canvas;if(s.width===n.width&&s.height===n.height)return i();var r=s.width,a=s.height;return s.width=n.width,s.height=n.height,n=i(),s.width=r,s.height=a,n})(t,()=>{if(e.bindFramebuffer(e.FRAMEBUFFER,null),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLE_FAN,0,4),!(t.canvas instanceof OffscreenCanvas))throw Error("Conversion to ImageBitmap requires that the MediaPipe Tasks is initialized with an OffscreenCanvas");return t.canvas.transferToImageBitmap()}))}Fn.prototype.close=Fn.prototype.close,Fn.prototype.drawConfidenceMask=Fn.prototype.F,Fn.prototype.drawCategoryMask=Fn.prototype.m,Fn.prototype.drawBoundingBox=Fn.prototype.D,Fn.prototype.drawConnectors=Fn.prototype.u,Fn.prototype.drawLandmarks=Fn.prototype.A,Fn.lerp=function(t,e,n,i,s){return A_(i*(1-(t-e)/(n-e))+s*(1-(n-t)/(n-e)),i,s)},Fn.clamp=A_;var ln=class{constructor(t,e,n,i,s,r,a){this.h=t,this.v=e,this.o=n,this.canvas=i,this.i=s,this.width=r,this.height=a,(this.v||this.o)&&--L_===0&&console.error("You seem to be creating MPImage instances without invoking .close(). This leaks resources.")}J(){return!!Ki(this,0)}m(){return!!Ki(this,1)}D(){return!!Ki(this,2)}H(){return sx(this)}A(){var t=Ki(this,1);return t||($h(this),qh(this),t=P_(this),ll(this),this.h.push(t),this.v=!0),t}u(){return $h(this)}F(){var t=[];for(let e of this.h){let n;if(e instanceof ImageData)n=new ImageData(e.data,this.width,this.height);else if(e instanceof WebGLTexture){let i=ja(this),s=Bu(this);i.activeTexture(i.TEXTURE1),n=tr(s,i),i.bindTexture(i.TEXTURE_2D,n),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,this.width,this.height,0,i.RGBA,i.UNSIGNED_BYTE,null),i.bindTexture(i.TEXTURE_2D,null),Ou(s,i,n),Tl(s,i,!1,()=>{qh(this),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),i.drawArrays(i.TRIANGLE_FAN,0,4),ll(this)}),qp(s),ll(this)}else{if(!(e instanceof ImageBitmap))throw Error(`Type is not supported: ${e}`);$h(this),qh(this),n=P_(this),ll(this)}t.push(n)}return new ln(t,this.m(),this.D(),this.canvas,this.i,this.width,this.height)}close(){this.v&&Ki(this,1).close(),this.o&&ja(this).deleteTexture(Ki(this,2)),L_=-1}};ln.prototype.close=ln.prototype.close,ln.prototype.clone=ln.prototype.F,ln.prototype.getAsWebGLTexture=ln.prototype.u,ln.prototype.getAsImageBitmap=ln.prototype.A,ln.prototype.getAsImageData=ln.prototype.H,ln.prototype.hasWebGLTexture=ln.prototype.D,ln.prototype.hasImageBitmap=ln.prototype.m,ln.prototype.hasImageData=ln.prototype.J;var L_=250;function Li(...t){return t.map(([e,n])=>({start:e,end:n}))}var D_,GT=ex((D_=Q1(Z1),class extends D_{get qa(){return this.l}Ba(t,e,n){Pe(this,e,i=>{var[s,r]=J1(this,t,i);this.qa._addBoundTextureAsImageToStream(i,s,r,n)})}sa(t,e){Zi(this,t,e),Pe(this,t,n=>{this.qa._attachImageListener(n)})}ta(t,e){Qs(this,t,e),Pe(this,t,n=>{this.qa._attachImageVectorListener(n)})}})),ss=class extends GT{};async function jp(t,e,n){return Xh(t,n.canvas??(Vp()?void 0:document.createElement("canvas")),e,n)}async function rs(t,e,n){var{O:i,value:s}=await za(e,n,()=>Or());return jp(t,i,s)}async function as(t,e,n){var{O:i,value:s}=await za(e,n,()=>Or());return jp(t,i,{baseOptions:{modelAssetBuffer:s}})}async function os(t,e,n){var{O:i,value:s}=await za(e,n,()=>Or());return jp(t,i,{baseOptions:{modelAssetPath:s}})}function rx(t,e,n,i){if(t.j&&i!==void 0){var s=pt(t.baseOptions,lu,3);s?.h()||s?.i()?.h()?t.j.la(i):t.j.ka(i)}if(t.ca){if(s=new b1,n?.regionOfInterest){if(!t.Aa)throw Error("This task doesn't support region-of-interest.");let r=n.regionOfInterest;if(r.left>=r.right||r.top>=r.bottom)throw Error("Expected RectF with left < right and top < bottom.");if(r.left<0||r.top<0||r.right>1||r.bottom>1)throw Error("Expected RectF values to be in [0,1].");Le(s,1,(r.left+r.right)/2),Le(s,2,(r.top+r.bottom)/2),Le(s,4,r.right-r.left),Le(s,3,r.bottom-r.top)}else Le(s,1,.5),Le(s,2,.5),Le(s,4,1),Le(s,3,1);if(n?.rotationDegrees){if(n?.rotationDegrees%90!=0)throw Error("Expected rotation to be a multiple of 90°.");if(Le(s,5,-Math.PI*n.rotationDegrees/180),n?.rotationDegrees%180!=0){let[r,a]=Hp(e);n=An(s,4)*r/a,Le(s,4,An(s,3)*a/r),Le(s,3,n)}}t.h.addProtoToStream(s.h(),"mediapipe.NormalizedRect",t.ca,i)}t.h.Ba(e,t.za,i??performance.now()),t.finishProcessing(i)}function ls(t,e,n){if(t.L)throw Error("Task is not initialized with image mode. 'runningMode' must be set to 'IMAGE'.");rx(t,e,n,t.H+1)}function cs(t,e,n,i){if(!t.L)throw Error("Task is not initialized with video mode. 'runningMode' must be set to 'VIDEO'.");rx(t,e,n,i)}function pu(t,e,n,i){var s=e.data,r=e.width,a=r*(e=e.height);if((s instanceof Uint8Array||s instanceof Float32Array)&&s.length!==a)throw Error("Unsupported channel count: "+s.length/a);return t=new $t([s],n,!1,t.h.l.canvas,t.U,r,e),i?t.F():t}var ui=class extends fu{constructor(t,e,n,i){super(t),this.h=t,this.za=e,this.ca=n,this.Aa=i,this.U=new jr,this.L=!1}v(t,e=!0,n=!1,i=!1){if("runningMode"in t&&(this.L=!!t.runningMode&&t.runningMode!=="IMAGE",Xe(this.baseOptions,2,jh(this.L))),t.canvas!==void 0&&this.h.l.canvas!==t.canvas)throw Error("You must create a new task to reset the canvas.");return super.v(t,e,n,i)}close(){this.U.close(),super.close()}};ui.prototype.close=ui.prototype.close;var ai=class extends ui{constructor(t,e){super(new ss(t,e),"image_in","norm_rect_in",!1),this.m={detections:[]},Ne(t=this.i=new Uu,0,1,e=new zt),Le(this.i,2,.5),Le(this.i,3,.3)}D(){return"FaceDetector"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){return"minDetectionConfidence"in t&&Le(this.i,2,t.minDetectionConfidence??.5),"minSuppressionThreshold"in t&&Le(this.i,3,t.minSuppressionThreshold??.3),this.v(t)}u(t,e){return this.m={detections:[]},ls(this,t,e),this.m}A(t,e,n){return this.m={detections:[]},cs(this,t,n,e),this.m}o(){var t=new fi;jt(t,"image_in"),jt(t,"norm_rect_in"),vt(t,"detections");var e=new Ii;Ds(e,tT,this.i);var n=new Zn;hi(n,2,"mediapipe.tasks.vision.face_detector.FaceDetectorGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect_in"),ft(n,"DETECTIONS:detections"),n.C(e),Pi(t,n),this.h.attachProtoVectorListener("detections",(i,s)=>{for(let r of i)i=S1(r),this.m.detections.push(H1(i));Ce(this,s)}),this.h.attachEmptyPacketListener("detections",i=>{Ce(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};ai.prototype.detectForVideo=ai.prototype.A,ai.prototype.detect=ai.prototype.u,ai.prototype.setOptions=ai.prototype.C,ai.createFromModelPath=function(t,e){return os(ai,t,e)},ai.createFromModelBuffer=function(t,e){return as(ai,t,e)},ai.createFromOptions=function(t,e){return rs(ai,t,e)};var Jp=Li([61,146],[146,91],[91,181],[181,84],[84,17],[17,314],[314,405],[405,321],[321,375],[375,291],[61,185],[185,40],[40,39],[39,37],[37,0],[0,267],[267,269],[269,270],[270,409],[409,291],[78,95],[95,88],[88,178],[178,87],[87,14],[14,317],[317,402],[402,318],[318,324],[324,308],[78,191],[191,80],[80,81],[81,82],[82,13],[13,312],[312,311],[311,310],[310,415],[415,308]),Zp=Li([263,249],[249,390],[390,373],[373,374],[374,380],[380,381],[381,382],[382,362],[263,466],[466,388],[388,387],[387,386],[386,385],[385,384],[384,398],[398,362]),Kp=Li([276,283],[283,282],[282,295],[295,285],[300,293],[293,334],[334,296],[296,336]),ax=Li([474,475],[475,476],[476,477],[477,474]),Qp=Li([33,7],[7,163],[163,144],[144,145],[145,153],[153,154],[154,155],[155,133],[33,246],[246,161],[161,160],[160,159],[159,158],[158,157],[157,173],[173,133]),em=Li([46,53],[53,52],[52,65],[65,55],[70,63],[63,105],[105,66],[66,107]),ox=Li([469,470],[470,471],[471,472],[472,469]),tm=Li([10,338],[338,297],[297,332],[332,284],[284,251],[251,389],[389,356],[356,454],[454,323],[323,361],[361,288],[288,397],[397,365],[365,379],[379,378],[378,400],[400,377],[377,152],[152,148],[148,176],[176,149],[149,150],[150,136],[136,172],[172,58],[58,132],[132,93],[93,234],[234,127],[127,162],[162,21],[21,54],[54,103],[103,67],[67,109],[109,10]),lx=[...Jp,...Zp,...Kp,...Qp,...em,...tm],cx=Li([127,34],[34,139],[139,127],[11,0],[0,37],[37,11],[232,231],[231,120],[120,232],[72,37],[37,39],[39,72],[128,121],[121,47],[47,128],[232,121],[121,128],[128,232],[104,69],[69,67],[67,104],[175,171],[171,148],[148,175],[118,50],[50,101],[101,118],[73,39],[39,40],[40,73],[9,151],[151,108],[108,9],[48,115],[115,131],[131,48],[194,204],[204,211],[211,194],[74,40],[40,185],[185,74],[80,42],[42,183],[183,80],[40,92],[92,186],[186,40],[230,229],[229,118],[118,230],[202,212],[212,214],[214,202],[83,18],[18,17],[17,83],[76,61],[61,146],[146,76],[160,29],[29,30],[30,160],[56,157],[157,173],[173,56],[106,204],[204,194],[194,106],[135,214],[214,192],[192,135],[203,165],[165,98],[98,203],[21,71],[71,68],[68,21],[51,45],[45,4],[4,51],[144,24],[24,23],[23,144],[77,146],[146,91],[91,77],[205,50],[50,187],[187,205],[201,200],[200,18],[18,201],[91,106],[106,182],[182,91],[90,91],[91,181],[181,90],[85,84],[84,17],[17,85],[206,203],[203,36],[36,206],[148,171],[171,140],[140,148],[92,40],[40,39],[39,92],[193,189],[189,244],[244,193],[159,158],[158,28],[28,159],[247,246],[246,161],[161,247],[236,3],[3,196],[196,236],[54,68],[68,104],[104,54],[193,168],[168,8],[8,193],[117,228],[228,31],[31,117],[189,193],[193,55],[55,189],[98,97],[97,99],[99,98],[126,47],[47,100],[100,126],[166,79],[79,218],[218,166],[155,154],[154,26],[26,155],[209,49],[49,131],[131,209],[135,136],[136,150],[150,135],[47,126],[126,217],[217,47],[223,52],[52,53],[53,223],[45,51],[51,134],[134,45],[211,170],[170,140],[140,211],[67,69],[69,108],[108,67],[43,106],[106,91],[91,43],[230,119],[119,120],[120,230],[226,130],[130,247],[247,226],[63,53],[53,52],[52,63],[238,20],[20,242],[242,238],[46,70],[70,156],[156,46],[78,62],[62,96],[96,78],[46,53],[53,63],[63,46],[143,34],[34,227],[227,143],[123,117],[117,111],[111,123],[44,125],[125,19],[19,44],[236,134],[134,51],[51,236],[216,206],[206,205],[205,216],[154,153],[153,22],[22,154],[39,37],[37,167],[167,39],[200,201],[201,208],[208,200],[36,142],[142,100],[100,36],[57,212],[212,202],[202,57],[20,60],[60,99],[99,20],[28,158],[158,157],[157,28],[35,226],[226,113],[113,35],[160,159],[159,27],[27,160],[204,202],[202,210],[210,204],[113,225],[225,46],[46,113],[43,202],[202,204],[204,43],[62,76],[76,77],[77,62],[137,123],[123,116],[116,137],[41,38],[38,72],[72,41],[203,129],[129,142],[142,203],[64,98],[98,240],[240,64],[49,102],[102,64],[64,49],[41,73],[73,74],[74,41],[212,216],[216,207],[207,212],[42,74],[74,184],[184,42],[169,170],[170,211],[211,169],[170,149],[149,176],[176,170],[105,66],[66,69],[69,105],[122,6],[6,168],[168,122],[123,147],[147,187],[187,123],[96,77],[77,90],[90,96],[65,55],[55,107],[107,65],[89,90],[90,180],[180,89],[101,100],[100,120],[120,101],[63,105],[105,104],[104,63],[93,137],[137,227],[227,93],[15,86],[86,85],[85,15],[129,102],[102,49],[49,129],[14,87],[87,86],[86,14],[55,8],[8,9],[9,55],[100,47],[47,121],[121,100],[145,23],[23,22],[22,145],[88,89],[89,179],[179,88],[6,122],[122,196],[196,6],[88,95],[95,96],[96,88],[138,172],[172,136],[136,138],[215,58],[58,172],[172,215],[115,48],[48,219],[219,115],[42,80],[80,81],[81,42],[195,3],[3,51],[51,195],[43,146],[146,61],[61,43],[171,175],[175,199],[199,171],[81,82],[82,38],[38,81],[53,46],[46,225],[225,53],[144,163],[163,110],[110,144],[52,65],[65,66],[66,52],[229,228],[228,117],[117,229],[34,127],[127,234],[234,34],[107,108],[108,69],[69,107],[109,108],[108,151],[151,109],[48,64],[64,235],[235,48],[62,78],[78,191],[191,62],[129,209],[209,126],[126,129],[111,35],[35,143],[143,111],[117,123],[123,50],[50,117],[222,65],[65,52],[52,222],[19,125],[125,141],[141,19],[221,55],[55,65],[65,221],[3,195],[195,197],[197,3],[25,7],[7,33],[33,25],[220,237],[237,44],[44,220],[70,71],[71,139],[139,70],[122,193],[193,245],[245,122],[247,130],[130,33],[33,247],[71,21],[21,162],[162,71],[170,169],[169,150],[150,170],[188,174],[174,196],[196,188],[216,186],[186,92],[92,216],[2,97],[97,167],[167,2],[141,125],[125,241],[241,141],[164,167],[167,37],[37,164],[72,38],[38,12],[12,72],[38,82],[82,13],[13,38],[63,68],[68,71],[71,63],[226,35],[35,111],[111,226],[101,50],[50,205],[205,101],[206,92],[92,165],[165,206],[209,198],[198,217],[217,209],[165,167],[167,97],[97,165],[220,115],[115,218],[218,220],[133,112],[112,243],[243,133],[239,238],[238,241],[241,239],[214,135],[135,169],[169,214],[190,173],[173,133],[133,190],[171,208],[208,32],[32,171],[125,44],[44,237],[237,125],[86,87],[87,178],[178,86],[85,86],[86,179],[179,85],[84,85],[85,180],[180,84],[83,84],[84,181],[181,83],[201,83],[83,182],[182,201],[137,93],[93,132],[132,137],[76,62],[62,183],[183,76],[61,76],[76,184],[184,61],[57,61],[61,185],[185,57],[212,57],[57,186],[186,212],[214,207],[207,187],[187,214],[34,143],[143,156],[156,34],[79,239],[239,237],[237,79],[123,137],[137,177],[177,123],[44,1],[1,4],[4,44],[201,194],[194,32],[32,201],[64,102],[102,129],[129,64],[213,215],[215,138],[138,213],[59,166],[166,219],[219,59],[242,99],[99,97],[97,242],[2,94],[94,141],[141,2],[75,59],[59,235],[235,75],[24,110],[110,228],[228,24],[25,130],[130,226],[226,25],[23,24],[24,229],[229,23],[22,23],[23,230],[230,22],[26,22],[22,231],[231,26],[112,26],[26,232],[232,112],[189,190],[190,243],[243,189],[221,56],[56,190],[190,221],[28,56],[56,221],[221,28],[27,28],[28,222],[222,27],[29,27],[27,223],[223,29],[30,29],[29,224],[224,30],[247,30],[30,225],[225,247],[238,79],[79,20],[20,238],[166,59],[59,75],[75,166],[60,75],[75,240],[240,60],[147,177],[177,215],[215,147],[20,79],[79,166],[166,20],[187,147],[147,213],[213,187],[112,233],[233,244],[244,112],[233,128],[128,245],[245,233],[128,114],[114,188],[188,128],[114,217],[217,174],[174,114],[131,115],[115,220],[220,131],[217,198],[198,236],[236,217],[198,131],[131,134],[134,198],[177,132],[132,58],[58,177],[143,35],[35,124],[124,143],[110,163],[163,7],[7,110],[228,110],[110,25],[25,228],[356,389],[389,368],[368,356],[11,302],[302,267],[267,11],[452,350],[350,349],[349,452],[302,303],[303,269],[269,302],[357,343],[343,277],[277,357],[452,453],[453,357],[357,452],[333,332],[332,297],[297,333],[175,152],[152,377],[377,175],[347,348],[348,330],[330,347],[303,304],[304,270],[270,303],[9,336],[336,337],[337,9],[278,279],[279,360],[360,278],[418,262],[262,431],[431,418],[304,408],[408,409],[409,304],[310,415],[415,407],[407,310],[270,409],[409,410],[410,270],[450,348],[348,347],[347,450],[422,430],[430,434],[434,422],[313,314],[314,17],[17,313],[306,307],[307,375],[375,306],[387,388],[388,260],[260,387],[286,414],[414,398],[398,286],[335,406],[406,418],[418,335],[364,367],[367,416],[416,364],[423,358],[358,327],[327,423],[251,284],[284,298],[298,251],[281,5],[5,4],[4,281],[373,374],[374,253],[253,373],[307,320],[320,321],[321,307],[425,427],[427,411],[411,425],[421,313],[313,18],[18,421],[321,405],[405,406],[406,321],[320,404],[404,405],[405,320],[315,16],[16,17],[17,315],[426,425],[425,266],[266,426],[377,400],[400,369],[369,377],[322,391],[391,269],[269,322],[417,465],[465,464],[464,417],[386,257],[257,258],[258,386],[466,260],[260,388],[388,466],[456,399],[399,419],[419,456],[284,332],[332,333],[333,284],[417,285],[285,8],[8,417],[346,340],[340,261],[261,346],[413,441],[441,285],[285,413],[327,460],[460,328],[328,327],[355,371],[371,329],[329,355],[392,439],[439,438],[438,392],[382,341],[341,256],[256,382],[429,420],[420,360],[360,429],[364,394],[394,379],[379,364],[277,343],[343,437],[437,277],[443,444],[444,283],[283,443],[275,440],[440,363],[363,275],[431,262],[262,369],[369,431],[297,338],[338,337],[337,297],[273,375],[375,321],[321,273],[450,451],[451,349],[349,450],[446,342],[342,467],[467,446],[293,334],[334,282],[282,293],[458,461],[461,462],[462,458],[276,353],[353,383],[383,276],[308,324],[324,325],[325,308],[276,300],[300,293],[293,276],[372,345],[345,447],[447,372],[352,345],[345,340],[340,352],[274,1],[1,19],[19,274],[456,248],[248,281],[281,456],[436,427],[427,425],[425,436],[381,256],[256,252],[252,381],[269,391],[391,393],[393,269],[200,199],[199,428],[428,200],[266,330],[330,329],[329,266],[287,273],[273,422],[422,287],[250,462],[462,328],[328,250],[258,286],[286,384],[384,258],[265,353],[353,342],[342,265],[387,259],[259,257],[257,387],[424,431],[431,430],[430,424],[342,353],[353,276],[276,342],[273,335],[335,424],[424,273],[292,325],[325,307],[307,292],[366,447],[447,345],[345,366],[271,303],[303,302],[302,271],[423,266],[266,371],[371,423],[294,455],[455,460],[460,294],[279,278],[278,294],[294,279],[271,272],[272,304],[304,271],[432,434],[434,427],[427,432],[272,407],[407,408],[408,272],[394,430],[430,431],[431,394],[395,369],[369,400],[400,395],[334,333],[333,299],[299,334],[351,417],[417,168],[168,351],[352,280],[280,411],[411,352],[325,319],[319,320],[320,325],[295,296],[296,336],[336,295],[319,403],[403,404],[404,319],[330,348],[348,349],[349,330],[293,298],[298,333],[333,293],[323,454],[454,447],[447,323],[15,16],[16,315],[315,15],[358,429],[429,279],[279,358],[14,15],[15,316],[316,14],[285,336],[336,9],[9,285],[329,349],[349,350],[350,329],[374,380],[380,252],[252,374],[318,402],[402,403],[403,318],[6,197],[197,419],[419,6],[318,319],[319,325],[325,318],[367,364],[364,365],[365,367],[435,367],[367,397],[397,435],[344,438],[438,439],[439,344],[272,271],[271,311],[311,272],[195,5],[5,281],[281,195],[273,287],[287,291],[291,273],[396,428],[428,199],[199,396],[311,271],[271,268],[268,311],[283,444],[444,445],[445,283],[373,254],[254,339],[339,373],[282,334],[334,296],[296,282],[449,347],[347,346],[346,449],[264,447],[447,454],[454,264],[336,296],[296,299],[299,336],[338,10],[10,151],[151,338],[278,439],[439,455],[455,278],[292,407],[407,415],[415,292],[358,371],[371,355],[355,358],[340,345],[345,372],[372,340],[346,347],[347,280],[280,346],[442,443],[443,282],[282,442],[19,94],[94,370],[370,19],[441,442],[442,295],[295,441],[248,419],[419,197],[197,248],[263,255],[255,359],[359,263],[440,275],[275,274],[274,440],[300,383],[383,368],[368,300],[351,412],[412,465],[465,351],[263,467],[467,466],[466,263],[301,368],[368,389],[389,301],[395,378],[378,379],[379,395],[412,351],[351,419],[419,412],[436,426],[426,322],[322,436],[2,164],[164,393],[393,2],[370,462],[462,461],[461,370],[164,0],[0,267],[267,164],[302,11],[11,12],[12,302],[268,12],[12,13],[13,268],[293,300],[300,301],[301,293],[446,261],[261,340],[340,446],[330,266],[266,425],[425,330],[426,423],[423,391],[391,426],[429,355],[355,437],[437,429],[391,327],[327,326],[326,391],[440,457],[457,438],[438,440],[341,382],[382,362],[362,341],[459,457],[457,461],[461,459],[434,430],[430,394],[394,434],[414,463],[463,362],[362,414],[396,369],[369,262],[262,396],[354,461],[461,457],[457,354],[316,403],[403,402],[402,316],[315,404],[404,403],[403,315],[314,405],[405,404],[404,314],[313,406],[406,405],[405,313],[421,418],[418,406],[406,421],[366,401],[401,361],[361,366],[306,408],[408,407],[407,306],[291,409],[409,408],[408,291],[287,410],[410,409],[409,287],[432,436],[436,410],[410,432],[434,416],[416,411],[411,434],[264,368],[368,383],[383,264],[309,438],[438,457],[457,309],[352,376],[376,401],[401,352],[274,275],[275,4],[4,274],[421,428],[428,262],[262,421],[294,327],[327,358],[358,294],[433,416],[416,367],[367,433],[289,455],[455,439],[439,289],[462,370],[370,326],[326,462],[2,326],[326,370],[370,2],[305,460],[460,455],[455,305],[254,449],[449,448],[448,254],[255,261],[261,446],[446,255],[253,450],[450,449],[449,253],[252,451],[451,450],[450,252],[256,452],[452,451],[451,256],[341,453],[453,452],[452,341],[413,464],[464,463],[463,413],[441,413],[413,414],[414,441],[258,442],[442,441],[441,258],[257,443],[443,442],[442,257],[259,444],[444,443],[443,259],[260,445],[445,444],[444,260],[467,342],[342,445],[445,467],[459,458],[458,250],[250,459],[289,392],[392,290],[290,289],[290,328],[328,460],[460,290],[376,433],[433,435],[435,376],[250,290],[290,392],[392,250],[411,416],[416,433],[433,411],[341,463],[463,464],[464,341],[453,464],[464,465],[465,453],[357,465],[465,412],[412,357],[343,412],[412,399],[399,343],[360,363],[363,440],[440,360],[437,399],[399,456],[456,437],[420,456],[456,363],[363,420],[401,435],[435,288],[288,401],[372,383],[383,353],[353,372],[339,255],[255,249],[249,339],[448,261],[261,255],[255,448],[133,243],[243,190],[190,133],[133,155],[155,112],[112,133],[33,246],[246,247],[247,33],[33,130],[130,25],[25,33],[398,384],[384,286],[286,398],[362,398],[398,414],[414,362],[362,463],[463,341],[341,362],[263,359],[359,467],[467,263],[263,249],[249,255],[255,263],[466,467],[467,260],[260,466],[75,60],[60,166],[166,75],[238,239],[239,79],[79,238],[162,127],[127,139],[139,162],[72,11],[11,37],[37,72],[121,232],[232,120],[120,121],[73,72],[72,39],[39,73],[114,128],[128,47],[47,114],[233,232],[232,128],[128,233],[103,104],[104,67],[67,103],[152,175],[175,148],[148,152],[119,118],[118,101],[101,119],[74,73],[73,40],[40,74],[107,9],[9,108],[108,107],[49,48],[48,131],[131,49],[32,194],[194,211],[211,32],[184,74],[74,185],[185,184],[191,80],[80,183],[183,191],[185,40],[40,186],[186,185],[119,230],[230,118],[118,119],[210,202],[202,214],[214,210],[84,83],[83,17],[17,84],[77,76],[76,146],[146,77],[161,160],[160,30],[30,161],[190,56],[56,173],[173,190],[182,106],[106,194],[194,182],[138,135],[135,192],[192,138],[129,203],[203,98],[98,129],[54,21],[21,68],[68,54],[5,51],[51,4],[4,5],[145,144],[144,23],[23,145],[90,77],[77,91],[91,90],[207,205],[205,187],[187,207],[83,201],[201,18],[18,83],[181,91],[91,182],[182,181],[180,90],[90,181],[181,180],[16,85],[85,17],[17,16],[205,206],[206,36],[36,205],[176,148],[148,140],[140,176],[165,92],[92,39],[39,165],[245,193],[193,244],[244,245],[27,159],[159,28],[28,27],[30,247],[247,161],[161,30],[174,236],[236,196],[196,174],[103,54],[54,104],[104,103],[55,193],[193,8],[8,55],[111,117],[117,31],[31,111],[221,189],[189,55],[55,221],[240,98],[98,99],[99,240],[142,126],[126,100],[100,142],[219,166],[166,218],[218,219],[112,155],[155,26],[26,112],[198,209],[209,131],[131,198],[169,135],[135,150],[150,169],[114,47],[47,217],[217,114],[224,223],[223,53],[53,224],[220,45],[45,134],[134,220],[32,211],[211,140],[140,32],[109,67],[67,108],[108,109],[146,43],[43,91],[91,146],[231,230],[230,120],[120,231],[113,226],[226,247],[247,113],[105,63],[63,52],[52,105],[241,238],[238,242],[242,241],[124,46],[46,156],[156,124],[95,78],[78,96],[96,95],[70,46],[46,63],[63,70],[116,143],[143,227],[227,116],[116,123],[123,111],[111,116],[1,44],[44,19],[19,1],[3,236],[236,51],[51,3],[207,216],[216,205],[205,207],[26,154],[154,22],[22,26],[165,39],[39,167],[167,165],[199,200],[200,208],[208,199],[101,36],[36,100],[100,101],[43,57],[57,202],[202,43],[242,20],[20,99],[99,242],[56,28],[28,157],[157,56],[124,35],[35,113],[113,124],[29,160],[160,27],[27,29],[211,204],[204,210],[210,211],[124,113],[113,46],[46,124],[106,43],[43,204],[204,106],[96,62],[62,77],[77,96],[227,137],[137,116],[116,227],[73,41],[41,72],[72,73],[36,203],[203,142],[142,36],[235,64],[64,240],[240,235],[48,49],[49,64],[64,48],[42,41],[41,74],[74,42],[214,212],[212,207],[207,214],[183,42],[42,184],[184,183],[210,169],[169,211],[211,210],[140,170],[170,176],[176,140],[104,105],[105,69],[69,104],[193,122],[122,168],[168,193],[50,123],[123,187],[187,50],[89,96],[96,90],[90,89],[66,65],[65,107],[107,66],[179,89],[89,180],[180,179],[119,101],[101,120],[120,119],[68,63],[63,104],[104,68],[234,93],[93,227],[227,234],[16,15],[15,85],[85,16],[209,129],[129,49],[49,209],[15,14],[14,86],[86,15],[107,55],[55,9],[9,107],[120,100],[100,121],[121,120],[153,145],[145,22],[22,153],[178,88],[88,179],[179,178],[197,6],[6,196],[196,197],[89,88],[88,96],[96,89],[135,138],[138,136],[136,135],[138,215],[215,172],[172,138],[218,115],[115,219],[219,218],[41,42],[42,81],[81,41],[5,195],[195,51],[51,5],[57,43],[43,61],[61,57],[208,171],[171,199],[199,208],[41,81],[81,38],[38,41],[224,53],[53,225],[225,224],[24,144],[144,110],[110,24],[105,52],[52,66],[66,105],[118,229],[229,117],[117,118],[227,34],[34,234],[234,227],[66,107],[107,69],[69,66],[10,109],[109,151],[151,10],[219,48],[48,235],[235,219],[183,62],[62,191],[191,183],[142,129],[129,126],[126,142],[116,111],[111,143],[143,116],[118,117],[117,50],[50,118],[223,222],[222,52],[52,223],[94,19],[19,141],[141,94],[222,221],[221,65],[65,222],[196,3],[3,197],[197,196],[45,220],[220,44],[44,45],[156,70],[70,139],[139,156],[188,122],[122,245],[245,188],[139,71],[71,162],[162,139],[149,170],[170,150],[150,149],[122,188],[188,196],[196,122],[206,216],[216,92],[92,206],[164,2],[2,167],[167,164],[242,141],[141,241],[241,242],[0,164],[164,37],[37,0],[11,72],[72,12],[12,11],[12,38],[38,13],[13,12],[70,63],[63,71],[71,70],[31,226],[226,111],[111,31],[36,101],[101,205],[205,36],[203,206],[206,165],[165,203],[126,209],[209,217],[217,126],[98,165],[165,97],[97,98],[237,220],[220,218],[218,237],[237,239],[239,241],[241,237],[210,214],[214,169],[169,210],[140,171],[171,32],[32,140],[241,125],[125,237],[237,241],[179,86],[86,178],[178,179],[180,85],[85,179],[179,180],[181,84],[84,180],[180,181],[182,83],[83,181],[181,182],[194,201],[201,182],[182,194],[177,137],[137,132],[132,177],[184,76],[76,183],[183,184],[185,61],[61,184],[184,185],[186,57],[57,185],[185,186],[216,212],[212,186],[186,216],[192,214],[214,187],[187,192],[139,34],[34,156],[156,139],[218,79],[79,237],[237,218],[147,123],[123,177],[177,147],[45,44],[44,4],[4,45],[208,201],[201,32],[32,208],[98,64],[64,129],[129,98],[192,213],[213,138],[138,192],[235,59],[59,219],[219,235],[141,242],[242,97],[97,141],[97,2],[2,141],[141,97],[240,75],[75,235],[235,240],[229,24],[24,228],[228,229],[31,25],[25,226],[226,31],[230,23],[23,229],[229,230],[231,22],[22,230],[230,231],[232,26],[26,231],[231,232],[233,112],[112,232],[232,233],[244,189],[189,243],[243,244],[189,221],[221,190],[190,189],[222,28],[28,221],[221,222],[223,27],[27,222],[222,223],[224,29],[29,223],[223,224],[225,30],[30,224],[224,225],[113,247],[247,225],[225,113],[99,60],[60,240],[240,99],[213,147],[147,215],[215,213],[60,20],[20,166],[166,60],[192,187],[187,213],[213,192],[243,112],[112,244],[244,243],[244,233],[233,245],[245,244],[245,128],[128,188],[188,245],[188,114],[114,174],[174,188],[134,131],[131,220],[220,134],[174,217],[217,236],[236,174],[236,198],[198,134],[134,236],[215,177],[177,58],[58,215],[156,143],[143,124],[124,156],[25,110],[110,7],[7,25],[31,228],[228,25],[25,31],[264,356],[356,368],[368,264],[0,11],[11,267],[267,0],[451,452],[452,349],[349,451],[267,302],[302,269],[269,267],[350,357],[357,277],[277,350],[350,452],[452,357],[357,350],[299,333],[333,297],[297,299],[396,175],[175,377],[377,396],[280,347],[347,330],[330,280],[269,303],[303,270],[270,269],[151,9],[9,337],[337,151],[344,278],[278,360],[360,344],[424,418],[418,431],[431,424],[270,304],[304,409],[409,270],[272,310],[310,407],[407,272],[322,270],[270,410],[410,322],[449,450],[450,347],[347,449],[432,422],[422,434],[434,432],[18,313],[313,17],[17,18],[291,306],[306,375],[375,291],[259,387],[387,260],[260,259],[424,335],[335,418],[418,424],[434,364],[364,416],[416,434],[391,423],[423,327],[327,391],[301,251],[251,298],[298,301],[275,281],[281,4],[4,275],[254,373],[373,253],[253,254],[375,307],[307,321],[321,375],[280,425],[425,411],[411,280],[200,421],[421,18],[18,200],[335,321],[321,406],[406,335],[321,320],[320,405],[405,321],[314,315],[315,17],[17,314],[423,426],[426,266],[266,423],[396,377],[377,369],[369,396],[270,322],[322,269],[269,270],[413,417],[417,464],[464,413],[385,386],[386,258],[258,385],[248,456],[456,419],[419,248],[298,284],[284,333],[333,298],[168,417],[417,8],[8,168],[448,346],[346,261],[261,448],[417,413],[413,285],[285,417],[326,327],[327,328],[328,326],[277,355],[355,329],[329,277],[309,392],[392,438],[438,309],[381,382],[382,256],[256,381],[279,429],[429,360],[360,279],[365,364],[364,379],[379,365],[355,277],[277,437],[437,355],[282,443],[443,283],[283,282],[281,275],[275,363],[363,281],[395,431],[431,369],[369,395],[299,297],[297,337],[337,299],[335,273],[273,321],[321,335],[348,450],[450,349],[349,348],[359,446],[446,467],[467,359],[283,293],[293,282],[282,283],[250,458],[458,462],[462,250],[300,276],[276,383],[383,300],[292,308],[308,325],[325,292],[283,276],[276,293],[293,283],[264,372],[372,447],[447,264],[346,352],[352,340],[340,346],[354,274],[274,19],[19,354],[363,456],[456,281],[281,363],[426,436],[436,425],[425,426],[380,381],[381,252],[252,380],[267,269],[269,393],[393,267],[421,200],[200,428],[428,421],[371,266],[266,329],[329,371],[432,287],[287,422],[422,432],[290,250],[250,328],[328,290],[385,258],[258,384],[384,385],[446,265],[265,342],[342,446],[386,387],[387,257],[257,386],[422,424],[424,430],[430,422],[445,342],[342,276],[276,445],[422,273],[273,424],[424,422],[306,292],[292,307],[307,306],[352,366],[366,345],[345,352],[268,271],[271,302],[302,268],[358,423],[423,371],[371,358],[327,294],[294,460],[460,327],[331,279],[279,294],[294,331],[303,271],[271,304],[304,303],[436,432],[432,427],[427,436],[304,272],[272,408],[408,304],[395,394],[394,431],[431,395],[378,395],[395,400],[400,378],[296,334],[334,299],[299,296],[6,351],[351,168],[168,6],[376,352],[352,411],[411,376],[307,325],[325,320],[320,307],[285,295],[295,336],[336,285],[320,319],[319,404],[404,320],[329,330],[330,349],[349,329],[334,293],[293,333],[333,334],[366,323],[323,447],[447,366],[316,15],[15,315],[315,316],[331,358],[358,279],[279,331],[317,14],[14,316],[316,317],[8,285],[285,9],[9,8],[277,329],[329,350],[350,277],[253,374],[374,252],[252,253],[319,318],[318,403],[403,319],[351,6],[6,419],[419,351],[324,318],[318,325],[325,324],[397,367],[367,365],[365,397],[288,435],[435,397],[397,288],[278,344],[344,439],[439,278],[310,272],[272,311],[311,310],[248,195],[195,281],[281,248],[375,273],[273,291],[291,375],[175,396],[396,199],[199,175],[312,311],[311,268],[268,312],[276,283],[283,445],[445,276],[390,373],[373,339],[339,390],[295,282],[282,296],[296,295],[448,449],[449,346],[346,448],[356,264],[264,454],[454,356],[337,336],[336,299],[299,337],[337,338],[338,151],[151,337],[294,278],[278,455],[455,294],[308,292],[292,415],[415,308],[429,358],[358,355],[355,429],[265,340],[340,372],[372,265],[352,346],[346,280],[280,352],[295,442],[442,282],[282,295],[354,19],[19,370],[370,354],[285,441],[441,295],[295,285],[195,248],[248,197],[197,195],[457,440],[440,274],[274,457],[301,300],[300,368],[368,301],[417,351],[351,465],[465,417],[251,301],[301,389],[389,251],[394,395],[395,379],[379,394],[399,412],[412,419],[419,399],[410,436],[436,322],[322,410],[326,2],[2,393],[393,326],[354,370],[370,461],[461,354],[393,164],[164,267],[267,393],[268,302],[302,12],[12,268],[312,268],[268,13],[13,312],[298,293],[293,301],[301,298],[265,446],[446,340],[340,265],[280,330],[330,425],[425,280],[322,426],[426,391],[391,322],[420,429],[429,437],[437,420],[393,391],[391,326],[326,393],[344,440],[440,438],[438,344],[458,459],[459,461],[461,458],[364,434],[434,394],[394,364],[428,396],[396,262],[262,428],[274,354],[354,457],[457,274],[317,316],[316,402],[402,317],[316,315],[315,403],[403,316],[315,314],[314,404],[404,315],[314,313],[313,405],[405,314],[313,421],[421,406],[406,313],[323,366],[366,361],[361,323],[292,306],[306,407],[407,292],[306,291],[291,408],[408,306],[291,287],[287,409],[409,291],[287,432],[432,410],[410,287],[427,434],[434,411],[411,427],[372,264],[264,383],[383,372],[459,309],[309,457],[457,459],[366,352],[352,401],[401,366],[1,274],[274,4],[4,1],[418,421],[421,262],[262,418],[331,294],[294,358],[358,331],[435,433],[433,367],[367,435],[392,289],[289,439],[439,392],[328,462],[462,326],[326,328],[94,2],[2,370],[370,94],[289,305],[305,455],[455,289],[339,254],[254,448],[448,339],[359,255],[255,446],[446,359],[254,253],[253,449],[449,254],[253,252],[252,450],[450,253],[252,256],[256,451],[451,252],[256,341],[341,452],[452,256],[414,413],[413,463],[463,414],[286,441],[441,414],[414,286],[286,258],[258,441],[441,286],[258,257],[257,442],[442,258],[257,259],[259,443],[443,257],[259,260],[260,444],[444,259],[260,467],[467,445],[445,260],[309,459],[459,250],[250,309],[305,289],[289,290],[290,305],[305,290],[290,460],[460,305],[401,376],[376,435],[435,401],[309,250],[250,392],[392,309],[376,411],[411,433],[433,376],[453,341],[341,464],[464,453],[357,453],[453,465],[465,357],[343,357],[357,412],[412,343],[437,343],[343,399],[399,437],[344,360],[360,440],[440,344],[420,437],[437,456],[456,420],[360,420],[420,363],[363,360],[361,401],[401,288],[288,361],[265,372],[372,353],[353,265],[390,339],[339,249],[249,390],[339,448],[448,255],[255,339]);function N_(t){t.m={faceLandmarks:[],faceBlendshapes:[],facialTransformationMatrixes:[]}}var ht=class extends ui{constructor(t,e){super(new ss(t,e),"image_in","norm_rect",!1),this.m={faceLandmarks:[],faceBlendshapes:[],facialTransformationMatrixes:[]},this.outputFacialTransformationMatrixes=this.outputFaceBlendshapes=!1,Ne(t=this.i=new A1,0,1,e=new zt),this.A=new E1,Ne(this.i,0,3,this.A),this.u=new Uu,Ne(this.i,0,2,this.u),Ci(this.u,4,1),Le(this.u,2,.5),Le(this.A,2,.5),Le(this.i,4,.5)}D(){return"FaceLandmarker"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){return"numFaces"in t&&Ci(this.u,4,t.numFaces??1),"minFaceDetectionConfidence"in t&&Le(this.u,2,t.minFaceDetectionConfidence??.5),"minTrackingConfidence"in t&&Le(this.i,4,t.minTrackingConfidence??.5),"minFacePresenceConfidence"in t&&Le(this.A,2,t.minFacePresenceConfidence??.5),"outputFaceBlendshapes"in t&&(this.outputFaceBlendshapes=!!t.outputFaceBlendshapes),"outputFacialTransformationMatrixes"in t&&(this.outputFacialTransformationMatrixes=!!t.outputFacialTransformationMatrixes),this.v(t)}G(t,e){return N_(this),ls(this,t,e),this.m}I(t,e,n){return N_(this),cs(this,t,n,e),this.m}o(){var t=new fi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"face_landmarks");var e=new Ii;Ds(e,iT,this.i);var n=new Zn;hi(n,2,"mediapipe.tasks.vision.face_landmarker.FaceLandmarkerGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ft(n,"NORM_LANDMARKS:face_landmarks"),n.C(e),Pi(t,n),this.h.attachProtoVectorListener("face_landmarks",(i,s)=>{for(let r of i)i=bl(r),this.m.faceLandmarks.push(wl(i));Ce(this,s)}),this.h.attachEmptyPacketListener("face_landmarks",i=>{Ce(this,i)}),this.outputFaceBlendshapes&&(vt(t,"blendshapes"),ft(n,"BLENDSHAPES:blendshapes"),this.h.attachProtoVectorListener("blendshapes",(i,s)=>{if(this.outputFaceBlendshapes)for(let r of i)i=Fu(r),this.m.faceBlendshapes.push(Gp(i.h()??[]));Ce(this,s)}),this.h.attachEmptyPacketListener("blendshapes",i=>{Ce(this,i)})),this.outputFacialTransformationMatrixes&&(vt(t,"face_geometry"),ft(n,"FACE_GEOMETRY:face_geometry"),this.h.attachProtoVectorListener("face_geometry",(i,s)=>{if(this.outputFacialTransformationMatrixes)for(let r of i)(i=pt(i=nT(r),Xw,2))&&this.m.facialTransformationMatrixes.push({rows:ci(i,1)??0??0,columns:ci(i,2)??0??0,data:Ir(i,3,Jn).slice()??[]});Ce(this,s)}),this.h.attachEmptyPacketListener("face_geometry",i=>{Ce(this,i)})),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};ht.prototype.detectForVideo=ht.prototype.I,ht.prototype.detect=ht.prototype.G,ht.prototype.setOptions=ht.prototype.C,ht.createFromModelPath=function(t,e){return os(ht,t,e)},ht.createFromModelBuffer=function(t,e){return as(ht,t,e)},ht.createFromOptions=function(t,e){return rs(ht,t,e)},ht.FACE_LANDMARKS_LIPS=Jp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LIPS",ht.FACE_LANDMARKS_LIPS),ht.FACE_LANDMARKS_LEFT_EYE=Zp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_EYE",ht.FACE_LANDMARKS_LEFT_EYE),ht.FACE_LANDMARKS_LEFT_EYEBROW=Kp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW",ht.FACE_LANDMARKS_LEFT_EYEBROW),ht.FACE_LANDMARKS_LEFT_IRIS=ax,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS",ht.FACE_LANDMARKS_LEFT_IRIS),ht.FACE_LANDMARKS_RIGHT_EYE=Qp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE",ht.FACE_LANDMARKS_RIGHT_EYE),ht.FACE_LANDMARKS_RIGHT_EYEBROW=em,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW",ht.FACE_LANDMARKS_RIGHT_EYEBROW),ht.FACE_LANDMARKS_RIGHT_IRIS=ox,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS",ht.FACE_LANDMARKS_RIGHT_IRIS),ht.FACE_LANDMARKS_FACE_OVAL=tm,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_FACE_OVAL",ht.FACE_LANDMARKS_FACE_OVAL),ht.FACE_LANDMARKS_CONTOURS=lx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_CONTOURS",ht.FACE_LANDMARKS_CONTOURS),ht.FACE_LANDMARKS_TESSELATION=cx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_TESSELATION",ht.FACE_LANDMARKS_TESSELATION);var nm=Li([0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]);function F_(t){t.gestures=[],t.landmarks=[],t.worldLandmarks=[],t.handedness=[]}function U_(t){return t.gestures.length===0?{gestures:[],landmarks:[],worldLandmarks:[],handedness:[],handednesses:[]}:{gestures:t.gestures,landmarks:t.landmarks,worldLandmarks:t.worldLandmarks,handedness:t.handedness,handednesses:t.handedness}}function O_(t,e=!0){var n=[];for(let s of t){var i=Fu(s);t=[];for(let r of i.h())i=e&&ci(r,1)!=null?ci(r,1)??0:-1,t.push({score:An(r,2)??0,index:i,categoryName:hn(Lt(r,3))??""??"",displayName:hn(Lt(r,4))??""??""});n.push(t)}return n}var Un=class extends ui{constructor(t,e){super(new ss(t,e),"image_in","norm_rect",!1),this.gestures=[],this.landmarks=[],this.worldLandmarks=[],this.handedness=[],Ne(t=this.m=new I1,0,1,e=new zt),this.A=new Bp,Ne(this.m,0,2,this.A),this.G=new Op,Ne(this.A,0,3,this.G),this.u=new C1,Ne(this.A,0,2,this.u),this.i=new sT,Ne(this.m,0,3,this.i),Ci(this.u,3,1),Le(this.u,2,.5),Le(this.A,4,.5),Le(this.G,2,.5)}D(){return"GestureRecognizer"}get baseOptions(){return pt(this.m,zt,1)}set baseOptions(t){Ne(this.m,0,1,t)}C(t){if("numHands"in t&&Ci(this.u,3,t.numHands??1),"minHandDetectionConfidence"in t&&Le(this.u,2,t.minHandDetectionConfidence??.5),"minTrackingConfidence"in t&&Le(this.A,4,t.minTrackingConfidence??.5),"minHandPresenceConfidence"in t&&Le(this.G,2,t.minHandPresenceConfidence??.5),t.cannedGesturesClassifierOptions){var e=new Da,n=e,i=Xf(t.cannedGesturesClassifierOptions,pt(this.i,Da,3)?.i());Ne(n,0,2,i),Ne(this.i,0,3,e)}else"cannedGesturesClassifierOptions"in t&&pt(this.i,Da,3)?.h();return t.customGesturesClassifierOptions?(Ne(n=e=new Da,0,2,i=Xf(t.customGesturesClassifierOptions,pt(this.i,Da,4)?.i())),Ne(this.i,0,4,e)):"customGesturesClassifierOptions"in t&&pt(this.i,Da,4)?.h(),this.v(t)}I(t,e){return F_(this),ls(this,t,e),U_(this)}M(t,e,n){return F_(this),cs(this,t,n,e),U_(this)}o(){var t=new fi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"hand_gestures"),vt(t,"hand_landmarks"),vt(t,"world_hand_landmarks"),vt(t,"handedness");var e=new Ii;Ds(e,rT,this.m);var n=new Zn;hi(n,2,"mediapipe.tasks.vision.gesture_recognizer.GestureRecognizerGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ft(n,"HAND_GESTURES:hand_gestures"),ft(n,"LANDMARKS:hand_landmarks"),ft(n,"WORLD_LANDMARKS:world_hand_landmarks"),ft(n,"HANDEDNESS:handedness"),n.C(e),Pi(t,n),this.h.attachProtoVectorListener("hand_landmarks",(i,s)=>{for(let r of i)i=bl(r),this.landmarks.push(wl(i));Ce(this,s)}),this.h.attachEmptyPacketListener("hand_landmarks",i=>{Ce(this,i)}),this.h.attachProtoVectorListener("world_hand_landmarks",(i,s)=>{for(let r of i)i=Ba(r),this.worldLandmarks.push(ka(i));Ce(this,s)}),this.h.attachEmptyPacketListener("world_hand_landmarks",i=>{Ce(this,i)}),this.h.attachProtoVectorListener("hand_gestures",(i,s)=>{this.gestures.push(...O_(i,!1)),Ce(this,s)}),this.h.attachEmptyPacketListener("hand_gestures",i=>{Ce(this,i)}),this.h.attachProtoVectorListener("handedness",(i,s)=>{this.handedness.push(...O_(i)),Ce(this,s)}),this.h.attachEmptyPacketListener("handedness",i=>{Ce(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};function B_(t){return{landmarks:t.landmarks,worldLandmarks:t.worldLandmarks,handednesses:t.handedness,handedness:t.handedness}}Un.prototype.recognizeForVideo=Un.prototype.M,Un.prototype.recognize=Un.prototype.I,Un.prototype.setOptions=Un.prototype.C,Un.createFromModelPath=function(t,e){return os(Un,t,e)},Un.createFromModelBuffer=function(t,e){return as(Un,t,e)},Un.createFromOptions=function(t,e){return rs(Un,t,e)},Un.HAND_CONNECTIONS=nm,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$gesture_recognizer$gesture_recognizer.GestureRecognizer.HAND_CONNECTIONS",Un.HAND_CONNECTIONS);var On=class extends ui{constructor(t,e){super(new ss(t,e),"image_in","norm_rect",!1),this.landmarks=[],this.worldLandmarks=[],this.handedness=[],Ne(t=this.i=new Bp,0,1,e=new zt),this.u=new Op,Ne(this.i,0,3,this.u),this.m=new C1,Ne(this.i,0,2,this.m),Ci(this.m,3,1),Le(this.m,2,.5),Le(this.u,2,.5),Le(this.i,4,.5)}D(){return"HandLandmarker"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){return"numHands"in t&&Ci(this.m,3,t.numHands??1),"minHandDetectionConfidence"in t&&Le(this.m,2,t.minHandDetectionConfidence??.5),"minTrackingConfidence"in t&&Le(this.i,4,t.minTrackingConfidence??.5),"minHandPresenceConfidence"in t&&Le(this.u,2,t.minHandPresenceConfidence??.5),this.v(t)}A(t,e){return this.landmarks=[],this.worldLandmarks=[],this.handedness=[],ls(this,t,e),B_(this)}G(t,e,n){return this.landmarks=[],this.worldLandmarks=[],this.handedness=[],cs(this,t,n,e),B_(this)}o(){var t=new fi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"hand_landmarks"),vt(t,"world_hand_landmarks"),vt(t,"handedness");var e=new Ii;Ds(e,aT,this.i);var n=new Zn;hi(n,2,"mediapipe.tasks.vision.hand_landmarker.HandLandmarkerGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ft(n,"LANDMARKS:hand_landmarks"),ft(n,"WORLD_LANDMARKS:world_hand_landmarks"),ft(n,"HANDEDNESS:handedness"),n.C(e),Pi(t,n),this.h.attachProtoVectorListener("hand_landmarks",(i,s)=>{for(let r of i)i=bl(r),this.landmarks.push(wl(i));Ce(this,s)}),this.h.attachEmptyPacketListener("hand_landmarks",i=>{Ce(this,i)}),this.h.attachProtoVectorListener("world_hand_landmarks",(i,s)=>{for(let r of i)i=Ba(r),this.worldLandmarks.push(ka(i));Ce(this,s)}),this.h.attachEmptyPacketListener("world_hand_landmarks",i=>{Ce(this,i)}),this.h.attachProtoVectorListener("handedness",(i,s)=>{var r=this.handedness,a=r.push,o=[];for(let l of i){i=Fu(l);let c=[];for(let h of i.h())c.push({score:An(h,2)??0,index:ci(h,1)??0??-1,categoryName:hn(Lt(h,3))??""??"",displayName:hn(Lt(h,4))??""??""});o.push(c)}a.call(r,...o),Ce(this,s)}),this.h.attachEmptyPacketListener("handedness",i=>{Ce(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};On.prototype.detectForVideo=On.prototype.G,On.prototype.detect=On.prototype.A,On.prototype.setOptions=On.prototype.C,On.createFromModelPath=function(t,e){return os(On,t,e)},On.createFromModelBuffer=function(t,e){return as(On,t,e)},On.createFromOptions=function(t,e){return rs(On,t,e)},On.HAND_CONNECTIONS=nm,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$hand_landmarker$hand_landmarker.HandLandmarker.HAND_CONNECTIONS",On.HAND_CONNECTIONS);var hx=Li([0,1],[1,2],[2,3],[3,7],[0,4],[4,5],[5,6],[6,8],[9,10],[11,12],[11,13],[13,15],[15,17],[15,19],[15,21],[17,19],[12,14],[14,16],[16,18],[16,20],[16,22],[18,20],[11,23],[12,24],[23,24],[23,25],[24,26],[25,27],[26,28],[27,29],[28,30],[29,31],[30,32],[27,31],[28,32]);function k_(t){t.i={faceLandmarks:[],faceBlendshapes:[],poseLandmarks:[],poseWorldLandmarks:[],poseSegmentationMasks:[],leftHandLandmarks:[],leftHandWorldLandmarks:[],rightHandLandmarks:[],rightHandWorldLandmarks:[]}}function z_(t){try{if(!t.G)return t.i;t.G(t.i)}finally{Xp(t)}}function kh(t,e){t=bl(t),e.push(wl(t))}var at=class extends ui{constructor(t,e){super(new ss(t,e),"input_frames_image",null,!1),this.i={faceLandmarks:[],faceBlendshapes:[],poseLandmarks:[],poseWorldLandmarks:[],poseSegmentationMasks:[],leftHandLandmarks:[],leftHandWorldLandmarks:[],rightHandLandmarks:[],rightHandWorldLandmarks:[]},this.outputPoseSegmentationMasks=this.outputFaceBlendshapes=!1,Ne(t=this.m=new F1,0,1,e=new zt),this.M=new Op,Ne(this.m,0,2,this.M),this.ya=new oT,Ne(this.m,0,3,this.ya),this.u=new Uu,Ne(this.m,0,4,this.u),this.I=new E1,Ne(this.m,0,5,this.I),this.A=new D1,Ne(this.m,0,6,this.A),this.R=new N1,Ne(this.m,0,7,this.R),Le(this.u,2,.5),Le(this.u,3,.3),Le(this.I,2,.5),Le(this.A,2,.5),Le(this.A,3,.3),Le(this.R,2,.5),Le(this.M,2,.5)}D(){return"HolisticLandmarker"}get baseOptions(){return pt(this.m,zt,1)}set baseOptions(t){Ne(this.m,0,1,t)}C(t){return"minFaceDetectionConfidence"in t&&Le(this.u,2,t.minFaceDetectionConfidence??.5),"minFaceSuppressionThreshold"in t&&Le(this.u,3,t.minFaceSuppressionThreshold??.3),"minFacePresenceConfidence"in t&&Le(this.I,2,t.minFacePresenceConfidence??.5),"outputFaceBlendshapes"in t&&(this.outputFaceBlendshapes=!!t.outputFaceBlendshapes),"minPoseDetectionConfidence"in t&&Le(this.A,2,t.minPoseDetectionConfidence??.5),"minPoseSuppressionThreshold"in t&&Le(this.A,3,t.minPoseSuppressionThreshold??.3),"minPosePresenceConfidence"in t&&Le(this.R,2,t.minPosePresenceConfidence??.5),"outputPoseSegmentationMasks"in t&&(this.outputPoseSegmentationMasks=!!t.outputPoseSegmentationMasks),"minHandLandmarksConfidence"in t&&Le(this.M,2,t.minHandLandmarksConfidence??.5),this.v(t)}ea(t,e,n){var i=typeof e!="function"?e:{};return this.G=typeof e=="function"?e:n,k_(this),ls(this,t,i),z_(this)}xa(t,e,n,i){var s=typeof n!="function"?n:{};return this.G=typeof n=="function"?n:i,k_(this),cs(this,t,s,e),z_(this)}o(){var t=new fi;jt(t,"input_frames_image"),vt(t,"pose_landmarks"),vt(t,"pose_world_landmarks"),vt(t,"face_landmarks"),vt(t,"left_hand_landmarks"),vt(t,"left_hand_world_landmarks"),vt(t,"right_hand_landmarks"),vt(t,"right_hand_world_landmarks");var e=new Ii,n=new Zg;hi(n,1,"type.googleapis.com/mediapipe.tasks.vision.holistic_landmarker.proto.HolisticLandmarkerGraphOptions"),(function(s,r){if(r!=null)if(Array.isArray(r))Xe(s,2,Su(r,0,pl));else{if(!(typeof r=="string"||r instanceof Qi||ip(r)))throw Error("invalid value in Any.value field: "+r+" expected a ByteString, a base64 encoded string, a Uint8Array or a jspb array");Ua(s,2,_u(r,!1),Br())}})(n,this.m.h());var i=new Zn;hi(i,2,"mediapipe.tasks.vision.holistic_landmarker.HolisticLandmarkerGraph"),Qh(i,8,Zg,n),kt(i,"IMAGE:input_frames_image"),ft(i,"POSE_LANDMARKS:pose_landmarks"),ft(i,"POSE_WORLD_LANDMARKS:pose_world_landmarks"),ft(i,"FACE_LANDMARKS:face_landmarks"),ft(i,"LEFT_HAND_LANDMARKS:left_hand_landmarks"),ft(i,"LEFT_HAND_WORLD_LANDMARKS:left_hand_world_landmarks"),ft(i,"RIGHT_HAND_LANDMARKS:right_hand_landmarks"),ft(i,"RIGHT_HAND_WORLD_LANDMARKS:right_hand_world_landmarks"),i.C(e),Pi(t,i),Wp(this,t),this.h.attachProtoListener("pose_landmarks",(s,r)=>{kh(s,this.i.poseLandmarks),Ce(this,r)}),this.h.attachEmptyPacketListener("pose_landmarks",s=>{Ce(this,s)}),this.h.attachProtoListener("pose_world_landmarks",(s,r)=>{var a=this.i.poseWorldLandmarks;s=Ba(s),a.push(ka(s)),Ce(this,r)}),this.h.attachEmptyPacketListener("pose_world_landmarks",s=>{Ce(this,s)}),this.outputPoseSegmentationMasks&&(ft(i,"POSE_SEGMENTATION_MASK:pose_segmentation_mask"),du(this,"pose_segmentation_mask"),this.h.sa("pose_segmentation_mask",(s,r)=>{this.i.poseSegmentationMasks=[pu(this,s,!0,!this.G)],Ce(this,r)}),this.h.attachEmptyPacketListener("pose_segmentation_mask",s=>{this.i.poseSegmentationMasks=[],Ce(this,s)})),this.h.attachProtoListener("face_landmarks",(s,r)=>{kh(s,this.i.faceLandmarks),Ce(this,r)}),this.h.attachEmptyPacketListener("face_landmarks",s=>{Ce(this,s)}),this.outputFaceBlendshapes&&(vt(t,"extra_blendshapes"),ft(i,"FACE_BLENDSHAPES:extra_blendshapes"),this.h.attachProtoListener("extra_blendshapes",(s,r)=>{var a=this.i.faceBlendshapes;this.outputFaceBlendshapes&&(s=Fu(s),a.push(Gp(s.h()??[]))),Ce(this,r)}),this.h.attachEmptyPacketListener("extra_blendshapes",s=>{Ce(this,s)})),this.h.attachProtoListener("left_hand_landmarks",(s,r)=>{kh(s,this.i.leftHandLandmarks),Ce(this,r)}),this.h.attachEmptyPacketListener("left_hand_landmarks",s=>{Ce(this,s)}),this.h.attachProtoListener("left_hand_world_landmarks",(s,r)=>{var a=this.i.leftHandWorldLandmarks;s=Ba(s),a.push(ka(s)),Ce(this,r)}),this.h.attachEmptyPacketListener("left_hand_world_landmarks",s=>{Ce(this,s)}),this.h.attachProtoListener("right_hand_landmarks",(s,r)=>{kh(s,this.i.rightHandLandmarks),Ce(this,r)}),this.h.attachEmptyPacketListener("right_hand_landmarks",s=>{Ce(this,s)}),this.h.attachProtoListener("right_hand_world_landmarks",(s,r)=>{var a=this.i.rightHandWorldLandmarks;s=Ba(s),a.push(ka(s)),Ce(this,r)}),this.h.attachEmptyPacketListener("right_hand_world_landmarks",s=>{Ce(this,s)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};at.prototype.detectForVideo=at.prototype.xa,at.prototype.detect=at.prototype.ea,at.prototype.setOptions=at.prototype.C,at.createFromModelPath=function(t,e){return os(at,t,e)},at.createFromModelBuffer=function(t,e){return as(at,t,e)},at.createFromOptions=function(t,e){return rs(at,t,e)},at.HAND_CONNECTIONS=nm,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.HAND_CONNECTIONS",at.HAND_CONNECTIONS),at.POSE_CONNECTIONS=hx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.POSE_CONNECTIONS",at.POSE_CONNECTIONS),at.FACE_LANDMARKS_LIPS=Jp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LIPS",at.FACE_LANDMARKS_LIPS),at.FACE_LANDMARKS_LEFT_EYE=Zp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_EYE",at.FACE_LANDMARKS_LEFT_EYE),at.FACE_LANDMARKS_LEFT_EYEBROW=Kp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_EYEBROW",at.FACE_LANDMARKS_LEFT_EYEBROW),at.FACE_LANDMARKS_LEFT_IRIS=ax,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_IRIS",at.FACE_LANDMARKS_LEFT_IRIS),at.FACE_LANDMARKS_RIGHT_EYE=Qp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_EYE",at.FACE_LANDMARKS_RIGHT_EYE),at.FACE_LANDMARKS_RIGHT_EYEBROW=em,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW",at.FACE_LANDMARKS_RIGHT_EYEBROW),at.FACE_LANDMARKS_RIGHT_IRIS=ox,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_IRIS",at.FACE_LANDMARKS_RIGHT_IRIS),at.FACE_LANDMARKS_FACE_OVAL=tm,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_FACE_OVAL",at.FACE_LANDMARKS_FACE_OVAL),at.FACE_LANDMARKS_CONTOURS=lx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_CONTOURS",at.FACE_LANDMARKS_CONTOURS),at.FACE_LANDMARKS_TESSELATION=cx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_TESSELATION",at.FACE_LANDMARKS_TESSELATION);var oi=class extends ui{constructor(t,e){super(new ss(t,e),"input_image","norm_rect",!0),this.m={classifications:[]},Ne(t=this.i=new U1,0,1,e=new zt)}D(){return"ImageClassifier"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){return Ne(this.i,0,2,Xf(t,pt(this.i,Fp,2))),this.v(t)}u(t,e){return this.m={classifications:[]},ls(this,t,e),this.m}A(t,e,n){return this.m={classifications:[]},cs(this,t,n,e),this.m}o(){var t=new fi;jt(t,"input_image"),jt(t,"norm_rect"),vt(t,"classifications");var e=new Ii;Ds(e,lT,this.i);var n=new Zn;hi(n,2,"mediapipe.tasks.vision.image_classifier.ImageClassifierGraph"),kt(n,"IMAGE:input_image"),kt(n,"NORM_RECT:norm_rect"),ft(n,"CLASSIFICATIONS:classifications"),n.C(e),Pi(t,n),this.h.attachProtoListener("classifications",(i,s)=>{this.m=xT(Yw(i)),Ce(this,s)}),this.h.attachEmptyPacketListener("classifications",i=>{Ce(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};oi.prototype.classifyForVideo=oi.prototype.A,oi.prototype.classify=oi.prototype.u,oi.prototype.setOptions=oi.prototype.C,oi.createFromModelPath=function(t,e){return os(oi,t,e)},oi.createFromModelBuffer=function(t,e){return as(oi,t,e)},oi.createFromOptions=function(t,e){return rs(oi,t,e)};var jn=class extends ui{constructor(t,e){super(new ss(t,e),"image_in","norm_rect",!0),this.i=new O1,this.embeddings={embeddings:[]},Ne(t=this.i,0,1,e=new zt)}D(){return"ImageEmbedder"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){var e=this.i,n=pt(this.i,r_,2);return n=n?Mv(n):new r_,t.l2Normalize!==void 0?Xe(n,1,jh(t.l2Normalize)):"l2Normalize"in t&&Xe(n,1),t.quantize!==void 0?Xe(n,2,jh(t.quantize)):"quantize"in t&&Xe(n,2),Ne(e,0,2,n),this.v(t)}m(t,e){return ls(this,t,e),this.embeddings}u(t,e,n){return cs(this,t,n,e),this.embeddings}o(){var t=new fi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"embeddings_out");var e=new Ii;Ds(e,cT,this.i);var n=new Zn;hi(n,2,"mediapipe.tasks.vision.image_embedder.ImageEmbedderGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ft(n,"EMBEDDINGS:embeddings_out"),n.C(e),Pi(t,n),this.h.attachProtoListener("embeddings_out",(i,s)=>{i=Kw(i),this.embeddings=(function(r){return{embeddings:qr(r,Zw,1).map(a=>{var o={headIndex:ci(a,3)??0??-1,headName:hn(Lt(a,4))??""??""};if(wv(a,1,Wh))a=Ir(a=kf(a,jw,1,Wh),1,Jn),o.floatEmbedding=a.slice();else{let l=new Uint8Array(0);o.quantizedEmbedding=kf(a,Jw,2,Wh)?.h()?.j()??l}return o}),timestampMs:V1(Lt(r,2,void 0,Zh)??Sv)}})(i),Ce(this,s)}),this.h.attachEmptyPacketListener("embeddings_out",i=>{Ce(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};jn.cosineSimilarity=function(t,e){if(t.floatEmbedding&&e.floatEmbedding)t=c_(t.floatEmbedding,e.floatEmbedding);else{if(!t.quantizedEmbedding||!e.quantizedEmbedding)throw Error("Cannot compute cosine similarity between quantized and float embeddings.");t=c_(l_(t.quantizedEmbedding),l_(e.quantizedEmbedding))}return t},jn.prototype.embedForVideo=jn.prototype.u,jn.prototype.embed=jn.prototype.m,jn.prototype.setOptions=jn.prototype.C,jn.createFromModelPath=function(t,e){return os(jn,t,e)},jn.createFromModelBuffer=function(t,e){return as(jn,t,e)},jn.createFromOptions=function(t,e){return rs(jn,t,e)};var tp=class{constructor(t,e,n){this.confidenceMasks=t,this.categoryMask=e,this.qualityScores=n}close(){this.confidenceMasks?.forEach(t=>{t.close()}),this.categoryMask?.close()}};function VT(t){var e=(function(n){return qr(n,Zn,1)})(t.ga()).filter(n=>(hn(Lt(n,1))??"").includes("mediapipe.tasks.TensorsToSegmentationCalculator"));if(t.u=[],e.length>1)throw Error("The graph has more than one mediapipe.tasks.TensorsToSegmentationCalculator.");e.length===1&&(pt(e[0],Ii,7)?.v()?.h()??new Map).forEach((n,i)=>{t.u[Number(i)]=hn(Lt(n,1))??""})}function G_(t){t.categoryMask=void 0,t.confidenceMasks=void 0,t.qualityScores=void 0}function V_(t){try{let e=new tp(t.confidenceMasks,t.categoryMask,t.qualityScores);if(!t.m)return e;t.m(e)}finally{Xp(t)}}tp.prototype.close=tp.prototype.close;var Bn=class extends ui{constructor(t,e){super(new ss(t,e),"image_in","norm_rect",!1),this.u=[],this.outputCategoryMask=!1,this.outputConfidenceMasks=!0,this.i=new k1,this.I=new hT,Ne(this.i,0,3,this.I),Ne(t=this.i,0,1,e=new zt)}D(){return"ImageSegmenter"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){return t.displayNamesLocale!==void 0?Xe(this.i,2,Es(t.displayNamesLocale)):"displayNamesLocale"in t&&Xe(this.i,2),"outputCategoryMask"in t&&(this.outputCategoryMask=t.outputCategoryMask??!1),"outputConfidenceMasks"in t&&(this.outputConfidenceMasks=t.outputConfidenceMasks??!0),super.v(t)}J(){VT(this)}segment(t,e,n){var i=typeof e!="function"?e:{};return this.m=typeof e=="function"?e:n,G_(this),ls(this,t,i),V_(this)}G(t,e,n,i){var s=typeof n!="function"?n:{};return this.m=typeof n=="function"?n:i,G_(this),cs(this,t,s,e),V_(this)}A(){return this.u}o(){var t=new fi;jt(t,"image_in"),jt(t,"norm_rect");var e=new Ii;Ds(e,dT,this.i);var n=new Zn;hi(n,2,"mediapipe.tasks.vision.image_segmenter.ImageSegmenterGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),n.C(e),Pi(t,n),Wp(this,t),this.outputConfidenceMasks&&(vt(t,"confidence_masks"),ft(n,"CONFIDENCE_MASKS:confidence_masks"),du(this,"confidence_masks"),this.h.ta("confidence_masks",(i,s)=>{this.confidenceMasks=i.map(r=>pu(this,r,!0,!this.m)),Ce(this,s)}),this.h.attachEmptyPacketListener("confidence_masks",i=>{this.confidenceMasks=[],Ce(this,i)})),this.outputCategoryMask&&(vt(t,"category_mask"),ft(n,"CATEGORY_MASK:category_mask"),du(this,"category_mask"),this.h.sa("category_mask",(i,s)=>{this.categoryMask=pu(this,i,!1,!this.m),Ce(this,s)}),this.h.attachEmptyPacketListener("category_mask",i=>{this.categoryMask=void 0,Ce(this,i)})),vt(t,"quality_scores"),ft(n,"QUALITY_SCORES:quality_scores"),this.h.attachFloatVectorListener("quality_scores",(i,s)=>{this.qualityScores=i,Ce(this,s)}),this.h.attachEmptyPacketListener("quality_scores",i=>{this.categoryMask=void 0,Ce(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};Bn.prototype.getLabels=Bn.prototype.A,Bn.prototype.segmentForVideo=Bn.prototype.G,Bn.prototype.segment=Bn.prototype.segment,Bn.prototype.setOptions=Bn.prototype.C,Bn.createFromModelPath=function(t,e){return os(Bn,t,e)},Bn.createFromModelBuffer=function(t,e){return as(Bn,t,e)},Bn.createFromOptions=function(t,e){return rs(Bn,t,e)};var HT={0:0,1:1,2:2,3:3};function If(){return Vp()?void 0:document.createElement("canvas")}var kn=class extends fu{constructor(t,e){super(new DT(t,e)),this.u=new jr,this.delegate="CPU",this.i=0,this.baseOptions=new zt,this.A=this.m=0}D(){return"InteractiveSegmenter"}get l(){return this.h.l}C(t){return this.delegate=t.baseOptions?.delegate??"CPU",super.v(t)}G(t){if(this.i===0)throw Error("Segmenter is not initialized.");var e;if(this.m!==0&&(this.l._free(this.m),this.m=0),!(e=typeof ImageData<"u"&&t instanceof ImageData))if(typeof t!="object"||t===null)e=!1;else{e=t.data;var n=t.width,i=t.height;e=Number.isInteger(n)&&n>0&&Number.isInteger(i)&&i>0&&(e instanceof Uint8ClampedArray||e instanceof Uint8Array)}if(e)e=t.width,n=t.height,t=t.data;else{if([e,n]=Hp(t),typeof OffscreenCanvas<"u")i=new OffscreenCanvas(e,n);else{if(typeof document>"u")throw Error("Canvas is not supported in this environment.");i=document.createElement("canvas")}if(i.width=e,i.height=n,!(i=i.getContext("2d")))throw Error("Canvas 2D context is not supported in this environment.");i.drawImage(t,0,0),t=i.getImageData(0,0,e,n).data}if(!t)throw Error("Unsupported image source or failed to extract image pixels.");i=(function({Ga:r,width:a,height:o}){if(a<=0||o<=0)throw Error(`Invalid image dimensions: ${a}x${o}. Dimensions must be positive.`);if(r%(a*o)!==0)throw Error(`Invalid image dimensions or pixel data length. Pixel data length ${r} is not a multiple of the number of pixels (${a*o}).`);if((r/=a*o)!==4&&r!==3&&r!==1)throw Error(`Invalid image dimensions or pixel data length. Calculated channels: ${r}. Expected 1, 3, or 4.`);return r})({Ga:t.length,width:e,height:n});var s=this.l._malloc(t.length);if(this.l.HEAPU8.set(t,s),this.m=s,!this.l._interactive_segmenter_set_image(this.i,s,e,n,i))throw Error("Failed to set image on native engine.")}segment(t){if(this.i===0)throw Error("Segmenter is not initialized.");var e=(function(l){l=l.map(({isCompleted:h,brushMode:u,point:d})=>{u=HT[u]??0,d=d.map(({x:_,y:v})=>{var f=new fT;return Ua(f,1,_==null?_:Nf(_),0),Ua(f,2,v==null?v:Nf(v),0),f});var p=new pT;return Ua(p,3,jh(h),!1),Ua(p,1,Cs(u),0),Bf(p,2,d),p});var c=new mT;return Bf(c,1,l),gT(c)})(t);t=this.l._malloc(e.length),this.l.HEAPU8.set(e,t);var n=this.l._malloc(12),i=n+4,s=n+8,r=0,a=this.A++;try{if(this.j&&(this.delegate==="GPU"?this.j.la(a):this.j.ka(a)),(r=this.l._interactive_segmenter_segment(this.i,t,e.length,n,i,s))===0)throw Error("Segmentation failed.");this.j?.ma(a);let l=this.l.HEAPU32[n/4],c=this.l.HEAPU32[i/4];var o=new Float32Array(this.l.HEAPU8.buffer,r,this.l.HEAPU32[s/4]/4);let h=new Float32Array(o);if(o=l*c,(h instanceof Uint8Array||h instanceof Float32Array)&&h.length!==o)throw Error("Unsupported channel count: "+h.length/o);return new $t([h],!0,!1,this.h.l.canvas??void 0,this.u,l,c)}finally{t!==0&&this.l._free(t),n!==0&&this.l._free(n),r!==0&&this.l._free(r)}}o(){this.i!==0&&(this.j?.ia(),this.l._interactive_segmenter_close(this.i),this.i=0),this.m!==0&&(this.l._free(this.m),this.m=0);var t=new lu;if(this.delegate==="GPU"){var e=new d1;As(t,2,Rs,e)}else Ci(e=new Bw,1,4),As(t,1,Rs,e);if(Ne(this.baseOptions,0,3,t),t=eT(this.baseOptions),e=this.l._malloc(t.length),this.l.HEAPU8.set(t,e),this.i=this.l._interactive_segmenter_create(e,t.length),this.l._free(e),this.i===0)throw Error("Failed to create native InteractiveSegmenter engine.");this.j?.ja()}close(){this.i!==0&&(this.l._interactive_segmenter_close(this.i),this.i=0),this.m!==0&&(this.l._free(this.m),this.m=0),this.u.close(),super.close()}};async function WT(t){var e=t.modelAssetBuffer;if(t=t.modelAssetPath,e&&t)throw Error("Cannot set both baseOptions.modelAssetPath and baseOptions.modelAssetBuffer.");if(e instanceof Uint8Array)return e;if(e)return(async function(n){for(var i=[],s=0;;){let{done:r,value:a}=await n.read();if(r)break;i.push(a),s+=a.byteLength}n=new Uint8Array(s),s=0;for(let r of i)n.set(r,s),s+=r.byteLength;return n})(e);if(!t)throw Error("Specify either baseOptions.modelAssetPath or modelAssetBuffer.");if(!(e=await fetch(t.toString())).ok)throw Error(`Failed to fetch model (${e.status}): ${t}`);return new Uint8Array(await e.arrayBuffer())}function Gr(t,e){if(!Number.isInteger(e)||e<=0||e>2**31-1)throw Error(`Cannot allocate ${e} bytes of Wasm memory.`);if(!(t=t._malloc(e)))throw Error(`Failed to allocate ${e} bytes of Wasm memory.`);return t}function rl(t){if(!Number.isInteger(t)||t<-(2**31)||t>2**31-1)throw Error(`The object id must be a 32-bit integer, got ${t}.`)}async function Pf(t,e){var n=e.baseOptions??{},i=(function(u){if((u=u??"GPU")!=="CPU"&&u!=="GPU")throw Error(`Unsupported delegate: ${String(u)}`);return u})(n.delegate),s=e.gpuOptions?.device,r=(function(u){switch(u){case"NONE":return 0;case"OBJECT_MASKS":return 1;case"CATEGORY_MASK":return 2;default:throw Error(`Unsupported maskType: ${u}`)}})(e.maskType??"OBJECT_MASKS"),a=e.maskColors??[];for(var o of a)if(o.length!==4)throw Error("Each maskColors entry must be [r, g, b, a].");if((n=await WT(n)).byteLength===0)throw Error("The model asset is empty.");(o=await K1(Ut,t.wasmLoaderPath,null,null,{locateFile:u=>u.endsWith(".wasm")?t.wasmBinaryPath.toString():u})).delegate=i,o.i=$1("MaskTracker","VIDEO",o.ha());var l=o.h,c=0,h=0;try{if(i==="GPU"&&s)l.preinitializedWebGPUDevice=s;else if(i==="GPU"){let d=l.preinitializedWebGPUDevice!==void 0;if(!await OT(l))throw Error("The GPU delegate needs WebGPU on a hardware GPU, which is not available.");d||(o.u=l.preinitializedWebGPUDevice??null)}if(c=Gr(l,n.byteLength),l.HEAPU8.set(n,c),a.length>0)for(h=Gr(l,4*a.length*4),s=0;s<a.length;++s)l.HEAPF32.set(a[s],(h>>2)+4*s);let u=await l.ccall("mask_tracker_create","number","number number number number number number number".split(" "),[c,n.byteLength,i==="GPU"?1:0,r,e.enableRoiTracking===!1?0:1,h,a.length],{async:!0});if(!u)throw Error(`MaskTracker.create failed: ${im(o)}`);return o.handle=u,o.i.ja(),o}catch(u){try{o.i.close()}finally{ux(o)}throw u}finally{c&&l._free(c),h&&l._free(h)}}function im(t,e=0){return t.D.splice(e).join(" ")||"Unknown error"}function ux(t){var e=t.u;e&&(t.u=null,(t=t.h).preinitializedWebGPUDevice===e&&(t.preinitializedWebGPUDevice=void 0),t=typeof(t=globalThis.Module)=="object"&&t!==null?t:null,t?.preinitializedWebGPUDevice===e&&(t.preinitializedWebGPUDevice=void 0),e.destroy())}function mu(t,e,n,i,s){var r=t.D.length;if(n=t.h.ccall(n,"number",i,s),t=im(t,r),!n)throw Error(`${e} failed: ${t}`)}function bs(t){if(!t.handle||t.m)throw Error("MaskTracker is closed.")}function H_(t,e,n,i,s){var r=s.positivePoints??[],a=s.negativePoints??[],o=r.length+a.length,l=0;try{if(o>0){let h=(l=Gr(t.h,3*o*4))>>2;for(let u=0;u<r.length;++u)t.h.HEAPF32[h]=r[u].x,t.h.HEAPF32[h+1]=r[u].y,t.h.HEAPF32[h+2]=1,h+=3;for(r=0;r<a.length;++r)t.h.HEAPF32[h]=a[r].x,t.h.HEAPF32[h+1]=a[r].y,t.h.HEAPF32[h+2]=0,h+=3}let c=s.box;mu(t,e,n,"number number number number number number number number number".split(" "),[t.handle,i,l,o,c?1:0,c?c.left:0,c?c.top:0,c?c.right:0,c?c.bottom:0])}finally{l&&t.h._free(l)}}function W_(t,e,n,i,s){var r=s.positiveStrokes??[];s=s.negativeStrokes??[];var a=[...r,...s],o=0;for(var l of a)o+=l.points.length;var c=l=0;try{a.length>0&&(l=Gr(t.h,4*a.length)),o>0&&(c=Gr(t.h,2*o*4)),o=c>>2;for(let h=0;h<a.length;++h){let u=a[h].points;t.h.HEAP32[(l>>2)+h]=u.length;for(let d of u)t.h.HEAPF32[o]=d.x,t.h.HEAPF32[o+1]=d.y,o+=2}mu(t,e,n,"number number number number number number".split(" "),[t.handle,i,c,l,r.length,s.length])}finally{l&&t.h._free(l),c&&t.h._free(c)}}function X_(t){if(!t.H){t.H=!0;try{if(t.j&&(t.h._free(t.j),t.j=0,t.F=0),t.handle){let e=t.handle;t.handle=0,t.h.ccall("mask_tracker_close",null,["number"],[e])}}finally{try{t.i?.ia(),t.i?.close()}finally{ux(t)}}}}kn.prototype.close=kn.prototype.close,kn.prototype.segment=kn.prototype.segment,kn.prototype.setImage=kn.prototype.G,kn.prototype.setOptions=kn.prototype.C,kn.createFromModelPath=async function(t,e){var{O:n,value:i}=await za(t,e,()=>Or());return Xh(kn,If(),n,{baseOptions:{modelAssetPath:i}})},kn.createFromModelBuffer=async function(t,e){var{O:n,value:i}=await za(t,e,()=>Or());return Xh(kn,If(),n,{baseOptions:{modelAssetBuffer:i}})},kn.createFromOptions=async function(t,e){var{O:n,value:i}=await za(t,e,()=>Or());return t=i.canvas??If(),Xh(kn,t,n,i)};var Ut=class{constructor(t){this.handle=0,this.delegate="GPU",this.J=0,this.u=null,this.U=new yT,this.H=this.m=this.A=!1,this.F=this.j=0,this.v=this.o=null,this.D=[],this.h=t,this.h.errorListener=(e,n)=>{this.D.push(n)}}G(t,e){bs(this),rl(t),H_(this,`addObject(${t})`,"mask_tracker_add_object",t,e)}L(t,e){bs(this),rl(t),W_(this,`addObjectFromStrokes(${t})`,"mask_tracker_add_object_from_strokes",t,e)}ca(t,e){bs(this),rl(t),H_(this,`updateObject(${t})`,"mask_tracker_update_object",t,e)}ea(t,e){bs(this),rl(t),W_(this,`updateObjectFromStrokes(${t})`,"mask_tracker_update_object_from_strokes",t,e)}M(){return bs(this),this.h.ccall("mask_tracker_supports_strokes","number",["number"],[this.handle])!==0}I(t){bs(this),rl(t),mu(this,`removeObject(${t})`,"mask_tracker_remove_object",["number","number"],[this.handle,t])}K(){bs(this),mu(this,"reset()","mask_tracker_reset",["number"],[this.handle])}async R(t,e){if(bs(this),!Number.isFinite(e)||Math.abs(e)>Number.MAX_SAFE_INTEGER)throw Error(`timestampMs must be a finite number, got ${e}.`);var n=(function(a,o){if(typeof ImageData<"u"?o instanceof ImageData:"data"in o)return o;var l=typeof HTMLVideoElement<"u"&&o instanceof HTMLVideoElement?o.videoWidth:o.width,c=typeof HTMLVideoElement<"u"&&o instanceof HTMLVideoElement?o.videoHeight:o.height;if(l<=0||c<=0)throw Error("Input video/canvas has zero dimensions.");if(!a.o)if(typeof document<"u"){var h=document.createElement("canvas");a.o=h,a.v=h.getContext("2d",{willReadFrequently:!0})}else{if(typeof OffscreenCanvas>"u")throw Error("Canvas is not supported in this environment.");h=new OffscreenCanvas(l,c),a.o=h,a.v=h.getContext("2d",{willReadFrequently:!0})}if(a.o.width===l&&a.o.height===c||(a.o.width=l,a.o.height=c),!a.v)throw Error("Failed to obtain 2D canvas context.");return a.v.clearRect(0,0,l,c),a.v.drawImage(o,0,0,l,c),a.v.getImageData(0,0,l,c)})(this,t);t=n.width;var i=n.height,s=n.data,r=s.byteLength;if(!(s instanceof Uint8ClampedArray)||t<=0||i<=0||r!==t*i*4)throw Error("The input image must hold 8-bit RGBA pixels.");return await(async function(a,o){return new Promise((l,c)=>{a.j.push(()=>{o().then(l,c).finally(()=>{a.h=!1,h_(a)})}),h_(a)})})(this.U,()=>(async function(a,o,l){bs(a);var c=o.width,h=o.height,u=(o=o.data).byteLength;u>a.F&&(a.j&&(a.h._free(a.j),a.j=0,a.F=0),a.j=Gr(a.h,u),a.F=u),a.h.HEAPU8.set(o,a.j),a.A=!0;try{var d=a.J++;a.delegate==="GPU"?a.i?.la(d):a.i?.ka(d);try{var p=await a.h.ccall("mask_tracker_track_for_video","number","number number number number number number".split(" "),[a.handle,a.j,u,c,h,l],{async:!0})}catch(w){throw a.D.length=0,w}if(!p)throw Error(`trackForVideo() failed: ${im(a)}`);a.D.length=0,a.i?.ma(d);let _=a.h.ccall("mask_tracker_result_object_count","number",["number"],[a.handle]),v=a.h.ccall("mask_tracker_result_mask_width","number",["number"],[a.handle]),f=a.h.ccall("mask_tracker_result_mask_height","number",["number"],[a.handle]),g=Gr(a.h,28);c=g+4,h=[];try{for(d=0;d<_;++d){if(!a.h.ccall("mask_tracker_result_object_meta","number",["number","number","number","number"],[a.handle,d,g,c]))throw Error(`trackForVideo() failed to read object ${d}.`);p=c>>2;let w,T=a.h.ccall("mask_tracker_result_object_mask_ptr","number",["number","number"],[a.handle,d]);if(T&&v>0&&f>0){let x=new Uint8ClampedArray(v*f*4);x.set(a.h.HEAPU8.subarray(T,T+x.length)),w=new ImageData(x,v,f)}h.push({id:a.h.HEAP32[g>>2],score:a.h.HEAPF32[p],iouPrediction:a.h.HEAPF32[p+1],boundingBox:{left:a.h.HEAPF32[p+2],top:a.h.HEAPF32[p+3],right:a.h.HEAPF32[p+4],bottom:a.h.HEAPF32[p+5]},mask:w})}}finally{a.h._free(g)}let S,A=a.h.ccall("mask_tracker_result_category_mask_ptr","number",["number"],[a.handle]);if(A&&v>0&&f>0){let w=new Uint8ClampedArray(v*f*4);w.set(a.h.HEAPU8.subarray(A,A+w.length)),S=new ImageData(w,v,f)}return{objects:h,categoryMask:S,timestampMs:l}}finally{if(a.A=!1,a.m)try{X_(a)}catch(_){console.error("MaskTracker.close() failed:",_)}}})(this,n,e))}close(){this.m||(this.m=!0,this.A||X_(this))}ha(){if(typeof this.h._mediapipeLoggerGetEncodedApiKey=="function")try{let t=this.h._mediapipeLoggerGetEncodedApiKey();return t?atob(this.h.UTF8ToString(t)):void 0}catch{}}};Ut.prototype.close=Ut.prototype.close,Ut.prototype.trackForVideo=Ut.prototype.R,Ut.prototype.reset=Ut.prototype.K,Ut.prototype.removeObject=Ut.prototype.I,Ut.prototype.supportsStrokes=Ut.prototype.M,Ut.prototype.updateObjectFromStrokes=Ut.prototype.ea,Ut.prototype.updateObject=Ut.prototype.ca,Ut.prototype.addObjectFromStrokes=Ut.prototype.L,Ut.prototype.addObject=Ut.prototype.G,Ut.createFromModelBuffer=function(t,e,n="GPU"){return Pf(t,{baseOptions:{modelAssetBuffer:e,delegate:n}})},Ut.createFromModelPath=function(t,e,n="GPU"){return Pf(t,{baseOptions:{modelAssetPath:e,delegate:n}})},Ut.createFromOptions=Pf;var li=class extends ui{constructor(t,e){super(new ss(t,e),"input_frame_gpu","norm_rect",!1),this.m={detections:[]},Ne(t=this.i=new z1,0,1,e=new zt)}D(){return"ObjectDetector"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){return t.displayNamesLocale!==void 0?Xe(this.i,2,Es(t.displayNamesLocale)):"displayNamesLocale"in t&&Xe(this.i,2),t.maxResults!==void 0?Ci(this.i,3,t.maxResults):"maxResults"in t&&Xe(this.i,3),t.scoreThreshold!==void 0?Le(this.i,4,t.scoreThreshold):"scoreThreshold"in t&&Xe(this.i,4),t.categoryAllowlist!==void 0?eu(this.i,5,t.categoryAllowlist):"categoryAllowlist"in t&&Xe(this.i,5),t.categoryDenylist!==void 0?eu(this.i,6,t.categoryDenylist):"categoryDenylist"in t&&Xe(this.i,6),this.v(t)}u(t,e){return this.m={detections:[]},ls(this,t,e),this.m}A(t,e,n){return this.m={detections:[]},cs(this,t,n,e),this.m}o(){var t=new fi;jt(t,"input_frame_gpu"),jt(t,"norm_rect"),vt(t,"detections");var e=new Ii;Ds(e,_T,this.i);var n=new Zn;hi(n,2,"mediapipe.tasks.vision.ObjectDetectorGraph"),kt(n,"IMAGE:input_frame_gpu"),kt(n,"NORM_RECT:norm_rect"),ft(n,"DETECTIONS:detections"),n.C(e),Pi(t,n),this.h.attachProtoVectorListener("detections",(i,s)=>{for(let r of i)i=S1(r),this.m.detections.push(H1(i));Ce(this,s)}),this.h.attachEmptyPacketListener("detections",i=>{Ce(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};li.prototype.detectForVideo=li.prototype.A,li.prototype.detect=li.prototype.u,li.prototype.setOptions=li.prototype.C,li.createFromModelPath=function(t,e){return os(li,t,e)},li.createFromModelBuffer=function(t,e){return as(li,t,e)},li.createFromOptions=function(t,e){return rs(li,t,e)};var np=class{constructor(t,e,n){this.landmarks=t,this.worldLandmarks=e,this.segmentationMasks=n}close(){this.segmentationMasks?.forEach(t=>{t.close()})}};function $_(t){t.landmarks=[],t.worldLandmarks=[],t.segmentationMasks=void 0}function q_(t){try{let e=new np(t.landmarks,t.worldLandmarks,t.segmentationMasks);if(!t.u)return e;t.u(e)}finally{Xp(t)}}np.prototype.close=np.prototype.close;var cn=class extends ui{constructor(t,e){super(new ss(t,e),"image_in","norm_rect",!1),this.landmarks=[],this.worldLandmarks=[],this.outputSegmentationMasks=!1,Ne(t=this.i=new G1,0,1,e=new zt),this.A=new N1,Ne(this.i,0,3,this.A),this.m=new D1,Ne(this.i,0,2,this.m),Ci(this.m,4,1),Le(this.m,2,.5),Le(this.A,2,.5),Le(this.i,4,.5)}D(){return"PoseLandmarker"}get baseOptions(){return pt(this.i,zt,1)}set baseOptions(t){Ne(this.i,0,1,t)}C(t){return"numPoses"in t&&Ci(this.m,4,t.numPoses??1),"minPoseDetectionConfidence"in t&&Le(this.m,2,t.minPoseDetectionConfidence??.5),"minTrackingConfidence"in t&&Le(this.i,4,t.minTrackingConfidence??.5),"minPosePresenceConfidence"in t&&Le(this.A,2,t.minPosePresenceConfidence??.5),"outputSegmentationMasks"in t&&(this.outputSegmentationMasks=t.outputSegmentationMasks??!1),this.v(t)}G(t,e,n){var i=typeof e!="function"?e:{};return this.u=typeof e=="function"?e:n,$_(this),ls(this,t,i),q_(this)}I(t,e,n,i){var s=typeof n!="function"?n:{};return this.u=typeof n=="function"?n:i,$_(this),cs(this,t,s,e),q_(this)}o(){var t=new fi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"normalized_landmarks"),vt(t,"world_landmarks"),vt(t,"segmentation_masks");var e=new Ii;Ds(e,vT,this.i);var n=new Zn;hi(n,2,"mediapipe.tasks.vision.pose_landmarker.PoseLandmarkerGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ft(n,"NORM_LANDMARKS:normalized_landmarks"),ft(n,"WORLD_LANDMARKS:world_landmarks"),n.C(e),Pi(t,n),Wp(this,t),this.h.attachProtoVectorListener("normalized_landmarks",(i,s)=>{this.landmarks=[];for(let r of i)i=bl(r),this.landmarks.push(wl(i));Ce(this,s)}),this.h.attachEmptyPacketListener("normalized_landmarks",i=>{this.landmarks=[],Ce(this,i)}),this.h.attachProtoVectorListener("world_landmarks",(i,s)=>{this.worldLandmarks=[];for(let r of i)i=Ba(r),this.worldLandmarks.push(ka(i));Ce(this,s)}),this.h.attachEmptyPacketListener("world_landmarks",i=>{this.worldLandmarks=[],Ce(this,i)}),this.outputSegmentationMasks&&(ft(n,"SEGMENTATION_MASK:segmentation_masks"),du(this,"segmentation_masks"),this.h.ta("segmentation_masks",(i,s)=>{this.segmentationMasks=i.map(r=>pu(this,r,!0,!this.u)),Ce(this,s)}),this.h.attachEmptyPacketListener("segmentation_masks",i=>{this.segmentationMasks=[],Ce(this,i)})),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};cn.prototype.detectForVideo=cn.prototype.I,cn.prototype.detect=cn.prototype.G,cn.prototype.setOptions=cn.prototype.C,cn.createFromModelPath=function(t,e){return os(cn,t,e)},cn.createFromModelBuffer=function(t,e){return as(cn,t,e)},cn.createFromOptions=function(t,e){return rs(cn,t,e)},cn.POSE_CONNECTIONS=hx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$pose_landmarker$pose_landmarker.PoseLandmarker.POSE_CONNECTIONS",cn.POSE_CONNECTIONS);var Jr,XT=t=>document.getElementById(t),$T={},lr=(t,e,n)=>$T[t]??=qT(t,e,n);async function qT(t,e,n){let i=XT(t);if(!i)return e;let s=Uint8Array.from(atob(i.textContent.trim()),a=>a.charCodeAt(0)),r=await new Response(new Blob([s]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();return URL.createObjectURL(new Blob([r],{type:n}))}async function dx(){if(Jr)return Jr;let t={wasmLoaderPath:await lr("ia-js","./ia/vision.js","text/javascript"),wasmBinaryPath:await lr("ia-wasm","./ia/vision.wasm","application/wasm")},e=await lr("ia-modele","./ia/pose_lite.task","application/octet-stream"),n=i=>({baseOptions:{modelAssetPath:e,delegate:i},runningMode:"VIDEO",numPoses:1,minPoseDetectionConfidence:.5,minTrackingConfidence:.5});try{Jr=await cn.createFromOptions(t,n("GPU"))}catch(i){console.warn("GPU indisponible",i),Jr=await cn.createFromOptions(t,n("CPU"))}return Jr}var ku=class{constructor(e){this.v=e,this.fps=0,this.dernier=0}async ouvre(e){this.ferme();let n={width:{ideal:640},height:{ideal:480},frameRate:{ideal:60}};e==="avant"?n.facingMode="user":e==="arriere"?n.facingMode={ideal:"environment"}:n.deviceId={exact:e};let i=this.flux=await navigator.mediaDevices.getUserMedia({video:n,audio:!1});this.v.srcObject=i,await this.v.play(),this.n=(this.n||0)+1,this.boucle(this.n)}ferme(){this.flux?.getTracks().forEach(e=>e.stop()),this.flux=null,this.n=(this.n||0)+1}boucle(e){let n=(s,r)=>{if(e!==this.n)return;let a=r?.presentedFrames;if(a){let o=performance.now();this.pf?o-this.pf[1]>2e3&&(this.brut=Math.round((a-this.pf[0])/(o-this.pf[1])*1e3),this.pf=[a,o]):this.pf=[a,o]}if(Jr&&this.v.videoWidth){let o=Math.max(this.dernier+1,performance.now()),l=r?.captureTime??s??o;if(Math.abs(o-l)>400&&(l=o),this.dernier){let c=1e3/(o-this.dernier);this.fps=this.fps?this.fps+(c-this.fps)*.05:c}this.dernier=o;try{let c=Jr.detectForVideo(this.v,o);this.points=c.landmarks[0]||null;let h=performance.now()-o;this.duree=this.duree?this.duree+(h-this.duree)*.05:h,this.quand?.(this.points,this.v.videoWidth/this.v.videoHeight,l/1e3)}catch(c){console.error(c)}}i()},i=()=>this.v.requestVideoFrameCallback?this.v.requestVideoFrameCallback(n):requestAnimationFrame(s=>n(s));i()}};var sm=300,YT=(t,e,n,i)=>{let s=n*(i?3.2:2.2);return{x:t-s/2,y:e-s/2,c:s}};function jT(t,e,n,i,s){let r=e.c/sm,a=null;for(let o of t){let l=e.x+o.originX*r,c=e.y+o.originY*r,h=o.width*r,u=o.height*r;Math.hypot(Math.max(l-n,n-l-h,0),Math.max(c-i,i-c-u,0))>s*.5||Math.max(h,u)>s*2.6||(!a||o.score>a.score)&&(a={score:o.score,x:l,y:c,w:h,h:u,bx:n+2*(l+h/2-n),by:i+2*(c+u/2-i)})}return a}var zu=class{constructor(){this.pret=!1,this.occupe=!1,this.dernier=0,this.vue=null,this.essais=0,this.vues=0}async charge(){if(this.w)return;let e=async r=>r.startsWith("blob:")?(await fetch(r)).blob():new URL(r,document.baseURI).href,n=await lr("ia-raquette","./raquette.js?v=5","text/javascript"),i={wasmLoaderPath:await e(await lr("ia-js","./ia/vision.js","text/javascript")),wasmBinaryPath:await e(await lr("ia-wasm","./ia/vision.wasm","application/wasm"))},s=await e(await lr("ia-objets","./ia/objets.tflite","application/octet-stream"));this.w=new Worker(n),this.w.onerror=r=>{this.erreur=r.message||"erreur",this.pret=!1},this.w.onmessage=({data:r})=>{if(r.pret){this.pret=!0;return}if(r.erreur){this.erreur=r.erreur,this.occupe=!1,r.boites||(this.pret=!1),console.warn("raquette",r.erreur);return}this.occupe=!1;let a=this.demande;if(!a)return;let o=jT(r.boites,a.z,a.mx,a.my,a.buste);this.essais++,this.duree=performance.now()-a.t0,o||(this.large=!this.large),o&&(this.vues++,this.vue={...o,mx:a.mx,my:a.my,buste:a.buste,t:a.t}),this.quand?.(o,a)},this.w.postMessage({charge:{wasm:i,modele:s}})}async cherche(e,n,i,s,r,a=250){let o=performance.now();if(!this.pret||this.occupe||o-this.dernier<Math.max(a,(this.duree||0)*1.6))return;this.occupe=!0,this.dernier=o;let l=e.videoWidth,c=e.videoHeight,h=n.x*l,u=n.y*c,d=i*c,p=YT(h,u,d,this.large);try{let _=await createImageBitmap(e,Math.round(p.x),Math.round(p.y),Math.round(p.c),Math.round(p.c),{resizeWidth:sm,resizeHeight:sm});this.demande={z:p,mx:h,my:u,buste:d,t:s,t0:o,vite:r},this.w.postMessage({image:_},[_])}catch{this.occupe=!1}}};var Gu=class{constructor(e,n,i){Object.assign(this,{jeu:e,video:n,points:i}),this.c=document.createElement("canvas"),this.c.width=854,this.c.height=480,this.g=this.c.getContext("2d")}demarre(e){this.jette(),this.der=0,this.t0=e;let n=[],i=["video/mp4;codecs=avc1.42E01F","video/webm;codecs=vp8","video/webm"].find(s=>window.MediaRecorder?.isTypeSupported(s));if(!i||!this.c.captureStream)return!1;try{this.r=new MediaRecorder(this.c.captureStream(15),{mimeType:i,videoBitsPerSecond:16e5})}catch{return!1}return this.ext=i.includes("mp4")?"mp4":"webm",this.r.ondataavailable=s=>s.data.size&&n.push(s.data),this.fin=new Promise(s=>{this.r.onstop=()=>{this.blob=n.length?new Blob(n,{type:i.split(";")[0]}):null,s(this.blob)}}),this.r.start(1e3),!0}image(e,n,i){if(this.r?.state!=="recording"||e-this.der<1/15-.008)return;this.der=e;let s=this.g,r=this.jeu,a=Math.max(854/r.width,480/r.height),o=r.width*a,l=r.height*a;s.drawImage(r,(854-o)/2,(480-l)/2,o,l);let c=this.video;if(c.videoWidth){let u=270*c.videoHeight/c.videoWidth;s.save(),s.translate(846,8),s.scale(-1,1),s.drawImage(c,0,0,270,u),this.points.width&&s.drawImage(this.points,0,0,270,u),s.restore()}s.font="600 20px system-ui";for(let[h,u]of[[n,30],[i,462]])if(h){let d=s.measureText(h).width;s.fillStyle="#14213dcc",s.fillRect(8,u-22,d+16,30),s.fillStyle="#fff",s.fillText(h,16,u)}}async arrete(){return this.r?.state==="recording"&&this.r.stop(),this.fin?await this.fin:null}jette(){this.r?.state==="recording"&&(this.r.onstop=null,this.r.stop()),this.r=this.blob=this.fin=null}};var mx=[0,11,12,13,14,15,16,23,24],rm=t=>Math.round(t*1e4)/1e4,cr={cd:"Coup droit",rv:"Revers"},El={doux:"doucement",moyen:"moyen",fort:"fort"},fx=2.1,ZT=2;var px=t=>t.length?t.reduce((e,n)=>e+n,0)/t.length:null;function KT(t=3){let e=[{calme:"immobile",texte:"Ne bouge pas",dure:5},{calme:"appuis",texte:"Petits pas sur place, sans frapper",dure:6}];for(let n=1;n<=t;n++)for(let i in cr)for(let s in El)e.push({cote:i,force:s,tour:n,texte:`${cr[i]}, ${El[s]}`});return e}var Hu=class{constructor({main:e=1,seuil:n=3,evt:i=()=>{},etapes:s=KT()}){Object.assign(this,{main:e,seuil:n,evt:i,etapes:s}),this.i=-1,this.seqs=[],this.t1=0,this.reprises=0}tick(e){if(this.fini)return;if(this.i<0)return this.t1||=e+1,e<this.t1?void 0:this.suivante(e);let n=this.etapes[this.i];if(!n.calme&&!this.top&&e>=this.t0+fx&&(this.top=e,this.evt("top")),this.attend&&e>=this.attend)return this.suivante(e);!this.attend&&e>=this.t0+(n.calme?n.dure+1.5:fx+ZT)&&this.cloture(e)}suivante(e){if(this.attend=0,this.i++,this.i>=this.etapes.length){this.fini=!0,this.evt("fin");return}this.t0=e,this.top=0,this.seq={...this.etapes[this.i],trames:[],buste:this.buste||0,total:0},this.evt("consigne",{texte:this.seq.texte,n:this.i+1,sur:this.etapes.length})}trame(e,n,i,s,r){!this.seq||this.attend||this.fini||this.seq.calme&&i<this.t0+1.5||(this.ratio=n,r&&(this.buste=r),this.seq.total++,s&&this.seq.trames.push([Math.round((i-this.t0)*1e3),...mx.flatMap(a=>[rm(e[a].x),rm(e[a].y),rm(e[a].visibility??1)])]))}cloture(e){let n=this.seq;if(this.attend=e+1.1,n.trames.length<Math.max(8,n.total*.6)&&this.reprises<4){this.reprises++,this.i--,this.evt("vu",{refaire:!0});return}n.topMs=this.top?Math.round((this.top-this.t0)*1e3):null,this.seqs.push(n);let i=Vu(n,this.seuil,this.main,this.ratio);this.evt("vu",{calme:n.calme,attendu:n.cote,vus:i})}};function Vu(t,e,n,i){let s=new ea({main:n,seuil:e}),r=[];s.buste=t.buste;for(let a of t.trames){let o=Array.from({length:33},()=>({x:.5,y:.5,visibility:0}));mx.forEach((c,h)=>o[c]={x:a[1+3*h],y:a[2+3*h],visibility:a[3+3*h]});let l=s.ajoute(o,i,a[0]/1e3);l&&r.push(l)}return r}function gx(t,e,n,i){let s=t.filter(f=>f.cote),r=t.filter(f=>f.calme),a=f=>{let g=0,S=0,A=0;for(let w of s){let T=Vu(w,f,e,n);T[0]?.cote===w.cote&&g++,S+=Math.max(0,T.length-1)}for(let w of r)A+=Vu(w,f,e,n).length;return{th:f,ok:g,doubles:S,faux:A,n:g*2-S-A*1.5}},o=[];for(let f=2;f<=9;f+=.5)o.push(a(f));let l=Math.max(...o.map(f=>f.n)),c=o.filter(f=>f.n===l),h=a(i),u=h.n>=l||Math.max(...o.map(f=>f.ok))<s.length/2?h:c[c.length>>1],d=s.map(f=>{let g=Vu(f,u.th,e,n),S=g[0];return{cote:f.cote,force:f.force,tour:f.tour,vu:S?.cote||null,v:S?+S.vitesse.toFixed(1):null,montee:S?+S.montee.toFixed(2):null,apresTop:S&&f.topMs?Math.round(S.t*1e3-f.topMs):null,nb:g.length}}),p={},_={};for(let f in cr){p[f]={};for(let A in El)p[f][A]=px(d.filter(w=>w.cote===f&&w.force===A&&w.vu===f).map(w=>w.v));let{doux:g,fort:S}=p[f];g&&S&&S>g*1.2&&(_[f]=[+g.toFixed(1),+S.toFixed(1)])}let v=t.flatMap(f=>f.trames.slice(1).map((g,S)=>g[0]-f.trames[S][0])).filter(f=>f>0);return{seuil:u.th,avant:h,choisi:u,detail:d,vit:p,echelle:_,fps:v.length?Math.round(1e3/px(v)):0,trou:v.length?Math.max(...v):0}}var am=t=>Math.round(t*.5*3.6);var Q=t=>document.getElementById(t),hm=(t,e)=>{try{return JSON.parse(localStorage.getItem(t))??e}catch{return e}},fr=(t,e)=>{try{localStorage.setItem(t,JSON.stringify(e))}catch{}},bx=/Android|iPhone|iPad/i.test(navigator.userAgent),Ie=Object.assign({niveau:"moyen",mode:"robot",lieu:"milieu",vitesse:"lent",filmer:!0,main:1,cam:"avant",jeux:3,seuil:3,voix:!0,retard:null,echelle:null},hm("tennis-tv-opt",{})),Fi=new Nh(Q("jeu")),un=new ku(Q("video")),xn=new zu,ur=new Gu(Q("jeu"),Q("video"),Q("points")),Ni=null,wx=null,Qe=null,ot=null,Jt="menu",yn=null,Xu=null,Ui=!1,Yu=0,$u=0,Kr=0,um=0,so=null,_x=0,dr=!1,pi=()=>performance.now()/1e3,dm={robot:"Robot",match:"Match",cd:"Coup droit",rv:"Revers",alterne:"Alterné",hasard:"Au hasard",reglage:"Réglage du retard",enreg:"Enregistrement"},Di,Qr=(t,e,n,i="triangle",s=0)=>{if(!Di)return;let r=Di.currentTime,a=Di.createGain();a.gain.setValueAtTime(n,r),a.gain.exponentialRampToValueAtTime(.001,r+e),a.connect(Di.destination);let o=Di.createOscillator();if(o.type=i,o.frequency.setValueAtTime(t,r),o.frequency.exponentialRampToValueAtTime(t*.5,r+e),o.connect(a),o.start(r),o.stop(r+e),s){let l=Di.sampleRate*e|0,c=Di.createBuffer(1,l,Di.sampleRate),h=c.getChannelData(0);for(let d=0;d<l;d++)h[d]=(Math.random()*2-1)*(1-d/l)*s;let u=Di.createBufferSource();u.buffer=c,u.connect(a),u.start()}},QT=t=>{Ie.voix&&fm(t)},fm=t=>{if(!window.speechSynthesis)return;speechSynthesis.cancel();let e=new SpeechSynthesisUtterance(t);e.lang="fr-FR",e.rate=1.1,speechSynthesis.speak(e)};function pr(t){Jt=t;for(let e of["menu","place","bilan"])Q(e).hidden=e!==t;Q("hud").hidden=t!=="jeu",Q("vue").hidden=Ui||t==="menu"||t==="bilan",Q("vue").className=t,Q("pause").hidden=!0}function Ju(){document.querySelectorAll("[data-o]").forEach(n=>{let[i,s]=n.dataset.o.split(":");n.classList.toggle("on",String(Ie[i])===s)});let t=Ie.mode==="robot";for(let[n,i]of[["ro",!t],["ma",t],["jx",Ie.mode!=="match"]])document.querySelectorAll("."+n).forEach(s=>s.hidden=i);Q("filmer").checked=Ie.filmer,Q("seuil").value=13-Ie.seuil,Q("voix").checked=Ie.voix,Q("retard").textContent=Ie.retard?`Retard réglé : coup droit ${Math.round(Ie.retard.cd*1e3)} ms, revers ${Math.round(Ie.retard.rv*1e3)} ms.`:"Retard pas encore réglé : avec le robot, il se règle tout seul sur tes 5 premières frappes.";let e=hm("tennis-tv-seances",[]).slice(-10).reverse();Q("histo").innerHTML=e.length?"<tr><th>Date</th><th>Séance</th><th>Résultat</th><th>Coup droit</th><th>Revers</th><th>Échange</th></tr>"+e.map(n=>`<tr><td>${new Date(n.debut).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"})}</td><td>${dm[n.mode]}, ${Nl[n.niveau].nom.toLowerCase()}</td><td>${n.score||"-"}</td><td>${om(n.cd)}</td><td>${om(n.rv)}</td><td>${n.echange_max||"-"}</td></tr>`).join(""):"<tr><td>Aucune séance pour le moment.</td></tr>"}var om=t=>t.n?`${t.ok}/${t.n} (${Math.round(t.ok/t.n*100)} %)`:"-";document.addEventListener("click",t=>{let e=t.target.closest("[data-o]");if(!e)return;let[n,i]=e.dataset.o.split(":");Ie[n]=isNaN(i)?i:+i,fr("tennis-tv-opt",Ie),Ju()});Q("seuil").oninput=t=>{Ie.seuil=13-t.target.value,fr("tennis-tv-opt",Ie)};Q("filmer").onchange=t=>{Ie.filmer=t.target.checked,fr("tennis-tv-opt",Ie)};Q("voix").onchange=t=>{Ie.voix=t.target.checked,fr("tennis-tv-opt",Ie)};async function eE(){try{let t=(await navigator.mediaDevices.enumerateDevices()).filter(e=>e.kind==="videoinput"&&e.label);if(t.length<2||bx)return;Q("cams").innerHTML=t.map(e=>`<button data-o="cam:${e.deviceId}">${e.label.replace(/[<>&]/g,"")}</button>`).join(""),Ju()}catch{}}var Kn="match",pm;async function Zu(t,e){Kn=t,Ui=e,Di||=new(window.AudioContext||window.webkitAudioContext),Di.resume();try{await document.documentElement.requestFullscreen?.(),bx&&await screen.orientation?.lock?.("landscape")}catch{}try{pm=await navigator.wakeLock?.request("screen")}catch{}if(ot=new ea({main:Ie.main,seuil:Ie.seuil}),Fi.main=null,Qe=null,Ni=null,Q("suivi").textContent="",Q("consigne").className="",xn.vue=null,e)return Ku();pr("place"),$u=hr=qu=0,gm=-9,_m=cm=ju=!1,Q("demarre").hidden=!0,dr=!0;try{Zr("Chargement de l'analyse du mouvement…");let n=dx();await un.ouvre(Ie.cam).catch(i=>{throw{cam:i}}),eE(),await n,cm=!0,Q("demarre").hidden=!1,xn.charge().catch(i=>{xn.erreur=String(i)})}catch(n){console.error(n);let i=n.cam?.name;Zr(navigator.mediaDevices?i==="NotAllowedError"?"Caméra refusée : autorise-la dans la barre d'adresse, puis recommence.":n.cam?"Caméra introuvable ou déjà utilisée par une autre appli.":"L'analyse du mouvement n'a pas pu démarrer sur cet appareil.":"La caméra est bloquée ici : ouvre le jeu depuis une adresse https ou directement sur l'ordinateur.")}}var Zr=t=>{Q("consigne").textContent!==t&&(Q("consigne").textContent=t)};function Ku(){if(Kn==="enreg")return aE();pr("jeu"),yn=null,Yu=0,um=0,so=null,Kr=Date.now(),Xu=ot?.pos?.corps??0,dr=!0;let t=Ui?{cd:0,rv:0}:Ie.retard||{cd:.04,rv:.04};Qe=new Dl({niveau:Ie.niveau,mode:Kn,jeux:Ie.jeux,main:Ie.main,retard:{...t},lieu:Ie.lieu,vitesse:Ie.vitesse,autoRetard:!Ui&&!Ie.retard,echelle:Ie.echelle,balles:Kn==="reglage"?14:20,evt:tE}),Al(Kn==="reglage"?"Frappe quand la balle est dans le cercle":dm[Kn],2),Q("retour").textContent="",lm(),Q("jauge").hidden=!0,ao=1e18,ur.jette(),Kn==="robot"&&Ie.filmer&&ur.demarre(pi())}un.quand=(t,e,n)=>{if(hE(t),!ot)return;if(!t){ot.complet=!1,n-ot.hautVu>.35&&(ot.leve=0),Jt==="place"&&(ju=!1);return}let i=ot.ajoute(t,e,n),s=pi(),r=ot.leve&&n-ot.leve>.6;if(ot.complet&&(Jt==="jeu"&&Qe?.phase==="versJoueur"&&Math.abs(s-Qe.tc)<.45||xn.cherche(un.v,t[Ie.main>0?16:15],ot.buste,s,ot.v>ot.seuil,Jt==="jeu"?350:250),rE(s)),Jt==="enreg"){Ni?.trame(t,e,s,ot.complet,ot.buste);return}if(ot.leve||(dr=!1),Jt==="place")ju=!0,ot.complet&&(gm=s);else if(Jt==="bilan")r&&!dr&&(ot.leve=0,Ku());else if(Jt==="jeu"&&ot.complet){if(Yu=0,Fi.main=ot.pos,yn){(yn.auto||r&&!dr)&&mm();return}let a=ot.pos.corps;Qe.pas=(a-Xu)/.5,so===null?so=a:Math.abs(a-so)>.08&&(um+=Math.abs(a-so),so=a),Qe.phase==="attente"&&(Xu+=(a-Xu)*.03),i&&Qe.frappe(i,s)}};function Qu(t){yn||Jt!=="jeu"||Qe.fini||(yn={t:pi(),auto:t},dr=!0,Q("pause").hidden=!1,Q("ptxt").textContent=t?"Je ne te vois plus. Reviens devant la caméra pour reprendre.":"Pause. Lève la main pour reprendre.")}function mm(){let t=pi()-yn.t;yn=null,Q("pause").hidden=!0,Qe.decale(t),Fi.advCoup+=t,Cl+=t,ao+=t}var ao=1e18,Cl=1e18,Tx=0;function Al(t,e=1.6){Q("msg").textContent=t,Tx=pi()+e}var vx={lift:"liftée",slice:"coupée",plat:"à plat"};function tE(t,e){let n=pi();if(t==="retard"){Ie.retard={...e},fr("tennis-tv-opt",Ie);return}if(t==="frappeAdv"&&e.robot&&(Q("jauge").hidden=!0,Q("retour").textContent="",lm(),queueMicrotask(()=>{ao=Qe.tc})),t==="frappeAdv")Qr(210,.12,.25,"triangle",.5),Fi.advCoup=n-.15,xx();else if(t==="frappeJoueur"){Qr(160+e.q*90,.16,.6,"triangle",.9),xx();let i=Qe.N.fenetre,s=Math.abs(e.dt)<i*.3?"bon timing":e.dt<0?"un peu tôt":"un peu tard";if(Q("retour").textContent=[e.cote==="cd"?"Coup droit":"Revers",vx[e.effet],s,`≈ ${Math.round(e.kmh)} km/h`].join(" · ")+(e.bonCote?e.ecart>.9&&Qe.N.gain?" · trop loin de la balle":"":` · il fallait un ${e.attendu==="cd"?"coup droit":"revers"}`),Kn==="robot"){let r=Math.round(Math.abs(e.dt)*1e3),a=e.reglage;a?Al(a<5?`Réglage ${a} / 5`:"Réglage terminé",1.5):(Al(r<=70?"Parfait !":e.dt<0?"Trop tôt":"Trop tard",1.8),Q("jauge").hidden=!1,Q("jauge").querySelector("b").style.left=50+Math.max(-.4,Math.min(.4,e.dt))/.4*48+"%"),Q("retour").textContent=[e.cote==="cd"?"Coup droit":"Revers",vx[e.effet],a?"":r<=70?"bon moment":`${r} ms ${e.dt<0?"trop tôt":"trop tard"}`].filter(Boolean).join(" · ")}Kn==="reglage"&&Al(`${Qe.st.cd.n+Qe.st.rv.n} / ${Qe.balles}`)}else if(t==="rate")Q("retour").textContent=e.tropTot?"Geste trop tôt":"Pas touchée";else if(t==="point"){if(Cl=ao=1e18,(!e.muet&&Kn!=="robot"||e.qui)&&Al(e.jeu?e.qui?"Jeu pour l'adversaire":"Jeu pour toi !":e.texte,2),Kn==="match"){let[i,s]=Qe.score(),r={0:"zéro","Av.":"avantage"};QT(e.jeu?e.qui?"Jeu adversaire":"Jeu, bien joué":i==="Av."?"Avantage pour toi":s==="Av."?"Avantage adversaire":i===s?i==="40"?"Égalité":`${r[i]||i} partout`:`${r[i]||i}, ${r[s]||s}`)}lm()}else t==="fin"&&setTimeout(nE,1800)}var xx=()=>queueMicrotask(()=>{let t=Qe.balle;Cl=t&&!t.filet?t.t0+t.T:1e18});function lm(){let t=Qe,[e,n]=t.score();Q("score").innerHTML=t.mode==="match"?`<tr><td>Toi</td><td>${t.jx[0]}</td><td class="p">${e}</td></tr><tr><td>Adversaire</td><td>${t.jx[1]}</td><td class="p">${n}</td></tr>`:t.mode==="robot"?`<tr><td>Robot</td><td class="p">${t.st.lances} / ${t.balles}</td></tr>`:`<tr><td>${dm[t.mode]}</td><td class="p">${t.st.cd.ok+t.st.rv.ok} / ${t.st.cd.n+t.st.rv.n}</td></tr>`}var zn;function nE(){if(!Qe?.fini||Jt!=="jeu")return;let t=Qe,e=t.st;if(dr=!0,Q("revoir").hidden=!0,Q("balles").innerHTML="",t.mode==="reglage"){let a=t.ecarts.cd,o=t.ecarts.rv,l=a.length>=3&&o.length>=3,c=h=>Math.max(-.1,Math.min(.6,vr(h)));l&&(Ie.retard={cd:c(a),rv:c(o)},fr("tennis-tv-opt",Ie)),Q("titre").textContent=l?"Réglage terminé":"Réglage à refaire",Q("detail").innerHTML="",Q("conseils").innerHTML=`<li>${l?"Le jeu est calé sur tes gestes et ta TV. Refais ce réglage si tu changes de TV, de câble ou de caméra.":`Je n'ai reconnu que ${a.length} coups droits et ${o.length} revers. Fais des gestes amples, avec plus de lumière, ou augmente la sensibilité dans le menu.`}</li>`,Q("copier").hidden=Q("fichier").hidden=!0,l&&(Kn=Ie.mode),pr("bilan");return}let n=a=>({n:a.n,ok:a.ok,lift:a.lift,slice:a.slice,plat:a.plat});zn={v:1,appli:"tennis-tv",act:"Tennis TV",debut:new Date(Kr).toISOString(),duree_s:Math.round((Date.now()-Kr)/1e3),mode:t.mode,niveau:t.cle,score:t.mode==="match"?t.jx.join("-"):"",cd:n(e.cd),rv:n(e.rv),echange_max:t.mode==="match"?e.echangeMax:0,depl_m:Math.round(um)};let i={...zn,images_s:Math.round(un.fps),camera_s:un.brut||null,retard:Ie.retard,seuil:Ie.seuil,coups:e.coups};Ui||fr("tennis-tv-seances",[...hm("tennis-tv-seances",[]),zn]),Q("titre").textContent=t.mode==="match"?`${t.fini==="gagne"?"Gagné":"Perdu"} ${t.jx.join(" - ")}`:"Série terminée";let s=(a,o)=>`<tr><td>${a}</td><td>${o(e.cd)}</td><td>${o(e.rv)}</td></tr>`,r=a=>{let o=vr(a.dt);return o===null?"-":Math.abs(o)<.03?"juste":`${Math.round(Math.abs(o)*1e3)} ms ${o<0?"trop tôt":"en retard"}`};Q("detail").innerHTML="<tr><th></th><th>Coup droit</th><th>Revers</th></tr>"+s("Réussite",om)+s("Balles manquées",a=>a.rates)+s("Liftées / à plat / coupées",a=>`${a.lift} / ${a.plat} / ${a.slice}`)+s("Timing habituel",r)+s("Causes des ratés",a=>{let o=a===e.cd?"cd":"rv",l={};for(let c of e.coups)c[0]===o&&c[5]!=="bon"&&(l[c[5]]=(l[c[5]]||0)+1);return Object.entries(l).map(([c,h])=>`${{"non vu":"geste non vu","trop tot":"trop tôt",long:"trop long",large:"trop large"}[c]||c} ${h}`).join(", ")||"-"})+`<tr><td>Durée</td><td colspan="2">${Math.floor(zn.duree_s/60)} min ${zn.duree_s%60} s</td></tr>`+(zn.echange_max?`<tr><td>Plus long échange</td><td colspan="2">${zn.echange_max} de tes frappes</td></tr>`:"")+(Ui?"":`<tr><td>Déplacements latéraux</td><td colspan="2">environ ${zn.depl_m} m</td></tr>`),Q("conseils").innerHTML=Pm(e,t.cle).map(a=>`<li>${a}</li>`).join(""),Q("copier").hidden=!1,Q("fichier").hidden=!0,Q("copier").textContent="📋 Copier la séance",zn=i,t.mode==="robot"&&lE(t),pr("bilan")}function iE(){Q("film").pause(),ur.jette(),un.ferme(),Ni=null,pm?.release?.(),Qe=null,yn=null,Ui=!1,Ju(),pr("menu"),document.fullscreenElement&&document.exitFullscreen()}Q("go").onclick=()=>Zu(Ie.mode,!1);Q("enreg").onclick=()=>Zu("enreg",!1);Q("regler").onclick=()=>Zu("reglage",!1);Q("essai").onclick=()=>Zu(Ie.mode,!0);Q("rejoue").onclick=Ku;Q("versmenu").onclick=Q("annule").onclick=Q("quitte").onclick=iE;Q("bpause").onclick=()=>Qu(!1);Q("reprise").onclick=()=>yn&&mm();Q("copier").onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(zn)),Q("copier").textContent="Copié"}catch{Q("copier").textContent="Copie impossible ici"}};addEventListener("keydown",t=>{if(Jt!=="jeu"||t.repeat)return;if(t.code==="Space")return t.preventDefault(),yn?mm():Qu(!1);let e={ArrowLeft:-1,ArrowRight:1}[t.key];if(!e||!Ui||yn)return;let n=e===Ie.main?"cd":"rv";Ex(n,e)});function Ex(t,e){Fi.elan=pi(),Fi.elanS=e,Qe.pas=Qe.N.gain?Qe.besoin/Qe.N.gain:0,Qe.frappe({t:pi(),cote:t,vitesse:10,montee:.6},pi())}Q("jeu").addEventListener("pointerdown",t=>{if(Ui&&Qe&&!yn&&Jt==="jeu"){let e=t.clientX>innerWidth/2?1:-1;Ex(e===Ie.main?"cd":"rv",e)}});addEventListener("resize",()=>Fi.taille());document.addEventListener("visibilitychange",async()=>{if(document.hidden)Qu(!1);else if(Jt!=="menu")try{pm=await navigator.wakeLock?.request("screen")}catch{}});var yx=0,ju=!1,gm=-9,hr=0,qu=0,_m=!1,cm=!1;function sE(t){if(!cm)return;let e=t-gm<1;if(!e&&!_m?($u=hr=qu=0,Q("consigne").className="",Zr(ju?"Recule un peu : je dois voir tes épaules et tes hanches.":"Place-toi devant la caméra, à 2 ou 3 mètres.")):hr||($u||=t,Zr("Parfait, ne bouge plus."),t-$u>2&&(hr=t+3,fm("Prêt"))),hr){let a=Math.ceil(hr-t);if(a<=0){hr=0,Ku();return}a!==qu&&(qu=a,Q("consigne").className="top",Zr(`Ça commence dans ${a}`),Qr(660,.12,.35,"sine"))}let n=Math.round(un.fps),i=e&&ot.buste>.28,s=e&&ot.buste<.16,r=e&&ot.nez>.48;Q("suivi").textContent=(r?"Incline l’appareil vers le bas : il filme trop le plafond · ":i?"Recule d’un pas, la raquette risque de sortir de l’image · ":s?"Avance d’un pas, tu es petit dans l’image · ":"")+(xn.erreur?"":xn.pret?Ax(t,1.5)?"Raquette vue ✔":"Raquette pas encore vue, ce n’est pas bloquant":"Chargement de la détection de raquette…")+(n?` · ${n} images/s`:"")+(n&&n<12?" : trop lent, ouvre le jeu dans Chrome":"")}Q("demarre").onclick=()=>{_m=!0,hr=pi()+5};var Ax=(t,e=ot?.v>ot?.seuil?.15:.5)=>xn.vue&&t-xn.vue.t<e?xn.vue:null,Mx=null,Wu=0;function rE(t){let e=xn.vue,n=ot.pos,i=Math.atan2(n.dy,n.dx);if(e&&e!==Mx&&t-e.t<.4&&ot.v<ot.seuil){Mx=e;let r=Math.atan2(-(e.by-e.my),-(e.bx-e.mx))-i,a=Math.atan2(Math.sin(r-Wu),Math.cos(r-Wu));Wu+=a*.4}let s=i+Wu;Fi.dir={x:Math.cos(s),y:Math.sin(s)}}var ro;function aE(){pr("place"),Jt="enreg",Q("demarre").hidden=!0,Q("consigne").className="",Zr("On commence. Tiens-toi prêt."),Q("suivi").textContent="Frappe à chaque bip, sans vraie balle.",Kr=Date.now(),ro={lent:[0,0],vite:[0,0]},xn.quand=(t,e)=>{let n=ro[e.vite?"vite":"lent"];n[0]++,t&&n[1]++},Ni=new Hu({main:Ie.main,seuil:Ie.seuil,evt:(t,e)=>{let n=Q("consigne");t==="consigne"?(n.className="",Zr(e.texte),Q("suivi").textContent=`${e.n} / ${e.sur}`,fm(e.texte)):t==="top"?(n.className="top",Qr(880,.18,.5,"sine")):t==="vu"?(n.className="",Q("suivi").textContent=e.refaire?"Tu es sorti de l’image, on refait ce geste.":e.calme?e.vus.length?"Mouvement pris pour une frappe":"Bien, aucune fausse frappe":e.vus.length?`Vu : ${cr[e.vus[0].cote].toLowerCase()}, main à ≈ ${am(e.vus[0].vitesse)} km/h`:"Frappe non vue"):t==="fin"&&oE()}})}function oE(){Q("revoir").hidden=!0,Q("balles").innerHTML="";let t=gx(Ni.seqs,Ie.main,Ni.ratio,Ie.seuil),e=t.detail.length,n=c=>c[0]?Math.round(c[1]/c[0]*100):null,i=Ie.seuil;Ie.seuil=t.seuil,Ie.echelle=Object.keys(t.echelle).length?t.echelle:Ie.echelle,fr("tennis-tv-opt",Ie),ot.seuil=t.seuil;let s=n(ro.lent),r=n(ro.vite);zn={v:1,appli:"tennis-tv",type:"enregistrement",date:new Date(Kr).toISOString(),main:Ie.main,camera:`${un.v.videoWidth}x${un.v.videoHeight}`,choixCamera:["avant","arriere"].includes(Ie.cam)?Ie.cam:"autre",images_s:t.fps,camera_s:un.brut||null,analyse_ms:Math.round(un.duree||0),buste:+ot.buste.toFixed(2),trou_ms:t.trou,seuil:[i,t.seuil],avant:t.avant,choisi:t.choisi,echelle:t.echelle,raquette:{lent:ro.lent,vite:ro.vite,ms:Math.round(xn.duree||0),erreur:xn.erreur||null},coups:t.detail},wx={...zn,ratio:Ni.ratio,points:"t puis x,y,visibilité de 0,11,12,13,14,15,16,23,24",sequences:Ni.seqs},Ni=null;let a=(c,h)=>{let u=t.detail.filter(p=>p.cote===c&&p.force===h),d=t.vit[c][h];return`${u.filter(p=>p.vu===c).length}/${u.length}${d?`, main ≈ ${am(d)} km/h`:""}`};Q("titre").textContent=`${t.choisi.ok} gestes reconnus sur ${e}`,Q("detail").innerHTML="<tr><th></th><th>Coup droit</th><th>Revers</th></tr>"+Object.keys(El).map(c=>`<tr><td>${{doux:"Doucement",moyen:"Moyen",fort:"Fort"}[c]}</td><td>${a("cd",c)}</td><td>${a("rv",c)}</td></tr>`).join("")+`<tr><td>Fausses frappes</td><td colspan="2">${t.choisi.faux} au repos, ${t.choisi.doubles} en trop après un geste</td></tr><tr><td>Caméra</td><td colspan="2">${t.fps} images/s analysées${un.brut?`, ${un.brut} filmées`:""}</td></tr><tr><td>Raquette vue</td><td colspan="2">${xn.erreur?"détection indisponible sur cet appareil":`${s===null?"-":s+" %"} à l'arrêt, ${r===null?"-":r+" %"} pendant les gestes rapides`}</td></tr>`;let o=[];o.push(t.choisi.ok<e/2?"Trop peu de gestes reconnus pour régler la sensibilité. Ajoute de la lumière, recule un peu et recommence.":t.seuil===i?"Ta sensibilité était déjà la bonne, je la garde.":`Sensibilité ajustée à tes gestes : ${t.avant.ok} reconnus avant, ${t.choisi.ok} maintenant.`);let l=t.detail.filter(c=>c.vu&&c.vu!==c.cote).length;l&&o.push(`${l} geste${l>1?"s":""} pris pour l'autre côté.`);for(let c in cr)o.push(t.echelle[c]?`${cr[c]} : doux et fort sont bien distingués, la puissance du jeu est réglée sur toi.`:`${cr[c]} : pas assez d'écart entre doux et fort pour régler la puissance.`);t.fps&&t.fps<24&&o.push(un.brut&&un.brut<24?"La caméra filme lentement : ajoute de la lumière.":"L’appareil est un peu lent pour analyser : essaie le S23."),ot.buste>.28&&o.push("Tu es près de la caméra : recule d’un pas pour garder la raquette dans l’image."),r!==null&&r<50&&o.push("Pendant les gestes rapides la raquette est souvent floue : le jeu suit alors ton avant-bras."),Q("conseils").innerHTML=o.map(c=>`<li>${c}</li>`).join(""),Q("copier").hidden=Q("fichier").hidden=!1,Q("copier").textContent="📋 Copier le résultat",Kn=Ie.mode,dr=!0,xn.quand=null,pr("bilan"),Qr(660,.3,.4,"sine")}Q("fichier").onclick=()=>{let t=URL.createObjectURL(new Blob([JSON.stringify(wx)],{type:"application/json"})),e=document.createElement("a");e.href=t,e.download=`tennis-gestes-${new Date(Kr).toISOString().slice(0,16).replace(/[T:]/g,"-")}.json`,e.click(),setTimeout(()=>URL.revokeObjectURL(t),5e3)};var Rl=0;async function lE(t){let e=t.journal.filter(u=>!u.rate&&!u.reglage),n=e.map(u=>u.dt),i=vr(n),s=i===null?null:vr(n.map(u=>Math.abs(u-i))),r=n.filter(u=>Math.abs(u)<=.07).length,a=u=>`${Math.round(Math.abs(u)*1e3)} ms ${u<0?"trop tôt":"trop tard"}`;Q("titre").textContent=`${r} frappe${r>1?"s":""} au bon moment sur ${e.length}`,Q("detail").innerHTML=`<tr><td>Balles lancées</td><td>${t.st.lances}</td></tr><tr><td>Touchées</td><td>${t.journal.filter(u=>!u.rate).length}</td></tr><tr><td>Timing habituel</td><td>${i===null?"-":Math.abs(i)<.03?"juste":a(i)}</td></tr><tr><td>Régularité</td><td>${s===null?"-":`± ${Math.round(s*1e3)} ms`}</td></tr>`;let o=[];e.length>=5?(Math.abs(i)>.05&&o.push(i<0?"Tu pars trop tôt : attends d’entendre le rebond avant de lancer le bras.":"Tu pars trop tard : prépare la raquette dès que le robot lance."),s>.08&&o.push("Ton moment de frappe change beaucoup : garde le même rythme, lancer, rebond, frappe."),o.length||o.push("Timing juste et régulier. Essaie une vitesse au-dessus.")):o.push("Pas assez de frappes pour juger. Refais une série."),Q("conseils").innerHTML=o.map(u=>`<li>${u}</li>`).join(""),zn.robot={lieu:t.lieu,vitesse:t.vitesse,retard_utilise:t.retard,film:!!ur.r,balles:t.journal.map(u=>[u.attendu,u.cote,u.dt==null?null:Math.round(u.dt*1e3),u.vitesse?+u.vitesse.toFixed(1):null,u.reglage||0])};let l=ur.t0,c=await ur.arrete(),h=Q("film");Qe===t&&(Q("balles").innerHTML=`<tr><th>Balle</th><th>Geste</th><th>Moment</th>${c?"<th>Vidéo</th>":""}</tr>`+t.journal.map((u,d)=>`<tr><td>${d+1}</td><td>${u.rate?"manquée":u.cote==="cd"?"coup droit":"revers"}</td><td>${u.reglage?"réglage":u.dt==null?"-":Math.abs(u.dt)<=.07?"bon":a(u.dt)}</td>${c?`<td><button data-t="${(u.tc-l).toFixed(2)}">Revoir</button></td>`:""}</tr>`).join(""),c&&(Q("revoir").hidden=!1,h.src&&URL.revokeObjectURL(h.src),h.src=URL.createObjectURL(c),Rl=0,h.onloadedmetadata=()=>{h.duration===1/0?(h.currentTime=1e7,h.ontimeupdate=()=>{h.ontimeupdate=Sx,h.currentTime=0}):h.ontimeupdate=Sx}))}var Sx=()=>{let t=Q("film");Rl&&t.currentTime>=Rl&&(t.pause(),Rl=0)};Q("balles").onclick=t=>{let e=t.target.closest("[data-t]");if(!e)return;let n=Q("film"),i=+e.dataset.t;n.currentTime=Math.max(0,i-1.3),Rl=i+.9,n.playbackRate=.25,n.play(),n.scrollIntoView({block:"center"})};document.querySelectorAll("[data-v]").forEach(t=>t.onclick=()=>{Q("film").playbackRate=+t.dataset.v,Q("film").play()});Q("sauve").onclick=()=>{let t=document.createElement("a");t.href=Q("film").src,t.download=`tennis-robot-${new Date(Kr).toISOString().slice(0,16).replace(/[T:]/g,"-")}.${ur.ext}`,t.click()};var cE=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];function hE(t){let e=Q("points"),n=e.getContext("2d"),i=Q("video");if(e.width!==i.videoWidth&&(e.width=i.videoWidth,e.height=i.videoHeight),n.clearRect(0,0,e.width,e.height),!t)return;n.lineWidth=6,n.lineCap="round",n.strokeStyle="#ffd21f";for(let[d,p]of cE)(t[d].visibility??1)>.4&&(t[p].visibility??1)>.4&&(n.beginPath(),n.moveTo(t[d].x*e.width,t[d].y*e.height),n.lineTo(t[p].x*e.width,t[p].y*e.height),n.stroke());let s=Ie.main>0,r=t[s?16:15],a=t[s?14:13],o=pi(),l=e.width,c=e.height,h=(ot?.buste||0)*c,u=Ax(o);if(h){let d,p,_;u?(d=u.bx-u.mx,p=u.by-u.my,_=Math.hypot(d,p)):(d=-(Fi.dir?.x??0),p=-(Fi.dir?.y??1),_=h*1.3);let v=Math.hypot(d,p)||1;d/=v,p/=v,_=Math.max(h*.5,Math.min(h*1.6,_));let f=r.x*l,g=r.y*c;n.save(),n.strokeStyle=u?"#2fe06b":"#ff9a2e",u||n.setLineDash([12,12]),n.beginPath(),n.moveTo(f,g),n.lineTo(f+d*_*.55,g+p*_*.55),n.stroke(),n.beginPath(),n.ellipse(f+d*_*.78,g+p*_*.78,_*.23,_*.18,Math.atan2(p,d),0,7),n.stroke(),n.restore()}n.fillStyle="#e5342c",n.beginPath(),n.arc(r.x*e.width,r.y*e.height,12,0,7),n.fill()}function Rx(){requestAnimationFrame(Rx);let t=pi(),e=Math.min(.1,t-_x);if(_x=t,Jt==="jeu"&&Qe){if(!Ui&&!yn&&!ot.complet&&(Yu+=e,Yu>2.5&&Qu(!0)),!yn){Qe.tick(t),t>=ao&&(ao=1e18,Qr(1150,.07,.3,"sine")),t>=Cl&&(Cl=1e18,Qr(520,.13,.9,"triangle",.5));let n=Qe.phase==="versJoueur"&&Qe.N.gain?Qe.besoin:0;Q("pas").textContent=Math.abs(n)>.45?n>0?"Un pas à droite ▶":"◀ Un pas à gauche":""}t>Tx&&(Q("msg").textContent=""),Q("fps").textContent=Ui?"":`${Math.round(un.fps)} images/s`}Jt==="place"&&sE(t),Jt==="enreg"&&!document.hidden&&Ni?.tick(t),!((Jt==="place"||Jt==="enreg")&&t-yx<.25)&&(yx=t,Fi.image(Qe,yn?yn.t:t,e,Ie.main),Jt==="jeu"&&Qe&&ur.image(t,Qe.mode==="robot"?`Balle ${Qe.st.lances} / ${Qe.balles}`:"",Q("retour").textContent))}window.__tennis={raq:xn,get enr(){return Ni},get seance(){return zn},get partie(){return Qe},get geste(){return ot},cam:un,opt:Ie};Ju();pr("menu");Rx();})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
