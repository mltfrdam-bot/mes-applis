(()=>{var Tl={facile:{nom:"Facile",vol:[1.35,1.6],fenetre:.32,pas:0,gain:0,course:2.6,faute:.16,effets:.1,faible:0,large:1.8,aide:!0},moyen:{nom:"Moyen",vol:[1.05,1.35],fenetre:.24,pas:.7,gain:1.6,course:3.5,faute:.1,effets:.35,faible:.25,large:2.8,aide:!0},avance:{nom:"Avancé",vol:[.78,1.1],fenetre:.17,pas:1.1,gain:2.2,course:4.5,faute:.05,effets:.6,faible:.5,large:3.6,aide:!1}},Ax={plat:9.8,lift:13,slice:7.6},Ex={plat:[.74,.74],lift:[.8,.8],slice:[.55,.66]},pi=(t,e,n)=>Math.max(e,Math.min(n,t));function Yu(t,e,n,i,s,r,a=!1){let o=Ax[s],[l,c]=Ex[s],h=.04,d;for(let S=0;S<30;S++){d=(h-t.y+.5*o*i*i)/i;let T=i*(0-t.z)/(n-t.z),M=t.y+d*T-.5*o*T*T;if(a||M>.914+.15)break;i*=1.04}let u=(e-t.x)/i,p=(n-t.z)/i,_=-t.z/p,v=Math.min(5.2,-(d-o*i)*l),f=2*v/9.8,m={t0:r,T:i,T2:f,effet:s,filet:a,tn:_,p0:t,bx:e,bz:n,kmh:Math.hypot(u,p)*3.6,vz:p};return m.pos=S=>{let T=Math.max(0,S-r);if(a&&T>_){let M=T-_;return{x:t.x+u*_,y:Math.max(h,.6-4.9*M*M),z:-Math.sign(p)*Math.min(.5,.15+M*.5)}}return a?{x:t.x+u*T,y:t.y+(.6-t.y)*(T/_)+1.2*(T/_)*(1-T/_),z:t.z+p*T}:T<=i?{x:t.x+u*T,y:t.y+d*T-.5*o*T*T,z:t.z+p*T}:(T-=i,{x:e+u*c*T,y:Math.max(h,h+v*T-4.9*T*T),z:n+p*c*T})},m.tPlan=S=>r+i+(S-n)/(p*c),m}var El=class{constructor({niveau:e="moyen",mode:n="match",jeux:i=3,main:s=1,retard:r={cd:.1,rv:.1},balles:a=20,echelle:o=null,rnd:l=Math.random,evt:c=()=>{}}){Object.assign(this,{mode:n,jeux:i,main:s,retard:r,balles:a,echelle:o,rnd:l,evt:c}),this.cle=e,this.N={...Tl[e]},n==="reglage"&&Object.assign(this.N,{vol:[1.4,1.4],fenetre:.75,pas:0,gain:0,effets:0,large:1,aide:!0}),this.phase="attente",this.tPhase=null,this.balle=null,this.pts=[0,0],this.jx=[0,0],this.fini=null,this.adv={x:0,de:0,vers:0,t0:0,t1:1},this.autoX=0,this.auto={de:0,vers:0,t0:0,t1:1},this.pas=0,this.st={cd:bm(),rv:bm(),echange:0,echangeMax:0,lances:0,avant:0,coups:[]},this.ecarts={cd:[],rv:[]}}get xJ(){return pi(this.autoX+pi(this.pas*this.N.gain,-2,2),-5,5)}al(e,n){return e+(n-e)*this.rnd()}signe(e){return(e==="cd"?1:-1)*this.main}tick(e){this.fini||(this.t=e,this.tPhase===null&&(this.tPhase=e+1.5),this.adv.x=wm(this.adv,e),this.autoX=wm(this.auto,e),this.phase==="attente"&&e>=this.tPhase?this.engage(e):this.phase==="versJoueur"&&e>this.tc+this.N.fenetre+this.retard[this.cote]+.12?this.rate(e):this.phase==="versAdv"&&e>=this.tc?this.tourAdv(e):this.phase==="finPoint"&&e>=this.tPhase&&this.conclut(e))}choixCote(){if(this.mode==="cd"||this.mode==="rv")return this.mode;if(this.mode==="alterne"||this.mode==="reglage")return this.st.lances%2?"rv":"cd";let e=i=>{let s=this.st[i];return s.n>2?s.ok/s.n:.7},n=e("cd")<e("rv")?"cd":"rv";return this.rnd()<this.N.faible?n:this.rnd()<.5?"cd":"rv"}engage(e){this.st.echange=0,this.adv.de=this.adv.vers=this.adv.x,this.versJoueur(e,{x:this.adv.x+.4,y:1.1,z:-11.6},!0)}versJoueur(e,n,i){let s=this.N,r=this.cote=this.choixCote(),a=this.signe(r);this.st.lances++,this.hors=null;let o=pi(a*this.al(-.3,s.large),-3.7,3.7),l=this.rnd()<s.effets?this.rnd()<.6?"lift":"slice":"plat",c=this.al(...s.vol);i&&(c=Math.max(c,s.vol[1])),l==="slice"&&(c*=1.15);let h=this.al(7,9.3),d=(h-n.z)/(11.3-n.z);this.balle=Yu(n,n.x+(o-n.x)*d,h,c,l,e),this.tc=this.balle.tPlan(11.3),this.contact=this.balle.pos(this.tc);let u=this.contact.x-a*.8,p=a*s.pas*(s.pas?this.al(.4,1):0);this.besoin=p,this.auto={de:this.autoX,vers:u-p,t0:e+.1,t1:e+.1+(this.tc-e)*.65},this.adv.de=this.adv.x,this.adv.vers=this.al(-.5,.5),this.adv.t0=e+.25,this.adv.t1=e+.25+Math.max(.3,Math.abs(this.adv.vers-this.adv.x)/s.course),this.phase="versJoueur",this.evt("frappeAdv",{effet:l,engagement:i})}frappe(e,n){if(this.phase!=="versJoueur")return!1;let i=this.N,s=e.t-this.tc,r=s-this.retard[e.cote];if(Math.abs(r)>i.fenetre)return r<0&&r>-.7&&(this.tropTot=!0),(this.hors==null||Math.abs(r)<Math.abs(this.hors))&&(this.hors=r),!1;let a=this.st[this.cote],o=e.cote===this.cote;a.n++,a.v.push(e.vitesse),this.tropTot=!1,this.mode==="reglage"&&o&&this.ecarts[e.cote].push(s);let l=Math.abs(this.xJ+this.signe(this.cote)*.8-this.contact.x),c=1-Math.abs(r)/i.fenetre,h=pi(1-(l-.45)/1.3,0,1),d=(.25+.75*Math.sqrt(c))*(.35+.65*h)*(o?1:.5);a.dt.push(r);let u=e.montee>.35?"lift":e.montee<-.3?"slice":"plat",p=this.echelle?.[e.cote],_=pi(p?.1+.8*(e.vitesse-p[0])/(p[1]-p[0]):(e.vitesse-4)/14,0,1),v=r/i.fenetre*4.5*this.signe(e.cote)+this.al(-1,1)*(1-d)*1.5,f=1.5-.65*_-.1*d+(u==="slice"?.15:0),m=-pi(this.al(7.2,9.6)+(_>.6&&u==="plat"?this.al(0,2.6)*_:0)+(1-d)*this.al(-3,2.5),3.5,14),S=this.cle==="facile"||this.mode==="reglage",T=this.rnd()<(S?.1:.45)*(1-d)*(u==="lift"?.6:1);S&&(v=pi(v,-3.6,3.6),m=Math.max(m,-11));let M=this.balle.pos(Math.max(n,this.tc));M.y=pi(M.y,.5,1.4),M.z=11.3,this.balle=Yu(M,v,m,f,u,n,T);let A=!T&&Math.abs(v)<=4.115+.03&&m>=-11.885-.03;if(this.st.coups.push([this.cote,e.cote,Math.round(r*1e3),+l.toFixed(1),+e.vitesse.toFixed(1),T?"filet":A?"bon":Math.abs(v)>4.115+.03?"large":"long"]),this.hors=null,A&&(a.ok++,this.st.echange++,this.st.echangeMax=Math.max(this.st.echangeMax,this.st.echange)),a[u]++,this.auto={de:this.autoX,vers:0,t0:n+.1,t1:n+1},this.besoin=0,this.evt("frappeJoueur",{dt:r,q:d,effet:u,bon:A,filet:T,bonCote:o,cote:e.cote,attendu:this.cote,ecart:l,vitesse:e.vitesse,kmh:this.balle.kmh}),!A)return this.point(1,T?"Filet":"Dehors",n+(T?this.balle.tn+.5:this.balle.T+.2)),!0;let b=this.balle.tPlan(-11.6),g=this.balle.pos(b).x,w=b-n-.28,I=Math.abs(g-.4-this.adv.x);this.pression=I/Math.max(.05,w*i.course),this.tc=b,this.contact=this.balle.pos(b);let R=Math.min(1,1/this.pression);return this.adv.de=this.adv.x,this.adv.vers=this.adv.x+(g-.4-this.adv.x)*R,this.adv.t0=n+.28,this.adv.t1=Math.max(n+.5,this.adv.t0+Math.min(w,I/i.course)),this.phase="versAdv",!0}tourAdv(e){if(this.mode!=="match"){this.point(0,"Bien",e+.3,!0);return}if(this.pression>1){this.st.avant++,this.point(0,"Point gagnant !",e+.8);return}let n={x:this.contact.x,y:pi(this.contact.y,.6,1.5),z:-11.6};if(this.rnd()<this.N.faute+Math.max(0,this.pression-.6)*.8){let i=this.rnd()<.5;this.balle=Yu(n,this.al(-3,3),i?8:13.2,1.1,"plat",e,i),this.evt("frappeAdv",{effet:"plat"}),this.point(0,i?"Filet de l'adversaire":"Dehors, ta balle",e+(i?this.balle.tn+.5:this.balle.T+.15));return}this.versJoueur(e,n,!1)}rate(e){let n=this.st[this.cote];n.n++,n.rates++,this.st.coups.push([this.cote,null,this.hors==null?null:Math.round(this.hors*1e3),null,null,this.hors==null?"non vu":this.hors<0?"trop tot":"trop tard"]),this.hors=null,this.evt("rate",{tropTot:!!this.tropTot}),this.point(1,this.tropTot?"Trop tôt":"Balle manquée",e+.5),this.tropTot=!1}point(e,n,i,s){this.phase="finPoint",this.tPhase=i,this.res={qui:e,texte:n,muet:s}}conclut(e){let{qui:n,texte:i,muet:s}=this.res;this.balle=null,this.besoin=0,this.auto={de:this.autoX,vers:0,t0:e,t1:e+.8};let r=i,a=2.2;if(this.mode==="match"){let o=this.pts;o[n]++,o[n]>=4&&o[n]-o[1-n]>=2&&(this.jx[n]++,this.pts=[0,0],a=3.2,this.jx[n]>=this.jeux&&(this.fini=n===0?"gagne":"perdu"))}else a=this.mode==="reglage"?1.2:{facile:1.4,moyen:1,avance:.6}[this.cle],this.st.lances>=this.balles&&(this.fini="termine");this.phase="attente",this.tPhase=e+a,this.evt("point",{qui:n,texte:r,muet:s,jeu:this.mode==="match"&&!this.pts[0]&&!this.pts[1]}),this.fini&&this.evt("fin",{resultat:this.fini})}score(){let[e,n]=this.pts,i=["0","15","30","40"];return e>=3&&n>=3?e===n?["40","40"]:e>n?["Av.","40"]:["40","Av."]:[i[e],i[n]]}decale(e){for(let n of[this.adv,this.auto])n.t0+=e,n.t1+=e;if(this.tPhase!==null&&(this.tPhase+=e),this.tc&&(this.tc+=e),this.balle){let n=this.balle.pos;this.balle={...this.balle,pos:i=>n(i-e)}}}},bm=()=>({n:0,ok:0,rates:0,plat:0,lift:0,slice:0,dt:[],v:[]}),wm=(t,e)=>{let n=pi((e-t.t0)/Math.max(.01,t.t1-t.t0),0,1);return t.de+(t.vers-t.de)*n*(2-n)},Rl=t=>{if(!t.length)return null;let e=[...t].sort((n,i)=>n-i);return e[e.length>>1]};function Am(t,e){let n=[],i=Tl[e].fenetre;for(let[a,o]of[["cd","Coup droit"],["rv","Revers"]]){let l=t[a],c=Rl(l.dt);l.n<5||(c<-i*.3?n.push(`${o} : tu frappes trop tôt, laisse venir la balle.`):c>i*.3&&n.push(`${o} : tu frappes en retard, prépare la raquette dès que l'adversaire touche la balle.`),l.rates>l.n*.35&&n.push(`${o} : beaucoup de balles manquées, fais un geste plus ample et plus franc.`),l.lift<l.dt.length*.25&&l.ok<l.n*.6&&l.dt.length>4&&n.push(`${o} : termine le geste plus haut pour lifter, tu feras moins de fautes.`))}let s=t.cd,r=t.rv;return s.n>=5&&r.n>=5&&Math.abs(s.ok/s.n-r.ok/r.n)>.15&&n.push(`À travailler en priorité : le ${s.ok/s.n<r.ok/r.n?"coup droit":"revers"}.`),n.length?n:["Pas de défaut net sur cette séance. Essaie le niveau au-dessus ou une séance plus longue."]}var Yr=class{constructor({main:e=1,seuil:n=3}={}){this.main=e,this.seuil=n,this.h=[],this.buste=0,this.dernier=-1e9,this.enCours=null,this.leve=0,this.hautVu=-1e9,this.pos=null}ajoute(e,n,i){let s=b=>e[b].visibility??1,r=Em(e[11],e[12]),a=Em(e[23],e[24]),o=Math.hypot((r.x-a.x)*n,r.y-a.y);if(this.complet=Math.min(s(11),s(12),s(23),s(24))>.5&&o>.08&&a.y<1,!this.complet)return this.h.length=0,this.enCours=null,i-this.hautVu>.35&&(this.leve=0),null;this.buste=this.buste?this.buste+(o-this.buste)*.05:o;let l=this.buste,c=e[this.main>0?16:15],h=-(c.x-a.x)*n/l*this.main,d=-(c.y-r.y)/l;this.pos={corps:-(a.x-.5)*n/l*.5,mx:h*this.main,my:d,dx:0,dy:1};let u=e[this.main>0?14:13];s(this.main>0?14:13)>.3&&(this.pos.dx=-(c.x-u.x)*n/l,this.pos.dy=-(c.y-u.y)/l);let p=e[0];Math.min(e[15].y,e[16].y)<p.y-.05*l?(this.hautVu=i,this.leve||=i):i-this.hautVu>.35&&(this.leve=0);let v=this.h;for(v.length&&i-v[v.length-1].t>.25&&(v.length=0,this.enCours=null),v.push({t:i,x:h,y:d});v.length>1&&i-v[0].t>.5;)v.shift();if(v.length<3)return this.v=0,null;let f=Tx(v,i-.1),m=(h-f.x)/(i-f.t),S=(d-f.y)/(i-f.t),T=this.v=Math.hypot(m,S);if(this.enCours){let b=this.enCours,g=b.cote==="cd"?-1:1;return T>b.v&&(b.v=T),(h-b.xf)*g>0&&(b.xf=h,b.yf=d),T<b.v*.8||i-b.debut>.13?Math.abs(b.xf-b.x0)<.55?(m*g<this.seuil*.4&&(this.enCours=null),null):(this.enCours=null,this.dernier=i,this.dernierCote=b.cote,{t:Rx(v,b.cote==="cd"?.3:.1,g)??(i+f.t)/2,cote:b.cote,vitesse:b.v,montee:Math.max(-1.5,Math.min(1.5,(b.yf-b.y0)/Math.max(.3,Math.abs(b.xf-b.x0))))}):null}if(Math.abs(m)<this.seuil*(S<0?1.7:1))return null;let M=m<0?"cd":"rv",A=v.reduce((b,g)=>(M==="cd"?g.x>=b.x:g.x<=b.x)?g:b,v[0]);return(M==="cd"?A.x<.3:A.x>-.1)||i-this.dernier<(M===this.dernierCote?.35:.8)||(this.enCours={cote:M,debut:i,v:T,x0:A.x,y0:A.y,xf:h,yf:d}),null}};function Tx(t,e){let n=t.length-2;for(;n>0&&t[n].t>e;)n--;let i=t[n],s=t[n+1],r=Math.max(0,Math.min(.9,(e-i.t)/(s.t-i.t)));return{t:i.t+(s.t-i.t)*r,x:i.x+(s.x-i.x)*r,y:i.y+(s.y-i.y)*r}}function Rx(t,e,n){for(let i=t.length-1;i>0;i--){let s=t[i-1],r=t[i];if((s.x-e)*n<=0&&(r.x-e)*n>0)return s.t+(r.t-s.t)*(e-s.x)/(r.x-s.x)}return null}var Em=(t,e)=>({x:(t.x+e.x)/2,y:(t.y+e.y)/2});var t0=0,Ed=1,n0=2;var Oo=1,i0=2,ya=3,Ys=0,bn=1,In=2,yr=0,Ma=1,Td=2,Rd=3,Cd=4,s0=5;var Mr=100,r0=101,a0=102,o0=103,l0=104,c0=200,h0=201,u0=202,d0=203,Id=204,Pd=205,f0=206,p0=207,m0=208,g0=209,_0=210,v0=211,x0=212,y0=213,M0=214,ic=0,sc=1,rc=2,ha=3,ac=4,oc=5,lc=6,cc=7,Dc=0,S0=1,b0=2,Wi=0,Ld=1,Dd=2,Nd=3,Fd=4,Ud=5,Od=6,Bd=7;var kd=300,vs=301,js=302,Bo=303,ko=304,ua=1e3,Oi=1001,hc=1002,Dt=1003,Nc=1004;var zd=1005;var Mn=1006,w0=1007;var Sr=1008;var Pn=1009,Gd=1010,Vd=1011,Sa=1012,Fc=1013,Si=1014,Hn=1015,bi=1016,Uc=1017,Oc=1018,br=1020,Hd=35902,Wd=35899,Xd=1021,$d=1022,wi=1023,ki=1026,Xi=1027,Bc=1028,kc=1029,Js=1030,zc=1031;var Gc=1033,zo=33776,Go=33777,Vo=33778,Ho=33779,Vc=35840,Hc=35841,Wc=35842,Xc=35843,$c=36196,qc=37492,Yc=37496,jc=37488,Jc=37489,Wo=37490,Kc=37491,Zc=37808,Qc=37809,eh=37810,th=37811,nh=37812,ih=37813,sh=37814,rh=37815,ah=37816,oh=37817,lh=37818,ch=37819,hh=37820,uh=37821,dh=36492,fh=36494,ph=36495,mh=36283,gh=36284,Xo=36285,_h=36286;var ho=2300,uc=2301,tc=2302,xd=2303,yd=2400,Md=2401,Sd=2402;var A0=3200;var vh=0,E0=1,xs="",zn="srgb",uo="srgb-linear",fo="linear",pt="srgb";var nc=7680;var T0=519,R0=512,C0=513,I0=514,qd=515,P0=516,L0=517,Yd=518,jd=519,D0=35044;var Jd="300 es",Qn=2e3,da=2001;function Cx(t){for(let e=t.length-1;e>=0;--e)if(t[e]>=65535)return!0;return!1}var Ix={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Ix.Float16Array=Float16Array);function Px(t){return ArrayBuffer.isView(t)&&!(t instanceof DataView)}function po(t){return document.createElementNS("http://www.w3.org/1999/xhtml",t)}function N0(){let t=po("canvas");return t.style.display="block",t}var Tm={},fa=null;function Kd(...t){let e="THREE."+t.shift();fa?fa("log",e,...t):console.log(e,...t)}function F0(t){let e=t[0];if(typeof e=="string"&&e.startsWith("TSL:")){let n=t[1];n&&n.isStackTrace?t[0]+=" "+n.getLocation():t[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return t}function Ge(...t){t=F0(t);let e="THREE."+t.shift();if(fa)fa("warn",e,...t);else{let n=t[0];n&&n.isStackTrace?console.warn(n.getError(e)):console.warn(e,...t)}}function ke(...t){t=F0(t);let e="THREE."+t.shift();if(fa)fa("error",e,...t);else{let n=t[0];n&&n.isStackTrace?console.error(n.getError(e)):console.error(e,...t)}}function Bi(...t){let e=t.join(" ");e in Tm||(Tm[e]=!0,Ge(...t))}function U0(t,e,n){return new Promise(function(i,s){function r(){switch(t.clientWaitSync(e,t.SYNC_FLUSH_COMMANDS_BIT,0)){case t.WAIT_FAILED:s();break;case t.TIMEOUT_EXPIRED:setTimeout(r,n);break;default:i()}}setTimeout(r,n)})}var O0={[ic]:ic,[rc]:lc,[ac]:ac,[ha]:oc,[sc]:sc,[lc]:rc,[cc]:cc,[oc]:ha},zi=class{addEventListener(e,n){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(n)===-1&&i[e].push(n)}hasEventListener(e,n){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(n)!==-1}removeEventListener(e,n){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(n);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let n=this._listeners;if(n===void 0)return;let i=n[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},pn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var ju=Math.PI/180,dc=180/Math.PI;function $o(){let t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(pn[t&255]+pn[t>>8&255]+pn[t>>16&255]+pn[t>>24&255]+"-"+pn[e&255]+pn[e>>8&255]+"-"+pn[e>>16&15|64]+pn[e>>24&255]+"-"+pn[n&63|128]+pn[n>>8&255]+"-"+pn[n>>16&255]+pn[n>>24&255]+pn[i&255]+pn[i>>8&255]+pn[i>>16&255]+pn[i>>24&255]).toLowerCase()}function st(t,e,n){return Math.max(e,Math.min(n,t))}function Lx(t,e){return(t%e+e)%e}function Ju(t,e,n){return(1-n)*t+n*e}function xh(t){return Math.pow(2,Math.floor(Math.log2(t)))}function Zd(t){switch(t.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Dx(t,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return t;let n=Zd(e);if(n===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(t/n,-1)}function Nx(t,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return t;let n=Zd(e);if(n===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(t*n)}var Ye=class{static{this.prototype.isVector2=!0}constructor(e=0,n=0){this.x=e,this.y=n}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,n){return this.x=e,this.y=n,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,n){switch(e){case 0:this.x=n;break;case 1:this.y=n;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,n){return this.x=e.x+n.x,this.y=e.y+n.y,this}addScaledVector(e,n){return this.x+=e.x*n,this.y+=e.y*n,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,n){return this.x=e.x-n.x,this.y=e.y-n.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let n=this.x,i=this.y,s=e.elements;return this.x=s[0]*n+s[3]*i+s[6],this.y=s[1]*n+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,n){return this.x=st(this.x,e.x,n.x),this.y=st(this.y,e.y,n.y),this}clampScalar(e,n){return this.x=st(this.x,e,n),this.y=st(this.y,e,n),this}clampLength(e,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(st(i,e,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let n=Math.sqrt(this.lengthSq()*e.lengthSq());if(n===0)return Math.PI/2;let i=this.dot(e)/n;return Math.acos(st(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let n=this.x-e.x,i=this.y-e.y;return n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,n){return this.x+=(e.x-this.x)*n,this.y+=(e.y-this.y)*n,this}lerpVectors(e,n,i){return this.x=e.x+(n.x-e.x)*i,this.y=e.y+(n.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,n=0){return this.x=e[n],this.y=e[n+1],this}toArray(e=[],n=0){return e[n]=this.x,e[n+1]=this.y,e}fromBufferAttribute(e,n){return this.x=e.getX(n),this.y=e.getY(n),this}rotateAround(e,n){let i=Math.cos(n),s=Math.sin(n),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Gi=class{constructor(e=0,n=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=n,this._z=i,this._w=s}static slerpFlat(e,n,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],d=i[s+3],u=r[a+0],p=r[a+1],_=r[a+2],v=r[a+3];if(d!==v||l!==u||c!==p||h!==_){let f=l*u+c*p+h*_+d*v;f<0&&(u=-u,p=-p,_=-_,v=-v,f=-f);let m=1-o;if(f<.9995){let S=Math.acos(f),T=Math.sin(S);m=Math.sin(m*S)/T,o=Math.sin(o*S)/T,l=l*m+u*o,c=c*m+p*o,h=h*m+_*o,d=d*m+v*o}else{l=l*m+u*o,c=c*m+p*o,h=h*m+_*o,d=d*m+v*o;let S=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=S,c*=S,h*=S,d*=S}}e[n]=l,e[n+1]=c,e[n+2]=h,e[n+3]=d}static multiplyQuaternionsFlat(e,n,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],d=r[a],u=r[a+1],p=r[a+2],_=r[a+3];return e[n]=o*_+h*d+l*p-c*u,e[n+1]=l*_+h*u+c*d-o*p,e[n+2]=c*_+h*p+o*u-l*d,e[n+3]=h*_-o*d-l*u-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,n,i,s){return this._x=e,this._y=n,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,n=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),d=o(r/2),u=l(i/2),p=l(s/2),_=l(r/2);switch(a){case"XYZ":this._x=u*h*d+c*p*_,this._y=c*p*d-u*h*_,this._z=c*h*_+u*p*d,this._w=c*h*d-u*p*_;break;case"YXZ":this._x=u*h*d+c*p*_,this._y=c*p*d-u*h*_,this._z=c*h*_-u*p*d,this._w=c*h*d+u*p*_;break;case"ZXY":this._x=u*h*d-c*p*_,this._y=c*p*d+u*h*_,this._z=c*h*_+u*p*d,this._w=c*h*d-u*p*_;break;case"ZYX":this._x=u*h*d-c*p*_,this._y=c*p*d+u*h*_,this._z=c*h*_-u*p*d,this._w=c*h*d+u*p*_;break;case"YZX":this._x=u*h*d+c*p*_,this._y=c*p*d+u*h*_,this._z=c*h*_-u*p*d,this._w=c*h*d-u*p*_;break;case"XZY":this._x=u*h*d-c*p*_,this._y=c*p*d-u*h*_,this._z=c*h*_+u*p*d,this._w=c*h*d+u*p*_;break;default:Ge("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return n===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,n){let i=n/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let n=e.elements,i=n[0],s=n[4],r=n[8],a=n[1],o=n[5],l=n[9],c=n[2],h=n[6],d=n[10],u=i+o+d;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(i>o&&i>d){let p=2*Math.sqrt(1+i-o-d);this._w=(h-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>d){let p=2*Math.sqrt(1+o-i-d);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+d-i-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,n){let i=e.dot(n)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*n.z-e.z*n.y,this._y=e.z*n.x-e.x*n.z,this._z=e.x*n.y-e.y*n.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(st(this.dot(e),-1,1)))}rotateTowards(e,n){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,n/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,n){let i=e._x,s=e._y,r=e._z,a=e._w,o=n._x,l=n._y,c=n._z,h=n._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,n){let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-n;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,n=Math.sin(n*c)/h,this._x=this._x*l+i*n,this._y=this._y*l+s*n,this._z=this._z*l+r*n,this._w=this._w*l+a*n,this._onChangeCallback()}else this._x=this._x*l+i*n,this._y=this._y*l+s*n,this._z=this._z*l+r*n,this._w=this._w*l+a*n,this.normalize();return this}slerpQuaternions(e,n,i){return this.copy(e).slerp(n,i)}random(){let e=2*Math.PI*Math.random(),n=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(n),r*Math.cos(n))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,n=0){return this._x=e[n],this._y=e[n+1],this._z=e[n+2],this._w=e[n+3],this._onChangeCallback(),this}toArray(e=[],n=0){return e[n]=this._x,e[n+1]=this._y,e[n+2]=this._z,e[n+3]=this._w,e}fromBufferAttribute(e,n){return this._x=e.getX(n),this._y=e.getY(n),this._z=e.getZ(n),this._w=e.getW(n),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},z=class{static{this.prototype.isVector3=!0}constructor(e=0,n=0,i=0){this.x=e,this.y=n,this.z=i}set(e,n,i){return i===void 0&&(i=this.z),this.x=e,this.y=n,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,n){switch(e){case 0:this.x=n;break;case 1:this.y=n;break;case 2:this.z=n;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,n){return this.x=e.x+n.x,this.y=e.y+n.y,this.z=e.z+n.z,this}addScaledVector(e,n){return this.x+=e.x*n,this.y+=e.y*n,this.z+=e.z*n,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,n){return this.x=e.x-n.x,this.y=e.y-n.y,this.z=e.z-n.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,n){return this.x=e.x*n.x,this.y=e.y*n.y,this.z=e.z*n.z,this}applyEuler(e){return this.applyQuaternion(Rm.setFromEuler(e))}applyAxisAngle(e,n){return this.applyQuaternion(Rm.setFromAxisAngle(e,n))}applyMatrix3(e){let n=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*n+r[3]*i+r[6]*s,this.y=r[1]*n+r[4]*i+r[7]*s,this.z=r[2]*n+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let n=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*n+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*n+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*n+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*n+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let n=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),h=2*(o*n-r*s),d=2*(r*i-a*n);return this.x=n+l*c+a*d-o*h,this.y=i+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let n=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*n+r[4]*i+r[8]*s,this.y=r[1]*n+r[5]*i+r[9]*s,this.z=r[2]*n+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,n){return this.x=st(this.x,e.x,n.x),this.y=st(this.y,e.y,n.y),this.z=st(this.z,e.z,n.z),this}clampScalar(e,n){return this.x=st(this.x,e,n),this.y=st(this.y,e,n),this.z=st(this.z,e,n),this}clampLength(e,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(st(i,e,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,n){return this.x+=(e.x-this.x)*n,this.y+=(e.y-this.y)*n,this.z+=(e.z-this.z)*n,this}lerpVectors(e,n,i){return this.x=e.x+(n.x-e.x)*i,this.y=e.y+(n.y-e.y)*i,this.z=e.z+(n.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,n){let i=e.x,s=e.y,r=e.z,a=n.x,o=n.y,l=n.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let n=e.lengthSq();if(n===0)return this.set(0,0,0);let i=e.dot(this)/n;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Ku.copy(this).projectOnVector(e),this.sub(Ku)}reflect(e){return this.sub(Ku.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let n=Math.sqrt(this.lengthSq()*e.lengthSq());if(n===0)return Math.PI/2;let i=this.dot(e)/n;return Math.acos(st(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let n=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return n*n+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,n,i){let s=Math.sin(n)*e;return this.x=s*Math.sin(i),this.y=Math.cos(n)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,n,i){return this.x=e*Math.sin(n),this.y=i,this.z=e*Math.cos(n),this}setFromMatrixPosition(e){let n=e.elements;return this.x=n[12],this.y=n[13],this.z=n[14],this}setFromMatrixScale(e){let n=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=n,this.y=i,this.z=s,this}setFromMatrixColumn(e,n){return this.fromArray(e.elements,n*4)}setFromMatrix3Column(e,n){return this.fromArray(e.elements,n*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,n=0){return this.x=e[n],this.y=e[n+1],this.z=e[n+2],this}toArray(e=[],n=0){return e[n]=this.x,e[n+1]=this.y,e[n+2]=this.z,e}fromBufferAttribute(e,n){return this.x=e.getX(n),this.y=e.getY(n),this.z=e.getZ(n),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,n=Math.random()*2-1,i=Math.sqrt(1-n*n);return this.x=i*Math.cos(e),this.y=n,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ku=new z,Rm=new Gi,He=class{static{this.prototype.isMatrix3=!0}constructor(e,n,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,n,i,s,r,a,o,l,c)}set(e,n,i,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=n,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let n=this.elements,i=e.elements;return n[0]=i[0],n[1]=i[1],n[2]=i[2],n[3]=i[3],n[4]=i[4],n[5]=i[5],n[6]=i[6],n[7]=i[7],n[8]=i[8],this}extractBasis(e,n,i){return e.setFromMatrix3Column(this,0),n.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let n=e.elements;return this.set(n[0],n[4],n[8],n[1],n[5],n[9],n[2],n[6],n[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,n){let i=e.elements,s=n.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],d=i[7],u=i[2],p=i[5],_=i[8],v=s[0],f=s[3],m=s[6],S=s[1],T=s[4],M=s[7],A=s[2],b=s[5],g=s[8];return r[0]=a*v+o*S+l*A,r[3]=a*f+o*T+l*b,r[6]=a*m+o*M+l*g,r[1]=c*v+h*S+d*A,r[4]=c*f+h*T+d*b,r[7]=c*m+h*M+d*g,r[2]=u*v+p*S+_*A,r[5]=u*f+p*T+_*b,r[8]=u*m+p*M+_*g,this}multiplyScalar(e){let n=this.elements;return n[0]*=e,n[3]*=e,n[6]*=e,n[1]*=e,n[4]*=e,n[7]*=e,n[2]*=e,n[5]*=e,n[8]*=e,this}determinant(){let e=this.elements,n=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return n*a*h-n*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,n=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=h*a-o*c,u=o*l-h*r,p=c*r-a*l,_=n*d+i*u+s*p;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/_;return e[0]=d*v,e[1]=(s*c-h*i)*v,e[2]=(o*i-s*a)*v,e[3]=u*v,e[4]=(h*n-s*l)*v,e[5]=(s*r-o*n)*v,e[6]=p*v,e[7]=(i*l-c*n)*v,e[8]=(a*n-i*r)*v,this}transpose(){let e,n=this.elements;return e=n[1],n[1]=n[3],n[3]=e,e=n[2],n[2]=n[6],n[6]=e,e=n[5],n[5]=n[7],n[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let n=this.elements;return e[0]=n[0],e[1]=n[3],e[2]=n[6],e[3]=n[1],e[4]=n[4],e[5]=n[7],e[6]=n[2],e[7]=n[5],e[8]=n[8],this}setUvTransform(e,n,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+n,0,0,1),this}scale(e,n){return Bi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Zu.makeScale(e,n)),this}rotate(e){return Bi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Zu.makeRotation(-e)),this}translate(e,n){return Bi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Zu.makeTranslation(e,n)),this}makeTranslation(e,n){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,n,0,0,1),this}makeRotation(e){let n=Math.cos(e),i=Math.sin(e);return this.set(n,-i,0,i,n,0,0,0,1),this}makeScale(e,n){return this.set(e,0,0,0,n,0,0,0,1),this}equals(e){let n=this.elements,i=e.elements;for(let s=0;s<9;s++)if(n[s]!==i[s])return!1;return!0}fromArray(e,n=0){for(let i=0;i<9;i++)this.elements[i]=e[i+n];return this}toArray(e=[],n=0){let i=this.elements;return e[n]=i[0],e[n+1]=i[1],e[n+2]=i[2],e[n+3]=i[3],e[n+4]=i[4],e[n+5]=i[5],e[n+6]=i[6],e[n+7]=i[7],e[n+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Zu=new He,Cm=new He().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Im=new He().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Fx(){let t={enabled:!0,workingColorSpace:uo,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===pt&&(s.r=ps(s.r),s.g=ps(s.g),s.b=ps(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===pt&&(s.r=ca(s.r),s.g=ca(s.g),s.b=ca(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===xs?fo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],i=[.3127,.329];return t.define({[uo]:{primaries:e,whitePoint:i,transfer:fo,toXYZ:Cm,fromXYZ:Im,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:zn},outputColorSpaceConfig:{drawingBufferColorSpace:zn}},[zn]:{primaries:e,whitePoint:i,transfer:pt,toXYZ:Cm,fromXYZ:Im,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:zn}}}),t}var it=Fx();function ps(t){return t<.04045?t*.0773993808:Math.pow(t*.9478672986+.0521327014,2.4)}function ca(t){return t<.0031308?t*12.92:1.055*Math.pow(t,.41666)-.055}var jr,fc=class{static getDataURL(e,n="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{jr===void 0&&(jr=po("canvas")),jr.width=e.width,jr.height=e.height;let s=jr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=jr}return i.toDataURL(n)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let n=po("canvas");n.width=e.width,n.height=e.height;let i=n.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ps(r[a]/255)*255;return i.putImageData(s,0,0),n}else if(e.data){let n=e.data.slice(0);for(let i=0;i<n.length;i++)n instanceof Uint8Array||n instanceof Uint8ClampedArray?n[i]=Math.floor(ps(n[i]/255)*255):n[i]=ps(n[i]);return{data:n,width:e.width,height:e.height}}else return Ge("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Ux=0,pa=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Ux++}),this.uuid=$o(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let n=this.data;return typeof HTMLVideoElement<"u"&&n instanceof HTMLVideoElement?e.set(n.videoWidth,n.videoHeight,0):typeof VideoFrame<"u"&&n instanceof VideoFrame?e.set(n.displayWidth,n.displayHeight,0):n!==null?e.set(n.width||0,n.height||0,n.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let n=e===void 0||typeof e=="string";if(!n&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Qu(s[a].image)):r.push(Qu(s[a]))}else r=Qu(s);i.url=r}return n||(e.images[this.uuid]=i),i}};function Qu(t){return typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap?fc.getDataURL(t):t.data?{data:Array.from(t.data),width:t.width,height:t.height,type:t.data.constructor.name}:(Ge("Texture: Unable to serialize Texture."),{})}var Ox=0,ed=new z,Sn=class t extends zi{constructor(e=t.DEFAULT_IMAGE,n=t.DEFAULT_MAPPING,i=Oi,s=Oi,r=Mn,a=Sr,o=wi,l=Pn,c=t.DEFAULT_ANISOTROPY,h=xs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ox++}),this.uuid=$o(),this.name="",this.source=new pa(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ye(0,0),this.repeat=new Ye(1,1),this.center=new Ye(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new He,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ed).x}get height(){return this.source.getSize(ed).y}get depth(){return this.source.getSize(ed).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,n){this.updateRanges.push({start:e,count:n})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let n in e){let i=e[n];if(i===void 0){Ge(`Texture.setValues(): parameter '${n}' has value of undefined.`);continue}let s=this[n];if(s===void 0){Ge(`Texture.setValues(): property '${n}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[n]=i}}toJSON(e){let n=e===void 0||typeof e=="string";if(!n&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),n||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==kd)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ua:e.x=e.x-Math.floor(e.x);break;case Oi:e.x=e.x<0?0:1;break;case hc:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ua:e.y=e.y-Math.floor(e.y);break;case Oi:e.y=e.y<0?0:1;break;case hc:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Sn.DEFAULT_IMAGE=null;Sn.DEFAULT_MAPPING=kd;Sn.DEFAULT_ANISOTROPY=1;var St=class{static{this.prototype.isVector4=!0}constructor(e=0,n=0,i=0,s=1){this.x=e,this.y=n,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,n,i,s){return this.x=e,this.y=n,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,n){switch(e){case 0:this.x=n;break;case 1:this.y=n;break;case 2:this.z=n;break;case 3:this.w=n;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,n){return this.x=e.x+n.x,this.y=e.y+n.y,this.z=e.z+n.z,this.w=e.w+n.w,this}addScaledVector(e,n){return this.x+=e.x*n,this.y+=e.y*n,this.z+=e.z*n,this.w+=e.w*n,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,n){return this.x=e.x-n.x,this.y=e.y-n.y,this.z=e.z-n.z,this.w=e.w-n.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let n=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*n+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*n+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*n+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*n+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let n=st(e.w,-1,1);this.w=2*Math.acos(n);let i=Math.sqrt(1-n*n);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let n,i,s,r,l=e.elements,c=l[0],h=l[4],d=l[8],u=l[1],p=l[5],_=l[9],v=l[2],f=l[6],m=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-v)<.01&&Math.abs(_-f)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+v)<.1&&Math.abs(_+f)<.1&&Math.abs(c+p+m-3)<.1)return this.set(1,0,0,0),this;n=Math.PI;let T=(c+1)/2,M=(p+1)/2,A=(m+1)/2,b=(h+u)/4,g=(d+v)/4,w=(_+f)/4;return T>M&&T>A?T<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(T),s=b/i,r=g/i):M>A?M<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),i=b/s,r=w/s):A<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),i=g/r,s=w/r),this.set(i,s,r,n),this}let S=Math.sqrt((f-_)*(f-_)+(d-v)*(d-v)+(u-h)*(u-h));return Math.abs(S)<.001&&(S=1),this.x=(f-_)/S,this.y=(d-v)/S,this.z=(u-h)/S,this.w=Math.acos((c+p+m-1)/2),this}setFromMatrixPosition(e){let n=e.elements;return this.x=n[12],this.y=n[13],this.z=n[14],this.w=n[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,n){return this.x=st(this.x,e.x,n.x),this.y=st(this.y,e.y,n.y),this.z=st(this.z,e.z,n.z),this.w=st(this.w,e.w,n.w),this}clampScalar(e,n){return this.x=st(this.x,e,n),this.y=st(this.y,e,n),this.z=st(this.z,e,n),this.w=st(this.w,e,n),this}clampLength(e,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(st(i,e,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,n){return this.x+=(e.x-this.x)*n,this.y+=(e.y-this.y)*n,this.z+=(e.z-this.z)*n,this.w+=(e.w-this.w)*n,this}lerpVectors(e,n,i){return this.x=e.x+(n.x-e.x)*i,this.y=e.y+(n.y-e.y)*i,this.z=e.z+(n.z-e.z)*i,this.w=e.w+(n.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,n=0){return this.x=e[n],this.y=e[n+1],this.z=e[n+2],this.w=e[n+3],this}toArray(e=[],n=0){return e[n]=this.x,e[n+1]=this.y,e[n+2]=this.z,e[n+3]=this.w,e}fromBufferAttribute(e,n){return this.x=e.getX(n),this.y=e.getY(n),this.z=e.getZ(n),this.w=e.getW(n),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},pc=class extends zi{constructor(e=1,n=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Mn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=n,this.depth=i.depth,this.scissor=new St(0,0,e,n),this.scissorTest=!1,this.viewport=new St(0,0,e,n),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new Sn({width:e,height:n,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let n={minFilter:Mn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(n.mapping=e.mapping),e.wrapS!==void 0&&(n.wrapS=e.wrapS),e.wrapT!==void 0&&(n.wrapT=e.wrapT),e.wrapR!==void 0&&(n.wrapR=e.wrapR),e.magFilter!==void 0&&(n.magFilter=e.magFilter),e.minFilter!==void 0&&(n.minFilter=e.minFilter),e.format!==void 0&&(n.format=e.format),e.type!==void 0&&(n.type=e.type),e.anisotropy!==void 0&&(n.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(n.colorSpace=e.colorSpace),e.flipY!==void 0&&(n.flipY=e.flipY),e.generateMipmaps!==void 0&&(n.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(n.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(n.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(n)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,n,i=1){if(this.width!==e||this.height!==n||this.depth!==i){this.width=e,this.height=n,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=n,l.depth=i,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=n,s.image.depth=i),this.dispose()}this.viewport.set(0,0,e,n),this.scissor.set(0,0,e,n)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,i=e.textures.length;n<i;n++){this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0,this.textures[n].renderTarget=this;let s=Object.assign({},e.textures[n].image);this.textures[n].source=new pa(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let n=e.depthTexture.clone();n.renderTarget=null,this.depthTexture=n}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Gn=class extends pc{constructor(e=1,n=1,i={}){super(e,n,i),this.isWebGLRenderTarget=!0}},mo=class extends Sn{constructor(e=null,n=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:n,height:i,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=Oi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var mc=class extends Sn{constructor(e=null,n=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:n,height:i,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=Oi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var yt=class t{static{this.prototype.isMatrix4=!0}constructor(e,n,i,s,r,a,o,l,c,h,d,u,p,_,v,f){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,n,i,s,r,a,o,l,c,h,d,u,p,_,v,f)}set(e,n,i,s,r,a,o,l,c,h,d,u,p,_,v,f){let m=this.elements;return m[0]=e,m[4]=n,m[8]=i,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=d,m[14]=u,m[3]=p,m[7]=_,m[11]=v,m[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new t().fromArray(this.elements)}copy(e){let n=this.elements,i=e.elements;return n[0]=i[0],n[1]=i[1],n[2]=i[2],n[3]=i[3],n[4]=i[4],n[5]=i[5],n[6]=i[6],n[7]=i[7],n[8]=i[8],n[9]=i[9],n[10]=i[10],n[11]=i[11],n[12]=i[12],n[13]=i[13],n[14]=i[14],n[15]=i[15],this}copyPosition(e){let n=this.elements,i=e.elements;return n[12]=i[12],n[13]=i[13],n[14]=i[14],this}setFromMatrix3(e){let n=e.elements;return this.set(n[0],n[3],n[6],0,n[1],n[4],n[7],0,n[2],n[5],n[8],0,0,0,0,1),this}extractBasis(e,n,i){return this.determinantAffine()===0?(e.set(1,0,0),n.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),n.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,n,i){return this.set(e.x,n.x,i.x,0,e.y,n.y,i.y,0,e.z,n.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let n=this.elements,i=e.elements,s=1/Jr.setFromMatrixColumn(e,0).length(),r=1/Jr.setFromMatrixColumn(e,1).length(),a=1/Jr.setFromMatrixColumn(e,2).length();return n[0]=i[0]*s,n[1]=i[1]*s,n[2]=i[2]*s,n[3]=0,n[4]=i[4]*r,n[5]=i[5]*r,n[6]=i[6]*r,n[7]=0,n[8]=i[8]*a,n[9]=i[9]*a,n[10]=i[10]*a,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromEuler(e){let n=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let u=a*h,p=a*d,_=o*h,v=o*d;n[0]=l*h,n[4]=-l*d,n[8]=c,n[1]=p+_*c,n[5]=u-v*c,n[9]=-o*l,n[2]=v-u*c,n[6]=_+p*c,n[10]=a*l}else if(e.order==="YXZ"){let u=l*h,p=l*d,_=c*h,v=c*d;n[0]=u+v*o,n[4]=_*o-p,n[8]=a*c,n[1]=a*d,n[5]=a*h,n[9]=-o,n[2]=p*o-_,n[6]=v+u*o,n[10]=a*l}else if(e.order==="ZXY"){let u=l*h,p=l*d,_=c*h,v=c*d;n[0]=u-v*o,n[4]=-a*d,n[8]=_+p*o,n[1]=p+_*o,n[5]=a*h,n[9]=v-u*o,n[2]=-a*c,n[6]=o,n[10]=a*l}else if(e.order==="ZYX"){let u=a*h,p=a*d,_=o*h,v=o*d;n[0]=l*h,n[4]=_*c-p,n[8]=u*c+v,n[1]=l*d,n[5]=v*c+u,n[9]=p*c-_,n[2]=-c,n[6]=o*l,n[10]=a*l}else if(e.order==="YZX"){let u=a*l,p=a*c,_=o*l,v=o*c;n[0]=l*h,n[4]=v-u*d,n[8]=_*d+p,n[1]=d,n[5]=a*h,n[9]=-o*h,n[2]=-c*h,n[6]=p*d+_,n[10]=u-v*d}else if(e.order==="XZY"){let u=a*l,p=a*c,_=o*l,v=o*c;n[0]=l*h,n[4]=-d,n[8]=c*h,n[1]=u*d+v,n[5]=a*h,n[9]=p*d-_,n[2]=_*d-p,n[6]=o*h,n[10]=v*d+u}return n[3]=0,n[7]=0,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Bx,e,kx)}lookAt(e,n,i){let s=this.elements;return Bn.subVectors(e,n),Bn.lengthSq()===0&&(Bn.z=1),Bn.normalize(),Us.crossVectors(i,Bn),Us.lengthSq()===0&&(Math.abs(i.z)===1?Bn.x+=1e-4:Bn.z+=1e-4,Bn.normalize(),Us.crossVectors(i,Bn)),Us.normalize(),Cl.crossVectors(Bn,Us),s[0]=Us.x,s[4]=Cl.x,s[8]=Bn.x,s[1]=Us.y,s[5]=Cl.y,s[9]=Bn.y,s[2]=Us.z,s[6]=Cl.z,s[10]=Bn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,n){let i=e.elements,s=n.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],d=i[5],u=i[9],p=i[13],_=i[2],v=i[6],f=i[10],m=i[14],S=i[3],T=i[7],M=i[11],A=i[15],b=s[0],g=s[4],w=s[8],I=s[12],R=s[1],N=s[5],F=s[9],L=s[13],B=s[2],H=s[6],j=s[10],V=s[14],K=s[3],W=s[7],Z=s[11],ve=s[15];return r[0]=a*b+o*R+l*B+c*K,r[4]=a*g+o*N+l*H+c*W,r[8]=a*w+o*F+l*j+c*Z,r[12]=a*I+o*L+l*V+c*ve,r[1]=h*b+d*R+u*B+p*K,r[5]=h*g+d*N+u*H+p*W,r[9]=h*w+d*F+u*j+p*Z,r[13]=h*I+d*L+u*V+p*ve,r[2]=_*b+v*R+f*B+m*K,r[6]=_*g+v*N+f*H+m*W,r[10]=_*w+v*F+f*j+m*Z,r[14]=_*I+v*L+f*V+m*ve,r[3]=S*b+T*R+M*B+A*K,r[7]=S*g+T*N+M*H+A*W,r[11]=S*w+T*F+M*j+A*Z,r[15]=S*I+T*L+M*V+A*ve,this}multiplyScalar(e){let n=this.elements;return n[0]*=e,n[4]*=e,n[8]*=e,n[12]*=e,n[1]*=e,n[5]*=e,n[9]*=e,n[13]*=e,n[2]*=e,n[6]*=e,n[10]*=e,n[14]*=e,n[3]*=e,n[7]*=e,n[11]*=e,n[15]*=e,this}determinant(){let e=this.elements,n=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],d=e[6],u=e[10],p=e[14],_=e[3],v=e[7],f=e[11],m=e[15],S=l*p-c*u,T=o*p-c*d,M=o*u-l*d,A=a*p-c*h,b=a*u-l*h,g=a*d-o*h;return n*(v*S-f*T+m*M)-i*(_*S-f*A+m*b)+s*(_*T-v*A+m*g)-r*(_*M-v*b+f*g)}determinantAffine(){let e=this.elements,n=e[0],i=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return n*(a*h-o*c)-i*(r*h-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,n;return n=e[1],e[1]=e[4],e[4]=n,n=e[2],e[2]=e[8],e[8]=n,n=e[6],e[6]=e[9],e[9]=n,n=e[3],e[3]=e[12],e[12]=n,n=e[7],e[7]=e[13],e[13]=n,n=e[11],e[11]=e[14],e[14]=n,this}setPosition(e,n,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=n,s[14]=i),this}invert(){let e=this.elements,n=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=e[9],u=e[10],p=e[11],_=e[12],v=e[13],f=e[14],m=e[15],S=n*o-i*a,T=n*l-s*a,M=n*c-r*a,A=i*l-s*o,b=i*c-r*o,g=s*c-r*l,w=h*v-d*_,I=h*f-u*_,R=h*m-p*_,N=d*f-u*v,F=d*m-p*v,L=u*m-p*f,B=S*L-T*F+M*N+A*R-b*I+g*w;if(B===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/B;return e[0]=(o*L-l*F+c*N)*H,e[1]=(s*F-i*L-r*N)*H,e[2]=(v*g-f*b+m*A)*H,e[3]=(u*b-d*g-p*A)*H,e[4]=(l*R-a*L-c*I)*H,e[5]=(n*L-s*R+r*I)*H,e[6]=(f*M-_*g-m*T)*H,e[7]=(h*g-u*M+p*T)*H,e[8]=(a*F-o*R+c*w)*H,e[9]=(i*R-n*F-r*w)*H,e[10]=(_*b-v*M+m*S)*H,e[11]=(d*M-h*b-p*S)*H,e[12]=(o*I-a*N-l*w)*H,e[13]=(n*N-i*I+s*w)*H,e[14]=(v*T-_*A-f*S)*H,e[15]=(h*A-d*T+u*S)*H,this}scale(e){let n=this.elements,i=e.x,s=e.y,r=e.z;return n[0]*=i,n[4]*=s,n[8]*=r,n[1]*=i,n[5]*=s,n[9]*=r,n[2]*=i,n[6]*=s,n[10]*=r,n[3]*=i,n[7]*=s,n[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,n=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(n,i,s))}makeTranslation(e,n,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,n,0,0,1,i,0,0,0,1),this}makeRotationX(e){let n=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,n,-i,0,0,i,n,0,0,0,0,1),this}makeRotationY(e){let n=Math.cos(e),i=Math.sin(e);return this.set(n,0,i,0,0,1,0,0,-i,0,n,0,0,0,0,1),this}makeRotationZ(e){let n=Math.cos(e),i=Math.sin(e);return this.set(n,-i,0,0,i,n,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,n){let i=Math.cos(n),s=Math.sin(n),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,n,i){return this.set(e,0,0,0,0,n,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,n,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,n,s,1,0,0,0,0,1),this}compose(e,n,i){let s=this.elements,r=n._x,a=n._y,o=n._z,l=n._w,c=r+r,h=a+a,d=o+o,u=r*c,p=r*h,_=r*d,v=a*h,f=a*d,m=o*d,S=l*c,T=l*h,M=l*d,A=i.x,b=i.y,g=i.z;return s[0]=(1-(v+m))*A,s[1]=(p+M)*A,s[2]=(_-T)*A,s[3]=0,s[4]=(p-M)*b,s[5]=(1-(u+m))*b,s[6]=(f+S)*b,s[7]=0,s[8]=(_+T)*g,s[9]=(f-S)*g,s[10]=(1-(u+v))*g,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,n,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),n.identity(),this;let a=Jr.set(s[0],s[1],s[2]).length(),o=Jr.set(s[4],s[5],s[6]).length(),l=Jr.set(s[8],s[9],s[10]).length();r<0&&(a=-a),mi.copy(this);let c=1/a,h=1/o,d=1/l;return mi.elements[0]*=c,mi.elements[1]*=c,mi.elements[2]*=c,mi.elements[4]*=h,mi.elements[5]*=h,mi.elements[6]*=h,mi.elements[8]*=d,mi.elements[9]*=d,mi.elements[10]*=d,n.setFromRotationMatrix(mi),i.x=a,i.y=o,i.z=l,this}makePerspective(e,n,i,s,r,a,o=Qn,l=!1){let c=this.elements,h=2*r/(n-e),d=2*r/(i-s),u=(n+e)/(n-e),p=(i+s)/(i-s),_,v;if(l)_=r/(a-r),v=a*r/(a-r);else if(o===Qn)_=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===da)_=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=_,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,n,i,s,r,a,o=Qn,l=!1){let c=this.elements,h=2/(n-e),d=2/(i-s),u=-(n+e)/(n-e),p=-(i+s)/(i-s),_,v;if(l)_=1/(a-r),v=a/(a-r);else if(o===Qn)_=-2/(a-r),v=-(a+r)/(a-r);else if(o===da)_=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=_,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let n=this.elements,i=e.elements;for(let s=0;s<16;s++)if(n[s]!==i[s])return!1;return!0}fromArray(e,n=0){for(let i=0;i<16;i++)this.elements[i]=e[i+n];return this}toArray(e=[],n=0){let i=this.elements;return e[n]=i[0],e[n+1]=i[1],e[n+2]=i[2],e[n+3]=i[3],e[n+4]=i[4],e[n+5]=i[5],e[n+6]=i[6],e[n+7]=i[7],e[n+8]=i[8],e[n+9]=i[9],e[n+10]=i[10],e[n+11]=i[11],e[n+12]=i[12],e[n+13]=i[13],e[n+14]=i[14],e[n+15]=i[15],e}},Jr=new z,mi=new yt,Bx=new z(0,0,0),kx=new z(1,1,1),Us=new z,Cl=new z,Bn=new z,Pm=new yt,Lm=new Gi,ms=class t{constructor(e=0,n=0,i=0,s=t.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=n,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,n,i,s=this._order){return this._x=e,this._y=n,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,n=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],p=s[10];switch(n){case"XYZ":this._y=Math.asin(st(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-st(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(st(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-st(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(st(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-st(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:Ge("Euler: .setFromRotationMatrix() encountered an unknown order: "+n)}return this._order=n,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,n,i){return Pm.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Pm,n,i)}setFromVector3(e,n=this._order){return this.set(e.x,e.y,e.z,n)}reorder(e){return Lm.setFromEuler(this),this.setFromQuaternion(Lm,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],n=0){return e[n]=this._x,e[n+1]=this._y,e[n+2]=this._z,e[n+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ms.DEFAULT_ORDER="XYZ";var go=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},zx=0,Dm=new z,Kr=new Gi,cs=new yt,Il=new z,so=new z,Gx=new z,Vx=new Gi,Nm=new z(1,0,0),Fm=new z(0,1,0),Um=new z(0,0,1),Om={type:"added"},Hx={type:"removed"},Zr={type:"childadded",child:null},td={type:"childremoved",child:null},nd=!0,id=!0,gn=class t extends zi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:zx++}),this.uuid=$o(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=t.DEFAULT_UP.clone();let e=new z,n=new ms,i=new Gi,s=new z(1,1,1);function r(){i.setFromEuler(n,!1)}function a(){n.setFromQuaternion(i,void 0,!1)}n._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new yt},normalMatrix:{value:new He}}),this.matrix=new yt,this.matrixWorld=new yt,this.matrixAutoUpdate=nd,this.matrixWorldAutoUpdate=id,this.matrixWorldNeedsUpdate=!1,this.layers=new go,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,n){this.quaternion.setFromAxisAngle(e,n)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,n){return Kr.setFromAxisAngle(e,n),this.quaternion.multiply(Kr),this}rotateOnWorldAxis(e,n){return Kr.setFromAxisAngle(e,n),this.quaternion.premultiply(Kr),this}rotateX(e){return this.rotateOnAxis(Nm,e)}rotateY(e){return this.rotateOnAxis(Fm,e)}rotateZ(e){return this.rotateOnAxis(Um,e)}translateOnAxis(e,n){return Dm.copy(e).applyQuaternion(this.quaternion),this.position.add(Dm.multiplyScalar(n)),this}translateX(e){return this.translateOnAxis(Nm,e)}translateY(e){return this.translateOnAxis(Fm,e)}translateZ(e){return this.translateOnAxis(Um,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(cs.copy(this.matrixWorld).invert())}lookAt(e,n,i){e.isVector3?Il.copy(e):Il.set(e,n,i);let s=this.parent;this.updateWorldMatrix(!0,!1),so.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?cs.lookAt(so,Il,this.up):cs.lookAt(Il,so,this.up),this.quaternion.setFromRotationMatrix(cs),s&&(cs.extractRotation(s.matrixWorld),Kr.setFromRotationMatrix(cs),this.quaternion.premultiply(Kr.invert()))}add(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.add(arguments[n]);return this}return e===this?(ke("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Om),Zr.child=e,this.dispatchEvent(Zr),Zr.child=null):ke("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let n=this.children.indexOf(e);return n!==-1&&(e.parent=null,this.children.splice(n,1),e.dispatchEvent(Hx),td.child=e,this.dispatchEvent(td),td.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),cs.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),cs.multiply(e.parent.matrixWorld)),e.applyMatrix4(cs),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Om),Zr.child=e,this.dispatchEvent(Zr),Zr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,n){if(this[e]===n)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,n);if(a!==void 0)return a}}getObjectsByProperty(e,n,i=[]){this[e]===n&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,n,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(so,e,Gx),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(so,Vx,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let n=this.matrixWorld.elements;return e.set(n[8],n[9],n[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].traverseVisible(e)}traverseAncestors(e){let n=this.parent;n!==null&&(e(n),n.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let n=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=n-r[0]*n-r[4]*i-r[8]*s,r[13]+=i-r[1]*n-r[5]*i-r[9]*s,r[14]+=s-r[2]*n-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].updateMatrixWorld(e)}updateWorldMatrix(e,n,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),n===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(e){let n=e===void 0||typeof e=="string",i={};n&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(n){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),d=a(e.shapes),u=a(e.skeletons),p=a(e.animations),_=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),u.length>0&&(i.skeletons=u),p.length>0&&(i.animations=p),_.length>0&&(i.nodes=_)}return i.object=s,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,n=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),n===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Bi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),nd}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Bi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),nd=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Bi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),id}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Bi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),id=e}};gn.DEFAULT_UP=new z(0,1,0);var ei=class extends gn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Wx={type:"move"},ma=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ei,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ei,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ei,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let n=this._hand;if(n)for(let i of e.hand.values())this._getHandJoint(n,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,n,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&n.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let v of e.hand.values()){let f=n.getJointPose(v,i),m=this._getHandJoint(c,v);f!==null&&(m.matrix.fromArray(f.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=f.radius),m.visible=f!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),p=.02,_=.005;c.inputState.pinching&&u>p+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=p-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=n.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=n.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Wx)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,n){if(e.joints[n.jointName]===void 0){let i=new ei;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[n.jointName]=i,e.add(i)}return e.joints[n.jointName]}},B0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},gi={h:0,s:0,l:0},mr={h:0,s:0,l:0};function sd(t,e,n){return n<0&&(n+=1),n>1&&(n-=1),n<1/6?t+(e-t)*6*n:n<1/2?e:n<2/3?t+(e-t)*6*(2/3-n):t}var je=class{constructor(e,n,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,n,i)}set(e,n,i){if(n===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,n,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,n=zn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,it.colorSpaceToWorking(this,n),this}setRGB(e,n,i,s=it.workingColorSpace){return this.r=e,this.g=n,this.b=i,it.colorSpaceToWorking(this,s),this}setHSL(e,n,i,s=it.workingColorSpace){if(e=Lx(e,1),n=st(n,0,1),i=st(i,0,1),n===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+n):i+n-i*n,a=2*i-r;this.r=sd(a,r,e+1/3),this.g=sd(a,r,e),this.b=sd(a,r,e-1/3)}return it.colorSpaceToWorking(this,s),this}setStyle(e,n=zn){function i(r){r!==void 0&&parseFloat(r)<1&&Ge("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,n);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,n);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,n);break;default:Ge("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,n);if(a===6)return this.setHex(parseInt(r,16),n);Ge("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,n);return this}setColorName(e,n=zn){let i=B0[e.toLowerCase()];return i!==void 0?this.setHex(i,n):Ge("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ps(e.r),this.g=ps(e.g),this.b=ps(e.b),this}copyLinearToSRGB(e){return this.r=ca(e.r),this.g=ca(e.g),this.b=ca(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=zn){return it.workingToColorSpace(mn.copy(this),e),Math.round(st(mn.r*255,0,255))*65536+Math.round(st(mn.g*255,0,255))*256+Math.round(st(mn.b*255,0,255))}getHexString(e=zn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,n=it.workingColorSpace){it.workingToColorSpace(mn.copy(this),n);let i=mn.r,s=mn.g,r=mn.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,n=it.workingColorSpace){return it.workingToColorSpace(mn.copy(this),n),e.r=mn.r,e.g=mn.g,e.b=mn.b,e}getStyle(e=zn){it.workingToColorSpace(mn.copy(this),e);let n=mn.r,i=mn.g,s=mn.b;return e!==zn?`color(${e} ${n.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(n*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,n,i){return this.getHSL(gi),this.setHSL(gi.h+e,gi.s+n,gi.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,n){return this.r=e.r+n.r,this.g=e.g+n.g,this.b=e.b+n.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,n){return this.r+=(e.r-this.r)*n,this.g+=(e.g-this.g)*n,this.b+=(e.b-this.b)*n,this}lerpColors(e,n,i){return this.r=e.r+(n.r-e.r)*i,this.g=e.g+(n.g-e.g)*i,this.b=e.b+(n.b-e.b)*i,this}lerpHSL(e,n){this.getHSL(gi),e.getHSL(mr),gi.s===0&&(gi.h=mr.h),mr.s===0&&(mr.h=gi.h);let i=Ju(gi.h,mr.h,n),s=Ju(gi.s,mr.s,n),r=Ju(gi.l,mr.l,n);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let n=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*n+r[3]*i+r[6]*s,this.g=r[1]*n+r[4]*i+r[7]*s,this.b=r[2]*n+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,n=0){return this.r=e[n],this.g=e[n+1],this.b=e[n+2],this}toArray(e=[],n=0){return e[n]=this.r,e[n+1]=this.g,e[n+2]=this.b,e}fromBufferAttribute(e,n){return this.r=e.getX(n),this.g=e.getY(n),this.b=e.getZ(n),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},mn=new je;je.NAMES=B0;var _o=class t{constructor(e,n=1,i=1e3){this.isFog=!0,this.name="",this.color=new je(e),this.near=n,this.far=i}clone(){return new t(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},vo=class extends gn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ms,this.environmentIntensity=1,this.environmentRotation=new ms,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,n){return super.copy(e,n),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let n=super.toJSON(e);return this.fog!==null&&(n.object.fog=this.fog.toJSON()),n.object.backgroundBlurriness=this.backgroundBlurriness,n.object.backgroundIntensity=this.backgroundIntensity,n.object.backgroundRotation=this.backgroundRotation.toArray(),n.object.environmentIntensity=this.environmentIntensity,n.object.environmentRotation=this.environmentRotation.toArray(),n}},_i=new z,hs=new z,rd=new z,us=new z,Qr=new z,ea=new z,Bm=new z,ad=new z,od=new z,ld=new z,cd=new St,hd=new St,ud=new St,xo=class t{constructor(e=new z,n=new z,i=new z){this.a=e,this.b=n,this.c=i}static getNormal(e,n,i,s){s.subVectors(i,n),_i.subVectors(e,n),s.cross(_i);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,n,i,s,r){_i.subVectors(s,n),hs.subVectors(i,n),rd.subVectors(e,n);let a=_i.dot(_i),o=_i.dot(hs),l=_i.dot(rd),c=hs.dot(hs),h=hs.dot(rd),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let u=1/d,p=(c*l-o*h)*u,_=(a*h-o*l)*u;return r.set(1-p-_,_,p)}static containsPoint(e,n,i,s){return this.getBarycoord(e,n,i,s,us)===null?!1:us.x>=0&&us.y>=0&&us.x+us.y<=1}static getInterpolation(e,n,i,s,r,a,o,l){return this.getBarycoord(e,n,i,s,us)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,us.x),l.addScaledVector(a,us.y),l.addScaledVector(o,us.z),l)}static getInterpolatedAttribute(e,n,i,s,r,a){return cd.setScalar(0),hd.setScalar(0),ud.setScalar(0),cd.fromBufferAttribute(e,n),hd.fromBufferAttribute(e,i),ud.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(cd,r.x),a.addScaledVector(hd,r.y),a.addScaledVector(ud,r.z),a}static isFrontFacing(e,n,i,s){return _i.subVectors(i,n),hs.subVectors(e,n),_i.cross(hs).dot(s)<0}set(e,n,i){return this.a.copy(e),this.b.copy(n),this.c.copy(i),this}setFromPointsAndIndices(e,n,i,s){return this.a.copy(e[n]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,n,i,s){return this.a.fromBufferAttribute(e,n),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _i.subVectors(this.c,this.b),hs.subVectors(this.a,this.b),_i.cross(hs).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return t.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,n){return t.getBarycoord(e,this.a,this.b,this.c,n)}getInterpolation(e,n,i,s,r){return t.getInterpolation(e,this.a,this.b,this.c,n,i,s,r)}containsPoint(e){return t.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return t.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,n){let i=this.a,s=this.b,r=this.c,a,o;Qr.subVectors(s,i),ea.subVectors(r,i),ad.subVectors(e,i);let l=Qr.dot(ad),c=ea.dot(ad);if(l<=0&&c<=0)return n.copy(i);od.subVectors(e,s);let h=Qr.dot(od),d=ea.dot(od);if(h>=0&&d<=h)return n.copy(s);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),n.copy(i).addScaledVector(Qr,a);ld.subVectors(e,r);let p=Qr.dot(ld),_=ea.dot(ld);if(_>=0&&p<=_)return n.copy(r);let v=p*c-l*_;if(v<=0&&c>=0&&_<=0)return o=c/(c-_),n.copy(i).addScaledVector(ea,o);let f=h*_-p*d;if(f<=0&&d-h>=0&&p-_>=0)return Bm.subVectors(r,s),o=(d-h)/(d-h+(p-_)),n.copy(s).addScaledVector(Bm,o);let m=1/(f+v+u);return a=v*m,o=u*m,n.copy(i).addScaledVector(Qr,a).addScaledVector(ea,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Vi=class{constructor(e=new z(1/0,1/0,1/0),n=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=n}set(e,n){return this.min.copy(e),this.max.copy(n),this}setFromArray(e){this.makeEmpty();for(let n=0,i=e.length;n<i;n+=3)this.expandByPoint(vi.fromArray(e,n));return this}setFromBufferAttribute(e){this.makeEmpty();for(let n=0,i=e.count;n<i;n++)this.expandByPoint(vi.fromBufferAttribute(e,n));return this}setFromPoints(e){this.makeEmpty();for(let n=0,i=e.length;n<i;n++)this.expandByPoint(e[n]);return this}setFromCenterAndSize(e,n){let i=vi.copy(n).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,n=!1){return this.makeEmpty(),this.expandByObject(e,n)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,n=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(n===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,vi):vi.fromBufferAttribute(r,a),vi.applyMatrix4(e.matrixWorld),this.expandByPoint(vi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Pl.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Pl.copy(i.boundingBox)),Pl.applyMatrix4(e.matrixWorld),this.union(Pl)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],n);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,n){return n.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,vi),vi.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let n,i;return e.normal.x>0?(n=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(n=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(n+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(n+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(n+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(n+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),n<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(ro),Ll.subVectors(this.max,ro),ta.subVectors(e.a,ro),na.subVectors(e.b,ro),ia.subVectors(e.c,ro),!dd(Xx,ta,na,ia,Ll)))return!1;Os.subVectors(na,ta),Bs.subVectors(ia,na),gr.subVectors(ta,ia);let n=[0,-Os.z,Os.y,0,-Bs.z,Bs.y,0,-gr.z,gr.y,Os.z,0,-Os.x,Bs.z,0,-Bs.x,gr.z,0,-gr.x,-Os.y,Os.x,0,-Bs.y,Bs.x,0,-gr.y,gr.x,0];return dd(n,ta,na,ia,Ll)?(Dl.crossVectors(Os,Bs),n=[Dl.x,Dl.y,Dl.z],dd(n,ta,na,ia,Ll)):!1}clampPoint(e,n){return n.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,vi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(vi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ds[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ds[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ds[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ds[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ds[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ds[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ds[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ds[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ds),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ds=[new z,new z,new z,new z,new z,new z,new z,new z],vi=new z,Pl=new Vi,ta=new z,na=new z,ia=new z,Os=new z,Bs=new z,gr=new z,ro=new z,Ll=new z,Dl=new z,_r=new z,Xx=[1,0,0,0,1,0,0,0,1];function dd(t,e,n,i,s){for(let r=0,a=t.length-3;r<=a;r+=3){_r.fromArray(t,r);let o=s.x*Math.abs(_r.x)+s.y*Math.abs(_r.y)+s.z*Math.abs(_r.z),l=e.dot(_r),c=n.dot(_r),h=i.dot(_r);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Xt=new z,Nl=new Ye,$x=0,yi=class extends zi{constructor(e,n,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:$x++}),this.name="",this.array=e,this.itemSize=n,this.count=e!==void 0?e.length/n:0,this.normalized=i,this.usage=D0,this.updateRanges=[],this.gpuType=Hn,this.version=0,this._normalizationScale=e!==void 0?Zd(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,n){this.updateRanges.push({start:e,count:n})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,n,i){e*=this.itemSize,i*=n.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=n.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let n=0,i=this.count;n<i;n++)Nl.fromBufferAttribute(this,n),Nl.applyMatrix3(e),this.setXY(n,Nl.x,Nl.y);else if(this.itemSize===3)for(let n=0,i=this.count;n<i;n++)Xt.fromBufferAttribute(this,n),Xt.applyMatrix3(e),this.setXYZ(n,Xt.x,Xt.y,Xt.z);return this}applyMatrix4(e){for(let n=0,i=this.count;n<i;n++)Xt.fromBufferAttribute(this,n),Xt.applyMatrix4(e),this.setXYZ(n,Xt.x,Xt.y,Xt.z);return this}applyNormalMatrix(e){for(let n=0,i=this.count;n<i;n++)Xt.fromBufferAttribute(this,n),Xt.applyNormalMatrix(e),this.setXYZ(n,Xt.x,Xt.y,Xt.z);return this}transformDirection(e){for(let n=0,i=this.count;n<i;n++)Xt.fromBufferAttribute(this,n),Xt.transformDirection(e),this.setXYZ(n,Xt.x,Xt.y,Xt.z);return this}set(e,n=0){return this.array.set(e,n),this}getComponent(e,n){let i=this.array[e*this.itemSize+n];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,n,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+n]=i,this}getX(e){let n=this.array[e*this.itemSize];return this.normalized&&(n=this._denormalize(n)),n}setX(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize]=n,this}getY(e){let n=this.array[e*this.itemSize+1];return this.normalized&&(n=this._denormalize(n)),n}setY(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+1]=n,this}getZ(e){let n=this.array[e*this.itemSize+2];return this.normalized&&(n=this._denormalize(n)),n}setZ(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+2]=n,this}getW(e){let n=this.array[e*this.itemSize+3];return this.normalized&&(n=this._denormalize(n)),n}setW(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+3]=n,this}setXY(e,n,i){return e*=this.itemSize,this.normalized&&(n=this._normalize(n),i=this._normalize(i)),this.array[e+0]=n,this.array[e+1]=i,this}setXYZ(e,n,i,s){return e*=this.itemSize,this.normalized&&(n=this._normalize(n),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=n,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,n,i,s,r){return e*=this.itemSize,this.normalized&&(n=this._normalize(n),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=n,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let n=this._normalizationScale;return n!==void 0?Math.max(e/n,-1):Dx(e,this.array)}_normalize(e){let n=this._normalizationScale;return n!==void 0?Math.round(e*n):Nx(e,this.array)}};var yo=class extends yi{constructor(e,n,i){super(new Uint16Array(e),n,i)}};var Mo=class extends yi{constructor(e,n,i){super(new Uint32Array(e),n,i)}};var mt=class extends yi{constructor(e,n,i){super(new Float32Array(e),n,i)}},qx=new Vi,ao=new z,fd=new z,zs=class{constructor(e=new z,n=-1){this.isSphere=!0,this.center=e,this.radius=n}set(e,n){return this.center.copy(e),this.radius=n,this}setFromPoints(e,n){let i=this.center;n!==void 0?i.copy(n):qx.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let n=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=n*n}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,n){let i=this.center.distanceToSquared(e);return n.copy(e),i>this.radius*this.radius&&(n.sub(this.center).normalize(),n.multiplyScalar(this.radius).add(this.center)),n}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ao.subVectors(e,this.center);let n=ao.lengthSq();if(n>this.radius*this.radius){let i=Math.sqrt(n),s=(i-this.radius)*.5;this.center.addScaledVector(ao,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(fd.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ao.copy(e.center).add(fd)),this.expandByPoint(ao.copy(e.center).sub(fd))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Yx=0,Zn=new yt,pd=new gn,sa=new z,kn=new Vi,oo=new Vi,Fi=new z,Fl=new z,Ul=new z,Cn=class t extends zi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Yx++}),this.uuid=$o(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Cx(e)?Mo:yo)(e,1):this.index=e,this}setIndirect(e,n=0){return this.indirect=e,this.indirectOffset=n,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,n){return this.attributes[e]=n,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,n,i=0){this.groups.push({start:e,count:n,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,n){this.drawRange.start=e,this.drawRange.count=n}applyMatrix4(e){let n=this.attributes.position;n!==void 0&&(n.applyMatrix4(e),n.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new He().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Zn.makeRotationFromQuaternion(e),this.applyMatrix4(Zn),this}rotateX(e){return Zn.makeRotationX(e),this.applyMatrix4(Zn),this}rotateY(e){return Zn.makeRotationY(e),this.applyMatrix4(Zn),this}rotateZ(e){return Zn.makeRotationZ(e),this.applyMatrix4(Zn),this}translate(e,n,i){return Zn.makeTranslation(e,n,i),this.applyMatrix4(Zn),this}scale(e,n,i){return Zn.makeScale(e,n,i),this.applyMatrix4(Zn),this}lookAt(e){return pd.lookAt(e),pd.updateMatrix(),this.applyMatrix4(pd.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(sa).negate(),this.translate(sa.x,sa.y,sa.z),this}setFromPoints(e){let n=this.getAttribute("position");if(n===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new mt(i,3))}else{let i=Math.min(e.length,n.count);for(let s=0;s<i;s++){let r=e[s];n.setXYZ(s,r.x,r.y,r.z||0)}e.length>n.count&&Ge("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),n.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Vi);let e=this.attributes.position,n=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ke("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),n)for(let i=0,s=n.length;i<s;i++){let r=n[i];kn.setFromBufferAttribute(r),this.morphTargetsRelative?(Fl.addVectors(this.boundingBox.min,kn.min),Ul.addVectors(this.boundingBox.max,kn.max),this.boundingBox.expandByPoint(Fl),this.boundingBox.expandByPoint(Ul)):(this.boundingBox.expandByPoint(kn.min),this.boundingBox.expandByPoint(kn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ke('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new zs);let e=this.attributes.position,n=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ke("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(e){let i=this.boundingSphere.center;if(kn.setFromBufferAttribute(e),n)for(let r=0,a=n.length;r<a;r++){let o=n[r];oo.setFromBufferAttribute(o),this.morphTargetsRelative?(Fl.addVectors(kn.min,oo.min),Ul.addVectors(kn.max,oo.max),kn.expandByPoint(Fl),kn.expandByPoint(Ul)):(kn.expandByPoint(oo.min),kn.expandByPoint(oo.max))}kn.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Fi.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Fi));if(n)for(let r=0,a=n.length;r<a;r++){let o=n[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Fi.fromBufferAttribute(o,c),l&&(sa.fromBufferAttribute(e,c),Fi.add(sa)),s=Math.max(s,i.distanceToSquared(Fi))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ke('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,n=this.attributes;if(e===null||n.position===void 0||n.normal===void 0||n.uv===void 0){ke("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=n.position,s=n.normal,r=n.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new yi(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let I=0;I<i.count;I++)o[I]=new z,l[I]=new z;let h=new z,d=new z,u=new z,p=new Ye,_=new Ye,v=new Ye,f=new z,m=new z;function S(I,R,N){c[I]=c[R]=c[N]=1,h.fromBufferAttribute(i,I),d.fromBufferAttribute(i,R),u.fromBufferAttribute(i,N),p.fromBufferAttribute(r,I),_.fromBufferAttribute(r,R),v.fromBufferAttribute(r,N),d.sub(h),u.sub(h),_.sub(p),v.sub(p);let F=1/(_.x*v.y-v.x*_.y);isFinite(F)&&(f.copy(d).multiplyScalar(v.y).addScaledVector(u,-_.y).multiplyScalar(F),m.copy(u).multiplyScalar(_.x).addScaledVector(d,-v.x).multiplyScalar(F),o[I].add(f),o[R].add(f),o[N].add(f),l[I].add(m),l[R].add(m),l[N].add(m))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let I=0,R=T.length;I<R;++I){let N=T[I],F=N.start,L=N.count;for(let B=F,H=Math.min(e.count,F+L);B<H;B+=3)S(e.getX(B+0),e.getX(B+1),e.getX(B+2))}let M=new z,A=new z,b=new z,g=new z;function w(I){b.fromBufferAttribute(s,I),g.copy(b);let R=o[I];M.copy(R),M.sub(b.multiplyScalar(b.dot(R))).normalize(),M.lengthSq()===0&&(Math.abs(g.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(g,M).normalize()),A.crossVectors(g,R);let F=A.dot(l[I])<0?-1:1;a.setXYZW(I,M.x,M.y,M.z,F)}for(let I=0,R=i.count;I<R;++I)c[I]&&w(I);this._transformed=!0}computeVertexNormals(){let e=this.index,n=this.getAttribute("position");if(n!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==n.count)i=new yi(new Float32Array(n.count*3),3),this.setAttribute("normal",i);else for(let u=0,p=i.count;u<p;u++)i.setXYZ(u,0,0,0);let s=new z,r=new z,a=new z,o=new z,l=new z,c=new z,h=new z,d=new z;if(e)for(let u=0,p=e.count;u<p;u+=3){let _=e.getX(u+0),v=e.getX(u+1),f=e.getX(u+2);s.fromBufferAttribute(n,_),r.fromBufferAttribute(n,v),a.fromBufferAttribute(n,f),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(i,_),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,f),o.add(h),l.add(h),c.add(h),i.setXYZ(_,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(f,c.x,c.y,c.z)}else for(let u=0,p=n.count;u<p;u+=3)s.fromBufferAttribute(n,u+0),r.fromBufferAttribute(n,u+1),a.fromBufferAttribute(n,u+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),i.setXYZ(u+0,h.x,h.y,h.z),i.setXYZ(u+1,h.x,h.y,h.z),i.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let n=0,i=e.count;n<i;n++)Fi.fromBufferAttribute(e,n),Fi.normalize(),e.setXYZ(n,Fi.x,Fi.y,Fi.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h),p=0,_=0;for(let v=0,f=l.length;v<f;v++){o.isInterleavedBufferAttribute?p=l[v]*o.data.stride+o.offset:p=l[v]*h;for(let m=0;m<h;m++)u[_++]=c[p++]}return new yi(u,h,d)}if(this.index===null)return Ge("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let n=new t,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);n.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){let u=c[h],p=e(u,i);l.push(p)}n.morphAttributes[o]=l}n.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];n.addGroup(c.start,c.count,c.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let n=this.index;n!==null&&(e.data.index={type:n.array.constructor.name,array:Array.prototype.slice.call(n.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let p=c[d];h.push(p.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let n={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(n))}let r=e.morphAttributes;for(let c in r){let h=[],d=r[c];for(let u=0,p=d.length;u<p;u++)h.push(d[u].clone(n));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var md=new z,jx=new z,Jx=new He,xi=class{constructor(e=new z(1,0,0),n=0){this.isPlane=!0,this.normal=e,this.constant=n}set(e,n){return this.normal.copy(e),this.constant=n,this}setComponents(e,n,i,s){return this.normal.set(e,n,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,n){return this.normal.copy(e),this.constant=-n.dot(this.normal),this}setFromCoplanarPoints(e,n,i){let s=md.subVectors(i,n).cross(jx.subVectors(e,n)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,n){return n.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,n,i=!0){let s=e.delta(md),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?n.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:n.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let n=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return n<0&&i>0||i<0&&n>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,n){let i=n||Jx.getNormalMatrix(e),s=this.coplanarPoint(md).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Kx=0,Gs=class extends zi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Kx++}),this.uuid=$o(),this.name="",this.type="Material",this.blending=Ma,this.side=Ys,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Id,this.blendDst=Pd,this.blendEquation=Mr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new je(0,0,0),this.blendAlpha=0,this.depthFunc=ha,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=T0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=nc,this.stencilZFail=nc,this.stencilZPass=nc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let n in e){let i=e[n];if(i===void 0){Ge(`Material: parameter '${n}' has value of undefined.`);continue}let s=this[n];if(s===void 0){Ge(`Material: '${n}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[n]=i}}toJSON(e){let n=e===void 0||typeof e=="string";n&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(n){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,n){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new je().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new xi().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=n[e.map]||null),e.matcap!==void 0&&(this.matcap=n[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=n[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=n[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=n[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Ye().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=n[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=n[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=n[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=n[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=n[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=n[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=n[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=n[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=n[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=n[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=n[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=n[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=n[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=n[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ye().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=n[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=n[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=n[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=n[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=n[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=n[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=n[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=n[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let n=e.clippingPlanes,i=null;if(n!==null){let s=n.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=n[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var fs=new z,gd=new z,Ol=new z,Bl=new z,gc=class{constructor(e=new z,n=new z(0,0,-1)){this.origin=e,this.direction=n}set(e,n){return this.origin.copy(e),this.direction.copy(n),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,n){return n.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,fs)),this}closestPointToPoint(e,n){n.subVectors(e,this.origin);let i=n.dot(this.direction);return i<0?n.copy(this.origin):n.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let n=fs.subVectors(e,this.origin).dot(this.direction);return n<0?this.origin.distanceToSquared(e):(fs.copy(this.origin).addScaledVector(this.direction,n),fs.distanceToSquared(e))}distanceSqToSegment(e,n,i,s){gd.copy(e).add(n).multiplyScalar(.5),Ol.copy(n).sub(e).normalize(),Bl.copy(this.origin).sub(gd);let r=e.distanceTo(n)*.5,a=-this.direction.dot(Ol),o=Bl.dot(this.direction),l=-Bl.dot(Ol),c=Bl.lengthSq(),h=Math.abs(1-a*a),d,u,p,_;if(h>0)if(d=a*l-o,u=a*o-l,_=r*h,d>=0)if(u>=-_)if(u<=_){let v=1/h;d*=v,u*=v,p=d*(d+a*u+2*o)+u*(a*d+u+2*l)+c}else u=r,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*l)+c;else u<=-_?(d=Math.max(0,-(-a*r+o)),u=d>0?-r:Math.min(Math.max(-r,-l),r),p=-d*d+u*(u+2*l)+c):u<=_?(d=0,u=Math.min(Math.max(-r,-l),r),p=u*(u+2*l)+c):(d=Math.max(0,-(a*r+o)),u=d>0?r:Math.min(Math.max(-r,-l),r),p=-d*d+u*(u+2*l)+c);else u=a>0?-r:r,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(gd).addScaledVector(Ol,u),p}intersectSphere(e,n){if(e.radius<0)return null;fs.subVectors(e.center,this.origin);let i=fs.dot(this.direction),s=fs.dot(fs)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,n):this.at(o,n)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let n=e.normal.dot(this.direction);if(n===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/n;return i>=0?i:null}intersectPlane(e,n){let i=this.distanceToPlane(e);return i===null?null:this.at(i,n)}intersectsPlane(e){let n=e.distanceToPoint(this.origin);return n===0||e.normal.dot(this.direction)*n<0}intersectBox(e,n){let i,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(i=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(i=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),h>=0?(r=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-u.z)*d,l=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,l=(e.min.z-u.z)*d),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,n)}intersectsBox(e){return this.intersectBox(e,fs)!==null}intersectTriangle(e,n,i,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,d=e.x-a.x,u=e.y-a.y,p=e.z-a.z,_=n.x-a.x,v=n.y-a.y,f=n.z-a.z,m=i.x-a.x,S=i.y-a.y,T=i.z-a.z,M=Math.abs(l),A=Math.abs(c),b=Math.abs(h),g,w,I,R,N,F,L,B,H,j,V,K;if(M>=A&&M>=b?(I=l,F=d,H=_,K=m,l>=0?(g=c,w=h,R=u,N=p,L=v,B=f,j=S,V=T):(g=h,w=c,R=p,N=u,L=f,B=v,j=T,V=S)):A>=b?(I=c,F=u,H=v,K=S,c>=0?(g=h,w=l,R=p,N=d,L=f,B=_,j=T,V=m):(g=l,w=h,R=d,N=p,L=_,B=f,j=m,V=T)):(I=h,F=p,H=f,K=T,h>=0?(g=l,w=c,R=d,N=u,L=_,B=v,j=m,V=S):(g=c,w=l,R=u,N=d,L=v,B=_,j=S,V=m)),I===0)return null;let W=g/I,Z=w/I,ve=1/I,ye=R-W*F,et=N-Z*F,Y=L-W*H,me=B-Z*H,be=j-W*K,Ne=V-Z*K,ge=be*me-Ne*Y,$e=ye*Ne-et*be,Ht=Y*et-me*ye;if(s){if(ge<0||$e<0||Ht<0)return null}else if((ge<0||$e<0||Ht<0)&&(ge>0||$e>0||Ht>0))return null;let Ue=ge+$e+Ht;if(Ue===0)return null;let gt=ve*(ge*F+$e*H+Ht*K);return(Ue>0?gt<0:gt>0)?null:this.at(gt/Ue,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ti=class extends Gs{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ms,this.combine=Dc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},km=new yt,vr=new gc,kl=new zs,zm=new z,zl=new z,Gl=new z,Vl=new z,Gm=new z,Vm=new z,Hm=new z,Hl=new Ye,Wl=new Ye,Xl=new Ye,_d=new St,$l=new St,Wm=new z,ql=new z,_t=class extends gn{constructor(e=new Cn,n=new ti){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=n,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,n){return super.copy(e,n),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let n=this.geometry.morphAttributes,i=Object.keys(n);if(i.length>0){let s=n[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,n){return this.getVertexAttribute("position",e,n)}getVertexAttribute(e,n,i){let s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;i.fromBufferAttribute(r,n);let l=this.morphTargetInfluences;if(a&&l){$l.setScalar(0);for(let c=0,h=a.length;c<h;c++){let d=l[c];d!==0&&(_d.fromBufferAttribute(a[c],n),o?$l.addScaledVector(_d,d):$l.addScaledVector(_d.sub(i),d))}i.add($l)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,n){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),kl.copy(i.boundingSphere),kl.applyMatrix4(r),vr.copy(e.ray).recast(e.near),!(kl.containsPoint(vr.origin)===!1&&(vr.intersectSphere(kl,zm)===null||vr.origin.distanceToSquared(zm)>(e.far-e.near)**2))&&(km.copy(r).invert(),vr.copy(e.ray).applyMatrix4(km),!(i.boundingBox!==null&&vr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,n,vr)))}_computeIntersections(e,n,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,v=u.length;_<v;_++){let f=u[_],m=a[f.materialIndex],S=Math.max(f.start,p.start),T=Math.min(o.count,Math.min(f.start+f.count,p.start+p.count));for(let M=S,A=T;M<A;M+=3){let b=o.getX(M),g=o.getX(M+1),w=o.getX(M+2);s=Yl(this,m,e,i,c,h,d,b,g,w),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=f.materialIndex,n.push(s))}}else{let _=Math.max(0,p.start),v=Math.min(o.count,p.start+p.count);for(let f=_,m=v;f<m;f+=3){let S=o.getX(f),T=o.getX(f+1),M=o.getX(f+2);s=Yl(this,a,e,i,c,h,d,S,T,M),s&&(s.faceIndex=Math.floor(f/3),n.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,v=u.length;_<v;_++){let f=u[_],m=a[f.materialIndex],S=Math.max(f.start,p.start),T=Math.min(l.count,Math.min(f.start+f.count,p.start+p.count));for(let M=S,A=T;M<A;M+=3){let b=M,g=M+1,w=M+2;s=Yl(this,m,e,i,c,h,d,b,g,w),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=f.materialIndex,n.push(s))}}else{let _=Math.max(0,p.start),v=Math.min(l.count,p.start+p.count);for(let f=_,m=v;f<m;f+=3){let S=f,T=f+1,M=f+2;s=Yl(this,a,e,i,c,h,d,S,T,M),s&&(s.faceIndex=Math.floor(f/3),n.push(s))}}}};function Zx(t,e,n,i,s,r,a,o){let l;if(e.side===bn?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===Ys,o),l===null)return null;ql.copy(o),ql.applyMatrix4(t.matrixWorld);let c=n.ray.origin.distanceTo(ql);return c<n.near||c>n.far?null:{distance:c,point:ql.clone(),object:t}}function Yl(t,e,n,i,s,r,a,o,l,c){t.getVertexAttribute("position",o,zl),t.getVertexAttribute("position",l,Gl),t.getVertexAttribute("position",c,Vl);let h=Zx(t,e,n,i,zl,Gl,Vl,Wm);if(h){let d=new z;xo.getBarycoord(Wm,zl,Gl,Vl,d),s&&(t.getVertexAttribute("uv",o,Hl),t.getVertexAttribute("uv",l,Wl),t.getVertexAttribute("uv",c,Xl),h.uv=new Ye().addScaledVector(Hl,d.x).addScaledVector(Wl,d.y).addScaledVector(Xl,d.z)),r&&(t.getVertexAttribute("uv1",o,Hl),t.getVertexAttribute("uv1",l,Wl),t.getVertexAttribute("uv1",c,Xl),h.uv1=new Ye().addScaledVector(Hl,d.x).addScaledVector(Wl,d.y).addScaledVector(Xl,d.z)),a&&(t.getVertexAttribute("normal",o,Gm),t.getVertexAttribute("normal",l,Vm),t.getVertexAttribute("normal",c,Hm),h.normal=new z().addScaledVector(Gm,d.x).addScaledVector(Vm,d.y).addScaledVector(Hm,d.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new z,materialIndex:0};xo.getNormal(zl,Gl,Vl,u.normal),h.face=u,h.barycoord=d}return h}var So=class extends Sn{constructor(e=null,n=1,i=1,s,r,a,o,l,c=Dt,h=Dt,d,u){super(null,a,o,l,c,h,s,r,d,u),this.isDataTexture=!0,this.image={data:e,width:n,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var bo=class extends yi{constructor(e,n,i,s=1){super(e,n,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ra=new yt,Xm=new yt,jl=[],$m=new Vi,Qx=new yt,lo=new _t,co=new zs,wo=class extends _t{constructor(e,n,i){super(e,n),this.isInstancedMesh=!0,this.instanceMatrix=new bo(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Qx)}computeBoundingBox(){let e=this.geometry,n=this.count;this.boundingBox===null&&(this.boundingBox=new Vi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<n;i++)this.getMatrixAt(i,ra),$m.copy(e.boundingBox).applyMatrix4(ra),this.boundingBox.union($m)}computeBoundingSphere(){let e=this.geometry,n=this.count;this.boundingSphere===null&&(this.boundingSphere=new zs),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<n;i++)this.getMatrixAt(i,ra),co.copy(e.boundingSphere).applyMatrix4(ra),this.boundingSphere.union(co)}copy(e,n){return super.copy(e,n),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,n){return this.instanceColor===null?n.setRGB(1,1,1):n.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,n){return n.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,n){let i=n.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,n){let i=this.matrixWorld,s=this.count;if(lo.geometry=this.geometry,lo.material=this.material,lo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),co.copy(this.boundingSphere),co.applyMatrix4(i),e.ray.intersectsSphere(co)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ra),Xm.multiplyMatrices(i,ra),lo.matrixWorld=Xm,lo.raycast(e,jl);for(let a=0,o=jl.length;a<o;a++){let l=jl[a];l.instanceId=r,l.object=this,n.push(l)}jl.length=0}}setColorAt(e,n){return this.instanceColor===null&&(this.instanceColor=new bo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),n.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,n){return n.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,n){let i=n.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new So(new Float32Array(s*this.count),s,this.count,Bc,Hn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},xr=new zs,ey=new Ye(.5,.5),Jl=new z,Vs=class{constructor(e=new xi,n=new xi,i=new xi,s=new xi,r=new xi,a=new xi){this.planes=[e,n,i,s,r,a]}set(e,n,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(n),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let n=this.planes;for(let i=0;i<6;i++)n[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,n=Qn,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],p=r[7],_=r[8],v=r[9],f=r[10],m=r[11],S=r[12],T=r[13],M=r[14],A=r[15];if(s[0].setComponents(c-a,p-h,m-_,A-S).normalize(),s[1].setComponents(c+a,p+h,m+_,A+S).normalize(),s[2].setComponents(c+o,p+d,m+v,A+T).normalize(),s[3].setComponents(c-o,p-d,m-v,A-T).normalize(),i)s[4].setComponents(l,u,f,M).normalize(),s[5].setComponents(c-l,p-u,m-f,A-M).normalize();else if(s[4].setComponents(c-l,p-u,m-f,A-M).normalize(),n===Qn)s[5].setComponents(c+l,p+u,m+f,A+M).normalize();else if(n===da)s[5].setComponents(l,u,f,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+n);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),xr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let n=e.geometry;n.boundingSphere===null&&n.computeBoundingSphere(),xr.copy(n.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(xr)}intersectsSprite(e){xr.center.set(0,0,0);let n=ey.distanceTo(e.center);return xr.radius=.7071067811865476+n,xr.applyMatrix4(e.matrixWorld),this.intersectsSphere(xr)}intersectsSphere(e){let n=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(n[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let n=this.planes;for(let i=0;i<6;i++){let s=n[i];if(Jl.x=s.normal.x>0?e.max.x:e.min.x,Jl.y=s.normal.y>0?e.max.y:e.min.y,Jl.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Jl)<0)return!1}return!0}containsPoint(e){let n=this.planes;for(let i=0;i<6;i++)if(n[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},qm=new yt,_c=class t{constructor(){this.coordinateSystem=Qn,this._frustums=[],this._count=0}setFromArrayCamera(e){let n=e.cameras,i=this._frustums;for(let s=0;s<n.length;s++){let r=n[s];qm.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new Vs),i[s].setFromProjectionMatrix(qm,r.coordinateSystem,r.reversedDepth)}return this._count=n.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsBox(e))return!0;return!1}containsPoint(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let n=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)n[s]===void 0&&(n[s]=new Vs),n[s].copy(i[s]);return this._count=e._count,this}clone(){return new t().copy(this)}};var Ao=class extends Sn{constructor(e=[],n=vs,i,s,r,a,o,l,c,h){super(e,n,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Eo=class extends Sn{constructor(e,n,i,s,r,a,o,l,c){super(e,n,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var gs=class extends Sn{constructor(e,n,i=Si,s,r,a,o=Dt,l=Dt,c,h=ki,d=1){if(h!==ki&&h!==Xi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:n,depth:d};super(u,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new pa(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let n=super.toJSON(e);return n.compareFunction=this.compareFunction,n}},To=class extends gs{constructor(e,n=Si,i=vs,s,r,a=Dt,o=Dt,l,c=ki){let h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,n,i,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ro=class extends Sn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Mi=class t extends Cn{constructor(e=1,n=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:n,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],d=[],u=0,p=0;_("z","y","x",-1,-1,i,n,e,a,r,0),_("z","y","x",1,-1,i,n,-e,a,r,1),_("x","z","y",1,1,e,i,n,s,a,2),_("x","z","y",1,-1,e,i,-n,s,a,3),_("x","y","z",1,-1,e,n,i,s,r,4),_("x","y","z",-1,-1,e,n,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new mt(c,3)),this.setAttribute("normal",new mt(h,3)),this.setAttribute("uv",new mt(d,2));function _(v,f,m,S,T,M,A,b,g,w,I){let R=M/g,N=A/w,F=M/2,L=A/2,B=b/2,H=g+1,j=w+1,V=0,K=0,W=new z;for(let Z=0;Z<j;Z++){let ve=Z*N-L;for(let ye=0;ye<H;ye++){let et=ye*R-F;W[v]=et*S,W[f]=ve*T,W[m]=B,c.push(W.x,W.y,W.z),W[v]=0,W[f]=0,W[m]=b>0?1:-1,h.push(W.x,W.y,W.z),d.push(ye/g),d.push(1-Z/w),V+=1}}for(let Z=0;Z<w;Z++)for(let ve=0;ve<g;ve++){let ye=u+ve+H*Z,et=u+ve+H*(Z+1),Y=u+(ve+1)+H*(Z+1),me=u+(ve+1)+H*Z;l.push(ye,et,me),l.push(et,Y,me),K+=6}o.addGroup(p,K,I),p+=K,u+=V}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},Hs=class t extends Cn{constructor(e=1,n=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:n,capSegments:i,radialSegments:s,heightSegments:r},n=Math.max(0,n),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=n/2,d=Math.PI/2*e,u=n,p=2*d+u,_=i*2+r,v=s+1,f=new z,m=new z;for(let S=0;S<=_;S++){let T=0,M=0,A=0,b=0;if(S<=i){let I=S/i,R=I*Math.PI/2;M=-h-e*Math.cos(R),A=e*Math.sin(R),b=-e*Math.cos(R),T=I*d}else if(S<=i+r){let I=(S-i)/r;M=-h+I*n,A=e,b=0,T=d+I*u}else{let I=(S-i-r)/i,R=I*Math.PI/2;M=h+e*Math.sin(R),A=e*Math.cos(R),b=e*Math.sin(R),T=d+u+I*d}let g=Math.max(0,Math.min(1,T/p)),w=0;S===0?w=-.5/s:S===_&&(w=.5/s);for(let I=0;I<=s;I++){let R=I/s,N=R*Math.PI*2,F=Math.sin(N),L=Math.cos(N);m.x=-A*L,m.y=M,m.z=A*F,o.push(m.x,m.y,m.z),f.set(-A*L,b,A*F),f.normalize(),l.push(f.x,f.y,f.z),c.push(R+w,g)}if(S>0){let I=(S-1)*v;for(let R=0;R<s;R++){let N=I+R,F=I+R+1,L=S*v+R,B=S*v+R+1;a.push(N,F,L),a.push(F,B,L)}}}this.setIndex(a),this.setAttribute("position",new mt(o,3)),this.setAttribute("normal",new mt(l,3)),this.setAttribute("uv",new mt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},ga=class t extends Cn{constructor(e=1,n=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:n,thetaStart:i,thetaLength:s},n=Math.max(3,n);let r=[],a=[],o=[],l=[],c=new z,h=new Ye;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,u=3;d<=n;d++,u+=3){let p=i+d/n*s;c.x=e*Math.cos(p),c.y=e*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[u]/e+1)/2,h.y=(a[u+1]/e+1)/2,l.push(h.x,h.y)}for(let d=1;d<=n;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new mt(a,3)),this.setAttribute("normal",new mt(o,3)),this.setAttribute("uv",new mt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.segments,e.thetaStart,e.thetaLength)}},_a=class t extends Cn{constructor(e=1,n=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:n,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],u=[],p=[],_=0,v=[],f=i/2,m=0;S(),a===!1&&(e>0&&T(!0),n>0&&T(!1)),this.setIndex(h),this.setAttribute("position",new mt(d,3)),this.setAttribute("normal",new mt(u,3)),this.setAttribute("uv",new mt(p,2));function S(){let M=new z,A=new z,b=0,g=(n-e)/i;for(let w=0;w<=r;w++){let I=[],R=w/r,N=R*(n-e)+e;for(let F=0;F<=s;F++){let L=F/s,B=L*l+o,H=Math.sin(B),j=Math.cos(B);A.x=N*H,A.y=-R*i+f,A.z=N*j,d.push(A.x,A.y,A.z),M.set(H,g,j).normalize(),u.push(M.x,M.y,M.z),p.push(L,1-R),I.push(_++)}v.push(I)}for(let w=0;w<s;w++)for(let I=0;I<r;I++){let R=v[I][w],N=v[I+1][w],F=v[I+1][w+1],L=v[I][w+1];(e>0||I!==0)&&(h.push(R,N,L),b+=3),(n>0||I!==r-1)&&(h.push(N,F,L),b+=3)}c.addGroup(m,b,0),m+=b}function T(M){let A=_,b=new Ye,g=new z,w=0,I=M===!0?e:n,R=M===!0?1:-1;for(let F=1;F<=s;F++)d.push(0,f*R,0),u.push(0,R,0),p.push(.5,.5),_++;let N=_;for(let F=0;F<=s;F++){let B=F/s*l+o,H=Math.cos(B),j=Math.sin(B);g.x=I*j,g.y=f*R,g.z=I*H,d.push(g.x,g.y,g.z),u.push(0,R,0),b.x=H*.5+.5,b.y=j*.5*R+.5,p.push(b.x,b.y),_++}for(let F=0;F<s;F++){let L=A+F,B=N+F;M===!0?h.push(B,B+1,L):h.push(B+1,B,L),w+=3}c.addGroup(m,w,M===!0?1:2),m+=w}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var _s=class t extends Cn{constructor(e=1,n=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:n,widthSegments:i,heightSegments:s};let r=e/2,a=n/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,d=e/o,u=n/l,p=[],_=[],v=[],f=[];for(let m=0;m<h;m++){let S=m*u-a;for(let T=0;T<c;T++){let M=T*d-r;_.push(M,-S,0),v.push(0,0,1),f.push(T/o),f.push(1-m/l)}}for(let m=0;m<l;m++)for(let S=0;S<o;S++){let T=S+c*m,M=S+c*(m+1),A=S+1+c*(m+1),b=S+1+c*m;p.push(T,M,b),p.push(M,A,b)}this.setIndex(p),this.setAttribute("position",new mt(_,3)),this.setAttribute("normal",new mt(v,3)),this.setAttribute("uv",new mt(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.width,e.height,e.widthSegments,e.heightSegments)}},Co=class t extends Cn{constructor(e=.5,n=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:n,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],h=[],d=e,u=(n-e)/s,p=new z,_=new Ye;for(let v=0;v<=s;v++){for(let f=0;f<=i;f++){let m=r+f/i*a;p.x=d*Math.cos(m),p.y=d*Math.sin(m),l.push(p.x,p.y,p.z),c.push(0,0,1),_.x=(p.x/n+1)/2,_.y=(p.y/n+1)/2,h.push(_.x,_.y)}d+=u}for(let v=0;v<s;v++){let f=v*(i+1);for(let m=0;m<i;m++){let S=m+f,T=S,M=S+i+1,A=S+i+2,b=S+1;o.push(T,M,b),o.push(M,A,b)}}this.setIndex(o),this.setAttribute("position",new mt(l,3)),this.setAttribute("normal",new mt(c,3)),this.setAttribute("uv",new mt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var Ws=class t extends Cn{constructor(e=1,n=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:n,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},n=Math.max(3,Math.floor(n)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],d=new z,u=new z,p=[],_=[],v=[],f=[];for(let m=0;m<=i;m++){let S=[],T=m/i,M=a+T*o,A=e*Math.cos(M),b=Math.sqrt(e*e-A*A),g=0;m===0&&a===0?g=.5/n:m===i&&l===Math.PI&&(g=-.5/n);for(let w=0;w<=n;w++){let I=w/n,R=s+I*r;d.x=-b*Math.cos(R),d.y=A,d.z=b*Math.sin(R),_.push(d.x,d.y,d.z),u.copy(d).normalize(),v.push(u.x,u.y,u.z),f.push(I+g,1-T),S.push(c++)}h.push(S)}for(let m=0;m<i;m++)for(let S=0;S<n;S++){let T=h[m][S+1],M=h[m][S],A=h[m+1][S],b=h[m+1][S+1];(m!==0||a>0)&&p.push(T,M,b),(m!==i-1||l<Math.PI)&&p.push(M,A,b)}this.setIndex(p),this.setAttribute("position",new mt(_,3)),this.setAttribute("normal",new mt(v,3)),this.setAttribute("uv",new mt(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Io=class t extends Cn{constructor(e=1,n=.4,i=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:n,radialSegments:i,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),s=Math.floor(s);let l=[],c=[],h=[],d=[],u=new z,p=new z,_=new z;for(let v=0;v<=i;v++){let f=a+v/i*o;for(let m=0;m<=s;m++){let S=m/s*r;p.x=(e+n*Math.cos(f))*Math.cos(S),p.y=(e+n*Math.cos(f))*Math.sin(S),p.z=n*Math.sin(f),c.push(p.x,p.y,p.z),u.x=e*Math.cos(S),u.y=e*Math.sin(S),_.subVectors(p,u).normalize(),h.push(_.x,_.y,_.z),d.push(m/s),d.push(v/i)}}for(let v=1;v<=i;v++)for(let f=1;f<=s;f++){let m=(s+1)*v+f-1,S=(s+1)*(v-1)+f-1,T=(s+1)*(v-1)+f,M=(s+1)*v+f;l.push(m,S,M),l.push(S,T,M)}this.setIndex(l),this.setAttribute("position",new mt(c,3)),this.setAttribute("normal",new mt(h,3)),this.setAttribute("uv",new mt(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function wr(t){let e={};for(let n in t){e[n]={};for(let i in t[n]){let s=t[n][i];if(Ym(s))s.isRenderTargetTexture?(Ge("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[n][i]=null):e[n][i]=s.clone();else if(Array.isArray(s))if(Ym(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[n][i]=r}else e[n][i]=s.slice();else e[n][i]=s}}return e}function _n(t){let e={};for(let n=0;n<t.length;n++){let i=wr(t[n]);for(let s in i)e[s]=i[s]}return e}function Ym(t){return t&&(t.isColor||t.isMatrix3||t.isMatrix4||t.isVector2||t.isVector3||t.isVector4||t.isTexture||t.isQuaternion)}function ty(t){let e=[];for(let n=0;n<t.length;n++)e.push(t[n].clone());return e}function Qd(t){let e=t.getRenderTarget();return e===null?t.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:it.workingColorSpace}var k0={clone:wr,merge:_n},ny=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,iy=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Hi=class extends Gs{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ny,this.fragmentShader=iy,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=wr(e.uniforms),this.uniformsGroups=ty(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let n=super.toJSON(e);n.glslVersion=this.glslVersion,n.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?n.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?n.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?n.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?n.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?n.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?n.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?n.uniforms[s]={type:"m4",value:a.toArray()}:n.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(n.defines=this.defines),n.vertexShader=this.vertexShader,n.fragmentShader=this.fragmentShader,n.lights=this.lights,n.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(n.extensions=i),n}fromJSON(e,n){if(super.fromJSON(e,n),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=n[s.value]||null;break;case"c":this.uniforms[i].value=new je().setHex(s.value);break;case"v2":this.uniforms[i].value=new Ye().fromArray(s.value);break;case"v3":this.uniforms[i].value=new z().fromArray(s.value);break;case"v4":this.uniforms[i].value=new St().fromArray(s.value);break;case"m3":this.uniforms[i].value=new He().fromArray(s.value);break;case"m4":this.uniforms[i].value=new yt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},vc=class extends Hi{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var va=class extends Gs{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new je(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=vh,this.normalScale=new Ye(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ms,this.combine=Dc,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},xc=class extends Gs{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=A0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},yc=class extends Gs{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function aa(t,e){return!t||t.constructor===e?t:typeof e.BYTES_PER_ELEMENT=="number"?new e(t):Array.prototype.slice.call(t)}function Kl(t){return t!==void 0&&t.inTangents!==void 0&&t.outTangents!==void 0}var Xs=class{constructor(e,n,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new n.constructor(i),this.sampleValues=n,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let n=this.parameterPositions,i=this._cachedIndex,s=n[i],r=n[i-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=n.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=n[++i],e<s)break t}a=n.length;break n}if(!(e>=r)){let o=n[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=n[--i-1],e>=r)break t}a=i,i=0;break n}break e}for(;i<a;){let o=i+a>>>1;e<n[o]?a=o:i=o+1}if(s=n[i],r=n[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=n.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let n=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)n[a]=i[r+a];return n}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Mc=class extends Xs{constructor(e,n,i,s){super(e,n,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:yd,endingEnd:yd}}intervalChanged_(e,n,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Md:r=e,o=2*n-i;break;case Sd:r=s.length-2,o=n+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Md:a=e,l=2*i-n;break;case Sd:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=n}let c=(i-n)*.5,h=this.valueSize;this._weightPrev=c/(n-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,p=this._weightNext,_=(i-n)/(s-n),v=_*_,f=v*_,m=-u*f+2*u*v-u*_,S=(1+u)*f+(-1.5-2*u)*v+(-.5+u)*_+1,T=(-1-p)*f+(1.5+p)*v+.5*_,M=p*f-p*v;for(let A=0;A!==o;++A)r[A]=m*a[h+A]+S*a[c+A]+T*a[l+A]+M*a[d+A];return r}},Sc=class extends Xs{constructor(e,n,i,s){super(e,n,i,s)}interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-n)/(s-n),d=1-h;for(let u=0;u!==o;++u)r[u]=a[c+u]*d+a[l+u]*h;return r}},bc=class extends Xs{constructor(e,n,i,s){super(e,n,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},wc=class extends Xs{interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,d=this.outTangents;if(!h||!d){let _=(i-n)/(s-n),v=1-_;for(let f=0;f!==o;++f)r[f]=a[c+f]*v+a[l+f]*_;return r}let u=o*2,p=e-1;for(let _=0;_!==o;++_){let v=a[c+_],f=a[l+_],m=p*u+_*2,S=d[m],T=d[m+1],M=e*u+_*2,A=h[M],b=h[M+1],g=ry(i,n,S,A,s);r[_]=z0(g,v,T,b,f)}return r}};function z0(t,e,n,i,s){let r=1-t;return r*r*r*e+3*r*r*t*n+3*r*t*t*i+t*t*t*s}function sy(t,e,n,i,s){let r=1-t;return 3*r*r*(n-e)+6*r*t*(i-n)+3*t*t*(s-i)}function ry(t,e,n,i,s){let r=(t-e)/(s-e);for(let a=0;a<8;a++){let o=z0(r,e,n,i,s)-t;if(Math.abs(o)<1e-10)break;let l=sy(r,e,n,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Vn=class{constructor(e,n,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(n===void 0||n.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=aa(n,this.TimeBufferType),this.values=aa(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let n=e.constructor,i;if(n.toJSON!==this.toJSON)i=n.toJSON(e);else{i={name:e.name,times:aa(e.times,Array),values:aa(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),Kl(e.settings)&&(i.settings={inTangents:aa(e.settings.inTangents,Array),outTangents:aa(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new bc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Sc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Mc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let n=new wc(this.times,this.values,this.getValueSize(),e);return this.settings&&(n.inTangents=this.settings.inTangents,n.outTangents=this.settings.outTangents),n}setInterpolation(e){let n;switch(e){case ho:n=this.InterpolantFactoryMethodDiscrete;break;case uc:n=this.InterpolantFactoryMethodLinear;break;case tc:n=this.InterpolantFactoryMethodSmooth;break;case xd:n=this.InterpolantFactoryMethodBezier;break}if(n===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Ge("KeyframeTrack:",i),this}return this.createInterpolant=n,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ho;case this.InterpolantFactoryMethodLinear:return uc;case this.InterpolantFactoryMethodSmooth:return tc;case this.InterpolantFactoryMethodBezier:return xd}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let n=this.times;for(let i=0,s=n.length;i!==s;++i)n[i]+=e;Kl(this.settings)&&(jm(this.settings.inTangents,e),jm(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let n=this.times;for(let i=0,s=n.length;i!==s;++i)n[i]*=e;Kl(this.settings)&&(Jm(this.settings.inTangents,e),Jm(this.settings.outTangents,e))}return this}trim(e,n){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>n;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,n=this.getValueSize();n-Math.floor(n)!==0&&(ke("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(ke("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){ke("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){ke("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&Px(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){ke("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),n=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===tc,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let d=o*i,u=d-i,p=d+i;for(let _=0;_!==i;++_){let v=n[d+_];if(v!==n[u+_]||v!==n[p+_]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let d=o*i,u=a*i;for(let p=0;p!==i;++p)n[u+p]=n[d+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)n[l+c]=n[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=n.slice(0,a*i)):(this.times=e,this.values=n),this}clone(){let e=this.times.slice(),n=this.values.slice(),i=this.constructor,s=new i(this.name,e,n);return s.createInterpolant=this.createInterpolant,Kl(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function jm(t,e){for(let n=0,i=t.length;n!==i;n+=2)t[n]+=e}function Jm(t,e){for(let n=0,i=t.length;n!==i;n+=2)t[n]*=e}Vn.prototype.ValueTypeName="";Vn.prototype.TimeBufferType=Float32Array;Vn.prototype.ValueBufferType=Float32Array;Vn.prototype.DefaultInterpolation=uc;var $s=class extends Vn{constructor(e,n,i){super(e,n,i)}};$s.prototype.ValueTypeName="bool";$s.prototype.ValueBufferType=Array;$s.prototype.DefaultInterpolation=ho;$s.prototype.InterpolantFactoryMethodLinear=void 0;$s.prototype.InterpolantFactoryMethodSmooth=void 0;var Ac=class extends Vn{constructor(e,n,i,s){super(e,n,i,s)}};Ac.prototype.ValueTypeName="color";var Ec=class extends Vn{constructor(e,n,i,s){super(e,n,i,s)}};Ec.prototype.ValueTypeName="number";var Tc=class extends Xs{constructor(e,n,i,s){super(e,n,i,s)}interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-n)/(s-n),c=e*o;for(let h=c+o;c!==h;c+=4)Gi.slerpFlat(r,0,a,c-o,a,c,l);return r}},Po=class extends Vn{constructor(e,n,i,s){super(e,n,i,s)}InterpolantFactoryMethodLinear(e){return new Tc(this.times,this.values,this.getValueSize(),e)}};Po.prototype.ValueTypeName="quaternion";Po.prototype.InterpolantFactoryMethodSmooth=void 0;var qs=class extends Vn{constructor(e,n,i){super(e,n,i)}};qs.prototype.ValueTypeName="string";qs.prototype.ValueBufferType=Array;qs.prototype.DefaultInterpolation=ho;qs.prototype.InterpolantFactoryMethodLinear=void 0;qs.prototype.InterpolantFactoryMethodSmooth=void 0;var Rc=class extends Vn{constructor(e,n,i,s){super(e,n,i,s)}};Rc.prototype.ValueTypeName="vector";var Cc=class{constructor(e,n,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=n,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let p=c[d],_=c[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},G0=new Cc,Ic=class{constructor(e){this.manager=e!==void 0?e:G0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,n){let i=this;return new Promise(function(s,r){i.load(e,s,n,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Ic.DEFAULT_MATERIAL_NAME="__DEFAULT";var Lo=class extends gn{static registerNode(e){this.prototype._lightNode=e}constructor(e,n=1){super(),this.isLight=!0,this.type="Light",this.color=new je(e),this.intensity=n}copy(e,n){return super.copy(e,n),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let n=super.toJSON(e);return n.object.color=this.color.getHex(),n.object.intensity=this.intensity,n}},Do=class extends Lo{constructor(e,n,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(gn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new je(n)}copy(e,n){return super.copy(e,n),this.groundColor.copy(e.groundColor),this}toJSON(e){let n=super.toJSON(e);return n.object.groundColor=this.groundColor.getHex(),n}},vd=new yt,Km=new z,Zm=new z,Pc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ye(512,512),this.mapType=Pn,this.map=null,this.mapPass=null,this.matrix=new yt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Vs,this._frameExtents=new Ye(1,1),this._viewportCount=1,this._viewports=[new St(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let n=this.camera;Km.setFromMatrixPosition(e.matrixWorld),n.position.copy(Km),Zm.setFromMatrixPosition(e.target.matrixWorld),n.lookAt(Zm),n.updateMatrixWorld(),this._updateMatrix(n,this.matrix,this._frustum)}_updateMatrix(e,n,i,s){vd.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(vd,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===da||e.reversedDepth?n.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):n.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),n.multiply(vd)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Zl=new z,Ql=new Gi,Ui=new z,No=class extends gn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new yt,this.projectionMatrix=new yt,this.projectionMatrixInverse=new yt,this.coordinateSystem=Qn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,n){return super.copy(e,n),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Zl,Ql,Ui),Ui.x===1&&Ui.y===1&&Ui.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Zl,Ql,Ui.set(1,1,1)).invert()}updateWorldMatrix(e,n,i=!1){let s=super.updateWorldMatrix(e,n,i);return this.matrixWorld.decompose(Zl,Ql,Ui),Ui.x===1&&Ui.y===1&&Ui.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Zl,Ql,Ui.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},ks=new z,Qm=new Ye,e0=new Ye,yn=class extends No{constructor(e=50,n=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=n,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,n){return super.copy(e,n),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let n=.5*this.getFilmHeight()/e;this.fov=dc*2*Math.atan(n),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ju*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return dc*2*Math.atan(Math.tan(ju*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,n,i){ks.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ks.x,ks.y).multiplyScalar(-e/ks.z),ks.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(ks.x,ks.y).multiplyScalar(-e/ks.z)}getViewSize(e,n){return this.getViewBounds(e,Qm,e0),n.subVectors(e0,Qm)}setViewOffset(e,n,i,s,r,a){this.aspect=e/n,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=n,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,n=e*Math.tan(ju*.5*this.fov)/this.zoom,i=2*n,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,n-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,n,n-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let n=super.toJSON(e);return n.object.fov=this.fov,n.object.zoom=this.zoom,n.object.near=this.near,n.object.far=this.far,n.object.focus=this.focus,n.object.aspect=this.aspect,this.view!==null&&(n.object.view=Object.assign({},this.view)),n.object.filmGauge=this.filmGauge,n.object.filmOffset=this.filmOffset,n}};var Fo=class extends No{constructor(e=-1,n=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=n,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,n){return super.copy(e,n),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,n,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=n,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),n=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+n,l=s-n;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let n=super.toJSON(e);return n.object.zoom=this.zoom,n.object.left=this.left,n.object.right=this.right,n.object.top=this.top,n.object.bottom=this.bottom,n.object.near=this.near,n.object.far=this.far,this.view!==null&&(n.object.view=Object.assign({},this.view)),n}},bd=class extends Pc{constructor(){super(new Fo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Uo=class extends Lo{constructor(e,n){super(e,n),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(gn.DEFAULT_UP),this.updateMatrix(),this.target=new gn,this.shadow=new bd}dispose(){super.dispose(),this.shadow.dispose()}copy(e,n){return super.copy(e,n),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let n=super.toJSON(e);return n.object.shadow=this.shadow.toJSON(),n.object.target=this.target.uuid,n}};var oa=-90,la=1,xa=class extends gn{constructor(e,n,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new yn(oa,la,e,n);s.layers=this.layers,this.add(s);let r=new yn(oa,la,e,n);r.layers=this.layers,this.add(r);let a=new yn(oa,la,e,n);a.layers=this.layers,this.add(a);let o=new yn(oa,la,e,n);o.layers=this.layers,this.add(o);let l=new yn(oa,la,e,n);l.layers=this.layers,this.add(l);let c=new yn(oa,la,e,n);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,n=this.children.concat(),[i,s,r,a,o,l]=n;for(let c of n)this.remove(c);if(e===Qn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===da)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of n)this.add(c),c.updateMatrixWorld()}update(e,n){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;let v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let f=!1;e.isWebGLRenderer===!0?f=e.state.buffers.depth.getReversed():f=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,r),e.setRenderTarget(i,1,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,a),e.setRenderTarget(i,2,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,o),e.setRenderTarget(i,3,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,l),e.setRenderTarget(i,4,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,c),i.texture.mipmapsAutoUpdate=v,e.setRenderTarget(i,5,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,h),e.setRenderTarget(d,u,p),e.xr.enabled=_,i.texture.needsPMREMUpdate=!0}},Lc=class extends yn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var ef="\\[\\]\\.:\\/",ay=new RegExp("["+ef+"]","g"),tf="[^"+ef+"]",oy="[^"+ef.replace("\\.","")+"]",ly=/((?:WC+[\/:])*)/.source.replace("WC",tf),cy=/(WCOD+)?/.source.replace("WCOD",oy),hy=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",tf),uy=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",tf),dy=new RegExp("^"+ly+cy+hy+uy+"$"),fy=["material","materials","bones","map"],ec=["__proto__","constructor","prototype"],wd=class{constructor(e,n,i){let s=i||wt.parseTrackName(n);this._targetGroup=e,this._bindings=e.subscribe_(n,s)}getValue(e,n){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,n)}setValue(e,n){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,n)}bind(){let e=this._bindings;for(let n=this._targetGroup.nCachedObjects_,i=e.length;n!==i;++n)e[n].bind()}unbind(){let e=this._bindings;for(let n=this._targetGroup.nCachedObjects_,i=e.length;n!==i;++n)e[n].unbind()}},wt=class t{constructor(e,n,i){this.path=n,this.parsedPath=i||t.parseTrackName(n),this.node=t.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,n,i){return e&&e.isAnimationObjectGroup?new t.Composite(e,n,i):new t(e,n,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(ay,"")}static parseTrackName(e){let n=dy.exec(e);if(n===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:n[2],objectName:n[3],objectIndex:n[4],propertyName:n[5],propertyIndex:n[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);fy.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,n){if(n===void 0||n===""||n==="."||n===-1||n===e.name||n===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(n);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===n||o.uuid===n)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,n){e[n]=this.targetObject[this.propertyName]}_getValue_array(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[n++]=i[s]}_getValue_arrayElement(e,n){e[n]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,n){this.resolvedProperty.toArray(e,n)}_setValue_direct(e,n){this.targetObject[this.propertyName]=e[n]}_setValue_direct_setNeedsUpdate(e,n){this.targetObject[this.propertyName]=e[n],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,n){this.targetObject[this.propertyName]=e[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[n++]}_setValue_array_setNeedsUpdate(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[n++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[n++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,n){this.resolvedProperty[this.propertyIndex]=e[n]}_setValue_arrayElement_setNeedsUpdate(e,n){this.resolvedProperty[this.propertyIndex]=e[n],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,n){this.resolvedProperty[this.propertyIndex]=e[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,n){this.resolvedProperty.fromArray(e,n)}_setValue_fromArray_setNeedsUpdate(e,n){this.resolvedProperty.fromArray(e,n),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,n){this.resolvedProperty.fromArray(e,n),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,n){this.bind(),this.getValue(e,n)}_setValue_unbound(e,n){this.bind(),this.setValue(e,n)}bind(){let e=this.node,n=this.parsedPath,i=n.objectName,s=n.propertyName,r=n.propertyIndex;if(e||(e=t.findNode(this.rootNode,n.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ge("PropertyBinding: No target node found for track: "+this.path+".");return}if(ec.includes(i)||ec.includes(n.objectIndex)||ec.includes(s)||ec.includes(r)){ke("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let c=n.objectIndex;switch(i){case"materials":if(!e.material){ke("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ke("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ke("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ke("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ke("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){ke("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){ke("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=n.nodeName;ke("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){ke("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ke("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(a[r]===void 0){ke("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};wt.Composite=wd;wt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};wt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};wt.prototype.GetterByBindingType=[wt.prototype._getValue_direct,wt.prototype._getValue_array,wt.prototype._getValue_arrayElement,wt.prototype._getValue_toArray];wt.prototype.SetterByBindingTypeAndVersioning=[[wt.prototype._setValue_direct,wt.prototype._setValue_direct_setNeedsUpdate,wt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[wt.prototype._setValue_array,wt.prototype._setValue_array_setNeedsUpdate,wt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[wt.prototype._setValue_arrayElement,wt.prototype._setValue_arrayElement_setNeedsUpdate,wt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[wt.prototype._setValue_fromArray,wt.prototype._setValue_fromArray_setNeedsUpdate,wt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var nE=new Float32Array(1);var Ad=class{static{this.prototype.isMatrix2=!0}constructor(e,n,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,n,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,n=0){for(let i=0;i<4;i++)this.elements[i]=e[i+n];return this}set(e,n,i,s){let r=this.elements;return r[0]=e,r[2]=n,r[1]=i,r[3]=s,this}};function nf(t,e,n,i){let s=py(i);switch(n){case Xd:return t*e;case Bc:return t*e/s.components*s.byteLength;case kc:return t*e/s.components*s.byteLength;case Js:return t*e*2/s.components*s.byteLength;case zc:return t*e*2/s.components*s.byteLength;case $d:return t*e*3/s.components*s.byteLength;case wi:return t*e*4/s.components*s.byteLength;case Gc:return t*e*4/s.components*s.byteLength;case zo:case Go:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*8;case Vo:case Ho:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case Hc:case Xc:return Math.max(t,16)*Math.max(e,8)/4;case Vc:case Wc:return Math.max(t,8)*Math.max(e,8)/2;case $c:case qc:case jc:case Jc:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*8;case Yc:case Wo:case Kc:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case Zc:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case Qc:return Math.floor((t+4)/5)*Math.floor((e+3)/4)*16;case eh:return Math.floor((t+4)/5)*Math.floor((e+4)/5)*16;case th:return Math.floor((t+5)/6)*Math.floor((e+4)/5)*16;case nh:return Math.floor((t+5)/6)*Math.floor((e+5)/6)*16;case ih:return Math.floor((t+7)/8)*Math.floor((e+4)/5)*16;case sh:return Math.floor((t+7)/8)*Math.floor((e+5)/6)*16;case rh:return Math.floor((t+7)/8)*Math.floor((e+7)/8)*16;case ah:return Math.floor((t+9)/10)*Math.floor((e+4)/5)*16;case oh:return Math.floor((t+9)/10)*Math.floor((e+5)/6)*16;case lh:return Math.floor((t+9)/10)*Math.floor((e+7)/8)*16;case ch:return Math.floor((t+9)/10)*Math.floor((e+9)/10)*16;case hh:return Math.floor((t+11)/12)*Math.floor((e+9)/10)*16;case uh:return Math.floor((t+11)/12)*Math.floor((e+11)/12)*16;case dh:case fh:case ph:return Math.ceil(t/4)*Math.ceil(e/4)*16;case mh:case gh:return Math.ceil(t/4)*Math.ceil(e/4)*8;case Xo:case _h:return Math.ceil(t/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${n} format.`)}function py(t){switch(t){case Pn:case Gd:return{byteLength:1,components:1};case Sa:case Vd:case bi:return{byteLength:2,components:1};case Uc:case Oc:return{byteLength:2,components:4};case Si:case Fc:case Hn:return{byteLength:4,components:1};case Hd:case Wd:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${t}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ge("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function cg(){let t=null,e=!1,n=null,i=null;function s(r,a){i=t.requestAnimationFrame(s),n(r,a)}return{start:function(){e!==!0&&n!==null&&t!==null&&(i=t.requestAnimationFrame(s),e=!0)},stop:function(){t!==null&&t.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){n=r},setContext:function(r){t=r}}}function gy(t){let e=new WeakMap;function n(l,c){let h=l.array,d=l.usage,u=h.byteLength,p=t.createBuffer();t.bindBuffer(c,p),t.bufferData(c,h,d),l.onUploadCallback();let _;if(h instanceof Float32Array)_=t.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)_=t.HALF_FLOAT;else if(h instanceof Uint16Array)_=t.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=t.SHORT;else if(h instanceof Uint32Array)_=t.UNSIGNED_INT;else if(h instanceof Int32Array)_=t.INT;else if(h instanceof Int8Array)_=t.BYTE;else if(h instanceof Uint8Array)_=t.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=t.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:p,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:u}}function i(l,c,h){let d=c.array,u=c.updateRanges;if(t.bindBuffer(h,l),u.length===0)t.bufferSubData(h,0,d);else{u.sort(s);let p=0;for(let _=1;_<u.length;_++){let v=u[p],f=u[_];f.start<=v.start+v.count+1?v.count=Math.max(v.count,f.start+f.count-v.start):(++p,u[p]=f)}u.length=p+1;for(let _=0,v=u.length;_<v;_++){let f=u[_];t.bufferSubData(h,f.start*d.BYTES_PER_ELEMENT,d,f.start,f.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=e.get(l);c&&(t.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let d=e.get(l);(!d||d.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=e.get(l);if(h===void 0)e.set(l,n(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var _y=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,vy=`#ifdef USE_ALPHAHASH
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
#endif`,xy=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,yy=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,My=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Sy=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,by=`#ifdef USE_AOMAP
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
#endif`,wy=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ay=`#ifdef USE_BATCHING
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
#endif`,Ey=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ty=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ry=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Cy=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Iy=`#ifdef USE_IRIDESCENCE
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
#endif`,Py=`#ifdef USE_BUMPMAP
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
#endif`,Ly=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Dy=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ny=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Fy=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Uy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Oy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,By=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,ky=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,zy=`#define PI 3.141592653589793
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
} // validated`,Gy=`vec3 transformedNormal = objectNormal;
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
#endif`,Vy=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Hy=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Wy=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Xy=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,$y="gl_FragColor = linearToOutputTexel( gl_FragColor );",qy=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Yy=`#ifdef USE_ENVMAP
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
#endif`,jy=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Jy=`#ifdef USE_ENVMAP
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
#endif`,Ky=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Zy=`#ifdef USE_ENVMAP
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
#endif`,Qy=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,e2=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,t2=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,n2=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,i2=`#ifdef USE_GRADIENTMAP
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
}`,s2=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,r2=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,a2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,o2=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,l2=`#ifdef USE_ANISOTROPY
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
#endif`,c2=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,h2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,u2=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,d2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,f2=`PhysicalMaterial material;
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
#endif`,p2=`uniform sampler2D dfgLUT;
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
}`,m2=`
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
#endif`,g2=`#if defined( RE_IndirectDiffuse )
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
#endif`,_2=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,v2=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,x2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,y2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,M2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,S2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,b2=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,w2=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,A2=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,E2=`#if defined( USE_POINTS_UV )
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
#endif`,T2=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,R2=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,C2=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,I2=`#if defined( USE_MORPHCOLORS )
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
#endif`,P2=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,L2=`#ifdef USE_MORPHTARGETS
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
#endif`,D2=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,N2=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,F2=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,U2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,O2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,B2=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,k2=`#ifdef USE_NORMALMAP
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
#endif`,z2=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,G2=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,V2=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,H2=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,W2=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,X2=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,$2=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,q2=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Y2=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,j2=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,J2=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,K2=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Z2=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Q2=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,eM=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,tM=`float getShadowMask() {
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
}`,nM=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,iM=`#ifdef USE_SKINNING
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
#endif`,sM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,rM=`#ifdef USE_SKINNING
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
#endif`,aM=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,oM=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,lM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,cM=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,hM=`#ifdef USE_TRANSMISSION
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
#endif`,uM=`#ifdef USE_TRANSMISSION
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
#endif`,dM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,fM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,pM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,mM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,gM=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,_M=`uniform sampler2D t2D;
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
}`,vM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,xM=`uniform float backgroundBlurriness;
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
}`,yM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,MM=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,SM=`#include <common>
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
}`,bM=`#if DEPTH_PACKING == 3200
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
}`,wM=`#define DISTANCE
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
}`,AM=`#define DISTANCE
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
}`,EM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,TM=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,RM=`uniform float scale;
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
}`,CM=`uniform vec3 diffuse;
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
}`,IM=`#include <common>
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
}`,PM=`uniform vec3 diffuse;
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
}`,LM=`#define LAMBERT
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
}`,DM=`#define LAMBERT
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
}`,NM=`#define MATCAP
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
}`,FM=`#define MATCAP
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
}`,UM=`#define NORMAL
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
}`,OM=`#define NORMAL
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
}`,BM=`#define PHONG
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
}`,kM=`#define PHONG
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
}`,zM=`#define STANDARD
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
}`,GM=`#define STANDARD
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
}`,VM=`#define TOON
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
}`,HM=`#define TOON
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
}`,WM=`uniform float size;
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
}`,XM=`uniform vec3 diffuse;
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
}`,$M=`#include <common>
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
}`,qM=`uniform vec3 color;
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
}`,YM=`uniform float rotation;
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
}`,jM=`uniform vec3 diffuse;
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
}`,Ke={alphahash_fragment:_y,alphahash_pars_fragment:vy,alphamap_fragment:xy,alphamap_pars_fragment:yy,alphatest_fragment:My,alphatest_pars_fragment:Sy,aomap_fragment:by,aomap_pars_fragment:wy,batching_pars_vertex:Ay,batching_vertex:Ey,begin_vertex:Ty,beginnormal_vertex:Ry,bsdfs:Cy,iridescence_fragment:Iy,bumpmap_pars_fragment:Py,clipping_planes_fragment:Ly,clipping_planes_pars_fragment:Dy,clipping_planes_pars_vertex:Ny,clipping_planes_vertex:Fy,color_fragment:Uy,color_pars_fragment:Oy,color_pars_vertex:By,color_vertex:ky,common:zy,defaultnormal_vertex:Gy,displacementmap_pars_vertex:Vy,displacementmap_vertex:Hy,emissivemap_fragment:Wy,emissivemap_pars_fragment:Xy,colorspace_fragment:$y,colorspace_pars_fragment:qy,envmap_fragment:Yy,envmap_common_pars_fragment:jy,envmap_pars_fragment:Jy,envmap_pars_vertex:Ky,envmap_physical_pars_fragment:l2,envmap_vertex:Zy,fog_vertex:Qy,fog_pars_vertex:e2,fog_fragment:t2,fog_pars_fragment:n2,gradientmap_pars_fragment:i2,lightmap_pars_fragment:s2,lights_lambert_fragment:r2,lights_lambert_pars_fragment:a2,lights_pars_begin:o2,lights_toon_fragment:c2,lights_toon_pars_fragment:h2,lights_phong_fragment:u2,lights_phong_pars_fragment:d2,lights_physical_fragment:f2,lights_physical_pars_fragment:p2,lights_fragment_begin:m2,lights_fragment_maps:g2,lights_fragment_end:_2,lightprobes_pars_fragment:v2,logdepthbuf_fragment:x2,logdepthbuf_pars_fragment:y2,logdepthbuf_pars_vertex:M2,logdepthbuf_vertex:S2,map_fragment:b2,map_pars_fragment:w2,map_particle_fragment:A2,map_particle_pars_fragment:E2,metalnessmap_fragment:T2,metalnessmap_pars_fragment:R2,morphinstance_vertex:C2,morphcolor_vertex:I2,morphnormal_vertex:P2,morphtarget_pars_vertex:L2,morphtarget_vertex:D2,normal_fragment_begin:N2,normal_fragment_maps:F2,normal_pars_fragment:U2,normal_pars_vertex:O2,normal_vertex:B2,normalmap_pars_fragment:k2,clearcoat_normal_fragment_begin:z2,clearcoat_normal_fragment_maps:G2,clearcoat_pars_fragment:V2,iridescence_pars_fragment:H2,opaque_fragment:W2,packing:X2,premultiplied_alpha_fragment:$2,project_vertex:q2,dithering_fragment:Y2,dithering_pars_fragment:j2,roughnessmap_fragment:J2,roughnessmap_pars_fragment:K2,shadowmap_pars_fragment:Z2,shadowmap_pars_vertex:Q2,shadowmap_vertex:eM,shadowmask_pars_fragment:tM,skinbase_vertex:nM,skinning_pars_vertex:iM,skinning_vertex:sM,skinnormal_vertex:rM,specularmap_fragment:aM,specularmap_pars_fragment:oM,tonemapping_fragment:lM,tonemapping_pars_fragment:cM,transmission_fragment:hM,transmission_pars_fragment:uM,uv_pars_fragment:dM,uv_pars_vertex:fM,uv_vertex:pM,worldpos_vertex:mM,background_vert:gM,background_frag:_M,backgroundCube_vert:vM,backgroundCube_frag:xM,cube_vert:yM,cube_frag:MM,depth_vert:SM,depth_frag:bM,distance_vert:wM,distance_frag:AM,equirect_vert:EM,equirect_frag:TM,linedashed_vert:RM,linedashed_frag:CM,meshbasic_vert:IM,meshbasic_frag:PM,meshlambert_vert:LM,meshlambert_frag:DM,meshmatcap_vert:NM,meshmatcap_frag:FM,meshnormal_vert:UM,meshnormal_frag:OM,meshphong_vert:BM,meshphong_frag:kM,meshphysical_vert:zM,meshphysical_frag:GM,meshtoon_vert:VM,meshtoon_frag:HM,points_vert:WM,points_frag:XM,shadow_vert:$M,shadow_frag:qM,sprite_vert:YM,sprite_frag:jM},jo=class extends Gn{constructor(e=1,n={}){super(e,e,n),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Ao(s),this._setTextureOptions(n),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,n){this.texture.type=n.type,this.texture.colorSpace=n.colorSpace,this.texture.generateMipmaps=n.generateMipmaps,this.texture.minFilter=n.minFilter,this.texture.magFilter=n.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Mi(5,5,5),r=new Hi({name:"CubemapFromEquirect",uniforms:wr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:bn,blending:yr});r.uniforms.tEquirect.value=n;let a=new _t(s,r),o=n.minFilter;return n.minFilter===Sr&&(n.minFilter=Mn),new xa(1,10,this).update(e,a),n.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,n=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(n,i,s);e.setRenderTarget(r)}},Sh=class{constructor(e,n){this._renderer=e,this._name=n,this._cubeCamera=new xa(1,10,null),this._boxMesh=new _t(new Mi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,n){let i;return e.mapping===vs||e.mapping===js?(this._cubemapMaterial===null&&(this._cubemapMaterial=H0(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=V0(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=e,this.render(n,0,i),n}render(e,n,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=n;let a=e.width>>n;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=H0(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=V0(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function bh(t,e,n){return new jo(t,{minFilter:Sr,generateMipmaps:e,type:bi,colorSpace:uo,depthBuffer:n})}function wa(t,e,n){return new Hi({name:t,uniforms:e,vertexShader:Ke.cube_vert,fragmentShader:n,side:bn,blending:yr,depthTest:!1,depthWrite:!1})}function V0(t){return wa(t+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function H0(t){return wa(t+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var JM=256,W0=256,KM=512,af=class{constructor(e){this._cubeMapGenerator=new Sh(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,n,i=null){let s=n*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(xh(6/r),16),JM),o=Math.min(2*a,W0),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=bh(a,!1,!1),i.texture.minFilter=Mn);let d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=ZM());let u=this._blurMaterial.uniforms;return u.envMap.value=d.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(d.width/o),u.sourceSize.value=o,u.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let n=e.image,s=e.mapping===vs||e.mapping===js?n[0].width||n[0].image.width:n.width/8,r=Math.min(Math.max(xh(s),W0),KM);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=bh(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function ZM(){return wa("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var fe={common:{diffuse:{value:new je(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new He}},envmap:{envMap:{value:null},envMapRotation:{value:new He},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new He}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new He}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new He},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new He},normalScale:{value:new Ye(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new He},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new He}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new He}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new He}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new je(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new je(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0},uvTransform:{value:new He}},sprite:{diffuse:{value:new je(16777215)},opacity:{value:1},center:{value:new Ye(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}}},qi={basic:{uniforms:_n([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.fog]),vertexShader:Ke.meshbasic_vert,fragmentShader:Ke.meshbasic_frag},lambert:{uniforms:_n([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,fe.lights,{emissive:{value:new je(0)},envMapIntensity:{value:1}}]),vertexShader:Ke.meshlambert_vert,fragmentShader:Ke.meshlambert_frag},phong:{uniforms:_n([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,fe.lights,{emissive:{value:new je(0)},specular:{value:new je(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ke.meshphong_vert,fragmentShader:Ke.meshphong_frag},standard:{uniforms:_n([fe.common,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.roughnessmap,fe.metalnessmap,fe.fog,fe.lights,{emissive:{value:new je(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ke.meshphysical_vert,fragmentShader:Ke.meshphysical_frag},toon:{uniforms:_n([fe.common,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.gradientmap,fe.fog,fe.lights,{emissive:{value:new je(0)}}]),vertexShader:Ke.meshtoon_vert,fragmentShader:Ke.meshtoon_frag},matcap:{uniforms:_n([fe.common,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,{matcap:{value:null}}]),vertexShader:Ke.meshmatcap_vert,fragmentShader:Ke.meshmatcap_frag},points:{uniforms:_n([fe.points,fe.fog]),vertexShader:Ke.points_vert,fragmentShader:Ke.points_frag},dashed:{uniforms:_n([fe.common,fe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ke.linedashed_vert,fragmentShader:Ke.linedashed_frag},depth:{uniforms:_n([fe.common,fe.displacementmap]),vertexShader:Ke.depth_vert,fragmentShader:Ke.depth_frag},normal:{uniforms:_n([fe.common,fe.bumpmap,fe.normalmap,fe.displacementmap,{opacity:{value:1}}]),vertexShader:Ke.meshnormal_vert,fragmentShader:Ke.meshnormal_frag},sprite:{uniforms:_n([fe.sprite,fe.fog]),vertexShader:Ke.sprite_vert,fragmentShader:Ke.sprite_frag},background:{uniforms:{uvTransform:{value:new He},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ke.background_vert,fragmentShader:Ke.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new He}},vertexShader:Ke.backgroundCube_vert,fragmentShader:Ke.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ke.cube_vert,fragmentShader:Ke.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ke.equirect_vert,fragmentShader:Ke.equirect_frag},distance:{uniforms:_n([fe.common,fe.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ke.distance_vert,fragmentShader:Ke.distance_frag},shadow:{uniforms:_n([fe.lights,fe.fog,{color:{value:new je(0)},opacity:{value:1}}]),vertexShader:Ke.shadow_vert,fragmentShader:Ke.shadow_frag}};qi.physical={uniforms:_n([qi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new He},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new He},clearcoatNormalScale:{value:new Ye(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new He},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new He},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new He},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new He},sheen:{value:0},sheenColor:{value:new je(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new He},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new He},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new He},transmissionSamplerSize:{value:new Ye},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new He},attenuationDistance:{value:0},attenuationColor:{value:new je(0)},specularColor:{value:new je(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new He},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new He},anisotropyVector:{value:new Ye},anisotropyMap:{value:null},anisotropyMapTransform:{value:new He}}]),vertexShader:Ke.meshphysical_vert,fragmentShader:Ke.meshphysical_frag};var yh={r:0,b:0,g:0},QM=new yt,hg=new He;hg.set(-1,0,0,0,1,0,0,0,1);function eS(t,e,n,i,s,r){let a=new je(0),o=s===!0?0:1,l,c,h=null,d=0,u=null,p=new WeakMap,_=null;function v(A){let b=A.isScene===!0?A.background:null;if(b&&b.isTexture){let g=b.mapping;(g===vs||g===js||g===Bo||g===ko)&&A.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=f(A):b=e.get(b)}return b}function f(A){let b=A.background,g=p.get(A);g===void 0&&(g={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){g.texture.removeEventListener("dispose",g.onTextureDispose),g.texture=null,g.renderTarget.dispose(),g.renderTarget=null}},p.set(A,g));let w=A.backgroundBlurriness;if(g.texture!==b||g.version!==b.pmremVersion||g.blurriness!==w){let I=b.image;if(!(I&&(b.isCubeTexture===!0?I.length===6&&I.includes(void 0)===!1:I.height>0)))return null;_===null&&(_=new af(t)),g.renderTarget=_.fromTexture(b,w,g.renderTarget),g.texture!==b&&(g.texture!==null&&g.texture.removeEventListener("dispose",g.onTextureDispose),b.addEventListener("dispose",g.onTextureDispose),g.texture=b),g.version=b.pmremVersion,g.blurriness=w}return g.renderTarget.texture}function m(A){let b=!1,g=v(A);g===null?T(a,o):g&&g.isColor&&(T(g,1),b=!0);let w=t.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(t.autoClear||b)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil))}function S(A,b){let g=v(b);g&&g.isCubeTexture?(c===void 0&&(c=new _t(new Mi(1,1,1),new Hi({name:"BackgroundCubeMaterial",uniforms:wr(qi.backgroundCube.uniforms),vertexShader:qi.backgroundCube.vertexShader,fragmentShader:qi.backgroundCube.fragmentShader,side:bn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,I,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=g,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(QM.makeRotationFromEuler(b.backgroundRotation)).transpose(),g.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(hg),c.material.toneMapped=it.getTransfer(g.colorSpace)!==pt,(h!==g||d!==g.version||u!==t.toneMapping)&&(c.material.needsUpdate=!0,h=g,d=g.version,u=t.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null)):g&&g.isTexture&&(l===void 0&&(l=new _t(new _s(2,2),new Hi({name:"BackgroundMaterial",uniforms:wr(qi.background.uniforms),vertexShader:qi.background.vertexShader,fragmentShader:qi.background.fragmentShader,side:Ys,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=g,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=it.getTransfer(g.colorSpace)!==pt,g.matrixAutoUpdate===!0&&g.updateMatrix(),l.material.uniforms.uvTransform.value.copy(g.matrix),(h!==g||d!==g.version||u!==t.toneMapping)&&(l.material.needsUpdate=!0,h=g,d=g.version,u=t.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function T(A,b){A.getRGB(yh,Qd(t)),n.buffers.color.setClear(yh.r,yh.g,yh.b,b,r)}function M(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),p=new WeakMap,_!==null&&(_.dispose(),_=null)}return{getClearColor:function(){return a},setClearColor:function(A,b=1){a.set(A),o=b,T(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(A){o=A,T(a,o)},render:m,addToRenderList:S,dispose:M}}function tS(t,e){let n=t.getParameter(t.MAX_VERTEX_ATTRIBS),i={},s=u(null),r=s,a=!1;function o(N,F,L,B,H){let j=!1,V=d(N,B,L,F);r!==V&&(r=V,c(r.object)),j=p(N,B,L,H),j&&_(N,B,L,H),H!==null&&e.update(H,t.ELEMENT_ARRAY_BUFFER),(j||a)&&(a=!1,M(N,F,L,B),H!==null&&t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function l(){return t.createVertexArray()}function c(N){return t.bindVertexArray(N)}function h(N){return t.deleteVertexArray(N)}function d(N,F,L,B){let H=B.wireframe===!0,j=i[F.id];j===void 0&&(j={},i[F.id]=j);let V=N.isInstancedMesh===!0?N.id:0,K=j[V];K===void 0&&(K={},j[V]=K);let W=K[L.id];W===void 0&&(W={},K[L.id]=W);let Z=W[H];return Z===void 0&&(Z=u(l()),W[H]=Z),Z}function u(N){let F=[],L=[],B=[];for(let H=0;H<n;H++)F[H]=0,L[H]=0,B[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:L,attributeDivisors:B,object:N,attributes:{},index:null}}function p(N,F,L,B){let H=r.attributes,j=F.attributes,V=0,K=L.getAttributes();for(let W in K)if(K[W].location>=0){let ve=H[W],ye=j[W];if(ye===void 0&&(W==="instanceMatrix"&&N.instanceMatrix&&(ye=N.instanceMatrix),W==="instanceColor"&&N.instanceColor&&(ye=N.instanceColor)),ve===void 0||ve.attribute!==ye||ye&&ve.data!==ye.data)return!0;V++}return r.attributesNum!==V||r.index!==B}function _(N,F,L,B){let H={},j=F.attributes,V=0,K=L.getAttributes();for(let W in K)if(K[W].location>=0){let ve=j[W];ve===void 0&&(W==="instanceMatrix"&&N.instanceMatrix&&(ve=N.instanceMatrix),W==="instanceColor"&&N.instanceColor&&(ve=N.instanceColor));let ye={};ye.attribute=ve,ve&&ve.data&&(ye.data=ve.data),H[W]=ye,V++}r.attributes=H,r.attributesNum=V,r.index=B}function v(){let N=r.newAttributes;for(let F=0,L=N.length;F<L;F++)N[F]=0}function f(N){m(N,0)}function m(N,F){let L=r.newAttributes,B=r.enabledAttributes,H=r.attributeDivisors;L[N]=1,B[N]===0&&(t.enableVertexAttribArray(N),B[N]=1),H[N]!==F&&(t.vertexAttribDivisor(N,F),H[N]=F)}function S(){let N=r.newAttributes,F=r.enabledAttributes;for(let L=0,B=F.length;L<B;L++)F[L]!==N[L]&&(t.disableVertexAttribArray(L),F[L]=0)}function T(N,F,L,B,H,j,V){V===!0?t.vertexAttribIPointer(N,F,L,H,j):t.vertexAttribPointer(N,F,L,B,H,j)}function M(N,F,L,B){v();let H=B.attributes,j=L.getAttributes(),V=F.defaultAttributeValues;for(let K in j){let W=j[K];if(W.location>=0){let Z=H[K];if(Z===void 0&&(K==="instanceMatrix"&&N.instanceMatrix&&(Z=N.instanceMatrix),K==="instanceColor"&&N.instanceColor&&(Z=N.instanceColor)),Z!==void 0){let ve=Z.normalized,ye=Z.itemSize,et=e.get(Z);if(et===void 0)continue;let Y=et.buffer,me=et.type,be=et.bytesPerElement,Ne=me===t.INT||me===t.UNSIGNED_INT||Z.gpuType===Fc;if(Z.isInterleavedBufferAttribute){let ge=Z.data,$e=ge.isInterleavedBuffer===!0?ge.stride:ge.itemSize,Ht=Z.offset;if(ge.isInstancedInterleavedBuffer||ge.isInstancedBufferAttribute){for(let Ue=0;Ue<W.locationSize;Ue++)m(W.location+Ue,ge.meshPerAttribute);N.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let Ue=0;Ue<W.locationSize;Ue++)f(W.location+Ue);t.bindBuffer(t.ARRAY_BUFFER,Y);for(let Ue=0;Ue<W.locationSize;Ue++)T(W.location+Ue,ye/W.locationSize,me,ve,$e*be,(Ht+ye/W.locationSize*Ue)*be,Ne)}else{if(Z.isInstancedBufferAttribute){for(let ge=0;ge<W.locationSize;ge++)m(W.location+ge,Z.meshPerAttribute);N.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let ge=0;ge<W.locationSize;ge++)f(W.location+ge);t.bindBuffer(t.ARRAY_BUFFER,Y);for(let ge=0;ge<W.locationSize;ge++)T(W.location+ge,ye/W.locationSize,me,ve,ye*be,ye/W.locationSize*ge*be,Ne)}}else if(V!==void 0){let ve=V[K];if(ve!==void 0)switch(ve.length){case 2:t.vertexAttrib2fv(W.location,ve);break;case 3:t.vertexAttrib3fv(W.location,ve);break;case 4:t.vertexAttrib4fv(W.location,ve);break;default:t.vertexAttrib1fv(W.location,ve)}}}}S()}function A(){I();for(let N in i){let F=i[N];for(let L in F){let B=F[L];for(let H in B){let j=B[H];for(let V in j)h(j[V].object),delete j[V];delete B[H]}}delete i[N]}}function b(N){if(i[N.id]===void 0)return;let F=i[N.id];for(let L in F){let B=F[L];for(let H in B){let j=B[H];for(let V in j)h(j[V].object),delete j[V];delete B[H]}}delete i[N.id]}function g(N){for(let F in i){let L=i[F];for(let B in L){let H=L[B];if(H[N.id]===void 0)continue;let j=H[N.id];for(let V in j)h(j[V].object),delete j[V];delete H[N.id]}}}function w(N){for(let F in i){let L=i[F],B=N.isInstancedMesh===!0?N.id:0,H=L[B];if(H!==void 0){for(let j in H){let V=H[j];for(let K in V)h(V[K].object),delete V[K];delete H[j]}delete L[B],Object.keys(L).length===0&&delete i[F]}}}function I(){R(),a=!0,r!==s&&(r=s,c(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:R,dispose:A,releaseStatesOfGeometry:b,releaseStatesOfObject:w,releaseStatesOfProgram:g,initAttributes:v,enableAttribute:f,disableUnusedAttributes:S}}function nS(t,e,n){let i;function s(l){i=l}function r(l,c){t.drawArrays(i,l,c),n.update(c,i,1)}function a(l,c,h){h!==0&&(t.drawArraysInstanced(i,l,c,h),n.update(c,i,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let u=0;for(let p=0;p<h;p++)u+=c[p];n.update(u,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function iS(t,e,n,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let g=e.get("EXT_texture_filter_anisotropic");s=t.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(g){return!(g!==wi&&i.convert(g)!==t.getParameter(t.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(g){let w=g===bi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(g!==Pn&&g!==Hn&&!w&&i.convert(g)!==t.getParameter(t.IMPLEMENTATION_COLOR_READ_TYPE))}function l(g){if(g==="highp"){if(t.getShaderPrecisionFormat(t.VERTEX_SHADER,t.HIGH_FLOAT).precision>0&&t.getShaderPrecisionFormat(t.FRAGMENT_SHADER,t.HIGH_FLOAT).precision>0)return"highp";g="mediump"}return g==="mediump"&&t.getShaderPrecisionFormat(t.VERTEX_SHADER,t.MEDIUM_FLOAT).precision>0&&t.getShaderPrecisionFormat(t.FRAGMENT_SHADER,t.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=n.precision!==void 0?n.precision:"highp",h=l(c);h!==c&&(Ge("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=n.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&Ge("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),n.logarithmicDepthBuffer===!0&&d===!0&&Ge("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let p=t.getParameter(t.MAX_TEXTURE_IMAGE_UNITS),_=t.getParameter(t.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=t.getParameter(t.MAX_TEXTURE_SIZE),f=t.getParameter(t.MAX_CUBE_MAP_TEXTURE_SIZE),m=t.getParameter(t.MAX_VERTEX_ATTRIBS),S=t.getParameter(t.MAX_VERTEX_UNIFORM_VECTORS),T=t.getParameter(t.MAX_VARYING_VECTORS),M=t.getParameter(t.MAX_FRAGMENT_UNIFORM_VECTORS),A=t.getParameter(t.MAX_SAMPLES),b=t.getParameter(t.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:_,maxTextureSize:v,maxCubemapSize:f,maxAttributes:m,maxVertexUniforms:S,maxVaryings:T,maxFragmentUniforms:M,maxSamples:A,samples:b}}function sS(t){let e=this,n=null,i=0,s=!1,r=!1,a=new xi,o=new He,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let p=d.length!==0||u||i!==0||s;return s=u,i=d.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){n=h(d,u,0)},this.setState=function(d,u,p){let _=d.clippingPlanes,v=d.clipIntersection,f=d.clipShadows,m=t.get(d);if(!s||_===null||_.length===0||r&&!f)r?h(null):c();else{let S=r?0:i,T=S*4,M=m.clippingState||null;l.value=M,M=h(_,u,T,p);for(let A=0;A!==T;++A)M[A]=n[A];m.clippingState=M,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=S}};function c(){l.value!==n&&(l.value=n,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(d,u,p,_){let v=d!==null?d.length:0,f=null;if(v!==0){if(f=l.value,_!==!0||f===null){let m=p+v*4,S=u.matrixWorldInverse;o.getNormalMatrix(S),(f===null||f.length<m)&&(f=new Float32Array(m));for(let T=0,M=p;T!==v;++T,M+=4)a.copy(d[T]).applyMatrix4(S,o),a.normal.toArray(f,M),f[M+3]=a.constant}l.value=f,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,f}}var X0=256,rS=3,aS=20,ug=256,dg=16,oS=3,lS=new z,cS=new je,wh=class t{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Sh(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,n=0,i=.1,s=100,r={}){let{size:a=256,position:o=lS}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);n>0&&(h.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,u=l.autoClearColor,p=l.autoClearDepth,_=l.autoClearStencil,v=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(e.background=l.getClearColor(cS));let f=new xa(i,s,h);return f.position.copy(o),f.update(l,e),l.autoClear=d,l.autoClearColor=u,l.autoClearDepth=p,l.autoClearStencil=_,e.background=v,n>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,n)),this._applyPMREM(c),c}fromEquirectangular(e,n=null){return this._fromTexture(e,n)}fromCubemap(e,n=null){return this._fromTexture(e,n)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,n){return n>0?1-Math.sqrt(1-e/n):0}_setSize(e){this._cubeSize=Math.max(X0,xh(e))}_fromTexture(e,n){e.mapping===vs||e.mapping===js?this._setSize(e.image.length===0?X0:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=n||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,n=bh(e,!1,!1),i=Math.log2(e)-rS;for(let s=0;s<=i;s++)n.texture.mipmaps.push({width:e>>s,height:e>>s});return n.texture.name="PMREM",n.texture.isPMREMTexture=!0,n}_getSourceTarget(e=!1){let n=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==n||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=bh(n,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=hS(),this._integrationMaterial=uS());let n=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(n/dg);for(let a=0;a<=i;a++){let o=t.lodToRoughness(a,i);if(a>i-oS)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(n)+.5*Math.log2(6/(ug*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,n){this._blurMaterial===null&&(this._blurMaterial=dS());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(n,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,i),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,i)}};function hS(){return wa("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${ug}u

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
	`)}function uS(){return wa("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:dg}},`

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
	`)}function dS(){return wa("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${aS}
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
	`)}function fS(t){let e=new WeakMap,n=new WeakMap,i=null;function s(u,p=!1){return u==null?null:p?a(u):r(u)}function r(u){if(u&&u.isTexture){let p=u.mapping;if(p===Bo||p===ko)if(e.has(u)){let _=e.get(u).texture;return o(_,u.mapping)}else{let _=u.image;if(_&&_.height>0){let v=new jo(_.height);return v.fromEquirectangularTexture(t,u),e.set(u,v),u.addEventListener("dispose",c),o(v.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let p=u.mapping,_=p===Bo||p===ko,v=p===vs||p===js;if(_||v){let f=n.get(u),m=f!==void 0?f.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==m)return i===null&&(i=new wh(t)),f=_?i.fromEquirectangular(u,f):i.fromCubemap(u,f),f.texture.pmremVersion=u.pmremVersion,n.set(u,f),f.texture;if(f!==void 0)return f.texture;{let S=u.image;return _&&S&&S.height>0||v&&S&&l(S)?(i===null&&(i=new wh(t)),f=_?i.fromEquirectangular(u):i.fromCubemap(u),f.texture.pmremVersion=u.pmremVersion,n.set(u,f),u.addEventListener("dispose",h),f.texture):null}}}return u}function o(u,p){return p===Bo?u.mapping=vs:p===ko&&(u.mapping=js),u}function l(u){let p=0,_=6;for(let v=0;v<_;v++)u[v]!==void 0&&p++;return p===_}function c(u){let p=u.target;p.removeEventListener("dispose",c);let _=e.get(p);_!==void 0&&(e.delete(p),_.dispose())}function h(u){let p=u.target;p.removeEventListener("dispose",h);let _=n.get(p);_!==void 0&&(n.delete(p),_.dispose())}function d(){e=new WeakMap,n=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:d}}function pS(t){let e={};function n(i){if(e[i]!==void 0)return e[i];let s=t.getExtension(i);return e[i]=s,s}return{has:function(i){return n(i)!==null},init:function(){n("EXT_color_buffer_float"),n("WEBGL_clip_cull_distance"),n("OES_texture_float_linear"),n("EXT_color_buffer_half_float"),n("WEBGL_multisampled_render_to_texture"),n("WEBGL_render_shared_exponent")},get:function(i){let s=n(i);return s===null&&Bi("WebGLRenderer: "+i+" extension not supported."),s}}}function mS(t,e,n,i){let s={},r=new WeakMap,a=new FinalizationRegistry(_=>delete s[_]);function o(_){l(_.target)}function l(_){_.index!==null&&e.remove(_.index);for(let f in _.attributes)e.remove(_.attributes[f]);_.removeEventListener("dispose",o),delete s[_.id],a.unregister(_);let v=r.get(_);v&&(e.remove(v),r.delete(_)),i.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,n.memory.geometries--}function c(_,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),n.memory.geometries++),v}function h(_){let v=_.attributes;for(let f in v)e.update(v[f],t.ARRAY_BUFFER)}function d(_){let v=_.index,f=_.attributes.position,m=0;if(f===void 0)return;let S=v!==null?v.count:f.count-1,T=f.count>=65535?Mo:yo,M=new T(Math.ceil(S/3)*6,1),A=M.array;if(v!==null){let g=v.array;m=v.version;for(let w=0,I=0;w<S;w+=3){let R=g[w+0],N=g[w+1],F=g[w+2];A[I++]=R,A[I++]=N,A[I++]=N,A[I++]=F,A[I++]=F,A[I++]=R}}else{m=f.version;for(let g=0,w=0;g<S;g+=3){let I=g+0,R=g+1,N=g+2;A[w++]=I,A[w++]=R,A[w++]=R,A[w++]=N,A[w++]=N,A[w++]=I}}M.version=m;let b=r.get(_);b&&e.remove(b),r.set(_,M)}function u(_){let v=r.get(_);if(v){let f=_.index;f!==null&&v.version<f.version&&d(_)}else d(_);return r.get(_)}function p(){for(let _ in s){let v=s[_].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:u,dispose:p}}function gS(t,e,n){let i;function s(d){i=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,u){t.drawElements(i,u,r,d*a),n.update(u,i,1)}function c(d,u,p){p!==0&&(t.drawElementsInstanced(i,u,r,d*a,p),n.update(u,i,p))}function h(d,u,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,u,0,r,d,0,p);let v=0;for(let f=0;f<p;f++)v+=u[f];n.update(v,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function _S(t){let e={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(n.calls++,a){case t.TRIANGLES:n.triangles+=o*(r/3);break;case t.LINES:n.lines+=o*(r/2);break;case t.LINE_STRIP:n.lines+=o*(r-1);break;case t.LINE_LOOP:n.lines+=o*r;break;case t.POINTS:n.points+=o*r;break;default:ke("WebGLInfo: Unknown draw mode:",a);break}}function s(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:e,render:n,programs:null,autoReset:!0,reset:s,update:i}}function vS(t,e,n){let i=new WeakMap,s=new St;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0,u=i.get(o);if(u===void 0||u.count!==d){let I=function(){g.dispose(),i.delete(o),o.removeEventListener("dispose",I)};u!==void 0&&u.texture.dispose();let p=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,f=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],S=o.morphAttributes.color||[],T=0;p===!0&&(T=1),_===!0&&(T=2),v===!0&&(T=3);let M=o.attributes.position.count*T,A=1;M>e.maxTextureSize&&(A=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let b=new Float32Array(M*A*4*d),g=new mo(b,M,A,d);g.type=Hn,g.needsUpdate=!0;let w=T*4;for(let R=0;R<d;R++){let N=f[R],F=m[R],L=S[R],B=M*A*4*R;for(let H=0;H<N.count;H++){let j=H*w;p===!0&&(s.fromBufferAttribute(N,H),b[B+j+0]=s.x,b[B+j+1]=s.y,b[B+j+2]=s.z,b[B+j+3]=0),_===!0&&(s.fromBufferAttribute(F,H),b[B+j+4]=s.x,b[B+j+5]=s.y,b[B+j+6]=s.z,b[B+j+7]=0),v===!0&&(s.fromBufferAttribute(L,H),b[B+j+8]=s.x,b[B+j+9]=s.y,b[B+j+10]=s.z,b[B+j+11]=L.itemSize===4?s.w:1)}}u={count:d,texture:g,size:new Ye(M,A)},i.set(o,u),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(t,"morphTexture",a.morphTexture,n);else{let p=0;for(let v=0;v<c.length;v++)p+=c[v];let _=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(t,"morphTargetBaseInfluence",_),l.getUniforms().setValue(t,"morphTargetInfluences",c)}l.getUniforms().setValue(t,"morphTargetsTexture",u.texture,n),l.getUniforms().setValue(t,"morphTargetsTextureSize",u.size)}return{update:r}}function xS(t,e,n,i,s){let r=new WeakMap;function a(c){let h=s.render.frame,d=c.geometry,u=e.get(c,d);if(r.get(u)!==h&&(e.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(n.update(c.instanceMatrix,t.ARRAY_BUFFER),c.instanceColor!==null&&n.update(c.instanceColor,t.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let p=c.skeleton;r.get(p)!==h&&(p.update(),r.set(p,h))}return u}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),n.remove(h.instanceMatrix),h.instanceColor!==null&&n.remove(h.instanceColor)}return{update:a,dispose:o}}var yS={[Ld]:"LINEAR_TONE_MAPPING",[Dd]:"REINHARD_TONE_MAPPING",[Nd]:"CINEON_TONE_MAPPING",[Fd]:"ACES_FILMIC_TONE_MAPPING",[Od]:"AGX_TONE_MAPPING",[Bd]:"NEUTRAL_TONE_MAPPING",[Ud]:"CUSTOM_TONE_MAPPING"};function MS(t,e,n,i,s,r){let a=new Gn(e,n,{type:t,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Cn;h.setAttribute("position",new mt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new mt([0,2,0,0,2,0],2));let d=new vc({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new _t(h,d),p=new Fo(-1,1,1,-1,0,1),_=null,v=null,f=!1,m,S=null,T=[],M=!1,A=performance.now();this.setSize=function(b,g){a.setSize(b,g),o!==null&&o.setSize(b,g),l!==null&&l.setSize(b,g);for(let w=0;w<T.length;w++){let I=T[w];I.setSize&&I.setSize(b,g)}},this.setEffects=function(b){T=b,M=T.length>0&&T[0].isRenderPass===!0;let g=a.width,w=a.height;T.length>0&&o===null&&(o=new Gn(g,w,{type:bi,depthBuffer:!1,stencilBuffer:!1}),l=new Gn(g,w,{type:bi,depthBuffer:!1,stencilBuffer:!1}));let I=s===!0&&T.some(R=>R.needsDepthTexture===!0);I!==(a.depthTexture!==null)&&(I===!0&&c===null&&(c=new gs(g,w),r===!0&&(c.format=Xi,c.type=br)),a.dispose(),a.depthTexture=I?c:null,a.resolveDepthBuffer=I,a.storeMultisampledDepthBuffer=I);for(let R=0;R<T.length;R++){let N=T[R];N.setSize&&N.setSize(g,w),I&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(c)}},this.begin=function(b,g){if(f||b.toneMapping===Wi&&T.length===0)return!1;if(S=g,g!==null){let w=g.width,I=g.height;(a.width!==w||a.height!==I)&&this.setSize(w,I)}return M===!1&&b.setRenderTarget(a),m=b.toneMapping,b.toneMapping=Wi,!0},this.hasRenderPass=function(){return M},this.end=function(b){b.toneMapping=m,f=!0;let g=performance.now(),w=(g-A)/1e3;A=g;let I=a,R=o;for(let N=0;N<T.length;N++){let F=T[N];F.enabled!==!1&&(F.render(b,R,I,w),F.needsSwap!==!1&&(I=R,R=R===o?l:o))}if(_!==b.outputColorSpace||v!==b.toneMapping){_=b.outputColorSpace,v=b.toneMapping,d.defines={},it.getTransfer(_)===pt&&(d.defines.SRGB_TRANSFER="");let N=yS[v];N&&(d.defines[N]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=I.texture,b.setRenderTarget(S),b.render(u,p),S=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}var fg=new Sn,pg=new gs(1,1),mg=new To(1),gg=new mo,_g=new mc,vg=new Ao,$0=[],q0=[],Y0=new Float32Array(16),j0=new Float32Array(9),J0=new Float32Array(4);function Aa(t,e,n){let i=t[0];if(i<=0||i>0)return t;let s=e*n,r=$0[s];if(r===void 0&&(r=new Float32Array(s),$0[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=n,t[a].toArray(r,o)}return r}function Zt(t,e){if(t.length!==e.length)return!1;for(let n=0,i=t.length;n<i;n++)if(t[n]!==e[n])return!1;return!0}function Qt(t,e){for(let n=0,i=e.length;n<i;n++)t[n]=e[n]}function Eh(t,e){let n=q0[e];n===void 0&&(n=new Int32Array(e),q0[e]=n);for(let i=0;i!==e;++i)n[i]=t.allocateTextureUnit();return n}function SS(t,e){let n=this.cache;n[0]!==e&&(t.uniform1f(this.addr,e),n[0]=e)}function bS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y)&&(t.uniform2f(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y);else{if(Zt(n,e))return;t.uniform2fv(this.addr,e),Qt(n,e)}}function wS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)&&(t.uniform3f(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z);else if(e.r!==void 0)(n[0]!==e.r||n[1]!==e.g||n[2]!==e.b)&&(t.uniform3f(this.addr,e.r,e.g,e.b),n[0]=e.r,n[1]=e.g,n[2]=e.b);else{if(Zt(n,e))return;t.uniform3fv(this.addr,e),Qt(n,e)}}function AS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)&&(t.uniform4f(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w);else{if(Zt(n,e))return;t.uniform4fv(this.addr,e),Qt(n,e)}}function ES(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(Zt(n,e))return;t.uniformMatrix2fv(this.addr,!1,e),Qt(n,e)}else{if(Zt(n,i))return;J0.set(i),t.uniformMatrix2fv(this.addr,!1,J0),Qt(n,i)}}function TS(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(Zt(n,e))return;t.uniformMatrix3fv(this.addr,!1,e),Qt(n,e)}else{if(Zt(n,i))return;j0.set(i),t.uniformMatrix3fv(this.addr,!1,j0),Qt(n,i)}}function RS(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(Zt(n,e))return;t.uniformMatrix4fv(this.addr,!1,e),Qt(n,e)}else{if(Zt(n,i))return;Y0.set(i),t.uniformMatrix4fv(this.addr,!1,Y0),Qt(n,i)}}function CS(t,e){let n=this.cache;e=Number(e),n[0]!==e&&(t.uniform1i(this.addr,e),n[0]=e)}function IS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y)&&(t.uniform2i(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y);else{if(Zt(n,e))return;t.uniform2iv(this.addr,e),Qt(n,e)}}function PS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)&&(t.uniform3i(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z);else{if(Zt(n,e))return;t.uniform3iv(this.addr,e),Qt(n,e)}}function LS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)&&(t.uniform4i(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w);else{if(Zt(n,e))return;t.uniform4iv(this.addr,e),Qt(n,e)}}function DS(t,e){let n=this.cache;n[0]!==e&&(t.uniform1ui(this.addr,e),n[0]=e)}function NS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y)&&(t.uniform2ui(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y);else{if(Zt(n,e))return;t.uniform2uiv(this.addr,e),Qt(n,e)}}function FS(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)&&(t.uniform3ui(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z);else{if(Zt(n,e))return;t.uniform3uiv(this.addr,e),Qt(n,e)}}function US(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)&&(t.uniform4ui(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w);else{if(Zt(n,e))return;t.uniform4uiv(this.addr,e),Qt(n,e)}}function Th(t){return t.version===0&&(t.compareFunction=jd,t.needsUpdate=!0),t}function OS(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s);let r;this.type===t.SAMPLER_2D_SHADOW?r=Th(pg):r=fg,n.setTexture2D(e||r,s)}function BS(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s),n.setTexture3D(e||_g,s)}function kS(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s);let r;this.type===t.SAMPLER_CUBE_SHADOW?r=Th(mg):r=vg,n.setTextureCube(e||r,s)}function zS(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s),n.setTexture2DArray(e||gg,s)}function GS(t){switch(t){case 5126:return SS;case 35664:return bS;case 35665:return wS;case 35666:return AS;case 35674:return ES;case 35675:return TS;case 35676:return RS;case 5124:case 35670:return CS;case 35667:case 35671:return IS;case 35668:case 35672:return PS;case 35669:case 35673:return LS;case 5125:return DS;case 36294:return NS;case 36295:return FS;case 36296:return US;case 35678:case 36198:case 36298:case 36306:case 35682:return OS;case 35679:case 36299:case 36307:return BS;case 35680:case 36300:case 36308:case 36293:return kS;case 36289:case 36303:case 36311:case 36292:return zS}}function VS(t,e){t.uniform1fv(this.addr,e)}function HS(t,e){let n=Aa(e,this.size,2);t.uniform2fv(this.addr,n)}function WS(t,e){let n=Aa(e,this.size,3);t.uniform3fv(this.addr,n)}function XS(t,e){let n=Aa(e,this.size,4);t.uniform4fv(this.addr,n)}function $S(t,e){let n=Aa(e,this.size,4);t.uniformMatrix2fv(this.addr,!1,n)}function qS(t,e){let n=Aa(e,this.size,9);t.uniformMatrix3fv(this.addr,!1,n)}function YS(t,e){let n=Aa(e,this.size,16);t.uniformMatrix4fv(this.addr,!1,n)}function jS(t,e){t.uniform1iv(this.addr,e)}function JS(t,e){t.uniform2iv(this.addr,e)}function KS(t,e){t.uniform3iv(this.addr,e)}function ZS(t,e){t.uniform4iv(this.addr,e)}function QS(t,e){t.uniform1uiv(this.addr,e)}function eb(t,e){t.uniform2uiv(this.addr,e)}function tb(t,e){t.uniform3uiv(this.addr,e)}function nb(t,e){t.uniform4uiv(this.addr,e)}function ib(t,e,n){let i=this.cache,s=e.length,r=Eh(n,s);Zt(i,r)||(t.uniform1iv(this.addr,r),Qt(i,r));let a;this.type===t.SAMPLER_2D_SHADOW?a=Th(pg):a=fg;for(let o=0;o!==s;++o)n.setTexture2D(e[o]||a,r[o])}function sb(t,e,n){let i=this.cache,s=e.length,r=Eh(n,s);Zt(i,r)||(t.uniform1iv(this.addr,r),Qt(i,r));for(let a=0;a!==s;++a)n.setTexture3D(e[a]||_g,r[a])}function rb(t,e,n){let i=this.cache,s=e.length,r=Eh(n,s);Zt(i,r)||(t.uniform1iv(this.addr,r),Qt(i,r));let a;this.type===t.SAMPLER_CUBE_SHADOW?a=Th(mg):a=vg;for(let o=0;o!==s;++o)n.setTextureCube(e[o]||a,r[o])}function ab(t,e,n){let i=this.cache,s=e.length,r=Eh(n,s);Zt(i,r)||(t.uniform1iv(this.addr,r),Qt(i,r));for(let a=0;a!==s;++a)n.setTexture2DArray(e[a]||gg,r[a])}function ob(t){switch(t){case 5126:return VS;case 35664:return HS;case 35665:return WS;case 35666:return XS;case 35674:return $S;case 35675:return qS;case 35676:return YS;case 5124:case 35670:return jS;case 35667:case 35671:return JS;case 35668:case 35672:return KS;case 35669:case 35673:return ZS;case 5125:return QS;case 36294:return eb;case 36295:return tb;case 36296:return nb;case 35678:case 36198:case 36298:case 36306:case 35682:return ib;case 35679:case 36299:case 36307:return sb;case 35680:case 36300:case 36308:case 36293:return rb;case 36289:case 36303:case 36311:case 36292:return ab}}var of=class{constructor(e,n,i){this.id=e,this.addr=i,this.cache=[],this.type=n.type,this.setValue=GS(n.type)}},lf=class{constructor(e,n,i){this.id=e,this.addr=i,this.cache=[],this.type=n.type,this.size=n.size,this.setValue=ob(n.type)}},cf=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,n,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,n[o.id],i)}}},sf=/(\w+)(\])?(\[|\.)?/g;function K0(t,e){t.seq.push(e),t.map[e.id]=e}function lb(t,e,n){let i=t.name,s=i.length;for(sf.lastIndex=0;;){let r=sf.exec(i),a=sf.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){K0(n,c===void 0?new of(o,t,e):new lf(o,t,e));break}else{let d=n.map[o];d===void 0&&(d=new cf(o),K0(n,d)),n=d}}}var ba=class{constructor(e,n){this.seq=[],this.map={};let i=e.getProgramParameter(n,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(n,a),l=e.getUniformLocation(n,o.name);lb(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,n,i,s){let r=this.map[n];r!==void 0&&r.setValue(e,i,s)}setOptional(e,n,i){let s=n[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,n,i,s){for(let r=0,a=n.length;r!==a;++r){let o=n[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,n){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in n&&i.push(a)}return i}};function Z0(t,e,n){let i=t.createShader(e);return t.shaderSource(i,n),t.compileShader(i),i}var cb=37297,hb=0;function ub(t,e){let n=t.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,n.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${n[a]}`)}return i.join(`
`)}var Q0=new He;function db(t){it._getMatrix(Q0,it.workingColorSpace,t);let e=`mat3( ${Q0.elements.map(n=>n.toFixed(4))} )`;switch(it.getTransfer(t)){case fo:return[e,"LinearTransferOETF"];case pt:return[e,"sRGBTransferOETF"];default:return Ge("WebGLProgram: Unsupported color space: ",t),[e,"LinearTransferOETF"]}}function eg(t,e,n){let i=t.getShaderParameter(e,t.COMPILE_STATUS),r=(t.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return n.toUpperCase()+`

`+r+`

`+ub(t.getShaderSource(e),o)}else return r}function fb(t,e){let n=db(e);return[`vec4 ${t}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var pb={[Ld]:"Linear",[Dd]:"Reinhard",[Nd]:"Cineon",[Fd]:"ACESFilmic",[Od]:"AgX",[Bd]:"Neutral",[Ud]:"Custom"};function mb(t,e){let n=pb[e];return n===void 0?(Ge("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+t+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+t+"( vec3 color ) { return "+n+"ToneMapping( color ); }"}var Mh=new z;function gb(){it.getLuminanceCoefficients(Mh);let t=Mh.x.toFixed(4),e=Mh.y.toFixed(4),n=Mh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${t}, ${e}, ${n} );`,"	return dot( weights, rgb );","}"].join(`
`)}function _b(t){return[t.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",t.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Yo).join(`
`)}function vb(t){let e=[];for(let n in t){let i=t[n];i!==!1&&e.push("#define "+n+" "+i)}return e.join(`
`)}function xb(t,e){let n={},i=t.getProgramParameter(e,t.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=t.getActiveAttrib(e,s),a=r.name,o=1;r.type===t.FLOAT_MAT2&&(o=2),r.type===t.FLOAT_MAT3&&(o=3),r.type===t.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:t.getAttribLocation(e,a),locationSize:o}}return n}function Yo(t){return t!==""}function tg(t,e){let n=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return t.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function ng(t,e){return t.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var yb=/^[ \t]*#include +<([\w\d./]+)>/gm;function hf(t){return t.replace(yb,Mb)}function Mb(t,e){let n=Ke[e];if(n===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return hf(n)}var Sb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ig(t){return t.replace(Sb,bb)}function bb(t,e,n,i){let s="";for(let r=parseInt(e);r<parseInt(n);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function sg(t){let e=`precision ${t.precision} float;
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
#define LOW_PRECISION`),e}var wb={[Oo]:"SHADOWMAP_TYPE_PCF",[ya]:"SHADOWMAP_TYPE_VSM"};function Ab(t){return wb[t.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Eb={[js]:"ENVMAP_MODE_REFRACTION"};function Tb(t){return t.envMap===!1?"ENVMAP_MODE_REFLECTION":Eb[t.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Rb={[Dc]:"ENVMAP_BLENDING_MULTIPLY",[S0]:"ENVMAP_BLENDING_MIX",[b0]:"ENVMAP_BLENDING_ADD"};function Cb(t){return t.envMap===!1?"ENVMAP_BLENDING_NONE":Rb[t.combine]||"ENVMAP_BLENDING_NONE"}function Ib(t,e,n,i){let s=t.getContext(),r=n.defines,a=n.vertexShader,o=n.fragmentShader,l=Ab(n),c=n.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Tb(n),d=Cb(n),u=_b(n),p=vb(r),_=s.createProgram(),v,f,m=n.glslVersion?"#version "+n.glslVersion+`
`:"";n.isRawShaderMaterial?(v=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p].filter(Yo).join(`
`),v.length>0&&(v+=`
`),f=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p].filter(Yo).join(`
`),f.length>0&&(f+=`
`)):(v=[sg(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p,n.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",n.batching?"#define USE_BATCHING":"",n.batchingColor?"#define USE_BATCHING_COLOR":"",n.instancing?"#define USE_INSTANCING":"",n.instancingColor?"#define USE_INSTANCING_COLOR":"",n.instancingMorph?"#define USE_INSTANCING_MORPH":"",n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.map?"#define USE_MAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+h:"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.displacementMap?"#define USE_DISPLACEMENTMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.mapUv?"#define MAP_UV "+n.mapUv:"",n.alphaMapUv?"#define ALPHAMAP_UV "+n.alphaMapUv:"",n.lightMapUv?"#define LIGHTMAP_UV "+n.lightMapUv:"",n.aoMapUv?"#define AOMAP_UV "+n.aoMapUv:"",n.emissiveMapUv?"#define EMISSIVEMAP_UV "+n.emissiveMapUv:"",n.bumpMapUv?"#define BUMPMAP_UV "+n.bumpMapUv:"",n.normalMapUv?"#define NORMALMAP_UV "+n.normalMapUv:"",n.displacementMapUv?"#define DISPLACEMENTMAP_UV "+n.displacementMapUv:"",n.metalnessMapUv?"#define METALNESSMAP_UV "+n.metalnessMapUv:"",n.roughnessMapUv?"#define ROUGHNESSMAP_UV "+n.roughnessMapUv:"",n.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+n.anisotropyMapUv:"",n.clearcoatMapUv?"#define CLEARCOATMAP_UV "+n.clearcoatMapUv:"",n.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+n.clearcoatNormalMapUv:"",n.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+n.clearcoatRoughnessMapUv:"",n.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+n.diffuseRoughnessMapUv:"",n.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+n.iridescenceMapUv:"",n.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+n.iridescenceThicknessMapUv:"",n.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+n.sheenColorMapUv:"",n.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+n.sheenRoughnessMapUv:"",n.specularMapUv?"#define SPECULARMAP_UV "+n.specularMapUv:"",n.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+n.specularColorMapUv:"",n.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+n.specularIntensityMapUv:"",n.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+n.transmissionMapUv:"",n.thicknessMapUv?"#define THICKNESSMAP_UV "+n.thicknessMapUv:"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexNormals?"#define HAS_NORMAL":"",n.vertexColors?"#define USE_COLOR":"",n.vertexAlphas?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.flatShading?"#define FLAT_SHADED":"",n.skinning?"#define USE_SKINNING":"",n.morphTargets?"#define USE_MORPHTARGETS":"",n.morphNormals&&n.flatShading===!1?"#define USE_MORPHNORMALS":"",n.morphColors?"#define USE_MORPHCOLORS":"",n.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+n.morphTextureStride:"",n.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+n.morphTargetsCount:"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+l:"",n.sizeAttenuation?"#define USE_SIZEATTENUATION":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Yo).join(`
`),f=[sg(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p,n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",n.map?"#define USE_MAP":"",n.matcap?"#define USE_MATCAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+c:"",n.envMap?"#define "+h:"",n.envMap?"#define "+d:"",n.envMapPMREM?"#define ENVMAP_MAX_LOD "+n.envMapMaxLod+".0":"",n.envMapPMREM?"#define ENVMAP_SIZE "+n.envMapSize+".0":"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoat?"#define USE_CLEARCOAT":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",n.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",n.dispersion?"#define USE_DISPERSION":"",n.retroreflection?"#define USE_RETROREFLECTION":"",n.iridescence?"#define USE_IRIDESCENCE":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaTest?"#define USE_ALPHATEST":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.sheen?"#define USE_SHEEN":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexColors||n.instancingColor?"#define USE_COLOR":"",n.vertexAlphas||n.batchingColor?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.gradientMap?"#define USE_GRADIENTMAP":"",n.flatShading?"#define FLAT_SHADED":"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+l:"",n.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",n.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",n.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",n.toneMapping!==Wi?"#define TONE_MAPPING":"",n.toneMapping!==Wi?Ke.tonemapping_pars_fragment:"",n.toneMapping!==Wi?mb("toneMapping",n.toneMapping):"",n.dithering?"#define DITHERING":"",n.opaque?"#define OPAQUE":"",Ke.colorspace_pars_fragment,fb("linearToOutputTexel",n.outputColorSpace),gb(),n.useDepthPacking?"#define DEPTH_PACKING "+n.depthPacking:"",`
`].filter(Yo).join(`
`)),a=hf(a),a=tg(a,n),a=ng(a,n),o=hf(o),o=tg(o,n),o=ng(o,n),a=ig(a),o=ig(o),n.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,v=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,f=["#define varying in",n.glslVersion===Jd?"":"layout(location = 0) out highp vec4 pc_fragColor;",n.glslVersion===Jd?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let S=m+v+a,T=m+f+o,M=Z0(s,s.VERTEX_SHADER,S),A=Z0(s,s.FRAGMENT_SHADER,T);s.attachShader(_,M),s.attachShader(_,A),n.index0AttributeName!==void 0?s.bindAttribLocation(_,0,n.index0AttributeName):n.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function b(R){if(t.debug.checkShaderErrors){let N=s.getProgramInfoLog(_)||"",F=s.getShaderInfoLog(M)||"",L=s.getShaderInfoLog(A)||"",B=N.trim(),H=F.trim(),j=L.trim(),V=!0,K=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(V=!1,typeof t.debug.onShaderError=="function")t.debug.onShaderError(s,_,M,A);else{let W=eg(s,M,"vertex"),Z=eg(s,A,"fragment");ke("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+B+`
`+W+`
`+Z)}else B!==""?Ge("WebGLProgram: Program Info Log:",B):(H===""||j==="")&&(K=!1);K&&(R.diagnostics={runnable:V,programLog:B,vertexShader:{log:H,prefix:v},fragmentShader:{log:j,prefix:f}})}s.deleteShader(M),s.deleteShader(A),g=new ba(s,_),w=xb(s,_)}let g;this.getUniforms=function(){return g===void 0&&b(this),g};let w;this.getAttributes=function(){return w===void 0&&b(this),w};let I=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(_,cb)),I},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=hb++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=M,this.fragmentShader=A,this}var Pb=0,uf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,n,i){let s=this._getShaderCacheForMaterial(e);return s.has(n)===!1&&(s.add(n),n.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let n=this.materialCache.get(e);for(let i of n)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let n=this.materialCache,i=n.get(e);return i===void 0&&(i=new Set,n.set(e,i)),i}_getShaderStage(e){let n=this.shaderCache,i=n.get(e);return i===void 0&&(i=new df(e),n.set(e,i)),i}},df=class{constructor(e){this.id=Pb++,this.code=e,this.usedTimes=0}};function Lb(t){return t===Js||t===Wo||t===Xo}function Db(t,e,n,i,s,r){let a=new go,o=new uf,l=new Set,c=[],h=new Map,d=i.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(g){return l.add(g),g===0?"uv":`uv${g}`}function _(g,w,I,R,N,F){let L=R.fog,B=N.geometry,H=g.isMeshStandardMaterial||g.isMeshLambertMaterial||g.isMeshPhongMaterial?R.environment:null,j=g.isMeshStandardMaterial||g.isMeshLambertMaterial&&!g.envMap||g.isMeshPhongMaterial&&!g.envMap,V=e.get(g.envMap||H,j),K=u[g.type],W=i.precision;g.precision!==null&&(W=i.getMaxPrecision(g.precision),W!==g.precision&&Ge("WebGLProgram.getParameters:",g.precision,"not supported, using",W,"instead."));let Z=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,ve=Z!==void 0?Z.length:0,ye=0;B.morphAttributes.position!==void 0&&(ye=1),B.morphAttributes.normal!==void 0&&(ye=2),B.morphAttributes.color!==void 0&&(ye=3);let et,Y,me,be;if(K){let de=qi[K];et=de.vertexShader,Y=de.fragmentShader}else{et=g.vertexShader,Y=g.fragmentShader;let de=o.getVertexShaderStage(g),Je=o.getFragmentShaderStage(g);o.update(g,de,Je),me=de.id,be=Je.id}let Ne=t.getRenderTarget(),ge=t.state.buffers.depth.getReversed(),$e=N.isInstancedMesh===!0,Ht=N.isBatchedMesh===!0,Ue=!!g.map,gt=!!g.matcap,Rt=!!V,tt=Rt&&V.isPMREMTexture===!0,an=!!g.aoMap,Nt=!!g.lightMap,Yn=!!g.bumpMap&&g.wireframe===!1,Ct=!!g.normalMap,ui=!!g.displacementMap,on=!!g.emissiveMap,On=!!g.metalnessMap,jn=!!g.roughnessMap,Jn=g.anisotropy>0,D=g.clearcoat>0,Kn=g.diffuseRoughness>0,It=g.dispersion>0,Pt=g.retroreflectivity>0,ae=g.iridescence>0,Jt=g.sheen>0,Oe=g.transmission>0,We=Jn&&!!g.anisotropyMap,E=D&&!!g.clearcoatMap,x=D&&!!g.clearcoatNormalMap,U=D&&!!g.clearcoatRoughnessMap,Q=Kn&&!!g.diffuseRoughnessMap,J=ae&&!!g.iridescenceMap,se=ae&&!!g.iridescenceThicknessMap,oe=Jt&&!!g.sheenColorMap,$=Jt&&!!g.sheenRoughnessMap,q=!!g.specularMap,re=!!g.specularColorMap,Me=!!g.specularIntensityMap,C=Oe&&!!g.transmissionMap,X=Oe&&!!g.thicknessMap,ee=!!g.gradientMap,ne=!!g.alphaMap,he=g.alphaTest>0,ue=!!g.alphaHash,Be=!!g.extensions,te=Wi;g.toneMapped&&(Ne===null||Ne.isXRRenderTarget===!0)&&(te=t.toneMapping);let qe=tt?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,Re={shaderID:K,shaderType:g.type,shaderName:g.name,vertexShader:et,fragmentShader:Y,defines:g.defines,customVertexShaderID:me,customFragmentShaderID:be,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:W,batching:Ht,batchingColor:Ht&&N._colorsTexture!==null,instancing:$e,instancingColor:$e&&N.instanceColor!==null,instancingMorph:$e&&N.morphTexture!==null,outputColorSpace:Ne===null?t.outputColorSpace:Ne.isXRRenderTarget===!0?Ne.texture.colorSpace:it.workingColorSpace,alphaToCoverage:!!g.alphaToCoverage,map:Ue,matcap:gt,envMap:Rt,envMapMode:Rt&&V.mapping,envMapPMREM:tt,envMapMaxLod:tt?qe.length-1:null,envMapSize:tt?qe[0].width:null,aoMap:an,lightMap:Nt,bumpMap:Yn,normalMap:Ct,displacementMap:ui,emissiveMap:on,normalMapObjectSpace:Ct&&g.normalMapType===E0,normalMapTangentSpace:Ct&&g.normalMapType===vh,packedNormalMap:Ct&&g.normalMapType===vh&&Lb(g.normalMap.format),metalnessMap:On,roughnessMap:jn,anisotropy:Jn,anisotropyMap:We,clearcoat:D,clearcoatMap:E,clearcoatNormalMap:x,clearcoatRoughnessMap:U,diffuseRoughness:Kn,diffuseRoughnessMap:Q,dispersion:It,retroreflection:Pt,iridescence:ae,iridescenceMap:J,iridescenceThicknessMap:se,sheen:Jt,sheenColorMap:oe,sheenRoughnessMap:$,specularMap:q,specularColorMap:re,specularIntensityMap:Me,transmission:Oe,transmissionMap:C,thicknessMap:X,gradientMap:ee,opaque:g.transparent===!1&&g.blending===Ma&&g.alphaToCoverage===!1,alphaMap:ne,alphaTest:he,alphaHash:ue,combine:g.combine,mapUv:Ue&&p(g.map.channel),aoMapUv:an&&p(g.aoMap.channel),lightMapUv:Nt&&p(g.lightMap.channel),bumpMapUv:Yn&&p(g.bumpMap.channel),normalMapUv:Ct&&p(g.normalMap.channel),displacementMapUv:ui&&p(g.displacementMap.channel),emissiveMapUv:on&&p(g.emissiveMap.channel),metalnessMapUv:On&&p(g.metalnessMap.channel),roughnessMapUv:jn&&p(g.roughnessMap.channel),anisotropyMapUv:We&&p(g.anisotropyMap.channel),clearcoatMapUv:E&&p(g.clearcoatMap.channel),clearcoatNormalMapUv:x&&p(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:U&&p(g.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Q&&p(g.diffuseRoughnessMap.channel),iridescenceMapUv:J&&p(g.iridescenceMap.channel),iridescenceThicknessMapUv:se&&p(g.iridescenceThicknessMap.channel),sheenColorMapUv:oe&&p(g.sheenColorMap.channel),sheenRoughnessMapUv:$&&p(g.sheenRoughnessMap.channel),specularMapUv:q&&p(g.specularMap.channel),specularColorMapUv:re&&p(g.specularColorMap.channel),specularIntensityMapUv:Me&&p(g.specularIntensityMap.channel),transmissionMapUv:C&&p(g.transmissionMap.channel),thicknessMapUv:X&&p(g.thicknessMap.channel),alphaMapUv:ne&&p(g.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(Ct||Jn),vertexNormals:!!B.attributes.normal,vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!B.attributes.uv&&(Ue||ne),fog:!!L,useFog:g.fog===!0,fogExp2:!!L&&L.isFogExp2,flatShading:g.wireframe===!1&&(g.flatShading===!0||B.attributes.normal===void 0&&Ct===!1&&(g.isMeshLambertMaterial||g.isMeshPhongMaterial||g.isMeshStandardMaterial||g.isMeshPhysicalMaterial)),sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ge,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:B.attributes.position!==void 0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:ve,morphTextureStride:ye,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbeGrids:F.filter(de=>de.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:g.dithering,shadowMapEnabled:t.shadowMap.enabled&&I.length>0,shadowMapType:t.shadowMap.type,toneMapping:te,decodeVideoTexture:Ue&&g.map.isVideoTexture===!0&&it.getTransfer(g.map.colorSpace)===pt,decodeVideoTextureEmissive:on&&g.emissiveMap.isVideoTexture===!0&&it.getTransfer(g.emissiveMap.colorSpace)===pt,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===In,flipSided:g.side===bn,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:Be&&g.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Be&&g.extensions.multiDraw===!0||Ht)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return Re.vertexUv1s=l.has(1),Re.vertexUv2s=l.has(2),Re.vertexUv3s=l.has(3),l.clear(),Re}function v(g){let w=[];if(g.shaderID?w.push(g.shaderID):(w.push(g.customVertexShaderID),w.push(g.customFragmentShaderID)),g.defines!==void 0)for(let I in g.defines)w.push(I),w.push(g.defines[I]);return g.isRawShaderMaterial===!1&&(f(w,g),m(w,g)),w.push(g.customProgramCacheKey),w.join()}function f(g,w){g.push(w.precision),g.push(w.outputColorSpace),g.push(w.envMapMode),g.push(w.envMapPMREM),g.push(w.envMapMaxLod),g.push(w.envMapSize),g.push(w.mapUv),g.push(w.alphaMapUv),g.push(w.lightMapUv),g.push(w.aoMapUv),g.push(w.bumpMapUv),g.push(w.normalMapUv),g.push(w.displacementMapUv),g.push(w.emissiveMapUv),g.push(w.metalnessMapUv),g.push(w.roughnessMapUv),g.push(w.anisotropyMapUv),g.push(w.clearcoatMapUv),g.push(w.clearcoatNormalMapUv),g.push(w.clearcoatRoughnessMapUv),g.push(w.diffuseRoughnessMapUv),g.push(w.iridescenceMapUv),g.push(w.iridescenceThicknessMapUv),g.push(w.sheenColorMapUv),g.push(w.sheenRoughnessMapUv),g.push(w.specularMapUv),g.push(w.specularColorMapUv),g.push(w.specularIntensityMapUv),g.push(w.transmissionMapUv),g.push(w.thicknessMapUv),g.push(w.combine),g.push(w.fogExp2),g.push(w.sizeAttenuation),g.push(w.morphTargetsCount),g.push(w.numSunLights),g.push(w.numDirLights),g.push(w.numPointLights),g.push(w.numSpotLights),g.push(w.numSpotLightMaps),g.push(w.numHemiLights),g.push(w.numRectAreaLights),g.push(w.numSunLightShadows),g.push(w.numDirLightShadows),g.push(w.numPointLightShadows),g.push(w.numSpotLightShadows),g.push(w.numSpotLightShadowsWithMaps),g.push(w.numLightProbeGrids),g.push(w.shadowMapType),g.push(w.toneMapping),g.push(w.numClippingPlanes),g.push(w.numClipIntersection),g.push(w.depthPacking)}function m(g,w){a.disableAll(),w.instancing&&a.enable(0),w.instancingColor&&a.enable(1),w.instancingMorph&&a.enable(2),w.matcap&&a.enable(3),w.envMap&&a.enable(4),w.normalMapObjectSpace&&a.enable(5),w.normalMapTangentSpace&&a.enable(6),w.clearcoat&&a.enable(7),w.iridescence&&a.enable(8),w.alphaTest&&a.enable(9),w.vertexColors&&a.enable(10),w.vertexAlphas&&a.enable(11),w.vertexUv1s&&a.enable(12),w.vertexUv2s&&a.enable(13),w.vertexUv3s&&a.enable(14),w.vertexTangents&&a.enable(15),w.anisotropy&&a.enable(16),w.alphaHash&&a.enable(17),w.batching&&a.enable(18),w.dispersion&&a.enable(19),w.retroreflection&&a.enable(24),w.diffuseRoughness&&a.enable(25),w.batchingColor&&a.enable(20),w.gradientMap&&a.enable(21),w.packedNormalMap&&a.enable(22),w.vertexNormals&&a.enable(23),g.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),w.numLightProbeGrids>0&&a.enable(22),w.hasPositionAttribute&&a.enable(23),g.push(a.mask)}function S(g){let w=u[g.type],I;if(w){let R=qi[w];I=k0.clone(R.uniforms)}else I=g.uniforms;return I}function T(g,w){let I=h.get(w);return I!==void 0?++I.usedTimes:(I=new Ib(t,w,g,s),c.push(I),h.set(w,I)),I}function M(g){if(--g.usedTimes===0){let w=c.indexOf(g);c[w]=c[c.length-1],c.pop(),h.delete(g.cacheKey),g.destroy()}}function A(g){o.remove(g)}function b(){o.dispose()}return{getParameters:_,getProgramCacheKey:v,getUniforms:S,acquireProgram:T,releaseProgram:M,releaseShaderCache:A,programs:c,dispose:b}}function Nb(){let t=new WeakMap;function e(a){return t.has(a)}function n(a){let o=t.get(a);return o===void 0&&(o={},t.set(a,o)),o}function i(a){t.delete(a)}function s(a,o,l){t.get(a)[o]=l}function r(){t=new WeakMap}return{has:e,get:n,remove:i,update:s,dispose:r}}function Fb(t,e){return t.groupOrder!==e.groupOrder?t.groupOrder-e.groupOrder:t.renderOrder!==e.renderOrder?t.renderOrder-e.renderOrder:t.material.id!==e.material.id?t.material.id-e.material.id:t.materialVariant!==e.materialVariant?t.materialVariant-e.materialVariant:t.z!==e.z?t.z-e.z:t.id-e.id}function rg(t,e){return t.groupOrder!==e.groupOrder?t.groupOrder-e.groupOrder:t.renderOrder!==e.renderOrder?t.renderOrder-e.renderOrder:t.z!==e.z?e.z-t.z:t.id-e.id}function ag(){let t=[],e=0,n=[],i=[],s=[];function r(){e=0,n.length=0,i.length=0,s.length=0}function a(u){let p=0;return u.isInstancedMesh&&(p+=2),u.isSkinnedMesh&&(p+=1),p}function o(u,p,_,v,f,m){let S=t[e];return S===void 0?(S={id:u.id,object:u,geometry:p,material:_,materialVariant:a(u),groupOrder:v,renderOrder:u.renderOrder,z:f,group:m},t[e]=S):(S.id=u.id,S.object=u,S.geometry=p,S.material=_,S.materialVariant=a(u),S.groupOrder=v,S.renderOrder=u.renderOrder,S.z=f,S.group=m),e++,S}function l(u,p,_,v,f,m,S){S.reversedDepth===!0&&(f=-f);let T=o(u,p,_,v,f,m);_.transmission>0?i.push(T):_.transparent===!0?s.push(T):n.push(T)}function c(u,p,_,v,f,m){let S=o(u,p,_,v,f,m);_.transmission>0?i.unshift(S):_.transparent===!0?s.unshift(S):n.unshift(S)}function h(u,p){n.length>1&&n.sort(u||Fb),i.length>1&&i.sort(p||rg),s.length>1&&s.sort(p||rg)}function d(){for(let u=e,p=t.length;u<p;u++){let _=t[u];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:n,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function Ub(){let t=new WeakMap;function e(i,s){let r=t.get(i),a;return r===void 0?(a=new ag,t.set(i,[a])):s>=r.length?(a=new ag,r.push(a)):a=r[s],a}function n(){t=new WeakMap}return{get:e,dispose:n}}function Ob(){let t={};return{get:function(e){if(t[e.id]!==void 0)return t[e.id];let n;switch(e.type){case"SunLight":case"DirectionalLight":n={direction:new z,color:new je};break;case"SpotLight":n={position:new z,direction:new z,color:new je,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":n={position:new z,color:new je,distance:0,decay:0};break;case"HemisphereLight":n={direction:new z,skyColor:new je,groundColor:new je};break;case"RectAreaLight":n={color:new je,position:new z,halfWidth:new z,halfHeight:new z};break}return t[e.id]=n,n}}}function Bb(){let t={};return{get:function(e){if(t[e.id]!==void 0)return t[e.id];let n;switch(e.type){case"SunLight":case"DirectionalLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye};break;case"SpotLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye};break;case"PointLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye,shadowCameraNear:1,shadowCameraFar:1e3};break}return t[e.id]=n,n}}}var kb=0;function zb(t,e){return(e.castShadow?2:0)-(t.castShadow?2:0)+(e.map?1:0)-(t.map?1:0)}function Gb(t){let e=new Ob,n=Bb(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new z,r=new yt,a=new yt;function o(c){let h=0,d=0,u=0,p=0,_=0,v=0,f=0,m=0,S=0,T=0,M=0,A=0,b=0,g=0,w=0,I=0;c.sort(zb);for(let N=0,F=c.length;N<F;N++){let L=c[N],B=L.color,H=L.intensity,j=L.distance,V=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===Js?V=L.shadow.map.texture:V=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=B.r*H,d+=B.g*H,u+=B.b*H;else if(L.isSunLight){let K=e.get(L);if(K.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let W=L.shadow,Z=n.get(L);Z.shadowIntensity=W.intensity,Z.shadowBias=W.bias,Z.shadowNormalBias=W.normalBias,Z.shadowRadius=W.radius,Z.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),i.sunShadow[_]=Z,i.sunShadowMap[_]=V;let ve=W.getViewportCount();for(let ye=0;ye<ve;ye++)i.sunShadowMatrix[v+ye]=W.getMatrix(ye),i.sunShadowCascade[v+ye]=W._cascadeData[ye];v+=ve,_++}i.sun[p]=K,p++}else if(L.isDirectionalLight){let K=e.get(L);if(K.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let W=L.shadow,Z=n.get(L);Z.shadowIntensity=W.intensity,Z.shadowBias=W.bias,Z.shadowNormalBias=W.normalBias,Z.shadowRadius=W.radius,Z.shadowMapSize=W.mapSize,i.directionalShadow[f]=Z,i.directionalShadowMap[f]=V,i.directionalShadowMatrix[f]=L.shadow.matrix,A++}i.directional[f]=K,f++}else if(L.isSpotLight){let K=e.get(L);K.position.setFromMatrixPosition(L.matrixWorld),K.color.copy(B).multiplyScalar(H),K.distance=j,K.coneCos=Math.cos(L.angle),K.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),K.decay=L.decay,i.spot[S]=K;let W=L.shadow;if(L.map&&(i.spotLightMap[w]=L.map,w++,W.updateMatrices(L),L.castShadow&&I++),i.spotLightMatrix[S]=W.matrix,L.castShadow){let Z=n.get(L);Z.shadowIntensity=W.intensity,Z.shadowBias=W.bias,Z.shadowNormalBias=W.normalBias,Z.shadowRadius=W.radius,Z.shadowMapSize=W.mapSize,i.spotShadow[S]=Z,i.spotShadowMap[S]=V,g++}S++}else if(L.isRectAreaLight){let K=e.get(L);K.color.copy(B).multiplyScalar(H),K.halfWidth.set(L.width*.5,0,0),K.halfHeight.set(0,L.height*.5,0),i.rectArea[T]=K,T++}else if(L.isPointLight){let K=e.get(L);if(K.color.copy(L.color).multiplyScalar(L.intensity),K.distance=L.distance,K.decay=L.decay,L.castShadow){let W=L.shadow,Z=n.get(L);Z.shadowIntensity=W.intensity,Z.shadowBias=W.bias,Z.shadowNormalBias=W.normalBias,Z.shadowRadius=W.radius,Z.shadowMapSize=W.mapSize,Z.shadowCameraNear=W.camera.near,Z.shadowCameraFar=W.camera.far,i.pointShadow[m]=Z,i.pointShadowMap[m]=V,i.pointShadowMatrix[m]=L.shadow.matrix,b++}i.point[m]=K,m++}else if(L.isHemisphereLight){let K=e.get(L);K.skyColor.copy(L.color).multiplyScalar(H),K.groundColor.copy(L.groundColor).multiplyScalar(H),i.hemi[M]=K,M++}}T>0&&(t.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=fe.LTC_FLOAT_1,i.rectAreaLTC2=fe.LTC_FLOAT_2):(i.rectAreaLTC1=fe.LTC_HALF_1,i.rectAreaLTC2=fe.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=d,i.ambient[2]=u;let R=i.hash;(R.sunLength!==p||R.directionalLength!==f||R.pointLength!==m||R.spotLength!==S||R.rectAreaLength!==T||R.hemiLength!==M||R.numSunShadows!==_||R.numDirectionalShadows!==A||R.numPointShadows!==b||R.numSpotShadows!==g||R.numSpotMaps!==w)&&(i.sun.length=p,i.directional.length=f,i.spot.length=S,i.rectArea.length=T,i.point.length=m,i.hemi.length=M,i.sunShadow.length=_,i.sunShadowMap.length=_,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=b,i.pointShadowMap.length=b,i.pointShadowMatrix.length=b,i.spotShadow.length=g,i.spotShadowMap.length=g,i.spotLightMatrix.length=g+w-I,i.spotLightMap.length=w,i.numSpotLightShadowsWithMaps=I,R.sunLength=p,R.directionalLength=f,R.pointLength=m,R.spotLength=S,R.rectAreaLength=T,R.hemiLength=M,R.numSunShadows=_,R.numDirectionalShadows=A,R.numPointShadows=b,R.numSpotShadows=g,R.numSpotMaps=w,i.version=kb++)}function l(c,h){let d=0,u=0,p=0,_=0,v=0,f=0,m=h.matrixWorldInverse;for(let S=0,T=c.length;S<T;S++){let M=c[S];if(M.isSunLight){let A=i.sun[d];A.direction.setFromMatrixPosition(M.matrixWorld),A.direction.transformDirection(m),d++}else if(M.isDirectionalLight){let A=i.directional[u];A.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(m),u++}else if(M.isSpotLight){let A=i.spot[_];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(m),A.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(m),_++}else if(M.isRectAreaLight){let A=i.rectArea[v];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(m),a.identity(),r.copy(M.matrixWorld),r.premultiply(m),a.extractRotation(r),A.halfWidth.set(M.width*.5,0,0),A.halfHeight.set(0,M.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),v++}else if(M.isPointLight){let A=i.point[p];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(m),p++}else if(M.isHemisphereLight){let A=i.hemi[f];A.direction.setFromMatrixPosition(M.matrixWorld),A.direction.transformDirection(m),f++}}}return{setup:o,setupView:l,state:i}}function og(t){let e=new Gb(t),n=[],i=[],s=[];function r(d){h.camera=d,n.length=0,i.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):n.push(d)}function o(d){i.push(d)}function l(){e.setup(n),s.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function c(d){e.setupView(n,d)}let h={lightsArray:n,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Vb(t){let e=new WeakMap;function n(s,r=0){let a=e.get(s),o;return a===void 0?(o=new og(t),e.set(s,[o])):r>=a.length?(o=new og(t),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:n,dispose:i}}var Hb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Wb=`uniform sampler2D shadow_pass;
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
}`,Xb=[new z(1,0,0),new z(-1,0,0),new z(0,1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1)],$b=[new z(0,-1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1),new z(0,-1,0),new z(0,-1,0)],lg=new yt,qo=new z,rf=new z;function qb(t,e,n){let i=new Vs,s=new Ye,r=new Ye,a=new St,o=new xc,l=new yc,c={},h=n.maxTextureSize,d={[Ys]:bn,[bn]:Ys,[In]:In},u=new Hi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ye},radius:{value:4}},vertexShader:Hb,fragmentShader:Wb}),p=u.clone();p.defines.HORIZONTAL_PASS=1;let _=new Cn;_.setAttribute("position",new yi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new _t(_,u),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Oo;let m=this.type;this.render=function(b,g,w){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||b.length===0)return;this.type===i0&&(Ge("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Oo);let I=t.getRenderTarget(),R=t.getActiveCubeFace(),N=t.getActiveMipmapLevel(),F=t.state;F.setBlending(yr),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let L=m!==this.type;L&&g.traverse(function(B){B.material&&(Array.isArray(B.material)?B.material.forEach(H=>H.needsUpdate=!0):B.material.needsUpdate=!0)});for(let B=0,H=b.length;B<H;B++){let j=b[B],V=j.shadow;if(V===void 0){Ge("WebGLShadowMap:",j,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let K=V.getFrameExtents();s.multiply(K),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/K.x),s.x=r.x*K.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/K.y),s.y=r.y*K.y,V.mapSize.y=r.y));let W=t.state.buffers.depth.getReversed();if(V.camera._reversedDepth=W,V.map===null||L===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===ya){if(j.isPointLight){Ge("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Gn(s.x,s.y,{format:Js,type:bi,minFilter:Mn,magFilter:Mn,generateMipmaps:!1}),V.map.texture.name=j.name+".shadowMap",V.map.depthTexture=new gs(s.x,s.y,Hn),V.map.depthTexture.name=j.name+".shadowMapDepth",V.map.depthTexture.format=ki,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Dt,V.map.depthTexture.magFilter=Dt}else j.isPointLight?(V.map=new jo(s.x),V.map.depthTexture=new To(s.x,Si)):(V.map=new Gn(s.x,s.y),V.map.depthTexture=new gs(s.x,s.y,Si)),V.map.depthTexture.name=j.name+".shadowMap",V.map.depthTexture.format=ki,this.type===Oo?(V.map.depthTexture.compareFunction=W?Yd:qd,V.map.depthTexture.minFilter=Mn,V.map.depthTexture.magFilter=Mn):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Dt,V.map.depthTexture.magFilter=Dt);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let Z=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();j.isPointLight!==!0&&V.updateMatrices(j,w);let ve=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:w.layers;for(let ye=0;ye<Z;ye++){let et=V.getCamera(ye);if(j.isPointLight){let Y=V.camera,me=V.matrix,be=j.distance||Y.far;be!==Y.far&&(Y.far=be,Y.updateProjectionMatrix()),qo.setFromMatrixPosition(j.matrixWorld),Y.position.copy(qo),rf.copy(Y.position),rf.add(Xb[ye]),Y.up.copy($b[ye]),Y.lookAt(rf),Y.updateMatrixWorld(),me.makeTranslation(-qo.x,-qo.y,-qo.z),lg.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),V._frustum.setFromProjectionMatrix(lg,Y.coordinateSystem,Y.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)t.setRenderTarget(V.map,ye),t.clear();else{ye===0&&(t.setRenderTarget(V.map),t.clear());let Y=V.getViewport(ye);a.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),F.viewport(a)}i=V.getFrustum(ye),M(g,w,et,j,ve,this.type)}V.isPointLightShadow!==!0&&this.type===ya&&S(V,w),V.needsUpdate=!1}m=this.type,f.needsUpdate=!1,t.setRenderTarget(I,R,N)};function S(b,g){let w=e.update(v);u.defines.VSM_SAMPLES!==b.blurSamples&&(u.defines.VSM_SAMPLES=b.blurSamples,p.defines.VSM_SAMPLES=b.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),b.mapPass===null?b.mapPass=new Gn(s.x,s.y,{format:Js,type:bi}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),u.uniforms.shadow_pass.value=b.map.depthTexture,u.uniforms.resolution.value.set(b.map.width,b.map.height),u.uniforms.radius.value=b.radius,t.setRenderTarget(b.mapPass),t.clear(),t.renderBufferDirect(g,null,w,u,v,null),p.uniforms.shadow_pass.value=b.mapPass.texture,p.uniforms.resolution.value.set(b.map.width,b.map.height),p.uniforms.radius.value=b.radius,t.setRenderTarget(b.map),t.clear(),t.renderBufferDirect(g,null,w,p,v,null)}function T(b,g,w,I){let R=null,N=w.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(N!==void 0)R=N;else if(R=w.isPointLight===!0?l:o,t.localClippingEnabled&&g.clipShadows===!0&&Array.isArray(g.clippingPlanes)&&g.clippingPlanes.length!==0||g.displacementMap&&g.displacementScale!==0||g.alphaMap&&g.alphaTest>0||g.map&&g.alphaTest>0||g.alphaToCoverage===!0){let F=R.uuid,L=g.uuid,B=c[F];B===void 0&&(B={},c[F]=B);let H=B[L];H===void 0&&(H=R.clone(),B[L]=H,g.addEventListener("dispose",A)),R=H}if(R.visible=g.visible,R.wireframe=g.wireframe,I===ya?R.side=g.shadowSide!==null?g.shadowSide:g.side:R.side=g.shadowSide!==null?g.shadowSide:d[g.side],R.alphaMap=g.alphaMap,R.alphaTest=g.alphaToCoverage===!0?.5:g.alphaTest,R.map=g.map,R.clipShadows=g.clipShadows,R.clippingPlanes=g.clippingPlanes,R.clipIntersection=g.clipIntersection,R.displacementMap=g.displacementMap,R.displacementScale=g.displacementScale,R.displacementBias=g.displacementBias,R.wireframeLinewidth=g.wireframeLinewidth,R.linewidth=g.linewidth,w.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let F=t.properties.get(R);F.light=w}return R}function M(b,g,w,I,R,N){if(b.visible===!1)return;if(b.layers.test(R)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&N===ya)&&(!b.frustumCulled||b.intersectsFrustum(i))){b.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,b.matrixWorld);let B=e.update(b),H=b.material;if(Array.isArray(H)){let j=B.groups;for(let V=0,K=j.length;V<K;V++){let W=j[V],Z=H[W.materialIndex];if(Z&&Z.visible){let ve=T(b,Z,I,N);b.onBeforeShadow(t,b,g,w,B,ve,W),t.renderBufferDirect(w,null,B,ve,b,W),b.onAfterShadow(t,b,g,w,B,ve,W)}}}else if(H.visible){let j=T(b,H,I,N);b.onBeforeShadow(t,b,g,w,B,j,null),t.renderBufferDirect(w,null,B,j,b,null),b.onAfterShadow(t,b,g,w,B,j,null)}}let L=b.children;for(let B=0,H=L.length;B<H;B++)M(L[B],g,w,I,R,N)}function A(b){b.target.removeEventListener("dispose",A);for(let w in c){let I=c[w],R=b.target.uuid;R in I&&(I[R].dispose(),delete I[R])}}}function Yb(t,e){function n(){let C=!1,X=new St,ee=null,ne=new St(0,0,0,0);return{setMask:function(he){ee!==he&&!C&&(t.colorMask(he,he,he,he),ee=he)},setLocked:function(he){C=he},setClear:function(he,ue,Be,te,qe){qe===!0&&(he*=te,ue*=te,Be*=te),X.set(he,ue,Be,te),ne.equals(X)===!1&&(t.clearColor(he,ue,Be,te),ne.copy(X))},reset:function(){C=!1,ee=null,ne.set(-1,0,0,0)}}}function i(){let C=!1,X=!1,ee=null,ne=null,he=null;return{setReversed:function(ue){if(X!==ue){let Be=e.get("EXT_clip_control");ue?Be.clipControlEXT(Be.LOWER_LEFT_EXT,Be.ZERO_TO_ONE_EXT):Be.clipControlEXT(Be.LOWER_LEFT_EXT,Be.NEGATIVE_ONE_TO_ONE_EXT),X=ue;let te=he;he=null,this.setClear(te)}},getReversed:function(){return X},setTest:function(ue){ue?ge(t.DEPTH_TEST):$e(t.DEPTH_TEST)},setMask:function(ue){ee!==ue&&!C&&(t.depthMask(ue),ee=ue)},setFunc:function(ue){if(X&&(ue=O0[ue]),ne!==ue){switch(ue){case ic:t.depthFunc(t.NEVER);break;case sc:t.depthFunc(t.ALWAYS);break;case rc:t.depthFunc(t.LESS);break;case ha:t.depthFunc(t.LEQUAL);break;case ac:t.depthFunc(t.EQUAL);break;case oc:t.depthFunc(t.GEQUAL);break;case lc:t.depthFunc(t.GREATER);break;case cc:t.depthFunc(t.NOTEQUAL);break;default:t.depthFunc(t.LEQUAL)}ne=ue}},setLocked:function(ue){C=ue},setClear:function(ue){he!==ue&&(he=ue,X&&(ue=1-ue),t.clearDepth(ue))},reset:function(){C=!1,ee=null,ne=null,he=null,X=!1}}}function s(){let C=!1,X=null,ee=null,ne=null,he=null,ue=null,Be=null,te=null,qe=null;return{setTest:function(Re){C||(Re?ge(t.STENCIL_TEST):$e(t.STENCIL_TEST))},setMask:function(Re){X!==Re&&!C&&(t.stencilMask(Re),X=Re)},setFunc:function(Re,de,Je){(ee!==Re||ne!==de||he!==Je)&&(t.stencilFunc(Re,de,Je),ee=Re,ne=de,he=Je)},setOp:function(Re,de,Je){(ue!==Re||Be!==de||te!==Je)&&(t.stencilOp(Re,de,Je),ue=Re,Be=de,te=Je)},setLocked:function(Re){C=Re},setClear:function(Re){qe!==Re&&(t.clearStencil(Re),qe=Re)},reset:function(){C=!1,X=null,ee=null,ne=null,he=null,ue=null,Be=null,te=null,qe=null}}}let r=new n,a=new i,o=new s,l={},c=new WeakMap,h={},d={},u={},p=new WeakMap,_=[],v=null,f=!1,m=null,S=null,T=null,M=null,A=null,b=null,g=null,w=new je(0,0,0),I=0,R=!1,N=null,F=null,L=null,B=null,H=null,j=t.getParameter(t.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,K=0,W=t.getParameter(t.VERSION);W.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(W)[1]),V=K>=1):W.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),V=K>=2);let Z=null,ve={},ye=t.getParameter(t.SCISSOR_BOX),et=t.getParameter(t.VIEWPORT),Y=new St().fromArray(ye),me=new St().fromArray(et);function be(C,X,ee,ne){let he=new Uint8Array(4),ue=t.createTexture();t.bindTexture(C,ue),t.texParameteri(C,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(C,t.TEXTURE_MAG_FILTER,t.NEAREST);for(let Be=0;Be<ee;Be++)C===t.TEXTURE_3D||C===t.TEXTURE_2D_ARRAY?t.texImage3D(X,0,t.RGBA,1,1,ne,0,t.RGBA,t.UNSIGNED_BYTE,he):t.texImage2D(X+Be,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,he);return ue}let Ne={};Ne[t.TEXTURE_2D]=be(t.TEXTURE_2D,t.TEXTURE_2D,1),Ne[t.TEXTURE_CUBE_MAP]=be(t.TEXTURE_CUBE_MAP,t.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ne[t.TEXTURE_2D_ARRAY]=be(t.TEXTURE_2D_ARRAY,t.TEXTURE_2D_ARRAY,1,1),Ne[t.TEXTURE_3D]=be(t.TEXTURE_3D,t.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ge(t.DEPTH_TEST),a.setFunc(ha),Ct(!1),ui(Ed),ge(t.CULL_FACE),Nt(yr);function ge(C){h[C]!==!0&&(t.enable(C),h[C]=!0)}function $e(C){h[C]!==!1&&(t.disable(C),h[C]=!1)}function Ht(C,X){return C===t.FRAMEBUFFER?u[t.DRAW_FRAMEBUFFER]===X&&u[t.READ_FRAMEBUFFER]===X?!1:(t.bindFramebuffer(t.FRAMEBUFFER,X),u[t.DRAW_FRAMEBUFFER]=X,u[t.READ_FRAMEBUFFER]=X,!0):u[C]===X?!1:(t.bindFramebuffer(C,X),u[C]=X,!0)}function Ue(C){return C===t.FRAMEBUFFER&&(C=t.DRAW_FRAMEBUFFER),u[C]||null}function gt(C,X){let ee=_,ne=!1;if(C){ee=p.get(X),ee===void 0&&(ee=[],p.set(X,ee));let he=C.textures;if(ee.length!==he.length||ee[0]!==t.COLOR_ATTACHMENT0){for(let ue=0,Be=he.length;ue<Be;ue++)ee[ue]=t.COLOR_ATTACHMENT0+ue;ee.length=he.length,ne=!0}}else ee[0]!==t.BACK&&(ee[0]=t.BACK,ne=!0);ne&&t.drawBuffers(ee)}function Rt(C){return v!==C?(t.useProgram(C),v=C,!0):!1}let tt={[Mr]:t.FUNC_ADD,[r0]:t.FUNC_SUBTRACT,[a0]:t.FUNC_REVERSE_SUBTRACT};tt[o0]=t.MIN,tt[l0]=t.MAX;let an={[c0]:t.ZERO,[h0]:t.ONE,[u0]:t.SRC_COLOR,[Id]:t.SRC_ALPHA,[_0]:t.SRC_ALPHA_SATURATE,[m0]:t.DST_COLOR,[f0]:t.DST_ALPHA,[d0]:t.ONE_MINUS_SRC_COLOR,[Pd]:t.ONE_MINUS_SRC_ALPHA,[g0]:t.ONE_MINUS_DST_COLOR,[p0]:t.ONE_MINUS_DST_ALPHA,[v0]:t.CONSTANT_COLOR,[x0]:t.ONE_MINUS_CONSTANT_COLOR,[y0]:t.CONSTANT_ALPHA,[M0]:t.ONE_MINUS_CONSTANT_ALPHA};function Nt(C,X,ee,ne,he,ue,Be,te,qe,Re){if(C===yr){f===!0&&($e(t.BLEND),f=!1);return}if(f===!1&&(ge(t.BLEND),f=!0),C!==s0){if(C!==m||Re!==R){if((S!==Mr||A!==Mr)&&(t.blendEquation(t.FUNC_ADD),S=Mr,A=Mr),Re)switch(C){case Ma:t.blendFuncSeparate(t.ONE,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);break;case Td:t.blendFunc(t.ONE,t.ONE);break;case Rd:t.blendFuncSeparate(t.ZERO,t.ONE_MINUS_SRC_COLOR,t.ZERO,t.ONE);break;case Cd:t.blendFuncSeparate(t.DST_COLOR,t.ONE_MINUS_SRC_ALPHA,t.ZERO,t.ONE);break;default:ke("WebGLState: Invalid blending: ",C);break}else switch(C){case Ma:t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);break;case Td:t.blendFuncSeparate(t.SRC_ALPHA,t.ONE,t.ONE,t.ONE);break;case Rd:ke("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Cd:ke("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ke("WebGLState: Invalid blending: ",C);break}T=null,M=null,b=null,g=null,w.set(0,0,0),I=0,m=C,R=Re}return}he=he||X,ue=ue||ee,Be=Be||ne,(X!==S||he!==A)&&(t.blendEquationSeparate(tt[X],tt[he]),S=X,A=he),(ee!==T||ne!==M||ue!==b||Be!==g)&&(t.blendFuncSeparate(an[ee],an[ne],an[ue],an[Be]),T=ee,M=ne,b=ue,g=Be),(te.equals(w)===!1||qe!==I)&&(t.blendColor(te.r,te.g,te.b,qe),w.copy(te),I=qe),m=C,R=!1}function Yn(C,X){C.side===In?$e(t.CULL_FACE):ge(t.CULL_FACE);let ee=C.side===bn;X&&(ee=!ee),Ct(ee),C.blending===Ma&&C.transparent===!1?Nt(yr):Nt(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),a.setFunc(C.depthFunc),a.setTest(C.depthTest),a.setMask(C.depthWrite),r.setMask(C.colorWrite);let ne=C.stencilWrite;o.setTest(ne),ne&&(o.setMask(C.stencilWriteMask),o.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),o.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),On(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?ge(t.SAMPLE_ALPHA_TO_COVERAGE):$e(t.SAMPLE_ALPHA_TO_COVERAGE)}function Ct(C){N!==C&&(C?t.frontFace(t.CW):t.frontFace(t.CCW),N=C)}function ui(C){C!==t0?(ge(t.CULL_FACE),C!==F&&(C===Ed?t.cullFace(t.BACK):C===n0?t.cullFace(t.FRONT):t.cullFace(t.FRONT_AND_BACK))):$e(t.CULL_FACE),F=C}function on(C){C!==L&&(V&&t.lineWidth(C),L=C)}function On(C,X,ee){C?(ge(t.POLYGON_OFFSET_FILL),(B!==X||H!==ee)&&(B=X,H=ee,a.getReversed()&&(X=-X,ee=-ee),t.polygonOffset(X,ee))):$e(t.POLYGON_OFFSET_FILL)}function jn(C){C?ge(t.SCISSOR_TEST):$e(t.SCISSOR_TEST)}function Jn(C){C===void 0&&(C=t.TEXTURE0+j-1),Z!==C&&(t.activeTexture(C),Z=C)}function D(C,X,ee){ee===void 0&&(Z===null?ee=t.TEXTURE0+j-1:ee=Z);let ne=ve[ee];ne===void 0&&(ne={type:void 0,texture:void 0},ve[ee]=ne),(ne.type!==C||ne.texture!==X)&&(Z!==ee&&(t.activeTexture(ee),Z=ee),t.bindTexture(C,X||Ne[C]),ne.type=C,ne.texture=X)}function Kn(){let C=ve[Z];C!==void 0&&C.type!==void 0&&(t.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)}function It(){try{t.compressedTexImage2D(...arguments)}catch(C){ke("WebGLState:",C)}}function Pt(){try{t.compressedTexImage3D(...arguments)}catch(C){ke("WebGLState:",C)}}function ae(){try{t.texSubImage2D(...arguments)}catch(C){ke("WebGLState:",C)}}function Jt(){try{t.texSubImage3D(...arguments)}catch(C){ke("WebGLState:",C)}}function Oe(){try{t.compressedTexSubImage2D(...arguments)}catch(C){ke("WebGLState:",C)}}function We(){try{t.compressedTexSubImage3D(...arguments)}catch(C){ke("WebGLState:",C)}}function E(){try{t.texStorage2D(...arguments)}catch(C){ke("WebGLState:",C)}}function x(){try{t.texStorage3D(...arguments)}catch(C){ke("WebGLState:",C)}}function U(){try{t.texImage2D(...arguments)}catch(C){ke("WebGLState:",C)}}function Q(){try{t.texImage3D(...arguments)}catch(C){ke("WebGLState:",C)}}function J(C){return d[C]!==void 0?d[C]:t.getParameter(C)}function se(C,X){d[C]!==X&&(t.pixelStorei(C,X),d[C]=X)}function oe(C){Y.equals(C)===!1&&(t.scissor(C.x,C.y,C.z,C.w),Y.copy(C))}function $(C){me.equals(C)===!1&&(t.viewport(C.x,C.y,C.z,C.w),me.copy(C))}function q(C,X){let ee=c.get(X);ee===void 0&&(ee=new WeakMap,c.set(X,ee));let ne=ee.get(C);ne===void 0&&(ne=t.getUniformBlockIndex(X,C.name),t.uniformBlockBinding(X,ne,ne),ee.set(C,ne))}function re(C,X,ee){let he=c.get(X).get(C);l[he]!==ee&&(t.bindBufferBase(t.UNIFORM_BUFFER,he,ee),l[he]=ee)}function Me(){t.disable(t.BLEND),t.disable(t.CULL_FACE),t.disable(t.DEPTH_TEST),t.disable(t.POLYGON_OFFSET_FILL),t.disable(t.SCISSOR_TEST),t.disable(t.STENCIL_TEST),t.disable(t.SAMPLE_ALPHA_TO_COVERAGE),t.blendEquation(t.FUNC_ADD),t.blendFunc(t.ONE,t.ZERO),t.blendFuncSeparate(t.ONE,t.ZERO,t.ONE,t.ZERO),t.blendColor(0,0,0,0),t.colorMask(!0,!0,!0,!0),t.clearColor(0,0,0,0),t.depthMask(!0),t.depthFunc(t.LESS),a.setReversed(!1),t.clearDepth(1),t.stencilMask(4294967295),t.stencilFunc(t.ALWAYS,0,4294967295),t.stencilOp(t.KEEP,t.KEEP,t.KEEP),t.clearStencil(0),t.cullFace(t.BACK),t.frontFace(t.CCW),t.polygonOffset(0,0),t.activeTexture(t.TEXTURE0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),t.useProgram(null),t.lineWidth(1),t.scissor(0,0,t.canvas.width,t.canvas.height),t.viewport(0,0,t.canvas.width,t.canvas.height),t.pixelStorei(t.PACK_ALIGNMENT,4),t.pixelStorei(t.UNPACK_ALIGNMENT,4),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,t.BROWSER_DEFAULT_WEBGL),t.pixelStorei(t.PACK_ROW_LENGTH,0),t.pixelStorei(t.PACK_SKIP_PIXELS,0),t.pixelStorei(t.PACK_SKIP_ROWS,0),t.pixelStorei(t.UNPACK_ROW_LENGTH,0),t.pixelStorei(t.UNPACK_IMAGE_HEIGHT,0),t.pixelStorei(t.UNPACK_SKIP_PIXELS,0),t.pixelStorei(t.UNPACK_SKIP_ROWS,0),t.pixelStorei(t.UNPACK_SKIP_IMAGES,0),h={},d={},Z=null,ve={},u={},l={},p=new WeakMap,_=[],v=null,f=!1,m=null,S=null,T=null,M=null,A=null,b=null,g=null,w=new je(0,0,0),I=0,R=!1,N=null,F=null,L=null,B=null,H=null,Y.set(0,0,t.canvas.width,t.canvas.height),me.set(0,0,t.canvas.width,t.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ge,disable:$e,bindFramebuffer:Ht,getBoundFramebuffer:Ue,drawBuffers:gt,useProgram:Rt,setBlending:Nt,setMaterial:Yn,setFlipSided:Ct,setCullFace:ui,setLineWidth:on,setPolygonOffset:On,setScissorTest:jn,activeTexture:Jn,bindTexture:D,unbindTexture:Kn,compressedTexImage2D:It,compressedTexImage3D:Pt,texImage2D:U,texImage3D:Q,pixelStorei:se,getParameter:J,updateUBOMapping:q,uniformBlockBinding:re,texStorage2D:E,texStorage3D:x,texSubImage2D:ae,texSubImage3D:Jt,compressedTexSubImage2D:Oe,compressedTexSubImage3D:We,scissor:oe,viewport:$,reset:Me}}function jb(t,e,n,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ye,h=new WeakMap,d=new Set,u,p=new WeakMap,_=new Set,v=new FinalizationRegistry(E=>_.delete(E)),f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(E,x){return f?new OffscreenCanvas(E,x):po("canvas")}function S(E,x,U){let Q=1,J=We(E);if((J.width>U||J.height>U)&&(Q=U/Math.max(J.width,J.height)),Q<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){let se=Math.floor(Q*J.width),oe=Math.floor(Q*J.height);u===void 0&&(u=m(se,oe));let $=x?m(se,oe):u;return $.width=se,$.height=oe,$.getContext("2d").drawImage(E,0,0,se,oe),Ge("WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+se+"x"+oe+")."),$}else return"data"in E&&Ge("WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+")."),E;return E}function T(E){return E.type===Hn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:E.generateMipmaps}function M(E){t.generateMipmap(E)}function A(E){return E.isWebGLCubeRenderTarget?t.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?t.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?t.TEXTURE_2D_ARRAY:t.TEXTURE_2D}function b(E,x,U,Q,J,se=!1){if(E!==null){if(t[E]!==void 0)return t[E];Ge("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let oe;Q&&(oe=e.get("EXT_texture_norm16"),oe||Ge("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let $=x;if(x===t.RED&&(U===t.FLOAT&&($=t.R32F),U===t.HALF_FLOAT&&($=t.R16F),U===t.UNSIGNED_BYTE&&($=t.R8),U===t.UNSIGNED_SHORT&&oe&&($=oe.R16_EXT),U===t.SHORT&&oe&&($=oe.R16_SNORM_EXT)),x===t.RED_INTEGER&&(U===t.UNSIGNED_BYTE&&($=t.R8UI),U===t.UNSIGNED_SHORT&&($=t.R16UI),U===t.UNSIGNED_INT&&($=t.R32UI),U===t.BYTE&&($=t.R8I),U===t.SHORT&&($=t.R16I),U===t.INT&&($=t.R32I)),x===t.RG&&(U===t.FLOAT&&($=t.RG32F),U===t.HALF_FLOAT&&($=t.RG16F),U===t.UNSIGNED_BYTE&&($=t.RG8),U===t.UNSIGNED_SHORT&&oe&&($=oe.RG16_EXT),U===t.SHORT&&oe&&($=oe.RG16_SNORM_EXT)),x===t.RG_INTEGER&&(U===t.UNSIGNED_BYTE&&($=t.RG8UI),U===t.UNSIGNED_SHORT&&($=t.RG16UI),U===t.UNSIGNED_INT&&($=t.RG32UI),U===t.BYTE&&($=t.RG8I),U===t.SHORT&&($=t.RG16I),U===t.INT&&($=t.RG32I)),x===t.RGB_INTEGER&&(U===t.UNSIGNED_BYTE&&($=t.RGB8UI),U===t.UNSIGNED_SHORT&&($=t.RGB16UI),U===t.UNSIGNED_INT&&($=t.RGB32UI),U===t.BYTE&&($=t.RGB8I),U===t.SHORT&&($=t.RGB16I),U===t.INT&&($=t.RGB32I)),x===t.RGBA_INTEGER&&(U===t.UNSIGNED_BYTE&&($=t.RGBA8UI),U===t.UNSIGNED_SHORT&&($=t.RGBA16UI),U===t.UNSIGNED_INT&&($=t.RGBA32UI),U===t.BYTE&&($=t.RGBA8I),U===t.SHORT&&($=t.RGBA16I),U===t.INT&&($=t.RGBA32I)),x===t.RGB&&(U===t.UNSIGNED_SHORT&&oe&&($=oe.RGB16_EXT),U===t.SHORT&&oe&&($=oe.RGB16_SNORM_EXT),U===t.UNSIGNED_INT_5_9_9_9_REV&&($=t.RGB9_E5),U===t.UNSIGNED_INT_10F_11F_11F_REV&&($=t.R11F_G11F_B10F)),x===t.RGBA){let q=se?fo:it.getTransfer(J);U===t.FLOAT&&($=t.RGBA32F),U===t.HALF_FLOAT&&($=t.RGBA16F),U===t.UNSIGNED_BYTE&&($=q===pt?t.SRGB8_ALPHA8:t.RGBA8),U===t.UNSIGNED_SHORT&&oe&&($=oe.RGBA16_EXT),U===t.SHORT&&oe&&($=oe.RGBA16_SNORM_EXT),U===t.UNSIGNED_SHORT_4_4_4_4&&($=t.RGBA4),U===t.UNSIGNED_SHORT_5_5_5_1&&($=t.RGB5_A1)}return($===t.R16F||$===t.R32F||$===t.RG16F||$===t.RG32F||$===t.RGBA16F||$===t.RGBA32F)&&e.get("EXT_color_buffer_float"),$}function g(E,x){let U;return E?x===null||x===Si||x===br?U=t.DEPTH24_STENCIL8:x===Hn?U=t.DEPTH32F_STENCIL8:x===Sa&&(U=t.DEPTH24_STENCIL8,Ge("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Si||x===br?U=t.DEPTH_COMPONENT24:x===Hn?U=t.DEPTH_COMPONENT32F:x===Sa&&(U=t.DEPTH_COMPONENT16),U}function w(E,x){return T(E)===!0||E.isFramebufferTexture&&E.minFilter!==Dt&&E.minFilter!==Mn?Math.log2(Math.max(x.width,x.height))+1:E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?x.mipmaps.length:1}function I(E){let x=new WeakRef(E);i.get(E).__ref=x,_.add(x),v.register(E,x,x)}function R(E){let x=i.get(E).__ref;x!==void 0&&(_.delete(x),v.unregister(x))}function N(E){L(E.target)}function F(E){B(E.target)}function L(E){E.removeEventListener("dispose",N),R(E),j(E),E.isVideoTexture&&h.delete(E),E.isHTMLTexture&&d.delete(E)}function B(E){E.removeEventListener("dispose",F),R(E),K(E)}function H(){for(let E of _){let x=E.deref();x!==void 0&&(x.isRenderTarget===!0?B(x):L(x))}_.clear(),d.clear()}function j(E){let x=i.get(E);if(x.__webglInit===void 0)return;let U=E.source,Q=p.get(U);if(Q){let J=Q[x.__cacheKey];J.usedTimes--,J.usedTimes===0&&V(E),Object.keys(Q).length===0&&p.delete(U)}i.remove(E)}function V(E){let x=i.get(E);t.deleteTexture(x.__webglTexture);let U=E.source,Q=p.get(U);delete Q[x.__cacheKey],a.memory.textures--}function K(E){let x=i.get(E);x.__depthDisposeCallback&&x.__depthDisposeCallback();let U=E.depthTexture;if(U&&U.renderTarget===E&&L(U),E.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(x.__webglFramebuffer[J]))for(let se=0;se<x.__webglFramebuffer[J].length;se++)t.deleteFramebuffer(x.__webglFramebuffer[J][se]);else t.deleteFramebuffer(x.__webglFramebuffer[J]);x.__webglDepthbuffer&&t.deleteRenderbuffer(x.__webglDepthbuffer[J])}else{if(Array.isArray(x.__webglFramebuffer))for(let J=0;J<x.__webglFramebuffer.length;J++)t.deleteFramebuffer(x.__webglFramebuffer[J]);else t.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&t.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&t.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let J=0;J<x.__webglColorRenderbuffer.length;J++)x.__webglColorRenderbuffer[J]&&t.deleteRenderbuffer(x.__webglColorRenderbuffer[J]);x.__webglDepthRenderbuffer&&t.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let Q=E.textures;for(let J=0,se=Q.length;J<se;J++){let oe=i.get(Q[J]);oe.__webglTexture&&(t.deleteTexture(oe.__webglTexture),a.memory.textures--),i.remove(Q[J])}i.remove(E)}let W=0;function Z(){W=0}function ve(){return W}function ye(E){W=E}function et(){let E=W;return E>=s.maxTextures&&Ge("WebGLTextures: Trying to use "+(E+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,E}function Y(E){let x=[];return x.push(E.wrapS),x.push(E.wrapT),x.push(E.wrapR||0),x.push(E.magFilter),x.push(E.minFilter),x.push(E.anisotropy),x.push(E.internalFormat),x.push(E.format),x.push(E.type),x.push(E.generateMipmaps),x.push(E.mipmapsAutoUpdate),x.push(E.premultiplyAlpha),x.push(E.flipY),x.push(E.unpackAlignment),x.push(E.colorSpace),x.join()}function me(E,x){let U=i.get(E);if(E.isVideoTexture&&Jt(E),E.isRenderTargetTexture===!1&&E.isExternalTexture!==!0&&E.version>0&&U.__version!==E.version){let Q=E.image;if(Q===null)Ge("WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)Ge("WebGLRenderer: Texture marked for update but image is incomplete");else{Nt(U,E,x);return}}else E.isExternalTexture&&(U.__webglTexture=E.sourceTexture?E.sourceTexture:null);n.bindTexture(t.TEXTURE_2D,U.__webglTexture,t.TEXTURE0+x)}function be(E,x){let U=i.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&U.__version!==E.version){Nt(U,E,x);return}else E.isExternalTexture&&(U.__webglTexture=E.sourceTexture?E.sourceTexture:null);n.bindTexture(t.TEXTURE_2D_ARRAY,U.__webglTexture,t.TEXTURE0+x)}function Ne(E,x){let U=i.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&U.__version!==E.version){Nt(U,E,x);return}n.bindTexture(t.TEXTURE_3D,U.__webglTexture,t.TEXTURE0+x)}function ge(E,x){let U=i.get(E);if(E.version>0&&U.__version!==E.version){Yn(U,E,x);return}n.bindTexture(t.TEXTURE_CUBE_MAP,U.__webglTexture,t.TEXTURE0+x)}let $e={[ua]:t.REPEAT,[Oi]:t.CLAMP_TO_EDGE,[hc]:t.MIRRORED_REPEAT},Ht={[Dt]:t.NEAREST,[Nc]:t.NEAREST_MIPMAP_NEAREST,[zd]:t.NEAREST_MIPMAP_LINEAR,[Mn]:t.LINEAR,[w0]:t.LINEAR_MIPMAP_NEAREST,[Sr]:t.LINEAR_MIPMAP_LINEAR},Ue={[R0]:t.NEVER,[jd]:t.ALWAYS,[C0]:t.LESS,[qd]:t.LEQUAL,[I0]:t.EQUAL,[Yd]:t.GEQUAL,[P0]:t.GREATER,[L0]:t.NOTEQUAL};function gt(E,x){let U=x.magFilter,Q=x.minFilter;if(x.type===Hn&&x.format!==ki&&x.format!==Xi&&e.has("OES_texture_float_linear")===!1&&((U!==Dt||Q!==Dt&&Q!==Nc)&&Bi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),U=Dt,Q=Q!==Dt&&Q!==Mn&&x.mipmaps.length>0?Nc:Dt),t.texParameteri(E,t.TEXTURE_WRAP_S,$e[x.wrapS]),t.texParameteri(E,t.TEXTURE_WRAP_T,$e[x.wrapT]),(E===t.TEXTURE_3D||E===t.TEXTURE_2D_ARRAY)&&t.texParameteri(E,t.TEXTURE_WRAP_R,$e[x.wrapR]),t.texParameteri(E,t.TEXTURE_MAG_FILTER,Ht[U]),t.texParameteri(E,t.TEXTURE_MIN_FILTER,Ht[Q]),x.compareFunction&&(t.texParameteri(E,t.TEXTURE_COMPARE_MODE,t.COMPARE_REF_TO_TEXTURE),t.texParameteri(E,t.TEXTURE_COMPARE_FUNC,Ue[x.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===Dt||x.minFilter!==zd&&x.minFilter!==Sr||x.type===Hn&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||i.get(x).__currentAnisotropy){let J=e.get("EXT_texture_filter_anisotropic");t.texParameterf(E,J.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),i.get(x).__currentAnisotropy=x.anisotropy}}}function Rt(E,x){let U=!1;E.__webglInit===void 0&&(E.__webglInit=!0,x.addEventListener("dispose",N),I(x));let Q=x.source,J=p.get(Q);J===void 0&&(J={},p.set(Q,J));let se=Y(x);if(se!==E.__cacheKey){J[se]===void 0&&(J[se]={texture:t.createTexture(),usedTimes:0},a.memory.textures++,U=!0),J[se].usedTimes++;let oe=J[E.__cacheKey];oe!==void 0&&(J[E.__cacheKey].usedTimes--,oe.usedTimes===0&&V(x)),E.__cacheKey=se,E.__webglTexture=J[se].texture}return U}function tt(E,x,U){return Math.floor(Math.floor(E/U)/x)}function an(E,x,U,Q){let se=E.updateRanges;if(se.length===0)n.texSubImage2D(t.TEXTURE_2D,0,0,0,x.width,x.height,U,Q,x.data);else{se.sort((Me,C)=>Me.start-C.start);let oe=0;for(let Me=1;Me<se.length;Me++){let C=se[oe],X=se[Me],ee=C.start+C.count,ne=tt(X.start,x.width,4),he=tt(C.start,x.width,4);X.start<=ee+1&&ne===he&&tt(X.start+X.count-1,x.width,4)===ne?C.count=Math.max(C.count,X.start+X.count-C.start):(++oe,se[oe]=X)}se.length=oe+1;let $=n.getParameter(t.UNPACK_ROW_LENGTH),q=n.getParameter(t.UNPACK_SKIP_PIXELS),re=n.getParameter(t.UNPACK_SKIP_ROWS);n.pixelStorei(t.UNPACK_ROW_LENGTH,x.width);for(let Me=0,C=se.length;Me<C;Me++){let X=se[Me],ee=Math.floor(X.start/4),ne=Math.ceil(X.count/4),he=ee%x.width,ue=Math.floor(ee/x.width),Be=ne,te=1;n.pixelStorei(t.UNPACK_SKIP_PIXELS,he),n.pixelStorei(t.UNPACK_SKIP_ROWS,ue),n.texSubImage2D(t.TEXTURE_2D,0,he,ue,Be,te,U,Q,x.data)}E.clearUpdateRanges(),n.pixelStorei(t.UNPACK_ROW_LENGTH,$),n.pixelStorei(t.UNPACK_SKIP_PIXELS,q),n.pixelStorei(t.UNPACK_SKIP_ROWS,re)}}function Nt(E,x,U){let Q=t.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(Q=t.TEXTURE_2D_ARRAY),x.isData3DTexture&&(Q=t.TEXTURE_3D);let J=Rt(E,x),se=x.source;n.bindTexture(Q,E.__webglTexture,t.TEXTURE0+U);let oe=i.get(se);if(se.version!==oe.__version||J===!0){if(n.activeTexture(t.TEXTURE0+U),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){let te=it.getPrimaries(it.workingColorSpace),qe=x.colorSpace===xs?null:it.getPrimaries(x.colorSpace),Re=x.colorSpace===xs||te===qe?t.NONE:t.BROWSER_DEFAULT_WEBGL;n.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,x.flipY),n.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),n.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,Re)}n.pixelStorei(t.UNPACK_ALIGNMENT,x.unpackAlignment);let q=S(x.image,!1,s.maxTextureSize);q=Oe(x,q);let re=r.convert(x.format,x.colorSpace),Me=r.convert(x.type),C=b(x.internalFormat,re,Me,x.normalized,x.colorSpace,x.isVideoTexture);gt(Q,x);let X,ee=x.mipmaps,ne=x.isVideoTexture!==!0,he=oe.__version===void 0||J===!0,ue=se.dataReady,Be=w(x,q);if(x.isDepthTexture)C=g(x.format===Xi,x.type),he&&(ne?n.texStorage2D(t.TEXTURE_2D,1,C,q.width,q.height):n.texImage2D(t.TEXTURE_2D,0,C,q.width,q.height,0,re,Me,null));else if(x.isDataTexture)if(ee.length>0){ne&&he&&n.texStorage2D(t.TEXTURE_2D,Be,C,ee[0].width,ee[0].height);for(let te=0,qe=ee.length;te<qe;te++)X=ee[te],ne?ue&&n.texSubImage2D(t.TEXTURE_2D,te,0,0,X.width,X.height,re,Me,X.data):n.texImage2D(t.TEXTURE_2D,te,C,X.width,X.height,0,re,Me,X.data);x.generateMipmaps=!1}else ne?(he&&n.texStorage2D(t.TEXTURE_2D,Be,C,q.width,q.height),ue&&an(x,q,re,Me)):n.texImage2D(t.TEXTURE_2D,0,C,q.width,q.height,0,re,Me,q.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){ne&&he&&n.texStorage3D(t.TEXTURE_2D_ARRAY,Be,C,ee[0].width,ee[0].height,q.depth);for(let te=0,qe=ee.length;te<qe;te++)if(X=ee[te],x.format!==wi)if(re!==null)if(ne){if(ue)if(x.layerUpdates.size>0){let Re=nf(X.width,X.height,x.format,x.type);for(let de of x.layerUpdates){let Je=X.data.subarray(de*Re/X.data.BYTES_PER_ELEMENT,(de+1)*Re/X.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,te,0,0,de,X.width,X.height,1,re,Je)}}else n.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,te,0,0,0,X.width,X.height,q.depth,re,X.data)}else n.compressedTexImage3D(t.TEXTURE_2D_ARRAY,te,C,X.width,X.height,q.depth,0,X.data,0,0);else Ge("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ne?ue&&n.texSubImage3D(t.TEXTURE_2D_ARRAY,te,0,0,0,X.width,X.height,q.depth,re,Me,X.data):n.texImage3D(t.TEXTURE_2D_ARRAY,te,C,X.width,X.height,q.depth,0,re,Me,X.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{ne&&he&&n.texStorage2D(t.TEXTURE_2D,Be,C,ee[0].width,ee[0].height);for(let te=0,qe=ee.length;te<qe;te++)X=ee[te],x.format!==wi?re!==null?ne?ue&&n.compressedTexSubImage2D(t.TEXTURE_2D,te,0,0,X.width,X.height,re,X.data):n.compressedTexImage2D(t.TEXTURE_2D,te,C,X.width,X.height,0,X.data):Ge("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ne?ue&&n.texSubImage2D(t.TEXTURE_2D,te,0,0,X.width,X.height,re,Me,X.data):n.texImage2D(t.TEXTURE_2D,te,C,X.width,X.height,0,re,Me,X.data)}else if(x.isDataArrayTexture)if(ne){if(he&&n.texStorage3D(t.TEXTURE_2D_ARRAY,Be,C,q.width,q.height,q.depth),ue)if(x.layerUpdates.size>0){let te=nf(q.width,q.height,x.format,x.type);for(let qe of x.layerUpdates){let Re=q.data.subarray(qe*te/q.data.BYTES_PER_ELEMENT,(qe+1)*te/q.data.BYTES_PER_ELEMENT);n.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,qe,q.width,q.height,1,re,Me,Re)}x.clearLayerUpdates()}else n.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,0,q.width,q.height,q.depth,re,Me,q.data)}else n.texImage3D(t.TEXTURE_2D_ARRAY,0,C,q.width,q.height,q.depth,0,re,Me,q.data);else if(x.isData3DTexture)ne?(he&&n.texStorage3D(t.TEXTURE_3D,Be,C,q.width,q.height,q.depth),ue&&n.texSubImage3D(t.TEXTURE_3D,0,0,0,0,q.width,q.height,q.depth,re,Me,q.data)):n.texImage3D(t.TEXTURE_3D,0,C,q.width,q.height,q.depth,0,re,Me,q.data);else if(x.isFramebufferTexture){if(he)if(ne)n.texStorage2D(t.TEXTURE_2D,Be,C,q.width,q.height);else{let te=q.width,qe=q.height;for(let Re=0;Re<Be;Re++)n.texImage2D(t.TEXTURE_2D,Re,C,te,qe,0,re,Me,null),te>>=1,qe>>=1}}else if(x.isHTMLTexture){if(typeof t.texElementSubImage2D=="function"){let te=t.canvas;if(te.getAttribute("content")!=="drawable"&&te.setAttribute("content","drawable"),q.hasAttribute("drawable")||q.setAttribute("drawable",""),q.parentNode!==te){te.appendChild(q),d.add(x),te.onpaint=Je=>{let Wt=Je.changedElements;for(let di of d)Wt.includes(di.image)&&(di.needsUpdate=!0)},te.requestPaint();return}let qe;try{qe=te.getElementImageDefaultSize(q)}catch(Je){if(Je.name!=="InvalidStateError")throw Je;te.requestPaint();return}let Re=Math.ceil(qe.width),de=Math.ceil(qe.height);if(Re===0||de===0)return;(he||E.__width!==Re||E.__height!==de)&&(n.texImage2D(t.TEXTURE_2D,0,t.RGBA8,Re,de,0,t.RGBA,t.UNSIGNED_BYTE,null),E.__width=Re,E.__height=de),t.texElementSubImage2D(t.TEXTURE_2D,0,0,0,q,{width:Re,height:de}),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE)}}else if(ee.length>0){if(ne&&he){let te=We(ee[0]);n.texStorage2D(t.TEXTURE_2D,Be,C,te.width,te.height)}for(let te=0,qe=ee.length;te<qe;te++)X=ee[te],ne?ue&&n.texSubImage2D(t.TEXTURE_2D,te,0,0,re,Me,X):n.texImage2D(t.TEXTURE_2D,te,C,re,Me,X);x.generateMipmaps=!1}else if(ne){if(he){let te=We(q);n.texStorage2D(t.TEXTURE_2D,Be,C,te.width,te.height)}ue&&n.texSubImage2D(t.TEXTURE_2D,0,0,0,re,Me,q)}else n.texImage2D(t.TEXTURE_2D,0,C,re,Me,q);T(x)&&x.mipmapsAutoUpdate===!0&&M(Q),oe.__version=se.version,x.onUpdate&&x.onUpdate(x)}E.__version=x.version}function Yn(E,x,U){if(x.image.length!==6)return;let Q=Rt(E,x),J=x.source;n.bindTexture(t.TEXTURE_CUBE_MAP,E.__webglTexture,t.TEXTURE0+U);let se=i.get(J);if(J.version!==se.__version||Q===!0){n.activeTexture(t.TEXTURE0+U);let oe=it.getPrimaries(it.workingColorSpace),$=x.colorSpace===xs?null:it.getPrimaries(x.colorSpace),q=x.colorSpace===xs||oe===$?t.NONE:t.BROWSER_DEFAULT_WEBGL;n.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,x.flipY),n.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),n.pixelStorei(t.UNPACK_ALIGNMENT,x.unpackAlignment),n.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,q);let re=x.isCompressedTexture||x.image[0].isCompressedTexture,Me=x.image[0]&&x.image[0].isDataTexture,C=[];for(let de=0;de<6;de++)!re&&!Me?C[de]=S(x.image[de],!0,s.maxCubemapSize):C[de]=Me?x.image[de].image:x.image[de],C[de]=Oe(x,C[de]);let X=C[0],ee=r.convert(x.format,x.colorSpace),ne=r.convert(x.type),he=b(x.internalFormat,ee,ne,x.normalized,x.colorSpace),ue=x.isVideoTexture!==!0,Be=se.__version===void 0||Q===!0,te=J.dataReady,qe=w(x,X);gt(t.TEXTURE_CUBE_MAP,x);let Re;if(x.isDepthTexture){if(he=g(x.format===Xi,x.type),Be)if(ue)n.texStorage2D(t.TEXTURE_CUBE_MAP,1,he,X.width,X.height);else for(let de=0;de<6;de++)n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,he,X.width,X.height,0,ee,ne,null)}else if(re){ue&&Be&&n.texStorage2D(t.TEXTURE_CUBE_MAP,qe,he,X.width,X.height);for(let de=0;de<6;de++){Re=C[de].mipmaps;for(let Je=0;Je<Re.length;Je++){let Wt=Re[Je];x.format!==wi?ee!==null?ue?te&&n.compressedTexSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+de,Je,0,0,Wt.width,Wt.height,ee,Wt.data):n.compressedTexImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+de,Je,he,Wt.width,Wt.height,0,Wt.data):Ge("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ue?te&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+de,Je,0,0,Wt.width,Wt.height,ee,ne,Wt.data):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+de,Je,he,Wt.width,Wt.height,0,ee,ne,Wt.data)}}}else{if(Re=x.mipmaps,ue&&Be){Re.length>0&&qe++;let de=We(C[0]);n.texStorage2D(t.TEXTURE_CUBE_MAP,qe,he,de.width,de.height)}for(let de=0;de<6;de++)if(Me){ue?te&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,0,0,C[de].width,C[de].height,ee,ne,C[de].data):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,he,C[de].width,C[de].height,0,ee,ne,C[de].data);for(let Je=0;Je<Re.length;Je++){let di=Re[Je].image[de].image;ue?te&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+de,Je+1,0,0,di.width,di.height,ee,ne,di.data):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+de,Je+1,he,di.width,di.height,0,ee,ne,di.data)}}else{ue?te&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,0,0,ee,ne,C[de]):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,he,ee,ne,C[de]);for(let Je=0;Je<Re.length;Je++){let Wt=Re[Je];ue?te&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+de,Je+1,0,0,ee,ne,Wt.image[de]):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+de,Je+1,he,ee,ne,Wt.image[de])}}}T(x)&&x.mipmapsAutoUpdate===!0&&M(t.TEXTURE_CUBE_MAP),se.__version=J.version,x.onUpdate&&x.onUpdate(x)}E.__version=x.version}function Ct(E,x,U,Q,J,se){let oe=r.convert(U.format,U.colorSpace),$=r.convert(U.type),q=b(U.internalFormat,oe,$,U.normalized,U.colorSpace),re=i.get(x),Me=i.get(U);if(Me.__renderTarget=x,!re.__hasExternalTextures){let C=Math.max(1,x.width>>se),X=Math.max(1,x.height>>se);J===t.TEXTURE_3D||J===t.TEXTURE_2D_ARRAY?n.texImage3D(J,se,q,C,X,x.depth,0,oe,$,null):n.texImage2D(J,se,q,C,X,0,oe,$,null)}n.bindFramebuffer(t.FRAMEBUFFER,E),ae(x)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,Q,J,Me.__webglTexture,0,Pt(x)):(J===t.TEXTURE_2D||J>=t.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=t.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&t.framebufferTexture2D(t.FRAMEBUFFER,Q,J,Me.__webglTexture,se),n.bindFramebuffer(t.FRAMEBUFFER,null)}function ui(E,x,U){if(t.bindRenderbuffer(t.RENDERBUFFER,E),x.depthBuffer){let Q=x.depthTexture,J=Q&&Q.isDepthTexture?Q.type:null,se=g(x.stencilBuffer,J),oe=x.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;ae(x)?o.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,Pt(x),se,x.width,x.height):U?t.renderbufferStorageMultisample(t.RENDERBUFFER,Pt(x),se,x.width,x.height):t.renderbufferStorage(t.RENDERBUFFER,se,x.width,x.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,oe,t.RENDERBUFFER,E)}else{let Q=x.textures;for(let J=0;J<Q.length;J++){let se=Q[J],oe=r.convert(se.format,se.colorSpace),$=r.convert(se.type),q=b(se.internalFormat,oe,$,se.normalized,se.colorSpace);ae(x)?o.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,Pt(x),q,x.width,x.height):U?t.renderbufferStorageMultisample(t.RENDERBUFFER,Pt(x),q,x.width,x.height):t.renderbufferStorage(t.RENDERBUFFER,q,x.width,x.height)}}t.bindRenderbuffer(t.RENDERBUFFER,null)}function on(E,x,U){let Q=x.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(t.FRAMEBUFFER,E),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let J=i.get(x.depthTexture);J.__renderTarget=x;let se=Q?x.depthTexture.image[0]:x.depthTexture.image;(!J.__webglTexture||se.width!==x.width||se.height!==x.height)&&(se.width=x.width,se.height=x.height,x.depthTexture.needsUpdate=!0),Q?ge(x.depthTexture,0):me(x.depthTexture,0);let oe=J.__webglTexture,$=Pt(x),q=Q?t.TEXTURE_CUBE_MAP_POSITIVE_X+U:t.TEXTURE_2D,re=x.depthTexture.format===Xi?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;if(x.depthTexture.format===ki)ae(x)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,re,q,oe,0,$):t.framebufferTexture2D(t.FRAMEBUFFER,re,q,oe,0);else if(x.depthTexture.format===Xi)ae(x)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,re,q,oe,0,$):t.framebufferTexture2D(t.FRAMEBUFFER,re,q,oe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function On(E){let x=i.get(E),U=E.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==E.depthTexture){let Q=E.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),Q){let J=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,Q.removeEventListener("dispose",J)};Q.addEventListener("dispose",J),x.__depthDisposeCallback=J}x.__boundDepthTexture=Q}if(E.depthTexture&&!x.__autoAllocateDepthBuffer)if(U)for(let Q=0;Q<6;Q++)on(x.__webglFramebuffer[Q],E,Q);else E.texture.mipmaps.length>0?on(x.__webglFramebuffer[0],E,0):on(x.__webglFramebuffer,E,0);else if(U){x.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)if(n.bindFramebuffer(t.FRAMEBUFFER,x.__webglFramebuffer[Q]),x.__webglDepthbuffer[Q]===void 0)x.__webglDepthbuffer[Q]=t.createRenderbuffer(),ui(x.__webglDepthbuffer[Q],E,!1);else{let J=E.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,se=x.__webglDepthbuffer[Q];t.bindRenderbuffer(t.RENDERBUFFER,se),t.framebufferRenderbuffer(t.FRAMEBUFFER,J,t.RENDERBUFFER,se)}}else if(E.texture.mipmaps.length>0?n.bindFramebuffer(t.FRAMEBUFFER,x.__webglFramebuffer[0]):n.bindFramebuffer(t.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=t.createRenderbuffer(),ui(x.__webglDepthbuffer,E,!1);else{let J=E.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,se=x.__webglDepthbuffer;t.bindRenderbuffer(t.RENDERBUFFER,se),t.framebufferRenderbuffer(t.FRAMEBUFFER,J,t.RENDERBUFFER,se)}n.bindFramebuffer(t.FRAMEBUFFER,null)}function jn(E,x,U){let Q=i.get(E);x!==void 0&&Ct(Q.__webglFramebuffer,E,E.texture,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,0),U!==void 0&&On(E)}function Jn(E){let x=E.texture,U=i.get(E),Q=i.get(x);E.addEventListener("dispose",F),I(E);let J=E.textures,se=E.isWebGLCubeRenderTarget===!0,oe=J.length>1;if(oe||(Q.__webglTexture===void 0&&(Q.__webglTexture=t.createTexture()),Q.__version=x.version,a.memory.textures++),se){U.__webglFramebuffer=[];for(let $=0;$<6;$++)if(x.mipmaps.length>0){U.__webglFramebuffer[$]=[];for(let q=0;q<x.mipmaps.length;q++)U.__webglFramebuffer[$][q]=t.createFramebuffer()}else U.__webglFramebuffer[$]=t.createFramebuffer()}else{if(x.mipmaps.length>0){U.__webglFramebuffer=[];for(let $=0;$<x.mipmaps.length;$++)U.__webglFramebuffer[$]=t.createFramebuffer()}else U.__webglFramebuffer=t.createFramebuffer();if(oe)for(let $=0,q=J.length;$<q;$++){let re=i.get(J[$]);re.__webglTexture===void 0&&(re.__webglTexture=t.createTexture(),a.memory.textures++)}if(E.samples>0&&ae(E)===!1){U.__webglMultisampledFramebuffer=t.createFramebuffer(),U.__webglColorRenderbuffer=[],n.bindFramebuffer(t.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let $=0;$<J.length;$++){let q=J[$];U.__webglColorRenderbuffer[$]=t.createRenderbuffer(),t.bindRenderbuffer(t.RENDERBUFFER,U.__webglColorRenderbuffer[$]);let re=r.convert(q.format,q.colorSpace),Me=r.convert(q.type),C=b(q.internalFormat,re,Me,q.normalized,q.colorSpace,E.isXRRenderTarget===!0),X=Pt(E);t.renderbufferStorageMultisample(t.RENDERBUFFER,X,C,E.width,E.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+$,t.RENDERBUFFER,U.__webglColorRenderbuffer[$])}t.bindRenderbuffer(t.RENDERBUFFER,null),E.depthBuffer&&(U.__webglDepthRenderbuffer=t.createRenderbuffer(),ui(U.__webglDepthRenderbuffer,E,!0)),n.bindFramebuffer(t.FRAMEBUFFER,null)}}if(se){n.bindTexture(t.TEXTURE_CUBE_MAP,Q.__webglTexture),gt(t.TEXTURE_CUBE_MAP,x);for(let $=0;$<6;$++)if(x.mipmaps.length>0)for(let q=0;q<x.mipmaps.length;q++)Ct(U.__webglFramebuffer[$][q],E,x,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+$,q);else Ct(U.__webglFramebuffer[$],E,x,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);T(x)?M(t.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&t.texParameteri(t.TEXTURE_CUBE_MAP,t.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),n.unbindTexture()}else if(oe){for(let $=0,q=J.length;$<q;$++){let re=J[$],Me=i.get(re),C=t.TEXTURE_2D;(E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(C=E.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),n.bindTexture(C,Me.__webglTexture),gt(C,re),Ct(U.__webglFramebuffer,E,re,t.COLOR_ATTACHMENT0+$,C,0),T(re)&&M(C)}n.unbindTexture()}else{let $=t.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&($=E.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),n.bindTexture($,Q.__webglTexture),gt($,x),x.mipmaps.length>0)for(let q=0;q<x.mipmaps.length;q++)Ct(U.__webglFramebuffer[q],E,x,t.COLOR_ATTACHMENT0,$,q);else Ct(U.__webglFramebuffer,E,x,t.COLOR_ATTACHMENT0,$,0);T(x)?M($):x.mipmaps.length>0&&t.texParameteri($,t.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),n.unbindTexture()}E.depthBuffer&&On(E)}function D(E){let x=E.textures;for(let U=0,Q=x.length;U<Q;U++){let J=x[U];if(T(J)&&J.mipmapsAutoUpdate===!0){let se=A(E),oe=i.get(J).__webglTexture;n.bindTexture(se,oe),M(se),n.unbindTexture()}}}let Kn=[];function It(E){if(E.samples>0){if(ae(E)===!1){let x=E.textures,U=E.width,Q=E.height,J=t.COLOR_BUFFER_BIT,se=E.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,oe=i.get(E),$=x.length>1;if($)for(let re=0;re<x.length;re++)n.bindFramebuffer(t.FRAMEBUFFER,oe.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+re,t.RENDERBUFFER,null),n.bindFramebuffer(t.FRAMEBUFFER,oe.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+re,t.TEXTURE_2D,null,0);n.bindFramebuffer(t.READ_FRAMEBUFFER,oe.__webglMultisampledFramebuffer),E.texture.mipmaps.length>0?n.bindFramebuffer(t.DRAW_FRAMEBUFFER,oe.__webglFramebuffer[0]):n.bindFramebuffer(t.DRAW_FRAMEBUFFER,oe.__webglFramebuffer);for(let re=0;re<x.length;re++){if(E.resolveDepthBuffer&&(E.depthBuffer&&(J|=t.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&(J|=t.STENCIL_BUFFER_BIT)),$){t.framebufferRenderbuffer(t.READ_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,oe.__webglColorRenderbuffer[re]);let Me=i.get(x[re]).__webglTexture;t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,Me,0)}t.blitFramebuffer(0,0,U,Q,0,0,U,Q,J,t.NEAREST),l===!0&&(Kn.length=0,Kn.push(t.COLOR_ATTACHMENT0+re),E.depthBuffer&&E.storeMultisampledDepthBuffer===!1&&Kn.push(se),t.invalidateFramebuffer(t.READ_FRAMEBUFFER,Kn))}if(n.bindFramebuffer(t.READ_FRAMEBUFFER,null),n.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),$)for(let re=0;re<x.length;re++){n.bindFramebuffer(t.FRAMEBUFFER,oe.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+re,t.RENDERBUFFER,oe.__webglColorRenderbuffer[re]);let Me=i.get(x[re]).__webglTexture;n.bindFramebuffer(t.FRAMEBUFFER,oe.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+re,t.TEXTURE_2D,Me,0)}n.bindFramebuffer(t.DRAW_FRAMEBUFFER,oe.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.storeMultisampledDepthBuffer===!1&&l){let x=E.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER,[x])}}}function Pt(E){return Math.min(s.maxSamples,E.samples)}function ae(E){let x=i.get(E);return E.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function Jt(E){let x=a.render.frame;h.get(E)!==x&&(h.set(E,x),E.update())}function Oe(E,x){let U=E.colorSpace,Q=E.format,J=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||U!==uo&&U!==xs&&(it.getTransfer(U)===pt?(Q!==wi||J!==Pn)&&Ge("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ke("WebGLTextures: Unsupported texture color space:",U)),x}function We(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(c.width=E.naturalWidth||E.width,c.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(c.width=E.displayWidth,c.height=E.displayHeight):(c.width=E.width,c.height=E.height),c}this.allocateTextureUnit=et,this.resetTextureUnits=Z,this.getTextureUnits=ve,this.setTextureUnits=ye,this.setTexture2D=me,this.setTexture2DArray=be,this.setTexture3D=Ne,this.setTextureCube=ge,this.rebindTextures=jn,this.setupRenderTarget=Jn,this.updateRenderTargetMipmap=D,this.updateMultisampleRenderTarget=It,this.setupDepthRenderbuffer=On,this.setupFrameBufferTexture=Ct,this.useMultisampledRTT=ae,this.dispose=H}function Jb(t,e){function n(i,s=xs){let r,a=it.getTransfer(s);if(i===Pn)return t.UNSIGNED_BYTE;if(i===Uc)return t.UNSIGNED_SHORT_4_4_4_4;if(i===Oc)return t.UNSIGNED_SHORT_5_5_5_1;if(i===Hd)return t.UNSIGNED_INT_5_9_9_9_REV;if(i===Wd)return t.UNSIGNED_INT_10F_11F_11F_REV;if(i===Gd)return t.BYTE;if(i===Vd)return t.SHORT;if(i===Sa)return t.UNSIGNED_SHORT;if(i===Fc)return t.INT;if(i===Si)return t.UNSIGNED_INT;if(i===Hn)return t.FLOAT;if(i===bi)return t.HALF_FLOAT;if(i===Xd)return t.ALPHA;if(i===$d)return t.RGB;if(i===wi)return t.RGBA;if(i===ki)return t.DEPTH_COMPONENT;if(i===Xi)return t.DEPTH_STENCIL;if(i===Bc)return t.RED;if(i===kc)return t.RED_INTEGER;if(i===Js)return t.RG;if(i===zc)return t.RG_INTEGER;if(i===Gc)return t.RGBA_INTEGER;if(i===zo||i===Go||i===Vo||i===Ho)if(a===pt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===zo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Go)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Vo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Ho)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===zo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Go)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Vo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Ho)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Vc||i===Hc||i===Wc||i===Xc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Vc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Hc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Wc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Xc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===$c||i===qc||i===Yc||i===jc||i===Jc||i===Wo||i===Kc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===$c||i===qc)return a===pt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Yc)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===jc)return r.COMPRESSED_R11_EAC;if(i===Jc)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Wo)return r.COMPRESSED_RG11_EAC;if(i===Kc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Zc||i===Qc||i===eh||i===th||i===nh||i===ih||i===sh||i===rh||i===ah||i===oh||i===lh||i===ch||i===hh||i===uh)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Zc)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Qc)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===eh)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===th)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===nh)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===ih)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===sh)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===rh)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===ah)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===oh)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===lh)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===ch)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===hh)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===uh)return a===pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===dh||i===fh||i===ph)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===dh)return a===pt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===fh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===ph)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===mh||i===gh||i===Xo||i===_h)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===mh)return r.COMPRESSED_RED_RGTC1_EXT;if(i===gh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Xo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===_h)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===br?t.UNSIGNED_INT_24_8:t[i]!==void 0?t[i]:null}return{convert:n}}var Kb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Zb=`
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

}`,ff=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,n){if(this.texture===null){let i=new Ro(e.texture);(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let n=e.cameras[0].viewport,i=new Hi({vertexShader:Kb,fragmentShader:Zb,uniforms:{depthColor:{value:this.texture},depthWidth:{value:n.z},depthHeight:{value:n.w}}});this.mesh=new _t(new _s(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},pf=class extends zi{constructor(e,n){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,p=null,_=null,v=typeof XRWebGLBinding<"u",f=new ff,m={},S=n.getContextAttributes(),T=null,M=null,A=[],b=[],g=new Ye,w=null,I=null,R=new yn;R.viewport=new St;let N=new yn;N.viewport=new St;let F=[R,N],L=new Lc,B=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let me=A[Y];return me===void 0&&(me=new ma,A[Y]=me),me.getTargetRaySpace()},this.getControllerGrip=function(Y){let me=A[Y];return me===void 0&&(me=new ma,A[Y]=me),me.getGripSpace()},this.getHand=function(Y){let me=A[Y];return me===void 0&&(me=new ma,A[Y]=me),me.getHandSpace()};function j(Y){let me=b.indexOf(Y.inputSource);if(me===-1)return;let be=A[me];be!==void 0&&(be.update(Y.inputSource,Y.frame,c||a),be.dispatchEvent({type:Y.type,data:Y.inputSource}))}function V(){s.removeEventListener("select",j),s.removeEventListener("selectstart",j),s.removeEventListener("selectend",j),s.removeEventListener("squeeze",j),s.removeEventListener("squeezestart",j),s.removeEventListener("squeezeend",j),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",K);for(let Y=0;Y<A.length;Y++){let me=b[Y];me!==null&&(b[Y]=null,A[Y].disconnect(me))}B=null,H=null,f.reset();for(let Y in m)delete m[Y];if(e.setRenderTarget(T),p=null,u=null,d=null,s=null,M=null,et.stop(),i.isPresenting=!1,e.setPixelRatio(w),e.setSize(g.width,g.height,!1),I!==null){let Y=I.camera;Y.fov=I.fov,Y.zoom=I.zoom,Y.updateProjectionMatrix(),I=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,i.isPresenting===!0&&Ge("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,i.isPresenting===!0&&Ge("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return d===null&&v&&(d=new XRWebGLBinding(s,n)),d},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(T=e.getRenderTarget(),s.addEventListener("select",j),s.addEventListener("selectstart",j),s.addEventListener("selectend",j),s.addEventListener("squeeze",j),s.addEventListener("squeezestart",j),s.addEventListener("squeezeend",j),s.addEventListener("end",V),s.addEventListener("inputsourceschange",K),S.xrCompatible!==!0&&await n.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(g),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let be=null,Ne=null,ge=null;S.depth&&(ge=S.stencil?n.DEPTH24_STENCIL8:n.DEPTH_COMPONENT24,be=S.stencil?Xi:ki,Ne=S.stencil?br:Si);let $e={colorFormat:n.RGBA8,depthFormat:ge,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer($e),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),M=new Gn(u.textureWidth,u.textureHeight,{format:wi,type:Pn,depthTexture:new gs(u.textureWidth,u.textureHeight,Ne,void 0,void 0,void 0,void 0,void 0,void 0,be),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let be={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,n,be),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),M=new Gn(p.framebufferWidth,p.framebufferHeight,{format:wi,type:Pn,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),et.setContext(s),et.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};function K(Y){for(let me=0;me<Y.removed.length;me++){let be=Y.removed[me],Ne=b.indexOf(be);Ne>=0&&(b[Ne]=null,A[Ne].disconnect(be))}for(let me=0;me<Y.added.length;me++){let be=Y.added[me],Ne=b.indexOf(be);if(Ne===-1){for(let $e=0;$e<A.length;$e++)if($e>=b.length){b.push(be),Ne=$e;break}else if(b[$e]===null){b[$e]=be,Ne=$e;break}if(Ne===-1)break}let ge=A[Ne];ge&&ge.connect(be)}}function W(Y,me){me===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(me.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let me=Y.near,be=Y.far;f.texture!==null&&(f.depthNear>0&&(me=f.depthNear),f.depthFar>0&&(be=f.depthFar)),L.near=N.near=R.near=me,L.far=N.far=R.far=be,(B!==L.near||H!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),B=L.near,H=L.far),L.layers.mask=Y.layers.mask|6,R.layers.mask=L.layers.mask&-5,N.layers.mask=L.layers.mask&-3;let Ne=Y.parent,ge=L.cameras;W(L,Ne);for(let $e=0;$e<ge.length;$e++)W(ge[$e],Ne);L.projectionMatrix.copy(R.projectionMatrix),L.projectionMatrixInverse.copy(R.projectionMatrixInverse),I===null&&Y.isPerspectiveCamera&&(I={camera:Y,fov:Y.fov,zoom:Y.zoom}),Z(Y,L,Ne)};function Z(Y,me,be){be===null?Y.matrix.copy(me.matrixWorld):(Y.matrix.copy(be.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(me.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(me.projectionMatrix),Y.projectionMatrixInverse.copy(me.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=dc*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(u===null&&p===null))return l},this.setFoveation=function(Y){l=Y,u!==null&&(u.fixedFoveation=Y),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=Y)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(L)},this.getCameraTexture=function(Y){return m[Y]};let ve=null;function ye(Y,me){if(h=me.getViewerPose(c||a),_=me,h!==null){let be=h.views;p!==null&&(e.setRenderTargetFramebuffer(M,p.framebuffer),e.setRenderTarget(M));let Ne=!1;be.length!==L.cameras.length&&(L.cameras.length=0,Ne=!0);for(let Ue=0;Ue<be.length;Ue++){let gt=be[Ue],Rt=null;if(p!==null)Rt=p.getViewport(gt);else{let an=d.getViewSubImage(u,gt);Rt=an.viewport,Ue===0&&(e.setRenderTargetTextures(M,an.colorTexture,an.depthStencilTexture),e.setRenderTarget(M))}let tt=F[Ue];tt===void 0&&(tt=new yn,tt.layers.enable(Ue),tt.viewport=new St,F[Ue]=tt),tt.matrix.fromArray(gt.transform.matrix),tt.matrix.decompose(tt.position,tt.quaternion,tt.scale),tt.projectionMatrix.fromArray(gt.projectionMatrix),tt.projectionMatrixInverse.copy(tt.projectionMatrix).invert(),tt.viewport.set(Rt.x,Rt.y,Rt.width,Rt.height),Ue===0&&(L.matrix.copy(tt.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),Ne===!0&&L.cameras.push(tt)}let ge=s.enabledFeatures;if(ge&&ge.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){d=i.getBinding();let Ue=d.getDepthInformation(be[0]);Ue&&Ue.isValid&&Ue.texture&&f.init(Ue,s.renderState)}if(ge&&ge.includes("camera-access")&&v){e.state.unbindTexture(),d=i.getBinding();for(let Ue=0;Ue<be.length;Ue++){let gt=be[Ue].camera;if(gt){let Rt=m[gt];Rt||(Rt=new Ro,m[gt]=Rt);let tt=d.getCameraImage(gt);Rt.sourceTexture=tt}}}}for(let be=0;be<A.length;be++){let Ne=b[be],ge=A[be];Ne!==null&&ge!==void 0&&ge.update(Ne,me,c||a)}ve&&ve(Y,me),me.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:me}),_=null}let et=new cg;et.setAnimationLoop(ye),this.setAnimationLoop=function(Y){ve=Y},this.dispose=function(){}}},Qb=new yt,xg=new He;xg.set(-1,0,0,0,1,0,0,0,1);function e3(t,e){function n(f,m){f.matrixAutoUpdate===!0&&f.updateMatrix(),m.value.copy(f.matrix)}function i(f,m){m.color.getRGB(f.fogColor.value,Qd(t)),m.isFog?(f.fogNear.value=m.near,f.fogFar.value=m.far):m.isFogExp2&&(f.fogDensity.value=m.density)}function s(f,m,S,T,M){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(f,m):m.isMeshLambertMaterial?(r(f,m),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(f,m),d(f,m)):m.isMeshPhongMaterial?(r(f,m),h(f,m),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(f,m),u(f,m),m.isMeshPhysicalMaterial&&p(f,m,M)):m.isMeshMatcapMaterial?(r(f,m),_(f,m)):m.isMeshDepthMaterial?r(f,m):m.isMeshDistanceMaterial?(r(f,m),v(f,m)):m.isMeshNormalMaterial?r(f,m):m.isLineBasicMaterial?(a(f,m),m.isLineDashedMaterial&&o(f,m)):m.isPointsMaterial?l(f,m,S,T):m.isSpriteMaterial?c(f,m):m.isShadowMaterial?(f.color.value.copy(m.color),f.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(f,m){f.opacity.value=m.opacity,m.color&&f.diffuse.value.copy(m.color),m.emissive&&f.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(f.map.value=m.map,n(m.map,f.mapTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,n(m.alphaMap,f.alphaMapTransform)),m.bumpMap&&(f.bumpMap.value=m.bumpMap,n(m.bumpMap,f.bumpMapTransform),f.bumpScale.value=m.bumpScale,m.side===bn&&(f.bumpScale.value*=-1)),m.normalMap&&(f.normalMap.value=m.normalMap,n(m.normalMap,f.normalMapTransform),f.normalScale.value.copy(m.normalScale),m.side===bn&&f.normalScale.value.negate()),m.displacementMap&&(f.displacementMap.value=m.displacementMap,n(m.displacementMap,f.displacementMapTransform),f.displacementScale.value=m.displacementScale,f.displacementBias.value=m.displacementBias),m.emissiveMap&&(f.emissiveMap.value=m.emissiveMap,n(m.emissiveMap,f.emissiveMapTransform)),m.specularMap&&(f.specularMap.value=m.specularMap,n(m.specularMap,f.specularMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest);let S=e.get(m),T=S.envMap,M=S.envMapRotation;T&&(f.envMap.value=T,f.envMapRotation.value.setFromMatrix4(Qb.makeRotationFromEuler(M)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&f.envMapRotation.value.premultiply(xg),f.reflectivity.value=m.reflectivity,f.ior.value=m.ior,f.refractionRatio.value=m.refractionRatio),m.lightMap&&(f.lightMap.value=m.lightMap,f.lightMapIntensity.value=m.lightMapIntensity,n(m.lightMap,f.lightMapTransform)),m.aoMap&&(f.aoMap.value=m.aoMap,f.aoMapIntensity.value=m.aoMapIntensity,n(m.aoMap,f.aoMapTransform))}function a(f,m){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,m.map&&(f.map.value=m.map,n(m.map,f.mapTransform))}function o(f,m){f.dashSize.value=m.dashSize,f.totalSize.value=m.dashSize+m.gapSize,f.scale.value=m.scale}function l(f,m,S,T){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,f.size.value=m.size*S,f.scale.value=T*.5,m.map&&(f.map.value=m.map,n(m.map,f.uvTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,n(m.alphaMap,f.alphaMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest)}function c(f,m){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,f.rotation.value=m.rotation,m.map&&(f.map.value=m.map,n(m.map,f.mapTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,n(m.alphaMap,f.alphaMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest)}function h(f,m){f.specular.value.copy(m.specular),f.shininess.value=Math.max(m.shininess,1e-4)}function d(f,m){m.gradientMap&&(f.gradientMap.value=m.gradientMap)}function u(f,m){f.metalness.value=m.metalness,m.metalnessMap&&(f.metalnessMap.value=m.metalnessMap,n(m.metalnessMap,f.metalnessMapTransform)),f.roughness.value=m.roughness,m.roughnessMap&&(f.roughnessMap.value=m.roughnessMap,n(m.roughnessMap,f.roughnessMapTransform)),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)}function p(f,m,S){f.ior.value=m.ior,m.diffuseRoughness>0&&(f.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(f.diffuseRoughnessMap.value=m.diffuseRoughnessMap,n(m.diffuseRoughnessMap,f.diffuseRoughnessMapTransform))),m.sheen>0&&(f.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),f.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(f.sheenColorMap.value=m.sheenColorMap,n(m.sheenColorMap,f.sheenColorMapTransform)),m.sheenRoughnessMap&&(f.sheenRoughnessMap.value=m.sheenRoughnessMap,n(m.sheenRoughnessMap,f.sheenRoughnessMapTransform))),m.clearcoat>0&&(f.clearcoat.value=m.clearcoat,f.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(f.clearcoatMap.value=m.clearcoatMap,n(m.clearcoatMap,f.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,n(m.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(f.clearcoatNormalMap.value=m.clearcoatNormalMap,n(m.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===bn&&f.clearcoatNormalScale.value.negate())),m.dispersion>0&&(f.dispersion.value=m.dispersion),m.retroreflectivity>0&&(f.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(f.iridescence.value=m.iridescence,f.iridescenceIOR.value=m.iridescenceIOR,f.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,f.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(f.iridescenceMap.value=m.iridescenceMap,n(m.iridescenceMap,f.iridescenceMapTransform)),m.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=m.iridescenceThicknessMap,n(m.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),m.transmission>0&&(f.transmission.value=m.transmission,f.transmissionSamplerMap.value=S.texture,f.transmissionSamplerSize.value.set(S.width,S.height),m.transmissionMap&&(f.transmissionMap.value=m.transmissionMap,n(m.transmissionMap,f.transmissionMapTransform)),f.thickness.value=m.thickness,m.thicknessMap&&(f.thicknessMap.value=m.thicknessMap,n(m.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=m.attenuationDistance,f.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(f.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(f.anisotropyMap.value=m.anisotropyMap,n(m.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=m.specularIntensity,f.specularColor.value.copy(m.specularColor),m.specularColorMap&&(f.specularColorMap.value=m.specularColorMap,n(m.specularColorMap,f.specularColorMapTransform)),m.specularIntensityMap&&(f.specularIntensityMap.value=m.specularIntensityMap,n(m.specularIntensityMap,f.specularIntensityMapTransform))}function _(f,m){m.matcap&&(f.matcap.value=m.matcap)}function v(f,m){let S=e.get(m).light;f.referencePosition.value.setFromMatrixPosition(S.matrixWorld),f.nearDistance.value=S.shadow.camera.near,f.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function t3(t,e,n,i){let s={},r={};function a(S,T){let M=T.program;i.uniformBlockBinding(S,M,s[S.id])}function o(S,T){let M=s[S.id];M===void 0&&(_(S),M=l(S),s[S.id]=M,S.addEventListener("dispose",f));let A=T.program;i.updateUBOMapping(S,A);let b=e.render.frame;r[S.id]!==b&&(c(S),r[S.id]=b)}function l(S){let T=t.createBuffer(),M=S.__size,A=S.usage;return t.bindBuffer(t.UNIFORM_BUFFER,T),t.bufferData(t.UNIFORM_BUFFER,M,A),t.bindBuffer(t.UNIFORM_BUFFER,null),T}function c(S){let T=s[S.id],M=S.uniforms,A=S.__cache;t.bindBuffer(t.UNIFORM_BUFFER,T);for(let b=0,g=M.length;b<g;b++){let w=M[b];if(Array.isArray(w))for(let I=0,R=w.length;I<R;I++)h(w[I],b,I,A);else h(w,b,0,A)}t.bindBuffer(t.UNIFORM_BUFFER,null)}function h(S,T,M,A){if(u(S,T,M,A)===!0){let b=S.__offset,g=S.value;if(Array.isArray(g)){let w=0;for(let I=0;I<g.length;I++){let R=g[I],N=v(R,!0);d(R,S.__data,w),w+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else d(g,S.__data,0);t.bufferSubData(t.UNIFORM_BUFFER,b,S.__data)}}function d(S,T,M){typeof S=="number"||typeof S=="boolean"?T[M]=S:S.isMatrix3?(T[M]=S.elements[0],T[M+1]=S.elements[1],T[M+2]=S.elements[2],T[M+3]=0,T[M+4]=S.elements[3],T[M+5]=S.elements[4],T[M+6]=S.elements[5],T[M+7]=0,T[M+8]=S.elements[6],T[M+9]=S.elements[7],T[M+10]=S.elements[8],T[M+11]=0):ArrayBuffer.isView(S)?T.set(S.subarray(0,T.length-M),M):S.toArray(T,M)}function u(S,T,M,A){let b=S.value,g=T+"_"+M;if(Array.isArray(b)){A[g]===void 0&&(A[g]=[]);let w=A[g],I=!1;for(let R=0;R<b.length;R++)p(b[R],w,R)===!0&&(I=!0);return I}return p(b,A,g)}function p(S,T,M){if(T[M]===void 0)return typeof S=="number"||typeof S=="boolean"?T[M]=S:ArrayBuffer.isView(S)?T[M]=S.slice():T[M]=S.clone(),!0;{let A=T[M];if(typeof S=="number"||typeof S=="boolean"){if(A!==S)return T[M]=S,!0}else{if(ArrayBuffer.isView(S))return!0;if(A.equals(S)===!1)return A.copy(S),!0}}return!1}function _(S){let T=S.uniforms,M=0,A=16;for(let g=0,w=T.length;g<w;g++){let I=Array.isArray(T[g])?T[g]:[T[g]];for(let R=0,N=I.length;R<N;R++){let F=I[R],L=Array.isArray(F.value)?F.value:[F.value],B=Array.isArray(T[g])||Array.isArray(F.value),H=M;for(let V=0,K=L.length;V<K;V++){let W=L[V],Z=v(W,B),ve=M%A,ye=ve%Z.boundary,et=ve+ye;M+=ye,et!==0&&A-et<Z.storage&&(M+=A-et),V===0&&(H=M),M+=Z.storage}let j=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new j((M-H)/Float32Array.BYTES_PER_ELEMENT),F.__offset=H}}let b=M%A;return b>0&&(M+=A-b),S.__size=M,S.__cache={},this}function v(S,T){let M={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(M.boundary=4,M.storage=4):S.isVector2?(M.boundary=8,M.storage=8):S.isVector3||S.isColor?(M.boundary=16,M.storage=12):S.isVector4?(M.boundary=16,M.storage=16):S.isMatrix3?(M.boundary=16,M.storage=48):S.isMatrix4?(M.boundary=16,M.storage=64):S.isTexture?Ge("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(S)?(M.boundary=16,M.storage=S.byteLength):Ge("WebGLRenderer: Unsupported uniform value type.",S),T===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function f(S){let T=S.target;T.removeEventListener("dispose",f),t.deleteBuffer(s[T.id]),delete s[T.id],delete r[T.id]}function m(){for(let S in s)t.deleteBuffer(s[S]);s={},r={}}return{bind:a,update:o,dispose:m}}var n3=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),$i=null;function i3(){return $i===null&&($i=new So(n3,16,16,Js,bi),$i.name="DFG_LUT",$i.minFilter=Mn,$i.magFilter=Mn,$i.wrapS=Oi,$i.wrapT=Oi,$i.generateMipmaps=!1,$i.needsUpdate=!0),$i}var Ah=class{constructor(e={}){let{canvas:n=N0(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:p=Pn}=e;this.isWebGLRenderer=!0;let _;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=i.getContextAttributes().alpha}else _=a;let v=p,f=new Set([Gc,zc,kc]),m=new Set([Pn,Si,Sa,br,Uc,Oc]),S=new Uint32Array(4),T=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]},A=null,b=null,g=[],w=[],I=null;this.domElement=n,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Wi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,N=!1,F=null,L=null,B=null,H=null;this._outputColorSpace=zn;let j=0,V=0,K=null,W=-1,Z=null,ve=new St,ye=new St,et=null,Y=new je(0),me=0,be=n.width,Ne=n.height,ge=1,$e=null,Ht=null,Ue=new St(0,0,be,Ne),gt=new St(0,0,be,Ne),Rt=!1,tt=new Vs,an=new _c,Nt=!1,Yn=!1,Ct=new yt,ui=new z,on=new St,On={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},jn=!1;function Jn(){return K===null?ge:1}let D=i;function Kn(y,P){return n.getContext(y,P)}let It,Pt,ae,Jt,Oe,We,E,x,U,Q,J,se,oe,$,q,re,Me,C,X,ee,ne,he,ue;try{let y={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in n&&n.setAttribute("data-engine",`three.js r${"188"}`),n.addEventListener("webglcontextlost",qe,!1),n.addEventListener("webglcontextrestored",Re,!1),n.addEventListener("webglcontextcreationerror",de,!1),D===null){let P="webgl2";if(D=Kn(P,y),D===null)throw Kn(P)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Be()}catch(y){throw n.removeEventListener("webglcontextlost",qe,!1),n.removeEventListener("webglcontextrestored",Re,!1),n.removeEventListener("webglcontextcreationerror",de,!1),ke("WebGLRenderer: "+y.message),y}function Be(){It=new pS(D),It.init(),ne=new Jb(D,It),Pt=new iS(D,It,e,ne),ae=new Yb(D,It),Pt.reversedDepthBuffer&&u&&ae.buffers.depth.setReversed(!0),L=D.createFramebuffer(),B=D.createFramebuffer(),H=D.createFramebuffer(),Jt=new _S(D),Oe=new Nb,We=new jb(D,It,ae,Oe,Pt,ne,Jt),E=new fS(R),x=new gy(D),he=new tS(D,x),U=new mS(D,x,Jt,he),Q=new xS(D,U,x,he,Jt),C=new vS(D,Pt,We),q=new sS(Oe),J=new Db(R,E,It,Pt,he,q),se=new e3(R,Oe),oe=new Ub,$=new Vb(It),Me=new eS(R,E,ae,Q,_,l),re=new qb(R,Q,Pt),ue=new t3(D,Jt,Pt,ae),X=new nS(D,It,Jt),ee=new gS(D,It,Jt),Jt.programs=J.programs,R.capabilities=Pt,R.extensions=It,R.properties=Oe,R.renderLists=oe,R.shadowMap=re,R.state=ae,R.info=Jt}v!==Pn&&(I=new MS(v,n.width,n.height,o,s,r));let te=new pf(R,D);this.xr=te,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let y=It.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){let y=It.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return ge},this.setPixelRatio=function(y){y===void 0||y===ge||(ge=y,this.setSize(be,Ne,!1))},this.getSize=function(y){return y.set(be,Ne)},this.setSize=function(y,P,G=!0){if(te.isPresenting){Ge("WebGLRenderer: Can't change size while VR device is presenting.");return}be=y,Ne=P,n.width=Math.floor(y*ge),n.height=Math.floor(P*ge),G===!0&&(n.style.width=y+"px",n.style.height=P+"px"),I!==null&&I.setSize(n.width,n.height),this.setViewport(0,0,y,P)},this.getDrawingBufferSize=function(y){return y.set(be*ge,Ne*ge).floor()},this.setDrawingBufferSize=function(y,P,G){be=y,Ne=P,ge=G,n.width=Math.floor(y*G),n.height=Math.floor(P*G),I!==null&&I.setSize(n.width,n.height),this.setViewport(0,0,y,P)},this.setEffects=function(y){if(v===Pn){ke("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(y){for(let P=0;P<y.length;P++)if(y[P].isOutputPass===!0){Ge("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(y||[])},this.getCurrentViewport=function(y){return y.copy(ve)},this.getViewport=function(y){return y.copy(Ue)},this.setViewport=function(y,P,G,O){y.isVector4?Ue.set(y.x,y.y,y.z,y.w):Ue.set(y,P,G,O),ae.viewport(ve.copy(Ue).multiplyScalar(Jn()).round())},this.getScissor=function(y){return y.copy(gt)},this.setScissor=function(y,P,G,O){y.isVector4?gt.set(y.x,y.y,y.z,y.w):gt.set(y,P,G,O),ae.scissor(ye.copy(gt).multiplyScalar(Jn()).round())},this.getScissorTest=function(){return Rt},this.setScissorTest=function(y){ae.setScissorTest(Rt=y)},this.setOpaqueSort=function(y){$e=y},this.setTransparentSort=function(y){Ht=y},this.getClearColor=function(y){return y.copy(Me.getClearColor())},this.setClearColor=function(){Me.setClearColor(...arguments)},this.getClearAlpha=function(){return Me.getClearAlpha()},this.setClearAlpha=function(){Me.setClearAlpha(...arguments)},this.clear=function(y=!0,P=!0,G=!0){let O=0;if(y){let k=!1;if(K!==null){let le=K.texture.format;k=f.has(le)}if(k){let le=K.texture.type,we=m.has(le),ce=Me.getClearColor(),_e=Me.getClearAlpha(),Le=ce.r,ze=ce.g,nt=ce.b;we?(S[0]=Le,S[1]=ze,S[2]=nt,S[3]=_e,D.clearBufferuiv(D.COLOR,0,S)):(T[0]=Le,T[1]=ze,T[2]=nt,T[3]=_e,D.clearBufferiv(D.COLOR,0,T))}else O|=D.COLOR_BUFFER_BIT}P&&(O|=D.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),G&&(O|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),O!==0&&D.clear(O)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(y){y.setRenderer(this),F=y},this.dispose=function(){n.removeEventListener("webglcontextlost",qe,!1),n.removeEventListener("webglcontextrestored",Re,!1),n.removeEventListener("webglcontextcreationerror",de,!1),I!==null&&I.dispose(),Me.dispose(),oe.dispose(),$.dispose(),We.dispose(),Oe.dispose(),E.dispose(),Q.dispose(),U.dispose(),he.dispose(),ue.dispose(),J.dispose(),te.dispose(),te.removeEventListener("sessionstart",fm),te.removeEventListener("sessionend",pm),dr.stop()};function qe(y){y.preventDefault(),Kd("WebGLRenderer: Context Lost."),N=!0}function Re(){Kd("WebGLRenderer: Context Restored."),N=!1;let y=Jt.autoReset,P=re.enabled,G=re.autoUpdate,O=re.needsUpdate,k=re.type;Be(),Jt.autoReset=y,re.enabled=P,re.autoUpdate=G,re.needsUpdate=O,re.type=k}function de(y){ke("WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function Je(y){let P=y.target;P.removeEventListener("dispose",Je),Wt(P)}function Wt(y){di(y),Oe.remove(y)}function di(y){let P=Oe.get(y).programs;P!==void 0&&(P.forEach(function(G){J.releaseProgram(G)}),(y.isShaderMaterial||y.isNodeMaterial)&&J.releaseShaderCache(y))}this.renderBufferDirect=function(y,P,G,O,k,le){P===null&&(P=On);let we=k.isMesh&&k.matrixWorld.determinantAffine()<0,ce=Sx(y,P,G,O,k);ae.setMaterial(O,we);let _e=G.index,Le=1;if(O.wireframe===!0){if(_e=U.getWireframeAttribute(G),_e===void 0)return;Le=2}let ze=G.drawRange,nt=G.attributes.position,Te=ze.start*Le,Qe=(ze.start+ze.count)*Le;le!==null&&(Te=Math.max(Te,le.start*Le),Qe=Math.min(Qe,(le.start+le.count)*Le)),_e!==null?(Te=Math.max(Te,0),Qe=Math.min(Qe,_e.count)):nt!=null&&(Te=Math.max(Te,0),Qe=Math.min(Qe,nt.count));let Ft=Qe-Te;if(Ft<0||Ft===1/0)return;he.setup(k,O,ce,G,_e);let Mt,xt=X;if(_e!==null&&(Mt=x.get(_e),xt=ee,xt.setIndex(Mt)),k.isMesh)O.wireframe===!0?(ae.setLineWidth(O.wireframeLinewidth*Jn()),xt.setMode(D.LINES)):xt.setMode(D.TRIANGLES);else if(k.isLine){let dn=O.linewidth;dn===void 0&&(dn=1),ae.setLineWidth(dn*Jn()),k.isLineSegments?xt.setMode(D.LINES):k.isLineLoop?xt.setMode(D.LINE_LOOP):xt.setMode(D.LINE_STRIP)}else k.isPoints?xt.setMode(D.POINTS):k.isSprite&&xt.setMode(D.TRIANGLES);if(k.isBatchedMesh)if(It.get("WEBGL_multi_draw"))xt.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{let dn=k._multiDrawStarts,Ae=k._multiDrawCounts,xn=k._multiDrawCount,ht=_e?x.get(_e).bytesPerElement:1,fr=Oe.get(O).currentProgram.getUniforms();for(let fn=0;fn<xn;fn++)fr.setValue(D,"_gl_DrawID",fn),xt.render(dn[fn]/ht,Ae[fn])}else if(k.isInstancedMesh)xt.renderInstances(Te,Ft,k.count);else if(G.isInstancedBufferGeometry){let dn=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,Ae=Math.min(G.instanceCount,dn);xt.renderInstances(Te,Ft,Ae)}else xt.render(Te,Ft)};function dm(y,P,G,O){F!==null&&y.isNodeMaterial&&F.setObject(O,y),Nt===!0&&q.setState(y,G,!1),y.transparent===!0&&y.side===In&&y.forceSinglePass===!1?(y.side=bn,y.needsUpdate=!0,io(y,P,O),y.side=Ys,y.needsUpdate=!0,io(y,P,O),y.side=In):io(y,P,O)}this.compile=function(y,P,G=null){G===null&&(G=y),F!==null&&F.renderStart(y,P,G),b=$.get(G),b.init(P),w.push(b),G.traverseVisible(function(k){k.isLight&&k.layers.test(P.layers)&&(b.pushLight(k),k.castShadow&&b.pushShadow(k))}),y!==G&&y.traverseVisible(function(k){k.isLight&&k.layers.test(P.layers)&&(b.pushLight(k),k.castShadow&&b.pushShadow(k))}),b.setupLights(),F!==null&&F.updateLights(b.state.lightsArray),Yn=this.localClippingEnabled,Nt=q.init(this.clippingPlanes,Yn),Nt===!0&&q.setGlobalState(this.clippingPlanes,P),F!==null&&re.render(b.state.shadowsArray,G,P);let O=new Set;return y.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;let le=k.material;if(le)if(Array.isArray(le))for(let we=0;we<le.length;we++){let ce=le[we];dm(ce,G,P,k),O.add(ce)}else dm(le,G,P,k),O.add(le)}),b=w.pop(),F!==null&&F.renderEnd(),O},this.compileAsync=function(y,P,G=null){let O=this.compile(y,P,G);return new Promise(k=>{function le(){if(O.forEach(function(we){let _e=Oe.get(we).currentProgram;(_e===void 0||_e.isReady())&&O.delete(we)}),O.size===0){k(y);return}setTimeout(le,10)}It.get("KHR_parallel_shader_compile")!==null?le():setTimeout(le,10)})};let $u=null;function yx(y){$u&&$u(y)}function fm(){dr.stop()}function pm(){dr.start()}let dr=new cg;dr.setAnimationLoop(yx),typeof self<"u"&&dr.setContext(self),this.setAnimationLoop=function(y){$u=y,te.setAnimationLoop(y),y===null?dr.stop():dr.start()},te.addEventListener("sessionstart",fm),te.addEventListener("sessionend",pm),this.render=function(y,P){if(P!==void 0&&P.isCamera!==!0){ke("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;F!==null&&F.renderStart(y,P);let G=te.enabled===!0&&te.isPresenting===!0,O=I!==null&&(K===null||G)&&I.begin(R,K);if(y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),P.parent===null&&P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),te.enabled===!0&&te.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(te.cameraAutoUpdate===!0&&te.updateCamera(P),P=te.getCamera()),y.isScene===!0&&y.onBeforeRender(R,y,P,K),b=$.get(y,w.length),b.init(P),b.state.textureUnits=We.getTextureUnits(),w.push(b),Ct.multiplyMatrices(P.projectionMatrix,P.matrixWorldInverse),P.isArrayCamera?an.setFromArrayCamera(P):tt.setFromProjectionMatrix(Ct,Qn,P.reversedDepth),Yn=this.localClippingEnabled,Nt=q.init(this.clippingPlanes,Yn),A=oe.get(y,g.length),A.init(),g.push(A),this.info.render.frame++,te.enabled===!0&&te.isPresenting===!0){let we=R.xr.getDepthSensingMesh();we!==null&&qu(we,P,-1/0,R.sortObjects)}qu(y,P,0,R.sortObjects),A.finish(),F!==null&&F.updateLights(b.state.lightsArray),R.sortObjects===!0&&A.sort($e,Ht),jn=te.enabled===!1||te.isPresenting===!1||te.hasDepthSensing()===!1,jn&&Me.addToRenderList(A,y),this.info.autoReset===!0&&this.info.reset(),Nt===!0&&q.beginShadows();let k=b.state.shadowsArray;if(re.render(k,y,P),Nt===!0&&q.endShadows(),(O&&I.hasRenderPass())===!1){let we=A.opaque,ce=A.transmissive;if(b.setupLights(),P.isArrayCamera){let _e=P.cameras;if(ce.length>0)for(let Le=0,ze=_e.length;Le<ze;Le++){let nt=_e[Le];gm(we,ce,y,nt)}jn&&Me.render(y);for(let Le=0,ze=_e.length;Le<ze;Le++){let nt=_e[Le];mm(A,y,nt,nt.viewport)}}else ce.length>0&&gm(we,ce,y,P),jn&&Me.render(y),mm(A,y,P)}K!==null&&V===0&&(We.updateMultisampleRenderTarget(K),We.updateRenderTargetMipmap(K)),O&&I.end(R),y.isScene===!0&&y.onAfterRender(R,y,P),he.resetDefaultState(),W=-1,Z=null,w.pop(),w.length>0?(b=w[w.length-1],We.setTextureUnits(b.state.textureUnits),Nt===!0&&q.setGlobalState(R.clippingPlanes,b.state.camera)):b=null,g.pop(),g.length>0?A=g[g.length-1]:A=null,F!==null&&F.renderEnd()};function qu(y,P,G,O){if(y.visible===!1)return;if(y.layers.test(P.layers)){if(y.isGroup)G=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(P);else if(y.isLight)b.pushLight(y),y.castShadow&&b.pushShadow(y);else if(y.isSprite){let we=P.isArrayCamera?an:tt;if(!y.frustumCulled||y.intersectsFrustum(we)){O&&on.setFromMatrixPosition(y.matrixWorld).applyMatrix4(Ct);let ce=Q.update(y),_e=y.material;_e.visible&&A.push(y,ce,_e,G,on.z,null,P)}}else if(y.isMesh||y.isLine||y.isPoints){let we=P.isArrayCamera?an:tt;if(!y.frustumCulled||y.intersectsFrustum(we)){let ce=Q.update(y),_e=y.material;if(O&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),on.copy(y.boundingSphere.center)):(ce.boundingSphere===null&&ce.computeBoundingSphere(),on.copy(ce.boundingSphere.center)),on.applyMatrix4(y.matrixWorld).applyMatrix4(Ct)),Array.isArray(_e)){let Le=ce.groups;for(let ze=0,nt=Le.length;ze<nt;ze++){let Te=Le[ze],Qe=_e[Te.materialIndex];Qe&&Qe.visible&&A.push(y,ce,Qe,G,on.z,Te,P)}}else _e.visible&&A.push(y,ce,_e,G,on.z,null,P)}}}let le=y.children;for(let we=0,ce=le.length;we<ce;we++)qu(le[we],P,G,O)}function mm(y,P,G,O){let{opaque:k,transmissive:le,transparent:we}=y;b.setupLightsView(G),Nt===!0&&q.setGlobalState(R.clippingPlanes,G),O&&ae.viewport(ve.copy(O)),k.length>0&&wl(k,P,G),le.length>0&&wl(le,P,G),we.length>0&&wl(we,P,G),ae.buffers.depth.setTest(!0),ae.buffers.depth.setMask(!0),ae.buffers.color.setMask(!0),ae.setPolygonOffset(!1)}function gm(y,P,G,O){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[O.id]===void 0){let Te=It.has("EXT_color_buffer_half_float")||It.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[O.id]=new Gn(1,1,{generateMipmaps:!0,type:Te?bi:Pn,minFilter:Sr,samples:Math.max(4,Pt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:it.workingColorSpace})}let le=b.state.transmissionRenderTarget[O.id],we=O.viewport||ve;le.setSize(we.z*R.transmissionResolutionScale,we.w*R.transmissionResolutionScale);let ce=R.getRenderTarget(),_e=R.getActiveCubeFace(),Le=R.getActiveMipmapLevel();R.setRenderTarget(le),R.getClearColor(Y),me=R.getClearAlpha(),me<1&&R.setClearColor(16777215,.5),R.clear(),jn&&Me.render(G);let ze=R.toneMapping;R.toneMapping=Wi;let nt=O.viewport;if(O.viewport!==void 0&&(O.viewport=void 0),b.setupLightsView(O),Nt===!0&&q.setGlobalState(R.clippingPlanes,O),wl(y,G,O),We.updateMultisampleRenderTarget(le),We.updateRenderTargetMipmap(le),It.has("WEBGL_multisampled_render_to_texture")===!1){let Te=!1;for(let Qe=0,Ft=P.length;Qe<Ft;Qe++){let Mt=P[Qe],{object:xt,geometry:dn,material:Ae,group:xn}=Mt;if(Ae.side===In&&xt.layers.test(O.layers)){let ht=Ae.side;Ae.side=bn,Ae.needsUpdate=!0,_m(xt,G,O,dn,Ae,xn),Ae.side=ht,Ae.needsUpdate=!0,Te=!0}}Te===!0&&(We.updateMultisampleRenderTarget(le),We.updateRenderTargetMipmap(le))}R.setRenderTarget(ce,_e,Le),R.setClearColor(Y,me),nt!==void 0&&(O.viewport=nt),R.toneMapping=ze}function wl(y,P,G){let O=P.isScene===!0?P.overrideMaterial:null;for(let k=0,le=y.length;k<le;k++){let we=y[k],{object:ce,geometry:_e,group:Le}=we,ze=we.material;ze.allowOverride===!0&&O!==null&&(ze=O),ce.layers.test(G.layers)&&_m(ce,P,G,_e,ze,Le)}}function _m(y,P,G,O,k,le){F!==null&&k.isNodeMaterial&&F.setObject(y,k),y.onBeforeRender(R,P,G,O,k,le),y.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),k.onBeforeRender(R,P,G,O,y,le),k.transparent===!0&&k.side===In&&k.forceSinglePass===!1?(k.side=bn,k.needsUpdate=!0,R.renderBufferDirect(G,P,O,k,y,le),k.side=Ys,k.needsUpdate=!0,R.renderBufferDirect(G,P,O,k,y,le),k.side=In):R.renderBufferDirect(G,P,O,k,y,le),y.onAfterRender(R,P,G,O,k,le)}function vm(y){let P=0;for(let G of y)G.texture!==null&&P++;return P}function io(y,P,G){P.isScene!==!0&&(P=On);let O=Oe.get(y),k=b.state.lights,le=b.state.shadowsArray,we=k.state.version,ce=J.getParameters(y,k.state,le,P,G,b.state.lightProbeGridArray),_e=J.getProgramCacheKey(ce),Le=O.programs;O.environment=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?P.environment:null,O.fog=P.fog;let ze=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap;O.envMap=E.get(y.envMap||O.environment,ze),O.envMapRotation=O.environment!==null&&y.envMap===null?P.environmentRotation:y.envMapRotation,Le===void 0&&(y.addEventListener("dispose",Je),Le=new Map,O.programs=Le,O.programVariants=new Map);let nt=Le.get(_e);if(nt!==void 0){if(O.currentProgram===nt&&O.lightsStateVersion===we)return ym(y,ce),nt}else ce.uniforms=J.getUniforms(y),F!==null&&y.isNodeMaterial&&F.build(y,G,ce),y.onBeforeCompile(ce,R),nt=J.acquireProgram(ce,_e),Le.set(_e,nt),O.uniforms=ce.uniforms;let Te=O.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(Te.clippingPlanes=q.uniform),ym(y,ce),O.needsLights=wx(y),O.lightsStateVersion=we,O.needsLights&&(Te.ambientLightColor.value=k.state.ambient,Te.sunLights.value=k.state.sun,Te.sunLightShadows.value=k.state.sunShadow,Te.directionalLights.value=k.state.directional,Te.directionalLightShadows.value=k.state.directionalShadow,Te.spotLights.value=k.state.spot,Te.spotLightShadows.value=k.state.spotShadow,Te.rectAreaLights.value=k.state.rectArea,Te.ltc_1.value=k.state.rectAreaLTC1,Te.ltc_2.value=k.state.rectAreaLTC2,Te.pointLights.value=k.state.point,Te.pointLightShadows.value=k.state.pointShadow,Te.hemisphereLights.value=k.state.hemi,Te.sunShadowMatrix.value=k.state.sunShadowMatrix,Te.sunShadowCascade.value=k.state.sunShadowCascade,Te.directionalShadowMatrix.value=k.state.directionalShadowMatrix,Te.spotLightMatrix.value=k.state.spotLightMatrix,Te.spotLightMap.value=k.state.spotLightMap,Te.pointShadowMatrix.value=k.state.pointShadowMatrix),O.numLightProbeGrids=vm(b.state.lightProbeGridArray),O.currentProgram=nt,O.uniformsList=null,nt}function Mx(y,P,G,O,k){let le=Oe.get(y),we=le.currentProgram.id+","+O+","+k,ce=le.programVariants.get(we);return ce===void 0?(ce=io(y,P,G),le.programVariants.set(we,ce)):(le.currentProgram=ce,le.uniformsList=null,le.outputColorSpace=O,le.toneMapping=k),ce}function xm(y){if(y.uniformsList===null){let P=y.currentProgram.getUniforms();y.uniformsList=ba.seqWithValue(P.seq,y.uniforms)}return y.uniformsList}function ym(y,P){let G=Oe.get(y);G.outputColorSpace=P.outputColorSpace,G.batching=P.batching,G.batchingColor=P.batchingColor,G.instancing=P.instancing,G.instancingColor=P.instancingColor,G.instancingMorph=P.instancingMorph,G.skinning=P.skinning,G.morphTargets=P.morphTargets,G.morphNormals=P.morphNormals,G.morphColors=P.morphColors,G.morphTargetsCount=P.morphTargetsCount,G.numClippingPlanes=P.numClippingPlanes,G.numIntersection=P.numClipIntersection,G.vertexAlphas=P.vertexAlphas,G.vertexTangents=P.vertexTangents,G.toneMapping=P.toneMapping}function Sx(y,P,G,O,k){P.isScene!==!0&&(P=On),We.resetTextureUnits();let le=P.fog,we=O.isMeshStandardMaterial||O.isMeshLambertMaterial||O.isMeshPhongMaterial?P.environment:null,ce=K===null?R.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:it.workingColorSpace,_e=O.isMeshStandardMaterial||O.isMeshLambertMaterial&&!O.envMap||O.isMeshPhongMaterial&&!O.envMap,Le=E.get(O.envMap||we,_e),ze=O.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,nt=!!G.attributes.tangent&&(!!O.normalMap||O.anisotropy>0),Te=!!G.morphAttributes.position,Qe=!!G.morphAttributes.normal,Ft=!!G.morphAttributes.color,Mt=Wi;O.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Mt=R.toneMapping);let xt=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,dn=xt!==void 0?xt.length:0,Ae=Oe.get(O),xn=b.state.lights;if(Nt===!0&&(Yn===!0||y!==Z)){let bt=y===Z&&O.id===W;q.setState(O,y,bt)}let ht=!1,fr=!1;O.version===Ae.__version?Ae.needsLights&&Ae.lightsStateVersion!==xn.state.version||k.isBatchedMesh&&Ae.batching===!1||!k.isBatchedMesh&&Ae.batching===!0||k.isBatchedMesh&&Ae.batchingColor===!0&&k._colorsTexture===null||k.isBatchedMesh&&Ae.batchingColor===!1&&k._colorsTexture!==null||k.isInstancedMesh&&Ae.instancing===!1||!k.isInstancedMesh&&Ae.instancing===!0||k.isSkinnedMesh&&Ae.skinning===!1||!k.isSkinnedMesh&&Ae.skinning===!0||k.isInstancedMesh&&Ae.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&Ae.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&Ae.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&Ae.instancingMorph===!1&&k.morphTexture!==null||Ae.envMap!==Le||O.fog===!0&&Ae.fog!==le||Ae.numClippingPlanes!==void 0&&(Ae.numClippingPlanes!==q.numPlanes||Ae.numIntersection!==q.numIntersection)||Ae.vertexAlphas!==ze||Ae.vertexTangents!==nt||Ae.morphTargets!==Te||Ae.morphNormals!==Qe||Ae.morphColors!==Ft||Ae.morphTargetsCount!==dn||Ae.numLightProbeGrids!==vm(b.state.lightProbeGridArray)?ht=!0:(Ae.outputColorSpace!==ce||Ae.toneMapping!==Mt)&&(fr=!0):(ht=!0,Ae.__version=O.version);let fn=Ae.currentProgram;(ht===!0||fr===!0)&&(fn=fr===!0?Mx(O,P,k,ce,Mt):io(O,P,k),F&&O.isNodeMaterial&&F.onUpdateProgram(O,fn,Ae));let Al=!1,Fs=!1,pr=!1,at=fn.getUniforms(),rn=Ae.uniforms;if(ae.useProgram(fn.program)&&(Al=!0,Fs=!0,pr=!0),O.id!==W&&(W=O.id,Fs=!0),Al||Z!==y){ae.buffers.depth.getReversed()&&y.reversedDepth!==!0&&(y._reversedDepth=!0,y.updateProjectionMatrix()),at.setValue(D,"projectionMatrix",y.projectionMatrix),at.setValue(D,"viewMatrix",y.matrixWorldInverse);let Kt=at.map.cameraPosition;Kt!==void 0&&Kt.setValue(D,ui.setFromMatrixPosition(y.matrixWorld)),Pt.logarithmicDepthBuffer&&at.setValue(D,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(O.isMeshPhongMaterial||O.isMeshToonMaterial||O.isMeshLambertMaterial||O.isMeshBasicMaterial||O.isMeshStandardMaterial||O.isShaderMaterial)&&at.setValue(D,"isOrthographic",y.isOrthographicCamera===!0),Z!==y&&(Z=y,Fs=!0,pr=!0)}if(Ae.needsLights&&(xn.state.sunShadowMap.length>0&&at.setValue(D,"sunShadowMap",xn.state.sunShadowMap,We),xn.state.directionalShadowMap.length>0&&at.setValue(D,"directionalShadowMap",xn.state.directionalShadowMap,We),xn.state.spotShadowMap.length>0&&at.setValue(D,"spotShadowMap",xn.state.spotShadowMap,We),xn.state.pointShadowMap.length>0&&at.setValue(D,"pointShadowMap",xn.state.pointShadowMap,We)),k.isSkinnedMesh){at.setOptional(D,k,"bindMatrix"),at.setOptional(D,k,"bindMatrixInverse");let bt=k.skeleton;bt&&(bt.boneTexture===null&&bt.computeBoneTexture(),at.setValue(D,"boneTexture",bt.boneTexture,We))}k.isBatchedMesh&&(at.setOptional(D,k,"batchingTexture"),at.setValue(D,"batchingTexture",k._matricesTexture,We),at.setOptional(D,k,"batchingIdTexture"),at.setValue(D,"batchingIdTexture",k._indirectTexture,We),at.setOptional(D,k,"batchingColorTexture"),k._colorsTexture!==null&&at.setValue(D,"batchingColorTexture",k._colorsTexture,We));let fi=G.morphAttributes;if((fi.position!==void 0||fi.normal!==void 0||fi.color!==void 0)&&C.update(k,G,fn),(Fs||Ae.receiveShadow!==k.receiveShadow)&&(Ae.receiveShadow=k.receiveShadow,at.setValue(D,"receiveShadow",k.receiveShadow)),(O.isMeshStandardMaterial||O.isMeshLambertMaterial||O.isMeshPhongMaterial)&&O.envMap===null&&P.environment!==null&&(rn.envMapIntensity.value=P.environmentIntensity),rn.dfgLUT!==void 0&&(rn.dfgLUT.value=i3()),Fs){if(at.setValue(D,"toneMappingExposure",R.toneMappingExposure),Ae.needsLights&&bx(rn,pr),le&&O.fog===!0&&se.refreshFogUniforms(rn,le),se.refreshMaterialUniforms(rn,O,ge,Ne,b.state.transmissionRenderTarget[y.id]),Ae.needsLights&&Ae.numLightProbeGrids>0){let bt=M,Kt=0;for(let Ni of b.state.lightProbeGridArray)Ni.texture!==null&&(bt.textures[Kt]=Ni.texture,bt.min[Kt]=Ni.boundingBox.min,bt.max[Kt]=Ni.boundingBox.max,bt.resolution[Kt]=Ni.resolution,bt.intensity[Kt]=Ni.intensity,Kt++);for(let Ni in bt)bt[Ni].length=Kt;rn.probesSH.value=bt.textures,rn.probesMin.value=bt.min,rn.probesMax.value=bt.max,rn.probesResolution.value=bt.resolution,rn.probesIntensity.value=bt.intensity}ba.upload(D,xm(Ae),rn,We)}if(O.isShaderMaterial&&O.uniformsNeedUpdate===!0&&(ba.upload(D,xm(Ae),rn,We),O.uniformsNeedUpdate=!1),O.isSpriteMaterial&&at.setValue(D,"center",k.center),at.setValue(D,"modelViewMatrix",k.modelViewMatrix),at.setValue(D,"normalMatrix",k.normalMatrix),at.setValue(D,"modelMatrix",k.matrixWorld),O.uniformsGroups!==void 0){let bt=O.uniformsGroups;for(let Kt=0,Ni=bt.length;Kt<Ni;Kt++){let Sm=bt[Kt];ue.update(Sm,fn),ue.bind(Sm,fn)}}return fn}function bx(y,P){y.ambientLightColor.needsUpdate=P,y.sunLights.needsUpdate=P,y.sunLightShadows.needsUpdate=P,y.directionalLights.needsUpdate=P,y.directionalLightShadows.needsUpdate=P,y.pointLights.needsUpdate=P,y.pointLightShadows.needsUpdate=P,y.spotLights.needsUpdate=P,y.spotLightShadows.needsUpdate=P,y.rectAreaLights.needsUpdate=P,y.hemisphereLights.needsUpdate=P}function wx(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return K},this.setRenderTargetTextures=function(y,P,G){let O=Oe.get(y);O.__autoAllocateDepthBuffer=y.resolveDepthBuffer===!1,O.__autoAllocateDepthBuffer===!1&&(O.__useRenderToTexture=!1),Oe.get(y.texture).__webglTexture=P,Oe.get(y.depthTexture).__webglTexture=O.__autoAllocateDepthBuffer?void 0:G,O.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(y,P){let G=Oe.get(y);G.__webglFramebuffer=P,G.__useDefaultFramebuffer=P===void 0},this.setRenderTarget=function(y,P=0,G=0){K=y,j=P,V=G;let O=null,k=!1,le=!1;if(y){let ce=Oe.get(y);if(ce.__useDefaultFramebuffer!==void 0){ae.bindFramebuffer(D.FRAMEBUFFER,ce.__webglFramebuffer),ve.copy(y.viewport),ye.copy(y.scissor),et=y.scissorTest,ae.viewport(ve),ae.scissor(ye),ae.setScissorTest(et),W=-1;return}else if(ce.__webglFramebuffer===void 0)We.setupRenderTarget(y);else if(ce.__hasExternalTextures)We.rebindTextures(y,Oe.get(y.texture).__webglTexture,Oe.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){let ze=y.depthTexture;if(ce.__boundDepthTexture!==ze){if(ze!==null&&Oe.has(ze)&&(y.width!==ze.image.width||y.height!==ze.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");We.setupDepthRenderbuffer(y)}}let _e=y.texture;(_e.isData3DTexture||_e.isDataArrayTexture||_e.isCompressedArrayTexture)&&(le=!0);let Le=Oe.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(Le[P])?O=Le[P][G]:O=Le[P],k=!0):y.samples>0&&We.useMultisampledRTT(y)===!1?O=Oe.get(y).__webglMultisampledFramebuffer:Array.isArray(Le)?O=Le[G]:O=Le,ve.copy(y.viewport),ye.copy(y.scissor),et=y.scissorTest}else ve.copy(Ue).multiplyScalar(ge).round(),ye.copy(gt).multiplyScalar(ge).round(),et=Rt;if(G!==0&&(O=L),ae.bindFramebuffer(D.FRAMEBUFFER,O)&&ae.drawBuffers(y,O),ae.viewport(ve),ae.scissor(ye),ae.setScissorTest(et),k){let ce=Oe.get(y.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+P,ce.__webglTexture,G)}else if(le){let ce=P;for(let _e=0;_e<y.textures.length;_e++){let Le=Oe.get(y.textures[_e]);D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0+_e,Le.__webglTexture,G,ce)}}else if(y!==null&&G!==0){let ce=Oe.get(y.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,ce.__webglTexture,G)}W=-1};function Mm(y){let P=Oe.get(y);return(P.__readFormat!==y.format||P.__readType!==y.type)&&(P.__readFormat=y.format,P.__readType=y.type,P.__formatReadable=Pt.textureFormatReadable(y.format),P.__typeReadable=Pt.textureTypeReadable(y.type)),P}this.readRenderTargetPixels=function(y,P,G,O,k,le,we,ce=0){if(!(y&&y.isWebGLRenderTarget)){ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _e=Oe.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&we!==void 0&&(_e=_e[we]),Array.isArray(_e)&&(_e=_e[0]),_e){let Le=ae.getBoundFramebuffer(D.READ_FRAMEBUFFER);ae.bindFramebuffer(D.READ_FRAMEBUFFER,_e);try{let ze=y.textures[ce],nt=ze.format,Te=ze.type;y.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+ce);let Qe=Mm(ze);if(Qe.__formatReadable===!1){ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Qe.__typeReadable===!1){ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}P>=0&&P<=y.width-O&&G>=0&&G<=y.height-k&&D.readPixels(P,G,O,k,ne.convert(nt),ne.convert(Te),le)}finally{ae.bindFramebuffer(D.READ_FRAMEBUFFER,Le)}}},this.readRenderTargetPixelsAsync=async function(y,P,G,O,k,le,we,ce=0){if(!(y&&y.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _e=Oe.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&we!==void 0&&(_e=_e[we]),Array.isArray(_e)&&(_e=_e[0]),_e)if(P>=0&&P<=y.width-O&&G>=0&&G<=y.height-k){let Le=ae.getBoundFramebuffer(D.READ_FRAMEBUFFER);ae.bindFramebuffer(D.READ_FRAMEBUFFER,_e);let ze=y.textures[ce],nt=ze.format,Te=ze.type;y.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+ce);let Qe=Mm(ze);if(Qe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Qe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ft=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,Ft),D.bufferData(D.PIXEL_PACK_BUFFER,le.byteLength,D.STREAM_READ),D.readPixels(P,G,O,k,ne.convert(nt),ne.convert(Te),0),D.bindBuffer(D.PIXEL_PACK_BUFFER,null),ae.bindFramebuffer(D.READ_FRAMEBUFFER,Le);let Mt=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await U0(D,Mt,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,Ft),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,le),D.bindBuffer(D.PIXEL_PACK_BUFFER,null),D.deleteBuffer(Ft),D.deleteSync(Mt),le}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(y,P=null,G=0){let O=Math.pow(2,-G),k=Math.floor(y.image.width*O),le=Math.floor(y.image.height*O),we=P!==null?P.x:0,ce=P!==null?P.y:0;We.setTexture2D(y,0),ae.activeTexture(D.TEXTURE0),D.copyTexSubImage2D(D.TEXTURE_2D,G,0,0,we,ce,k,le),ae.unbindTexture()},this.copyTextureToTexture=function(y,P,G=null,O=null,k=0,le=0){let we,ce,_e,Le,ze,nt,Te,Qe,Ft,Mt=y.isCompressedTexture?y.mipmaps[le]:y.image;if(G!==null)we=G.max.x-G.min.x,ce=G.max.y-G.min.y,_e=G.isBox3?G.max.z-G.min.z:1,Le=G.min.x,ze=G.min.y,nt=G.isBox3?G.min.z:0;else{let at=Math.pow(2,-k);we=Math.floor(y.width*at),ce=Math.floor(y.height*at),y.isDataArrayTexture?_e=Mt.depth:y.isData3DTexture?_e=Math.floor(Mt.depth*at):_e=1,Le=0,ze=0,nt=0}O!==null?(Te=O.x,Qe=O.y,Ft=O.z):(Te=0,Qe=0,Ft=0);let xt=ne.convert(P.format),dn=ne.convert(P.type),Ae;P.isData3DTexture?(We.setTexture3D(P,0),Ae=D.TEXTURE_3D):P.isDataArrayTexture||P.isCompressedArrayTexture?(We.setTexture2DArray(P,0),Ae=D.TEXTURE_2D_ARRAY):(We.setTexture2D(P,0),Ae=D.TEXTURE_2D),ae.activeTexture(D.TEXTURE0),ae.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,P.flipY),ae.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),ae.pixelStorei(D.UNPACK_ALIGNMENT,P.unpackAlignment);let xn=ae.getParameter(D.UNPACK_ROW_LENGTH),ht=ae.getParameter(D.UNPACK_IMAGE_HEIGHT),fr=ae.getParameter(D.UNPACK_SKIP_PIXELS),fn=ae.getParameter(D.UNPACK_SKIP_ROWS),Al=ae.getParameter(D.UNPACK_SKIP_IMAGES);ae.pixelStorei(D.UNPACK_ROW_LENGTH,Mt.width),ae.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Mt.height),ae.pixelStorei(D.UNPACK_SKIP_PIXELS,Le),ae.pixelStorei(D.UNPACK_SKIP_ROWS,ze),ae.pixelStorei(D.UNPACK_SKIP_IMAGES,nt);let Fs=y.isDataArrayTexture||y.isData3DTexture,pr=P.isDataArrayTexture||P.isData3DTexture;if(y.isDepthTexture){let at=Oe.get(y),rn=Oe.get(P),fi=Oe.get(at.__renderTarget),bt=Oe.get(rn.__renderTarget);ae.bindFramebuffer(D.READ_FRAMEBUFFER,fi.__webglFramebuffer),ae.bindFramebuffer(D.DRAW_FRAMEBUFFER,bt.__webglFramebuffer);for(let Kt=0;Kt<_e;Kt++)Fs&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Oe.get(y).__webglTexture,k,nt+Kt),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Oe.get(P).__webglTexture,le,Ft+Kt)),D.blitFramebuffer(Le,ze,Le+we,ze+ce,Te,Qe,Te+we,Qe+ce,D.DEPTH_BUFFER_BIT,D.NEAREST);ae.bindFramebuffer(D.READ_FRAMEBUFFER,null),ae.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(k!==0||y.isRenderTargetTexture||Oe.has(y)){let at=Oe.get(y),rn=Oe.get(P);ae.bindFramebuffer(D.READ_FRAMEBUFFER,B),ae.bindFramebuffer(D.DRAW_FRAMEBUFFER,H);for(let fi=0;fi<_e;fi++)Fs?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,at.__webglTexture,k,nt+fi):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,at.__webglTexture,k),pr?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,rn.__webglTexture,le,Ft+fi):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,rn.__webglTexture,le),k!==0?D.blitFramebuffer(Le,ze,Le+we,ze+ce,Te,Qe,Te+we,Qe+ce,D.COLOR_BUFFER_BIT,D.NEAREST):pr?D.copyTexSubImage3D(Ae,le,Te,Qe,Ft+fi,Le,ze,we,ce):D.copyTexSubImage2D(Ae,le,Te,Qe,Le,ze,we,ce);ae.bindFramebuffer(D.READ_FRAMEBUFFER,null),ae.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else pr?y.isDataTexture||y.isData3DTexture?D.texSubImage3D(Ae,le,Te,Qe,Ft,we,ce,_e,xt,dn,Mt.data):P.isCompressedArrayTexture?D.compressedTexSubImage3D(Ae,le,Te,Qe,Ft,Mt.width,Mt.height,_e,xt,Mt.data):D.texSubImage3D(Ae,le,Te,Qe,Ft,we,ce,_e,xt,dn,Mt):y.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,le,Te,Qe,we,ce,xt,dn,Mt.data):y.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,le,Te,Qe,Mt.width,Mt.height,xt,Mt.data):D.texSubImage2D(D.TEXTURE_2D,le,Te,Qe,we,ce,xt,dn,Mt);ae.pixelStorei(D.UNPACK_ROW_LENGTH,xn),ae.pixelStorei(D.UNPACK_IMAGE_HEIGHT,ht),ae.pixelStorei(D.UNPACK_SKIP_PIXELS,fr),ae.pixelStorei(D.UNPACK_SKIP_ROWS,fn),ae.pixelStorei(D.UNPACK_SKIP_IMAGES,Al),le===0&&P.generateMipmaps===!0&&P.mipmapsAutoUpdate===!0&&D.generateMipmap(Ae),ae.unbindTexture()},this.initRenderTarget=function(y){Oe.get(y).__webglFramebuffer===void 0&&We.setupRenderTarget(y)},this.initTexture=function(y){y.isCubeTexture?We.setTextureCube(y,0):y.isData3DTexture?We.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?We.setTexture2DArray(y,0):We.setTexture2D(y,0),ae.unbindTexture()},this.resetState=function(){j=0,V=0,K=null,ae.reset(),he.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Qn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let n=this.getContext();n.drawingBufferColorSpace=it._getDrawingBufferColorSpace(e),n.unpackColorSpace=it._getUnpackColorSpace()}};var ni=t=>new va({color:t}),Rh=class{constructor(e){let n=this.r=new Ah({canvas:e,antialias:!0,powerPreference:"high-performance"}),i=/Android|iPhone|iPad/i.test(navigator.userAgent);n.setPixelRatio(i?1:Math.min(devicePixelRatio,1.5)),n.shadowMap.enabled=!i;let s=this.s=new vo;s.background=new je(10473714),s.fog=new _o(10473714,45,110),this.c=new yn(50,1,.1,150),s.add(new Do(16777215,7311224,2.1));let r=new Uo(16773853,2.2);r.position.set(-9,20,8),r.castShadow=!0,Object.assign(r.shadow.camera,{left:-11,right:11,top:17,bottom:-17,far:50}),r.shadow.mapSize.set(2048,2048),s.add(r);let a=(M,A,b,g)=>{let w=new _t(new _s(M,A),ni(b));return w.rotation.x=-Math.PI/2,w.position.y=g,w.receiveShadow=!0,s.add(w),w};a(140,140,5212763,-.02),a(20,38,3112283,-.01),a(10.97,11.885*2,2779312,0);let o=(M,A,b,g)=>{let w=new _t(new _s(b,g),new ti({color:16777215}));w.rotation.x=-Math.PI/2,w.position.set(M,.012,A),s.add(w)};for(let M of[-1,1])o(M*4.115,0,.07,11.885*2),o(M*5.485,0,.07,11.885*2),o(0,M*11.885,10.97,.1),o(0,M*6.4,4.115*2,.07),o(0,M*(11.885-.1),.07,.2);o(0,0,.07,12.8);let l=document.createElement("canvas");l.width=l.height=32;let c=l.getContext("2d");c.strokeStyle="#111a",c.lineWidth=3,c.strokeRect(0,0,32,32);let h=new Eo(l);h.wrapS=h.wrapT=ua,h.repeat.set(160,12);let d=new _t(new _s(12.8,.9),new ti({map:h,transparent:!0,side:In}));d.position.y=.45,s.add(d);let u=new _t(new Mi(12.8,.07,.03),new ti({color:16777215}));u.position.y=.91,s.add(u);for(let M of[-1,1]){let A=new _t(new _a(.05,.05,1.07),ni(3355443));A.position.set(M*6.4,.53,0),s.add(A)}let p=(M,A,b,g)=>{let w=new _t(new Mi(M,1.5,.2),ni(1920827));w.position.set(A,.75,b),w.rotation.y=g,s.add(w)};p(21,0,-19,0),p(42,-10.5,1,Math.PI/2),p(42,10.5,1,Math.PI/2);let _=1100,v=new wo(new Ws(.24,6,5),ni(16777215),_),f=new gn,m=new je,S=(M,A,b,g,w)=>{let I=new _t(new Mi(M,.7,1),ni(4017249));I.position.set(A,1+w*.7,b),I.rotation.y=g,s.add(I)};for(let M=0;M<6;M++)S(24,0,-20.5-M,0,M),S(40,-11.8-M,0,Math.PI/2,M),S(40,11.8+M,0,Math.PI/2,M);for(let M=0;M<_;M++){let A=Math.floor(Math.random()*6),b=M%3,g=1.65+A*.7;b===0?f.position.set((Math.random()-.5)*23,g,-20.5-A):f.position.set((b===1?-1:1)*(11.8+A),g,(Math.random()-.5)*38),f.updateMatrix(),v.setMatrixAt(M,f.matrix),v.setColorAt(M,m.setHSL(.58+Math.random()*.1,.25,.16+Math.random()*.2))}s.add(v),this.balle=new _t(new Ws(.075,16,12),new va({color:14876475,emissive:7833600})),this.balle.castShadow=!0,s.add(this.balle),this.ombre=new _t(new ga(.1,20),new ti({color:0,transparent:!0,opacity:.45})),this.ombre.rotation.x=-Math.PI/2,s.add(this.ombre),this.trace=[];for(let M=0;M<10;M++){let A=new _t(this.balle.geometry,new ti({color:15990682,transparent:!0,opacity:.3*(1-M/10)}));A.scale.setScalar(1-M*.07),s.add(A),this.trace.push(A)}let T=(M,A,b)=>{let g=new _t(new Co(M,A,40),new ti({color:b,transparent:!0,opacity:.85,side:In,depthTest:!1}));return s.add(g),g};this.cible=T(.13,.16,16777215),this.cercle=T(.96,1,16765471),this.adv=this.perso(),s.add(this.adv.g),this.raq=this.raquette(13774639),s.add(this.raq),this.elan=-9,this.elanS=1,this.advCoup=-9,this.camX=0,this.taille()}raquette(e){let n=new ei,i=ni(e),s=new _t(new Io(.14,.014,8,28),i);s.scale.y=1.25,s.position.y=.48;let r=new _t(new ga(.135,24),new ti({color:16777215,transparent:!0,opacity:.35,side:In}));r.scale.y=1.25,r.position.y=.48;let a=new _t(new _a(.018,.02,.32),ni(2236962));return a.position.y=.15,n.add(s,r,a),n}perso(){let e=new ei,n=ni(13208931),i=ni(15755805),s=ni(2240586),r=(h,d,u,p,_,v=e)=>{let f=new _t(h,d);return f.position.set(u,p,_),f.castShadow=!0,v.add(f),f};r(new Hs(.19,.4,6,14),i,0,1.22,0),r(new Hs(.17,.12,6,14),s,0,.88,0),r(new Ws(.125,18,14),n,0,1.72,0),r(new Ws(.13,18,10,0,7,0,1.5),ni(16777215),0,1.75,0);let a=h=>{let d=new ei;return d.position.set(h,.85,0),e.add(d),r(new Hs(.07,.62,4,10),n,0,-.38,0,d),r(new Mi(.11,.09,.27),ni(16777215),0,-.79,.05,d),d},o=h=>{let d=new ei;return d.position.set(h,1.45,0),e.add(d),r(new Hs(.05,.48,4,10),n,0,-.28,0,d),d},l={g:e,jg:a(-.1),jd:a(.1),bg:o(.25),bd:o(-.25)},c=this.raquette(1925074);return c.position.y=-.55,c.rotation.x=Math.PI,l.bd.add(c),e.scale.setScalar(1.2),l}taille(){let e=innerWidth,n=innerHeight;this.r.setSize(e,n,!1),this.c.aspect=e/n,this.c.fov=e>n?50:75,this.c.updateProjectionMatrix()}image(e,n,i,s){let r=e?e.xJ:0;this.camX+=(r*.85-this.camX)*Math.min(1,i*7),this.c.position.set(this.camX,1.95,14.1),this.c.lookAt(this.camX*.55,.75,-2);let a=e?.balle,o=!!a;if(this.balle.visible=this.ombre.visible=o,o){let w=a.pos(n);this.balle.position.copy(w),this.ombre.position.set(w.x,.02,w.z),this.ombre.scale.setScalar(1+w.y*.5),this.trace.forEach((I,R)=>{let N=n-(R+1)*.014;I.visible=N>a.t0,I.visible&&I.position.copy(a.pos(N))})}else this.trace.forEach(w=>w.visible=!1);let l=o&&e.phase==="versJoueur"&&e.N.aide&&n<e.tc;if(this.cible.visible=this.cercle.visible=l,l){let w=e.contact,I=Math.max(0,e.tc-n);this.cible.position.set(w.x,w.y,11.3),this.cercle.position.copy(this.cible.position),this.cercle.scale.setScalar(.16+I*.55)}let c=this.adv,h=e?e.adv.x:0,d=(h-(this.ax??h))/Math.max(i,.001);this.ax=h,c.g.position.set(h,0,-11.6-.3);let u=Math.min(1,Math.abs(d)/2.5),p=Math.sin(n*13)*.8*u;c.jg.rotation.x=p,c.jd.rotation.x=-p,c.g.rotation.y=Math.max(-.7,Math.min(.7,d*.2)),c.g.position.y=u<.1?Math.abs(Math.sin(n*5))*.04:0;let _=(n-this.advCoup)/.4,v=e?.phase==="versAdv"?Math.max(0,1-Math.max(0,e.tc-n)/.6):0;c.bd.rotation.set(-.5,0,-.5-v*.9),c.bg.rotation.set(-.7,0,.35),_<1&&c.bd.rotation.set(-1.5*Math.sin(_*Math.PI)-.5,0,-1.4+_*2.2);let f=this.main||{mx:.5*s,my:-.6},m=f.mx,S=f.my,T=(n-this.elan)/.28;!this.main&&T>=0&&T<1&&(m=this.elanS*(1.4-2.6*T),S=-.7+T*.9);let M=this.raq,A=Math.min(1,i*25);M.position.x+=(r+m*.55-M.position.x)*A,M.position.y+=(Math.max(.3,1.35+S*.5)-M.position.y)*A,M.position.z=11.3+.1;let b=this.main&&this.dir,g=b?-Math.atan2(b.x,b.y):-Math.atan2(m,1.1+Math.max(-.6,S));M.rotation.z+=Math.atan2(Math.sin(g-M.rotation.z),Math.cos(g-M.rotation.z))*A,this.r.render(this.s,this.c)}};var Fa=typeof self<"u"?self:{};function V_(t,e){e:{for(var n=["CLOSURE_FLAGS"],i=Fa,s=0;s<n.length;s++)if((i=i[n[s]])==null){n=null;break e}n=i}return(t=n&&n[t])!=null?t:e}function Et(t,e){t=t.split(".");for(var n,i=Fa;t.length&&(n=t.shift());)t.length||e===void 0?i=i[n]&&i[n]!==Object.prototype[n]?i[n]:i[n]={}:i[n]=e}function Ar(){throw Error("Invalid UTF8")}function Sg(t,e){return e=String.fromCharCode.apply(null,e),t==null?e:t+e}var mf,a3,Ch=void 0,o3=typeof TextDecoder<"u",l3=typeof TextEncoder<"u";function H_(t){if(l3)t=(a3||=new TextEncoder).encode(t);else{let n=0,i=new Uint8Array(3*t.length);for(let s=0;s<t.length;s++){var e=t.charCodeAt(s);if(e<128)i[n++]=e;else{if(e<2048)i[n++]=e>>6|192;else{if(e>=55296&&e<=57343){if(e<=56319&&s<t.length){let r=t.charCodeAt(++s);if(r>=56320&&r<=57343){e=1024*(e-55296)+r-56320+65536,i[n++]=e>>18|240,i[n++]=e>>12&63|128,i[n++]=e>>6&63|128,i[n++]=63&e|128;continue}s--}e=65533}i[n++]=e>>12|224,i[n++]=e>>6&63|128}i[n++]=63&e|128}}t=n===i.length?i:i.subarray(0,n)}return t}var bg=V_(748402147,!0),c3=V_(1904398745,!1);function wg(){var t=Fa.navigator;return t&&(t=t.userAgent)?t:""}function hu(t){return hu[" "](t),t}hu[" "]=function(){};var W_={},nl=null;function h3(t){var e=t.length,n=3*e/4;n%3?n=Math.floor(n):"=.".indexOf(t[e-1])!=-1&&(n="=.".indexOf(t[e-2])!=-1?n-2:n-1);var i=new Uint8Array(n),s=0;return(function(r,a){function o(c){for(;l<r.length;){let h=r.charAt(l++),d=nl[h];if(d!=null)return d;if(!/^[\s\xa0]*$/.test(h))throw Error("Unknown base64 encoding at char: "+h)}return c}X_();for(var l=0;;){let c=o(-1),h=o(0),d=o(64),u=o(64);if(u===64&&c===-1)break;a(c<<2|h>>4),d!=64&&(a(h<<4&240|d>>2),u!=64&&a(d<<6&192|u))}})(t,function(r){i[s++]=r}),s!==n?i.subarray(0,s):i}function X_(){if(!nl){nl={};var t="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".split(""),e=["+/=","+/","-_=","-_.","-_"];for(let n=0;n<5;n++){let i=t.concat(e[n].split(""));W_[n]=i;for(let s=0;s<i.length;s++){let r=i[s];nl[r]===void 0&&(nl[r]=s)}}}}var u3=typeof Uint8Array<"u",$_=!(wg().indexOf("Trident")!=-1||wg().indexOf("MSIE")!=-1)&&typeof btoa=="function",Ag=/[-_.]/g,d3={"-":"+",_:"/",".":"="};function f3(t){return d3[t]||""}function q_(t){if(!$_)return h3(t);t=Ag.test(t)?t.replace(Ag,f3):t,t=atob(t);var e=new Uint8Array(t.length);for(let n=0;n<t.length;n++)e[n]=t.charCodeAt(n);return e}function Jf(t){return u3&&t!=null&&t instanceof Uint8Array}var Ua={};function Kf(t){Y_(Ua);var e=t.h;return(e=e==null||Jf(e)?e:typeof e=="string"?q_(e):null)==null?e:t.h=e}var p3,Ji=class{j(){return new Uint8Array(Kf(this)||0)}constructor(t,e){if(Y_(e),this.h=t,t!=null&&t.length===0)throw Error("ByteString should be constructed with non-empty values")}};function Nr(){return p3||=new Ji(null,Ua)}function Y_(t){if(t!==Ua)throw Error("illegal external caller")}function j_(t,e){t.__closure__error__context__984382||(t.__closure__error__context__984382={}),t.__closure__error__context__984382.severity=e}var m3=void 0;function ll(t){return j_(t=Error(t),"warning"),t}function Oa(t,e){if(t!=null){var n=m3??={},i=n[t]||0;i>=e||(n[t]=i+1,j_(t=Error(),"incident"),(function(s){Fa.setTimeout(()=>{throw s},0)})(t))}}function Br(){return typeof BigInt=="function"}var Wa=typeof Symbol=="function"&&typeof Symbol()=="symbol";function Is(t,e,n=!1){return typeof Symbol=="function"&&typeof Symbol()=="symbol"?n&&Symbol.for&&t?Symbol.for(t):t!=null?Symbol(t):Symbol():e}var tr,g3=Is("jas",void 0,!0),Eg=Is(void 0,"0di"),Ko=Is(void 0,"1oa"),Ki=Is(void 0,Symbol()),_3=Is(void 0,"0ub"),v3=Is(void 0,"0ubs"),Af=Is(void 0,"0ubsb"),x3=Is(void 0,"0actk"),J_=Is("m_m","Oa",!0),K_={Fa:{value:0,configurable:!0,writable:!0,enumerable:!1}},Z_=Object.defineProperties,Ee=Wa?g3:"Fa",Tg=[];function fl(t,e){Wa||Ee in t||Z_(t,K_),t[Ee]|=e}function Yt(t,e){Wa||Ee in t||Z_(t,K_),t[Ee]=e}function Xa(t){return fl(t,34),t}function cl(t){return fl(t,8192),t}function Zf(t,e){return 2&e&&(t|=2),1|t}Yt(Tg,7),tr=Object.freeze(Tg);var Q_={};function Ba(t){return t!=null&&t[J_]===Q_}function An(t,e){return e===void 0?t.j!==Fr&&!!(2&t.B[Ee]):!!(2&e)&&t.j!==Fr}var Fr={};function uu(t,e){if(t!=null){if(typeof t=="string")t=t?new Ji(t,Ua):Nr();else if(!(t instanceof Ji))if(Jf(t))t=t.length?new Ji(new Uint8Array(t),Ua):Nr();else{if(!e)throw Error();t=void 0}}return t}var Vh=class{constructor(e,n,i){this.h=e,this.j=n,this.i=i}next(){var e=this.h.next();return e.done||(e.value=this.j.call(this.i,e.value)),e}[Symbol.iterator](){return this}};function ev(t,e,n){var i,s=128&e?0:-1,r=t.length;(i=!!r)&&(i=(i=t[r-1])!=null&&typeof i=="object"&&i.constructor===Object);var a=r+(i?-1:0);for(e=128&e?1:0;e<a;e++)n(e-s,t[e]);if(i){t=t[r-1];for(let o in t)!isNaN(o)&&n(+o,t[o])}}Object.freeze({});var y3={};function nr(t){return 128&t?y3:void 0}function du(t){return t.Na=!0,t}var M3=du(t=>typeof t=="number"),Rg=du(t=>typeof t=="string"),S3=du(t=>typeof t=="boolean"),fu=typeof Fa.BigInt=="function"&&typeof Fa.BigInt(0)=="bigint";function Ot(t){var e=t;if(Rg(e)){if(!/^\s*(?:-?[1-9]\d*|0)?\s*$/.test(e))throw Error(String(e))}else if(M3(e)&&!Number.isSafeInteger(e))throw Error(String(e));return fu?BigInt(t):t=S3(t)?t?"1":"0":Rg(t)?t.trim()||"0":String(t)}var Ef=du(t=>fu?t>=w3&&t<=E3:t[0]==="-"?Cg(t,b3):Cg(t,A3)),b3=Number.MIN_SAFE_INTEGER.toString(),w3=fu?BigInt(Number.MIN_SAFE_INTEGER):void 0,A3=Number.MAX_SAFE_INTEGER.toString(),E3=fu?BigInt(Number.MAX_SAFE_INTEGER):void 0;function Cg(t,e){if(t.length>e.length)return!1;if(t.length<e.length||t===e)return!0;for(let n=0;n<t.length;n++){let i=t[n],s=e[n];if(i>s)return!1;if(i<s)return!0}}var tv,T3=typeof Uint8Array.prototype.slice=="function";function kr(t,e,n){var i=t<0;i&&(t=0-t);var s=t>>>0;return t=(t-s)/4294967296>>>0,i?ep(s,t,e,n):e.call(n,s,t)}function Qf(t){var e=tv||=new DataView(new ArrayBuffer(8));return e.setFloat32(0,+t,!0),e.getUint32(0,!0)}function nv(t,e){var n=4294967296*e+(t>>>0);return Number.isSafeInteger(n)?n:Ur(t,e)}function R3(t,e){return Ot(Br()?BigInt.asUintN(64,(BigInt(e>>>0)<<BigInt(32))+BigInt(t>>>0)):Ur(t,e))}function C3(t,e){var n=2147483648&e;return n&&(e=~e>>>0,(t=1+~t>>>0)==0&&(e=e+1>>>0)),typeof(t=nv(t,e))=="number"?n?-t:t:n?"-"+t:t}function iv(t,e){return Br()?Ot(BigInt.asIntN(64,(BigInt.asUintN(32,BigInt(e))<<BigInt(32))+BigInt.asUintN(32,BigInt(t)))):Ot(pu(t,e))}function Ur(t,e){if(t>>>=0,(e>>>=0)<=2097151)var n=""+(4294967296*e+t);else Br()?n=""+(BigInt(e)<<BigInt(32)|BigInt(t)):(t=(16777215&t)+6777216*(n=16777215&(t>>>24|e<<8))+6710656*(e=e>>16&65535),n+=8147497*e,e*=2,t>=1e7&&(n+=t/1e7>>>0,t%=1e7),n>=1e7&&(e+=n/1e7>>>0,n%=1e7),n=e+Ig(n)+Ig(t));return n}function Ig(t){return t=String(t),"0000000".slice(t.length)+t}function pu(t,e){return 2147483648&e?Br()?""+(BigInt(0|e)<<BigInt(32)|BigInt(t>>>0)):"-"+ep(t,e,Ur):Ur(t,e)}function zr(t,e,n){if(t.length<16)return kr(Number(t),e,n);if(Br())return t=BigInt(t),e.call(n,Number(t&BigInt(4294967295))>>>0,Number(t>>BigInt(32)&BigInt(4294967295)));var i=+(t[0]==="-"),s=0,r=0,a=t.length;for(let o=0+i,l=(a-i)%6+i;l<=a;o=l,l+=6)r*=1e6,(s=1e6*s+Number(t.slice(o,l)))>=4294967296&&(r+=Math.trunc(s/4294967296),s>>>=0),r>>>=0;return i?ep(s,r,e,n):e.call(n,s,r)}function ep(t,e,n,i){return e=~e,t?t=1+~t:e+=1,n.call(i,t>>>0,e>>>0)}function Ai(t){return Array.prototype.slice.call(t)}function sv(t){return(function(e,n=`unexpected value ${e}!`){throw Error(n)})(t,"Unknown format requested type for int64")}var Rr=typeof BigInt=="function"?BigInt.asIntN:void 0,il=typeof BigInt=="function"?BigInt.asUintN:void 0,Ei=Number.isSafeInteger,pl=Number.isFinite,ir=Math.trunc,I3=Ot(0);function Tf(t){if(typeof t!="number")throw Error(`Value of float/double field must be a number, found ${typeof t}: ${t}`);return t}function Xn(t){return t==null||typeof t=="number"?t:t==="NaN"||t==="Infinity"||t==="-Infinity"?Number(t):void 0}function Hh(t){if(t!=null&&typeof t!="boolean"){var e=typeof t;throw Error(`Expected boolean but got ${e!="object"?e:t?Array.isArray(t)?"array":e:"null"}: ${t}`)}return t}var P3=/^-?([1-9][0-9]*|0)(\.[0-9]+)?$/;function $a(t){switch(typeof t){case"bigint":return!0;case"number":return pl(t);case"string":return P3.test(t);default:return!1}}function Ts(t){if(t!=null){if(!pl(t))throw ll("enum");t|=0}return t}function Gr(t){if(t==null)return t;if(typeof t=="string"&&t)t=+t;else if(typeof t!="number")return;return pl(t)?0|t:void 0}function rv(t){if(t==null)return t;if(typeof t=="string"&&t)t=+t;else if(typeof t!="number")return;return pl(t)?t>>>0:void 0}function av(t,e){if(e??=1024,!$a(t))throw ll("int64");var n=typeof t;switch(e){case 512:switch(n){case"string":return Wh(t);case"bigint":return String(Rr(64,t));default:return Rf(t)}case 1024:switch(n){case"string":return hv(t);case"bigint":return Ot(Rr(64,t));default:return Ot(Ei(t)?t:Rf(t))}case 0:switch(n){case"string":return Wh(t);case"bigint":return Ot(Rr(64,t));default:return tp(t)}default:return sv(e)}}function gf(t){return t==null?t:av(t)}function ov(t){if(t[0]==="-")return!1;var e=t.length;return e<20||e===20&&t<="18446744073709551615"}function lv(t){var e=t.length;return t[0]==="-"?e<20||e===20&&t<="-9223372036854775808":e<19||e===19&&t<="9223372036854775807"}function tp(t){return t=ir(t),Ei(t)?t:kr(t,C3)}function cv(t){return(t=ir(t))>=0&&Ei(t)?t:kr(t,nv)}function Rf(t){return t=ir(t),Ei(t)?String(t):kr(t,pu)}function Pg(t){return(t=ir(t))>=0&&Ei(t)?String(t):kr(t,Ur)}function Wh(t){var e=ir(Number(t));return Ei(e)?String(e):((e=t.indexOf("."))!==-1&&(t=t.substring(0,e)),lv(t)?t:zr(t,pu))}function hv(t){var e=ir(Number(t));return Ei(e)?Ot(e):((e=t.indexOf("."))!==-1&&(t=t.substring(0,e)),Br()?Ot(Rr(64,BigInt(t))):Ot(lv(t)?t:zr(t,pu)))}function Cf(t){var e=ir(Number(t));return Ei(e)&&e>=0?String(e):((e=t.indexOf("."))!==-1&&(t=t.substring(0,e)),ov(t)?t:zr(t,Ur))}function Xh(t){var e=typeof t;return t==null?t:e==="bigint"?Ot(Rr(64,t)):$a(t)?e==="string"?hv(t):Ot(Ei(t)?t:Rf(t)):void 0}function np(t){if(t==null)return t;var e=typeof t;if(e==="bigint")return Ot(Rr(64,t));if($a(t)){if(e==="string")return Wh(t);if(e==="number")return tp(t)}}function uv(t){if(t==null||typeof t=="string"||t instanceof Ji)return t}function dv(t){if(typeof t!="string")throw Error();return t}function ws(t){if(t!=null&&typeof t!="string")throw Error();return t}function hn(t){return t==null||typeof t=="string"?t:void 0}function ip(t,e,n,i){return Ba(t)?t:Array.isArray(t)?((i=(n=0|t[Ee])|32&i|2&i)!==n&&Yt(t,i),new e(t)):(n?2&i?((t=e[Eg])||(Xa((t=new e).B),t=e[Eg]=t),e=t):e=new e:e=void 0,e)}function L3(t,e,n){return e?av(t,1024):Xh(t)??(n?I3:void 0)}function D3(t){return t}var N3={},F3=(function(){try{return hu(new class extends Map{constructor(){super()}}),!1}catch{return!0}})(),rl=class{constructor(){this.h=new Map}get(e){return this.h.get(e)}set(e,n){return this.h.set(e,n),this.size=this.h.size,this}delete(e){return e=this.h.delete(e),this.size=this.h.size,e}clear(){this.h.clear(),this.size=this.h.size}has(e){return this.h.has(e)}entries(){return this.h.entries()}keys(){return this.h.keys()}values(){return this.h.values()}forEach(e,n){return this.h.forEach(e,n)}[Symbol.iterator](){return this.entries()}},U3=F3?(Object.setPrototypeOf(rl.prototype,Map.prototype),Object.defineProperties(rl.prototype,{size:{value:0,configurable:!0,enumerable:!0,writable:!0}}),rl):class extends Map{constructor(){super()}};function Lg(t){return t}function _f(t){if(2&t.N)throw Error("Cannot mutate an immutable Map")}var O3,Rs=class extends U3{constructor(t,e,n=Lg,i=Lg){super(),this.N=0|t[Ee],this.P=e,this.aa=n,this.pa=this.P?B3:i;for(let s=0;s<t.length;s++){let r=t[s],a=n(r[0],!1,!0),o=r[1];e?o===void 0&&(o=null):o=i(r[1],!1,!0,void 0,void 0,this.N),super.set(a,o)}}da(t){return cl(Array.from(super.entries(),t))}clear(){_f(this),super.clear()}delete(t){return _f(this),super.delete(this.aa(t,!0,!1))}entries(){if(this.P){var t=super.keys();t=new Vh(t,k3,this)}else t=super.entries();return t}values(){if(this.P){var t=super.keys();t=new Vh(t,Rs.prototype.get,this)}else t=super.values();return t}forEach(t,e){this.P?super.forEach((n,i,s)=>{t.call(e,s.get(i),i,s)}):super.forEach(t,e)}set(t,e){return _f(this),(t=this.aa(t,!0,!1))==null?this:e==null?(super.delete(t),this):super.set(t,this.pa(e,!0,!0,this.P,!1,this.N))}Ka(t){var e=this.aa(t[0],!1,!0);t=t[1],t=this.P?t===void 0?null:t:this.pa(t,!1,!0,void 0,!1,this.N),super.set(e,t)}has(t){return super.has(this.aa(t,!1,!1))}get(t){t=this.aa(t,!1,!1);var e=super.get(t);if(e!==void 0){var n=this.P;return n?((n=this.pa(e,!1,!0,n,this.Da,this.N))!==e&&super.set(t,n),n):e}}[Symbol.iterator](){return this.entries()}};function B3(t,e,n,i,s,r){return t=ip(t,i,n,r),s&&(t=rp(t)),t}function k3(t){return[t,this.get(t)]}function Dg(){return O3||=new Rs(Xa([]),void 0,void 0,void 0,N3)}function mu(t){return Ki?t[Ki]:void 0}function $h(t,e){for(let n in t)!isNaN(n)&&e(t,+n,t[n])}Rs.prototype.toJSON=void 0;var z3,G3,V3,If=class{};function H3(t,e){e<100||Oa(v3,1)}function gu(t,e,n,i){var s=i!==void 0;i=!!i;var r,a=Ki;!s&&Wa&&a&&(r=t[a])&&$h(r,H3),a=[];var o=t.length;r=4294967295;var l=!1,c=!!(64&e),h=c?128&e?0:-1:void 0;if(!(1&e)){var d=o&&t[o-1];d!=null&&typeof d=="object"&&d.constructor===Object?r=--o:d=void 0,!c||128&e||s||(l=!0,r=(z3??D3)(r-h,h,t,d,void 0)+h)}e=void 0;for(var u=0;u<o;u++){let p=t[u];if(p!=null&&(p=n(p,i))!=null)if(c&&u>=r){let _=u-h;(e??={})[_]=p}else a[u]=p}if(d)for(let p in d){if((o=d[p])==null||(o=n(o,i))==null)continue;let _;u=+p,c&&!Number.isNaN(u)&&(_=u+h)<r?a[_]=o:(e??={})[p]=o}return e&&(l?a.push(e):a[r]=e),s&&(n=Ki)&&(t=mu(t))&&t instanceof If&&(a[n]=(function(p){var _=new If;return $h(p,(v,f,m)=>{_[f]=Ai(m)}),_.h=p.h,_})(t)),a}function W3(t){return t[0]=hl(t[0]),t[1]=hl(t[1]),t}function hl(t){switch(typeof t){case"number":return Number.isFinite(t)?t:""+t;case"bigint":return Ef(t)?Number(t):""+t;case"boolean":return t?1:0;case"object":if(Array.isArray(t)){var e=0|t[Ee];return t.length===0&&1&e?void 0:gu(t,e,hl)}if(Ba(t))return fv(t);if(t instanceof Ji){if((e=t.h)==null)t="";else if(typeof e=="string")t=e;else{if($_){for(var n="",i=0,s=e.length-10240;i<s;)n+=String.fromCharCode.apply(null,e.subarray(i,i+=10240));n+=String.fromCharCode.apply(null,i?e.subarray(i):e),e=btoa(n)}else{n===void 0&&(n=0),X_(),n=W_[n],i=Array(Math.floor(e.length/3)),s=n[64]||"";let c=0,h=0;for(;c<e.length-2;c+=3){var r=e[c],a=e[c+1],o=e[c+2],l=n[r>>2];r=n[(3&r)<<4|a>>4],a=n[(15&a)<<2|o>>6],o=n[63&o],i[h++]=l+r+a+o}switch(l=0,o=s,e.length-c){case 2:o=n[(15&(l=e[c+1]))<<2]||s;case 1:e=e[c],i[h]=n[e>>2]+n[(3&e)<<4|l>>4]+o+s}e=i.join("")}t=t.h=e}return t}return t instanceof Rs?t=t.size!==0?t.da(W3):void 0:void 0}return t}function fv(t){return gu(t=t.B,0|t[Ee],hl)}function Cr(t,e){return pv(t,e[0],e[1])}function pv(t,e,n,i=0){if(t==null){var s=32;n?(t=[n],s|=128):t=[],e&&(s=-16760833&s|(1023&e)<<14)}else{if(!Array.isArray(t))throw Error("narr");if(s=0|t[Ee],bg&&1&s)throw Error("rfarr");if(2048&s&&!(2&s)&&(function(){if(bg)throw Error("carr");Oa(x3,5)})(),256&s)throw Error("farr");if(64&s)return(s|i)!==s&&Yt(t,s|i),t;if(n&&(s|=128,n!==t[0]))throw Error("mid");e:{s|=64;var r=(n=t).length;if(r){var a=r-1;let l=n[a];if(l!=null&&typeof l=="object"&&l.constructor===Object){if((a-=e=128&s?0:-1)>=1024)throw Error("pvtlmt");for(var o in l)(r=+o)<a&&(n[r+e]=l[o],delete l[o]);s=-16760833&s|(1023&a)<<14;break e}}if(e){if((o=Math.max(e,r-(128&s?0:-1)))>1024)throw Error("spvt");s=-16760833&s|(1023&o)<<14}}}return Yt(t,64|s|i),t}function X3(t,e){if(typeof t!="object")return t;if(Array.isArray(t)){var n=0|t[Ee];return t.length===0&&1&n?void 0:Ng(t,n,e)}if(Ba(t))return Fg(t);if(t instanceof Rs){if(2&(e=t.N))return t;if(!t.size)return;if(n=Xa(t.da()),t.P)for(t=0;t<n.length;t++){let i=n[t],s=i[1];s=s==null||typeof s!="object"?void 0:Ba(s)?Fg(s):Array.isArray(s)?Ng(s,0|s[Ee],!!(32&e)):void 0,i[1]=s}return n}return t instanceof Ji?t:void 0}function Ng(t,e,n){return 2&e||(!n||4096&e||16&e?t=qa(t,e,!1,n&&!(16&e)):(fl(t,34),4&e&&Object.freeze(t))),t}function sp(t,e,n){return t=new t.constructor(e),n&&(t.j=Fr),t.o=Fr,t}function Fg(t){var e=t.B,n=0|e[Ee];return An(t,n)?t:ap(t,e,n)?sp(t,e):qa(e,n)}function mv(t){var e=t.B,n=0|e[Ee];return ap(t,e,n)?sp(t,e,!0):new t.constructor(qa(e,n,!1))}function qa(t,e,n,i){return i??=!!(34&e),t=gu(t,e,X3,i),i=32,n&&(i|=2),Yt(t,e=16769217&e|i),t}function rp(t){var e=t.B,n=0|e[Ee];return An(t,n)?ap(t,e,n)?sp(t,e,!0):new t.constructor(qa(e,n,!1)):t}function Ya(t){if(t.j!==Fr)return!1;var e=t.B;return fl(e=qa(e,0|e[Ee]),2048),t.B=e,t.j=void 0,t.o=void 0,!0}function Vr(t){if(!Ya(t)&&An(t,0|t.B[Ee]))throw Error()}function sr(t,e){e===void 0&&(e=0|t[Ee]),32&e&&!(4096&e)&&Yt(t,4096|e)}function ap(t,e,n){return!!(2&n)||!(!(32&n)||4096&n)&&(Yt(e,2|n),t.j=Fr,!0)}var gv=Ot(0),Ks={};function Lt(t,e,n,i){if((e=Zi(t.B,e,void 0,i))!==null||n&&t.o!==Fr)return e}function Zi(t,e,n,i){if(e===-1)return null;var s=e+(n?0:-1),r=t.length-1;if(!(r<1+(n?0:-1))){if(s>=r){var a=t[r];if(a!=null&&typeof a=="object"&&a.constructor===Object){n=a[e];var o=!0}else{if(s!==r)return;n=a}}else n=t[s];if(i&&n!=null){if((i=i(n))==null)return i;if(!Object.is(i,n))return o?a[e]=i:t[s]=i,i}return n}}function Xe(t,e,n,i){Vr(t);var s=t.B;return qt(s,0|s[Ee],e,n,i),t}function qt(t,e,n,i,s){var r=n+(s?0:-1),a=t.length-1;if(a>=1+(s?0:-1)&&r>=a){let o=t[a];if(o!=null&&typeof o=="object"&&o.constructor===Object)return o[n]=i,e}return r<=a?(t[r]=i,e):(i!==void 0&&(n>=(a=(e??=0|t[Ee])>>14&1023||536870912)?i!=null&&(t[a+(s?0:-1)]={[n]:i}):t[r]=i),e)}function _v(t,e){return Ba(t=Zi(t.B,e))||Array.isArray(t)}function vv(t,e,n){return _v(t,e=Sv(t,n)===e?e:-1)}function Er(t,e,n,i,s){var r=t.B,a=0|r[Ee];i=i&&i!==4?i!==1&&(t?An(t,a):2&a)?1:i:4,s=!!s||i===3,i===2&&Ya(t)&&(a=0|(r=t.B)[Ee]);var o=(t=op(r,e))===tr?7:0|t[Ee],l=Zf(o,a),c=!(4&l);if(c){let h=0,d=0;for(;h<t.length;h++){let u=n(t[h]);u!=null&&(t[d++]=u)}d<h&&(t.length=d),n=-513&l|4,l=n&=-1025,l&=-4097}return l!==o&&(Yt(t,l),2&l&&Object.freeze(t)),xv(t,l,r,a,e,i,c,s)}function xv(t,e,n,i,s,r,a,o){var l=e,c=ka(e);return c&&r===2&&(t=Ai(t),l=0,e=Ir(e,i),i=qt(n,i,s,t),c=!1),c||(r===1||r===4&&(2&e||!(16&e)&&32&i)?((e|=!t.length||a&&!(4096&e)||32&i&&!(4096&e||16&e)?2:256)!==l&&Yt(t,e),Object.freeze(t)):(o||(e|=16),e!==l&&Yt(t,e))),2&e||!(4096&e||16&e)||sr(n,i),t}function op(t,e,n){return t=Zi(t,e,n),Array.isArray(t)?t:tr}function ka(t){return!!(2&t)&&!!(4&t)||!!(256&t)}function yv(t){return uu(t,!0)}function Mv(t){t=Ai(t);for(let e=0;e<t.length;e++){let n=t[e]=Ai(t[e]);Array.isArray(n[1])&&(n[1]=Xa(n[1]))}return cl(t)}function Ia(t,e,n,i){Vr(t),qt(t=t.B,0|t[Ee],e,(i==="0"?Number(n)===0:n===i)?void 0:n)}function rr(t,e,n){if(2&e)throw Error();var i=nr(e),s=op(t,n,i),r=s===tr?7:0|s[Ee],a=Zf(r,e);return(2&a||ka(a)||16&a)&&(a===r||ka(a)||Yt(s,a),s=Ai(s),r=0,a=Ir(a,e),qt(t,e,n,s,i)),(a&=-1549)!==r&&Yt(s,a),s}function Sv(t,e){return cp(lp(t=t.B),t,void 0,e)}function lp(t){if(Wa)return t[Ko]??(t[Ko]=new Map);if(Ko in t)return t[Ko];var e=new Map;return Object.defineProperty(t,Ko,{value:e}),e}function bv(t,e,n,i,s){var r=lp(t),a=cp(r,t,e,n,s);return a!==i&&(a&&(e=qt(t,e,a,void 0,s)),r.set(n,i)),e}function cp(t,e,n,i,s){var r=t.get(i);if(r!=null)return r;r=0;for(let a=0;a<i.length;a++){let o=i[a];Zi(e,o,s)!=null&&(r!==0&&(n=qt(e,n,r,void 0,s)),r=o)}return t.set(i,r),r}function hp(t,e,n){var i=0|t[Ee],s=nr(i),r=Zi(t,n,s);if(Ba(r)){if(!An(r))return Ya(r),r.B;var a=r.B}else Array.isArray(r)&&(a=r,2&i&&Xa(a));if(a){let o=0|a[Ee];2&o&&(a=qa(a,o))}return(a=Cr(a,e))!==r&&qt(t,i,n,a,s),a}function $3(t,e,n,i,s){var r=!1;if(i=(function(a,o,l,c){return Zi(a,o,l,c)})(t,i,s,a=>{var o=ip(a,n,!1,e);return r=o!==a&&o!=null,o}),i!=null)return r&&!An(i)&&sr(t,e),i}function dt(t,e,n,i){var s=t.B,r=0|s[Ee];if((e=$3(s,r,e,n,i))==null)return e;if(!An(t,r=0|s[Ee])){let a=rp(e);a!==e&&(Ya(t)&&(r=0|(s=t.B)[Ee]),sr(s,r=qt(s,r,n,e=a,i)))}return e}function wv(t,e,n,i,s,r,a,o){r=r&&r!==4?r!==1&&(t?An(t,n):2&n)?1:r:4,a=!!a||r===3;var l=!!o&&!(t?An(t,n):2&n);(r===2||l)&&t&&Ya(t)&&(n=0|(e=t.B)[Ee]);var c=(t=op(e,s))===tr?7:0|t[Ee],h=Zf(c,n);if(o=!(4&h)){var d=t,u=n;let p=!!(2&h);p&&(u|=2);let _=!p,v=!0,f=0,m=0;for(;f<d.length;f++){let S=ip(d[f],i,!1,u);if(S instanceof i){if(!p){let T=An(S);_&&=!T,v&&=T}d[m++]=S}}m<f&&(d.length=m),h|=4,h=v?-4097&h:4096|h,h=_?8|h:-9&h}if(h!==c&&(Yt(t,h),2&h&&Object.freeze(t)),l&&!(8&h||!t.length&&(r===1||r===4&&(2&h||!(16&h)&&32&n)))){for(ka(h)&&(t=Ai(t),h=Ir(h,n),n=qt(e,n,s,t)),i=t,l=h,c=0;c<i.length;c++)(d=i[c])!==(h=rp(d))&&(i[c]=h);l|=8,Yt(t,h=l=i.length?4096|l:-4097&l)}return xv(t,h,e,n,s,r,o,a)}function Hr(t,e,n){var i=t.B;return wv(t,i,0|i[Ee],e,n,void 0,!1,!0)}function Av(t){return t==null&&(t=void 0),t}function De(t,e,n,i,s){return Xe(t,n,i=Av(i),s),i&&!An(i)&&sr(t.B),t}function As(t,e,n,i){e:{var s=i=Av(i);Vr(t);let r=t.B,a=0|r[Ee];if(s==null){let o=lp(r);if(cp(o,r,a,n)!==e)break e;o.set(n,0)}else a=bv(r,a,n,e);qt(r,a,e,s)}return i&&!An(i)&&sr(t.B),t}function Pf(t,e,n){Vr(t);var i=t.B,s=0|i[Ee];if(n==null)qt(i,s,e);else{var r=n===tr?7:0|n[Ee],a=r,o=ka(r),l=o||Object.isFrozen(n),c=!0,h=!0;for(let u=0;u<n.length;u++){var d=n[u];o||(d=An(d),c&&=!d,h&&=d)}o||(r=c?13:5,r=h?-4097&r:4096|r),l&&r===a||(n=Ai(n),a=0,r=Ir(r,s)),r!==a&&Yt(n,r),s=qt(i,s,e,n),2&r||!(4096&r||16&r)||sr(i,s)}return t}function Ir(t,e){return-273&(2&e?2|t:-3&t)}function qh(t,e,n,i){Vr(t);var s=t.B;t=wv(t,s,0|s[Ee],n,e,2,!0),i=i??new n,t.push(i),e=n=t===tr?7:0|t[Ee],(i=An(i))?(n&=-9,t.length===1&&(n&=-4097)):n|=4096,n!==e&&Yt(t,n),i||sr(s)}function ai(t,e,n){return Gr(Lt(t,e,n))}function wn(t,e){return Lt(t,e,void 0,Xn)??0}function Lf(t,e,n,i){return dt(t,e,n=Sv(t,i)===n?n:-1,void 0)}function Ti(t,e,n){if(n!=null){if(typeof n!="number"||!pl(n))throw ll("int32");n|=0}Xe(t,e,n)}function Nh(t,e,n){return Xe(t,e,n==null?n:(function(i){if(r??=1024,!$a(i))throw ll("uint64");var s=typeof i;switch(r){case 512:switch(s){case"string":return Cf(i);case"bigint":return String(il(64,i));default:return Pg(i)}case 1024:switch(s){case"string":var r=ir(Number(i));return Ei(r)&&r>=0?i=Ot(r):((r=i.indexOf("."))!==-1&&(i=i.substring(0,r)),i=Br()?Ot(il(64,BigInt(i))):Ot(ov(i)?i:zr(i,Ur))),i;case"bigint":return Ot(il(64,i));default:return Ot(i>=0&&Ei(i)?i:Pg(i))}case 0:switch(s){case"string":return Cf(i);case"bigint":return Ot(il(64,i));default:return cv(i)}default:return sv(r)}})(n))}function Pe(t,e,n){Xe(t,e,n==null?n:Tf(n))}function oi(t,e,n){Ia(t,e,ws(n),"")}function Yh(t,e,n){{Vr(t);let a=t.B,o=0|a[Ee];if(n==null)qt(a,o,e);else{var i=t=n===tr?7:0|n[Ee],s=ka(t),r=s||Object.isFrozen(n);for(s||(t=0),r||(n=Ai(n),i=0,t=Ir(t,o),r=!1),t|=5,t|=(4&t?512&t?512:1024&t?1024:0:void 0)??1024,s=0;s<n.length;s++){let l=n[s],c=dv(l);Object.is(l,c)||(r&&(n=Ai(n),i=0,t=Ir(t,o),r=!1),n[s]=c)}t!==i&&(r&&(n=Ai(n),t=Ir(t,o)),Yt(n,t)),qt(a,o,e,n)}}}function _u(t,e,n){Vr(t),Er(t,e,hn,2,!0).push(dv(n))}var Ea=class{constructor(t,e,n){if(this.buffer=t,n&&!e)throw Error();this.h=e}};function vu(t,e){if(typeof t=="string")return new Ea(q_(t),e);if(Array.isArray(t))return new Ea(new Uint8Array(t),e);if(t.constructor===Uint8Array)return new Ea(t,!1);if(t.constructor===ArrayBuffer)return t=new Uint8Array(t),new Ea(t,!1);if(t.constructor===Ji)return e=Kf(t)||new Uint8Array(0),new Ea(e,!0,t);if(t instanceof Uint8Array)return t=t.constructor===Uint8Array?t:new Uint8Array(t.buffer,t.byteOffset,t.byteLength),new Ea(t,!1);throw Error()}function up(t,e){var n=0,i=0,s=0,r=t.j,a=t.h;do{var o=r[a++];n|=(127&o)<<s,s+=7}while(s<32&&128&o);if(s>32)for(i|=(127&o)>>4,s=3;s<32&&128&o;s+=7)i|=(127&(o=r[a++]))<<s;if(Pr(t,a),!(128&o))return e(n>>>0,i>>>0);throw Error()}function dp(t){for(var e=0,n=t.h,i=n+10,s=t.j;n<i;){let r=s[n++];if(e|=r,!(128&r))return Pr(t,n),!!(127&e)}throw Error()}function Cs(t){return Ev(t,!1)}function Ev(t,e){var n=t.j,i=t.h,s=n[i++],r=127&s;if(128&s&&(r|=(127&(s=n[i++]))<<7,128&s&&(r|=(127&(s=n[i++]))<<14,128&s&&(r|=(127&(s=n[i++]))<<21,128&s)))){if(r|=(s=n[i++])<<28,e){if(240&s)throw Error()}else if(128&s&&128&n[i++]&&128&n[i++]&&128&n[i++]&&128&n[i++]&&128&n[i++])throw Error()}return Pr(t,i),r}function Qi(t){return Cs(t)>>>0}function jh(t){return up(t,iv)}function Df(t){var e=t.j,n=t.h,i=e[n+0],s=e[n+1],r=e[n+2];return e=e[n+3],Pr(t,t.h+4),(i|s<<8|r<<16|e<<24)>>>0}function Jh(t){var e=Df(t);t=2*(e>>31)+1;var n=e>>>23&255;return e&=8388607,n==255?e?NaN:t*(1/0):n==0?1401298464324817e-60*t*e:t*Math.pow(2,n-150)*(e+8388608)}function q3(t){return Cs(t)}function Pr(t,e){if(t.h=e,e>t.i)throw Error()}function Tv(t,e){if(e<0)throw Error();var n=t.h;if((e=n+e)>t.i)throw Error();return t.h=e,n}function Rv(t,e){if(e==0)return Nr();var n=Tv(t,e);return t.fa&&t.v?n=t.j.subarray(n,n+e):(t=t.j,n=n===(e=n+e)?new Uint8Array(0):T3?t.slice(n,e):new Uint8Array(t.subarray(n,e))),n.length==0?Nr():new Ji(n,Ua)}var Y3=class{constructor(t,e,n,i){this.j=null,this.v=!1,this.h=this.i=this.o=0,this.init(t,e,n,i)}init(t,e,n,{fa:i=!1,oa:s=!1}={}){this.fa=i,this.oa=s,t&&(t=vu(t,this.oa),this.j=t.buffer,this.v=t.h,this.o=e||0,this.i=n!==void 0?this.o+n:this.j.length,this.h=this.o)}clear(){this.j=null,this.v=!1,this.h=this.i=this.o=0,this.fa=!1}},Ug=[],za=0;function Cv(t,e,n,i){if(Kh.length){let s=Kh.pop();return s.C(i),s.h.init(t,e,n,i),s}return new j3(t,e,n,i)}function Iv(t){t.h.clear(),t.i=-1,t.j=-1,Kh.length<100&&Kh.push(t)}function Pv(t){var e=t.h;if(e.h==e.i)return!1;t.o=t.h.h;var n=c3?Ev(t.h,!0)>>>0:Qi(t.h);if(e=n>>>3,!((n&=7)>=0&&n<=5)||e<1)throw Error();return t.i=e,t.j=n,!0}function Fh(t){try{switch(t.j){case 0:t.j!=0?Fh(t):dp(t.h);break;case 1:var e=t.h;Pr(e,e.h+8);break;case 2:if(t.j!=2)Fh(t);else{var n=Qi(t.h),i=t.h;Pr(i,i.h+n)}break;case 5:var s=t.h;Pr(s,s.h+4);break;case 3:Lv();let r=t.i;try{for(;;){if(!Pv(t))throw Error();if(t.j==4){if(t.i!=r)throw Error();break}Fh(t)}}catch(a){throw a instanceof RangeError?new SyntaxError:a}finally{za>0&&za--}break;default:throw Error()}}catch(r){throw r instanceof RangeError?new SyntaxError:r}}function Lv(){if(za>=100)throw new SyntaxError;za++}function ml(t,e,n){var i=t.h.i,s=Qi(t.h),r=(s=t.h.h+s)-i;if(r<=0&&(t.h.i=s,n(e,t,void 0,void 0,void 0),r=s-t.h.h),r)throw Error();return t.h.h=s,t.h.i=i,e}function fp(t){var e=Qi(t.h),n=Tv(t=t.h,e);if(t=t.j,o3){var i,s=t;(i=mf)||(i=mf=new TextDecoder("utf-8",{fatal:!0})),e=n+e,s=n===0&&e===s.length?s:s.subarray(n,e);try{var r=i.decode(s)}catch(o){if(Ch===void 0){try{i.decode(new Uint8Array([128]))}catch{}try{i.decode(new Uint8Array([97])),Ch=!0}catch{Ch=!1}}throw!Ch&&(mf=void 0),o}}else{e=(r=n)+e,n=[];let o,l=null;for(;r<e;){var a=t[r++];a<128?n.push(a):a<224?r>=e?Ar():(o=t[r++],a<194||(192&o)!=128?(r--,Ar()):n.push((31&a)<<6|63&o)):a<240?r>=e-1?Ar():(o=t[r++],(192&o)!=128||a===224&&o<160||a===237&&o>=160||(192&(i=t[r++]))!=128?(r--,Ar()):n.push((15&a)<<12|(63&o)<<6|63&i)):a<=244?r>=e-2?Ar():(o=t[r++],(192&o)!=128||o-144+(a<<28)>>30||(192&(i=t[r++]))!=128||(192&(s=t[r++]))!=128?(r--,Ar()):(a=(7&a)<<18|(63&o)<<12|(63&i)<<6|63&s,a-=65536,n.push(55296+(a>>10&1023),56320+(1023&a)))):Ar(),n.length>=8192&&(l=Sg(l,n),n.length=0)}r=Sg(l,n)}return r}function pp(t){var e=Qi(t.h);return Rv(t.h,e)}function gl(t,e,n){var i=Qi(t.h);for(i=t.h.h+i;t.h.h<i;)n.push(e(t.h))}var j3=class{constructor(t,e,n,i){if(Ug.length){let s=Ug.pop();s.init(t,e,n,i),t=s}else t=new Y3(t,e,n,i);this.h=t,this.o=this.h.h,this.j=this.i=-1,this.C(i)}C({ua:t=!1}={}){this.ua=t}},Kh=[];function J3(t,e){return new Zh(t,e)}function K3(t,e){return new Qh(t,e)}function Z3(t){return new Zh(4294967295&t,Math.floor(t/4294967296))}var Q3,Zh=class{constructor(t,e){this.j=t>>>0,this.h=e>>>0}};function ew(t){return new Qh(4294967295&t,Math.floor(t/4294967296))}var tw,Og,Bg,kg,vf,zg,Zo,Ih,Qh=class{constructor(t,e){this.j=t>>>0,this.h=e>>>0}};function Dv(t,e,n){return typeof BigInt64Array<"u"?(Zo||(Zo=new BigInt64Array(1),Ih=new Uint32Array(Zo.buffer),Zo[0]=BigInt(1),zg=Ih[0]===1),Zo[0]=t,new e(Ih[t=zg?0:1],Ih[1-t])):(vf||(Og=BigInt(Number.MIN_SAFE_INTEGER),Bg=BigInt(Number.MAX_SAFE_INTEGER),kg=BigInt(4294967295),vf=BigInt(32)),t>=Og&&t<=Bg?n(Number(t)):(t=BigInt.asUintN(64,t),new e(Number(t&kg),Number(t>>vf))))}function Qs(t,e,n){for(;n>0||e>127;)t.h.push(127&e|128),e=(e>>>7|n<<25)>>>0,n>>>=7;t.h.push(e)}function ul(t,e){t.h.push(e>>>0&255),t.h.push(e>>>8&255),t.h.push(e>>>16&255),t.h.push(e>>>24&255)}function ja(t,e){for(;e>127;)t.h.push(127&e|128),e>>>=7;t.h.push(e)}function _l(t,e){if(e>=0)ja(t,e);else{for(let n=0;n<9;n++)t.h.push(127&e|128),e>>=7;t.h.push(1)}}var nw=class{constructor(){this.h=[]}length(){return this.h.length}end(){var t=this.h;return this.h=[],t}};function Nv(t,e){Qs(this,t,e)}function iw(t,e){var n=e>>31;Qs(this,(t<<1^n)>>>0,e=((e<<1|t>>>31)^n)>>>0)}function Ga(t,e){e.length!==0&&(t.i.push(e),t.j+=e.length)}function Tn(t,e,n){ja(t.h,8*e+n)}function mp(t,e){return Tn(t,e,2),e=t.h.end(),Ga(t,e),e.push(t.j),e}function gp(t,e){var n=e.pop();for(n=t.j+t.h.length()-n;n>127;)e.push(127&n|128),n>>>=7,t.j++;e.push(n),t.j++}function Fv(t,e,n){if(n!=null)switch(Tn(t,e,0),typeof n){case"number":kr(n,Nv,t.h);break;case"bigint":e=Dv(n,Qh,ew),Qs(t.h,e.j,e.h);break;default:e=n?/^-?\d+$/.test(n)?zr(n,K3):null:tw||=new Qh(0,0),Qs(t.h,e.j,e.h)}}function vl(t,e,n){Tn(t,e,2),ja(t.h,n.length),Ga(t,t.h.end()),Ga(t,n)}function eu(t,e,n,i){n!=null&&(e=mp(t,e),i(n,t),gp(t,e))}var sw=class{constructor(){this.i=[],this.j=0,this.h=new nw}};function ci(){var t=class{constructor(){throw Error()}};return Object.setPrototypeOf(t,t.prototype),t}var _p=ci(),Uv=ci(),vp=ci(),xu=ci(),xp=ci(),yu=ci(),rw=ci(),aw=ci(),Mu=ci(),ow=ci(),Su=ci(),yp=ci();function Ps(t,e,n){var i=t.B;Ki&&Ki in i&&(i=i[Ki])&&delete i[e.h],i=nr(0|t.B[Ee]),e.j?e.o(t,e.j,e.h,n,i):e.o(t,e.h,n,i)}var xe=class{constructor(t,e){this.B=pv(t,e,void 0,2048)}toJSON(){return fv(this)}v(){var t=eA,e=this.B,n=t.h,i=Ki;return Wa&&i&&e[i]?.[n]!=null&&Oa(_3,3),e=nr(0|this.B[Ee]),t.j?t.i(this,t.j,t.h,e):t.i(this,t.h,t.defaultValue,e)}};xe.prototype[J_]=Q_,xe.prototype.toString=function(){return this.B.toString()};var Ja=class{constructor(t,e,n){this.h=t,this.j=e,t=_p,this.i=!!t&&n===t||!1}};function bu(t,e){return new Ja(t,e,_p)}function Ov(t,e,n,i,s){eu(t,n,Gv(e,i),s)}var Bv,kv,lw=bu(function(t,e,n,i,s){return t.j===2&&(ml(t,hp(e,i,n),s),!0)},Ov),cw=bu(function(t,e,n,i,s){return t.j===2&&(ml(t,hp(e,i,n),s),!0)},Ov),wu=Symbol(),Au=Symbol(),Nf=Symbol(),Gg=Symbol(),Vg=Symbol();function Wr(t,e,n,i){var s=i[t];if(s)return s;(s={}).Ca=i,s.ba=(function(d){switch(typeof d){case"boolean":return G3||=[0,void 0,!0];case"number":return d>0?void 0:d===0?V3||=[0,void 0]:[-d,void 0];case"string":return[0,d];case"object":return d}})(i[0]);var r=i[1],a=1;r&&r.constructor===Object&&(s.extensions=r,typeof(r=i[++a])=="function"&&r.length>0&&(s.va=!0,Bv??=r,kv??=i[a+1],r=i[a+=2]));for(var o={};r&&Array.isArray(r)&&r.length&&typeof r[0]=="number"&&r[0]>0;){for(var l=0;l<r.length;l++)o[r[l]]=r;r=i[++a]}for(l=1;r!==void 0;){let d;typeof r=="number"&&(l+=r,r=i[++a]);var c=void 0;if(r instanceof Ja?d=r:(d=lw,a--),d?.i){r=i[++a],c=i;var h=a;typeof r=="function"&&(r=r(),c[h]=r),c=r}for(h=l+1,typeof(r=i[++a])=="number"&&r<0&&(h-=r,r=i[++a]);l<h;l++){let u=o[l];c?n(s,l,d,c,u):e(s,l,d,u)}}return i[t]=s}function zv(t){return Array.isArray(t)?t[0]instanceof Ja?t:[cw,t]:[t,void 0]}function Gv(t,e){return t instanceof xe?t.B:Array.isArray(t)?Cr(t,e):void 0}function Mp(t,e,n,i){var s=n.h;t[e]=i?(r,a,o)=>s(r,a,o,i):s}function Sp(t,e,n,i,s){var r,a,o=n.h;t[e]=(l,c,h)=>o(l,c,h,a||=Wr(Au,Mp,Sp,i).ba,r||=bp(i),s)}function bp(t){var e=t[Nf];if(e!=null)return e;var n=Wr(Au,Mp,Sp,t);return e=n.va?(i,s)=>Bv(i,s,n):(i,s)=>{e:{Lv();try{for(;Pv(s)&&s.j!=4;){let u=s.i,p=n[u];if(p==null){let _=n.extensions;if(_){let v=_[u];if(v){let f=uw(v);f!=null&&(p=n[u]=f)}}}if(p==null||!p(s,i,u)){var r=s;let _=r.o;if(Fh(r),r.ua)var a=void 0;else{let v=r.h.h-_;r.h.h=_,a=Rv(r.h,v)}r=void 0;var o=i,l=u,c=a;c&&((r=o[Ki]??(o[Ki]=new If))[l]??(r[l]=[])).push(c)}}let d=mu(i);d&&(d.h=n.Ca[Vg]);var h=!0;break e}catch(d){throw d instanceof RangeError?new SyntaxError:d}finally{za>0&&za--}h=void 0}return h},t[Nf]=e,t[Vg]=hw.bind(t),e}function hw(t,e,n,i){var s=this[Au],r=this[Nf],a=Cr(void 0,s.ba),o=mu(t);if(o){var l=!1,c=s.extensions;if(c){if(s=(h,d,u)=>{if(u.length!==0)if(c[d])for(let p of u){h=Cv(p);try{l=!0,r(a,h)}finally{Iv(h)}}else i?.(t,d,u)},e==null)$h(o,s);else if(o!=null){let h=o[e];h&&s(o,e,h)}if(l){let h=0|t[Ee];if(2&h&&2048&h&&!n?.Qa)throw Error();let d=nr(h),u=(p,_)=>{if(Zi(t,p,d)!=null){if(n?.Pa===1)return;throw Error()}_!=null&&(h=qt(t,h,p,_,d)),delete o[p]};e==null?ev(a,0|a[Ee],(p,_)=>{u(p,_)}):u(e,Zi(a,e,d))}}}}function uw(t){var e=(t=zv(t))[0].h;if(t=t[1]){let n=bp(t),i=Wr(Au,Mp,Sp,t).ba;return(s,r,a)=>e(s,r,a,i,n)}return e}function Eu(t,e,n){t[e]=n.j}function Tu(t,e,n,i){var s,r,a=n.j;t[e]=(o,l,c)=>a(o,l,c,r||=Wr(wu,Eu,Tu,i).ba,s||=Vv(i))}function Vv(t){var e=t[Gg];if(!e){let n=Wr(wu,Eu,Tu,t);e=(i,s)=>Hv(i,s,n),t[Gg]=e}return e}function Hv(t,e,n){ev(t,0|t[Ee],(i,s)=>{if(s!=null){var r=(function(a,o){var l=a[o];if(l)return l;if((l=a.extensions)&&(l=l[o])){var c=(l=zv(l))[0].j;if(l=l[1]){let h=Vv(l),d=Wr(wu,Eu,Tu,l).ba;l=a.va?kv(d,h):(u,p,_)=>c(u,p,_,d,h)}else l=c;return a[o]=l}})(n,i);r?r(e,s,i):i<500||Oa(Af,3)}}),(t=mu(t))&&$h(t,(i,s,r)=>{for(Ga(e,e.h.end()),i=0;i<r.length;i++)Ga(e,Kf(r[i])||new Uint8Array(0))})}var dw=Ot(0);function Ls(t,e,n){if(Array.isArray(e)){var i=0|e[Ee];if(4&i)return e;for(var s=0,r=0;s<e.length;s++){let a=t(e[s]);a!=null&&(e[r++]=a)}return r<s&&(e.length=r),t=1|i,n&&(t=-1537&t|4),t!==i&&Yt(e,t),n&&2&t&&Object.freeze(e),e}}var Wv=(t,e)=>{var n=new sw;Hv(t.B,n,Wr(wu,Eu,Tu,e)),Ga(n,n.h.end()),t=new Uint8Array(n.j);var i=(e=n.i).length,s=0;for(let r=0;r<i;r++){let a=e[r];t.set(a,s),s+=a.length}return n.i=[t],t};function Vt(t,e,n){return new Ja(t,e,n)}function Ds(t,e,n){return new Ja(t,e,n)}function nn(t,e,n){qt(t,0|t[Ee],e,n,nr(0|t[Ee]))}var fw=bu(function(t,e,n,i,s){if(t.j!==2)return!1;if(t=Ai(t=ml(t,Cr([void 0,void 0],i),s)),s=nr(i=0|e[Ee]),2&i)throw Error();var r=Zi(e,n,s);if(r instanceof Rs)2&r.N?((r=r.da()).push(t),qt(e,i,n,r,s)):r.Ka(t);else if(Array.isArray(r)){var a=0|r[Ee];8192&a||Yt(r,a|=8192),2&a&&qt(e,i,n,r=Mv(r),s),r.push(t)}else qt(e,i,n,cl([t]),s);return!0},function(t,e,n,i,s){if(e instanceof Rs)e.forEach((r,a)=>{eu(t,n,Cr([a,r],i),s)});else if(Array.isArray(e)){for(let r=0;r<e.length;r++){let a=e[r];Array.isArray(a)&&eu(t,n,Cr(a,i),s)}cl(e)}});function Xv(t,e,n){(e=Xn(e))!=null&&(Tn(t,n,5),ul(t.h,Qf(e)))}function wp(t,e,n){(e=np(e))!=null&&Fv(t,n,e)}function $v(t,e,n){(e=Gr(e))!=null&&e!=null&&(Tn(t,n,0),_l(t.h,e))}function qv(t,e,n){(e=e==null||typeof e=="boolean"?e:typeof e=="number"?!!e:void 0)!=null&&(Tn(t,n,0),t.h.h.push(e?1:0))}function Yv(t,e,n){(e=hn(e))!=null&&vl(t,n,H_(e))}function jv(t,e,n,i,s){eu(t,n,Gv(e,i),s)}function Ap(t,e,n){(e=uv(e))!=null&&vl(t,n,vu(e,!0).buffer)}function Jv(t,e,n){(e=rv(e))!=null&&e!=null&&(Tn(t,n,0),ja(t.h,e))}function Kv(t,e,n){(e=Gr(e))!=null&&(e=parseInt(e,10),Tn(t,n,0),_l(t.h,e))}function Zv(t,e,n){return(t.j===5||t.j===2)&&(e=rr(e,0|e[Ee],n),t.j==2?gl(t,Jh,e):e.push(Jh(t.h)),!0)}function Qv(t,e,n){return t.j===0&&(nn(e,n,jh(t.h)),!0)}function e1(t,e,n){return(t.j===0||t.j===2)&&(e=rr(e,0|e[Ee],n),t.j==2?gl(t,Cs,e):e.push(Cs(t.h)),!0)}function t1(t,e,n){return t.j===2&&(nn(e,n,(t=pp(t))===Nr()?void 0:t),!0)}var Hg=Vt(function(t,e,n){if(t.j!==1)return!1;var i=t.h;t=Df(i);var s=Df(i);i=2*(s>>31)+1;var r=s>>>20&2047;return t=4294967296*(1048575&s)+t,nn(e,n,r==2047?t?NaN:i*(1/0):r==0?5e-324*i*t:i*Math.pow(2,r-1075)*(t+4503599627370496)),!0},function(t,e,n){(e=Xn(e))!=null&&(Tn(t,n,1),t=t.h,(n=tv||=new DataView(new ArrayBuffer(8))).setFloat64(0,+e,!0),e=n.getUint32(0,!0),n=n.getUint32(4,!0),ul(t,e),ul(t,n))},ow),Bt=Vt(function(t,e,n){return t.j===5&&(nn(e,n,Jh(t.h)),!0)},Xv,Mu),pw=Ds(Zv,function(t,e,n){if((e=Ls(Xn,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&(Tn(i,s,5),ul(i.h,Qf(r)))}},Mu),Ep=Ds(Zv,function(t,e,n){if((e=Ls(Xn,e,!0))!=null&&e.length)for(Tn(t,n,2),ja(t.h,4*e.length),n=0;n<e.length;n++)ul(t.h,Qf(e[n]))},Mu),mw=Vt(function(t,e,n){return t.j===5&&(nn(e,n,(t=Jh(t.h))===0?void 0:t),!0)},Xv,Mu),Qo=Vt(function(t,e,n){return Qv(t,e,n)},wp,yu),At=Vt(function(t,e,n){return Qv(t,e,n)},wp,yu),gw=Ds(function(t,e,n){return t.j!==0&&t.j!==2?t=!1:(e=rr(e,0|e[Ee],n),t.j==2?gl(t,jh,e):e.push(jh(t.h)),t=!0),t},function(t,e,n){if((e=Ls(np,e,!1))!=null)for(let i=0;i<e.length;i++)Fv(t,n,e[i])},yu),Uh=Vt(function(t,e,n){return t.j!==0?e=!1:(nn(e,n,(t=jh(t.h))===dw?void 0:t),e=!0),e},wp,yu),tu=Vt(function(t,e,n){return t.j!==0?t=!1:(nn(e,n,up(t.h,R3)),t=!0),t},function(t,e,n){if(e=(function(i){if(i==null)return i;var s=typeof i;if(s==="bigint")return Ot(il(64,i));if($a(i)){if(s==="string")return Cf(i);if(s==="number")return cv(i)}})(e),e!=null&&e!=null)switch(Tn(t,n,0),typeof e){case"number":kr(e,Nv,t.h);break;case"bigint":n=Dv(e,Zh,Z3),Qs(t.h,n.j,n.h);break;default:n=e?/^\d+$/.test(e)?zr(e,J3):null:Q3||=new Zh(0,0),Qs(t.h,n.j,n.h)}},rw),Ze=Vt(function(t,e,n){return t.j===0&&(nn(e,n,Cs(t.h)),!0)},$v,xu),Wg=Ds(e1,function(t,e,n){if((e=Ls(Gr,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&(Tn(i,s,0),_l(i.h,r))}},xu),Ka=Ds(e1,function(t,e,n){if((e=Ls(Gr,e,!0))!=null&&e.length){n=mp(t,n);for(let i=0;i<e.length;i++)_l(t.h,e[i]);gp(t,n)}},xu),Tr=Vt(function(t,e,n){return t.j===0&&(nn(e,n,(t=Cs(t.h))===0?void 0:t),!0)},$v,xu),Fe=Vt(function(t,e,n){return t.j===0&&(nn(e,n,dp(t.h)),!0)},qv,Uv),Lr=Vt(function(t,e,n){return t.j===0&&(nn(e,n,(t=dp(t.h))===!1?void 0:t),!0)},qv,Uv),en=Ds(function(t,e,n){return t.j===2&&(t=fp(t),rr(e,0|e[Ee],n).push(t),!0)},function(t,e,n){if((e=Ls(hn,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&vl(i,s,H_(r))}},vp),Ss=Vt(function(t,e,n){return t.j===2&&(nn(e,n,(t=fp(t))===""?void 0:t),!0)},Yv,vp),ie=Vt(function(t,e,n){return t.j===2&&(nn(e,n,fp(t)),!0)},Yv,vp),Tt=(function(t,e,n=_p){return new Ja(t,e,n)})(function(t,e,n,i,s){return t.j===2&&(i=Cr(void 0,i),rr(e,0|e[Ee],n).push(i),ml(t,i,s),!0)},function(t,e,n,i,s){if(Array.isArray(e)){for(let r=0;r<e.length;r++)jv(t,e[r],n,i,s);1&(t=0|e[Ee])||Yt(e,1|t)}}),ot=bu(function(t,e,n,i,s,r){if(t.j!==2)return!1;var a=0|e[Ee];return bv(e,a,r,n,nr(a)),ml(t,e=hp(e,i,n),s),!0},jv),Pa=Vt(function(t,e,n){return t.j===2&&(nn(e,n,pp(t)),!0)},Ap,Su),n1=Ds(function(t,e,n){return t.j===2&&(t=pp(t),rr(e,0|e[Ee],n).push(t),!0)},function(t,e,n){if((e=Ls(uv,e,!1))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&vl(i,s,vu(r,!0).buffer)}},Su),i1=Vt(function(t,e,n){return t.j===0&&(nn(e,n,Qi(t.h)),!0)},Jv,xp),_w=Ds(function(t,e,n){return(t.j===0||t.j===2)&&(e=rr(e,0|e[Ee],n),t.j==2?gl(t,Qi,e):e.push(Qi(t.h)),!0)},function(t,e,n){if((e=Ls(rv,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&(Tn(i,s,0),ja(i.h,r))}},xp),vw=Vt(function(t,e,n){return t.j===0&&(nn(e,n,(t=Qi(t.h))===0?void 0:t),!0)},Jv,xp),Se=Vt(function(t,e,n){return t.j===0&&(nn(e,n,Cs(t.h)),!0)},Kv,yp),Oh=Vt(function(t,e,n){return t.j===0&&(nn(e,n,(t=Cs(t.h))===0?void 0:t),!0)},Kv,yp),xw=Vt(function(t,e,n){return t.j!==0?t=!1:(nn(e,n,(function(i){return up(i,(s,r)=>{var a=-(1&s);return iv(s=(s>>>1|r<<31)^a,r>>>1^a)})})(t.h)),t=!0),t},function(t,e,n){if((e=np(e))!=null&&e!=null)switch(Tn(t,n,0),typeof e){case"number":var i=e;n=i<0,i=((i=2*Math.abs(i))-(e=i>>>0))/4294967296>>>0,n&&(e==0?i==0?i=e=4294967295:(i--,e=4294967295):e--),Qs(t.h,e,i);break;case"bigint":n=e<<BigInt(1)^e>>BigInt(63),Qs(t.h,Number(BigInt.asUintN(32,n)),Number(BigInt.asUintN(32,n>>BigInt(32))));break;default:zr(e,iw,t.h)}},aw),Ff=class{constructor(e,n){this.h=e,this.j=n,this.i=dt,this.o=De,this.defaultValue=void 0}register(){hu(this)}};function es(t,e){return new Ff(t,e)}function ar(t,e){return(n,i)=>{e:{let r={oa:!0};i&&Object.assign(r,i),n=Cv(n,void 0,void 0,r);try{let a=new t,o=a.B;bp(e)(o,n);var s=a;break e}catch(a){throw a instanceof RangeError?new SyntaxError:a}finally{Iv(n)}s=void 0}return s}}function Tp(t){return e=>Wv(e,t)}function Ru(t){return function(){return Wv(this,t)}}var yw=[0,Pa,n1,Fe,ie],Mw=[0,Ss,[0,Oh,[0,Uh,Tr],Oh,-1,[0,Se],Oh,-1],Vt(t1,Ap,Su)],xf,Xg=class extends xe{constructor(t){super(t)}},$g=[0,Ss,Vt(t1,function(t,e,n){if(e!=null){if(e instanceof xe){let i=e.Ra;return void(i?(e=i(e),e!=null&&vl(t,n,vu(e,!0).buffer)):Oa(Af,3))}if(Array.isArray(e))return void Oa(Af,3)}Ap(t,e,n)},Su)],Sw=[0,1,[0,12,Ze,10,Fe],[0,7,[0,Ze,-1]]],qg=globalThis.trustedTypes,bw=class{constructor(t){this.h=t}toString(){return this.h+""}};function Yg(t){var e;return xf===void 0&&(xf=(function(){var n=null;if(!qg)return n;try{let i=s=>s;n=qg.createPolicy("goog#html",{createHTML:i,createScript:i,createScriptURL:i})}catch{}return n})()),t=(e=xf)?e.createScriptURL(t):t,new bw(t)}function ww(t,...e){if(e.length===0)return Yg(t[0]);var n=t[0];for(let i=0;i<e.length;i++)n+=encodeURIComponent(e[i])+t[i+1];return Yg(n)}var s1=[0,Ze,Se,Fe,-1,Ka,Se,-1,Fe,-1],r1=[0,Se,-1,Fe],a1=class extends xe{constructor(t){super(t)}},o1=[0,Fe,ie,Fe,Se,-1,Ds(function(t,e,n){return(t.j===0||t.j===2)&&(e=rr(e,0|e[Ee],n),t.j==2?gl(t,q3,e):e.push(Cs(t.h)),!0)},function(t,e,n){if((e=Ls(Gr,e,!0))!=null&&e.length){n=mp(t,n);for(let i=0;i<e.length;i++)_l(t.h,e[i]);gp(t,n)}},yp),ie,-1,[0,Fe,-1],Se,Fe,-1,r1],Aw=class extends xe{constructor(t){super(t)}},Ew=class extends xe{constructor(t){super(t)}},l1=class extends xe{constructor(t){super(t)}h(){return _v(this,9)}},c1=[0,3,Fe,-1,2,[0,[2],Ze,ot,[0,i1]],[0,Se,Fe,Se,Fe,Se,4,[0,Fe,ie,-1,Fe,Ze,-1,Fe],Se,Fe,-4,Se,en,Fe,en,Fe,-1,Ze,Fe,-3,[0,Fe,Ze],[0,ie,Ze,-1],[0,Fe],[0,Fe,-1],[0,Fe,Ze,-1]],[0,[3,4],ie,-1,ot,[0,Ze,Se],ot,[0,Se,-2]],[0],ie,Fe],h1=[0,ie,-2],jg=class extends xe{constructor(t){super(t)}},u1=[0],Tw=class extends xe{constructor(t){super(t)}},d1=[0,Ze,Fe,1,Fe,-4],Ri=class extends xe{constructor(t){super(t,2)}},tn={};tn[336783863]=[0,ie,Fe,-1,Ze,[0,[1,2,3,4,5,6,7,8,9],ot,u1,ot,o1,ot,h1,ot,d1,ot,s1,ot,[0,ie,-2],ot,[0,ie,Se],ot,c1,ot,r1],[0,ie],Fe,[0,[1,3],[2,4],ot,[0,Ka],-1,ot,[0,en],-1,Tt,[0,ie,-1]],ie];var Jg=[0,Uh,-1,Lr,-3,Uh,Ka,Ss,Tr,Uh,-1,Lr,Tr,Lr,-2,Ss];function kt(t,e){_u(t,3,e)}function ut(t,e){_u(t,4,e)}var $n=class extends xe{constructor(t){super(t,500)}C(t){return De(this,0,7,t)}},al=[-1,{}],Kg=[0,ie,1,al],Zg=[0,ie,en,al];function Ci(t,e){qh(t,1,$n,e)}function jt(t,e){_u(t,10,e)}function vt(t,e){_u(t,15,e)}var hi=class extends xe{constructor(t){super(t,500)}C(t){return De(this,0,1001,t)}},f1=[-500,Tt,[-500,Ss,-1,en,-3,[-2,tn,Fe],Tt,$g,Tr,-1,Kg,Zg,Tt,[0,Ss,Lr],Ss,Jg,Tr,en,987,en],4,Tt,[-500,ie,-1,[-1,{}],998,ie],Tt,[-500,ie,en,-1,[-2,{},Fe],997,en,-1],Tr,Tt,[-500,ie,en,al,998,en],en,Tr,Kg,Zg,Tt,[0,Ss,-1,al],en,-2,Jg,Ss,-1,Lr,[0,Lr,vw],978,al,Tt,$g];hi.prototype.h=Ru(f1);var Rw=ar(hi,f1),Cw=class extends xe{constructor(t){super(t)}},p1=class extends xe{constructor(t){super(t)}h(){return Hr(this,Cw,1)}},m1=[0,Tt,[0,Ze,Bt,ie,-1]],Cu=ar(p1,m1),Iw=class extends xe{constructor(t){super(t)}},Pw=class extends xe{constructor(t){super(t)}},yf=class extends xe{constructor(t){super(t)}i(){return dt(this,Iw,2)}h(){return Hr(this,Pw,5)}},g1=ar(class extends xe{constructor(t){super(t)}},[0,en,Ka,Ep,[0,Se,[0,Ze,-3],[0,Bt,-3],[0,Ze,-1,[0,Tt,[0,Ze,-2]]],Tt,[0,Bt,-1,ie,Bt]],ie,-1,At,Tt,[0,Ze,Bt],en,At]),Lw=class extends xe{constructor(t){super(t)}},La=ar(class extends xe{constructor(t){super(t)}},[0,Tt,[0,Bt,-4]]),Dw=class extends xe{constructor(t){super(t)}},xl=ar(class extends xe{constructor(t){super(t)}},[0,Tt,[0,Bt,-4]]),Nw=class extends xe{constructor(t){super(t)}},Fw=[0,Ze,-1,Ep,Se],_1=class extends xe{constructor(t){super(t)}};_1.prototype.h=Ru([0,Bt,-4,At]);var Uw=class extends xe{constructor(t){super(t)}},Ow=ar(class extends xe{constructor(t){super(t)}},[0,Tt,[0,1,Ze,ie,m1],At]),Bw=class extends xe{constructor(t){super(t)}},kw=class extends xe{constructor(t){super(t)}h(){var t=Lt(this,1,void 0,yv);return t??Nr()}},zw=class extends xe{constructor(t){super(t)}},Bh=[1,2],Gw=ar(class extends xe{constructor(t){super(t)}},[0,Tt,[0,Bh,ot,[0,Ep],ot,[0,Pa],Ze,ie],At]),Rp=class extends xe{constructor(t){super(t)}},v1=[0,ie,Ze,Bt,en,-1],Qg=class extends xe{constructor(t){super(t)}},Vw=[0,Fe,-1],nu=class extends xe{constructor(t){super(t)}h(){return vv(this,2,Es)}i(){return Lf(this,l1,6,Es)}},Es=[1,2,3,4,5,6],iu=class extends xe{constructor(t){super(t)}h(){return Lt(this,1,void 0,yv)!=null}i(){return hn(Lt(this,2))!=null}},zt=class extends xe{constructor(t){super(t)}},x1=[0,Pa,ie,[0,Ze,At,-1],[0,tu,At]],Gt=[0,x1,Fe,[0,Es,ot,d1,ot,o1,ot,s1,ot,u1,ot,h1,ot,c1],Se],Hw=Tp(Gt),Iu=class extends xe{constructor(t){super(t)}},Cp=[0,Gt,Bt,-1,Ze],Ww=es(502141897,Iu);tn[502141897]=Cp;var Xw=ar(class extends xe{constructor(t){super(t)}},[0,[0,Se,-1,pw,_w],Fw]),y1=class extends xe{constructor(t){super(t)}},M1=class extends xe{constructor(t){super(t)}},Uf=[0,Gt,Bt,[0,Gt],Fe],$w=es(508968150,M1);tn[508968150]=[0,Gt,Cp,Uf,Bt,[0,[0,x1]]],tn[508968149]=Uf;var Ta=class extends xe{constructor(t){super(t)}i(){return dt(this,Rp,2)}h(){Xe(this,2)}},S1=[0,Gt,v1];tn[478825465]=S1;var qw=class extends xe{constructor(t){super(t)}},b1=class extends xe{constructor(t){super(t)}},Ip=class extends xe{constructor(t){super(t)}},Pp=class extends xe{constructor(t){super(t)}},w1=class extends xe{constructor(t){super(t)}},e_=[0,Gt,[0,Gt],S1,-1],A1=[0,Gt,Bt,Ze],Lp=[0,Gt,Bt],E1=[0,Gt,A1,Lp,Bt],Yw=es(479097054,w1);tn[479097054]=[0,Gt,E1,e_],tn[463370452]=e_,tn[464864288]=A1;var jw=es(462713202,Pp);tn[462713202]=E1,tn[474472470]=Lp;var Jw=class extends xe{constructor(t){super(t)}},T1=class extends xe{constructor(t){super(t)}},R1=class extends xe{constructor(t){super(t)}},C1=class extends xe{constructor(t){super(t)}},Dp=[0,Gt,Bt,-1,Ze],Of=[0,Gt,Bt,Fe];C1.prototype.h=Ru([0,Gt,Lp,[0,Gt],Cp,Uf,Dp,Of]);var I1=class extends xe{constructor(t){super(t)}},Kw=es(456383383,I1);tn[456383383]=[0,Gt,v1];var P1=class extends xe{constructor(t){super(t)}},Zw=es(476348187,P1);tn[476348187]=[0,Gt,Vw];var Qw=class extends xe{constructor(t){super(t)}},t_=class extends xe{constructor(t){super(t)}},L1=[0,Se,-1],eA=es(458105876,class extends xe{constructor(t){super(t)}h(){var t=this.B,e=0|t[Ee],n=An(this,e);return t=(function(i,s,r,a){var o=t_;!a&&Ya(i)&&(r=0|(s=i.B)[Ee]);var l=Zi(s,2);if(i=!1,l==null){if(a)return Dg();l=[]}else if(l.constructor===Rs){if(!(2&l.N)||a)return l;l=l.da()}else Array.isArray(l)?i=!!(2&l[Ee]):l=[];if(a){if(!l.length)return Dg();i||(i=!0,Xa(l))}else i&&(i=!1,cl(l),l=Mv(l));return!i&&32&r&&fl(l,32),r=qt(s,r,2,a=new Rs(l,o,L3,void 0)),i||sr(s,r),a})(this,t,e,n),!n&&t_&&(t.Da=!0),t}});tn[458105876]=[0,L1,fw,[!0,At,[0,ie,-1,en]],[0,Ka,Fe,Se],Fe];var D1=class extends xe{constructor(t){super(t)}},tA=es(458105758,D1);tn[458105758]=[0,Gt,ie,L1];var nA=class extends xe{constructor(t){super(t)}},iA=class extends xe{constructor(t){super(t)}},sA=class extends xe{constructor(t){super(t)}},rA=Tp([0,Tt,[0,Oh,Tt,[0,mw,-1],Lr]]),N1=class extends xe{constructor(t){super(t)}},aA=es(443442058,N1);tn[443442058]=[0,Gt,ie,Ze,Bt,en,-1,Fe,Bt],tn[514774813]=Dp;var F1=class extends xe{constructor(t){super(t)}},oA=es(516587230,F1);function Bf(t,e){return e=e?mv(e):new Rp,t.displayNamesLocale!==void 0?Xe(e,1,ws(t.displayNamesLocale)):t.displayNamesLocale===void 0&&Xe(e,1),t.maxResults!==void 0?Ti(e,2,t.maxResults):"maxResults"in t&&Xe(e,2),t.scoreThreshold!==void 0?Pe(e,3,t.scoreThreshold):"scoreThreshold"in t&&Xe(e,3),t.categoryAllowlist!==void 0?Yh(e,4,t.categoryAllowlist):"categoryAllowlist"in t&&Xe(e,4),t.categoryDenylist!==void 0?Yh(e,5,t.categoryDenylist):"categoryDenylist"in t&&Xe(e,5),e}function U1(t){var e=Number(t);return Number.isSafeInteger(e)?e:String(t)}function Np(t,e=-1,n=""){return{categories:t.map(i=>({index:ai(i,1)??0??-1,score:wn(i,2)??0,categoryName:hn(Lt(i,3))??""??"",displayName:hn(Lt(i,4))??""??""})),headIndex:e,headName:n}}function lA(t){var e={classifications:Hr(t,Uw,1).map(n=>Np(dt(n,p1,4)?.h()??[],ai(n,2)??0,hn(Lt(n,3))??""))};return(function(n){return n==null?n:typeof n=="bigint"?(Ef(n)?n=Number(n):(n=Rr(64,n),n=Ef(n)?Number(n):String(n)),n):$a(n)?typeof n=="number"?tp(n):Wh(n):void 0})(Lt(t,2,void 0,Xh))!=null&&(e.timestampMs=U1(Lt(t,2,void 0,Xh)??gv)),e}function O1(t){var e=Er(t,3,Xn),n=Er(t,2,Gr),i=Er(t,1,hn),s=Er(t,9,hn),r={categories:[],keypoints:[]};for(let a=0;a<e.length;a++)r.categories.push({score:e[a],index:n[a]??-1,categoryName:i[a]??"",displayName:s[a]??""});if((e=dt(t,yf,4)?.i())&&(r.boundingBox={originX:ai(e,1,Ks)??0,originY:ai(e,2,Ks)??0,width:ai(e,3,Ks)??0,height:ai(e,4,Ks)??0,angle:0}),dt(t,yf,4)?.h().length)for(let a of dt(t,yf,4).h())r.keypoints.push({x:Lt(a,1,Ks,Xn)??0,y:Lt(a,2,Ks,Xn)??0,score:Lt(a,4,Ks,Xn)??0,label:hn(Lt(a,3,Ks))??""});return r}function yl(t){var e=[];for(let n of Hr(t,Dw,1))t={x:wn(n,1)??0,y:wn(n,2)??0,z:wn(n,3)??0,visibility:wn(n,4)??0},Lt(n,5,void 0,Xn)!=null&&(t.presence=wn(n,5)??0),e.push(t);return e}function Da(t){var e=[];for(let n of Hr(t,Lw,1))t={x:wn(n,1)??0,y:wn(n,2)??0,z:wn(n,3)??0,visibility:wn(n,4)??0},Lt(n,5,void 0,Xn)!=null&&(t.presence=wn(n,5)??0),e.push(t);return e}function n_(t){return Array.from(t,e=>e>127?e-256:e)}function i_(t,e){if(t.length!==e.length)throw Error(`Cannot compute cosine similarity between embeddings of different sizes (${t.length} vs. ${e.length}).`);var n=0,i=0,s=0;for(let r=0;r<t.length;r++)n+=t[r]*e[r],i+=t[r]*t[r],s+=e[r]*e[r];if(i<=0||s<=0)throw Error("Cannot compute cosine similarity on embedding with 0 norm.");return n/Math.sqrt(i*s)}function s_(t){!t.h&&t.j.length>0&&(t.h=!0,t.j.shift()())}tn[516587230]=[0,Gt,Dp,Of,Bt],tn[518928384]=Of;var cA=class{constructor(){this.h=!1,this.j=[]}};function Ca(t,e,n){n=`wasm${n?"_module":""}_internal`;var i="https://www.gstatic.com/mediapipe/tasks-{task}/1.5.0".replace("{task}",t),s=e==null;return e=s?i:e,Promise.resolve({wasmLoaderPath:`${e}/${t}_${n}.js`,wasmBinaryPath:`${e}/${t}_${n}.wasm`,...s?{crossOriginStorage:"*"}:{}})}function Dr(t,e=!1){return Ca("vision",t,e)}var Ra=class{};async function Na(t,e,n){if(e!==void 0)t={O:t,value:e};else{if(typeof t=="object"&&t!==null&&"wasmLoaderPath"in t&&"wasmBinaryPath"in t)throw Error("Missing required argument after WasmFileset.");t={value:t}}var{O:i,value:s}=t;return{O:i??await n(),value:s}}function r_(t){return Xe(new kf,1,Ts(t))}Ra.forMaskTracker=function(t,e=!1){return Ca("mask_tracker",t??ww``,e)},Ra.forVisionTasks=Dr,Ra.forTextTasks=function(t,e=!1){return Ca("text",t,e)},Ra.forRetrievalTasks=function(t,e=!1){return Ca("retrieval",t,e)},Ra.forDecisionTasks=function(t,e=!1){return Ca("decision",t,e)},Ra.forAudioTasks=function(t,e=!1){return Ca("audio",t,e)};var kf=class extends xe{constructor(t){super(t)}},hA=class extends xe{constructor(t){super(t)}},a_=[0,Se,2,tu,-2,At,Tt,[0,Se,At]],uA=class extends xe{constructor(t){super(t)}},dA=class extends xe{constructor(t){super(t)}};function zf(t,e){return Xe(t,1,Ts(e))}function Gf(t,e){return Xe(t,2,Ts(e))}var Vf=class extends xe{constructor(t){super(t)}},su=[3,4,5,6,7],fA=class extends xe{constructor(t){super(t)}},B1=class extends xe{constructor(t){super(t)}};B1.prototype.h=Ru([0,[0,Se,ie,-3,Se],[0,su,Se,-1,ot,[0,Se,ie,tu],ot,a_,ot,[0,1,a_],ot,[0,Se],ot,[0,Se,ie,tu]]]);var pA=class{constructor(){this.h=typeof AbortController<"u"}async send(t,e,n){var i=!!t.keepalive&&(function(a){return a?typeof a=="string"?new TextEncoder().encode(a).length:a.byteLength:0})(t.body)<=61440,s=this.h&&!i?new AbortController:void 0,r=s&&t.na>0?setTimeout(()=>{s.abort()},t.na):void 0;try{let a=await fetch(t.url,{method:t.Ja,headers:{...t.Ia},...t.body&&{body:t.body},...t.withCredentials&&{credentials:"include"},...i&&{keepalive:!0},signal:t.na&&s?s.signal:null});a.ok?e?.(await a.text()):n?.(a.status)}catch(a){a?.name==="AbortError"?n?.(408):n?.(0)}finally{clearTimeout(r)}}},mA=class extends xe{constructor(t){super(t,38)}},o_=[-4,{},Sw,Se,Mw],l_=[0,ie,Se,1,ie,-1,Se,1,Se,1,At],c_=[0,Se,ie,-2],h_=[0,ie,Se],u_=[0,ie,Se],d_=[0,Fe,-3],f_=[0,Se,ie,-1,At,Ze,-1,ie,-5,Tt,[0,ie,-4],-1,Fe,[0,Fe,-3],Se],gA=class extends xe{constructor(t){super(t,19)}},_A=Tp([-19,{},[0,Se,1,[0,ie,-6,At,Ze,ie,-1,At],1,[0,ie,1,ie,-5],ie,-1,[0,Se,ie,-8],[0,ie,-3],[0,ie,Se,ie,-2],[0,ie,-1,Se,ie,-1,Se,ie,-1,[0,Tt,[0,ie,-1],Fe,ie,-5],[0,Se,Fe,Ze,-2]],At,[0,ie,-3,At,Ze,ie,-1],[0,Se,ie,-1],[0,ie,-9],[0,ie,-6,Se,ie,1,ie,Fe,Se,-1,Fe,ie,-2,Se,ie,Se,ie,Ze,-1],1,[0,Se],1,[0,ie,-4],1,l_,[0,[1,2,3,4,5,6],ot,l_,ot,h_,ot,u_,ot,[0,Se],ot,f_,ot,c_],h_,u_,f_,[0,[0,Se,ie,-1,At,Ze,-1,ie,-4,Tt,[0,ie,-4],-1,1,d_],[0,Se,ie,-1,At,Ze,-1,ie,-4,d_]],c_,[0,ie,[0,Ze,-3,Se],Se,-2,[0,Ze,-1],Fe],4,[0,ie,Se,ie,-1,At,Se,ie,-1,Se,Ze,-1]],Se,Tt,[-38,{},Qo,ie,Tt,[0,ie,-1],Pa,1,Pa,[0,en,-1,Wg,gw,-1],ie,[0,Ze,ie,-1],Fe,Ze,At,ie,-1,xw,yw,Qo,Pa,Se,Wg,At,-1,[0,Se,-1],ie,Fe,ie,Ka,ie,-1,Hg,1,Hg,o_,Fe,[0,Se,[0,Bt,Ze,-2],[0,Bt]],[0,Se,At],ie],Qo,n1,ie,-1,Qo,Se,-1,[0,Fe,-1,Se,Fe],[0,At,-1,ie],[0,Qo,Fe,At],At,1,i1,1,o_]),vA=class{constructor(t){this.j=[],this.o=new pA,this.i=t??"",this.h=setInterval(()=>{this.flush()},6e4)}close(){this.h!==void 0&&(clearInterval(this.h),this.h=void 0),this.flush()}flush(t,e){if(this.error)e?.("net-send-failed");else if(this.j.length===0)t?.();else{var n=this.j;this.j=[],n=(function(i){var s=new gA;return Pf(s=Xe(s,2,Ts(1786)),3,i)})(n),n=_A(n),this.o.send({url:"https://odml.pa.googleapis.com/v1/log",Ja:"POST",na:1e4,body:n,Ma:2,Ia:{"Content-Type":"application/x-protobuf","x-goog-api-key":this.i},withCredentials:!1},()=>{t?.()},i=>{this.error=Error(`Logging failed with HTTP error: ${i}`),this.j=[],this.h!==void 0&&(clearInterval(this.h),this.h=void 0),e?.("net-send-failed",i)})}}},ru=class{constructor(){this.Z=this.T=this.Y=this.S=this.W=this.X=this.V=0}};function Hf(t,e){var n=new B1;n=De(n,0,1,t.A),n=De(n,0,2,e),e=Xe(e=new mA,6,uu(n=n.h(),!1)),(t=t.m).error||t.j.push(e)}function p_(t,e){var n={V:e.V-t.i.V,X:e.X-t.i.X,W:e.W-t.i.W,S:e.S-t.i.S,Y:e.Y-t.i.Y,T:e.T,Z:e.Z},i=Gf(zf(new Vf,t.D),1);n=k1(t,n),Hf(t,i=As(i,4,su,n)),t.i=e}function k1(t,e){var n=new hA;return t=Xe(n,1,Ts(t.F)),t=Nh(t=Xe(t,7,gf(e.S)),5,e.T),t=Nh(t,6,e.Z),e.W>0&&Nh(t,4,e.Y/e.W),e.V!==0&&(n=Xe(n=r_(3),2,gf(e.V)),qh(t,8,kf,n)),e.X!==0&&(e=Xe(n=r_(4),2,gf(e.X)),qh(t,8,kf,e)),t}var xA=class{constructor(t,e,n){this.u=performance.now(),this.o=performance.now(),this.j=new Map,this.v=0,this.h=new ru,this.i=new ru,this.m=new vA(n),this.D=(function(i){switch(i){case"AudioClassifier":return 4;case"AudioEmbedder":return 5;case"TextClassifier":return 6;case"TextEmbedder":return 7;case"GestureRecognizer":return 8;case"HandDetector":return 9;case"HandLandmarker":return 10;case"ImageClassifier":return 11;case"ImageEmbedder":return 12;case"ImageSegmenter":return 13;case"ObjectDetector":return 14;case"FaceDetector":return 15;case"FaceLandmarker":return 16;case"InteractiveSegmenter":return 18;case"HolisticLandmarker":return 20;case"LlmInference":return 21;case"LanguageDetector":return 22;case"PoseLandmarker":return 23;case"UniversalEmbedder":return 28;case"SemanticRetriever":return 29;case"DecisionMaker":return 30;case"TextSummarizer":return 26;case"TextProofreader":return 27;case"AudioTranscriber":return 31;case"TextToSpeech":return 32;case"AudioDictation":return 33;case"MaskTracker":return 35;default:return 0}})(t),this.F=(function(i){switch(i){case"IMAGE":return 11;case"VIDEO":return 12;case"LIVE_STREAM":return 13;case"AUDIO_CLIPS":return 14;case"AUDIO_STREAM":return 15;default:return 10}})(e),t=new fA,typeof navigator>"u"?e=0:(e=navigator.userAgent,e=/Android/i.test(e)?1:/iPhone|iPad|iPod/i.test(e)?2:/Windows/i.test(e)?5:/Macintosh/i.test(e)?4:/Linux/i.test(e)?3:0),t=Xe(t,1,Ts(e)),t=Xe(t,2,ws("")),t=Xe(t,3,ws("")),t=Xe(t,4,ws("1.5.0")),t=Xe(t,5,ws("")),this.A=Xe(t,6,Ts((function(){var i=globalThis.__HOST_ENVIRONMENT__;if(typeof i=="string")switch(i){case"ANDROID":return 1;case"IOS":return 2;case"PYTHON":return 3;case"WEB":break;case"FLUTTER":return 5;case"FLUTTER_WEB":return 6;default:return 0}return 4})()))}ja(){var t=new dA;t=Nh(t=Xe(t,1,Ts(this.F)),3,performance.now()-this.u),Hf(this,t=As(Gf(zf(new Vf,this.D),0),3,su,t)),this.o=performance.now()}ka(t){++this.h.V,this.j.set(t,performance.now())}la(t){++this.h.X,this.j.set(t,performance.now())}ma(t){var e=this.j.get(t);if(e!==void 0&&(this.j.delete(t),t=performance.now()-e,++this.h.W,this.h.Y+=t,this.h.T=Math.max(this.h.T,t),this.v=Math.max(this.v,t),performance.now()>this.o+3e4)){for(let[n,i]of this.j.entries())t=n,i<e&&(this.h.S++,this.j.delete(t));e={...this.h,Z:performance.now()-this.o},this.h.T=0,this.o=performance.now(),p_(this,e)}}ia(){var t={...this.h,S:this.h.S+this.j.size,T:this.v,Z:performance.now()-this.u};p_(this,t);var e=new uA;e=De(e,0,2,t=k1(this,t)),Hf(this,e=As(t=Gf(zf(new Vf,this.D),2),5,su,e))}close(){var t=this.m;typeof t.close=="function"?t.close():t.flush()}};function z1(t,e,n){return new xA(t,e,n)}function G1(){try{let t=globalThis.navigator?.crossOriginStorage;if(t&&typeof t.getFileHandle=="function")return t}catch{}}function ol(t){if(typeof t=="object"&&t!==null&&"name"in t&&typeof(t=t.name)=="string")return t}function V1(t){if(t.buffer instanceof ArrayBuffer&&t.byteOffset===0&&t.byteLength===t.buffer.byteLength)return t.buffer;var e=new Uint8Array(t.byteLength);return e.set(t),e.buffer}async function Mf(t,e){var n=await fetch(t);if(!n.ok)throw Error(`${e} ${t} (${n.status})`);return new Uint8Array(await n.arrayBuffer())}async function yA(t,e,n,i,s){if(t=await(async function(r,a,o,l){try{var c=await r.getFileHandle({algorithm:"SHA-256",value:o},l==="same-site"?{create:!0}:Array.isArray(l)?{create:!0,origins:[...l]}:{create:!0,origins:l})}catch(h){if((r=ol(h))==="TypeError"||r==="SyntaxError")throw h;return void(r!=="QuotaExceededError"&&console.warn(`Cross-Origin Storage write could not start for ${a} (sha256: ${o}); continuing without verification:`,h))}if(c&&typeof c.createWritable=="function")try{return await c.createWritable()}catch(h){ol(h)!=="QuotaExceededError"&&console.warn(`Cross-Origin Storage write could not start for ${a} (sha256: ${o}); continuing without verification:`,h)}})(t,e,n,i)){i=!1;try{await t.write(V1(s)),i=!0,await t.close()}catch(r){if(i||typeof t.abort!="function"||await t.abort(r).catch(()=>{}),(s=ol(r))==="DataError")throw Error(`SHA-256 mismatch for ${e}: downloaded bytes did not match expected hash ${n}.`);s!=="QuotaExceededError"&&console.warn(`Cross-Origin Storage write failed for ${e} (sha256: ${n}); continuing without verification:`,r)}}}async function H1(t,e,n,i="Failed to fetch:"){e=e.toLowerCase();var s=G1();if(!s)return Mf(t,i);var r=await(async function(a,o){try{var l=await a.getFileHandle({algorithm:"SHA-256",value:o})}catch(c){if((a=ol(c))==="NotFoundError")return{status:"miss"};if(a==="TypeError"||a==="SyntaxError")throw c;return a==="SecurityError"||a==="NotAllowedError"||console.warn(`Cross-Origin Storage lookup failed for sha256 ${o}; falling back to network:`,c),{status:"unavailable"}}if(!l||typeof l.getFile!="function")return{status:"unavailable"};try{return{status:"hit",file:await l.getFile()}}catch(c){return(a=ol(c))==="NotFoundError"?{status:"miss"}:(a==="SecurityError"||a==="NotAllowedError"||console.warn(`Cross-Origin Storage lookup failed for sha256 ${o}; falling back to network:`,c),{status:"unavailable"})}})(s,e);return r.status==="unavailable"?Mf(t,i):r.status==="hit"?new Uint8Array(await r.file.arrayBuffer()):(i=await Mf(t,i),await yA(s,t,e,n,i),i)}function Fp(){var t=navigator;return typeof OffscreenCanvas<"u"&&(!(function(e=navigator){return(e=e.userAgent).includes("Safari")&&!e.includes("Chrome")})(t)||!!((t=t.userAgent.match(/Version\/([\d]+).*Safari/))&&t.length>=1&&Number(t[1])>=17))}async function m_(t){if(typeof importScripts!="function"){let e=document.createElement("script");return e.src=t.toString(),e.crossOrigin="anonymous",new Promise((n,i)=>{e.addEventListener("load",()=>{n()},!1),e.addEventListener("error",s=>{i(s)},!1),document.body.appendChild(e)})}try{importScripts(t.toString())}catch(e){if(!(e instanceof TypeError))throw e;{let n=self.import;n?await n(t.toString()):await import(t.toString())}}}function Up(t){return t.videoWidth!==void 0?[t.videoWidth,t.videoHeight]:t.naturalWidth!==void 0?[t.naturalWidth,t.naturalHeight]:t.displayWidth!==void 0?[t.displayWidth,t.displayHeight]:[t.width,t.height]}function Ie(t,e,n){t.o||console.error("No wasm multistream support detected: ensure dependency inclusion of :gl_graph_runner_internal_multi_input target"),n(e=t.l.stringToNewUTF8(e)),t.l._free(e)}function W1(t,e,n){if(!t.l.canvas)throw Error("No OpenGL canvas configured.");if(n?t.l._bindTextureToStream(n):t.l._bindTextureToCanvas(),!(n=t.l.canvas.getContext("webgl2")||t.l.canvas.getContext("webgl")))throw Error("Failed to obtain WebGL context from the provided canvas. `getContext()` should only be invoked with `webgl` or `webgl2`.");t.l.gpuOriginForWebTexturesIsBottomLeft&&n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!0),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,e),t.l.gpuOriginForWebTexturesIsBottomLeft&&n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1);var[i,s]=Up(e);return!t.i||i===t.l.canvas.width&&s===t.l.canvas.height||(t.l.canvas.width=i,t.l.canvas.height=s),[i,s]}function g_(t,e,n){t.o||console.error("No wasm multistream support detected: ensure dependency inclusion of :gl_graph_runner_internal_multi_input target");var i=new Uint32Array(e.length);for(let s=0;s<e.length;s++)i[s]=t.l.stringToNewUTF8(e[s]);e=t.l._malloc(4*i.length),t.l.HEAPU32.set(i,e>>2),n(e);for(let s of i)t.l._free(s);t.l._free(e)}function Yi(t,e,n){t.l.simpleListeners=t.l.simpleListeners||{},t.l.simpleListeners[e]=n}function Zs(t,e,n){var i=[];t.l.simpleListeners=t.l.simpleListeners||{},t.l.simpleListeners[e]=(s,r,a)=>{r?(n(i,a),i=[]):i.push(s)}}var X1=class{constructor(t,e){this.i=!0,this.l=t,this.h=null,this.j=0,this.o=typeof this.l._addIntToInputStream=="function",e!==void 0?this.l.canvas=e:Fp()?this.l.canvas=new OffscreenCanvas(1,1):(console.warn("OffscreenCanvas not supported and GraphRunner constructor glCanvas parameter is undefined. Creating backup canvas."),this.l.canvas=document.createElement("canvas"))}async initializeGraph(t){var e=await(await fetch(t)).arrayBuffer();t=!(t.endsWith(".pbtxt")||t.endsWith(".textproto")),this.setGraph(new Uint8Array(e),t)}setGraphFromString(t){this.setGraph(new TextEncoder().encode(t),!1)}setGraph(t,e){var n=t.length,i=this.l._malloc(n);this.l.HEAPU8.set(t,i),e?this.l._changeBinaryGraph(n,i):this.l._changeTextGraph(n,i),this.l._free(i)}configureAudio(t,e,n,i,s){this.l._configureAudio||console.warn('Attempting to use configureAudio without support for input audio. Is build dep ":gl_graph_runner_audio" missing?'),Ie(this,i||"input_audio",r=>{Ie(this,s=s||"audio_header",a=>{this.l._configureAudio(r,a,t,e??0,n)})})}setAutoResizeCanvas(t){this.i=t}setAutoRenderToScreen(t){this.l._setAutoRenderToScreen(t)}setGpuBufferVerticalFlip(t){this.l.gpuOriginForWebTexturesIsBottomLeft=t}ga(t){Yi(this,"__graph_config__",e=>{t(e)}),Ie(this,"__graph_config__",e=>{this.l._getGraphConfig(e,void 0)}),delete this.l.simpleListeners.__graph_config__}attachErrorListener(t){this.l.errorListener=t}attachEmptyPacketListener(t,e){this.l.emptyPacketListeners=this.l.emptyPacketListeners||{},this.l.emptyPacketListeners[t]=e}addAudioToStream(t,e,n){this.addAudioToStreamWithShape(t,0,0,e,n)}addAudioToStreamWithShape(t,e,n,i,s){var r=4*t.length;this.j!==r&&(this.h&&this.l._free(this.h),this.h=this.l._malloc(r),this.j=r),this.l.HEAPF32.set(t,this.h/4),Ie(this,i,a=>{this.l._addAudioToInputStream(this.h,e,n,a,s)})}addGpuBufferToStream(t,e,n){Ie(this,e,i=>{var[s,r]=W1(this,t,i);this.l._addBoundTextureToStream(i,s,r,n)})}addBoolToStream(t,e,n){Ie(this,e,i=>{this.l._addBoolToInputStream(t,i,n)})}addDoubleToStream(t,e,n){Ie(this,e,i=>{this.l._addDoubleToInputStream(t,i,n)})}addFloatToStream(t,e,n){Ie(this,e,i=>{this.l._addFloatToInputStream(t,i,n)})}addIntToStream(t,e,n){Ie(this,e,i=>{this.l._addIntToInputStream(t,i,n)})}addUintToStream(t,e,n){Ie(this,e,i=>{this.l._addUintToInputStream(t,i,n)})}addStringToStream(t,e,n){Ie(this,e,i=>{Ie(this,t,s=>{this.l._addStringToInputStream(s,i,n)})})}addStringRecordToStream(t,e,n){Ie(this,e,i=>{g_(this,Object.keys(t),s=>{g_(this,Object.values(t),r=>{this.l._addFlatHashMapToInputStream(s,r,Object.keys(t).length,i,n)})})})}addProtoToStream(t,e,n,i){Ie(this,n,s=>{Ie(this,e,r=>{var a=this.l._malloc(t.length);this.l.HEAPU8.set(t,a),this.l._addProtoToInputStream(a,t.length,r,s,i),this.l._free(a)})})}addEmptyPacketToStream(t,e){Ie(this,t,n=>{this.l._addEmptyPacketToInputStream(n,e)})}addBoolVectorToStream(t,e,n){Ie(this,e,i=>{var s=this.l._allocateBoolVector(t.length);if(!s)throw Error("Unable to allocate new bool vector on heap.");for(let r of t)this.l._addBoolVectorEntry(s,r);this.l._addBoolVectorToInputStream(s,i,n)})}addDoubleVectorToStream(t,e,n){Ie(this,e,i=>{var s=this.l._allocateDoubleVector(t.length);if(!s)throw Error("Unable to allocate new double vector on heap.");for(let r of t)this.l._addDoubleVectorEntry(s,r);this.l._addDoubleVectorToInputStream(s,i,n)})}addFloatVectorToStream(t,e,n){Ie(this,e,i=>{var s=this.l._allocateFloatVector(t.length);if(!s)throw Error("Unable to allocate new float vector on heap.");for(let r of t)this.l._addFloatVectorEntry(s,r);this.l._addFloatVectorToInputStream(s,i,n)})}addIntVectorToStream(t,e,n){Ie(this,e,i=>{var s=this.l._allocateIntVector(t.length);if(!s)throw Error("Unable to allocate new int vector on heap.");for(let r of t)this.l._addIntVectorEntry(s,r);this.l._addIntVectorToInputStream(s,i,n)})}addUintVectorToStream(t,e,n){Ie(this,e,i=>{var s=this.l._allocateUintVector(t.length);if(!s)throw Error("Unable to allocate new unsigned int vector on heap.");for(let r of t)this.l._addUintVectorEntry(s,r);this.l._addUintVectorToInputStream(s,i,n)})}addStringVectorToStream(t,e,n){Ie(this,e,i=>{var s=this.l._allocateStringVector(t.length);if(!s)throw Error("Unable to allocate new string vector on heap.");for(let r of t)Ie(this,r,a=>{this.l._addStringVectorEntry(s,a)});this.l._addStringVectorToInputStream(s,i,n)})}addBoolToInputSidePacket(t,e){Ie(this,e,n=>{this.l._addBoolToInputSidePacket(t,n)})}addDoubleToInputSidePacket(t,e){Ie(this,e,n=>{this.l._addDoubleToInputSidePacket(t,n)})}addFloatToInputSidePacket(t,e){Ie(this,e,n=>{this.l._addFloatToInputSidePacket(t,n)})}addIntToInputSidePacket(t,e){Ie(this,e,n=>{this.l._addIntToInputSidePacket(t,n)})}addUintToInputSidePacket(t,e){Ie(this,e,n=>{this.l._addUintToInputSidePacket(t,n)})}addStringToInputSidePacket(t,e){Ie(this,e,n=>{Ie(this,t,i=>{this.l._addStringToInputSidePacket(i,n)})})}addProtoToInputSidePacket(t,e,n){Ie(this,n,i=>{Ie(this,e,s=>{var r=this.l._malloc(t.length);this.l.HEAPU8.set(t,r),this.l._addProtoToInputSidePacket(r,t.length,s,i),this.l._free(r)})})}addBoolVectorToInputSidePacket(t,e){Ie(this,e,n=>{var i=this.l._allocateBoolVector(t.length);if(!i)throw Error("Unable to allocate new bool vector on heap.");for(let s of t)this.l._addBoolVectorEntry(i,s);this.l._addBoolVectorToInputSidePacket(i,n)})}addDoubleVectorToInputSidePacket(t,e){Ie(this,e,n=>{var i=this.l._allocateDoubleVector(t.length);if(!i)throw Error("Unable to allocate new double vector on heap.");for(let s of t)this.l._addDoubleVectorEntry(i,s);this.l._addDoubleVectorToInputSidePacket(i,n)})}addFloatVectorToInputSidePacket(t,e){Ie(this,e,n=>{var i=this.l._allocateFloatVector(t.length);if(!i)throw Error("Unable to allocate new float vector on heap.");for(let s of t)this.l._addFloatVectorEntry(i,s);this.l._addFloatVectorToInputSidePacket(i,n)})}addIntVectorToInputSidePacket(t,e){Ie(this,e,n=>{var i=this.l._allocateIntVector(t.length);if(!i)throw Error("Unable to allocate new int vector on heap.");for(let s of t)this.l._addIntVectorEntry(i,s);this.l._addIntVectorToInputSidePacket(i,n)})}addUintVectorToInputSidePacket(t,e){Ie(this,e,n=>{var i=this.l._allocateUintVector(t.length);if(!i)throw Error("Unable to allocate new unsigned int vector on heap.");for(let s of t)this.l._addUintVectorEntry(i,s);this.l._addUintVectorToInputSidePacket(i,n)})}addStringVectorToInputSidePacket(t,e){Ie(this,e,n=>{var i=this.l._allocateStringVector(t.length);if(!i)throw Error("Unable to allocate new string vector on heap.");for(let s of t)Ie(this,s,r=>{this.l._addStringVectorEntry(i,r)});this.l._addStringVectorToInputSidePacket(i,n)})}attachBoolListener(t,e){Yi(this,t,e),Ie(this,t,n=>{this.l._attachBoolListener(n)})}attachBoolVectorListener(t,e){Zs(this,t,e),Ie(this,t,n=>{this.l._attachBoolVectorListener(n)})}attachIntListener(t,e){Yi(this,t,e),Ie(this,t,n=>{this.l._attachIntListener(n)})}attachIntVectorListener(t,e){Zs(this,t,e),Ie(this,t,n=>{this.l._attachIntVectorListener(n)})}attachUintListener(t,e){Yi(this,t,e),Ie(this,t,n=>{this.l._attachUintListener(n)})}attachUintVectorListener(t,e){Zs(this,t,e),Ie(this,t,n=>{this.l._attachUintVectorListener(n)})}attachDoubleListener(t,e){Yi(this,t,e),Ie(this,t,n=>{this.l._attachDoubleListener(n)})}attachDoubleVectorListener(t,e){Zs(this,t,e),Ie(this,t,n=>{this.l._attachDoubleVectorListener(n)})}attachFloatListener(t,e){Yi(this,t,e),Ie(this,t,n=>{this.l._attachFloatListener(n)})}attachFloatVectorListener(t,e){Zs(this,t,e),Ie(this,t,n=>{this.l._attachFloatVectorListener(n)})}attachStringListener(t,e){Yi(this,t,e),Ie(this,t,n=>{this.l._attachStringListener(n)})}attachStringVectorListener(t,e){Zs(this,t,e),Ie(this,t,n=>{this.l._attachStringVectorListener(n)})}attachProtoListener(t,e,n){Yi(this,t,e),Ie(this,t,i=>{this.l._attachProtoListener(i,n||!1)})}attachProtoVectorListener(t,e,n){Zs(this,t,e),Ie(this,t,i=>{this.l._attachProtoVectorListener(i,n||!1)})}attachAudioListener(t,e,n){this.l._attachAudioListener||console.warn('Attempting to use attachAudioListener without support for output audio. Is build dep ":gl_graph_runner_audio_out" missing?'),Yi(this,t,(i,s)=>{i=new Float32Array(i.buffer,i.byteOffset,i.length/4),e(i,s)}),Ie(this,t,i=>{this.l._attachAudioListener(i,n||!1)})}finishProcessing(){this.l._waitUntilIdle()}closeGraph(){this.l._closeGraph(),this.l.simpleListeners=void 0,this.l.emptyPacketListeners=void 0}},$1=async(t,e,n,i,s)=>{if(e&&await m_(e),!self.ModuleFactory)throw Error("ModuleFactory not set.");var r,a=!1,o=!1;try{let h=self.ModuleFactory.wasmHash;if(n&&(await m_(n),!self.ModuleFactory))throw Error("ModuleFactory not set.");let d=self.ModuleFactory;var l=self.Module;if(o=!0,self.ModuleFactory=void 0,a=!0,s&&s.crossOriginStorage!==void 0&&s.crossOriginStorage!==!1&&!s.instantiateWasm&&!l?.instantiateWasm){let p=s,_=typeof p.locateFile=="function"?v=>p.locateFile(v):void 0;(r=await(async function(v){var f=v.scope===!1?void 0:v.scope;if(f!==void 0&&G1()){if(v.wasmHash){var m=(function(A,b){var g=A?.split(/[?#]/)[0],w=g?.slice(g.lastIndexOf("/")+1),I=w&&/\.m?js$/.test(w)?w.replace(/\.m?js$/,".wasm"):"module.wasm";return b?b(I):A&&g!==void 0?(A=A.slice(g.length),w&&/\.m?js$/.test(w)?`${g.replace(/\.m?js$/,".wasm")}${A}`:`${g.slice(0,g.lastIndexOf("/")+1)}${I}${A}`):I})(v.La,v.locateFile);v=await H1(m,v.wasmHash,f,"Failed to fetch Wasm binary:");var S,T=await WebAssembly.compile(V1(v)),M=!1;return(v=new Promise((A,b)=>{S=b})).catch(()=>{}),{instantiateWasm:(A,b)=>{var g=T;return M||!g||(async()=>{try{let w=await WebAssembly.instantiate(g,A);M||b(w,g)}catch(w){M||S?.(w)}finally{T=S=void 0}})(),{}},Ea:v,cancel(){M=!0,T=S=void 0}}}console.warn("crossOriginStorage is enabled for Wasm fileset, but the Wasm loader script does not carry an embedded wasmHash. Loading Wasm without Cross-Origin Storage.")}})({scope:s.crossOriginStorage,wasmHash:h,La:e?.toString(),locateFile:_}))&&(s={...p,..._?{locateFile:_}:{},instantiateWasm:r.instantiateWasm})}l&&s&&(l.locateFile=s.locateFile,s.mainScriptUrlOrBlob&&(l.mainScriptUrlOrBlob=s.mainScriptUrlOrBlob),s.instantiateWasm&&(l.instantiateWasm=s.instantiateWasm));let u=d(l??s);var c=r?await Promise.race([u,r.Ea]):await u}finally{r?.cancel(),a||(self.ModuleFactory=void 0),(!o||l!==void 0&&self.Module===l)&&(self.Module=void 0)}return new t(c,i)};function q1(t){return class extends t{get ra(){return this.l}ha(){if(typeof this.ra._mediapipeLoggerGetEncodedApiKey=="function"){let e=this.ra._mediapipeLoggerGetEncodedApiKey();return this.ra._decodeBase64(e)}}}}function Y1(t){return class extends t{Ha(){this.l._registerModelResourcesGraphService()}}}var MA=q1(Y1(X1)),SA=class extends MA{};async function bA(t,e,n,i){return(function(s,r){r=r.runningMode??"";var a=s.h.ha();s.j=z1(s.D(),r,a)})(t=await $1(t,n.wasmLoaderPath,n.assetLoaderPath,e,{locateFile:s=>s.endsWith(".wasm")?n.wasmBinaryPath.toString():n.assetBinaryPath&&s.endsWith(".data")?n.assetBinaryPath.toString():s,...n.crossOriginStorage!==void 0?{crossOriginStorage:n.crossOriginStorage}:{}}),i),await t.C(i),t}async function kh(t,e,n,i){return bA(t,e,n,i)}function Ph(t,e,n){try{t.h.l.FS_unlink(`/${n}`)}catch{}t.h.l.FS_createDataFile("/",n,e,!0,!1,!0),Wf(t,`/${n}`)}function Wf(t,e){var n=dt(t.baseOptions,iu,1)||new iu;typeof e=="string"?(Xe(n,2,ws(e)),Xe(n,1)):e instanceof Uint8Array&&(Xe(n,1,uu(e,!1)),Xe(n,2)),De(t.baseOptions,0,1,n)}function __(t){try{let e=t.K.length;if(e===1)throw Error(t.K[0].message);if(e>1)throw Error("Encountered multiple errors: "+t.K.map(n=>n.message).join(", "))}finally{t.K=[]}}function Ce(t,e){t.H=Math.max(t.H,e)}function Op(t,e){t.F=new $n,oi(t.F,2,"PassThroughCalculator"),kt(t.F,"free_memory"),ut(t.F,"free_memory_unused_out"),jt(e,"free_memory"),Ci(e,t.F)}function au(t,e){kt(t.F,e),ut(t.F,e+"_unused_out")}function Bp(t){t.h.addBoolToStream(!0,"free_memory",t.H)}var ou=class{constructor(t){this.h=t,this.K=[],this.H=0,this.h.setAutoRenderToScreen(!1)}v(t,e=!0,n=!1,i=!1){if(t.baseOptions?.modelAssetBuffer&&t.baseOptions?.modelAssetPath)throw Error("Cannot set both baseOptions.modelAssetPath and baseOptions.modelAssetBuffer");var s=t.baseOptions?(function(r){var a=r.crossOriginStorage===!1?void 0:r.crossOriginStorage;if(r.modelAssetSha256!==void 0){if(typeof r.modelAssetSha256!="string"||r.modelAssetSha256.length===0)throw Error("baseOptions.modelAssetSha256 must be a non-empty string.");var o=r.modelAssetSha256.toLowerCase()}var l=!!r.modelAssetPath;if(r=!!r.modelAssetBuffer,o!==void 0&&!l)throw Error("baseOptions.modelAssetSha256 can only be set together with baseOptions.modelAssetPath.");if(a!==void 0){if(r)throw Error("baseOptions.crossOriginStorage cannot be used with baseOptions.modelAssetBuffer.");if(!l)throw Error("baseOptions.crossOriginStorage requires baseOptions.modelAssetPath and baseOptions.modelAssetSha256.");if(o===void 0)throw Error("baseOptions.crossOriginStorage with baseOptions.modelAssetPath requires baseOptions.modelAssetSha256.")}return{wa:o,scope:a}})(t.baseOptions):{};if(e){let r=t.baseOptions||{};if(!(dt(this.baseOptions,iu,1)?.h()||dt(this.baseOptions,iu,1)?.i()||t.baseOptions?.modelAssetBuffer||t.baseOptions?.modelAssetPath))throw Error("Either baseOptions.modelAssetPath or baseOptions.modelAssetBuffer must be set");(function(o,l,c=!1){var h=dt(o.baseOptions,nu,3);if(!h){var d=h=new nu,u=new jg;As(d,4,Es,u)}"delegate"in l&&(l.delegate==="GPU"?(l=h,d=new a1,As(l,2,Es,d)):(l=h,d=new jg,As(l,4,Es,d))),c&&(c=h.i(),l=h.h()||c?.h()===!0,c=new l1,l?De(c,0,9,l=new Ew):De(c,0,8,l=new Aw),As(h,6,Es,c)),De(o.baseOptions,0,3,h)})(this,r,i);let a=n?"model.litertlm":"model.dat";if(r.modelAssetPath)return s.scope!==void 0&&s.wa!==void 0?H1(r.modelAssetPath.toString(),s.wa,s.scope).then(o=>{Ph(this,o,a),this.o(),this.J()}):fetch(r.modelAssetPath.toString()).then(o=>{if(o.ok)return o.arrayBuffer();throw Error(`Failed to fetch model: ${r.modelAssetPath} (${o.status})`)}).then(o=>{Ph(this,new Uint8Array(o),a),this.o(),this.J()});if(r.modelAssetBuffer instanceof Uint8Array)n?Ph(this,r.modelAssetBuffer,a):Wf(this,r.modelAssetBuffer);else if(r.modelAssetBuffer)return(async function(o){for(var l=[],c=0;;){let{done:h,value:d}=await o.read();if(h)break;l.push(d),c+=d.length}if(l.length===0)return new Uint8Array(0);if(l.length===1)return l[0];o=new Uint8Array(c),c=0;for(let h of l)o.set(h,c),c+=h.length;return o})(r.modelAssetBuffer).then(o=>{n?Ph(this,o,a):Wf(this,o),this.o(),this.J()})}return this.o(),this.J(),Promise.resolve()}J(){}ga(){var t;if(this.h.ga(e=>{t=Rw(e)}),!t)throw Error("Failed to retrieve CalculatorGraphConfig");return t}setGraph(t,e){this.h.attachErrorListener((n,i)=>{this.K.push(Error(i))}),this.h.Ha(),this.h.setGraph(t,e),this.j?.ja(),this.F=void 0,this.H=0,__(this)}finishProcessing(t){this.h.finishProcessing(),__(this),this.j&&t!==void 0&&this.j.ma(t)}close(){this.F=void 0,this.j?.ia(),this.j?.close(),this.h.closeGraph()}};ou.prototype.close=ou.prototype.close;var wA=["shader-f16","subgroups"],AA=["maxBufferSize","maxStorageBufferBindingSize","maxStorageBuffersPerShaderStage","maxComputeWorkgroupStorageSize","maxTextureDimension2D"];async function EA(t){var e=typeof navigator<"u"?navigator.gpu:void 0;t=(function(i){i=[i];var s=globalThis.Module;return typeof s=="object"&&s!=null&&i.push(s),i})(t);var n=t[0].preinitializedWebGPUDevice;if(!n){if(!e)return!1;try{let i=await e.requestAdapter({powerPreference:"high-performance"});if(!i||(function(r){return!!r.isFallbackAdapter||(r=r.info,/swiftshader|llvmpipe|software|lavapipe/i.test(`${r?.vendor??""} ${r?.architecture??""} ${r?.description??""}`))})(i))return!1;e={};let s=i.limits;for(let r of AA){let a=s[r];typeof a=="number"&&(e[r]=a)}if(!(n=await i.requestDevice({requiredFeatures:wA.filter(r=>i.features.has(r)),requiredLimits:e})).adapterInfo&&i.info)try{Object.defineProperty(n,"adapterInfo",{value:i.info,writable:!0,configurable:!0})}catch{}}catch(i){return console.warn("WebGPU device initialization failed:",i),!1}}for(let i of t)i.preinitializedWebGPUDevice=n;return!0}function En(t,e){if(!t)throw Error(`Unable to obtain required WebGL resource: ${e}`);return t}var Xf=class{constructor(e,n,i,s){this.h=e,this.j=n,this.o=i,this.i=s}bind(){this.h.bindVertexArray(this.j)}close(){this.h.deleteVertexArray(this.j),this.h.deleteBuffer(this.o),this.h.deleteBuffer(this.i)}};function v_(t,e,n){var i=t.h;if(n=En(i.createShader(n),"Failed to create WebGL shader"),i.shaderSource(n,e),i.compileShader(n),!i.getShaderParameter(n,i.COMPILE_STATUS))throw Error(`Could not compile WebGL shader: ${i.getShaderInfoLog(n)}`);return i.attachShader(t.j,n),n}function x_(t,e){var n=t.h,i=En(n.createVertexArray(),"Failed to create vertex array");n.bindVertexArray(i);var s=En(n.createBuffer(),"Failed to create buffer");n.bindBuffer(n.ARRAY_BUFFER,s),n.enableVertexAttribArray(t.K),n.vertexAttribPointer(t.K,2,n.FLOAT,!1,0,0),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),n.STATIC_DRAW);var r=En(n.createBuffer(),"Failed to create buffer");return n.bindBuffer(n.ARRAY_BUFFER,r),n.enableVertexAttribArray(t.J),n.vertexAttribPointer(t.J,2,n.FLOAT,!1,0,0),n.bufferData(n.ARRAY_BUFFER,new Float32Array(e?[0,1,0,0,1,0,1,1]:[0,0,0,1,1,1,1,0]),n.STATIC_DRAW),n.bindBuffer(n.ARRAY_BUFFER,null),n.bindVertexArray(null),new Xf(n,i,s,r)}function kp(t,e){if(t.h){if(e!==t.h)throw Error("Cannot change GL context once initialized")}else t.h=e}function Ml(t,e,n,i){return kp(t,e),t.j||(t.o(),t.H()),n?(t.m||(t.m=x_(t,!0)),n=t.m):(t.F||(t.F=x_(t,!1)),n=t.F),e.useProgram(t.j),n.bind(),t.i(),t=i(),n.h.bindVertexArray(null),t}function er(t,e,n){return kp(t,e),t=En(e.createTexture(),"Failed to create texture"),e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,n??e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,n??e.LINEAR),e.bindTexture(e.TEXTURE_2D,null),t}function Pu(t,e,n){kp(t,e),t.D||(t.D=En(e.createFramebuffer(),"Failed to create framebuffe.")),e.bindFramebuffer(e.FRAMEBUFFER,t.D),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,n,0)}function zp(t){t.h?.bindFramebuffer(t.h.FRAMEBUFFER,null)}var Xr=class{A(){return`
  precision mediump float;
  varying vec2 vTex;
  uniform sampler2D inputTexture;
  void main() {
    gl_FragColor = texture2D(inputTexture, vTex);
  }
 `}o(){var t=this.h;if(this.j=En(t.createProgram(),"Failed to create WebGL program"),this.U=v_(this,`
  attribute vec2 aVertex;
  attribute vec2 aTex;
  varying vec2 vTex;
  void main(void) {
    gl_Position = vec4(aVertex, 0.0, 1.0);
    vTex = aTex;
  }`,t.VERTEX_SHADER),this.R=v_(this,this.A(),t.FRAGMENT_SHADER),t.linkProgram(this.j),!t.getProgramParameter(this.j,t.LINK_STATUS))throw Error(`Error during program linking: ${t.getProgramInfoLog(this.j)}`);this.K=t.getAttribLocation(this.j,"aVertex"),this.J=t.getAttribLocation(this.j,"aTex")}H(){}i(){}close(){if(this.j){let t=this.h;t.deleteProgram(this.j),t.deleteShader(this.U),t.deleteShader(this.R)}this.D&&this.h.deleteFramebuffer(this.D),this.F&&this.F.close(),this.m&&this.m.close()}},TA=class extends Xr{A(){return`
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
 `}H(){var t=this.h;t.activeTexture(t.TEXTURE1),this.u=er(this,t,t.LINEAR),t.activeTexture(t.TEXTURE2),this.v=er(this,t,t.NEAREST)}o(){super.o();var t=this.h;this.I=En(t.getUniformLocation(this.j,"backgroundTexture"),"Uniform location"),this.M=En(t.getUniformLocation(this.j,"colorMappingTexture"),"Uniform location"),this.L=En(t.getUniformLocation(this.j,"maskTexture"),"Uniform location")}i(){super.i();var t=this.h;t.uniform1i(this.L,0),t.uniform1i(this.I,1),t.uniform1i(this.M,2)}close(){this.u&&this.h.deleteTexture(this.u),this.v&&this.h.deleteTexture(this.v),super.close()}},RA=class extends Xr{A(){return`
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
 `}H(){var t=this.h;t.activeTexture(t.TEXTURE1),this.v=er(this,t),t.activeTexture(t.TEXTURE2),this.u=er(this,t)}o(){super.o();var t=this.h;this.L=En(t.getUniformLocation(this.j,"defaultTexture"),"Uniform location"),this.I=En(t.getUniformLocation(this.j,"overlayTexture"),"Uniform location"),this.G=En(t.getUniformLocation(this.j,"maskTexture"),"Uniform location")}i(){super.i();var t=this.h;t.uniform1i(this.G,0),t.uniform1i(this.L,1),t.uniform1i(this.I,2)}close(){this.v&&this.h.deleteTexture(this.v),this.u&&this.h.deleteTexture(this.u),super.close()}};function bs(t,e){switch(e){case 0:return t.h.find(n=>n instanceof Uint8Array);case 1:return t.h.find(n=>n instanceof Float32Array);case 2:return t.h.find(n=>typeof WebGLTexture<"u"&&n instanceof WebGLTexture);default:throw Error(`Type is not supported: ${e}`)}}function $f(t){var e=bs(t,1);if(!e){if(e=bs(t,0))e=new Float32Array(e).map(i=>i/255);else{e=new Float32Array(t.width*t.height);let i=Va(t);var n=Gp(t);if(Pu(n,i,j1(t)),"iPad Simulator;iPhone Simulator;iPod Simulator;iPad;iPhone;iPod".split(";").includes(navigator.platform)||navigator.userAgent.includes("Mac")&&"document"in self&&"ontouchend"in self.document){n=new Float32Array(t.width*t.height*4),i.readPixels(0,0,t.width,t.height,i.RGBA,i.FLOAT,n);for(let s=0,r=0;s<e.length;++s,r+=4)e[s]=n[r]}else i.readPixels(0,0,t.width,t.height,i.RED,i.FLOAT,e)}t.h.push(e)}return e}function j1(t){var e=bs(t,2);if(!e){let n=Va(t);e=K1(t);let i=$f(t),s=J1(t);n.texImage2D(n.TEXTURE_2D,0,s,t.width,t.height,0,n.RED,n.FLOAT,i),qf(t)}return e}function Va(t){if(!t.canvas)throw Error("Conversion to different image formats require that a canvas is passed when initializing the image.");return t.i||(t.i=En(t.canvas.getContext("webgl2"),"You cannot use a canvas that is already bound to a different type of rendering context.")),t.i}function J1(t){if(t=Va(t),!Lh)if(t.getExtension("EXT_color_buffer_float")&&t.getExtension("OES_texture_float_linear")&&t.getExtension("EXT_float_blend"))Lh=t.R32F;else{if(!t.getExtension("EXT_color_buffer_half_float"))throw Error("GPU does not fully support 4-channel float32 or float16 formats");Lh=t.R16F}return Lh}function Gp(t){return t.o||(t.o=new Xr),t.o}function K1(t){var e=Va(t);e.viewport(0,0,t.width,t.height),e.activeTexture(e.TEXTURE0);var n=bs(t,2);return n||(n=er(Gp(t),e,t.v?e.LINEAR:e.NEAREST),t.h.push(n),t.m=!0),e.bindTexture(e.TEXTURE_2D,n),n}function qf(t){t.i.bindTexture(t.i.TEXTURE_2D,null)}var Lh,$t=class{constructor(t,e,n,i,s,r,a){this.h=t,this.v=e,this.m=n,this.canvas=i,this.o=s,this.width=r,this.height=a,this.m&&--y_===0&&console.error("You seem to be creating MPMask instances without invoking .close(). This leaks resources.")}J(){return!!bs(this,0)}H(){return!!bs(this,1)}D(){return!!bs(this,2)}A(){return(e=bs(t=this,0))||(e=$f(t),e=new Uint8Array(e.map(n=>Math.round(255*n))),t.h.push(e)),e;var t,e}u(){return $f(this)}j(){return j1(this)}F(){var t=[];for(let e of this.h){let n;if(e instanceof Uint8Array)n=new Uint8Array(e);else if(e instanceof Float32Array)n=new Float32Array(e);else{if(!(e instanceof WebGLTexture))throw Error(`Type is not supported: ${e}`);{let i=Va(this),s=Gp(this);i.activeTexture(i.TEXTURE1),n=er(s,i,this.v?i.LINEAR:i.NEAREST),i.bindTexture(i.TEXTURE_2D,n);let r=J1(this);i.texImage2D(i.TEXTURE_2D,0,r,this.width,this.height,0,i.RED,i.FLOAT,null),i.bindTexture(i.TEXTURE_2D,null),Pu(s,i,n),Ml(s,i,!1,()=>{K1(this),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),i.drawArrays(i.TRIANGLE_FAN,0,4),qf(this)}),zp(s),qf(this)}}t.push(n)}return new $t(t,this.v,this.D(),this.canvas,this.o,this.width,this.height)}close(){this.m&&Va(this).deleteTexture(bs(this,2)),y_=-1}};$t.prototype.close=$t.prototype.close,$t.prototype.clone=$t.prototype.F,$t.prototype.getAsWebGLTexture=$t.prototype.j,$t.prototype.getAsFloat32Array=$t.prototype.u,$t.prototype.getAsUint8Array=$t.prototype.A,$t.prototype.hasWebGLTexture=$t.prototype.D,$t.prototype.hasFloat32Array=$t.prototype.H,$t.prototype.hasUint8Array=$t.prototype.J;var y_=250,CA={color:"white",lineWidth:4,radius:6};function Sf(t){return{...CA,fillColor:(t=t||{}).color,...t}}function ys(t,e){return t instanceof Function?t(e):t}function M_(t,e,n){return Math.max(Math.min(e,n),Math.min(Math.max(e,n),t))}function el(t){if(!t.i)throw Error("CPU rendering requested but CanvasRenderingContext2D not provided.");return t.i}function dl(t){if(!t.v)throw Error("GPU rendering requested but WebGL2RenderingContext not provided.");return t.v}function S_(t,e,n){if(e.D())n(e.j());else{let i=e.H()?e.u():e.A();t.o=t.o??new Xr;let s=dl(t);n((t=new $t([i],e.v,!1,s.canvas,t.o,e.width,e.height)).j()),t.close()}}function b_(t,e,n,i){var s=(function(o){return o.h||(o.h=new TA),o.h})(t),r=dl(t),a=Array.isArray(n)?new ImageData(new Uint8ClampedArray(n),1,1):n;Ml(s,r,!0,()=>{(function(l,c,h,d){var u=l.h;if(u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,c),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,l.u),u.texImage2D(u.TEXTURE_2D,0,u.RGBA,u.RGBA,u.UNSIGNED_BYTE,h),l.G&&(function(p,_){if(p!==_)return!1;p=p.entries(),_=_.entries();for(let[v,f]of p){p=v;let m=f,S=_.next();if(S.done)return!1;let[T,M]=S.value;if(p!==T||m[0]!==M[0]||m[1]!==M[1]||m[2]!==M[2]||m[3]!==M[3])return!1}return!!_.next().done})(l.G,d))u.activeTexture(u.TEXTURE2),u.bindTexture(u.TEXTURE_2D,l.v);else{l.G=d;let p=Array(1024).fill(0);d.forEach((_,v)=>{if(_.length!==4)throw Error(`Color at index ${v} is not a four-channel value.`);p[4*v]=_[0],p[4*v+1]=_[1],p[4*v+2]=_[2],p[4*v+3]=_[3]}),u.activeTexture(u.TEXTURE2),u.bindTexture(u.TEXTURE_2D,l.v),u.texImage2D(u.TEXTURE_2D,0,u.RGBA,256,1,0,u.RGBA,u.UNSIGNED_BYTE,new Uint8Array(p))}})(s,e,a,i),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),r.drawArrays(r.TRIANGLE_FAN,0,4);var o=s.h;o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,null),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,null),o.activeTexture(o.TEXTURE2),o.bindTexture(o.TEXTURE_2D,null)})}function w_(t,e,n,i){var s=dl(t),r=(function(l){return l.j||(l.j=new RA),l.j})(t),a=Array.isArray(n)?new ImageData(new Uint8ClampedArray(n),1,1):n,o=Array.isArray(i)?new ImageData(new Uint8ClampedArray(i),1,1):i;Ml(r,s,!0,()=>{var l=r.h;l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,e),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,r.v),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,a),l.activeTexture(l.TEXTURE2),l.bindTexture(l.TEXTURE_2D,r.u),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,o),s.clearColor(0,0,0,0),s.clear(s.COLOR_BUFFER_BIT),s.drawArrays(s.TRIANGLE_FAN,0,4),s.bindTexture(s.TEXTURE_2D,null),(l=r.h).activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,null),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,null),l.activeTexture(l.TEXTURE2),l.bindTexture(l.TEXTURE_2D,null)})}var Ln=class{constructor(t,e){typeof CanvasRenderingContext2D<"u"&&t instanceof CanvasRenderingContext2D||t instanceof OffscreenCanvasRenderingContext2D?(this.i=t,this.v=e):this.v=t}A(t,e){if(t){var n=el(this);e=Sf(e),n.save();var i=n.canvas,s=0;for(let r of t)n.fillStyle=ys(e.fillColor,{index:s,from:r}),n.strokeStyle=ys(e.color,{index:s,from:r}),n.lineWidth=ys(e.lineWidth,{index:s,from:r}),(t=new Path2D).arc(r.x*i.width,r.y*i.height,ys(e.radius,{index:s,from:r}),0,2*Math.PI),n.fill(t),n.stroke(t),++s;n.restore()}}u(t,e,n){if(t&&e){var i=el(this);n=Sf(n),i.save();var s=i.canvas,r=0;for(let a of e){i.beginPath(),e=t[a.start];let o=t[a.end];e&&o&&(i.strokeStyle=ys(n.color,{index:r,from:e,to:o}),i.lineWidth=ys(n.lineWidth,{index:r,from:e,to:o}),i.moveTo(e.x*s.width,e.y*s.height),i.lineTo(o.x*s.width,o.y*s.height)),++r,i.stroke()}i.restore()}}D(t,e){var n=el(this);e=Sf(e),n.save(),n.beginPath(),n.lineWidth=ys(e.lineWidth,{}),n.strokeStyle=ys(e.color,{}),n.fillStyle=ys(e.fillColor,{}),n.moveTo(t.originX,t.originY),n.lineTo(t.originX+t.width,t.originY),n.lineTo(t.originX+t.width,t.originY+t.height),n.lineTo(t.originX,t.originY+t.height),n.lineTo(t.originX,t.originY),n.stroke(),n.fill(),n.restore()}m(t,e,n=[0,0,0,255]){this.i?(function(i,s,r,a){var o=dl(i);S_(i,s,l=>{b_(i,l,r,a),(l=el(i)).drawImage(o.canvas,0,0,l.canvas.width,l.canvas.height)})})(this,t,n,e):b_(this,t.j(),n,e)}F(t,e,n){this.i?(function(i,s,r,a){var o=dl(i);S_(i,s,l=>{w_(i,l,r,a),(l=el(i)).drawImage(o.canvas,0,0,l.canvas.width,l.canvas.height)})})(this,t,e,n):w_(this,t.j(),e,n)}close(){this.h?.close(),this.h=void 0,this.j?.close(),this.j=void 0,this.o?.close(),this.o=void 0}};function ji(t,e){switch(e){case 0:return t.h.find(n=>n instanceof ImageData);case 1:return t.h.find(n=>typeof ImageBitmap<"u"&&n instanceof ImageBitmap);case 2:return t.h.find(n=>typeof WebGLTexture<"u"&&n instanceof WebGLTexture);default:throw Error(`Type is not supported: ${e}`)}}function Z1(t){var e=ji(t,0);if(!e){e=Ha(t);let n=Lu(t),i=new Uint8Array(t.width*t.height*4);Pu(n,e,zh(t)),e.readPixels(0,0,t.width,t.height,e.RGBA,e.UNSIGNED_BYTE,i),zp(n),e=new ImageData(new Uint8ClampedArray(i.buffer),t.width,t.height),t.h.push(e)}return e}function zh(t){var e=ji(t,2);if(!e){let n=Ha(t);e=Gh(t);let i=ji(t,1)||Z1(t);n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,i),sl(t)}return e}function Ha(t){if(!t.canvas)throw Error("Conversion to different image formats require that a canvas is passed when initializing the image.");return t.j||(t.j=En(t.canvas.getContext("webgl2"),"You cannot use a canvas that is already bound to a different type of rendering context.")),t.j}function Lu(t){return t.i||(t.i=new Xr),t.i}function Gh(t){var e=Ha(t);e.viewport(0,0,t.width,t.height),e.activeTexture(e.TEXTURE0);var n=ji(t,2);return n||(n=er(Lu(t),e),t.h.push(n),t.o=!0),e.bindTexture(e.TEXTURE_2D,n),n}function sl(t){t.j.bindTexture(t.j.TEXTURE_2D,null)}function A_(t){var e=Ha(t);return Ml(Lu(t),e,!0,()=>(function(n,i){var s=n.canvas;if(s.width===n.width&&s.height===n.height)return i();var r=s.width,a=s.height;return s.width=n.width,s.height=n.height,n=i(),s.width=r,s.height=a,n})(t,()=>{if(e.bindFramebuffer(e.FRAMEBUFFER,null),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLE_FAN,0,4),!(t.canvas instanceof OffscreenCanvas))throw Error("Conversion to ImageBitmap requires that the MediaPipe Tasks is initialized with an OffscreenCanvas");return t.canvas.transferToImageBitmap()}))}Ln.prototype.close=Ln.prototype.close,Ln.prototype.drawConfidenceMask=Ln.prototype.F,Ln.prototype.drawCategoryMask=Ln.prototype.m,Ln.prototype.drawBoundingBox=Ln.prototype.D,Ln.prototype.drawConnectors=Ln.prototype.u,Ln.prototype.drawLandmarks=Ln.prototype.A,Ln.lerp=function(t,e,n,i,s){return M_(i*(1-(t-e)/(n-e))+s*(1-(n-t)/(n-e)),i,s)},Ln.clamp=M_;var ln=class{constructor(t,e,n,i,s,r,a){this.h=t,this.v=e,this.o=n,this.canvas=i,this.i=s,this.width=r,this.height=a,(this.v||this.o)&&--E_===0&&console.error("You seem to be creating MPImage instances without invoking .close(). This leaks resources.")}J(){return!!ji(this,0)}m(){return!!ji(this,1)}D(){return!!ji(this,2)}H(){return Z1(this)}A(){var t=ji(this,1);return t||(zh(this),Gh(this),t=A_(this),sl(this),this.h.push(t),this.v=!0),t}u(){return zh(this)}F(){var t=[];for(let e of this.h){let n;if(e instanceof ImageData)n=new ImageData(e.data,this.width,this.height);else if(e instanceof WebGLTexture){let i=Ha(this),s=Lu(this);i.activeTexture(i.TEXTURE1),n=er(s,i),i.bindTexture(i.TEXTURE_2D,n),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,this.width,this.height,0,i.RGBA,i.UNSIGNED_BYTE,null),i.bindTexture(i.TEXTURE_2D,null),Pu(s,i,n),Ml(s,i,!1,()=>{Gh(this),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),i.drawArrays(i.TRIANGLE_FAN,0,4),sl(this)}),zp(s),sl(this)}else{if(!(e instanceof ImageBitmap))throw Error(`Type is not supported: ${e}`);zh(this),Gh(this),n=A_(this),sl(this)}t.push(n)}return new ln(t,this.m(),this.D(),this.canvas,this.i,this.width,this.height)}close(){this.v&&ji(this,1).close(),this.o&&Ha(this).deleteTexture(ji(this,2)),E_=-1}};ln.prototype.close=ln.prototype.close,ln.prototype.clone=ln.prototype.F,ln.prototype.getAsWebGLTexture=ln.prototype.u,ln.prototype.getAsImageBitmap=ln.prototype.A,ln.prototype.getAsImageData=ln.prototype.H,ln.prototype.hasWebGLTexture=ln.prototype.D,ln.prototype.hasImageBitmap=ln.prototype.m,ln.prototype.hasImageData=ln.prototype.J;var E_=250;function Ii(...t){return t.map(([e,n])=>({start:e,end:n}))}var T_,IA=Y1((T_=q1(X1),class extends T_{get qa(){return this.l}Ba(t,e,n){Ie(this,e,i=>{var[s,r]=W1(this,t,i);this.qa._addBoundTextureAsImageToStream(i,s,r,n)})}sa(t,e){Yi(this,t,e),Ie(this,t,n=>{this.qa._attachImageListener(n)})}ta(t,e){Zs(this,t,e),Ie(this,t,n=>{this.qa._attachImageVectorListener(n)})}})),ts=class extends IA{};async function Vp(t,e,n){return kh(t,n.canvas??(Fp()?void 0:document.createElement("canvas")),e,n)}async function ns(t,e,n){var{O:i,value:s}=await Na(e,n,()=>Dr());return Vp(t,i,s)}async function is(t,e,n){var{O:i,value:s}=await Na(e,n,()=>Dr());return Vp(t,i,{baseOptions:{modelAssetBuffer:s}})}async function ss(t,e,n){var{O:i,value:s}=await Na(e,n,()=>Dr());return Vp(t,i,{baseOptions:{modelAssetPath:s}})}function Q1(t,e,n,i){if(t.j&&i!==void 0){var s=dt(t.baseOptions,nu,3);s?.h()||s?.i()?.h()?t.j.la(i):t.j.ka(i)}if(t.ca){if(s=new _1,n?.regionOfInterest){if(!t.Aa)throw Error("This task doesn't support region-of-interest.");let r=n.regionOfInterest;if(r.left>=r.right||r.top>=r.bottom)throw Error("Expected RectF with left < right and top < bottom.");if(r.left<0||r.top<0||r.right>1||r.bottom>1)throw Error("Expected RectF values to be in [0,1].");Pe(s,1,(r.left+r.right)/2),Pe(s,2,(r.top+r.bottom)/2),Pe(s,4,r.right-r.left),Pe(s,3,r.bottom-r.top)}else Pe(s,1,.5),Pe(s,2,.5),Pe(s,4,1),Pe(s,3,1);if(n?.rotationDegrees){if(n?.rotationDegrees%90!=0)throw Error("Expected rotation to be a multiple of 90°.");if(Pe(s,5,-Math.PI*n.rotationDegrees/180),n?.rotationDegrees%180!=0){let[r,a]=Up(e);n=wn(s,4)*r/a,Pe(s,4,wn(s,3)*a/r),Pe(s,3,n)}}t.h.addProtoToStream(s.h(),"mediapipe.NormalizedRect",t.ca,i)}t.h.Ba(e,t.za,i??performance.now()),t.finishProcessing(i)}function rs(t,e,n){if(t.L)throw Error("Task is not initialized with image mode. 'runningMode' must be set to 'IMAGE'.");Q1(t,e,n,t.H+1)}function as(t,e,n,i){if(!t.L)throw Error("Task is not initialized with video mode. 'runningMode' must be set to 'VIDEO'.");Q1(t,e,n,i)}function lu(t,e,n,i){var s=e.data,r=e.width,a=r*(e=e.height);if((s instanceof Uint8Array||s instanceof Float32Array)&&s.length!==a)throw Error("Unsupported channel count: "+s.length/a);return t=new $t([s],n,!1,t.h.l.canvas,t.U,r,e),i?t.F():t}var li=class extends ou{constructor(t,e,n,i){super(t),this.h=t,this.za=e,this.ca=n,this.Aa=i,this.U=new Xr,this.L=!1}v(t,e=!0,n=!1,i=!1){if("runningMode"in t&&(this.L=!!t.runningMode&&t.runningMode!=="IMAGE",Xe(this.baseOptions,2,Hh(this.L))),t.canvas!==void 0&&this.h.l.canvas!==t.canvas)throw Error("You must create a new task to reset the canvas.");return super.v(t,e,n,i)}close(){this.U.close(),super.close()}};li.prototype.close=li.prototype.close;var ii=class extends li{constructor(t,e){super(new ts(t,e),"image_in","norm_rect_in",!1),this.m={detections:[]},De(t=this.i=new Iu,0,1,e=new zt),Pe(this.i,2,.5),Pe(this.i,3,.3)}D(){return"FaceDetector"}get baseOptions(){return dt(this.i,zt,1)}set baseOptions(t){De(this.i,0,1,t)}C(t){return"minDetectionConfidence"in t&&Pe(this.i,2,t.minDetectionConfidence??.5),"minSuppressionThreshold"in t&&Pe(this.i,3,t.minSuppressionThreshold??.3),this.v(t)}u(t,e){return this.m={detections:[]},rs(this,t,e),this.m}A(t,e,n){return this.m={detections:[]},as(this,t,n,e),this.m}o(){var t=new hi;jt(t,"image_in"),jt(t,"norm_rect_in"),vt(t,"detections");var e=new Ri;Ps(e,Ww,this.i);var n=new $n;oi(n,2,"mediapipe.tasks.vision.face_detector.FaceDetectorGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect_in"),ut(n,"DETECTIONS:detections"),n.C(e),Ci(t,n),this.h.attachProtoVectorListener("detections",(i,s)=>{for(let r of i)i=g1(r),this.m.detections.push(O1(i));Ce(this,s)}),this.h.attachEmptyPacketListener("detections",i=>{Ce(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};ii.prototype.detectForVideo=ii.prototype.A,ii.prototype.detect=ii.prototype.u,ii.prototype.setOptions=ii.prototype.C,ii.createFromModelPath=function(t,e){return ss(ii,t,e)},ii.createFromModelBuffer=function(t,e){return is(ii,t,e)},ii.createFromOptions=function(t,e){return ns(ii,t,e)};var Hp=Ii([61,146],[146,91],[91,181],[181,84],[84,17],[17,314],[314,405],[405,321],[321,375],[375,291],[61,185],[185,40],[40,39],[39,37],[37,0],[0,267],[267,269],[269,270],[270,409],[409,291],[78,95],[95,88],[88,178],[178,87],[87,14],[14,317],[317,402],[402,318],[318,324],[324,308],[78,191],[191,80],[80,81],[81,82],[82,13],[13,312],[312,311],[311,310],[310,415],[415,308]),Wp=Ii([263,249],[249,390],[390,373],[373,374],[374,380],[380,381],[381,382],[382,362],[263,466],[466,388],[388,387],[387,386],[386,385],[385,384],[384,398],[398,362]),Xp=Ii([276,283],[283,282],[282,295],[295,285],[300,293],[293,334],[334,296],[296,336]),ex=Ii([474,475],[475,476],[476,477],[477,474]),$p=Ii([33,7],[7,163],[163,144],[144,145],[145,153],[153,154],[154,155],[155,133],[33,246],[246,161],[161,160],[160,159],[159,158],[158,157],[157,173],[173,133]),qp=Ii([46,53],[53,52],[52,65],[65,55],[70,63],[63,105],[105,66],[66,107]),tx=Ii([469,470],[470,471],[471,472],[472,469]),Yp=Ii([10,338],[338,297],[297,332],[332,284],[284,251],[251,389],[389,356],[356,454],[454,323],[323,361],[361,288],[288,397],[397,365],[365,379],[379,378],[378,400],[400,377],[377,152],[152,148],[148,176],[176,149],[149,150],[150,136],[136,172],[172,58],[58,132],[132,93],[93,234],[234,127],[127,162],[162,21],[21,54],[54,103],[103,67],[67,109],[109,10]),nx=[...Hp,...Wp,...Xp,...$p,...qp,...Yp],ix=Ii([127,34],[34,139],[139,127],[11,0],[0,37],[37,11],[232,231],[231,120],[120,232],[72,37],[37,39],[39,72],[128,121],[121,47],[47,128],[232,121],[121,128],[128,232],[104,69],[69,67],[67,104],[175,171],[171,148],[148,175],[118,50],[50,101],[101,118],[73,39],[39,40],[40,73],[9,151],[151,108],[108,9],[48,115],[115,131],[131,48],[194,204],[204,211],[211,194],[74,40],[40,185],[185,74],[80,42],[42,183],[183,80],[40,92],[92,186],[186,40],[230,229],[229,118],[118,230],[202,212],[212,214],[214,202],[83,18],[18,17],[17,83],[76,61],[61,146],[146,76],[160,29],[29,30],[30,160],[56,157],[157,173],[173,56],[106,204],[204,194],[194,106],[135,214],[214,192],[192,135],[203,165],[165,98],[98,203],[21,71],[71,68],[68,21],[51,45],[45,4],[4,51],[144,24],[24,23],[23,144],[77,146],[146,91],[91,77],[205,50],[50,187],[187,205],[201,200],[200,18],[18,201],[91,106],[106,182],[182,91],[90,91],[91,181],[181,90],[85,84],[84,17],[17,85],[206,203],[203,36],[36,206],[148,171],[171,140],[140,148],[92,40],[40,39],[39,92],[193,189],[189,244],[244,193],[159,158],[158,28],[28,159],[247,246],[246,161],[161,247],[236,3],[3,196],[196,236],[54,68],[68,104],[104,54],[193,168],[168,8],[8,193],[117,228],[228,31],[31,117],[189,193],[193,55],[55,189],[98,97],[97,99],[99,98],[126,47],[47,100],[100,126],[166,79],[79,218],[218,166],[155,154],[154,26],[26,155],[209,49],[49,131],[131,209],[135,136],[136,150],[150,135],[47,126],[126,217],[217,47],[223,52],[52,53],[53,223],[45,51],[51,134],[134,45],[211,170],[170,140],[140,211],[67,69],[69,108],[108,67],[43,106],[106,91],[91,43],[230,119],[119,120],[120,230],[226,130],[130,247],[247,226],[63,53],[53,52],[52,63],[238,20],[20,242],[242,238],[46,70],[70,156],[156,46],[78,62],[62,96],[96,78],[46,53],[53,63],[63,46],[143,34],[34,227],[227,143],[123,117],[117,111],[111,123],[44,125],[125,19],[19,44],[236,134],[134,51],[51,236],[216,206],[206,205],[205,216],[154,153],[153,22],[22,154],[39,37],[37,167],[167,39],[200,201],[201,208],[208,200],[36,142],[142,100],[100,36],[57,212],[212,202],[202,57],[20,60],[60,99],[99,20],[28,158],[158,157],[157,28],[35,226],[226,113],[113,35],[160,159],[159,27],[27,160],[204,202],[202,210],[210,204],[113,225],[225,46],[46,113],[43,202],[202,204],[204,43],[62,76],[76,77],[77,62],[137,123],[123,116],[116,137],[41,38],[38,72],[72,41],[203,129],[129,142],[142,203],[64,98],[98,240],[240,64],[49,102],[102,64],[64,49],[41,73],[73,74],[74,41],[212,216],[216,207],[207,212],[42,74],[74,184],[184,42],[169,170],[170,211],[211,169],[170,149],[149,176],[176,170],[105,66],[66,69],[69,105],[122,6],[6,168],[168,122],[123,147],[147,187],[187,123],[96,77],[77,90],[90,96],[65,55],[55,107],[107,65],[89,90],[90,180],[180,89],[101,100],[100,120],[120,101],[63,105],[105,104],[104,63],[93,137],[137,227],[227,93],[15,86],[86,85],[85,15],[129,102],[102,49],[49,129],[14,87],[87,86],[86,14],[55,8],[8,9],[9,55],[100,47],[47,121],[121,100],[145,23],[23,22],[22,145],[88,89],[89,179],[179,88],[6,122],[122,196],[196,6],[88,95],[95,96],[96,88],[138,172],[172,136],[136,138],[215,58],[58,172],[172,215],[115,48],[48,219],[219,115],[42,80],[80,81],[81,42],[195,3],[3,51],[51,195],[43,146],[146,61],[61,43],[171,175],[175,199],[199,171],[81,82],[82,38],[38,81],[53,46],[46,225],[225,53],[144,163],[163,110],[110,144],[52,65],[65,66],[66,52],[229,228],[228,117],[117,229],[34,127],[127,234],[234,34],[107,108],[108,69],[69,107],[109,108],[108,151],[151,109],[48,64],[64,235],[235,48],[62,78],[78,191],[191,62],[129,209],[209,126],[126,129],[111,35],[35,143],[143,111],[117,123],[123,50],[50,117],[222,65],[65,52],[52,222],[19,125],[125,141],[141,19],[221,55],[55,65],[65,221],[3,195],[195,197],[197,3],[25,7],[7,33],[33,25],[220,237],[237,44],[44,220],[70,71],[71,139],[139,70],[122,193],[193,245],[245,122],[247,130],[130,33],[33,247],[71,21],[21,162],[162,71],[170,169],[169,150],[150,170],[188,174],[174,196],[196,188],[216,186],[186,92],[92,216],[2,97],[97,167],[167,2],[141,125],[125,241],[241,141],[164,167],[167,37],[37,164],[72,38],[38,12],[12,72],[38,82],[82,13],[13,38],[63,68],[68,71],[71,63],[226,35],[35,111],[111,226],[101,50],[50,205],[205,101],[206,92],[92,165],[165,206],[209,198],[198,217],[217,209],[165,167],[167,97],[97,165],[220,115],[115,218],[218,220],[133,112],[112,243],[243,133],[239,238],[238,241],[241,239],[214,135],[135,169],[169,214],[190,173],[173,133],[133,190],[171,208],[208,32],[32,171],[125,44],[44,237],[237,125],[86,87],[87,178],[178,86],[85,86],[86,179],[179,85],[84,85],[85,180],[180,84],[83,84],[84,181],[181,83],[201,83],[83,182],[182,201],[137,93],[93,132],[132,137],[76,62],[62,183],[183,76],[61,76],[76,184],[184,61],[57,61],[61,185],[185,57],[212,57],[57,186],[186,212],[214,207],[207,187],[187,214],[34,143],[143,156],[156,34],[79,239],[239,237],[237,79],[123,137],[137,177],[177,123],[44,1],[1,4],[4,44],[201,194],[194,32],[32,201],[64,102],[102,129],[129,64],[213,215],[215,138],[138,213],[59,166],[166,219],[219,59],[242,99],[99,97],[97,242],[2,94],[94,141],[141,2],[75,59],[59,235],[235,75],[24,110],[110,228],[228,24],[25,130],[130,226],[226,25],[23,24],[24,229],[229,23],[22,23],[23,230],[230,22],[26,22],[22,231],[231,26],[112,26],[26,232],[232,112],[189,190],[190,243],[243,189],[221,56],[56,190],[190,221],[28,56],[56,221],[221,28],[27,28],[28,222],[222,27],[29,27],[27,223],[223,29],[30,29],[29,224],[224,30],[247,30],[30,225],[225,247],[238,79],[79,20],[20,238],[166,59],[59,75],[75,166],[60,75],[75,240],[240,60],[147,177],[177,215],[215,147],[20,79],[79,166],[166,20],[187,147],[147,213],[213,187],[112,233],[233,244],[244,112],[233,128],[128,245],[245,233],[128,114],[114,188],[188,128],[114,217],[217,174],[174,114],[131,115],[115,220],[220,131],[217,198],[198,236],[236,217],[198,131],[131,134],[134,198],[177,132],[132,58],[58,177],[143,35],[35,124],[124,143],[110,163],[163,7],[7,110],[228,110],[110,25],[25,228],[356,389],[389,368],[368,356],[11,302],[302,267],[267,11],[452,350],[350,349],[349,452],[302,303],[303,269],[269,302],[357,343],[343,277],[277,357],[452,453],[453,357],[357,452],[333,332],[332,297],[297,333],[175,152],[152,377],[377,175],[347,348],[348,330],[330,347],[303,304],[304,270],[270,303],[9,336],[336,337],[337,9],[278,279],[279,360],[360,278],[418,262],[262,431],[431,418],[304,408],[408,409],[409,304],[310,415],[415,407],[407,310],[270,409],[409,410],[410,270],[450,348],[348,347],[347,450],[422,430],[430,434],[434,422],[313,314],[314,17],[17,313],[306,307],[307,375],[375,306],[387,388],[388,260],[260,387],[286,414],[414,398],[398,286],[335,406],[406,418],[418,335],[364,367],[367,416],[416,364],[423,358],[358,327],[327,423],[251,284],[284,298],[298,251],[281,5],[5,4],[4,281],[373,374],[374,253],[253,373],[307,320],[320,321],[321,307],[425,427],[427,411],[411,425],[421,313],[313,18],[18,421],[321,405],[405,406],[406,321],[320,404],[404,405],[405,320],[315,16],[16,17],[17,315],[426,425],[425,266],[266,426],[377,400],[400,369],[369,377],[322,391],[391,269],[269,322],[417,465],[465,464],[464,417],[386,257],[257,258],[258,386],[466,260],[260,388],[388,466],[456,399],[399,419],[419,456],[284,332],[332,333],[333,284],[417,285],[285,8],[8,417],[346,340],[340,261],[261,346],[413,441],[441,285],[285,413],[327,460],[460,328],[328,327],[355,371],[371,329],[329,355],[392,439],[439,438],[438,392],[382,341],[341,256],[256,382],[429,420],[420,360],[360,429],[364,394],[394,379],[379,364],[277,343],[343,437],[437,277],[443,444],[444,283],[283,443],[275,440],[440,363],[363,275],[431,262],[262,369],[369,431],[297,338],[338,337],[337,297],[273,375],[375,321],[321,273],[450,451],[451,349],[349,450],[446,342],[342,467],[467,446],[293,334],[334,282],[282,293],[458,461],[461,462],[462,458],[276,353],[353,383],[383,276],[308,324],[324,325],[325,308],[276,300],[300,293],[293,276],[372,345],[345,447],[447,372],[352,345],[345,340],[340,352],[274,1],[1,19],[19,274],[456,248],[248,281],[281,456],[436,427],[427,425],[425,436],[381,256],[256,252],[252,381],[269,391],[391,393],[393,269],[200,199],[199,428],[428,200],[266,330],[330,329],[329,266],[287,273],[273,422],[422,287],[250,462],[462,328],[328,250],[258,286],[286,384],[384,258],[265,353],[353,342],[342,265],[387,259],[259,257],[257,387],[424,431],[431,430],[430,424],[342,353],[353,276],[276,342],[273,335],[335,424],[424,273],[292,325],[325,307],[307,292],[366,447],[447,345],[345,366],[271,303],[303,302],[302,271],[423,266],[266,371],[371,423],[294,455],[455,460],[460,294],[279,278],[278,294],[294,279],[271,272],[272,304],[304,271],[432,434],[434,427],[427,432],[272,407],[407,408],[408,272],[394,430],[430,431],[431,394],[395,369],[369,400],[400,395],[334,333],[333,299],[299,334],[351,417],[417,168],[168,351],[352,280],[280,411],[411,352],[325,319],[319,320],[320,325],[295,296],[296,336],[336,295],[319,403],[403,404],[404,319],[330,348],[348,349],[349,330],[293,298],[298,333],[333,293],[323,454],[454,447],[447,323],[15,16],[16,315],[315,15],[358,429],[429,279],[279,358],[14,15],[15,316],[316,14],[285,336],[336,9],[9,285],[329,349],[349,350],[350,329],[374,380],[380,252],[252,374],[318,402],[402,403],[403,318],[6,197],[197,419],[419,6],[318,319],[319,325],[325,318],[367,364],[364,365],[365,367],[435,367],[367,397],[397,435],[344,438],[438,439],[439,344],[272,271],[271,311],[311,272],[195,5],[5,281],[281,195],[273,287],[287,291],[291,273],[396,428],[428,199],[199,396],[311,271],[271,268],[268,311],[283,444],[444,445],[445,283],[373,254],[254,339],[339,373],[282,334],[334,296],[296,282],[449,347],[347,346],[346,449],[264,447],[447,454],[454,264],[336,296],[296,299],[299,336],[338,10],[10,151],[151,338],[278,439],[439,455],[455,278],[292,407],[407,415],[415,292],[358,371],[371,355],[355,358],[340,345],[345,372],[372,340],[346,347],[347,280],[280,346],[442,443],[443,282],[282,442],[19,94],[94,370],[370,19],[441,442],[442,295],[295,441],[248,419],[419,197],[197,248],[263,255],[255,359],[359,263],[440,275],[275,274],[274,440],[300,383],[383,368],[368,300],[351,412],[412,465],[465,351],[263,467],[467,466],[466,263],[301,368],[368,389],[389,301],[395,378],[378,379],[379,395],[412,351],[351,419],[419,412],[436,426],[426,322],[322,436],[2,164],[164,393],[393,2],[370,462],[462,461],[461,370],[164,0],[0,267],[267,164],[302,11],[11,12],[12,302],[268,12],[12,13],[13,268],[293,300],[300,301],[301,293],[446,261],[261,340],[340,446],[330,266],[266,425],[425,330],[426,423],[423,391],[391,426],[429,355],[355,437],[437,429],[391,327],[327,326],[326,391],[440,457],[457,438],[438,440],[341,382],[382,362],[362,341],[459,457],[457,461],[461,459],[434,430],[430,394],[394,434],[414,463],[463,362],[362,414],[396,369],[369,262],[262,396],[354,461],[461,457],[457,354],[316,403],[403,402],[402,316],[315,404],[404,403],[403,315],[314,405],[405,404],[404,314],[313,406],[406,405],[405,313],[421,418],[418,406],[406,421],[366,401],[401,361],[361,366],[306,408],[408,407],[407,306],[291,409],[409,408],[408,291],[287,410],[410,409],[409,287],[432,436],[436,410],[410,432],[434,416],[416,411],[411,434],[264,368],[368,383],[383,264],[309,438],[438,457],[457,309],[352,376],[376,401],[401,352],[274,275],[275,4],[4,274],[421,428],[428,262],[262,421],[294,327],[327,358],[358,294],[433,416],[416,367],[367,433],[289,455],[455,439],[439,289],[462,370],[370,326],[326,462],[2,326],[326,370],[370,2],[305,460],[460,455],[455,305],[254,449],[449,448],[448,254],[255,261],[261,446],[446,255],[253,450],[450,449],[449,253],[252,451],[451,450],[450,252],[256,452],[452,451],[451,256],[341,453],[453,452],[452,341],[413,464],[464,463],[463,413],[441,413],[413,414],[414,441],[258,442],[442,441],[441,258],[257,443],[443,442],[442,257],[259,444],[444,443],[443,259],[260,445],[445,444],[444,260],[467,342],[342,445],[445,467],[459,458],[458,250],[250,459],[289,392],[392,290],[290,289],[290,328],[328,460],[460,290],[376,433],[433,435],[435,376],[250,290],[290,392],[392,250],[411,416],[416,433],[433,411],[341,463],[463,464],[464,341],[453,464],[464,465],[465,453],[357,465],[465,412],[412,357],[343,412],[412,399],[399,343],[360,363],[363,440],[440,360],[437,399],[399,456],[456,437],[420,456],[456,363],[363,420],[401,435],[435,288],[288,401],[372,383],[383,353],[353,372],[339,255],[255,249],[249,339],[448,261],[261,255],[255,448],[133,243],[243,190],[190,133],[133,155],[155,112],[112,133],[33,246],[246,247],[247,33],[33,130],[130,25],[25,33],[398,384],[384,286],[286,398],[362,398],[398,414],[414,362],[362,463],[463,341],[341,362],[263,359],[359,467],[467,263],[263,249],[249,255],[255,263],[466,467],[467,260],[260,466],[75,60],[60,166],[166,75],[238,239],[239,79],[79,238],[162,127],[127,139],[139,162],[72,11],[11,37],[37,72],[121,232],[232,120],[120,121],[73,72],[72,39],[39,73],[114,128],[128,47],[47,114],[233,232],[232,128],[128,233],[103,104],[104,67],[67,103],[152,175],[175,148],[148,152],[119,118],[118,101],[101,119],[74,73],[73,40],[40,74],[107,9],[9,108],[108,107],[49,48],[48,131],[131,49],[32,194],[194,211],[211,32],[184,74],[74,185],[185,184],[191,80],[80,183],[183,191],[185,40],[40,186],[186,185],[119,230],[230,118],[118,119],[210,202],[202,214],[214,210],[84,83],[83,17],[17,84],[77,76],[76,146],[146,77],[161,160],[160,30],[30,161],[190,56],[56,173],[173,190],[182,106],[106,194],[194,182],[138,135],[135,192],[192,138],[129,203],[203,98],[98,129],[54,21],[21,68],[68,54],[5,51],[51,4],[4,5],[145,144],[144,23],[23,145],[90,77],[77,91],[91,90],[207,205],[205,187],[187,207],[83,201],[201,18],[18,83],[181,91],[91,182],[182,181],[180,90],[90,181],[181,180],[16,85],[85,17],[17,16],[205,206],[206,36],[36,205],[176,148],[148,140],[140,176],[165,92],[92,39],[39,165],[245,193],[193,244],[244,245],[27,159],[159,28],[28,27],[30,247],[247,161],[161,30],[174,236],[236,196],[196,174],[103,54],[54,104],[104,103],[55,193],[193,8],[8,55],[111,117],[117,31],[31,111],[221,189],[189,55],[55,221],[240,98],[98,99],[99,240],[142,126],[126,100],[100,142],[219,166],[166,218],[218,219],[112,155],[155,26],[26,112],[198,209],[209,131],[131,198],[169,135],[135,150],[150,169],[114,47],[47,217],[217,114],[224,223],[223,53],[53,224],[220,45],[45,134],[134,220],[32,211],[211,140],[140,32],[109,67],[67,108],[108,109],[146,43],[43,91],[91,146],[231,230],[230,120],[120,231],[113,226],[226,247],[247,113],[105,63],[63,52],[52,105],[241,238],[238,242],[242,241],[124,46],[46,156],[156,124],[95,78],[78,96],[96,95],[70,46],[46,63],[63,70],[116,143],[143,227],[227,116],[116,123],[123,111],[111,116],[1,44],[44,19],[19,1],[3,236],[236,51],[51,3],[207,216],[216,205],[205,207],[26,154],[154,22],[22,26],[165,39],[39,167],[167,165],[199,200],[200,208],[208,199],[101,36],[36,100],[100,101],[43,57],[57,202],[202,43],[242,20],[20,99],[99,242],[56,28],[28,157],[157,56],[124,35],[35,113],[113,124],[29,160],[160,27],[27,29],[211,204],[204,210],[210,211],[124,113],[113,46],[46,124],[106,43],[43,204],[204,106],[96,62],[62,77],[77,96],[227,137],[137,116],[116,227],[73,41],[41,72],[72,73],[36,203],[203,142],[142,36],[235,64],[64,240],[240,235],[48,49],[49,64],[64,48],[42,41],[41,74],[74,42],[214,212],[212,207],[207,214],[183,42],[42,184],[184,183],[210,169],[169,211],[211,210],[140,170],[170,176],[176,140],[104,105],[105,69],[69,104],[193,122],[122,168],[168,193],[50,123],[123,187],[187,50],[89,96],[96,90],[90,89],[66,65],[65,107],[107,66],[179,89],[89,180],[180,179],[119,101],[101,120],[120,119],[68,63],[63,104],[104,68],[234,93],[93,227],[227,234],[16,15],[15,85],[85,16],[209,129],[129,49],[49,209],[15,14],[14,86],[86,15],[107,55],[55,9],[9,107],[120,100],[100,121],[121,120],[153,145],[145,22],[22,153],[178,88],[88,179],[179,178],[197,6],[6,196],[196,197],[89,88],[88,96],[96,89],[135,138],[138,136],[136,135],[138,215],[215,172],[172,138],[218,115],[115,219],[219,218],[41,42],[42,81],[81,41],[5,195],[195,51],[51,5],[57,43],[43,61],[61,57],[208,171],[171,199],[199,208],[41,81],[81,38],[38,41],[224,53],[53,225],[225,224],[24,144],[144,110],[110,24],[105,52],[52,66],[66,105],[118,229],[229,117],[117,118],[227,34],[34,234],[234,227],[66,107],[107,69],[69,66],[10,109],[109,151],[151,10],[219,48],[48,235],[235,219],[183,62],[62,191],[191,183],[142,129],[129,126],[126,142],[116,111],[111,143],[143,116],[118,117],[117,50],[50,118],[223,222],[222,52],[52,223],[94,19],[19,141],[141,94],[222,221],[221,65],[65,222],[196,3],[3,197],[197,196],[45,220],[220,44],[44,45],[156,70],[70,139],[139,156],[188,122],[122,245],[245,188],[139,71],[71,162],[162,139],[149,170],[170,150],[150,149],[122,188],[188,196],[196,122],[206,216],[216,92],[92,206],[164,2],[2,167],[167,164],[242,141],[141,241],[241,242],[0,164],[164,37],[37,0],[11,72],[72,12],[12,11],[12,38],[38,13],[13,12],[70,63],[63,71],[71,70],[31,226],[226,111],[111,31],[36,101],[101,205],[205,36],[203,206],[206,165],[165,203],[126,209],[209,217],[217,126],[98,165],[165,97],[97,98],[237,220],[220,218],[218,237],[237,239],[239,241],[241,237],[210,214],[214,169],[169,210],[140,171],[171,32],[32,140],[241,125],[125,237],[237,241],[179,86],[86,178],[178,179],[180,85],[85,179],[179,180],[181,84],[84,180],[180,181],[182,83],[83,181],[181,182],[194,201],[201,182],[182,194],[177,137],[137,132],[132,177],[184,76],[76,183],[183,184],[185,61],[61,184],[184,185],[186,57],[57,185],[185,186],[216,212],[212,186],[186,216],[192,214],[214,187],[187,192],[139,34],[34,156],[156,139],[218,79],[79,237],[237,218],[147,123],[123,177],[177,147],[45,44],[44,4],[4,45],[208,201],[201,32],[32,208],[98,64],[64,129],[129,98],[192,213],[213,138],[138,192],[235,59],[59,219],[219,235],[141,242],[242,97],[97,141],[97,2],[2,141],[141,97],[240,75],[75,235],[235,240],[229,24],[24,228],[228,229],[31,25],[25,226],[226,31],[230,23],[23,229],[229,230],[231,22],[22,230],[230,231],[232,26],[26,231],[231,232],[233,112],[112,232],[232,233],[244,189],[189,243],[243,244],[189,221],[221,190],[190,189],[222,28],[28,221],[221,222],[223,27],[27,222],[222,223],[224,29],[29,223],[223,224],[225,30],[30,224],[224,225],[113,247],[247,225],[225,113],[99,60],[60,240],[240,99],[213,147],[147,215],[215,213],[60,20],[20,166],[166,60],[192,187],[187,213],[213,192],[243,112],[112,244],[244,243],[244,233],[233,245],[245,244],[245,128],[128,188],[188,245],[188,114],[114,174],[174,188],[134,131],[131,220],[220,134],[174,217],[217,236],[236,174],[236,198],[198,134],[134,236],[215,177],[177,58],[58,215],[156,143],[143,124],[124,156],[25,110],[110,7],[7,25],[31,228],[228,25],[25,31],[264,356],[356,368],[368,264],[0,11],[11,267],[267,0],[451,452],[452,349],[349,451],[267,302],[302,269],[269,267],[350,357],[357,277],[277,350],[350,452],[452,357],[357,350],[299,333],[333,297],[297,299],[396,175],[175,377],[377,396],[280,347],[347,330],[330,280],[269,303],[303,270],[270,269],[151,9],[9,337],[337,151],[344,278],[278,360],[360,344],[424,418],[418,431],[431,424],[270,304],[304,409],[409,270],[272,310],[310,407],[407,272],[322,270],[270,410],[410,322],[449,450],[450,347],[347,449],[432,422],[422,434],[434,432],[18,313],[313,17],[17,18],[291,306],[306,375],[375,291],[259,387],[387,260],[260,259],[424,335],[335,418],[418,424],[434,364],[364,416],[416,434],[391,423],[423,327],[327,391],[301,251],[251,298],[298,301],[275,281],[281,4],[4,275],[254,373],[373,253],[253,254],[375,307],[307,321],[321,375],[280,425],[425,411],[411,280],[200,421],[421,18],[18,200],[335,321],[321,406],[406,335],[321,320],[320,405],[405,321],[314,315],[315,17],[17,314],[423,426],[426,266],[266,423],[396,377],[377,369],[369,396],[270,322],[322,269],[269,270],[413,417],[417,464],[464,413],[385,386],[386,258],[258,385],[248,456],[456,419],[419,248],[298,284],[284,333],[333,298],[168,417],[417,8],[8,168],[448,346],[346,261],[261,448],[417,413],[413,285],[285,417],[326,327],[327,328],[328,326],[277,355],[355,329],[329,277],[309,392],[392,438],[438,309],[381,382],[382,256],[256,381],[279,429],[429,360],[360,279],[365,364],[364,379],[379,365],[355,277],[277,437],[437,355],[282,443],[443,283],[283,282],[281,275],[275,363],[363,281],[395,431],[431,369],[369,395],[299,297],[297,337],[337,299],[335,273],[273,321],[321,335],[348,450],[450,349],[349,348],[359,446],[446,467],[467,359],[283,293],[293,282],[282,283],[250,458],[458,462],[462,250],[300,276],[276,383],[383,300],[292,308],[308,325],[325,292],[283,276],[276,293],[293,283],[264,372],[372,447],[447,264],[346,352],[352,340],[340,346],[354,274],[274,19],[19,354],[363,456],[456,281],[281,363],[426,436],[436,425],[425,426],[380,381],[381,252],[252,380],[267,269],[269,393],[393,267],[421,200],[200,428],[428,421],[371,266],[266,329],[329,371],[432,287],[287,422],[422,432],[290,250],[250,328],[328,290],[385,258],[258,384],[384,385],[446,265],[265,342],[342,446],[386,387],[387,257],[257,386],[422,424],[424,430],[430,422],[445,342],[342,276],[276,445],[422,273],[273,424],[424,422],[306,292],[292,307],[307,306],[352,366],[366,345],[345,352],[268,271],[271,302],[302,268],[358,423],[423,371],[371,358],[327,294],[294,460],[460,327],[331,279],[279,294],[294,331],[303,271],[271,304],[304,303],[436,432],[432,427],[427,436],[304,272],[272,408],[408,304],[395,394],[394,431],[431,395],[378,395],[395,400],[400,378],[296,334],[334,299],[299,296],[6,351],[351,168],[168,6],[376,352],[352,411],[411,376],[307,325],[325,320],[320,307],[285,295],[295,336],[336,285],[320,319],[319,404],[404,320],[329,330],[330,349],[349,329],[334,293],[293,333],[333,334],[366,323],[323,447],[447,366],[316,15],[15,315],[315,316],[331,358],[358,279],[279,331],[317,14],[14,316],[316,317],[8,285],[285,9],[9,8],[277,329],[329,350],[350,277],[253,374],[374,252],[252,253],[319,318],[318,403],[403,319],[351,6],[6,419],[419,351],[324,318],[318,325],[325,324],[397,367],[367,365],[365,397],[288,435],[435,397],[397,288],[278,344],[344,439],[439,278],[310,272],[272,311],[311,310],[248,195],[195,281],[281,248],[375,273],[273,291],[291,375],[175,396],[396,199],[199,175],[312,311],[311,268],[268,312],[276,283],[283,445],[445,276],[390,373],[373,339],[339,390],[295,282],[282,296],[296,295],[448,449],[449,346],[346,448],[356,264],[264,454],[454,356],[337,336],[336,299],[299,337],[337,338],[338,151],[151,337],[294,278],[278,455],[455,294],[308,292],[292,415],[415,308],[429,358],[358,355],[355,429],[265,340],[340,372],[372,265],[352,346],[346,280],[280,352],[295,442],[442,282],[282,295],[354,19],[19,370],[370,354],[285,441],[441,295],[295,285],[195,248],[248,197],[197,195],[457,440],[440,274],[274,457],[301,300],[300,368],[368,301],[417,351],[351,465],[465,417],[251,301],[301,389],[389,251],[394,395],[395,379],[379,394],[399,412],[412,419],[419,399],[410,436],[436,322],[322,410],[326,2],[2,393],[393,326],[354,370],[370,461],[461,354],[393,164],[164,267],[267,393],[268,302],[302,12],[12,268],[312,268],[268,13],[13,312],[298,293],[293,301],[301,298],[265,446],[446,340],[340,265],[280,330],[330,425],[425,280],[322,426],[426,391],[391,322],[420,429],[429,437],[437,420],[393,391],[391,326],[326,393],[344,440],[440,438],[438,344],[458,459],[459,461],[461,458],[364,434],[434,394],[394,364],[428,396],[396,262],[262,428],[274,354],[354,457],[457,274],[317,316],[316,402],[402,317],[316,315],[315,403],[403,316],[315,314],[314,404],[404,315],[314,313],[313,405],[405,314],[313,421],[421,406],[406,313],[323,366],[366,361],[361,323],[292,306],[306,407],[407,292],[306,291],[291,408],[408,306],[291,287],[287,409],[409,291],[287,432],[432,410],[410,287],[427,434],[434,411],[411,427],[372,264],[264,383],[383,372],[459,309],[309,457],[457,459],[366,352],[352,401],[401,366],[1,274],[274,4],[4,1],[418,421],[421,262],[262,418],[331,294],[294,358],[358,331],[435,433],[433,367],[367,435],[392,289],[289,439],[439,392],[328,462],[462,326],[326,328],[94,2],[2,370],[370,94],[289,305],[305,455],[455,289],[339,254],[254,448],[448,339],[359,255],[255,446],[446,359],[254,253],[253,449],[449,254],[253,252],[252,450],[450,253],[252,256],[256,451],[451,252],[256,341],[341,452],[452,256],[414,413],[413,463],[463,414],[286,441],[441,414],[414,286],[286,258],[258,441],[441,286],[258,257],[257,442],[442,258],[257,259],[259,443],[443,257],[259,260],[260,444],[444,259],[260,467],[467,445],[445,260],[309,459],[459,250],[250,309],[305,289],[289,290],[290,305],[305,290],[290,460],[460,305],[401,376],[376,435],[435,401],[309,250],[250,392],[392,309],[376,411],[411,433],[433,376],[453,341],[341,464],[464,453],[357,453],[453,465],[465,357],[343,357],[357,412],[412,343],[437,343],[343,399],[399,437],[344,360],[360,440],[440,344],[420,437],[437,456],[456,420],[360,420],[420,363],[363,360],[361,401],[401,288],[288,361],[265,372],[372,353],[353,265],[390,339],[339,249],[249,390],[339,448],[448,255],[255,339]);function R_(t){t.m={faceLandmarks:[],faceBlendshapes:[],facialTransformationMatrixes:[]}}var ct=class extends li{constructor(t,e){super(new ts(t,e),"image_in","norm_rect",!1),this.m={faceLandmarks:[],faceBlendshapes:[],facialTransformationMatrixes:[]},this.outputFacialTransformationMatrixes=this.outputFaceBlendshapes=!1,De(t=this.i=new M1,0,1,e=new zt),this.A=new y1,De(this.i,0,3,this.A),this.u=new Iu,De(this.i,0,2,this.u),Ti(this.u,4,1),Pe(this.u,2,.5),Pe(this.A,2,.5),Pe(this.i,4,.5)}D(){return"FaceLandmarker"}get baseOptions(){return dt(this.i,zt,1)}set baseOptions(t){De(this.i,0,1,t)}C(t){return"numFaces"in t&&Ti(this.u,4,t.numFaces??1),"minFaceDetectionConfidence"in t&&Pe(this.u,2,t.minFaceDetectionConfidence??.5),"minTrackingConfidence"in t&&Pe(this.i,4,t.minTrackingConfidence??.5),"minFacePresenceConfidence"in t&&Pe(this.A,2,t.minFacePresenceConfidence??.5),"outputFaceBlendshapes"in t&&(this.outputFaceBlendshapes=!!t.outputFaceBlendshapes),"outputFacialTransformationMatrixes"in t&&(this.outputFacialTransformationMatrixes=!!t.outputFacialTransformationMatrixes),this.v(t)}G(t,e){return R_(this),rs(this,t,e),this.m}I(t,e,n){return R_(this),as(this,t,n,e),this.m}o(){var t=new hi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"face_landmarks");var e=new Ri;Ps(e,$w,this.i);var n=new $n;oi(n,2,"mediapipe.tasks.vision.face_landmarker.FaceLandmarkerGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ut(n,"NORM_LANDMARKS:face_landmarks"),n.C(e),Ci(t,n),this.h.attachProtoVectorListener("face_landmarks",(i,s)=>{for(let r of i)i=xl(r),this.m.faceLandmarks.push(yl(i));Ce(this,s)}),this.h.attachEmptyPacketListener("face_landmarks",i=>{Ce(this,i)}),this.outputFaceBlendshapes&&(vt(t,"blendshapes"),ut(n,"BLENDSHAPES:blendshapes"),this.h.attachProtoVectorListener("blendshapes",(i,s)=>{if(this.outputFaceBlendshapes)for(let r of i)i=Cu(r),this.m.faceBlendshapes.push(Np(i.h()??[]));Ce(this,s)}),this.h.attachEmptyPacketListener("blendshapes",i=>{Ce(this,i)})),this.outputFacialTransformationMatrixes&&(vt(t,"face_geometry"),ut(n,"FACE_GEOMETRY:face_geometry"),this.h.attachProtoVectorListener("face_geometry",(i,s)=>{if(this.outputFacialTransformationMatrixes)for(let r of i)(i=dt(i=Xw(r),Nw,2))&&this.m.facialTransformationMatrixes.push({rows:ai(i,1)??0??0,columns:ai(i,2)??0??0,data:Er(i,3,Xn).slice()??[]});Ce(this,s)}),this.h.attachEmptyPacketListener("face_geometry",i=>{Ce(this,i)})),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};ct.prototype.detectForVideo=ct.prototype.I,ct.prototype.detect=ct.prototype.G,ct.prototype.setOptions=ct.prototype.C,ct.createFromModelPath=function(t,e){return ss(ct,t,e)},ct.createFromModelBuffer=function(t,e){return is(ct,t,e)},ct.createFromOptions=function(t,e){return ns(ct,t,e)},ct.FACE_LANDMARKS_LIPS=Hp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LIPS",ct.FACE_LANDMARKS_LIPS),ct.FACE_LANDMARKS_LEFT_EYE=Wp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_EYE",ct.FACE_LANDMARKS_LEFT_EYE),ct.FACE_LANDMARKS_LEFT_EYEBROW=Xp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW",ct.FACE_LANDMARKS_LEFT_EYEBROW),ct.FACE_LANDMARKS_LEFT_IRIS=ex,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS",ct.FACE_LANDMARKS_LEFT_IRIS),ct.FACE_LANDMARKS_RIGHT_EYE=$p,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE",ct.FACE_LANDMARKS_RIGHT_EYE),ct.FACE_LANDMARKS_RIGHT_EYEBROW=qp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW",ct.FACE_LANDMARKS_RIGHT_EYEBROW),ct.FACE_LANDMARKS_RIGHT_IRIS=tx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS",ct.FACE_LANDMARKS_RIGHT_IRIS),ct.FACE_LANDMARKS_FACE_OVAL=Yp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_FACE_OVAL",ct.FACE_LANDMARKS_FACE_OVAL),ct.FACE_LANDMARKS_CONTOURS=nx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_CONTOURS",ct.FACE_LANDMARKS_CONTOURS),ct.FACE_LANDMARKS_TESSELATION=ix,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_TESSELATION",ct.FACE_LANDMARKS_TESSELATION);var jp=Ii([0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]);function C_(t){t.gestures=[],t.landmarks=[],t.worldLandmarks=[],t.handedness=[]}function I_(t){return t.gestures.length===0?{gestures:[],landmarks:[],worldLandmarks:[],handedness:[],handednesses:[]}:{gestures:t.gestures,landmarks:t.landmarks,worldLandmarks:t.worldLandmarks,handedness:t.handedness,handednesses:t.handedness}}function P_(t,e=!0){var n=[];for(let s of t){var i=Cu(s);t=[];for(let r of i.h())i=e&&ai(r,1)!=null?ai(r,1)??0:-1,t.push({score:wn(r,2)??0,index:i,categoryName:hn(Lt(r,3))??""??"",displayName:hn(Lt(r,4))??""??""});n.push(t)}return n}var Dn=class extends li{constructor(t,e){super(new ts(t,e),"image_in","norm_rect",!1),this.gestures=[],this.landmarks=[],this.worldLandmarks=[],this.handedness=[],De(t=this.m=new w1,0,1,e=new zt),this.A=new Pp,De(this.m,0,2,this.A),this.G=new Ip,De(this.A,0,3,this.G),this.u=new b1,De(this.A,0,2,this.u),this.i=new qw,De(this.m,0,3,this.i),Ti(this.u,3,1),Pe(this.u,2,.5),Pe(this.A,4,.5),Pe(this.G,2,.5)}D(){return"GestureRecognizer"}get baseOptions(){return dt(this.m,zt,1)}set baseOptions(t){De(this.m,0,1,t)}C(t){if("numHands"in t&&Ti(this.u,3,t.numHands??1),"minHandDetectionConfidence"in t&&Pe(this.u,2,t.minHandDetectionConfidence??.5),"minTrackingConfidence"in t&&Pe(this.A,4,t.minTrackingConfidence??.5),"minHandPresenceConfidence"in t&&Pe(this.G,2,t.minHandPresenceConfidence??.5),t.cannedGesturesClassifierOptions){var e=new Ta,n=e,i=Bf(t.cannedGesturesClassifierOptions,dt(this.i,Ta,3)?.i());De(n,0,2,i),De(this.i,0,3,e)}else"cannedGesturesClassifierOptions"in t&&dt(this.i,Ta,3)?.h();return t.customGesturesClassifierOptions?(De(n=e=new Ta,0,2,i=Bf(t.customGesturesClassifierOptions,dt(this.i,Ta,4)?.i())),De(this.i,0,4,e)):"customGesturesClassifierOptions"in t&&dt(this.i,Ta,4)?.h(),this.v(t)}I(t,e){return C_(this),rs(this,t,e),I_(this)}M(t,e,n){return C_(this),as(this,t,n,e),I_(this)}o(){var t=new hi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"hand_gestures"),vt(t,"hand_landmarks"),vt(t,"world_hand_landmarks"),vt(t,"handedness");var e=new Ri;Ps(e,Yw,this.m);var n=new $n;oi(n,2,"mediapipe.tasks.vision.gesture_recognizer.GestureRecognizerGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ut(n,"HAND_GESTURES:hand_gestures"),ut(n,"LANDMARKS:hand_landmarks"),ut(n,"WORLD_LANDMARKS:world_hand_landmarks"),ut(n,"HANDEDNESS:handedness"),n.C(e),Ci(t,n),this.h.attachProtoVectorListener("hand_landmarks",(i,s)=>{for(let r of i)i=xl(r),this.landmarks.push(yl(i));Ce(this,s)}),this.h.attachEmptyPacketListener("hand_landmarks",i=>{Ce(this,i)}),this.h.attachProtoVectorListener("world_hand_landmarks",(i,s)=>{for(let r of i)i=La(r),this.worldLandmarks.push(Da(i));Ce(this,s)}),this.h.attachEmptyPacketListener("world_hand_landmarks",i=>{Ce(this,i)}),this.h.attachProtoVectorListener("hand_gestures",(i,s)=>{this.gestures.push(...P_(i,!1)),Ce(this,s)}),this.h.attachEmptyPacketListener("hand_gestures",i=>{Ce(this,i)}),this.h.attachProtoVectorListener("handedness",(i,s)=>{this.handedness.push(...P_(i)),Ce(this,s)}),this.h.attachEmptyPacketListener("handedness",i=>{Ce(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};function L_(t){return{landmarks:t.landmarks,worldLandmarks:t.worldLandmarks,handednesses:t.handedness,handedness:t.handedness}}Dn.prototype.recognizeForVideo=Dn.prototype.M,Dn.prototype.recognize=Dn.prototype.I,Dn.prototype.setOptions=Dn.prototype.C,Dn.createFromModelPath=function(t,e){return ss(Dn,t,e)},Dn.createFromModelBuffer=function(t,e){return is(Dn,t,e)},Dn.createFromOptions=function(t,e){return ns(Dn,t,e)},Dn.HAND_CONNECTIONS=jp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$gesture_recognizer$gesture_recognizer.GestureRecognizer.HAND_CONNECTIONS",Dn.HAND_CONNECTIONS);var Nn=class extends li{constructor(t,e){super(new ts(t,e),"image_in","norm_rect",!1),this.landmarks=[],this.worldLandmarks=[],this.handedness=[],De(t=this.i=new Pp,0,1,e=new zt),this.u=new Ip,De(this.i,0,3,this.u),this.m=new b1,De(this.i,0,2,this.m),Ti(this.m,3,1),Pe(this.m,2,.5),Pe(this.u,2,.5),Pe(this.i,4,.5)}D(){return"HandLandmarker"}get baseOptions(){return dt(this.i,zt,1)}set baseOptions(t){De(this.i,0,1,t)}C(t){return"numHands"in t&&Ti(this.m,3,t.numHands??1),"minHandDetectionConfidence"in t&&Pe(this.m,2,t.minHandDetectionConfidence??.5),"minTrackingConfidence"in t&&Pe(this.i,4,t.minTrackingConfidence??.5),"minHandPresenceConfidence"in t&&Pe(this.u,2,t.minHandPresenceConfidence??.5),this.v(t)}A(t,e){return this.landmarks=[],this.worldLandmarks=[],this.handedness=[],rs(this,t,e),L_(this)}G(t,e,n){return this.landmarks=[],this.worldLandmarks=[],this.handedness=[],as(this,t,n,e),L_(this)}o(){var t=new hi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"hand_landmarks"),vt(t,"world_hand_landmarks"),vt(t,"handedness");var e=new Ri;Ps(e,jw,this.i);var n=new $n;oi(n,2,"mediapipe.tasks.vision.hand_landmarker.HandLandmarkerGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ut(n,"LANDMARKS:hand_landmarks"),ut(n,"WORLD_LANDMARKS:world_hand_landmarks"),ut(n,"HANDEDNESS:handedness"),n.C(e),Ci(t,n),this.h.attachProtoVectorListener("hand_landmarks",(i,s)=>{for(let r of i)i=xl(r),this.landmarks.push(yl(i));Ce(this,s)}),this.h.attachEmptyPacketListener("hand_landmarks",i=>{Ce(this,i)}),this.h.attachProtoVectorListener("world_hand_landmarks",(i,s)=>{for(let r of i)i=La(r),this.worldLandmarks.push(Da(i));Ce(this,s)}),this.h.attachEmptyPacketListener("world_hand_landmarks",i=>{Ce(this,i)}),this.h.attachProtoVectorListener("handedness",(i,s)=>{var r=this.handedness,a=r.push,o=[];for(let l of i){i=Cu(l);let c=[];for(let h of i.h())c.push({score:wn(h,2)??0,index:ai(h,1)??0??-1,categoryName:hn(Lt(h,3))??""??"",displayName:hn(Lt(h,4))??""??""});o.push(c)}a.call(r,...o),Ce(this,s)}),this.h.attachEmptyPacketListener("handedness",i=>{Ce(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};Nn.prototype.detectForVideo=Nn.prototype.G,Nn.prototype.detect=Nn.prototype.A,Nn.prototype.setOptions=Nn.prototype.C,Nn.createFromModelPath=function(t,e){return ss(Nn,t,e)},Nn.createFromModelBuffer=function(t,e){return is(Nn,t,e)},Nn.createFromOptions=function(t,e){return ns(Nn,t,e)},Nn.HAND_CONNECTIONS=jp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$hand_landmarker$hand_landmarker.HandLandmarker.HAND_CONNECTIONS",Nn.HAND_CONNECTIONS);var sx=Ii([0,1],[1,2],[2,3],[3,7],[0,4],[4,5],[5,6],[6,8],[9,10],[11,12],[11,13],[13,15],[15,17],[15,19],[15,21],[17,19],[12,14],[14,16],[16,18],[16,20],[16,22],[18,20],[11,23],[12,24],[23,24],[23,25],[24,26],[25,27],[26,28],[27,29],[28,30],[29,31],[30,32],[27,31],[28,32]);function D_(t){t.i={faceLandmarks:[],faceBlendshapes:[],poseLandmarks:[],poseWorldLandmarks:[],poseSegmentationMasks:[],leftHandLandmarks:[],leftHandWorldLandmarks:[],rightHandLandmarks:[],rightHandWorldLandmarks:[]}}function N_(t){try{if(!t.G)return t.i;t.G(t.i)}finally{Bp(t)}}function Dh(t,e){t=xl(t),e.push(yl(t))}var rt=class extends li{constructor(t,e){super(new ts(t,e),"input_frames_image",null,!1),this.i={faceLandmarks:[],faceBlendshapes:[],poseLandmarks:[],poseWorldLandmarks:[],poseSegmentationMasks:[],leftHandLandmarks:[],leftHandWorldLandmarks:[],rightHandLandmarks:[],rightHandWorldLandmarks:[]},this.outputPoseSegmentationMasks=this.outputFaceBlendshapes=!1,De(t=this.m=new C1,0,1,e=new zt),this.M=new Ip,De(this.m,0,2,this.M),this.ya=new Jw,De(this.m,0,3,this.ya),this.u=new Iu,De(this.m,0,4,this.u),this.I=new y1,De(this.m,0,5,this.I),this.A=new T1,De(this.m,0,6,this.A),this.R=new R1,De(this.m,0,7,this.R),Pe(this.u,2,.5),Pe(this.u,3,.3),Pe(this.I,2,.5),Pe(this.A,2,.5),Pe(this.A,3,.3),Pe(this.R,2,.5),Pe(this.M,2,.5)}D(){return"HolisticLandmarker"}get baseOptions(){return dt(this.m,zt,1)}set baseOptions(t){De(this.m,0,1,t)}C(t){return"minFaceDetectionConfidence"in t&&Pe(this.u,2,t.minFaceDetectionConfidence??.5),"minFaceSuppressionThreshold"in t&&Pe(this.u,3,t.minFaceSuppressionThreshold??.3),"minFacePresenceConfidence"in t&&Pe(this.I,2,t.minFacePresenceConfidence??.5),"outputFaceBlendshapes"in t&&(this.outputFaceBlendshapes=!!t.outputFaceBlendshapes),"minPoseDetectionConfidence"in t&&Pe(this.A,2,t.minPoseDetectionConfidence??.5),"minPoseSuppressionThreshold"in t&&Pe(this.A,3,t.minPoseSuppressionThreshold??.3),"minPosePresenceConfidence"in t&&Pe(this.R,2,t.minPosePresenceConfidence??.5),"outputPoseSegmentationMasks"in t&&(this.outputPoseSegmentationMasks=!!t.outputPoseSegmentationMasks),"minHandLandmarksConfidence"in t&&Pe(this.M,2,t.minHandLandmarksConfidence??.5),this.v(t)}ea(t,e,n){var i=typeof e!="function"?e:{};return this.G=typeof e=="function"?e:n,D_(this),rs(this,t,i),N_(this)}xa(t,e,n,i){var s=typeof n!="function"?n:{};return this.G=typeof n=="function"?n:i,D_(this),as(this,t,s,e),N_(this)}o(){var t=new hi;jt(t,"input_frames_image"),vt(t,"pose_landmarks"),vt(t,"pose_world_landmarks"),vt(t,"face_landmarks"),vt(t,"left_hand_landmarks"),vt(t,"left_hand_world_landmarks"),vt(t,"right_hand_landmarks"),vt(t,"right_hand_world_landmarks");var e=new Ri,n=new Xg;oi(n,1,"type.googleapis.com/mediapipe.tasks.vision.holistic_landmarker.proto.HolisticLandmarkerGraphOptions"),(function(s,r){if(r!=null)if(Array.isArray(r))Xe(s,2,gu(r,0,hl));else{if(!(typeof r=="string"||r instanceof Ji||Jf(r)))throw Error("invalid value in Any.value field: "+r+" expected a ByteString, a base64 encoded string, a Uint8Array or a jspb array");Ia(s,2,uu(r,!1),Nr())}})(n,this.m.h());var i=new $n;oi(i,2,"mediapipe.tasks.vision.holistic_landmarker.HolisticLandmarkerGraph"),qh(i,8,Xg,n),kt(i,"IMAGE:input_frames_image"),ut(i,"POSE_LANDMARKS:pose_landmarks"),ut(i,"POSE_WORLD_LANDMARKS:pose_world_landmarks"),ut(i,"FACE_LANDMARKS:face_landmarks"),ut(i,"LEFT_HAND_LANDMARKS:left_hand_landmarks"),ut(i,"LEFT_HAND_WORLD_LANDMARKS:left_hand_world_landmarks"),ut(i,"RIGHT_HAND_LANDMARKS:right_hand_landmarks"),ut(i,"RIGHT_HAND_WORLD_LANDMARKS:right_hand_world_landmarks"),i.C(e),Ci(t,i),Op(this,t),this.h.attachProtoListener("pose_landmarks",(s,r)=>{Dh(s,this.i.poseLandmarks),Ce(this,r)}),this.h.attachEmptyPacketListener("pose_landmarks",s=>{Ce(this,s)}),this.h.attachProtoListener("pose_world_landmarks",(s,r)=>{var a=this.i.poseWorldLandmarks;s=La(s),a.push(Da(s)),Ce(this,r)}),this.h.attachEmptyPacketListener("pose_world_landmarks",s=>{Ce(this,s)}),this.outputPoseSegmentationMasks&&(ut(i,"POSE_SEGMENTATION_MASK:pose_segmentation_mask"),au(this,"pose_segmentation_mask"),this.h.sa("pose_segmentation_mask",(s,r)=>{this.i.poseSegmentationMasks=[lu(this,s,!0,!this.G)],Ce(this,r)}),this.h.attachEmptyPacketListener("pose_segmentation_mask",s=>{this.i.poseSegmentationMasks=[],Ce(this,s)})),this.h.attachProtoListener("face_landmarks",(s,r)=>{Dh(s,this.i.faceLandmarks),Ce(this,r)}),this.h.attachEmptyPacketListener("face_landmarks",s=>{Ce(this,s)}),this.outputFaceBlendshapes&&(vt(t,"extra_blendshapes"),ut(i,"FACE_BLENDSHAPES:extra_blendshapes"),this.h.attachProtoListener("extra_blendshapes",(s,r)=>{var a=this.i.faceBlendshapes;this.outputFaceBlendshapes&&(s=Cu(s),a.push(Np(s.h()??[]))),Ce(this,r)}),this.h.attachEmptyPacketListener("extra_blendshapes",s=>{Ce(this,s)})),this.h.attachProtoListener("left_hand_landmarks",(s,r)=>{Dh(s,this.i.leftHandLandmarks),Ce(this,r)}),this.h.attachEmptyPacketListener("left_hand_landmarks",s=>{Ce(this,s)}),this.h.attachProtoListener("left_hand_world_landmarks",(s,r)=>{var a=this.i.leftHandWorldLandmarks;s=La(s),a.push(Da(s)),Ce(this,r)}),this.h.attachEmptyPacketListener("left_hand_world_landmarks",s=>{Ce(this,s)}),this.h.attachProtoListener("right_hand_landmarks",(s,r)=>{Dh(s,this.i.rightHandLandmarks),Ce(this,r)}),this.h.attachEmptyPacketListener("right_hand_landmarks",s=>{Ce(this,s)}),this.h.attachProtoListener("right_hand_world_landmarks",(s,r)=>{var a=this.i.rightHandWorldLandmarks;s=La(s),a.push(Da(s)),Ce(this,r)}),this.h.attachEmptyPacketListener("right_hand_world_landmarks",s=>{Ce(this,s)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};rt.prototype.detectForVideo=rt.prototype.xa,rt.prototype.detect=rt.prototype.ea,rt.prototype.setOptions=rt.prototype.C,rt.createFromModelPath=function(t,e){return ss(rt,t,e)},rt.createFromModelBuffer=function(t,e){return is(rt,t,e)},rt.createFromOptions=function(t,e){return ns(rt,t,e)},rt.HAND_CONNECTIONS=jp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.HAND_CONNECTIONS",rt.HAND_CONNECTIONS),rt.POSE_CONNECTIONS=sx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.POSE_CONNECTIONS",rt.POSE_CONNECTIONS),rt.FACE_LANDMARKS_LIPS=Hp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LIPS",rt.FACE_LANDMARKS_LIPS),rt.FACE_LANDMARKS_LEFT_EYE=Wp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_EYE",rt.FACE_LANDMARKS_LEFT_EYE),rt.FACE_LANDMARKS_LEFT_EYEBROW=Xp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_EYEBROW",rt.FACE_LANDMARKS_LEFT_EYEBROW),rt.FACE_LANDMARKS_LEFT_IRIS=ex,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_IRIS",rt.FACE_LANDMARKS_LEFT_IRIS),rt.FACE_LANDMARKS_RIGHT_EYE=$p,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_EYE",rt.FACE_LANDMARKS_RIGHT_EYE),rt.FACE_LANDMARKS_RIGHT_EYEBROW=qp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW",rt.FACE_LANDMARKS_RIGHT_EYEBROW),rt.FACE_LANDMARKS_RIGHT_IRIS=tx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_IRIS",rt.FACE_LANDMARKS_RIGHT_IRIS),rt.FACE_LANDMARKS_FACE_OVAL=Yp,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_FACE_OVAL",rt.FACE_LANDMARKS_FACE_OVAL),rt.FACE_LANDMARKS_CONTOURS=nx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_CONTOURS",rt.FACE_LANDMARKS_CONTOURS),rt.FACE_LANDMARKS_TESSELATION=ix,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_TESSELATION",rt.FACE_LANDMARKS_TESSELATION);var si=class extends li{constructor(t,e){super(new ts(t,e),"input_image","norm_rect",!0),this.m={classifications:[]},De(t=this.i=new I1,0,1,e=new zt)}D(){return"ImageClassifier"}get baseOptions(){return dt(this.i,zt,1)}set baseOptions(t){De(this.i,0,1,t)}C(t){return De(this.i,0,2,Bf(t,dt(this.i,Rp,2))),this.v(t)}u(t,e){return this.m={classifications:[]},rs(this,t,e),this.m}A(t,e,n){return this.m={classifications:[]},as(this,t,n,e),this.m}o(){var t=new hi;jt(t,"input_image"),jt(t,"norm_rect"),vt(t,"classifications");var e=new Ri;Ps(e,Kw,this.i);var n=new $n;oi(n,2,"mediapipe.tasks.vision.image_classifier.ImageClassifierGraph"),kt(n,"IMAGE:input_image"),kt(n,"NORM_RECT:norm_rect"),ut(n,"CLASSIFICATIONS:classifications"),n.C(e),Ci(t,n),this.h.attachProtoListener("classifications",(i,s)=>{this.m=lA(Ow(i)),Ce(this,s)}),this.h.attachEmptyPacketListener("classifications",i=>{Ce(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};si.prototype.classifyForVideo=si.prototype.A,si.prototype.classify=si.prototype.u,si.prototype.setOptions=si.prototype.C,si.createFromModelPath=function(t,e){return ss(si,t,e)},si.createFromModelBuffer=function(t,e){return is(si,t,e)},si.createFromOptions=function(t,e){return ns(si,t,e)};var Wn=class extends li{constructor(t,e){super(new ts(t,e),"image_in","norm_rect",!0),this.i=new P1,this.embeddings={embeddings:[]},De(t=this.i,0,1,e=new zt)}D(){return"ImageEmbedder"}get baseOptions(){return dt(this.i,zt,1)}set baseOptions(t){De(this.i,0,1,t)}C(t){var e=this.i,n=dt(this.i,Qg,2);return n=n?mv(n):new Qg,t.l2Normalize!==void 0?Xe(n,1,Hh(t.l2Normalize)):"l2Normalize"in t&&Xe(n,1),t.quantize!==void 0?Xe(n,2,Hh(t.quantize)):"quantize"in t&&Xe(n,2),De(e,0,2,n),this.v(t)}m(t,e){return rs(this,t,e),this.embeddings}u(t,e,n){return as(this,t,n,e),this.embeddings}o(){var t=new hi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"embeddings_out");var e=new Ri;Ps(e,Zw,this.i);var n=new $n;oi(n,2,"mediapipe.tasks.vision.image_embedder.ImageEmbedderGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ut(n,"EMBEDDINGS:embeddings_out"),n.C(e),Ci(t,n),this.h.attachProtoListener("embeddings_out",(i,s)=>{i=Gw(i),this.embeddings=(function(r){return{embeddings:Hr(r,zw,1).map(a=>{var o={headIndex:ai(a,3)??0??-1,headName:hn(Lt(a,4))??""??""};if(vv(a,1,Bh))a=Er(a=Lf(a,Bw,1,Bh),1,Xn),o.floatEmbedding=a.slice();else{let l=new Uint8Array(0);o.quantizedEmbedding=Lf(a,kw,2,Bh)?.h()?.j()??l}return o}),timestampMs:U1(Lt(r,2,void 0,Xh)??gv)}})(i),Ce(this,s)}),this.h.attachEmptyPacketListener("embeddings_out",i=>{Ce(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};Wn.cosineSimilarity=function(t,e){if(t.floatEmbedding&&e.floatEmbedding)t=i_(t.floatEmbedding,e.floatEmbedding);else{if(!t.quantizedEmbedding||!e.quantizedEmbedding)throw Error("Cannot compute cosine similarity between quantized and float embeddings.");t=i_(n_(t.quantizedEmbedding),n_(e.quantizedEmbedding))}return t},Wn.prototype.embedForVideo=Wn.prototype.u,Wn.prototype.embed=Wn.prototype.m,Wn.prototype.setOptions=Wn.prototype.C,Wn.createFromModelPath=function(t,e){return ss(Wn,t,e)},Wn.createFromModelBuffer=function(t,e){return is(Wn,t,e)},Wn.createFromOptions=function(t,e){return ns(Wn,t,e)};var Yf=class{constructor(t,e,n){this.confidenceMasks=t,this.categoryMask=e,this.qualityScores=n}close(){this.confidenceMasks?.forEach(t=>{t.close()}),this.categoryMask?.close()}};function PA(t){var e=(function(n){return Hr(n,$n,1)})(t.ga()).filter(n=>(hn(Lt(n,1))??"").includes("mediapipe.tasks.TensorsToSegmentationCalculator"));if(t.u=[],e.length>1)throw Error("The graph has more than one mediapipe.tasks.TensorsToSegmentationCalculator.");e.length===1&&(dt(e[0],Ri,7)?.v()?.h()??new Map).forEach((n,i)=>{t.u[Number(i)]=hn(Lt(n,1))??""})}function F_(t){t.categoryMask=void 0,t.confidenceMasks=void 0,t.qualityScores=void 0}function U_(t){try{let e=new Yf(t.confidenceMasks,t.categoryMask,t.qualityScores);if(!t.m)return e;t.m(e)}finally{Bp(t)}}Yf.prototype.close=Yf.prototype.close;var Fn=class extends li{constructor(t,e){super(new ts(t,e),"image_in","norm_rect",!1),this.u=[],this.outputCategoryMask=!1,this.outputConfidenceMasks=!0,this.i=new D1,this.I=new Qw,De(this.i,0,3,this.I),De(t=this.i,0,1,e=new zt)}D(){return"ImageSegmenter"}get baseOptions(){return dt(this.i,zt,1)}set baseOptions(t){De(this.i,0,1,t)}C(t){return t.displayNamesLocale!==void 0?Xe(this.i,2,ws(t.displayNamesLocale)):"displayNamesLocale"in t&&Xe(this.i,2),"outputCategoryMask"in t&&(this.outputCategoryMask=t.outputCategoryMask??!1),"outputConfidenceMasks"in t&&(this.outputConfidenceMasks=t.outputConfidenceMasks??!0),super.v(t)}J(){PA(this)}segment(t,e,n){var i=typeof e!="function"?e:{};return this.m=typeof e=="function"?e:n,F_(this),rs(this,t,i),U_(this)}G(t,e,n,i){var s=typeof n!="function"?n:{};return this.m=typeof n=="function"?n:i,F_(this),as(this,t,s,e),U_(this)}A(){return this.u}o(){var t=new hi;jt(t,"image_in"),jt(t,"norm_rect");var e=new Ri;Ps(e,tA,this.i);var n=new $n;oi(n,2,"mediapipe.tasks.vision.image_segmenter.ImageSegmenterGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),n.C(e),Ci(t,n),Op(this,t),this.outputConfidenceMasks&&(vt(t,"confidence_masks"),ut(n,"CONFIDENCE_MASKS:confidence_masks"),au(this,"confidence_masks"),this.h.ta("confidence_masks",(i,s)=>{this.confidenceMasks=i.map(r=>lu(this,r,!0,!this.m)),Ce(this,s)}),this.h.attachEmptyPacketListener("confidence_masks",i=>{this.confidenceMasks=[],Ce(this,i)})),this.outputCategoryMask&&(vt(t,"category_mask"),ut(n,"CATEGORY_MASK:category_mask"),au(this,"category_mask"),this.h.sa("category_mask",(i,s)=>{this.categoryMask=lu(this,i,!1,!this.m),Ce(this,s)}),this.h.attachEmptyPacketListener("category_mask",i=>{this.categoryMask=void 0,Ce(this,i)})),vt(t,"quality_scores"),ut(n,"QUALITY_SCORES:quality_scores"),this.h.attachFloatVectorListener("quality_scores",(i,s)=>{this.qualityScores=i,Ce(this,s)}),this.h.attachEmptyPacketListener("quality_scores",i=>{this.categoryMask=void 0,Ce(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};Fn.prototype.getLabels=Fn.prototype.A,Fn.prototype.segmentForVideo=Fn.prototype.G,Fn.prototype.segment=Fn.prototype.segment,Fn.prototype.setOptions=Fn.prototype.C,Fn.createFromModelPath=function(t,e){return ss(Fn,t,e)},Fn.createFromModelBuffer=function(t,e){return is(Fn,t,e)},Fn.createFromOptions=function(t,e){return ns(Fn,t,e)};var LA={0:0,1:1,2:2,3:3};function bf(){return Fp()?void 0:document.createElement("canvas")}var Un=class extends ou{constructor(t,e){super(new SA(t,e)),this.u=new Xr,this.delegate="CPU",this.i=0,this.baseOptions=new zt,this.A=this.m=0}D(){return"InteractiveSegmenter"}get l(){return this.h.l}C(t){return this.delegate=t.baseOptions?.delegate??"CPU",super.v(t)}G(t){if(this.i===0)throw Error("Segmenter is not initialized.");var e;if(this.m!==0&&(this.l._free(this.m),this.m=0),!(e=typeof ImageData<"u"&&t instanceof ImageData))if(typeof t!="object"||t===null)e=!1;else{e=t.data;var n=t.width,i=t.height;e=Number.isInteger(n)&&n>0&&Number.isInteger(i)&&i>0&&(e instanceof Uint8ClampedArray||e instanceof Uint8Array)}if(e)e=t.width,n=t.height,t=t.data;else{if([e,n]=Up(t),typeof OffscreenCanvas<"u")i=new OffscreenCanvas(e,n);else{if(typeof document>"u")throw Error("Canvas is not supported in this environment.");i=document.createElement("canvas")}if(i.width=e,i.height=n,!(i=i.getContext("2d")))throw Error("Canvas 2D context is not supported in this environment.");i.drawImage(t,0,0),t=i.getImageData(0,0,e,n).data}if(!t)throw Error("Unsupported image source or failed to extract image pixels.");i=(function({Ga:r,width:a,height:o}){if(a<=0||o<=0)throw Error(`Invalid image dimensions: ${a}x${o}. Dimensions must be positive.`);if(r%(a*o)!==0)throw Error(`Invalid image dimensions or pixel data length. Pixel data length ${r} is not a multiple of the number of pixels (${a*o}).`);if((r/=a*o)!==4&&r!==3&&r!==1)throw Error(`Invalid image dimensions or pixel data length. Calculated channels: ${r}. Expected 1, 3, or 4.`);return r})({Ga:t.length,width:e,height:n});var s=this.l._malloc(t.length);if(this.l.HEAPU8.set(t,s),this.m=s,!this.l._interactive_segmenter_set_image(this.i,s,e,n,i))throw Error("Failed to set image on native engine.")}segment(t){if(this.i===0)throw Error("Segmenter is not initialized.");var e=(function(l){l=l.map(({isCompleted:h,brushMode:d,point:u})=>{d=LA[d]??0,u=u.map(({x:_,y:v})=>{var f=new nA;return Ia(f,1,_==null?_:Tf(_),0),Ia(f,2,v==null?v:Tf(v),0),f});var p=new iA;return Ia(p,3,Hh(h),!1),Ia(p,1,Ts(d),0),Pf(p,2,u),p});var c=new sA;return Pf(c,1,l),rA(c)})(t);t=this.l._malloc(e.length),this.l.HEAPU8.set(e,t);var n=this.l._malloc(12),i=n+4,s=n+8,r=0,a=this.A++;try{if(this.j&&(this.delegate==="GPU"?this.j.la(a):this.j.ka(a)),(r=this.l._interactive_segmenter_segment(this.i,t,e.length,n,i,s))===0)throw Error("Segmentation failed.");this.j?.ma(a);let l=this.l.HEAPU32[n/4],c=this.l.HEAPU32[i/4];var o=new Float32Array(this.l.HEAPU8.buffer,r,this.l.HEAPU32[s/4]/4);let h=new Float32Array(o);if(o=l*c,(h instanceof Uint8Array||h instanceof Float32Array)&&h.length!==o)throw Error("Unsupported channel count: "+h.length/o);return new $t([h],!0,!1,this.h.l.canvas??void 0,this.u,l,c)}finally{t!==0&&this.l._free(t),n!==0&&this.l._free(n),r!==0&&this.l._free(r)}}o(){this.i!==0&&(this.j?.ia(),this.l._interactive_segmenter_close(this.i),this.i=0),this.m!==0&&(this.l._free(this.m),this.m=0);var t=new nu;if(this.delegate==="GPU"){var e=new a1;As(t,2,Es,e)}else Ti(e=new Tw,1,4),As(t,1,Es,e);if(De(this.baseOptions,0,3,t),t=Hw(this.baseOptions),e=this.l._malloc(t.length),this.l.HEAPU8.set(t,e),this.i=this.l._interactive_segmenter_create(e,t.length),this.l._free(e),this.i===0)throw Error("Failed to create native InteractiveSegmenter engine.");this.j?.ja()}close(){this.i!==0&&(this.l._interactive_segmenter_close(this.i),this.i=0),this.m!==0&&(this.l._free(this.m),this.m=0),this.u.close(),super.close()}};async function DA(t){var e=t.modelAssetBuffer;if(t=t.modelAssetPath,e&&t)throw Error("Cannot set both baseOptions.modelAssetPath and baseOptions.modelAssetBuffer.");if(e instanceof Uint8Array)return e;if(e)return(async function(n){for(var i=[],s=0;;){let{done:r,value:a}=await n.read();if(r)break;i.push(a),s+=a.byteLength}n=new Uint8Array(s),s=0;for(let r of i)n.set(r,s),s+=r.byteLength;return n})(e);if(!t)throw Error("Specify either baseOptions.modelAssetPath or modelAssetBuffer.");if(!(e=await fetch(t.toString())).ok)throw Error(`Failed to fetch model (${e.status}): ${t}`);return new Uint8Array(await e.arrayBuffer())}function Or(t,e){if(!Number.isInteger(e)||e<=0||e>2**31-1)throw Error(`Cannot allocate ${e} bytes of Wasm memory.`);if(!(t=t._malloc(e)))throw Error(`Failed to allocate ${e} bytes of Wasm memory.`);return t}function tl(t){if(!Number.isInteger(t)||t<-(2**31)||t>2**31-1)throw Error(`The object id must be a 32-bit integer, got ${t}.`)}async function wf(t,e){var n=e.baseOptions??{},i=(function(d){if((d=d??"GPU")!=="CPU"&&d!=="GPU")throw Error(`Unsupported delegate: ${String(d)}`);return d})(n.delegate),s=e.gpuOptions?.device,r=(function(d){switch(d){case"NONE":return 0;case"OBJECT_MASKS":return 1;case"CATEGORY_MASK":return 2;default:throw Error(`Unsupported maskType: ${d}`)}})(e.maskType??"OBJECT_MASKS"),a=e.maskColors??[];for(var o of a)if(o.length!==4)throw Error("Each maskColors entry must be [r, g, b, a].");if((n=await DA(n)).byteLength===0)throw Error("The model asset is empty.");(o=await $1(Ut,t.wasmLoaderPath,null,null,{locateFile:d=>d.endsWith(".wasm")?t.wasmBinaryPath.toString():d})).delegate=i,o.i=z1("MaskTracker","VIDEO",o.ha());var l=o.h,c=0,h=0;try{if(i==="GPU"&&s)l.preinitializedWebGPUDevice=s;else if(i==="GPU"){let u=l.preinitializedWebGPUDevice!==void 0;if(!await EA(l))throw Error("The GPU delegate needs WebGPU on a hardware GPU, which is not available.");u||(o.u=l.preinitializedWebGPUDevice??null)}if(c=Or(l,n.byteLength),l.HEAPU8.set(n,c),a.length>0)for(h=Or(l,4*a.length*4),s=0;s<a.length;++s)l.HEAPF32.set(a[s],(h>>2)+4*s);let d=await l.ccall("mask_tracker_create","number","number number number number number number number".split(" "),[c,n.byteLength,i==="GPU"?1:0,r,e.enableRoiTracking===!1?0:1,h,a.length],{async:!0});if(!d)throw Error(`MaskTracker.create failed: ${Jp(o)}`);return o.handle=d,o.i.ja(),o}catch(d){try{o.i.close()}finally{rx(o)}throw d}finally{c&&l._free(c),h&&l._free(h)}}function Jp(t,e=0){return t.D.splice(e).join(" ")||"Unknown error"}function rx(t){var e=t.u;e&&(t.u=null,(t=t.h).preinitializedWebGPUDevice===e&&(t.preinitializedWebGPUDevice=void 0),t=typeof(t=globalThis.Module)=="object"&&t!==null?t:null,t?.preinitializedWebGPUDevice===e&&(t.preinitializedWebGPUDevice=void 0),e.destroy())}function cu(t,e,n,i,s){var r=t.D.length;if(n=t.h.ccall(n,"number",i,s),t=Jp(t,r),!n)throw Error(`${e} failed: ${t}`)}function Ms(t){if(!t.handle||t.m)throw Error("MaskTracker is closed.")}function O_(t,e,n,i,s){var r=s.positivePoints??[],a=s.negativePoints??[],o=r.length+a.length,l=0;try{if(o>0){let h=(l=Or(t.h,3*o*4))>>2;for(let d=0;d<r.length;++d)t.h.HEAPF32[h]=r[d].x,t.h.HEAPF32[h+1]=r[d].y,t.h.HEAPF32[h+2]=1,h+=3;for(r=0;r<a.length;++r)t.h.HEAPF32[h]=a[r].x,t.h.HEAPF32[h+1]=a[r].y,t.h.HEAPF32[h+2]=0,h+=3}let c=s.box;cu(t,e,n,"number number number number number number number number number".split(" "),[t.handle,i,l,o,c?1:0,c?c.left:0,c?c.top:0,c?c.right:0,c?c.bottom:0])}finally{l&&t.h._free(l)}}function B_(t,e,n,i,s){var r=s.positiveStrokes??[];s=s.negativeStrokes??[];var a=[...r,...s],o=0;for(var l of a)o+=l.points.length;var c=l=0;try{a.length>0&&(l=Or(t.h,4*a.length)),o>0&&(c=Or(t.h,2*o*4)),o=c>>2;for(let h=0;h<a.length;++h){let d=a[h].points;t.h.HEAP32[(l>>2)+h]=d.length;for(let u of d)t.h.HEAPF32[o]=u.x,t.h.HEAPF32[o+1]=u.y,o+=2}cu(t,e,n,"number number number number number number".split(" "),[t.handle,i,c,l,r.length,s.length])}finally{l&&t.h._free(l),c&&t.h._free(c)}}function k_(t){if(!t.H){t.H=!0;try{if(t.j&&(t.h._free(t.j),t.j=0,t.F=0),t.handle){let e=t.handle;t.handle=0,t.h.ccall("mask_tracker_close",null,["number"],[e])}}finally{try{t.i?.ia(),t.i?.close()}finally{rx(t)}}}}Un.prototype.close=Un.prototype.close,Un.prototype.segment=Un.prototype.segment,Un.prototype.setImage=Un.prototype.G,Un.prototype.setOptions=Un.prototype.C,Un.createFromModelPath=async function(t,e){var{O:n,value:i}=await Na(t,e,()=>Dr());return kh(Un,bf(),n,{baseOptions:{modelAssetPath:i}})},Un.createFromModelBuffer=async function(t,e){var{O:n,value:i}=await Na(t,e,()=>Dr());return kh(Un,bf(),n,{baseOptions:{modelAssetBuffer:i}})},Un.createFromOptions=async function(t,e){var{O:n,value:i}=await Na(t,e,()=>Dr());return t=i.canvas??bf(),kh(Un,t,n,i)};var Ut=class{constructor(t){this.handle=0,this.delegate="GPU",this.J=0,this.u=null,this.U=new cA,this.H=this.m=this.A=!1,this.F=this.j=0,this.v=this.o=null,this.D=[],this.h=t,this.h.errorListener=(e,n)=>{this.D.push(n)}}G(t,e){Ms(this),tl(t),O_(this,`addObject(${t})`,"mask_tracker_add_object",t,e)}L(t,e){Ms(this),tl(t),B_(this,`addObjectFromStrokes(${t})`,"mask_tracker_add_object_from_strokes",t,e)}ca(t,e){Ms(this),tl(t),O_(this,`updateObject(${t})`,"mask_tracker_update_object",t,e)}ea(t,e){Ms(this),tl(t),B_(this,`updateObjectFromStrokes(${t})`,"mask_tracker_update_object_from_strokes",t,e)}M(){return Ms(this),this.h.ccall("mask_tracker_supports_strokes","number",["number"],[this.handle])!==0}I(t){Ms(this),tl(t),cu(this,`removeObject(${t})`,"mask_tracker_remove_object",["number","number"],[this.handle,t])}K(){Ms(this),cu(this,"reset()","mask_tracker_reset",["number"],[this.handle])}async R(t,e){if(Ms(this),!Number.isFinite(e)||Math.abs(e)>Number.MAX_SAFE_INTEGER)throw Error(`timestampMs must be a finite number, got ${e}.`);var n=(function(a,o){if(typeof ImageData<"u"?o instanceof ImageData:"data"in o)return o;var l=typeof HTMLVideoElement<"u"&&o instanceof HTMLVideoElement?o.videoWidth:o.width,c=typeof HTMLVideoElement<"u"&&o instanceof HTMLVideoElement?o.videoHeight:o.height;if(l<=0||c<=0)throw Error("Input video/canvas has zero dimensions.");if(!a.o)if(typeof document<"u"){var h=document.createElement("canvas");a.o=h,a.v=h.getContext("2d",{willReadFrequently:!0})}else{if(typeof OffscreenCanvas>"u")throw Error("Canvas is not supported in this environment.");h=new OffscreenCanvas(l,c),a.o=h,a.v=h.getContext("2d",{willReadFrequently:!0})}if(a.o.width===l&&a.o.height===c||(a.o.width=l,a.o.height=c),!a.v)throw Error("Failed to obtain 2D canvas context.");return a.v.clearRect(0,0,l,c),a.v.drawImage(o,0,0,l,c),a.v.getImageData(0,0,l,c)})(this,t);t=n.width;var i=n.height,s=n.data,r=s.byteLength;if(!(s instanceof Uint8ClampedArray)||t<=0||i<=0||r!==t*i*4)throw Error("The input image must hold 8-bit RGBA pixels.");return await(async function(a,o){return new Promise((l,c)=>{a.j.push(()=>{o().then(l,c).finally(()=>{a.h=!1,s_(a)})}),s_(a)})})(this.U,()=>(async function(a,o,l){Ms(a);var c=o.width,h=o.height,d=(o=o.data).byteLength;d>a.F&&(a.j&&(a.h._free(a.j),a.j=0,a.F=0),a.j=Or(a.h,d),a.F=d),a.h.HEAPU8.set(o,a.j),a.A=!0;try{var u=a.J++;a.delegate==="GPU"?a.i?.la(u):a.i?.ka(u);try{var p=await a.h.ccall("mask_tracker_track_for_video","number","number number number number number number".split(" "),[a.handle,a.j,d,c,h,l],{async:!0})}catch(M){throw a.D.length=0,M}if(!p)throw Error(`trackForVideo() failed: ${Jp(a)}`);a.D.length=0,a.i?.ma(u);let _=a.h.ccall("mask_tracker_result_object_count","number",["number"],[a.handle]),v=a.h.ccall("mask_tracker_result_mask_width","number",["number"],[a.handle]),f=a.h.ccall("mask_tracker_result_mask_height","number",["number"],[a.handle]),m=Or(a.h,28);c=m+4,h=[];try{for(u=0;u<_;++u){if(!a.h.ccall("mask_tracker_result_object_meta","number",["number","number","number","number"],[a.handle,u,m,c]))throw Error(`trackForVideo() failed to read object ${u}.`);p=c>>2;let M,A=a.h.ccall("mask_tracker_result_object_mask_ptr","number",["number","number"],[a.handle,u]);if(A&&v>0&&f>0){let b=new Uint8ClampedArray(v*f*4);b.set(a.h.HEAPU8.subarray(A,A+b.length)),M=new ImageData(b,v,f)}h.push({id:a.h.HEAP32[m>>2],score:a.h.HEAPF32[p],iouPrediction:a.h.HEAPF32[p+1],boundingBox:{left:a.h.HEAPF32[p+2],top:a.h.HEAPF32[p+3],right:a.h.HEAPF32[p+4],bottom:a.h.HEAPF32[p+5]},mask:M})}}finally{a.h._free(m)}let S,T=a.h.ccall("mask_tracker_result_category_mask_ptr","number",["number"],[a.handle]);if(T&&v>0&&f>0){let M=new Uint8ClampedArray(v*f*4);M.set(a.h.HEAPU8.subarray(T,T+M.length)),S=new ImageData(M,v,f)}return{objects:h,categoryMask:S,timestampMs:l}}finally{if(a.A=!1,a.m)try{k_(a)}catch(_){console.error("MaskTracker.close() failed:",_)}}})(this,n,e))}close(){this.m||(this.m=!0,this.A||k_(this))}ha(){if(typeof this.h._mediapipeLoggerGetEncodedApiKey=="function")try{let t=this.h._mediapipeLoggerGetEncodedApiKey();return t?atob(this.h.UTF8ToString(t)):void 0}catch{}}};Ut.prototype.close=Ut.prototype.close,Ut.prototype.trackForVideo=Ut.prototype.R,Ut.prototype.reset=Ut.prototype.K,Ut.prototype.removeObject=Ut.prototype.I,Ut.prototype.supportsStrokes=Ut.prototype.M,Ut.prototype.updateObjectFromStrokes=Ut.prototype.ea,Ut.prototype.updateObject=Ut.prototype.ca,Ut.prototype.addObjectFromStrokes=Ut.prototype.L,Ut.prototype.addObject=Ut.prototype.G,Ut.createFromModelBuffer=function(t,e,n="GPU"){return wf(t,{baseOptions:{modelAssetBuffer:e,delegate:n}})},Ut.createFromModelPath=function(t,e,n="GPU"){return wf(t,{baseOptions:{modelAssetPath:e,delegate:n}})},Ut.createFromOptions=wf;var ri=class extends li{constructor(t,e){super(new ts(t,e),"input_frame_gpu","norm_rect",!1),this.m={detections:[]},De(t=this.i=new N1,0,1,e=new zt)}D(){return"ObjectDetector"}get baseOptions(){return dt(this.i,zt,1)}set baseOptions(t){De(this.i,0,1,t)}C(t){return t.displayNamesLocale!==void 0?Xe(this.i,2,ws(t.displayNamesLocale)):"displayNamesLocale"in t&&Xe(this.i,2),t.maxResults!==void 0?Ti(this.i,3,t.maxResults):"maxResults"in t&&Xe(this.i,3),t.scoreThreshold!==void 0?Pe(this.i,4,t.scoreThreshold):"scoreThreshold"in t&&Xe(this.i,4),t.categoryAllowlist!==void 0?Yh(this.i,5,t.categoryAllowlist):"categoryAllowlist"in t&&Xe(this.i,5),t.categoryDenylist!==void 0?Yh(this.i,6,t.categoryDenylist):"categoryDenylist"in t&&Xe(this.i,6),this.v(t)}u(t,e){return this.m={detections:[]},rs(this,t,e),this.m}A(t,e,n){return this.m={detections:[]},as(this,t,n,e),this.m}o(){var t=new hi;jt(t,"input_frame_gpu"),jt(t,"norm_rect"),vt(t,"detections");var e=new Ri;Ps(e,aA,this.i);var n=new $n;oi(n,2,"mediapipe.tasks.vision.ObjectDetectorGraph"),kt(n,"IMAGE:input_frame_gpu"),kt(n,"NORM_RECT:norm_rect"),ut(n,"DETECTIONS:detections"),n.C(e),Ci(t,n),this.h.attachProtoVectorListener("detections",(i,s)=>{for(let r of i)i=g1(r),this.m.detections.push(O1(i));Ce(this,s)}),this.h.attachEmptyPacketListener("detections",i=>{Ce(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};ri.prototype.detectForVideo=ri.prototype.A,ri.prototype.detect=ri.prototype.u,ri.prototype.setOptions=ri.prototype.C,ri.createFromModelPath=function(t,e){return ss(ri,t,e)},ri.createFromModelBuffer=function(t,e){return is(ri,t,e)},ri.createFromOptions=function(t,e){return ns(ri,t,e)};var jf=class{constructor(t,e,n){this.landmarks=t,this.worldLandmarks=e,this.segmentationMasks=n}close(){this.segmentationMasks?.forEach(t=>{t.close()})}};function z_(t){t.landmarks=[],t.worldLandmarks=[],t.segmentationMasks=void 0}function G_(t){try{let e=new jf(t.landmarks,t.worldLandmarks,t.segmentationMasks);if(!t.u)return e;t.u(e)}finally{Bp(t)}}jf.prototype.close=jf.prototype.close;var cn=class extends li{constructor(t,e){super(new ts(t,e),"image_in","norm_rect",!1),this.landmarks=[],this.worldLandmarks=[],this.outputSegmentationMasks=!1,De(t=this.i=new F1,0,1,e=new zt),this.A=new R1,De(this.i,0,3,this.A),this.m=new T1,De(this.i,0,2,this.m),Ti(this.m,4,1),Pe(this.m,2,.5),Pe(this.A,2,.5),Pe(this.i,4,.5)}D(){return"PoseLandmarker"}get baseOptions(){return dt(this.i,zt,1)}set baseOptions(t){De(this.i,0,1,t)}C(t){return"numPoses"in t&&Ti(this.m,4,t.numPoses??1),"minPoseDetectionConfidence"in t&&Pe(this.m,2,t.minPoseDetectionConfidence??.5),"minTrackingConfidence"in t&&Pe(this.i,4,t.minTrackingConfidence??.5),"minPosePresenceConfidence"in t&&Pe(this.A,2,t.minPosePresenceConfidence??.5),"outputSegmentationMasks"in t&&(this.outputSegmentationMasks=t.outputSegmentationMasks??!1),this.v(t)}G(t,e,n){var i=typeof e!="function"?e:{};return this.u=typeof e=="function"?e:n,z_(this),rs(this,t,i),G_(this)}I(t,e,n,i){var s=typeof n!="function"?n:{};return this.u=typeof n=="function"?n:i,z_(this),as(this,t,s,e),G_(this)}o(){var t=new hi;jt(t,"image_in"),jt(t,"norm_rect"),vt(t,"normalized_landmarks"),vt(t,"world_landmarks"),vt(t,"segmentation_masks");var e=new Ri;Ps(e,oA,this.i);var n=new $n;oi(n,2,"mediapipe.tasks.vision.pose_landmarker.PoseLandmarkerGraph"),kt(n,"IMAGE:image_in"),kt(n,"NORM_RECT:norm_rect"),ut(n,"NORM_LANDMARKS:normalized_landmarks"),ut(n,"WORLD_LANDMARKS:world_landmarks"),n.C(e),Ci(t,n),Op(this,t),this.h.attachProtoVectorListener("normalized_landmarks",(i,s)=>{this.landmarks=[];for(let r of i)i=xl(r),this.landmarks.push(yl(i));Ce(this,s)}),this.h.attachEmptyPacketListener("normalized_landmarks",i=>{this.landmarks=[],Ce(this,i)}),this.h.attachProtoVectorListener("world_landmarks",(i,s)=>{this.worldLandmarks=[];for(let r of i)i=La(r),this.worldLandmarks.push(Da(i));Ce(this,s)}),this.h.attachEmptyPacketListener("world_landmarks",i=>{this.worldLandmarks=[],Ce(this,i)}),this.outputSegmentationMasks&&(ut(n,"SEGMENTATION_MASK:segmentation_masks"),au(this,"segmentation_masks"),this.h.ta("segmentation_masks",(i,s)=>{this.segmentationMasks=i.map(r=>lu(this,r,!0,!this.u)),Ce(this,s)}),this.h.attachEmptyPacketListener("segmentation_masks",i=>{this.segmentationMasks=[],Ce(this,i)})),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};cn.prototype.detectForVideo=cn.prototype.I,cn.prototype.detect=cn.prototype.G,cn.prototype.setOptions=cn.prototype.C,cn.createFromModelPath=function(t,e){return ss(cn,t,e)},cn.createFromModelBuffer=function(t,e){return is(cn,t,e)},cn.createFromOptions=function(t,e){return ns(cn,t,e)},cn.POSE_CONNECTIONS=sx,Et("module$exports$google3$third_party$mediapipe$tasks$web$vision$pose_landmarker$pose_landmarker.PoseLandmarker.POSE_CONNECTIONS",cn.POSE_CONNECTIONS);var $r,NA=t=>document.getElementById(t),FA={},or=(t,e,n)=>FA[t]??=UA(t,e,n);async function UA(t,e,n){let i=NA(t);if(!i)return e;let s=Uint8Array.from(atob(i.textContent.trim()),a=>a.charCodeAt(0)),r=await new Response(new Blob([s]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();return URL.createObjectURL(new Blob([r],{type:n}))}async function ax(){if($r)return $r;let t={wasmLoaderPath:await or("ia-js","./ia/vision.js","text/javascript"),wasmBinaryPath:await or("ia-wasm","./ia/vision.wasm","application/wasm")},e=await or("ia-modele","./ia/pose_lite.task","application/octet-stream"),n=i=>({baseOptions:{modelAssetPath:e,delegate:i},runningMode:"VIDEO",numPoses:1,minPoseDetectionConfidence:.5,minTrackingConfidence:.5});try{$r=await cn.createFromOptions(t,n("GPU"))}catch(i){console.warn("GPU indisponible",i),$r=await cn.createFromOptions(t,n("CPU"))}return $r}var Du=class{constructor(e){this.v=e,this.fps=0,this.dernier=0}async ouvre(e){this.ferme();let n={width:{ideal:640},height:{ideal:480},frameRate:{ideal:60}};e==="avant"?n.facingMode="user":e==="arriere"?n.facingMode={ideal:"environment"}:n.deviceId={exact:e};let i=this.flux=await navigator.mediaDevices.getUserMedia({video:n,audio:!1});this.v.srcObject=i,await this.v.play(),this.n=(this.n||0)+1,this.boucle(this.n)}ferme(){this.flux?.getTracks().forEach(e=>e.stop()),this.flux=null,this.n=(this.n||0)+1}boucle(e){let n=(s,r)=>{if(e!==this.n)return;let a=r?.presentedFrames;if(a){let o=performance.now();this.pf?o-this.pf[1]>2e3&&(this.brut=Math.round((a-this.pf[0])/(o-this.pf[1])*1e3),this.pf=[a,o]):this.pf=[a,o]}if($r&&this.v.videoWidth){let o=Math.max(this.dernier+1,performance.now()),l=r?.captureTime??s??o;if(Math.abs(o-l)>400&&(l=o),this.dernier){let c=1e3/(o-this.dernier);this.fps=this.fps?this.fps+(c-this.fps)*.05:c}this.dernier=o;try{let c=$r.detectForVideo(this.v,o);this.points=c.landmarks[0]||null;let h=performance.now()-o;this.duree=this.duree?this.duree+(h-this.duree)*.05:h,this.quand?.(this.points,this.v.videoWidth/this.v.videoHeight,l/1e3)}catch(c){console.error(c)}}i()},i=()=>this.v.requestVideoFrameCallback?this.v.requestVideoFrameCallback(n):requestAnimationFrame(s=>n(s));i()}};var Kp=300,OA=(t,e,n,i)=>{let s=n*(i?3.2:2.2);return{x:t-s/2,y:e-s/2,c:s}};function BA(t,e,n,i,s){let r=e.c/Kp,a=null;for(let o of t){let l=e.x+o.originX*r,c=e.y+o.originY*r,h=o.width*r,d=o.height*r;Math.hypot(Math.max(l-n,n-l-h,0),Math.max(c-i,i-c-d,0))>s*.5||Math.max(h,d)>s*2.6||(!a||o.score>a.score)&&(a={score:o.score,x:l,y:c,w:h,h:d,bx:n+2*(l+h/2-n),by:i+2*(c+d/2-i)})}return a}var Nu=class{constructor(){this.pret=!1,this.occupe=!1,this.dernier=0,this.vue=null,this.essais=0,this.vues=0}async charge(){if(this.w)return;let e=async r=>r.startsWith("blob:")?(await fetch(r)).blob():new URL(r,document.baseURI).href,n=await or("ia-raquette","./raquette.js?v=4","text/javascript"),i={wasmLoaderPath:await e(await or("ia-js","./ia/vision.js","text/javascript")),wasmBinaryPath:await e(await or("ia-wasm","./ia/vision.wasm","application/wasm"))},s=await e(await or("ia-objets","./ia/objets.tflite","application/octet-stream"));this.w=new Worker(n),this.w.onerror=r=>{this.erreur=r.message||"erreur",this.pret=!1},this.w.onmessage=({data:r})=>{if(r.pret){this.pret=!0;return}if(r.erreur){this.erreur=r.erreur,this.occupe=!1,r.boites||(this.pret=!1),console.warn("raquette",r.erreur);return}this.occupe=!1;let a=this.demande;if(!a)return;let o=BA(r.boites,a.z,a.mx,a.my,a.buste);this.essais++,this.duree=performance.now()-a.t0,o||(this.large=!this.large),o&&(this.vues++,this.vue={...o,mx:a.mx,my:a.my,buste:a.buste,t:a.t}),this.quand?.(o,a)},this.w.postMessage({charge:{wasm:i,modele:s}})}async cherche(e,n,i,s,r,a=250){let o=performance.now();if(!this.pret||this.occupe||o-this.dernier<Math.max(a,(this.duree||0)*1.6))return;this.occupe=!0,this.dernier=o;let l=e.videoWidth,c=e.videoHeight,h=n.x*l,d=n.y*c,u=i*c,p=OA(h,d,u,this.large);try{let _=await createImageBitmap(e,Math.round(p.x),Math.round(p.y),Math.round(p.c),Math.round(p.c),{resizeWidth:Kp,resizeHeight:Kp});this.demande={z:p,mx:h,my:d,buste:u,t:s,t0:o,vite:r},this.w.postMessage({image:_},[_])}catch{this.occupe=!1}}};var cx=[0,11,12,13,14,15,16,23,24],Zp=t=>Math.round(t*1e4)/1e4,lr={cd:"Coup droit",rv:"Revers"},Sl={doux:"doucement",moyen:"moyen",fort:"fort"},ox=2.1,zA=2;var lx=t=>t.length?t.reduce((e,n)=>e+n,0)/t.length:null;function GA(t=3){let e=[{calme:"immobile",texte:"Ne bouge pas",dure:5},{calme:"appuis",texte:"Petits pas sur place, sans frapper",dure:6}];for(let n=1;n<=t;n++)for(let i in lr)for(let s in Sl)e.push({cote:i,force:s,tour:n,texte:`${lr[i]}, ${Sl[s]}`});return e}var Uu=class{constructor({main:e=1,seuil:n=3,evt:i=()=>{},etapes:s=GA()}){Object.assign(this,{main:e,seuil:n,evt:i,etapes:s}),this.i=-1,this.seqs=[],this.t1=0,this.reprises=0}tick(e){if(this.fini)return;if(this.i<0)return this.t1||=e+1,e<this.t1?void 0:this.suivante(e);let n=this.etapes[this.i];if(!n.calme&&!this.top&&e>=this.t0+ox&&(this.top=e,this.evt("top")),this.attend&&e>=this.attend)return this.suivante(e);!this.attend&&e>=this.t0+(n.calme?n.dure+1.5:ox+zA)&&this.cloture(e)}suivante(e){if(this.attend=0,this.i++,this.i>=this.etapes.length){this.fini=!0,this.evt("fin");return}this.t0=e,this.top=0,this.seq={...this.etapes[this.i],trames:[],buste:this.buste||0,total:0},this.evt("consigne",{texte:this.seq.texte,n:this.i+1,sur:this.etapes.length})}trame(e,n,i,s,r){!this.seq||this.attend||this.fini||this.seq.calme&&i<this.t0+1.5||(this.ratio=n,r&&(this.buste=r),this.seq.total++,s&&this.seq.trames.push([Math.round((i-this.t0)*1e3),...cx.flatMap(a=>[Zp(e[a].x),Zp(e[a].y),Zp(e[a].visibility??1)])]))}cloture(e){let n=this.seq;if(this.attend=e+1.1,n.trames.length<Math.max(8,n.total*.6)&&this.reprises<4){this.reprises++,this.i--,this.evt("vu",{refaire:!0});return}n.topMs=this.top?Math.round((this.top-this.t0)*1e3):null,this.seqs.push(n);let i=Fu(n,this.seuil,this.main,this.ratio);this.evt("vu",{calme:n.calme,attendu:n.cote,vus:i})}};function Fu(t,e,n,i){let s=new Yr({main:n,seuil:e}),r=[];s.buste=t.buste;for(let a of t.trames){let o=Array.from({length:33},()=>({x:.5,y:.5,visibility:0}));cx.forEach((c,h)=>o[c]={x:a[1+3*h],y:a[2+3*h],visibility:a[3+3*h]});let l=s.ajoute(o,i,a[0]/1e3);l&&r.push(l)}return r}function hx(t,e,n,i){let s=t.filter(f=>f.cote),r=t.filter(f=>f.calme),a=f=>{let m=0,S=0,T=0;for(let M of s){let A=Fu(M,f,e,n);A[0]?.cote===M.cote&&m++,S+=Math.max(0,A.length-1)}for(let M of r)T+=Fu(M,f,e,n).length;return{th:f,ok:m,doubles:S,faux:T,n:m*2-S-T*1.5}},o=[];for(let f=2;f<=9;f+=.5)o.push(a(f));let l=Math.max(...o.map(f=>f.n)),c=o.filter(f=>f.n===l),h=a(i),d=h.n>=l||Math.max(...o.map(f=>f.ok))<s.length/2?h:c[c.length>>1],u=s.map(f=>{let m=Fu(f,d.th,e,n),S=m[0];return{cote:f.cote,force:f.force,tour:f.tour,vu:S?.cote||null,v:S?+S.vitesse.toFixed(1):null,montee:S?+S.montee.toFixed(2):null,apresTop:S&&f.topMs?Math.round(S.t*1e3-f.topMs):null,nb:m.length}}),p={},_={};for(let f in lr){p[f]={};for(let T in Sl)p[f][T]=lx(u.filter(M=>M.cote===f&&M.force===T&&M.vu===f).map(M=>M.v));let{doux:m,fort:S}=p[f];m&&S&&S>m*1.2&&(_[f]=[+m.toFixed(1),+S.toFixed(1)])}let v=t.flatMap(f=>f.trames.slice(1).map((m,S)=>m[0]-f.trames[S][0])).filter(f=>f>0);return{seuil:d.th,avant:h,choisi:d,detail:u,vit:p,echelle:_,fps:v.length?Math.round(1e3/lx(v)):0,trou:v.length?Math.max(...v):0}}var Qp=t=>Math.round(t*.5*3.6);var pe=t=>document.getElementById(t),im=(t,e)=>{try{return JSON.parse(localStorage.getItem(t))??e}catch{return e}},eo=(t,e)=>{try{localStorage.setItem(t,JSON.stringify(e))}catch{}},px=/Android|iPhone|iPad/i.test(navigator.userAgent),Ve=Object.assign({niveau:"moyen",mode:"match",main:1,cam:"avant",jeux:3,seuil:3,voix:!0,retard:null,echelle:null},im("tennis-tv-opt",{})),Ns=new Rh(pe("jeu")),un=new Du(pe("video")),Rn=new Nu,Li=null,mx=null,lt=null,ft=null,sn="menu",vn=null,Ou=null,ls=!1,zu=0,Bu=0,to=0,sm=0,Za=null,ux=0,hr=!1,Di=()=>performance.now()/1e3,rm={match:"Match",cd:"Coup droit",rv:"Revers",alterne:"Alterné",hasard:"Au hasard",reglage:"Réglage du retard",enreg:"Enregistrement"},Pi,no=(t,e,n,i="triangle",s=0)=>{if(!Pi)return;let r=Pi.currentTime,a=Pi.createGain();a.gain.setValueAtTime(n,r),a.gain.exponentialRampToValueAtTime(.001,r+e),a.connect(Pi.destination);let o=Pi.createOscillator();if(o.type=i,o.frequency.setValueAtTime(t,r),o.frequency.exponentialRampToValueAtTime(t*.5,r+e),o.connect(a),o.start(r),o.stop(r+e),s){let l=Pi.sampleRate*e|0,c=Pi.createBuffer(1,l,Pi.sampleRate),h=c.getChannelData(0);for(let u=0;u<l;u++)h[u]=(Math.random()*2-1)*(1-u/l)*s;let d=Pi.createBufferSource();d.buffer=c,d.connect(a),d.start()}},VA=t=>{Ve.voix&&am(t)},am=t=>{if(!window.speechSynthesis)return;speechSynthesis.cancel();let e=new SpeechSynthesisUtterance(t);e.lang="fr-FR",e.rate=1.1,speechSynthesis.speak(e)};function ur(t){sn=t;for(let e of["menu","place","bilan"])pe(e).hidden=e!==t;pe("hud").hidden=t!=="jeu",pe("vue").hidden=ls||t==="menu"||t==="bilan",pe("vue").className=t,pe("pause").hidden=!0}function Vu(){document.querySelectorAll("[data-o]").forEach(e=>{let[n,i]=e.dataset.o.split(":");e.classList.toggle("on",String(Ve[n])===i)}),pe("seuil").value=13-Ve.seuil,pe("voix").checked=Ve.voix,pe("retard").textContent=Ve.retard?`Retard réglé : coup droit ${Math.round(Ve.retard.cd*1e3)} ms, revers ${Math.round(Ve.retard.rv*1e3)} ms.`:"Retard pas encore réglé. Commence par là la première fois.";let t=im("tennis-tv-seances",[]).slice(-10).reverse();pe("histo").innerHTML=t.length?"<tr><th>Date</th><th>Séance</th><th>Résultat</th><th>Coup droit</th><th>Revers</th><th>Échange</th></tr>"+t.map(e=>`<tr><td>${new Date(e.debut).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"})}</td><td>${rm[e.mode]}, ${Tl[e.niveau].nom.toLowerCase()}</td><td>${e.score||"-"}</td><td>${em(e.cd)}</td><td>${em(e.rv)}</td><td>${e.echange_max||"-"}</td></tr>`).join(""):"<tr><td>Aucune séance pour le moment.</td></tr>"}var em=t=>t.n?`${t.ok}/${t.n} (${Math.round(t.ok/t.n*100)} %)`:"-";document.addEventListener("click",t=>{let e=t.target.closest("[data-o]");if(!e)return;let[n,i]=e.dataset.o.split(":");Ve[n]=isNaN(i)?i:+i,eo("tennis-tv-opt",Ve),Vu()});pe("seuil").oninput=t=>{Ve.seuil=13-t.target.value,eo("tennis-tv-opt",Ve)};pe("voix").onchange=t=>{Ve.voix=t.target.checked,eo("tennis-tv-opt",Ve)};async function HA(){try{let t=(await navigator.mediaDevices.enumerateDevices()).filter(e=>e.kind==="videoinput"&&e.label);if(t.length<2||px)return;pe("cams").innerHTML=t.map(e=>`<button data-o="cam:${e.deviceId}">${e.label.replace(/[<>&]/g,"")}</button>`).join(""),Vu()}catch{}}var os="match",om;async function Hu(t,e){os=t,ls=e,Pi||=new(window.AudioContext||window.webkitAudioContext),Pi.resume();try{await document.documentElement.requestFullscreen?.(),px&&await screen.orientation?.lock?.("landscape")}catch{}try{om=await navigator.wakeLock?.request("screen")}catch{}if(ft=new Yr({main:Ve.main,seuil:Ve.seuil}),Ns.main=null,lt=null,Li=null,pe("suivi").textContent="",pe("consigne").className="",Rn.vue=null,e)return Wu();ur("place"),Bu=cr=ku=0,cm=-9,hm=nm=Gu=!1,pe("demarre").hidden=!0,hr=!0;try{qr("Chargement de l'analyse du mouvement…");let n=ax();await un.ouvre(Ve.cam).catch(i=>{throw{cam:i}}),HA(),await n,nm=!0,pe("demarre").hidden=!1,Rn.charge().catch(i=>{Rn.erreur=String(i)})}catch(n){console.error(n);let i=n.cam?.name;qr(navigator.mediaDevices?i==="NotAllowedError"?"Caméra refusée : autorise-la dans la barre d'adresse, puis recommence.":n.cam?"Caméra introuvable ou déjà utilisée par une autre appli.":"L'analyse du mouvement n'a pas pu démarrer sur cet appareil.":"La caméra est bloquée ici : ouvre le jeu depuis une adresse https ou directement sur l'ordinateur.")}}var qr=t=>{pe("consigne").textContent!==t&&(pe("consigne").textContent=t)};function Wu(){if(os==="enreg")return JA();ur("jeu"),vn=null,zu=0,sm=0,Za=null,to=Date.now(),Ou=ft?.pos?.corps??0,hr=!0;let t=ls?{cd:0,rv:0}:Ve.retard||{cd:.12,rv:.12};lt=new El({niveau:Ve.niveau,mode:os,jeux:Ve.jeux,main:Ve.main,retard:{...t},echelle:Ve.echelle,balles:os==="reglage"?14:20,evt:XA}),tm(os==="reglage"?"Frappe quand la balle est dans le cercle":rm[os],2),pe("retour").textContent="",_x()}un.quand=(t,e,n)=>{if(QA(t),!ft)return;if(!t){ft.complet=!1,n-ft.hautVu>.35&&(ft.leve=0),sn==="place"&&(Gu=!1);return}let i=ft.ajoute(t,e,n),s=Di(),r=ft.leve&&n-ft.leve>.6;if(ft.complet&&(sn==="jeu"&&lt?.phase==="versJoueur"&&Math.abs(s-lt.tc)<.45||Rn.cherche(un.v,t[Ve.main>0?16:15],ft.buste,s,ft.v>ft.seuil,sn==="jeu"?350:250),jA(s)),sn==="enreg"){Li?.trame(t,e,s,ft.complet,ft.buste);return}if(ft.leve||(hr=!1),sn==="place")Gu=!0,ft.complet&&(cm=s);else if(sn==="bilan")r&&!hr&&(ft.leve=0,Wu());else if(sn==="jeu"&&ft.complet){if(zu=0,Ns.main=ft.pos,vn){(vn.auto||r&&!hr)&&lm();return}let a=ft.pos.corps;lt.pas=(a-Ou)/.5,Za===null?Za=a:Math.abs(a-Za)>.08&&(sm+=Math.abs(a-Za),Za=a),lt.phase==="attente"&&(Ou+=(a-Ou)*.03),i&&lt.frappe(i,s)}};function Xu(t){vn||sn!=="jeu"||lt.fini||(vn={t:Di(),auto:t},hr=!0,pe("pause").hidden=!1,pe("ptxt").textContent=t?"Je ne te vois plus. Reviens devant la caméra pour reprendre.":"Pause. Lève la main pour reprendre.")}function lm(){let t=Di()-vn.t;vn=null,pe("pause").hidden=!0,lt.decale(t),Ns.advCoup+=t,bl+=t}var bl=1e18,gx=0;function tm(t,e=1.6){pe("msg").textContent=t,gx=Di()+e}var WA={lift:"liftée",slice:"coupée",plat:"à plat"};function XA(t,e){let n=Di();if(t==="frappeAdv")no(210,.12,.25,"triangle",.5),Ns.advCoup=n-.15,dx();else if(t==="frappeJoueur"){no(160+e.q*90,.16,.6,"triangle",.9),dx();let i=lt.N.fenetre,s=Math.abs(e.dt)<i*.3?"bon timing":e.dt<0?"un peu tôt":"un peu tard";pe("retour").textContent=[e.cote==="cd"?"Coup droit":"Revers",WA[e.effet],s,`≈ ${Math.round(e.kmh)} km/h`].join(" · ")+(e.bonCote?e.ecart>.9&&lt.N.gain?" · trop loin de la balle":"":` · il fallait un ${e.attendu==="cd"?"coup droit":"revers"}`),os==="reglage"&&tm(`${lt.st.cd.n+lt.st.rv.n} / ${lt.balles}`)}else if(t==="rate")pe("retour").textContent=e.tropTot?"Geste trop tôt":"Pas touchée";else if(t==="point"){if(bl=1e18,e.muet||tm(e.jeu?e.qui?"Jeu pour l'adversaire":"Jeu pour toi !":e.texte,2),os==="match"){let[i,s]=lt.score(),r={0:"zéro","Av.":"avantage"};VA(e.jeu?e.qui?"Jeu adversaire":"Jeu, bien joué":i==="Av."?"Avantage pour toi":s==="Av."?"Avantage adversaire":i===s?i==="40"?"Égalité":`${r[i]||i} partout`:`${r[i]||i}, ${r[s]||s}`)}_x()}else t==="fin"&&setTimeout($A,1800)}var dx=()=>queueMicrotask(()=>{let t=lt.balle;bl=t&&!t.filet?t.t0+t.T:1e18});function _x(){let t=lt,[e,n]=t.score();pe("score").innerHTML=t.mode==="match"?`<tr><td>Toi</td><td>${t.jx[0]}</td><td class="p">${e}</td></tr><tr><td>Adversaire</td><td>${t.jx[1]}</td><td class="p">${n}</td></tr>`:`<tr><td>${rm[t.mode]}</td><td class="p">${t.st.cd.ok+t.st.rv.ok} / ${t.st.cd.n+t.st.rv.n}</td></tr>`}var qn;function $A(){if(!lt?.fini||sn!=="jeu")return;let t=lt,e=t.st;if(hr=!0,t.mode==="reglage"){let a=t.ecarts.cd,o=t.ecarts.rv,l=a.length>=3&&o.length>=3,c=h=>Math.max(-.1,Math.min(.6,Rl(h)));l&&(Ve.retard={cd:c(a),rv:c(o)},eo("tennis-tv-opt",Ve)),pe("titre").textContent=l?"Réglage terminé":"Réglage à refaire",pe("detail").innerHTML="",pe("conseils").innerHTML=`<li>${l?"Le jeu est calé sur tes gestes et ta TV. Refais ce réglage si tu changes de TV, de câble ou de caméra.":`Je n'ai reconnu que ${a.length} coups droits et ${o.length} revers. Fais des gestes amples, avec plus de lumière, ou augmente la sensibilité dans le menu.`}</li>`,pe("copier").hidden=pe("fichier").hidden=!0,l&&(os=Ve.mode),ur("bilan");return}let n=a=>({n:a.n,ok:a.ok,lift:a.lift,slice:a.slice,plat:a.plat});qn={v:1,appli:"tennis-tv",act:"Tennis TV",debut:new Date(to).toISOString(),duree_s:Math.round((Date.now()-to)/1e3),mode:t.mode,niveau:t.cle,score:t.mode==="match"?t.jx.join("-"):"",cd:n(e.cd),rv:n(e.rv),echange_max:t.mode==="match"?e.echangeMax:0,depl_m:Math.round(sm)};let i={...qn,images_s:Math.round(un.fps),camera_s:un.brut||null,retard:Ve.retard,seuil:Ve.seuil,coups:e.coups};ls||eo("tennis-tv-seances",[...im("tennis-tv-seances",[]),qn]),pe("titre").textContent=t.mode==="match"?`${t.fini==="gagne"?"Gagné":"Perdu"} ${t.jx.join(" - ")}`:"Série terminée";let s=(a,o)=>`<tr><td>${a}</td><td>${o(e.cd)}</td><td>${o(e.rv)}</td></tr>`,r=a=>{let o=Rl(a.dt);return o===null?"-":Math.abs(o)<.03?"juste":`${Math.round(Math.abs(o)*1e3)} ms ${o<0?"trop tôt":"en retard"}`};pe("detail").innerHTML="<tr><th></th><th>Coup droit</th><th>Revers</th></tr>"+s("Réussite",em)+s("Balles manquées",a=>a.rates)+s("Liftées / à plat / coupées",a=>`${a.lift} / ${a.plat} / ${a.slice}`)+s("Timing habituel",r)+s("Causes des ratés",a=>{let o=a===e.cd?"cd":"rv",l={};for(let c of e.coups)c[0]===o&&c[5]!=="bon"&&(l[c[5]]=(l[c[5]]||0)+1);return Object.entries(l).map(([c,h])=>`${{"non vu":"geste non vu","trop tot":"trop tôt",long:"trop long",large:"trop large"}[c]||c} ${h}`).join(", ")||"-"})+`<tr><td>Durée</td><td colspan="2">${Math.floor(qn.duree_s/60)} min ${qn.duree_s%60} s</td></tr>`+(qn.echange_max?`<tr><td>Plus long échange</td><td colspan="2">${qn.echange_max} de tes frappes</td></tr>`:"")+(ls?"":`<tr><td>Déplacements latéraux</td><td colspan="2">environ ${qn.depl_m} m</td></tr>`),pe("conseils").innerHTML=Am(e,t.cle).map(a=>`<li>${a}</li>`).join(""),pe("copier").hidden=!1,pe("fichier").hidden=!0,pe("copier").textContent="📋 Copier la séance",qn=i,ur("bilan")}function qA(){un.ferme(),Li=null,om?.release?.(),lt=null,vn=null,ls=!1,Vu(),ur("menu"),document.fullscreenElement&&document.exitFullscreen()}pe("go").onclick=()=>Hu(Ve.mode,!1);pe("enreg").onclick=()=>Hu("enreg",!1);pe("regler").onclick=()=>Hu("reglage",!1);pe("essai").onclick=()=>Hu(Ve.mode,!0);pe("rejoue").onclick=Wu;pe("versmenu").onclick=pe("annule").onclick=pe("quitte").onclick=qA;pe("bpause").onclick=()=>Xu(!1);pe("reprise").onclick=()=>vn&&lm();pe("copier").onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(qn)),pe("copier").textContent="Copié"}catch{pe("copier").textContent="Copie impossible ici"}};addEventListener("keydown",t=>{if(sn!=="jeu"||t.repeat)return;if(t.code==="Space")return t.preventDefault(),vn?lm():Xu(!1);let e={ArrowLeft:-1,ArrowRight:1}[t.key];if(!e||!ls||vn)return;let n=e===Ve.main?"cd":"rv";vx(n,e)});function vx(t,e){Ns.elan=Di(),Ns.elanS=e,lt.pas=lt.N.gain?lt.besoin/lt.N.gain:0,lt.frappe({t:Di(),cote:t,vitesse:10,montee:.6},Di())}pe("jeu").addEventListener("pointerdown",t=>{if(ls&&lt&&!vn&&sn==="jeu"){let e=t.clientX>innerWidth/2?1:-1;vx(e===Ve.main?"cd":"rv",e)}});addEventListener("resize",()=>Ns.taille());document.addEventListener("visibilitychange",async()=>{if(document.hidden)Xu(!1);else if(sn!=="menu")try{om=await navigator.wakeLock?.request("screen")}catch{}});var fx=0,Gu=!1,cm=-9,cr=0,ku=0,hm=!1,nm=!1;function YA(t){if(!nm)return;let e=t-cm<1;if(!e&&!hm?(Bu=cr=ku=0,pe("consigne").className="",qr(Gu?"Recule un peu : je dois voir tes épaules et tes hanches.":"Place-toi devant la caméra, à 2 ou 3 mètres.")):cr||(Bu||=t,qr("Parfait, ne bouge plus."),t-Bu>2&&(cr=t+3,am("Prêt"))),cr){let s=Math.ceil(cr-t);if(s<=0){cr=0,Wu();return}s!==ku&&(ku=s,pe("consigne").className="top",qr(`Ça commence dans ${s}`),no(660,.12,.35,"sine"))}let n=Math.round(un.fps),i=e&&ft.buste>.28;pe("suivi").textContent=(i?"Recule d’un pas, la raquette risque de sortir de l’image · ":"")+(Rn.erreur?"":Rn.pret?um(t,1.5)?"Raquette vue ✔":"Raquette pas encore vue, ce n’est pas bloquant":"Chargement de la détection de raquette…")+(n?` · ${n} images/s`:"")+(n&&n<12?" : trop lent, ouvre le jeu dans Chrome":"")}pe("demarre").onclick=()=>{hm=!0,cr=Di()+5};var um=(t,e=ft?.v>ft?.seuil?.15:.5)=>Rn.vue&&t-Rn.vue.t<e?Rn.vue:null;function jA(t){let e=um(t),n=ft.pos;Ns.dir=e?{x:-(e.bx-e.mx)/e.buste,y:-(e.by-e.my)/e.buste}:{x:n.dx,y:n.dy}}var Qa;function JA(){ur("place"),sn="enreg",pe("demarre").hidden=!0,pe("consigne").className="",qr("On commence. Tiens-toi prêt."),pe("suivi").textContent="Frappe à chaque bip, sans vraie balle.",to=Date.now(),Qa={lent:[0,0],vite:[0,0]},Rn.quand=(t,e)=>{let n=Qa[e.vite?"vite":"lent"];n[0]++,t&&n[1]++},Li=new Uu({main:Ve.main,seuil:Ve.seuil,evt:(t,e)=>{let n=pe("consigne");t==="consigne"?(n.className="",qr(e.texte),pe("suivi").textContent=`${e.n} / ${e.sur}`,am(e.texte)):t==="top"?(n.className="top",no(880,.18,.5,"sine")):t==="vu"?(n.className="",pe("suivi").textContent=e.refaire?"Tu es sorti de l’image, on refait ce geste.":e.calme?e.vus.length?"Mouvement pris pour une frappe":"Bien, aucune fausse frappe":e.vus.length?`Vu : ${lr[e.vus[0].cote].toLowerCase()}, main à ≈ ${Qp(e.vus[0].vitesse)} km/h`:"Frappe non vue"):t==="fin"&&KA()}})}function KA(){let t=hx(Li.seqs,Ve.main,Li.ratio,Ve.seuil),e=t.detail.length,n=c=>c[0]?Math.round(c[1]/c[0]*100):null,i=Ve.seuil;Ve.seuil=t.seuil,Ve.echelle=Object.keys(t.echelle).length?t.echelle:Ve.echelle,eo("tennis-tv-opt",Ve),ft.seuil=t.seuil;let s=n(Qa.lent),r=n(Qa.vite);qn={v:1,appli:"tennis-tv",type:"enregistrement",date:new Date(to).toISOString(),main:Ve.main,camera:`${un.v.videoWidth}x${un.v.videoHeight}`,choixCamera:["avant","arriere"].includes(Ve.cam)?Ve.cam:"autre",images_s:t.fps,camera_s:un.brut||null,analyse_ms:Math.round(un.duree||0),buste:+ft.buste.toFixed(2),trou_ms:t.trou,seuil:[i,t.seuil],avant:t.avant,choisi:t.choisi,echelle:t.echelle,raquette:{lent:Qa.lent,vite:Qa.vite,ms:Math.round(Rn.duree||0),erreur:Rn.erreur||null},coups:t.detail},mx={...qn,ratio:Li.ratio,points:"t puis x,y,visibilité de 0,11,12,13,14,15,16,23,24",sequences:Li.seqs},Li=null;let a=(c,h)=>{let d=t.detail.filter(p=>p.cote===c&&p.force===h),u=t.vit[c][h];return`${d.filter(p=>p.vu===c).length}/${d.length}${u?`, main ≈ ${Qp(u)} km/h`:""}`};pe("titre").textContent=`${t.choisi.ok} gestes reconnus sur ${e}`,pe("detail").innerHTML="<tr><th></th><th>Coup droit</th><th>Revers</th></tr>"+Object.keys(Sl).map(c=>`<tr><td>${{doux:"Doucement",moyen:"Moyen",fort:"Fort"}[c]}</td><td>${a("cd",c)}</td><td>${a("rv",c)}</td></tr>`).join("")+`<tr><td>Fausses frappes</td><td colspan="2">${t.choisi.faux} au repos, ${t.choisi.doubles} en trop après un geste</td></tr><tr><td>Caméra</td><td colspan="2">${t.fps} images/s analysées${un.brut?`, ${un.brut} filmées`:""}</td></tr><tr><td>Raquette vue</td><td colspan="2">${Rn.erreur?"détection indisponible sur cet appareil":`${s===null?"-":s+" %"} à l'arrêt, ${r===null?"-":r+" %"} pendant les gestes rapides`}</td></tr>`;let o=[];o.push(t.choisi.ok<e/2?"Trop peu de gestes reconnus pour régler la sensibilité. Ajoute de la lumière, recule un peu et recommence.":t.seuil===i?"Ta sensibilité était déjà la bonne, je la garde.":`Sensibilité ajustée à tes gestes : ${t.avant.ok} reconnus avant, ${t.choisi.ok} maintenant.`);let l=t.detail.filter(c=>c.vu&&c.vu!==c.cote).length;l&&o.push(`${l} geste${l>1?"s":""} pris pour l'autre côté.`);for(let c in lr)o.push(t.echelle[c]?`${lr[c]} : doux et fort sont bien distingués, la puissance du jeu est réglée sur toi.`:`${lr[c]} : pas assez d'écart entre doux et fort pour régler la puissance.`);t.fps&&t.fps<24&&o.push(un.brut&&un.brut<24?"La caméra filme lentement : ajoute de la lumière.":"L’appareil est un peu lent pour analyser : essaie le S23."),ft.buste>.28&&o.push("Tu es près de la caméra : recule d’un pas pour garder la raquette dans l’image."),r!==null&&r<50&&o.push("Pendant les gestes rapides la raquette est souvent floue : le jeu suit alors ton avant-bras."),pe("conseils").innerHTML=o.map(c=>`<li>${c}</li>`).join(""),pe("copier").hidden=pe("fichier").hidden=!1,pe("copier").textContent="📋 Copier le résultat",os=Ve.mode,hr=!0,Rn.quand=null,ur("bilan"),no(660,.3,.4,"sine")}pe("fichier").onclick=()=>{let t=URL.createObjectURL(new Blob([JSON.stringify(mx)],{type:"application/json"})),e=document.createElement("a");e.href=t,e.download=`tennis-gestes-${new Date(to).toISOString().slice(0,16).replace(/[T:]/g,"-")}.json`,e.click(),setTimeout(()=>URL.revokeObjectURL(t),5e3)};var ZA=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];function QA(t){let e=pe("points"),n=e.getContext("2d"),i=pe("video");if(e.width!==i.videoWidth&&(e.width=i.videoWidth,e.height=i.videoHeight),n.clearRect(0,0,e.width,e.height),!t)return;n.lineWidth=6,n.lineCap="round",n.strokeStyle="#ffd21f";for(let[u,p]of ZA)(t[u].visibility??1)>.4&&(t[p].visibility??1)>.4&&(n.beginPath(),n.moveTo(t[u].x*e.width,t[u].y*e.height),n.lineTo(t[p].x*e.width,t[p].y*e.height),n.stroke());let s=Ve.main>0,r=t[s?16:15],a=t[s?14:13],o=Di(),l=e.width,c=e.height,h=(ft?.buste||0)*c,d=um(o);if(h){let u,p,_;d?(u=d.bx-d.mx,p=d.by-d.my,_=Math.hypot(u,p)):(u=(r.x-a.x)*l,p=(r.y-a.y)*c,_=h*1.3);let v=Math.hypot(u,p)||1;u/=v,p/=v,_=Math.max(h*.5,Math.min(h*1.6,_));let f=r.x*l,m=r.y*c;n.save(),n.strokeStyle=d?"#2fe06b":"#ff9a2e",d||n.setLineDash([12,12]),n.beginPath(),n.moveTo(f,m),n.lineTo(f+u*_*.55,m+p*_*.55),n.stroke(),n.beginPath(),n.ellipse(f+u*_*.78,m+p*_*.78,_*.23,_*.18,Math.atan2(p,u),0,7),n.stroke(),n.restore()}n.fillStyle="#e5342c",n.beginPath(),n.arc(r.x*e.width,r.y*e.height,12,0,7),n.fill()}function xx(){requestAnimationFrame(xx);let t=Di(),e=Math.min(.1,t-ux);if(ux=t,sn==="jeu"&&lt){if(!ls&&!vn&&!ft.complet&&(zu+=e,zu>2.5&&Xu(!0)),!vn){lt.tick(t),t>=bl&&(bl=1e18,no(520,.13,.9,"triangle",.5));let n=lt.phase==="versJoueur"&&lt.N.gain?lt.besoin:0;pe("pas").textContent=Math.abs(n)>.45?n>0?"Un pas à droite ▶":"◀ Un pas à gauche":""}t>gx&&(pe("msg").textContent=""),pe("fps").textContent=ls?"":`${Math.round(un.fps)} images/s`}sn==="place"&&YA(t),sn==="enreg"&&!document.hidden&&Li?.tick(t),!((sn==="place"||sn==="enreg")&&t-fx<.25)&&(fx=t,Ns.image(lt,vn?vn.t:t,e,Ve.main))}window.__tennis={raq:Rn,get enr(){return Li},get seance(){return qn},get partie(){return lt},get geste(){return ft},cam:un,opt:Ve};Vu();ur("menu");xx();})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
