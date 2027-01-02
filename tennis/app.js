(()=>{var So={droiteLoin:"Bien à droite",droite:"À droite",moi:"Sur toi",devant:"Devant",gauche:"À gauche",gaucheLoin:"Bien à gauche"},Jl={facile:{nom:"Facile",vol:[1.35,1.6],fenetre:.32,pas:0,gain:0,course:2.6,faute:.16,effets:.1,faible:0,large:1.8,aide:!0},moyen:{nom:"Moyen",vol:[1.05,1.35],fenetre:.24,pas:.7,gain:1.6,course:3.5,faute:.1,effets:.35,faible:.25,large:2.8,aide:!0},avance:{nom:"Avancé",vol:[.78,1.1],fenetre:.17,pas:1.1,gain:2.2,course:4.5,faute:.05,effets:.6,faible:.5,large:3.6,aide:!1}},oy={plat:9.8,lift:13,slice:7.6},ly={plat:[.74,.74],lift:[.8,.8],slice:[.55,.66]},Un=(t,e,n)=>Math.max(e,Math.min(n,t));function xo(t,e,n,i,s,r,a=!1){let o=oy[s],[l,c]=ly[s],h=.04,u;for(let M=0;M<30;M++){u=(h-t.y+.5*o*i*i)/i;let E=i*(0-t.z)/(n-t.z),w=t.y+u*E-.5*o*E*E;if(a||w>.914+.15)break;i*=1.04}let d=(e-t.x)/i,p=(n-t.z)/i,g=-t.z/p,v=Math.min(5.2,-(u-o*i)*l),f=2*v/9.8,m={t0:r,T:i,T2:f,effet:s,filet:a,tn:g,p0:t,bx:e,bz:n,kmh:Math.hypot(d,p)*3.6,vz:p};return m.pos=M=>{let E=Math.max(0,M-r);if(a&&E>g){let w=E-g;return{x:t.x+d*g,y:Math.max(h,.6-4.9*w*w),z:-Math.sign(p)*Math.min(.5,.15+w*.5)}}return a?{x:t.x+d*E,y:t.y+(.6-t.y)*(E/g)+1.2*(E/g)*(1-E/g),z:t.z+p*E}:E<=i?{x:t.x+d*E,y:t.y+u*E-.5*o*E*E,z:t.z+p*E}:(E-=i,{x:e+d*c*E,y:Math.max(h,h+v*E-4.9*E*E),z:n+p*c*E})},m.tPlan=M=>r+i+(M-n)/(p*c),m}function cy(t,e){let n=t.t0;return{...t,T:t.T/e,T2:t.T2/e,tn:t.tn/e,pos:i=>t.pos(n+(i-n)*e),tPlan:i=>n+(t.tPlan(i)-n)/e}}var hy={ralenti:.6,lent:.8,normal:1},yo=-7,Mo={pres:1.6,loin:2.4,tresloin:3.2},jl=class{constructor({niveau:e="moyen",mode:n="match",jeux:i=3,main:s=1,retard:r={cd:.1,rv:.1},balles:a=20,echelle:o=null,lieu:l="milieu",vitesse:c="lent",depl:h=2,ecartBalle:u="pres",autoRetard:d=!1,rnd:p=Math.random,evt:g=()=>{}}){Object.assign(this,{mode:n,jeux:i,main:s,retard:r,balles:a,echelle:o,lieu:l,vitesse:c,ecartBalle:u,autoRetard:d,rnd:p,evt:g}),this.cle=e,this.N={...Jl[e]},n==="reglage"&&Object.assign(this.N,{vol:[1.4,1.4],fenetre:.75,pas:0,gain:0,effets:0,large:1,aide:!0}),n==="robot"&&Object.assign(this.N,{fenetre:.5,pas:0,gain:.5,effets:0,aide:!0}),n==="pose"&&Object.assign(this.N,{fenetre:.5,pas:0,effets:0,aide:!1}),this.av=0,this.dos&&(this.N.gain=.5*h),this.journal=[],this.phase="attente",this.tPhase=null,this.balle=null,this.pts=[0,0],this.jx=[0,0],this.fini=null,this.adv={x:0,de:0,vers:0,t0:0,t1:1},this.autoX=0,this.auto={de:0,vers:0,t0:0,t1:1},this.pas=0,this.st={cd:Jm(),rv:Jm(),echange:0,echangeMax:0,lances:0,avant:0,coups:[]},this.ecarts={cd:[],rv:[]}}get dos(){return this.mode==="robot"||this.mode==="pose"}get xJ(){return this.dos?Un(this.pas*this.N.gain,-4,4):Un(this.autoX+Un(this.pas*this.N.gain,-2,2),-5,5)}al(e,n){return e+(n-e)*this.rnd()}signe(e){return(e==="cd"?1:-1)*this.main}tick(e){this.fini||(this.t=e,this.tPhase===null&&(this.tPhase=e+1.5),this.adv.x=Zm(this.adv,e),this.autoX=Zm(this.auto,e),this.phase==="attente"&&e>=this.tPhase?this.engage(e):this.phase==="versJoueur"&&e>this.tc+this.N.fenetre+this.retard[this.cote]+.12?this.rate(e):this.phase==="versAdv"&&e>=this.tc?this.tourAdv(e):this.phase==="finPoint"&&e>=this.tPhase&&this.conclut(e))}choixCote(){if(this.mode==="robot")return this.lieu==="rv"||this.lieu==="dg"&&this.st.lances%2?"rv":"cd";if(this.mode==="cd"||this.mode==="rv")return this.mode;if(this.mode==="alterne"||this.mode==="reglage")return this.st.lances%2?"rv":"cd";let e=i=>{let s=this.st[i];return s.n>2?s.ok/s.n:.7},n=e("cd")<e("rv")?"cd":"rv";return this.rnd()<this.N.faible?n:this.rnd()<.5?"cd":"rv"}engage(e){if(this.mode==="robot")return this.lance(e);if(this.mode==="pose")return this.pose(e);this.st.echange=0,this.adv.de=this.adv.vers=this.adv.x,this.versJoueur(e,{x:this.adv.x+.4,y:1.1,z:-11.6},!0)}pose(e){if(!this.ordre?.length){let a=Object.keys(So);for(let o=a.length-1;o>0;o--){let l=Math.floor(this.rnd()*(o+1));[a[o],a[l]]=[a[l],a[o]]}a.at(-1)===this.nom&&a.reverse(),this.ordre=a}let n=this.nom=this.ordre.pop(),i=Mo[this.ecartBalle]-.8,s={droiteLoin:i,droite:i/2,gauche:-i/2,gaucheLoin:-i}[n]||0;n==="devant"&&(this.devant=this.devant==="cd"?"rv":"cd"),this.cote=n==="moi"?null:n==="devant"?this.devant:s*this.main>0?"cd":"rv",this.avVoulu=n==="devant"?1.6:0,this.zones=this.cote?[s]:[-.8,.8];let r=this.contact={x:this.cote?s+this.signe(this.cote)*.8:0,y:.95,z:11.3-this.avVoulu};this.balle={pos:()=>({...r}),t0:e,T:0,bx:r.x,bz:r.z},this.tPose=e,this.essais=0,this.st.lances++,this.tc=e,this.phase="posee",this.evt("posee",{nom:n,cote:this.cote})}frappePosee(e,n){if(n-this.tPose<.6)return!1;let i=this.cote||e.cote,s=(this.contact.x-this.xJ)*this.signe(i),r=this.av-this.avVoulu,a=e.cote===i;if(s<.1||s>1.6||Math.abs(r)>1.1)return this.essais++,this.evt("horsPortee",{place:s,ez:r,cote:i}),!1;let o=this.st[i],l=a&&s>=.45&&s<=1.15&&Math.abs(r)<.7,c=e.montee>.35?"lift":e.montee<-.3?"slice":"plat";o.n++,l&&o.ok++,o.v.push(e.vitesse),o[c]++;let h={tc:e.t,nom:this.nom,cote:e.cote,attendu:i,place:s,ez:r,bien:l,vitesse:e.vitesse,effet:c,essais:this.essais,attente:e.t-this.tPose};return this.journal.push(h),this.balle=xo({...this.contact},Un(-this.contact.x*.6+this.al(-1,1),-3.4,3.4),-this.al(7,10),1.25,c,n),this.evt("frappePosee",{...h,j:h,bonCote:a,kmh:this.balle.kmh}),this.point(0,"",n+1.3,!0),!0}lance(e){this.cote=this.choixCote(),this.st.lances++,this.hors=null,this.besoin=0;let n=this.signe(this.cote),i=this.lieu==="milieu"?0:n*(this.lieu==="dg"?Mo[this.ecartBalle]:.8),s=a=>cy(xo({x:0,y:1,z:yo},i*(a-yo)/(11.3-yo),a,1.15,"plat",e),hy[this.vitesse]),r=7.4;for(let a=0;a<60;a++){let o=s(r);if(o.pos(o.tPlan(11.3)).y<=.95)break;r-=.03}this.balle=s(r),this.tc=this.balle.tPlan(11.3),this.contact=this.balle.pos(this.tc),this.zones=this.lieu==="milieu"?[-.8,.8]:[this.contact.x-n*.8],this.phase="versJoueur",this.evt("frappeAdv",{effet:"plat",robot:!0})}versJoueur(e,n,i){let s=this.N,r=this.cote=this.choixCote(),a=this.signe(r);this.st.lances++,this.hors=null;let o=Un(a*this.al(-.3,s.large),-3.7,3.7),l=this.rnd()<s.effets?this.rnd()<.6?"lift":"slice":"plat",c=this.al(...s.vol);i&&(c=Math.max(c,s.vol[1])),l==="slice"&&(c*=1.15);let h=this.al(7,9.3),u=(h-n.z)/(11.3-n.z);this.balle=xo(n,n.x+(o-n.x)*u,h,c,l,e),this.tc=this.balle.tPlan(11.3),this.contact=this.balle.pos(this.tc);let d=this.contact.x-a*.8,p=a*s.pas*(s.pas?this.al(.4,1):0);this.besoin=p,this.auto={de:this.autoX,vers:d-p,t0:e+.1,t1:e+.1+(this.tc-e)*.65},this.adv.de=this.adv.x,this.adv.vers=this.al(-.5,.5),this.adv.t0=e+.25,this.adv.t1=e+.25+Math.max(.3,Math.abs(this.adv.vers-this.adv.x)/s.course),this.phase="versJoueur",this.evt("frappeAdv",{effet:l,engagement:i})}frappe(e,n){if(this.phase==="posee")return this.frappePosee(e,n);if(this.phase!=="versJoueur")return!1;this.mode==="robot"&&this.lieu==="milieu"&&(this.cote=e.cote);let i=this.N,s=e.t-this.tc,r=0;if(this.autoRetard&&Math.abs(s)<.5){let I=this.ecarts.cd;I.push(s),r=I.length;let U=Un(Xs(I),-.1,.4);this.retard={cd:U,rv:U},I.length>=5&&(this.autoRetard=!1,this.evt("retard",this.retard))}let a=s-this.retard[e.cote];if(Math.abs(a)>i.fenetre)return a<0&&a>-.7&&(this.tropTot=!0),(this.hors==null||Math.abs(a)<Math.abs(this.hors))&&(this.hors=a),!1;let o=this.st[this.cote],l=e.cote===this.cote;o.n++,o.v.push(e.vitesse),this.tropTot=!1,this.mode==="reglage"&&l&&this.ecarts[e.cote].push(s);let c=(this.contact.x-this.xJ)*this.signe(this.cote),h=Math.abs(this.xJ+this.signe(this.cote)*.8-this.contact.x),u=1-Math.abs(a)/i.fenetre,d=Un(1-(h-.45)/1.3,0,1),p=(.25+.75*Math.sqrt(u))*(.35+.65*d)*(l?1:.5);o.dt.push(a);let g=e.montee>.35?"lift":e.montee<-.3?"slice":"plat",v=this.echelle?.[e.cote],f=Un(v?.1+.8*(e.vitesse-v[0])/(v[1]-v[0]):(e.vitesse-4)/14,0,1),m=a/i.fenetre*4.5*this.signe(e.cote)+this.al(-1,1)*(1-p)*1.5,M=1.5-.65*f-.1*p+(g==="slice"?.15:0),E=-Un(this.al(7.2,9.6)+(f>.6&&g==="plat"?this.al(0,2.6)*f:0)+(1-p)*this.al(-3,2.5),3.5,14);this.journal.push({tc:this.tc,cote:e.cote,attendu:this.cote,dt:a,vitesse:e.vitesse,effet:g,reglage:r,place:c});let w=this.mode==="robot"||this.cle==="facile"||this.mode==="reglage",A=this.rnd()<(w?.1:.45)*(1-p)*(g==="lift"?.6:1);w&&(m=Un(m,-3.6,3.6),E=Math.max(E,-11));let S=this.balle.pos(Math.max(n,this.tc));S.y=Un(S.y,.5,1.4),S.z=11.3,this.balle=xo(S,m,E,M,g,n,A);let _=!A&&Math.abs(m)<=4.115+.03&&E>=-11.885-.03;if(this.st.coups.push([this.cote,e.cote,Math.round(a*1e3),+h.toFixed(1),+e.vitesse.toFixed(1),A?"filet":_?"bon":Math.abs(m)>4.115+.03?"large":"long"]),this.hors=null,_&&(o.ok++,this.st.echange++,this.st.echangeMax=Math.max(this.st.echangeMax,this.st.echange)),o[g]++,this.auto={de:this.autoX,vers:0,t0:n+.1,t1:n+1},this.besoin=0,this.evt("frappeJoueur",{reglage:r,place:c,dt:a,q:p,effet:g,bon:_,filet:A,bonCote:l,cote:e.cote,attendu:this.cote,ecart:h,vitesse:e.vitesse,kmh:this.balle.kmh}),!_)return this.point(1,A?"Filet":"Dehors",n+(A?this.balle.tn+.5:this.balle.T+.2)),!0;let b=this.balle.tPlan(-11.6),L=this.balle.pos(b).x,T=b-n-.28,N=Math.abs(L-.4-this.adv.x);this.pression=N/Math.max(.05,T*i.course),this.tc=b,this.contact=this.balle.pos(b);let P=Math.min(1,1/this.pression);return this.adv.de=this.adv.x,this.adv.vers=this.adv.x+(L-.4-this.adv.x)*P,this.adv.t0=n+.28,this.adv.t1=Math.max(n+.5,this.adv.t0+Math.min(T,N/i.course)),this.phase="versAdv",!0}tourAdv(e){if(this.mode!=="match"){this.point(0,"Bien",e+.3,!0);return}if(this.pression>1){this.st.avant++,this.point(0,"Point gagnant !",e+.8);return}let n={x:this.contact.x,y:Un(this.contact.y,.6,1.5),z:-11.6};if(this.rnd()<this.N.faute+Math.max(0,this.pression-.6)*.8){let i=this.rnd()<.5;this.balle=xo(n,this.al(-3,3),i?8:13.2,1.1,"plat",e,i),this.evt("frappeAdv",{effet:"plat"}),this.point(0,i?"Filet de l'adversaire":"Dehors, ta balle",e+(i?this.balle.tn+.5:this.balle.T+.15));return}this.versJoueur(e,n,!1)}rate(e){let n=this.st[this.cote];n.n++,n.rates++,this.st.coups.push([this.cote,null,this.hors==null?null:Math.round(this.hors*1e3),null,null,this.hors==null?"non vu":this.hors<0?"trop tot":"trop tard"]),this.journal.push({tc:this.tc,cote:null,attendu:this.cote,dt:this.hors,rate:!0}),this.hors=null,this.evt("rate",{tropTot:!!this.tropTot}),this.point(1,this.tropTot?"Trop tôt":"Balle manquée",e+.5),this.tropTot=!1}point(e,n,i,s){this.phase="finPoint",this.tPhase=i,this.res={qui:e,texte:n,muet:s}}conclut(e){let{qui:n,texte:i,muet:s}=this.res;this.balle=null,this.besoin=0,this.auto={de:this.autoX,vers:0,t0:e,t1:e+.8};let r=i,a=2.2;if(this.mode==="match"){let o=this.pts;o[n]++,o[n]>=4&&o[n]-o[1-n]>=2&&(this.jx[n]++,this.pts=[0,0],a=3.2,this.jx[n]>=this.jeux&&(this.fini=n===0?"gagne":"perdu"))}else a=this.mode==="pose"?1.4:this.mode==="robot"?1.6:this.mode==="reglage"?1.2:{facile:1.4,moyen:1,avance:.6}[this.cle],this.st.lances>=this.balles&&(this.fini="termine");this.phase="attente",this.tPhase=e+a,this.evt("point",{qui:n,texte:r,muet:s,jeu:this.mode==="match"&&!this.pts[0]&&!this.pts[1]}),this.fini&&this.evt("fin",{resultat:this.fini})}score(){let[e,n]=this.pts,i=["0","15","30","40"];return e>=3&&n>=3?e===n?["40","40"]:e>n?["Av.","40"]:["40","Av."]:[i[e],i[n]]}decale(e){for(let n of[this.adv,this.auto])n.t0+=e,n.t1+=e;if(this.tPhase!==null&&(this.tPhase+=e),this.tc&&(this.tc+=e),this.tPose&&(this.tPose+=e),this.balle){let n=this.balle.pos;this.balle={...this.balle,pos:i=>n(i-e)}}}},Jm=()=>({n:0,ok:0,rates:0,plat:0,lift:0,slice:0,dt:[],v:[]}),Zm=(t,e)=>{let n=Un((e-t.t0)/Math.max(.01,t.t1-t.t0),0,1);return t.de+(t.vers-t.de)*n*(2-n)},Xs=t=>{if(!t.length)return null;let e=[...t].sort((n,i)=>n-i);return e[e.length>>1]};function Km(t,e){let n=[],i=Jl[e].fenetre;for(let[a,o]of[["cd","Coup droit"],["rv","Revers"]]){let l=t[a],c=Xs(l.dt);l.n<5||(c<-i*.3?n.push(`${o} : tu frappes trop tôt, laisse venir la balle.`):c>i*.3&&n.push(`${o} : tu frappes en retard, prépare la raquette dès que l'adversaire touche la balle.`),l.rates>l.n*.35&&n.push(`${o} : beaucoup de balles manquées, fais un geste plus ample et plus franc.`),l.lift<l.dt.length*.25&&l.ok<l.n*.6&&l.dt.length>4&&n.push(`${o} : termine le geste plus haut pour lifter, tu feras moins de fautes.`))}let s=t.cd,r=t.rv;return s.n>=5&&r.n>=5&&Math.abs(s.ok/s.n-r.ok/r.n)>.15&&n.push(`À travailler en priorité : le ${s.ok/s.n<r.ok/r.n?"coup droit":"revers"}.`),n.length?n:["Pas de défaut net sur cette séance. Essaie le niveau au-dessus ou une séance plus longue."]}var ca=class{constructor({main:e=1,seuil:n=3,metre:i=1}={}){this.metre=i,this.main=e,this.seuil=n,this.h=[],this.buste=0,this.dernier=-1e9,this.enCours=null,this.leve=0,this.hautVu=-1e9,this.pos=null}ajoute(e,n,i){let s=T=>e[T].visibility??1,r=Qm(e[11],e[12]),a=Qm(e[23],e[24]),o=Math.hypot((r.x-a.x)*n,r.y-a.y);if(this.complet=Math.min(s(11),s(12),s(23),s(24))>.5&&o>.08&&a.y<1,!this.complet)return this.h.length=0,this.enCours=null,this.enGarde=!1,this.garde=0,i-this.hautVu>.35&&(this.leve=0),null;this.buste=this.buste?this.buste+(o-this.buste)*.05:o;let l=this.buste,c=e[this.main>0?16:15],h=-(c.x-a.x)*n/l*this.main,u=-(c.y-r.y)/l;this.nez=e[0].y;let d=e[27]&&s(27)>.5&&s(28)>.5&&Math.max(e[27].y,e[28].y)<.98,p=d?(e[27].x+e[28].x)/2:a.x,g=-(p-.5)*n/l*.5*this.metre;this.pieds=!!d,this.bv=this.bv?this.bv+(o-this.bv)*.15:o,this.dist=.5*this.metre/(this.bv*.83),this.place=n/2/l*.5*this.metre-.25,this.corps=this.corps===void 0||i-this.tc>.5?g:this.corps+(g-this.corps)*(1-Math.exp(-(i-this.tc)/.1)),this.tc=i,u>-.85&&u<.15&&(this.v||0)<1.5?this.garde||=i:this.garde=0,this.enGarde=!!this.garde&&i-this.garde>.8,this.pos={corps:this.corps,mx:h*this.main,my:u,dx:0,dy:1};let f=e[this.main>0?14:13];s(this.main>0?14:13)>.3&&(this.pos.dx=-(c.x-f.x)*n/l,this.pos.dy=-(c.y-f.y)/l);let m=e[0];Math.min(e[15].y,e[16].y)<m.y-.05*l?(this.hautVu=i,this.leve||=i):i-this.hautVu>.35&&(this.leve=0);let E=this.h;for(E.length&&i-E[E.length-1].t>.25&&(E.length=0,this.enCours=null),E.push({t:i,x:h,y:u});E.length>1&&i-E[0].t>.5;)E.shift();if(E.length<3)return this.v=0,null;let w=uy(E,i-.1),A=(h-w.x)/(i-w.t),S=(u-w.y)/(i-w.t),_=this.v=Math.hypot(A,S);if(this.enCours){let T=this.enCours,N=T.cote==="cd"?-1:1;return _>T.v&&(T.v=_),(h-T.xf)*N>0&&(T.xf=h,T.yf=u),_<T.v*.8||i-T.debut>.13?Math.abs(T.xf-T.x0)<.55?(A*N<this.seuil*.4&&(this.enCours=null),null):T.yf<-.35&&T.y0<-.1?(i-T.debut>.4&&(this.enCours=null),null):(this.enCours=null,this.dernier=i,this.dernierCote=T.cote,{t:dy(E,T.cote==="cd"?.3:.1,N)??(i+w.t)/2,cote:T.cote,vitesse:T.v,montee:Math.max(-1.5,Math.min(1.5,(T.yf-T.y0)/Math.max(.3,Math.abs(T.xf-T.x0))))}):null}if(Math.abs(A)<this.seuil*(S<0?1.7:1))return null;let b=A<0?"cd":"rv",L=E.reduce((T,N)=>(b==="cd"?N.x>=T.x:N.x<=T.x)?N:T,E[0]);return(b==="cd"?L.x<.3:L.x>-.1)||i-this.dernier<(b===this.dernierCote?.35:.8)||(this.enCours={cote:b,debut:i,v:_,x0:L.x,y0:L.y,xf:h,yf:u}),null}};function uy(t,e){let n=t.length-2;for(;n>0&&t[n].t>e;)n--;let i=t[n],s=t[n+1],r=Math.max(0,Math.min(.9,(e-i.t)/(s.t-i.t)));return{t:i.t+(s.t-i.t)*r,x:i.x+(s.x-i.x)*r,y:i.y+(s.y-i.y)*r}}function dy(t,e,n){for(let i=t.length-1;i>0;i--){let s=t[i-1],r=t[i];if((s.x-e)*n<=0&&(r.x-e)*n>0)return s.t+(r.t-s.t)*(e-s.x)/(r.x-s.x)}return null}var Qm=(t,e)=>({x:(t.x+e.x)/2,y:(t.y+e.y)/2});var R0=0,nf=1,C0=2;var Qo=1,I0=2,Fa=3,sr=0,Cn=1,zn=2,Lr=0,Ua=1,sf=2,rf=3,af=4,P0=5;var Dr=100,L0=101,D0=102,N0=103,F0=104,U0=200,O0=201,B0=202,k0=203,of=204,lf=205,z0=206,G0=207,V0=208,H0=209,W0=210,$0=211,X0=212,q0=213,Y0=214,Tc=0,Ec=1,Ac=2,Ta=3,Rc=4,Cc=5,Ic=6,Pc=7,th=0,j0=1,J0=2,Zi=0,cf=1,hf=2,uf=3,df=4,ff=5,pf=6,mf=7;var gf=300,Es=301,rr=302,el=303,tl=304,Ea=1e3,Hi=1001,Lc=1002,Ft=1003,nh=1004;var _f=1005;var An=1006,Z0=1007;var Nr=1008;var Gn=1009,vf=1010,xf=1011,Oa=1012,ih=1013,Ri=1014,ei=1015,Ci=1016,sh=1017,rh=1018,Fr=1020,yf=35902,Mf=35899,Sf=1021,bf=1022,Ii=1023,$i=1026,Ki=1027,ah=1028,oh=1029,ar=1030,lh=1031;var ch=1033,nl=33776,il=33777,sl=33778,rl=33779,hh=35840,uh=35841,dh=35842,fh=35843,ph=36196,mh=37492,gh=37496,_h=37488,vh=37489,al=37490,xh=37491,yh=37808,Mh=37809,Sh=37810,bh=37811,wh=37812,Th=37813,Eh=37814,Ah=37815,Rh=37816,Ch=37817,Ih=37818,Ph=37819,Lh=37820,Dh=37821,Nh=36492,Fh=36494,Uh=36495,Oh=36283,Bh=36284,ol=36285,kh=36286;var Co=2300,Dc=2301,bc=2302,jd=2303,Jd=2400,Zd=2401,Kd=2402;var K0=3200;var zh=0,Q0=1,As="",Zn="srgb",Io="srgb-linear",Po="linear",mt="srgb";var wc=7680;var eg=519,tg=512,ng=513,ig=514,wf=515,sg=516,rg=517,Tf=518,Ef=519,ag=35044;var Af="300 es",ci=2e3,Aa=2001;function fy(t){for(let e=t.length-1;e>=0;--e)if(t[e]>=65535)return!0;return!1}var py={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(py.Float16Array=Float16Array);function my(t){return ArrayBuffer.isView(t)&&!(t instanceof DataView)}function Lo(t){return document.createElementNS("http://www.w3.org/1999/xhtml",t)}function og(){let t=Lo("canvas");return t.style.display="block",t}var e0={},Ra=null;function Rf(...t){let e="THREE."+t.shift();Ra?Ra("log",e,...t):console.log(e,...t)}function lg(t){let e=t[0];if(typeof e=="string"&&e.startsWith("TSL:")){let n=t[1];n&&n.isStackTrace?t[0]+=" "+n.getLocation():t[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return t}function We(...t){t=lg(t);let e="THREE."+t.shift();if(Ra)Ra("warn",e,...t);else{let n=t[0];n&&n.isStackTrace?console.warn(n.getError(e)):console.warn(e,...t)}}function Ve(...t){t=lg(t);let e="THREE."+t.shift();if(Ra)Ra("error",e,...t);else{let n=t[0];n&&n.isStackTrace?console.error(n.getError(e)):console.error(e,...t)}}function Wi(...t){let e=t.join(" ");e in e0||(e0[e]=!0,We(...t))}function cg(t,e,n){return new Promise(function(i,s){function r(){switch(t.clientWaitSync(e,t.SYNC_FLUSH_COMMANDS_BIT,0)){case t.WAIT_FAILED:s();break;case t.TIMEOUT_EXPIRED:setTimeout(r,n);break;default:i()}}setTimeout(r,n)})}var hg={[Tc]:Tc,[Ac]:Ic,[Rc]:Rc,[Ta]:Cc,[Ec]:Ec,[Ic]:Ac,[Pc]:Pc,[Cc]:Ta},Xi=class{addEventListener(e,n){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(n)===-1&&i[e].push(n)}hasEventListener(e,n){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(n)!==-1}removeEventListener(e,n){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(n);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let n=this._listeners;if(n===void 0)return;let i=n[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},xn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Td=Math.PI/180,Nc=180/Math.PI;function ll(){let t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(xn[t&255]+xn[t>>8&255]+xn[t>>16&255]+xn[t>>24&255]+"-"+xn[e&255]+xn[e>>8&255]+"-"+xn[e>>16&15|64]+xn[e>>24&255]+"-"+xn[n&63|128]+xn[n>>8&255]+"-"+xn[n>>16&255]+xn[n>>24&255]+xn[i&255]+xn[i>>8&255]+xn[i>>16&255]+xn[i>>24&255]).toLowerCase()}function ot(t,e,n){return Math.max(e,Math.min(n,t))}function gy(t,e){return(t%e+e)%e}function Ed(t,e,n){return(1-n)*t+n*e}function Gh(t){return Math.pow(2,Math.floor(Math.log2(t)))}function Cf(t){switch(t.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function _y(t,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return t;let n=Cf(e);if(n===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(t/n,-1)}function vy(t,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return t;let n=Cf(e);if(n===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(t*n)}var Je=class{static{this.prototype.isVector2=!0}constructor(e=0,n=0){this.x=e,this.y=n}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,n){return this.x=e,this.y=n,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,n){switch(e){case 0:this.x=n;break;case 1:this.y=n;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,n){return this.x=e.x+n.x,this.y=e.y+n.y,this}addScaledVector(e,n){return this.x+=e.x*n,this.y+=e.y*n,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,n){return this.x=e.x-n.x,this.y=e.y-n.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let n=this.x,i=this.y,s=e.elements;return this.x=s[0]*n+s[3]*i+s[6],this.y=s[1]*n+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,n){return this.x=ot(this.x,e.x,n.x),this.y=ot(this.y,e.y,n.y),this}clampScalar(e,n){return this.x=ot(this.x,e,n),this.y=ot(this.y,e,n),this}clampLength(e,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let n=Math.sqrt(this.lengthSq()*e.lengthSq());if(n===0)return Math.PI/2;let i=this.dot(e)/n;return Math.acos(ot(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let n=this.x-e.x,i=this.y-e.y;return n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,n){return this.x+=(e.x-this.x)*n,this.y+=(e.y-this.y)*n,this}lerpVectors(e,n,i){return this.x=e.x+(n.x-e.x)*i,this.y=e.y+(n.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,n=0){return this.x=e[n],this.y=e[n+1],this}toArray(e=[],n=0){return e[n]=this.x,e[n+1]=this.y,e}fromBufferAttribute(e,n){return this.x=e.getX(n),this.y=e.getY(n),this}rotateAround(e,n){let i=Math.cos(n),s=Math.sin(n),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},qi=class{constructor(e=0,n=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=n,this._z=i,this._w=s}static slerpFlat(e,n,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],d=r[a+0],p=r[a+1],g=r[a+2],v=r[a+3];if(u!==v||l!==d||c!==p||h!==g){let f=l*d+c*p+h*g+u*v;f<0&&(d=-d,p=-p,g=-g,v=-v,f=-f);let m=1-o;if(f<.9995){let M=Math.acos(f),E=Math.sin(M);m=Math.sin(m*M)/E,o=Math.sin(o*M)/E,l=l*m+d*o,c=c*m+p*o,h=h*m+g*o,u=u*m+v*o}else{l=l*m+d*o,c=c*m+p*o,h=h*m+g*o,u=u*m+v*o;let M=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=M,c*=M,h*=M,u*=M}}e[n]=l,e[n+1]=c,e[n+2]=h,e[n+3]=u}static multiplyQuaternionsFlat(e,n,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[a],d=r[a+1],p=r[a+2],g=r[a+3];return e[n]=o*g+h*u+l*p-c*d,e[n+1]=l*g+h*d+c*u-o*p,e[n+2]=c*g+h*p+o*d-l*u,e[n+3]=h*g-o*u-l*d-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,n,i,s){return this._x=e,this._y=n,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,n=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),u=o(r/2),d=l(i/2),p=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u-d*p*g;break;case"YXZ":this._x=d*h*u+c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u+d*p*g;break;case"ZXY":this._x=d*h*u-c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u-d*p*g;break;case"ZYX":this._x=d*h*u-c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u+d*p*g;break;case"YZX":this._x=d*h*u+c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u-d*p*g;break;case"XZY":this._x=d*h*u-c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u+d*p*g;break;default:We("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return n===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,n){let i=n/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let n=e.elements,i=n[0],s=n[4],r=n[8],a=n[1],o=n[5],l=n[9],c=n[2],h=n[6],u=n[10],d=i+o+u;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(i>o&&i>u){let p=2*Math.sqrt(1+i-o-u);this._w=(h-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>u){let p=2*Math.sqrt(1+o-i-u);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+u-i-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,n){let i=e.dot(n)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*n.z-e.z*n.y,this._y=e.z*n.x-e.x*n.z,this._z=e.x*n.y-e.y*n.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ot(this.dot(e),-1,1)))}rotateTowards(e,n){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,n/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,n){let i=e._x,s=e._y,r=e._z,a=e._w,o=n._x,l=n._y,c=n._z,h=n._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,n){let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-n;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,n=Math.sin(n*c)/h,this._x=this._x*l+i*n,this._y=this._y*l+s*n,this._z=this._z*l+r*n,this._w=this._w*l+a*n,this._onChangeCallback()}else this._x=this._x*l+i*n,this._y=this._y*l+s*n,this._z=this._z*l+r*n,this._w=this._w*l+a*n,this.normalize();return this}slerpQuaternions(e,n,i){return this.copy(e).slerp(n,i)}random(){let e=2*Math.PI*Math.random(),n=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(n),r*Math.cos(n))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,n=0){return this._x=e[n],this._y=e[n+1],this._z=e[n+2],this._w=e[n+3],this._onChangeCallback(),this}toArray(e=[],n=0){return e[n]=this._x,e[n+1]=this._y,e[n+2]=this._z,e[n+3]=this._w,e}fromBufferAttribute(e,n){return this._x=e.getX(n),this._y=e.getY(n),this._z=e.getZ(n),this._w=e.getW(n),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},z=class{static{this.prototype.isVector3=!0}constructor(e=0,n=0,i=0){this.x=e,this.y=n,this.z=i}set(e,n,i){return i===void 0&&(i=this.z),this.x=e,this.y=n,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,n){switch(e){case 0:this.x=n;break;case 1:this.y=n;break;case 2:this.z=n;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,n){return this.x=e.x+n.x,this.y=e.y+n.y,this.z=e.z+n.z,this}addScaledVector(e,n){return this.x+=e.x*n,this.y+=e.y*n,this.z+=e.z*n,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,n){return this.x=e.x-n.x,this.y=e.y-n.y,this.z=e.z-n.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,n){return this.x=e.x*n.x,this.y=e.y*n.y,this.z=e.z*n.z,this}applyEuler(e){return this.applyQuaternion(t0.setFromEuler(e))}applyAxisAngle(e,n){return this.applyQuaternion(t0.setFromAxisAngle(e,n))}applyMatrix3(e){let n=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*n+r[3]*i+r[6]*s,this.y=r[1]*n+r[4]*i+r[7]*s,this.z=r[2]*n+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let n=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*n+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*n+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*n+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*n+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let n=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),h=2*(o*n-r*s),u=2*(r*i-a*n);return this.x=n+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let n=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*n+r[4]*i+r[8]*s,this.y=r[1]*n+r[5]*i+r[9]*s,this.z=r[2]*n+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,n){return this.x=ot(this.x,e.x,n.x),this.y=ot(this.y,e.y,n.y),this.z=ot(this.z,e.z,n.z),this}clampScalar(e,n){return this.x=ot(this.x,e,n),this.y=ot(this.y,e,n),this.z=ot(this.z,e,n),this}clampLength(e,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,n){return this.x+=(e.x-this.x)*n,this.y+=(e.y-this.y)*n,this.z+=(e.z-this.z)*n,this}lerpVectors(e,n,i){return this.x=e.x+(n.x-e.x)*i,this.y=e.y+(n.y-e.y)*i,this.z=e.z+(n.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,n){let i=e.x,s=e.y,r=e.z,a=n.x,o=n.y,l=n.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let n=e.lengthSq();if(n===0)return this.set(0,0,0);let i=e.dot(this)/n;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Ad.copy(this).projectOnVector(e),this.sub(Ad)}reflect(e){return this.sub(Ad.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let n=Math.sqrt(this.lengthSq()*e.lengthSq());if(n===0)return Math.PI/2;let i=this.dot(e)/n;return Math.acos(ot(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let n=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return n*n+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,n,i){let s=Math.sin(n)*e;return this.x=s*Math.sin(i),this.y=Math.cos(n)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,n,i){return this.x=e*Math.sin(n),this.y=i,this.z=e*Math.cos(n),this}setFromMatrixPosition(e){let n=e.elements;return this.x=n[12],this.y=n[13],this.z=n[14],this}setFromMatrixScale(e){let n=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=n,this.y=i,this.z=s,this}setFromMatrixColumn(e,n){return this.fromArray(e.elements,n*4)}setFromMatrix3Column(e,n){return this.fromArray(e.elements,n*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,n=0){return this.x=e[n],this.y=e[n+1],this.z=e[n+2],this}toArray(e=[],n=0){return e[n]=this.x,e[n+1]=this.y,e[n+2]=this.z,e}fromBufferAttribute(e,n){return this.x=e.getX(n),this.y=e.getY(n),this.z=e.getZ(n),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,n=Math.random()*2-1,i=Math.sqrt(1-n*n);return this.x=i*Math.cos(e),this.y=n,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ad=new z,t0=new qi,$e=class{static{this.prototype.isMatrix3=!0}constructor(e,n,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,n,i,s,r,a,o,l,c)}set(e,n,i,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=n,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let n=this.elements,i=e.elements;return n[0]=i[0],n[1]=i[1],n[2]=i[2],n[3]=i[3],n[4]=i[4],n[5]=i[5],n[6]=i[6],n[7]=i[7],n[8]=i[8],this}extractBasis(e,n,i){return e.setFromMatrix3Column(this,0),n.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let n=e.elements;return this.set(n[0],n[4],n[8],n[1],n[5],n[9],n[2],n[6],n[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,n){let i=e.elements,s=n.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],p=i[5],g=i[8],v=s[0],f=s[3],m=s[6],M=s[1],E=s[4],w=s[7],A=s[2],S=s[5],_=s[8];return r[0]=a*v+o*M+l*A,r[3]=a*f+o*E+l*S,r[6]=a*m+o*w+l*_,r[1]=c*v+h*M+u*A,r[4]=c*f+h*E+u*S,r[7]=c*m+h*w+u*_,r[2]=d*v+p*M+g*A,r[5]=d*f+p*E+g*S,r[8]=d*m+p*w+g*_,this}multiplyScalar(e){let n=this.elements;return n[0]*=e,n[3]*=e,n[6]*=e,n[1]*=e,n[4]*=e,n[7]*=e,n[2]*=e,n[5]*=e,n[8]*=e,this}determinant(){let e=this.elements,n=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return n*a*h-n*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,n=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*r,p=c*r-a*l,g=n*u+i*d+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/g;return e[0]=u*v,e[1]=(s*c-h*i)*v,e[2]=(o*i-s*a)*v,e[3]=d*v,e[4]=(h*n-s*l)*v,e[5]=(s*r-o*n)*v,e[6]=p*v,e[7]=(i*l-c*n)*v,e[8]=(a*n-i*r)*v,this}transpose(){let e,n=this.elements;return e=n[1],n[1]=n[3],n[3]=e,e=n[2],n[2]=n[6],n[6]=e,e=n[5],n[5]=n[7],n[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let n=this.elements;return e[0]=n[0],e[1]=n[3],e[2]=n[6],e[3]=n[1],e[4]=n[4],e[5]=n[7],e[6]=n[2],e[7]=n[5],e[8]=n[8],this}setUvTransform(e,n,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+n,0,0,1),this}scale(e,n){return Wi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Rd.makeScale(e,n)),this}rotate(e){return Wi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Rd.makeRotation(-e)),this}translate(e,n){return Wi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Rd.makeTranslation(e,n)),this}makeTranslation(e,n){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,n,0,0,1),this}makeRotation(e){let n=Math.cos(e),i=Math.sin(e);return this.set(n,-i,0,i,n,0,0,0,1),this}makeScale(e,n){return this.set(e,0,0,0,n,0,0,0,1),this}equals(e){let n=this.elements,i=e.elements;for(let s=0;s<9;s++)if(n[s]!==i[s])return!1;return!0}fromArray(e,n=0){for(let i=0;i<9;i++)this.elements[i]=e[i+n];return this}toArray(e=[],n=0){let i=this.elements;return e[n]=i[0],e[n+1]=i[1],e[n+2]=i[2],e[n+3]=i[3],e[n+4]=i[4],e[n+5]=i[5],e[n+6]=i[6],e[n+7]=i[7],e[n+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Rd=new $e,n0=new $e().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),i0=new $e().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function xy(){let t={enabled:!0,workingColorSpace:Io,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===mt&&(s.r=Ss(s.r),s.g=Ss(s.g),s.b=Ss(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===mt&&(s.r=wa(s.r),s.g=wa(s.g),s.b=wa(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===As?Po:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],i=[.3127,.329];return t.define({[Io]:{primaries:e,whitePoint:i,transfer:Po,toXYZ:n0,fromXYZ:i0,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Zn},outputColorSpaceConfig:{drawingBufferColorSpace:Zn}},[Zn]:{primaries:e,whitePoint:i,transfer:mt,toXYZ:n0,fromXYZ:i0,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Zn}}}),t}var at=xy();function Ss(t){return t<.04045?t*.0773993808:Math.pow(t*.9478672986+.0521327014,2.4)}function wa(t){return t<.0031308?t*12.92:1.055*Math.pow(t,.41666)-.055}var ha,Fc=class{static getDataURL(e,n="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{ha===void 0&&(ha=Lo("canvas")),ha.width=e.width,ha.height=e.height;let s=ha.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=ha}return i.toDataURL(n)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let n=Lo("canvas");n.width=e.width,n.height=e.height;let i=n.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ss(r[a]/255)*255;return i.putImageData(s,0,0),n}else if(e.data){let n=e.data.slice(0);for(let i=0;i<n.length;i++)n instanceof Uint8Array||n instanceof Uint8ClampedArray?n[i]=Math.floor(Ss(n[i]/255)*255):n[i]=Ss(n[i]);return{data:n,width:e.width,height:e.height}}else return We("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},yy=0,Ca=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:yy++}),this.uuid=ll(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let n=this.data;return typeof HTMLVideoElement<"u"&&n instanceof HTMLVideoElement?e.set(n.videoWidth,n.videoHeight,0):typeof VideoFrame<"u"&&n instanceof VideoFrame?e.set(n.displayWidth,n.displayHeight,0):n!==null?e.set(n.width||0,n.height||0,n.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let n=e===void 0||typeof e=="string";if(!n&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Cd(s[a].image)):r.push(Cd(s[a]))}else r=Cd(s);i.url=r}return n||(e.images[this.uuid]=i),i}};function Cd(t){return typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap?Fc.getDataURL(t):t.data?{data:Array.from(t.data),width:t.width,height:t.height,type:t.data.constructor.name}:(We("Texture: Unable to serialize Texture."),{})}var My=0,Id=new z,Rn=class t extends Xi{constructor(e=t.DEFAULT_IMAGE,n=t.DEFAULT_MAPPING,i=Hi,s=Hi,r=An,a=Nr,o=Ii,l=Gn,c=t.DEFAULT_ANISOTROPY,h=As){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:My++}),this.uuid=ll(),this.name="",this.source=new Ca(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Je(0,0),this.repeat=new Je(1,1),this.center=new Je(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new $e,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Id).x}get height(){return this.source.getSize(Id).y}get depth(){return this.source.getSize(Id).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,n){this.updateRanges.push({start:e,count:n})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let n in e){let i=e[n];if(i===void 0){We(`Texture.setValues(): parameter '${n}' has value of undefined.`);continue}let s=this[n];if(s===void 0){We(`Texture.setValues(): property '${n}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[n]=i}}toJSON(e){let n=e===void 0||typeof e=="string";if(!n&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),n||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==gf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ea:e.x=e.x-Math.floor(e.x);break;case Hi:e.x=e.x<0?0:1;break;case Lc:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ea:e.y=e.y-Math.floor(e.y);break;case Hi:e.y=e.y<0?0:1;break;case Lc:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Rn.DEFAULT_IMAGE=null;Rn.DEFAULT_MAPPING=gf;Rn.DEFAULT_ANISOTROPY=1;var bt=class{static{this.prototype.isVector4=!0}constructor(e=0,n=0,i=0,s=1){this.x=e,this.y=n,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,n,i,s){return this.x=e,this.y=n,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,n){switch(e){case 0:this.x=n;break;case 1:this.y=n;break;case 2:this.z=n;break;case 3:this.w=n;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,n){return this.x=e.x+n.x,this.y=e.y+n.y,this.z=e.z+n.z,this.w=e.w+n.w,this}addScaledVector(e,n){return this.x+=e.x*n,this.y+=e.y*n,this.z+=e.z*n,this.w+=e.w*n,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,n){return this.x=e.x-n.x,this.y=e.y-n.y,this.z=e.z-n.z,this.w=e.w-n.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let n=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*n+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*n+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*n+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*n+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let n=ot(e.w,-1,1);this.w=2*Math.acos(n);let i=Math.sqrt(1-n*n);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let n,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],p=l[5],g=l[9],v=l[2],f=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-v)<.01&&Math.abs(g-f)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+v)<.1&&Math.abs(g+f)<.1&&Math.abs(c+p+m-3)<.1)return this.set(1,0,0,0),this;n=Math.PI;let E=(c+1)/2,w=(p+1)/2,A=(m+1)/2,S=(h+d)/4,_=(u+v)/4,b=(g+f)/4;return E>w&&E>A?E<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(E),s=S/i,r=_/i):w>A?w<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),i=S/s,r=b/s):A<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),i=_/r,s=b/r),this.set(i,s,r,n),this}let M=Math.sqrt((f-g)*(f-g)+(u-v)*(u-v)+(d-h)*(d-h));return Math.abs(M)<.001&&(M=1),this.x=(f-g)/M,this.y=(u-v)/M,this.z=(d-h)/M,this.w=Math.acos((c+p+m-1)/2),this}setFromMatrixPosition(e){let n=e.elements;return this.x=n[12],this.y=n[13],this.z=n[14],this.w=n[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,n){return this.x=ot(this.x,e.x,n.x),this.y=ot(this.y,e.y,n.y),this.z=ot(this.z,e.z,n.z),this.w=ot(this.w,e.w,n.w),this}clampScalar(e,n){return this.x=ot(this.x,e,n),this.y=ot(this.y,e,n),this.z=ot(this.z,e,n),this.w=ot(this.w,e,n),this}clampLength(e,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,n){return this.x+=(e.x-this.x)*n,this.y+=(e.y-this.y)*n,this.z+=(e.z-this.z)*n,this.w+=(e.w-this.w)*n,this}lerpVectors(e,n,i){return this.x=e.x+(n.x-e.x)*i,this.y=e.y+(n.y-e.y)*i,this.z=e.z+(n.z-e.z)*i,this.w=e.w+(n.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,n=0){return this.x=e[n],this.y=e[n+1],this.z=e[n+2],this.w=e[n+3],this}toArray(e=[],n=0){return e[n]=this.x,e[n+1]=this.y,e[n+2]=this.z,e[n+3]=this.w,e}fromBufferAttribute(e,n){return this.x=e.getX(n),this.y=e.getY(n),this.z=e.getZ(n),this.w=e.getW(n),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Uc=class extends Xi{constructor(e=1,n=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:An,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=n,this.depth=i.depth,this.scissor=new bt(0,0,e,n),this.scissorTest=!1,this.viewport=new bt(0,0,e,n),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new Rn({width:e,height:n,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let n={minFilter:An,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(n.mapping=e.mapping),e.wrapS!==void 0&&(n.wrapS=e.wrapS),e.wrapT!==void 0&&(n.wrapT=e.wrapT),e.wrapR!==void 0&&(n.wrapR=e.wrapR),e.magFilter!==void 0&&(n.magFilter=e.magFilter),e.minFilter!==void 0&&(n.minFilter=e.minFilter),e.format!==void 0&&(n.format=e.format),e.type!==void 0&&(n.type=e.type),e.anisotropy!==void 0&&(n.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(n.colorSpace=e.colorSpace),e.flipY!==void 0&&(n.flipY=e.flipY),e.generateMipmaps!==void 0&&(n.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(n.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(n.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(n)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,n,i=1){if(this.width!==e||this.height!==n||this.depth!==i){this.width=e,this.height=n,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=n,l.depth=i,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=n,s.image.depth=i),this.dispose()}this.viewport.set(0,0,e,n),this.scissor.set(0,0,e,n)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,i=e.textures.length;n<i;n++){this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0,this.textures[n].renderTarget=this;let s=Object.assign({},e.textures[n].image);this.textures[n].source=new Ca(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let n=e.depthTexture.clone();n.renderTarget=null,this.depthTexture=n}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Kn=class extends Uc{constructor(e=1,n=1,i={}){super(e,n,i),this.isWebGLRenderTarget=!0}},Do=class extends Rn{constructor(e=null,n=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:n,height:i,depth:s},this.magFilter=Ft,this.minFilter=Ft,this.wrapR=Hi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Oc=class extends Rn{constructor(e=null,n=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:n,height:i,depth:s},this.magFilter=Ft,this.minFilter=Ft,this.wrapR=Hi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Mt=class t{static{this.prototype.isMatrix4=!0}constructor(e,n,i,s,r,a,o,l,c,h,u,d,p,g,v,f){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,n,i,s,r,a,o,l,c,h,u,d,p,g,v,f)}set(e,n,i,s,r,a,o,l,c,h,u,d,p,g,v,f){let m=this.elements;return m[0]=e,m[4]=n,m[8]=i,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=p,m[7]=g,m[11]=v,m[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new t().fromArray(this.elements)}copy(e){let n=this.elements,i=e.elements;return n[0]=i[0],n[1]=i[1],n[2]=i[2],n[3]=i[3],n[4]=i[4],n[5]=i[5],n[6]=i[6],n[7]=i[7],n[8]=i[8],n[9]=i[9],n[10]=i[10],n[11]=i[11],n[12]=i[12],n[13]=i[13],n[14]=i[14],n[15]=i[15],this}copyPosition(e){let n=this.elements,i=e.elements;return n[12]=i[12],n[13]=i[13],n[14]=i[14],this}setFromMatrix3(e){let n=e.elements;return this.set(n[0],n[3],n[6],0,n[1],n[4],n[7],0,n[2],n[5],n[8],0,0,0,0,1),this}extractBasis(e,n,i){return this.determinantAffine()===0?(e.set(1,0,0),n.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),n.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,n,i){return this.set(e.x,n.x,i.x,0,e.y,n.y,i.y,0,e.z,n.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let n=this.elements,i=e.elements,s=1/ua.setFromMatrixColumn(e,0).length(),r=1/ua.setFromMatrixColumn(e,1).length(),a=1/ua.setFromMatrixColumn(e,2).length();return n[0]=i[0]*s,n[1]=i[1]*s,n[2]=i[2]*s,n[3]=0,n[4]=i[4]*r,n[5]=i[5]*r,n[6]=i[6]*r,n[7]=0,n[8]=i[8]*a,n[9]=i[9]*a,n[10]=i[10]*a,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromEuler(e){let n=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=a*h,p=a*u,g=o*h,v=o*u;n[0]=l*h,n[4]=-l*u,n[8]=c,n[1]=p+g*c,n[5]=d-v*c,n[9]=-o*l,n[2]=v-d*c,n[6]=g+p*c,n[10]=a*l}else if(e.order==="YXZ"){let d=l*h,p=l*u,g=c*h,v=c*u;n[0]=d+v*o,n[4]=g*o-p,n[8]=a*c,n[1]=a*u,n[5]=a*h,n[9]=-o,n[2]=p*o-g,n[6]=v+d*o,n[10]=a*l}else if(e.order==="ZXY"){let d=l*h,p=l*u,g=c*h,v=c*u;n[0]=d-v*o,n[4]=-a*u,n[8]=g+p*o,n[1]=p+g*o,n[5]=a*h,n[9]=v-d*o,n[2]=-a*c,n[6]=o,n[10]=a*l}else if(e.order==="ZYX"){let d=a*h,p=a*u,g=o*h,v=o*u;n[0]=l*h,n[4]=g*c-p,n[8]=d*c+v,n[1]=l*u,n[5]=v*c+d,n[9]=p*c-g,n[2]=-c,n[6]=o*l,n[10]=a*l}else if(e.order==="YZX"){let d=a*l,p=a*c,g=o*l,v=o*c;n[0]=l*h,n[4]=v-d*u,n[8]=g*u+p,n[1]=u,n[5]=a*h,n[9]=-o*h,n[2]=-c*h,n[6]=p*u+g,n[10]=d-v*u}else if(e.order==="XZY"){let d=a*l,p=a*c,g=o*l,v=o*c;n[0]=l*h,n[4]=-u,n[8]=c*h,n[1]=d*u+v,n[5]=a*h,n[9]=p*u-g,n[2]=g*u-p,n[6]=o*h,n[10]=v*u+d}return n[3]=0,n[7]=0,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Sy,e,by)}lookAt(e,n,i){let s=this.elements;return jn.subVectors(e,n),jn.lengthSq()===0&&(jn.z=1),jn.normalize(),qs.crossVectors(i,jn),qs.lengthSq()===0&&(Math.abs(i.z)===1?jn.x+=1e-4:jn.z+=1e-4,jn.normalize(),qs.crossVectors(i,jn)),qs.normalize(),Zl.crossVectors(jn,qs),s[0]=qs.x,s[4]=Zl.x,s[8]=jn.x,s[1]=qs.y,s[5]=Zl.y,s[9]=jn.y,s[2]=qs.z,s[6]=Zl.z,s[10]=jn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,n){let i=e.elements,s=n.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],p=i[13],g=i[2],v=i[6],f=i[10],m=i[14],M=i[3],E=i[7],w=i[11],A=i[15],S=s[0],_=s[4],b=s[8],L=s[12],T=s[1],N=s[5],P=s[9],I=s[13],U=s[2],G=s[6],$=s[10],V=s[14],K=s[3],X=s[7],Q=s[11],xe=s[15];return r[0]=a*S+o*T+l*U+c*K,r[4]=a*_+o*N+l*G+c*X,r[8]=a*b+o*P+l*$+c*Q,r[12]=a*L+o*I+l*V+c*xe,r[1]=h*S+u*T+d*U+p*K,r[5]=h*_+u*N+d*G+p*X,r[9]=h*b+u*P+d*$+p*Q,r[13]=h*L+u*I+d*V+p*xe,r[2]=g*S+v*T+f*U+m*K,r[6]=g*_+v*N+f*G+m*X,r[10]=g*b+v*P+f*$+m*Q,r[14]=g*L+v*I+f*V+m*xe,r[3]=M*S+E*T+w*U+A*K,r[7]=M*_+E*N+w*G+A*X,r[11]=M*b+E*P+w*$+A*Q,r[15]=M*L+E*I+w*V+A*xe,this}multiplyScalar(e){let n=this.elements;return n[0]*=e,n[4]*=e,n[8]*=e,n[12]*=e,n[1]*=e,n[5]*=e,n[9]*=e,n[13]*=e,n[2]*=e,n[6]*=e,n[10]*=e,n[14]*=e,n[3]*=e,n[7]*=e,n[11]*=e,n[15]*=e,this}determinant(){let e=this.elements,n=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],p=e[14],g=e[3],v=e[7],f=e[11],m=e[15],M=l*p-c*d,E=o*p-c*u,w=o*d-l*u,A=a*p-c*h,S=a*d-l*h,_=a*u-o*h;return n*(v*M-f*E+m*w)-i*(g*M-f*A+m*S)+s*(g*E-v*A+m*_)-r*(g*w-v*S+f*_)}determinantAffine(){let e=this.elements,n=e[0],i=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return n*(a*h-o*c)-i*(r*h-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,n;return n=e[1],e[1]=e[4],e[4]=n,n=e[2],e[2]=e[8],e[8]=n,n=e[6],e[6]=e[9],e[9]=n,n=e[3],e[3]=e[12],e[12]=n,n=e[7],e[7]=e[13],e[13]=n,n=e[11],e[11]=e[14],e[14]=n,this}setPosition(e,n,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=n,s[14]=i),this}invert(){let e=this.elements,n=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],p=e[11],g=e[12],v=e[13],f=e[14],m=e[15],M=n*o-i*a,E=n*l-s*a,w=n*c-r*a,A=i*l-s*o,S=i*c-r*o,_=s*c-r*l,b=h*v-u*g,L=h*f-d*g,T=h*m-p*g,N=u*f-d*v,P=u*m-p*v,I=d*m-p*f,U=M*I-E*P+w*N+A*T-S*L+_*b;if(U===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let G=1/U;return e[0]=(o*I-l*P+c*N)*G,e[1]=(s*P-i*I-r*N)*G,e[2]=(v*_-f*S+m*A)*G,e[3]=(d*S-u*_-p*A)*G,e[4]=(l*T-a*I-c*L)*G,e[5]=(n*I-s*T+r*L)*G,e[6]=(f*w-g*_-m*E)*G,e[7]=(h*_-d*w+p*E)*G,e[8]=(a*P-o*T+c*b)*G,e[9]=(i*T-n*P-r*b)*G,e[10]=(g*S-v*w+m*M)*G,e[11]=(u*w-h*S-p*M)*G,e[12]=(o*L-a*N-l*b)*G,e[13]=(n*N-i*L+s*b)*G,e[14]=(v*E-g*A-f*M)*G,e[15]=(h*A-u*E+d*M)*G,this}scale(e){let n=this.elements,i=e.x,s=e.y,r=e.z;return n[0]*=i,n[4]*=s,n[8]*=r,n[1]*=i,n[5]*=s,n[9]*=r,n[2]*=i,n[6]*=s,n[10]*=r,n[3]*=i,n[7]*=s,n[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,n=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(n,i,s))}makeTranslation(e,n,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,n,0,0,1,i,0,0,0,1),this}makeRotationX(e){let n=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,n,-i,0,0,i,n,0,0,0,0,1),this}makeRotationY(e){let n=Math.cos(e),i=Math.sin(e);return this.set(n,0,i,0,0,1,0,0,-i,0,n,0,0,0,0,1),this}makeRotationZ(e){let n=Math.cos(e),i=Math.sin(e);return this.set(n,-i,0,0,i,n,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,n){let i=Math.cos(n),s=Math.sin(n),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,n,i){return this.set(e,0,0,0,0,n,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,n,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,n,s,1,0,0,0,0,1),this}compose(e,n,i){let s=this.elements,r=n._x,a=n._y,o=n._z,l=n._w,c=r+r,h=a+a,u=o+o,d=r*c,p=r*h,g=r*u,v=a*h,f=a*u,m=o*u,M=l*c,E=l*h,w=l*u,A=i.x,S=i.y,_=i.z;return s[0]=(1-(v+m))*A,s[1]=(p+w)*A,s[2]=(g-E)*A,s[3]=0,s[4]=(p-w)*S,s[5]=(1-(d+m))*S,s[6]=(f+M)*S,s[7]=0,s[8]=(g+E)*_,s[9]=(f-M)*_,s[10]=(1-(d+v))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,n,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),n.identity(),this;let a=ua.set(s[0],s[1],s[2]).length(),o=ua.set(s[4],s[5],s[6]).length(),l=ua.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Mi.copy(this);let c=1/a,h=1/o,u=1/l;return Mi.elements[0]*=c,Mi.elements[1]*=c,Mi.elements[2]*=c,Mi.elements[4]*=h,Mi.elements[5]*=h,Mi.elements[6]*=h,Mi.elements[8]*=u,Mi.elements[9]*=u,Mi.elements[10]*=u,n.setFromRotationMatrix(Mi),i.x=a,i.y=o,i.z=l,this}makePerspective(e,n,i,s,r,a,o=ci,l=!1){let c=this.elements,h=2*r/(n-e),u=2*r/(i-s),d=(n+e)/(n-e),p=(i+s)/(i-s),g,v;if(l)g=r/(a-r),v=a*r/(a-r);else if(o===ci)g=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===Aa)g=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,n,i,s,r,a,o=ci,l=!1){let c=this.elements,h=2/(n-e),u=2/(i-s),d=-(n+e)/(n-e),p=-(i+s)/(i-s),g,v;if(l)g=1/(a-r),v=a/(a-r);else if(o===ci)g=-2/(a-r),v=-(a+r)/(a-r);else if(o===Aa)g=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let n=this.elements,i=e.elements;for(let s=0;s<16;s++)if(n[s]!==i[s])return!1;return!0}fromArray(e,n=0){for(let i=0;i<16;i++)this.elements[i]=e[i+n];return this}toArray(e=[],n=0){let i=this.elements;return e[n]=i[0],e[n+1]=i[1],e[n+2]=i[2],e[n+3]=i[3],e[n+4]=i[4],e[n+5]=i[5],e[n+6]=i[6],e[n+7]=i[7],e[n+8]=i[8],e[n+9]=i[9],e[n+10]=i[10],e[n+11]=i[11],e[n+12]=i[12],e[n+13]=i[13],e[n+14]=i[14],e[n+15]=i[15],e}},ua=new z,Mi=new Mt,Sy=new z(0,0,0),by=new z(1,1,1),qs=new z,Zl=new z,jn=new z,s0=new Mt,r0=new qi,bs=class t{constructor(e=0,n=0,i=0,s=t.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=n,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,n,i,s=this._order){return this._x=e,this._y=n,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,n=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],p=s[10];switch(n){case"XYZ":this._y=Math.asin(ot(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ot(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ot(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ot(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ot(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-ot(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:We("Euler: .setFromRotationMatrix() encountered an unknown order: "+n)}return this._order=n,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,n,i){return s0.makeRotationFromQuaternion(e),this.setFromRotationMatrix(s0,n,i)}setFromVector3(e,n=this._order){return this.set(e.x,e.y,e.z,n)}reorder(e){return r0.setFromEuler(this),this.setFromQuaternion(r0,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],n=0){return e[n]=this._x,e[n+1]=this._y,e[n+2]=this._z,e[n+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};bs.DEFAULT_ORDER="XYZ";var No=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},wy=0,a0=new z,da=new qi,_s=new Mt,Kl=new z,bo=new z,Ty=new z,Ey=new qi,o0=new z(1,0,0),l0=new z(0,1,0),c0=new z(0,0,1),h0={type:"added"},Ay={type:"removed"},fa={type:"childadded",child:null},Pd={type:"childremoved",child:null},Ld=!0,Dd=!0,Mn=class t extends Xi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:wy++}),this.uuid=ll(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=t.DEFAULT_UP.clone();let e=new z,n=new bs,i=new qi,s=new z(1,1,1);function r(){i.setFromEuler(n,!1)}function a(){n.setFromQuaternion(i,void 0,!1)}n._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Mt},normalMatrix:{value:new $e}}),this.matrix=new Mt,this.matrixWorld=new Mt,this.matrixAutoUpdate=Ld,this.matrixWorldAutoUpdate=Dd,this.matrixWorldNeedsUpdate=!1,this.layers=new No,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,n){this.quaternion.setFromAxisAngle(e,n)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,n){return da.setFromAxisAngle(e,n),this.quaternion.multiply(da),this}rotateOnWorldAxis(e,n){return da.setFromAxisAngle(e,n),this.quaternion.premultiply(da),this}rotateX(e){return this.rotateOnAxis(o0,e)}rotateY(e){return this.rotateOnAxis(l0,e)}rotateZ(e){return this.rotateOnAxis(c0,e)}translateOnAxis(e,n){return a0.copy(e).applyQuaternion(this.quaternion),this.position.add(a0.multiplyScalar(n)),this}translateX(e){return this.translateOnAxis(o0,e)}translateY(e){return this.translateOnAxis(l0,e)}translateZ(e){return this.translateOnAxis(c0,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(_s.copy(this.matrixWorld).invert())}lookAt(e,n,i){e.isVector3?Kl.copy(e):Kl.set(e,n,i);let s=this.parent;this.updateWorldMatrix(!0,!1),bo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?_s.lookAt(bo,Kl,this.up):_s.lookAt(Kl,bo,this.up),this.quaternion.setFromRotationMatrix(_s),s&&(_s.extractRotation(s.matrixWorld),da.setFromRotationMatrix(_s),this.quaternion.premultiply(da.invert()))}add(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.add(arguments[n]);return this}return e===this?(Ve("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(h0),fa.child=e,this.dispatchEvent(fa),fa.child=null):Ve("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let n=this.children.indexOf(e);return n!==-1&&(e.parent=null,this.children.splice(n,1),e.dispatchEvent(Ay),Pd.child=e,this.dispatchEvent(Pd),Pd.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),_s.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),_s.multiply(e.parent.matrixWorld)),e.applyMatrix4(_s),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(h0),fa.child=e,this.dispatchEvent(fa),fa.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,n){if(this[e]===n)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,n);if(a!==void 0)return a}}getObjectsByProperty(e,n,i=[]){this[e]===n&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,n,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(bo,e,Ty),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(bo,Ey,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let n=this.matrixWorld.elements;return e.set(n[8],n[9],n[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].traverseVisible(e)}traverseAncestors(e){let n=this.parent;n!==null&&(e(n),n.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let n=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=n-r[0]*n-r[4]*i-r[8]*s,r[13]+=i-r[1]*n-r[5]*i-r[9]*s,r[14]+=s-r[2]*n-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].updateMatrixWorld(e)}updateWorldMatrix(e,n,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),n===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(e){let n=e===void 0||typeof e=="string",i={};n&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(n){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),p=a(e.animations),g=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,n=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),n===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Wi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ld}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Wi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ld=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Wi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Dd}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Wi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Dd=e}};Mn.DEFAULT_UP=new z(0,1,0);var On=class extends Mn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ry={type:"move"},Ia=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new On,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new On,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new On,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let n=this._hand;if(n)for(let i of e.hand.values())this._getHandJoint(n,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,n,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&n.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let v of e.hand.values()){let f=n.getJointPose(v,i),m=this._getHandJoint(c,v);f!==null&&(m.matrix.fromArray(f.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=f.radius),m.visible=f!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),p=.02,g=.005;c.inputState.pinching&&d>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=n.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=n.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Ry)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,n){if(e.joints[n.jointName]===void 0){let i=new On;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[n.jointName]=i,e.add(i)}return e.joints[n.jointName]}},ug={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Si={h:0,s:0,l:0},Er={h:0,s:0,l:0};function Nd(t,e,n){return n<0&&(n+=1),n>1&&(n-=1),n<1/6?t+(e-t)*6*n:n<1/2?e:n<2/3?t+(e-t)*6*(2/3-n):t}var Ze=class{constructor(e,n,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,n,i)}set(e,n,i){if(n===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,n,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,n=Zn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,at.colorSpaceToWorking(this,n),this}setRGB(e,n,i,s=at.workingColorSpace){return this.r=e,this.g=n,this.b=i,at.colorSpaceToWorking(this,s),this}setHSL(e,n,i,s=at.workingColorSpace){if(e=gy(e,1),n=ot(n,0,1),i=ot(i,0,1),n===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+n):i+n-i*n,a=2*i-r;this.r=Nd(a,r,e+1/3),this.g=Nd(a,r,e),this.b=Nd(a,r,e-1/3)}return at.colorSpaceToWorking(this,s),this}setStyle(e,n=Zn){function i(r){r!==void 0&&parseFloat(r)<1&&We("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,n);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,n);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,n);break;default:We("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,n);if(a===6)return this.setHex(parseInt(r,16),n);We("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,n);return this}setColorName(e,n=Zn){let i=ug[e.toLowerCase()];return i!==void 0?this.setHex(i,n):We("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ss(e.r),this.g=Ss(e.g),this.b=Ss(e.b),this}copyLinearToSRGB(e){return this.r=wa(e.r),this.g=wa(e.g),this.b=wa(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Zn){return at.workingToColorSpace(yn.copy(this),e),Math.round(ot(yn.r*255,0,255))*65536+Math.round(ot(yn.g*255,0,255))*256+Math.round(ot(yn.b*255,0,255))}getHexString(e=Zn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,n=at.workingColorSpace){at.workingToColorSpace(yn.copy(this),n);let i=yn.r,s=yn.g,r=yn.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,n=at.workingColorSpace){return at.workingToColorSpace(yn.copy(this),n),e.r=yn.r,e.g=yn.g,e.b=yn.b,e}getStyle(e=Zn){at.workingToColorSpace(yn.copy(this),e);let n=yn.r,i=yn.g,s=yn.b;return e!==Zn?`color(${e} ${n.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(n*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,n,i){return this.getHSL(Si),this.setHSL(Si.h+e,Si.s+n,Si.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,n){return this.r=e.r+n.r,this.g=e.g+n.g,this.b=e.b+n.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,n){return this.r+=(e.r-this.r)*n,this.g+=(e.g-this.g)*n,this.b+=(e.b-this.b)*n,this}lerpColors(e,n,i){return this.r=e.r+(n.r-e.r)*i,this.g=e.g+(n.g-e.g)*i,this.b=e.b+(n.b-e.b)*i,this}lerpHSL(e,n){this.getHSL(Si),e.getHSL(Er),Si.s===0&&(Si.h=Er.h),Er.s===0&&(Er.h=Si.h);let i=Ed(Si.h,Er.h,n),s=Ed(Si.s,Er.s,n),r=Ed(Si.l,Er.l,n);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let n=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*n+r[3]*i+r[6]*s,this.g=r[1]*n+r[4]*i+r[7]*s,this.b=r[2]*n+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,n=0){return this.r=e[n],this.g=e[n+1],this.b=e[n+2],this}toArray(e=[],n=0){return e[n]=this.r,e[n+1]=this.g,e[n+2]=this.b,e}fromBufferAttribute(e,n){return this.r=e.getX(n),this.g=e.getY(n),this.b=e.getZ(n),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},yn=new Ze;Ze.NAMES=ug;var Fo=class t{constructor(e,n=1,i=1e3){this.isFog=!0,this.name="",this.color=new Ze(e),this.near=n,this.far=i}clone(){return new t(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Uo=class extends Mn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new bs,this.environmentIntensity=1,this.environmentRotation=new bs,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,n){return super.copy(e,n),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let n=super.toJSON(e);return this.fog!==null&&(n.object.fog=this.fog.toJSON()),n.object.backgroundBlurriness=this.backgroundBlurriness,n.object.backgroundIntensity=this.backgroundIntensity,n.object.backgroundRotation=this.backgroundRotation.toArray(),n.object.environmentIntensity=this.environmentIntensity,n.object.environmentRotation=this.environmentRotation.toArray(),n}},bi=new z,vs=new z,Fd=new z,xs=new z,pa=new z,ma=new z,u0=new z,Ud=new z,Od=new z,Bd=new z,kd=new bt,zd=new bt,Gd=new bt,Oo=class t{constructor(e=new z,n=new z,i=new z){this.a=e,this.b=n,this.c=i}static getNormal(e,n,i,s){s.subVectors(i,n),bi.subVectors(e,n),s.cross(bi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,n,i,s,r){bi.subVectors(s,n),vs.subVectors(i,n),Fd.subVectors(e,n);let a=bi.dot(bi),o=bi.dot(vs),l=bi.dot(Fd),c=vs.dot(vs),h=vs.dot(Fd),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,p=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-p-g,g,p)}static containsPoint(e,n,i,s){return this.getBarycoord(e,n,i,s,xs)===null?!1:xs.x>=0&&xs.y>=0&&xs.x+xs.y<=1}static getInterpolation(e,n,i,s,r,a,o,l){return this.getBarycoord(e,n,i,s,xs)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,xs.x),l.addScaledVector(a,xs.y),l.addScaledVector(o,xs.z),l)}static getInterpolatedAttribute(e,n,i,s,r,a){return kd.setScalar(0),zd.setScalar(0),Gd.setScalar(0),kd.fromBufferAttribute(e,n),zd.fromBufferAttribute(e,i),Gd.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(kd,r.x),a.addScaledVector(zd,r.y),a.addScaledVector(Gd,r.z),a}static isFrontFacing(e,n,i,s){return bi.subVectors(i,n),vs.subVectors(e,n),bi.cross(vs).dot(s)<0}set(e,n,i){return this.a.copy(e),this.b.copy(n),this.c.copy(i),this}setFromPointsAndIndices(e,n,i,s){return this.a.copy(e[n]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,n,i,s){return this.a.fromBufferAttribute(e,n),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return bi.subVectors(this.c,this.b),vs.subVectors(this.a,this.b),bi.cross(vs).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return t.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,n){return t.getBarycoord(e,this.a,this.b,this.c,n)}getInterpolation(e,n,i,s,r){return t.getInterpolation(e,this.a,this.b,this.c,n,i,s,r)}containsPoint(e){return t.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return t.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,n){let i=this.a,s=this.b,r=this.c,a,o;pa.subVectors(s,i),ma.subVectors(r,i),Ud.subVectors(e,i);let l=pa.dot(Ud),c=ma.dot(Ud);if(l<=0&&c<=0)return n.copy(i);Od.subVectors(e,s);let h=pa.dot(Od),u=ma.dot(Od);if(h>=0&&u<=h)return n.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),n.copy(i).addScaledVector(pa,a);Bd.subVectors(e,r);let p=pa.dot(Bd),g=ma.dot(Bd);if(g>=0&&p<=g)return n.copy(r);let v=p*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),n.copy(i).addScaledVector(ma,o);let f=h*g-p*u;if(f<=0&&u-h>=0&&p-g>=0)return u0.subVectors(r,s),o=(u-h)/(u-h+(p-g)),n.copy(s).addScaledVector(u0,o);let m=1/(f+v+d);return a=v*m,o=d*m,n.copy(i).addScaledVector(pa,a).addScaledVector(ma,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Yi=class{constructor(e=new z(1/0,1/0,1/0),n=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=n}set(e,n){return this.min.copy(e),this.max.copy(n),this}setFromArray(e){this.makeEmpty();for(let n=0,i=e.length;n<i;n+=3)this.expandByPoint(wi.fromArray(e,n));return this}setFromBufferAttribute(e){this.makeEmpty();for(let n=0,i=e.count;n<i;n++)this.expandByPoint(wi.fromBufferAttribute(e,n));return this}setFromPoints(e){this.makeEmpty();for(let n=0,i=e.length;n<i;n++)this.expandByPoint(e[n]);return this}setFromCenterAndSize(e,n){let i=wi.copy(n).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,n=!1){return this.makeEmpty(),this.expandByObject(e,n)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,n=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(n===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,wi):wi.fromBufferAttribute(r,a),wi.applyMatrix4(e.matrixWorld),this.expandByPoint(wi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ql.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ql.copy(i.boundingBox)),Ql.applyMatrix4(e.matrixWorld),this.union(Ql)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],n);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,n){return n.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,wi),wi.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let n,i;return e.normal.x>0?(n=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(n=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(n+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(n+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(n+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(n+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),n<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(wo),ec.subVectors(this.max,wo),ga.subVectors(e.a,wo),_a.subVectors(e.b,wo),va.subVectors(e.c,wo),!Vd(Cy,ga,_a,va,ec)))return!1;Ys.subVectors(_a,ga),js.subVectors(va,_a),Ar.subVectors(ga,va);let n=[0,-Ys.z,Ys.y,0,-js.z,js.y,0,-Ar.z,Ar.y,Ys.z,0,-Ys.x,js.z,0,-js.x,Ar.z,0,-Ar.x,-Ys.y,Ys.x,0,-js.y,js.x,0,-Ar.y,Ar.x,0];return Vd(n,ga,_a,va,ec)?(tc.crossVectors(Ys,js),n=[tc.x,tc.y,tc.z],Vd(n,ga,_a,va,ec)):!1}clampPoint(e,n){return n.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,wi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(wi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ys[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ys[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ys[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ys[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ys[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ys[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ys[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ys[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ys),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ys=[new z,new z,new z,new z,new z,new z,new z,new z],wi=new z,Ql=new Yi,ga=new z,_a=new z,va=new z,Ys=new z,js=new z,Ar=new z,wo=new z,ec=new z,tc=new z,Rr=new z,Cy=[1,0,0,0,1,0,0,0,1];function Vd(t,e,n,i,s){for(let r=0,a=t.length-3;r<=a;r+=3){Rr.fromArray(t,r);let o=s.x*Math.abs(Rr.x)+s.y*Math.abs(Rr.y)+s.z*Math.abs(Rr.z),l=e.dot(Rr),c=n.dot(Rr),h=i.dot(Rr);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var qt=new z,nc=new Je,Iy=0,Ei=class extends Xi{constructor(e,n,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Iy++}),this.name="",this.array=e,this.itemSize=n,this.count=e!==void 0?e.length/n:0,this.normalized=i,this.usage=ag,this.updateRanges=[],this.gpuType=ei,this.version=0,this._normalizationScale=e!==void 0?Cf(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,n){this.updateRanges.push({start:e,count:n})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,n,i){e*=this.itemSize,i*=n.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=n.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let n=0,i=this.count;n<i;n++)nc.fromBufferAttribute(this,n),nc.applyMatrix3(e),this.setXY(n,nc.x,nc.y);else if(this.itemSize===3)for(let n=0,i=this.count;n<i;n++)qt.fromBufferAttribute(this,n),qt.applyMatrix3(e),this.setXYZ(n,qt.x,qt.y,qt.z);return this}applyMatrix4(e){for(let n=0,i=this.count;n<i;n++)qt.fromBufferAttribute(this,n),qt.applyMatrix4(e),this.setXYZ(n,qt.x,qt.y,qt.z);return this}applyNormalMatrix(e){for(let n=0,i=this.count;n<i;n++)qt.fromBufferAttribute(this,n),qt.applyNormalMatrix(e),this.setXYZ(n,qt.x,qt.y,qt.z);return this}transformDirection(e){for(let n=0,i=this.count;n<i;n++)qt.fromBufferAttribute(this,n),qt.transformDirection(e),this.setXYZ(n,qt.x,qt.y,qt.z);return this}set(e,n=0){return this.array.set(e,n),this}getComponent(e,n){let i=this.array[e*this.itemSize+n];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,n,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+n]=i,this}getX(e){let n=this.array[e*this.itemSize];return this.normalized&&(n=this._denormalize(n)),n}setX(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize]=n,this}getY(e){let n=this.array[e*this.itemSize+1];return this.normalized&&(n=this._denormalize(n)),n}setY(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+1]=n,this}getZ(e){let n=this.array[e*this.itemSize+2];return this.normalized&&(n=this._denormalize(n)),n}setZ(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+2]=n,this}getW(e){let n=this.array[e*this.itemSize+3];return this.normalized&&(n=this._denormalize(n)),n}setW(e,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+3]=n,this}setXY(e,n,i){return e*=this.itemSize,this.normalized&&(n=this._normalize(n),i=this._normalize(i)),this.array[e+0]=n,this.array[e+1]=i,this}setXYZ(e,n,i,s){return e*=this.itemSize,this.normalized&&(n=this._normalize(n),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=n,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,n,i,s,r){return e*=this.itemSize,this.normalized&&(n=this._normalize(n),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=n,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let n=this._normalizationScale;return n!==void 0?Math.max(e/n,-1):_y(e,this.array)}_normalize(e){let n=this._normalizationScale;return n!==void 0?Math.round(e*n):vy(e,this.array)}};var Bo=class extends Ei{constructor(e,n,i){super(new Uint16Array(e),n,i)}};var ko=class extends Ei{constructor(e,n,i){super(new Uint32Array(e),n,i)}};var gt=class extends Ei{constructor(e,n,i){super(new Float32Array(e),n,i)}},Py=new Yi,To=new z,Hd=new z,Zs=class{constructor(e=new z,n=-1){this.isSphere=!0,this.center=e,this.radius=n}set(e,n){return this.center.copy(e),this.radius=n,this}setFromPoints(e,n){let i=this.center;n!==void 0?i.copy(n):Py.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let n=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=n*n}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,n){let i=this.center.distanceToSquared(e);return n.copy(e),i>this.radius*this.radius&&(n.sub(this.center).normalize(),n.multiplyScalar(this.radius).add(this.center)),n}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;To.subVectors(e,this.center);let n=To.lengthSq();if(n>this.radius*this.radius){let i=Math.sqrt(n),s=(i-this.radius)*.5;this.center.addScaledVector(To,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Hd.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(To.copy(e.center).add(Hd)),this.expandByPoint(To.copy(e.center).sub(Hd))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Ly=0,li=new Mt,Wd=new Mn,xa=new z,Jn=new Yi,Eo=new Yi,Gi=new z,ic=new z,sc=new z,Bn=class t extends Xi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ly++}),this.uuid=ll(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(fy(e)?ko:Bo)(e,1):this.index=e,this}setIndirect(e,n=0){return this.indirect=e,this.indirectOffset=n,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,n){return this.attributes[e]=n,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,n,i=0){this.groups.push({start:e,count:n,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,n){this.drawRange.start=e,this.drawRange.count=n}applyMatrix4(e){let n=this.attributes.position;n!==void 0&&(n.applyMatrix4(e),n.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new $e().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return li.makeRotationFromQuaternion(e),this.applyMatrix4(li),this}rotateX(e){return li.makeRotationX(e),this.applyMatrix4(li),this}rotateY(e){return li.makeRotationY(e),this.applyMatrix4(li),this}rotateZ(e){return li.makeRotationZ(e),this.applyMatrix4(li),this}translate(e,n,i){return li.makeTranslation(e,n,i),this.applyMatrix4(li),this}scale(e,n,i){return li.makeScale(e,n,i),this.applyMatrix4(li),this}lookAt(e){return Wd.lookAt(e),Wd.updateMatrix(),this.applyMatrix4(Wd.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(xa).negate(),this.translate(xa.x,xa.y,xa.z),this}setFromPoints(e){let n=this.getAttribute("position");if(n===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new gt(i,3))}else{let i=Math.min(e.length,n.count);for(let s=0;s<i;s++){let r=e[s];n.setXYZ(s,r.x,r.y,r.z||0)}e.length>n.count&&We("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),n.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Yi);let e=this.attributes.position,n=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ve("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),n)for(let i=0,s=n.length;i<s;i++){let r=n[i];Jn.setFromBufferAttribute(r),this.morphTargetsRelative?(ic.addVectors(this.boundingBox.min,Jn.min),sc.addVectors(this.boundingBox.max,Jn.max),this.boundingBox.expandByPoint(ic),this.boundingBox.expandByPoint(sc)):(this.boundingBox.expandByPoint(Jn.min),this.boundingBox.expandByPoint(Jn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ve('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Zs);let e=this.attributes.position,n=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ve("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(e){let i=this.boundingSphere.center;if(Jn.setFromBufferAttribute(e),n)for(let r=0,a=n.length;r<a;r++){let o=n[r];Eo.setFromBufferAttribute(o),this.morphTargetsRelative?(ic.addVectors(Jn.min,Eo.min),sc.addVectors(Jn.max,Eo.max),Jn.expandByPoint(ic),Jn.expandByPoint(sc)):(Jn.expandByPoint(Eo.min),Jn.expandByPoint(Eo.max))}Jn.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Gi.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Gi));if(n)for(let r=0,a=n.length;r<a;r++){let o=n[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Gi.fromBufferAttribute(o,c),l&&(xa.fromBufferAttribute(e,c),Gi.add(xa)),s=Math.max(s,i.distanceToSquared(Gi))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ve('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,n=this.attributes;if(e===null||n.position===void 0||n.normal===void 0||n.uv===void 0){Ve("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=n.position,s=n.normal,r=n.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Ei(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let L=0;L<i.count;L++)o[L]=new z,l[L]=new z;let h=new z,u=new z,d=new z,p=new Je,g=new Je,v=new Je,f=new z,m=new z;function M(L,T,N){c[L]=c[T]=c[N]=1,h.fromBufferAttribute(i,L),u.fromBufferAttribute(i,T),d.fromBufferAttribute(i,N),p.fromBufferAttribute(r,L),g.fromBufferAttribute(r,T),v.fromBufferAttribute(r,N),u.sub(h),d.sub(h),g.sub(p),v.sub(p);let P=1/(g.x*v.y-v.x*g.y);isFinite(P)&&(f.copy(u).multiplyScalar(v.y).addScaledVector(d,-g.y).multiplyScalar(P),m.copy(d).multiplyScalar(g.x).addScaledVector(u,-v.x).multiplyScalar(P),o[L].add(f),o[T].add(f),o[N].add(f),l[L].add(m),l[T].add(m),l[N].add(m))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let L=0,T=E.length;L<T;++L){let N=E[L],P=N.start,I=N.count;for(let U=P,G=Math.min(e.count,P+I);U<G;U+=3)M(e.getX(U+0),e.getX(U+1),e.getX(U+2))}let w=new z,A=new z,S=new z,_=new z;function b(L){S.fromBufferAttribute(s,L),_.copy(S);let T=o[L];w.copy(T),w.sub(S.multiplyScalar(S.dot(T))).normalize(),w.lengthSq()===0&&(Math.abs(_.x)<.9?w.set(1,0,0):w.set(0,1,0),w.crossVectors(_,w).normalize()),A.crossVectors(_,T);let P=A.dot(l[L])<0?-1:1;a.setXYZW(L,w.x,w.y,w.z,P)}for(let L=0,T=i.count;L<T;++L)c[L]&&b(L);this._transformed=!0}computeVertexNormals(){let e=this.index,n=this.getAttribute("position");if(n!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==n.count)i=new Ei(new Float32Array(n.count*3),3),this.setAttribute("normal",i);else for(let d=0,p=i.count;d<p;d++)i.setXYZ(d,0,0,0);let s=new z,r=new z,a=new z,o=new z,l=new z,c=new z,h=new z,u=new z;if(e)for(let d=0,p=e.count;d<p;d+=3){let g=e.getX(d+0),v=e.getX(d+1),f=e.getX(d+2);s.fromBufferAttribute(n,g),r.fromBufferAttribute(n,v),a.fromBufferAttribute(n,f),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,f),o.add(h),l.add(h),c.add(h),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(f,c.x,c.y,c.z)}else for(let d=0,p=n.count;d<p;d+=3)s.fromBufferAttribute(n,d+0),r.fromBufferAttribute(n,d+1),a.fromBufferAttribute(n,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let n=0,i=e.count;n<i;n++)Gi.fromBufferAttribute(e,n),Gi.normalize(),e.setXYZ(n,Gi.x,Gi.y,Gi.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),p=0,g=0;for(let v=0,f=l.length;v<f;v++){o.isInterleavedBufferAttribute?p=l[v]*o.data.stride+o.offset:p=l[v]*h;for(let m=0;m<h;m++)d[g++]=c[p++]}return new Ei(d,h,u)}if(this.index===null)return We("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let n=new t,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);n.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],p=e(d,i);l.push(p)}n.morphAttributes[o]=l}n.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];n.addGroup(c.start,c.count,c.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let n=this.index;n!==null&&(e.data.index={type:n.array.constructor.name,array:Array.prototype.slice.call(n.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let p=c[u];h.push(p.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let n={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(n))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,p=u.length;d<p;d++)h.push(u[d].clone(n));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var $d=new z,Dy=new z,Ny=new $e,Ti=class{constructor(e=new z(1,0,0),n=0){this.isPlane=!0,this.normal=e,this.constant=n}set(e,n){return this.normal.copy(e),this.constant=n,this}setComponents(e,n,i,s){return this.normal.set(e,n,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,n){return this.normal.copy(e),this.constant=-n.dot(this.normal),this}setFromCoplanarPoints(e,n,i){let s=$d.subVectors(i,n).cross(Dy.subVectors(e,n)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,n){return n.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,n,i=!0){let s=e.delta($d),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?n.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:n.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let n=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return n<0&&i>0||i<0&&n>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,n){let i=n||Ny.getNormalMatrix(e),s=this.coplanarPoint($d).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Fy=0,Ks=class extends Xi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Fy++}),this.uuid=ll(),this.name="",this.type="Material",this.blending=Ua,this.side=sr,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=of,this.blendDst=lf,this.blendEquation=Dr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ze(0,0,0),this.blendAlpha=0,this.depthFunc=Ta,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=eg,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=wc,this.stencilZFail=wc,this.stencilZPass=wc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let n in e){let i=e[n];if(i===void 0){We(`Material: parameter '${n}' has value of undefined.`);continue}let s=this[n];if(s===void 0){We(`Material: '${n}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[n]=i}}toJSON(e){let n=e===void 0||typeof e=="string";n&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(n){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,n){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ze().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Ti().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=n[e.map]||null),e.matcap!==void 0&&(this.matcap=n[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=n[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=n[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=n[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Je().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=n[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=n[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=n[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=n[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=n[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=n[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=n[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=n[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=n[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=n[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=n[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=n[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=n[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=n[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Je().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=n[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=n[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=n[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=n[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=n[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=n[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=n[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=n[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let n=e.clippingPlanes,i=null;if(n!==null){let s=n.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=n[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var Ms=new z,Xd=new z,rc=new z,ac=new z,Bc=class{constructor(e=new z,n=new z(0,0,-1)){this.origin=e,this.direction=n}set(e,n){return this.origin.copy(e),this.direction.copy(n),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,n){return n.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ms)),this}closestPointToPoint(e,n){n.subVectors(e,this.origin);let i=n.dot(this.direction);return i<0?n.copy(this.origin):n.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let n=Ms.subVectors(e,this.origin).dot(this.direction);return n<0?this.origin.distanceToSquared(e):(Ms.copy(this.origin).addScaledVector(this.direction,n),Ms.distanceToSquared(e))}distanceSqToSegment(e,n,i,s){Xd.copy(e).add(n).multiplyScalar(.5),rc.copy(n).sub(e).normalize(),ac.copy(this.origin).sub(Xd);let r=e.distanceTo(n)*.5,a=-this.direction.dot(rc),o=ac.dot(this.direction),l=-ac.dot(rc),c=ac.lengthSq(),h=Math.abs(1-a*a),u,d,p,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){let v=1/h;u*=v,d*=v,p=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),p=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Xd).addScaledVector(rc,d),p}intersectSphere(e,n){if(e.radius<0)return null;Ms.subVectors(e.center,this.origin);let i=Ms.dot(this.direction),s=Ms.dot(Ms)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,n):this.at(o,n)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let n=e.normal.dot(this.direction);if(n===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/n;return i>=0?i:null}intersectPlane(e,n){let i=this.distanceToPlane(e);return i===null?null:this.at(i,n)}intersectsPlane(e){let n=e.distanceToPoint(this.origin);return n===0||e.normal.dot(this.direction)*n<0}intersectBox(e,n){let i,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(i=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,n)}intersectsBox(e){return this.intersectBox(e,Ms)!==null}intersectTriangle(e,n,i,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=e.x-a.x,d=e.y-a.y,p=e.z-a.z,g=n.x-a.x,v=n.y-a.y,f=n.z-a.z,m=i.x-a.x,M=i.y-a.y,E=i.z-a.z,w=Math.abs(l),A=Math.abs(c),S=Math.abs(h),_,b,L,T,N,P,I,U,G,$,V,K;if(w>=A&&w>=S?(L=l,P=u,G=g,K=m,l>=0?(_=c,b=h,T=d,N=p,I=v,U=f,$=M,V=E):(_=h,b=c,T=p,N=d,I=f,U=v,$=E,V=M)):A>=S?(L=c,P=d,G=v,K=M,c>=0?(_=h,b=l,T=p,N=u,I=f,U=g,$=E,V=m):(_=l,b=h,T=u,N=p,I=g,U=f,$=m,V=E)):(L=h,P=p,G=f,K=E,h>=0?(_=l,b=c,T=u,N=d,I=g,U=v,$=m,V=M):(_=c,b=l,T=d,N=u,I=v,U=g,$=M,V=m)),L===0)return null;let X=_/L,Q=b/L,xe=1/L,Me=T-X*P,nt=N-Q*P,J=I-X*G,ge=U-Q*G,Te=$-X*K,Oe=V-Q*K,_e=Te*ge-Oe*J,Ye=Me*Oe-nt*Te,$t=J*nt-ge*Me;if(s){if(_e<0||Ye<0||$t<0)return null}else if((_e<0||Ye<0||$t<0)&&(_e>0||Ye>0||$t>0))return null;let ke=_e+Ye+$t;if(ke===0)return null;let _t=xe*(_e*P+Ye*G+$t*K);return(ke>0?_t<0:_t>0)?null:this.at(_t/ke,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},cn=class extends Ks{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new bs,this.combine=th,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},d0=new Mt,Cr=new Bc,oc=new Zs,f0=new z,lc=new z,cc=new z,hc=new z,p0=new z,m0=new z,g0=new z,uc=new Je,dc=new Je,fc=new Je,qd=new bt,pc=new bt,_0=new z,mc=new z,it=class extends Mn{constructor(e=new Bn,n=new cn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=n,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,n){return super.copy(e,n),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let n=this.geometry.morphAttributes,i=Object.keys(n);if(i.length>0){let s=n[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,n){return this.getVertexAttribute("position",e,n)}getVertexAttribute(e,n,i){let s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;i.fromBufferAttribute(r,n);let l=this.morphTargetInfluences;if(a&&l){pc.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(qd.fromBufferAttribute(a[c],n),o?pc.addScaledVector(qd,u):pc.addScaledVector(qd.sub(i),u))}i.add(pc)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,n){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),oc.copy(i.boundingSphere),oc.applyMatrix4(r),Cr.copy(e.ray).recast(e.near),!(oc.containsPoint(Cr.origin)===!1&&(Cr.intersectSphere(oc,f0)===null||Cr.origin.distanceToSquared(f0)>(e.far-e.near)**2))&&(d0.copy(r).invert(),Cr.copy(e.ray).applyMatrix4(d0),!(i.boundingBox!==null&&Cr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,n,Cr)))}_computeIntersections(e,n,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=d.length;g<v;g++){let f=d[g],m=a[f.materialIndex],M=Math.max(f.start,p.start),E=Math.min(o.count,Math.min(f.start+f.count,p.start+p.count));for(let w=M,A=E;w<A;w+=3){let S=o.getX(w),_=o.getX(w+1),b=o.getX(w+2);s=gc(this,m,e,i,c,h,u,S,_,b),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=f.materialIndex,n.push(s))}}else{let g=Math.max(0,p.start),v=Math.min(o.count,p.start+p.count);for(let f=g,m=v;f<m;f+=3){let M=o.getX(f),E=o.getX(f+1),w=o.getX(f+2);s=gc(this,a,e,i,c,h,u,M,E,w),s&&(s.faceIndex=Math.floor(f/3),n.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=d.length;g<v;g++){let f=d[g],m=a[f.materialIndex],M=Math.max(f.start,p.start),E=Math.min(l.count,Math.min(f.start+f.count,p.start+p.count));for(let w=M,A=E;w<A;w+=3){let S=w,_=w+1,b=w+2;s=gc(this,m,e,i,c,h,u,S,_,b),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=f.materialIndex,n.push(s))}}else{let g=Math.max(0,p.start),v=Math.min(l.count,p.start+p.count);for(let f=g,m=v;f<m;f+=3){let M=f,E=f+1,w=f+2;s=gc(this,a,e,i,c,h,u,M,E,w),s&&(s.faceIndex=Math.floor(f/3),n.push(s))}}}};function Uy(t,e,n,i,s,r,a,o){let l;if(e.side===Cn?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===sr,o),l===null)return null;mc.copy(o),mc.applyMatrix4(t.matrixWorld);let c=n.ray.origin.distanceTo(mc);return c<n.near||c>n.far?null:{distance:c,point:mc.clone(),object:t}}function gc(t,e,n,i,s,r,a,o,l,c){t.getVertexAttribute("position",o,lc),t.getVertexAttribute("position",l,cc),t.getVertexAttribute("position",c,hc);let h=Uy(t,e,n,i,lc,cc,hc,_0);if(h){let u=new z;Oo.getBarycoord(_0,lc,cc,hc,u),s&&(t.getVertexAttribute("uv",o,uc),t.getVertexAttribute("uv",l,dc),t.getVertexAttribute("uv",c,fc),h.uv=new Je().addScaledVector(uc,u.x).addScaledVector(dc,u.y).addScaledVector(fc,u.z)),r&&(t.getVertexAttribute("uv1",o,uc),t.getVertexAttribute("uv1",l,dc),t.getVertexAttribute("uv1",c,fc),h.uv1=new Je().addScaledVector(uc,u.x).addScaledVector(dc,u.y).addScaledVector(fc,u.z)),a&&(t.getVertexAttribute("normal",o,p0),t.getVertexAttribute("normal",l,m0),t.getVertexAttribute("normal",c,g0),h.normal=new z().addScaledVector(p0,u.x).addScaledVector(m0,u.y).addScaledVector(g0,u.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new z,materialIndex:0};Oo.getNormal(lc,cc,hc,d.normal),h.face=d,h.barycoord=u}return h}var zo=class extends Rn{constructor(e=null,n=1,i=1,s,r,a,o,l,c=Ft,h=Ft,u,d){super(null,a,o,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:n,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Go=class extends Ei{constructor(e,n,i,s=1){super(e,n,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ya=new Mt,v0=new Mt,_c=[],x0=new Yi,Oy=new Mt,Ao=new it,Ro=new Zs,Vo=class extends it{constructor(e,n,i){super(e,n),this.isInstancedMesh=!0,this.instanceMatrix=new Go(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Oy)}computeBoundingBox(){let e=this.geometry,n=this.count;this.boundingBox===null&&(this.boundingBox=new Yi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<n;i++)this.getMatrixAt(i,ya),x0.copy(e.boundingBox).applyMatrix4(ya),this.boundingBox.union(x0)}computeBoundingSphere(){let e=this.geometry,n=this.count;this.boundingSphere===null&&(this.boundingSphere=new Zs),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<n;i++)this.getMatrixAt(i,ya),Ro.copy(e.boundingSphere).applyMatrix4(ya),this.boundingSphere.union(Ro)}copy(e,n){return super.copy(e,n),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,n){return this.instanceColor===null?n.setRGB(1,1,1):n.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,n){return n.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,n){let i=n.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,n){let i=this.matrixWorld,s=this.count;if(Ao.geometry=this.geometry,Ao.material=this.material,Ao.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ro.copy(this.boundingSphere),Ro.applyMatrix4(i),e.ray.intersectsSphere(Ro)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ya),v0.multiplyMatrices(i,ya),Ao.matrixWorld=v0,Ao.raycast(e,_c);for(let a=0,o=_c.length;a<o;a++){let l=_c[a];l.instanceId=r,l.object=this,n.push(l)}_c.length=0}}setColorAt(e,n){return this.instanceColor===null&&(this.instanceColor=new Go(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),n.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,n){return n.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,n){let i=n.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new zo(new Float32Array(s*this.count),s,this.count,ah,ei));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Ir=new Zs,By=new Je(.5,.5),vc=new z,Qs=class{constructor(e=new Ti,n=new Ti,i=new Ti,s=new Ti,r=new Ti,a=new Ti){this.planes=[e,n,i,s,r,a]}set(e,n,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(n),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let n=this.planes;for(let i=0;i<6;i++)n[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,n=ci,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],p=r[7],g=r[8],v=r[9],f=r[10],m=r[11],M=r[12],E=r[13],w=r[14],A=r[15];if(s[0].setComponents(c-a,p-h,m-g,A-M).normalize(),s[1].setComponents(c+a,p+h,m+g,A+M).normalize(),s[2].setComponents(c+o,p+u,m+v,A+E).normalize(),s[3].setComponents(c-o,p-u,m-v,A-E).normalize(),i)s[4].setComponents(l,d,f,w).normalize(),s[5].setComponents(c-l,p-d,m-f,A-w).normalize();else if(s[4].setComponents(c-l,p-d,m-f,A-w).normalize(),n===ci)s[5].setComponents(c+l,p+d,m+f,A+w).normalize();else if(n===Aa)s[5].setComponents(l,d,f,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+n);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ir.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let n=e.geometry;n.boundingSphere===null&&n.computeBoundingSphere(),Ir.copy(n.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ir)}intersectsSprite(e){Ir.center.set(0,0,0);let n=By.distanceTo(e.center);return Ir.radius=.7071067811865476+n,Ir.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ir)}intersectsSphere(e){let n=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(n[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let n=this.planes;for(let i=0;i<6;i++){let s=n[i];if(vc.x=s.normal.x>0?e.max.x:e.min.x,vc.y=s.normal.y>0?e.max.y:e.min.y,vc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(vc)<0)return!1}return!0}containsPoint(e){let n=this.planes;for(let i=0;i<6;i++)if(n[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},y0=new Mt,kc=class t{constructor(){this.coordinateSystem=ci,this._frustums=[],this._count=0}setFromArrayCamera(e){let n=e.cameras,i=this._frustums;for(let s=0;s<n.length;s++){let r=n[s];y0.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new Qs),i[s].setFromProjectionMatrix(y0,r.coordinateSystem,r.reversedDepth)}return this._count=n.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].intersectsBox(e))return!0;return!1}containsPoint(e){let n=this._frustums;for(let i=0;i<this._count;i++)if(n[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let n=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)n[s]===void 0&&(n[s]=new Qs),n[s].copy(i[s]);return this._count=e._count,this}clone(){return new t().copy(this)}};var Ho=class extends Rn{constructor(e=[],n=Es,i,s,r,a,o,l,c,h){super(e,n,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Wo=class extends Rn{constructor(e,n,i,s,r,a,o,l,c){super(e,n,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ws=class extends Rn{constructor(e,n,i=Ri,s,r,a,o=Ft,l=Ft,c,h=$i,u=1){if(h!==$i&&h!==Ki)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:n,depth:u};super(d,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ca(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let n=super.toJSON(e);return n.compareFunction=this.compareFunction,n}},$o=class extends ws{constructor(e,n=Ri,i=Es,s,r,a=Ft,o=Ft,l,c=$i){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,n,i,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Xo=class extends Rn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},kn=class t extends Bn{constructor(e=1,n=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:n,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,p=0;g("z","y","x",-1,-1,i,n,e,a,r,0),g("z","y","x",1,-1,i,n,-e,a,r,1),g("x","z","y",1,1,e,i,n,s,a,2),g("x","z","y",1,-1,e,i,-n,s,a,3),g("x","y","z",1,-1,e,n,i,s,r,4),g("x","y","z",-1,-1,e,n,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new gt(c,3)),this.setAttribute("normal",new gt(h,3)),this.setAttribute("uv",new gt(u,2));function g(v,f,m,M,E,w,A,S,_,b,L){let T=w/_,N=A/b,P=w/2,I=A/2,U=S/2,G=_+1,$=b+1,V=0,K=0,X=new z;for(let Q=0;Q<$;Q++){let xe=Q*N-I;for(let Me=0;Me<G;Me++){let nt=Me*T-P;X[v]=nt*M,X[f]=xe*E,X[m]=U,c.push(X.x,X.y,X.z),X[v]=0,X[f]=0,X[m]=S>0?1:-1,h.push(X.x,X.y,X.z),u.push(Me/_),u.push(1-Q/b),V+=1}}for(let Q=0;Q<b;Q++)for(let xe=0;xe<_;xe++){let Me=d+xe+G*Q,nt=d+xe+G*(Q+1),J=d+(xe+1)+G*(Q+1),ge=d+(xe+1)+G*Q;l.push(Me,nt,ge),l.push(nt,J,ge),K+=6}o.addGroup(p,K,L),p+=K,d+=V}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},er=class t extends Bn{constructor(e=1,n=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:n,capSegments:i,radialSegments:s,heightSegments:r},n=Math.max(0,n),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=n/2,u=Math.PI/2*e,d=n,p=2*u+d,g=i*2+r,v=s+1,f=new z,m=new z;for(let M=0;M<=g;M++){let E=0,w=0,A=0,S=0;if(M<=i){let L=M/i,T=L*Math.PI/2;w=-h-e*Math.cos(T),A=e*Math.sin(T),S=-e*Math.cos(T),E=L*u}else if(M<=i+r){let L=(M-i)/r;w=-h+L*n,A=e,S=0,E=u+L*d}else{let L=(M-i-r)/i,T=L*Math.PI/2;w=h+e*Math.sin(T),A=e*Math.cos(T),S=e*Math.sin(T),E=u+d+L*u}let _=Math.max(0,Math.min(1,E/p)),b=0;M===0?b=-.5/s:M===g&&(b=.5/s);for(let L=0;L<=s;L++){let T=L/s,N=T*Math.PI*2,P=Math.sin(N),I=Math.cos(N);m.x=-A*I,m.y=w,m.z=A*P,o.push(m.x,m.y,m.z),f.set(-A*I,S,A*P),f.normalize(),l.push(f.x,f.y,f.z),c.push(T+b,_)}if(M>0){let L=(M-1)*v;for(let T=0;T<s;T++){let N=L+T,P=L+T+1,I=M*v+T,U=M*v+T+1;a.push(N,P,I),a.push(P,U,I)}}}this.setIndex(a),this.setAttribute("position",new gt(o,3)),this.setAttribute("normal",new gt(l,3)),this.setAttribute("uv",new gt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Pa=class t extends Bn{constructor(e=1,n=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:n,thetaStart:i,thetaLength:s},n=Math.max(3,n);let r=[],a=[],o=[],l=[],c=new z,h=new Je;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=n;u++,d+=3){let p=i+u/n*s;c.x=e*Math.cos(p),c.y=e*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/e+1)/2,h.y=(a[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=n;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new gt(a,3)),this.setAttribute("normal",new gt(o,3)),this.setAttribute("uv",new gt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Ts=class t extends Bn{constructor(e=1,n=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:n,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],p=[],g=0,v=[],f=i/2,m=0;M(),a===!1&&(e>0&&E(!0),n>0&&E(!1)),this.setIndex(h),this.setAttribute("position",new gt(u,3)),this.setAttribute("normal",new gt(d,3)),this.setAttribute("uv",new gt(p,2));function M(){let w=new z,A=new z,S=0,_=(n-e)/i;for(let b=0;b<=r;b++){let L=[],T=b/r,N=T*(n-e)+e;for(let P=0;P<=s;P++){let I=P/s,U=I*l+o,G=Math.sin(U),$=Math.cos(U);A.x=N*G,A.y=-T*i+f,A.z=N*$,u.push(A.x,A.y,A.z),w.set(G,_,$).normalize(),d.push(w.x,w.y,w.z),p.push(I,1-T),L.push(g++)}v.push(L)}for(let b=0;b<s;b++)for(let L=0;L<r;L++){let T=v[L][b],N=v[L+1][b],P=v[L+1][b+1],I=v[L][b+1];(e>0||L!==0)&&(h.push(T,N,I),S+=3),(n>0||L!==r-1)&&(h.push(N,P,I),S+=3)}c.addGroup(m,S,0),m+=S}function E(w){let A=g,S=new Je,_=new z,b=0,L=w===!0?e:n,T=w===!0?1:-1;for(let P=1;P<=s;P++)u.push(0,f*T,0),d.push(0,T,0),p.push(.5,.5),g++;let N=g;for(let P=0;P<=s;P++){let U=P/s*l+o,G=Math.cos(U),$=Math.sin(U);_.x=L*$,_.y=f*T,_.z=L*G,u.push(_.x,_.y,_.z),d.push(0,T,0),S.x=G*.5+.5,S.y=$*.5*T+.5,p.push(S.x,S.y),g++}for(let P=0;P<s;P++){let I=A+P,U=N+P;w===!0?h.push(U,U+1,I):h.push(U+1,U,I),b+=3}c.addGroup(m,b,w===!0?1:2),m+=b}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var ji=class t extends Bn{constructor(e=1,n=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:n,widthSegments:i,heightSegments:s};let r=e/2,a=n/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,u=e/o,d=n/l,p=[],g=[],v=[],f=[];for(let m=0;m<h;m++){let M=m*d-a;for(let E=0;E<c;E++){let w=E*u-r;g.push(w,-M,0),v.push(0,0,1),f.push(E/o),f.push(1-m/l)}}for(let m=0;m<l;m++)for(let M=0;M<o;M++){let E=M+c*m,w=M+c*(m+1),A=M+1+c*(m+1),S=M+1+c*m;p.push(E,w,S),p.push(w,A,S)}this.setIndex(p),this.setAttribute("position",new gt(g,3)),this.setAttribute("normal",new gt(v,3)),this.setAttribute("uv",new gt(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.width,e.height,e.widthSegments,e.heightSegments)}},Pr=class t extends Bn{constructor(e=.5,n=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:n,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],h=[],u=e,d=(n-e)/s,p=new z,g=new Je;for(let v=0;v<=s;v++){for(let f=0;f<=i;f++){let m=r+f/i*a;p.x=u*Math.cos(m),p.y=u*Math.sin(m),l.push(p.x,p.y,p.z),c.push(0,0,1),g.x=(p.x/n+1)/2,g.y=(p.y/n+1)/2,h.push(g.x,g.y)}u+=d}for(let v=0;v<s;v++){let f=v*(i+1);for(let m=0;m<i;m++){let M=m+f,E=M,w=M+i+1,A=M+i+2,S=M+1;o.push(E,w,S),o.push(w,A,S)}}this.setIndex(o),this.setAttribute("position",new gt(l,3)),this.setAttribute("normal",new gt(c,3)),this.setAttribute("uv",new gt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var Ai=class t extends Bn{constructor(e=1,n=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:n,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},n=Math.max(3,Math.floor(n)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new z,d=new z,p=[],g=[],v=[],f=[];for(let m=0;m<=i;m++){let M=[],E=m/i,w=a+E*o,A=e*Math.cos(w),S=Math.sqrt(e*e-A*A),_=0;m===0&&a===0?_=.5/n:m===i&&l===Math.PI&&(_=-.5/n);for(let b=0;b<=n;b++){let L=b/n,T=s+L*r;u.x=-S*Math.cos(T),u.y=A,u.z=S*Math.sin(T),g.push(u.x,u.y,u.z),d.copy(u).normalize(),v.push(d.x,d.y,d.z),f.push(L+_,1-E),M.push(c++)}h.push(M)}for(let m=0;m<i;m++)for(let M=0;M<n;M++){let E=h[m][M+1],w=h[m][M],A=h[m+1][M],S=h[m+1][M+1];(m!==0||a>0)&&p.push(E,w,S),(m!==i-1||l<Math.PI)&&p.push(w,A,S)}this.setIndex(p),this.setAttribute("position",new gt(g,3)),this.setAttribute("normal",new gt(v,3)),this.setAttribute("uv",new gt(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var La=class t extends Bn{constructor(e=1,n=.4,i=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:n,radialSegments:i,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),s=Math.floor(s);let l=[],c=[],h=[],u=[],d=new z,p=new z,g=new z;for(let v=0;v<=i;v++){let f=a+v/i*o;for(let m=0;m<=s;m++){let M=m/s*r;p.x=(e+n*Math.cos(f))*Math.cos(M),p.y=(e+n*Math.cos(f))*Math.sin(M),p.z=n*Math.sin(f),c.push(p.x,p.y,p.z),d.x=e*Math.cos(M),d.y=e*Math.sin(M),g.subVectors(p,d).normalize(),h.push(g.x,g.y,g.z),u.push(m/s),u.push(v/i)}}for(let v=1;v<=i;v++)for(let f=1;f<=s;f++){let m=(s+1)*v+f-1,M=(s+1)*(v-1)+f-1,E=(s+1)*(v-1)+f,w=(s+1)*v+f;l.push(m,M,w),l.push(M,E,w)}this.setIndex(l),this.setAttribute("position",new gt(c,3)),this.setAttribute("normal",new gt(h,3)),this.setAttribute("uv",new gt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new t(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function Ur(t){let e={};for(let n in t){e[n]={};for(let i in t[n]){let s=t[n][i];if(M0(s))s.isRenderTargetTexture?(We("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[n][i]=null):e[n][i]=s.clone();else if(Array.isArray(s))if(M0(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[n][i]=r}else e[n][i]=s.slice();else e[n][i]=s}}return e}function Sn(t){let e={};for(let n=0;n<t.length;n++){let i=Ur(t[n]);for(let s in i)e[s]=i[s]}return e}function M0(t){return t&&(t.isColor||t.isMatrix3||t.isMatrix4||t.isVector2||t.isVector3||t.isVector4||t.isTexture||t.isQuaternion)}function ky(t){let e=[];for(let n=0;n<t.length;n++)e.push(t[n].clone());return e}function If(t){let e=t.getRenderTarget();return e===null?t.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:at.workingColorSpace}var dg={clone:Ur,merge:Sn},zy=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Gy=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ji=class extends Ks{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=zy,this.fragmentShader=Gy,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ur(e.uniforms),this.uniformsGroups=ky(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let n=super.toJSON(e);n.glslVersion=this.glslVersion,n.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?n.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?n.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?n.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?n.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?n.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?n.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?n.uniforms[s]={type:"m4",value:a.toArray()}:n.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(n.defines=this.defines),n.vertexShader=this.vertexShader,n.fragmentShader=this.fragmentShader,n.lights=this.lights,n.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(n.extensions=i),n}fromJSON(e,n){if(super.fromJSON(e,n),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=n[s.value]||null;break;case"c":this.uniforms[i].value=new Ze().setHex(s.value);break;case"v2":this.uniforms[i].value=new Je().fromArray(s.value);break;case"v3":this.uniforms[i].value=new z().fromArray(s.value);break;case"v4":this.uniforms[i].value=new bt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new $e().fromArray(s.value);break;case"m4":this.uniforms[i].value=new Mt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},zc=class extends Ji{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Da=class extends Ks{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=zh,this.normalScale=new Je(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new bs,this.combine=th,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Gc=class extends Ks{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=K0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Vc=class extends Ks{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ma(t,e){return!t||t.constructor===e?t:typeof e.BYTES_PER_ELEMENT=="number"?new e(t):Array.prototype.slice.call(t)}function xc(t){return t!==void 0&&t.inTangents!==void 0&&t.outTangents!==void 0}var tr=class{constructor(e,n,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new n.constructor(i),this.sampleValues=n,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let n=this.parameterPositions,i=this._cachedIndex,s=n[i],r=n[i-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=n.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=n[++i],e<s)break t}a=n.length;break n}if(!(e>=r)){let o=n[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=n[--i-1],e>=r)break t}a=i,i=0;break n}break e}for(;i<a;){let o=i+a>>>1;e<n[o]?a=o:i=o+1}if(s=n[i],r=n[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=n.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let n=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)n[a]=i[r+a];return n}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Hc=class extends tr{constructor(e,n,i,s){super(e,n,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Jd,endingEnd:Jd}}intervalChanged_(e,n,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Zd:r=e,o=2*n-i;break;case Kd:r=s.length-2,o=n+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Zd:a=e,l=2*i-n;break;case Kd:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=n}let c=(i-n)*.5,h=this.valueSize;this._weightPrev=c/(n-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,p=this._weightNext,g=(i-n)/(s-n),v=g*g,f=v*g,m=-d*f+2*d*v-d*g,M=(1+d)*f+(-1.5-2*d)*v+(-.5+d)*g+1,E=(-1-p)*f+(1.5+p)*v+.5*g,w=p*f-p*v;for(let A=0;A!==o;++A)r[A]=m*a[h+A]+M*a[c+A]+E*a[l+A]+w*a[u+A];return r}},Wc=class extends tr{constructor(e,n,i,s){super(e,n,i,s)}interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-n)/(s-n),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},$c=class extends tr{constructor(e,n,i,s){super(e,n,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Xc=class extends tr{interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let g=(i-n)/(s-n),v=1-g;for(let f=0;f!==o;++f)r[f]=a[c+f]*v+a[l+f]*g;return r}let d=o*2,p=e-1;for(let g=0;g!==o;++g){let v=a[c+g],f=a[l+g],m=p*d+g*2,M=u[m],E=u[m+1],w=e*d+g*2,A=h[w],S=h[w+1],_=Hy(i,n,M,A,s);r[g]=fg(_,v,E,S,f)}return r}};function fg(t,e,n,i,s){let r=1-t;return r*r*r*e+3*r*r*t*n+3*r*t*t*i+t*t*t*s}function Vy(t,e,n,i,s){let r=1-t;return 3*r*r*(n-e)+6*r*t*(i-n)+3*t*t*(s-i)}function Hy(t,e,n,i,s){let r=(t-e)/(s-e);for(let a=0;a<8;a++){let o=fg(r,e,n,i,s)-t;if(Math.abs(o)<1e-10)break;let l=Vy(r,e,n,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Qn=class{constructor(e,n,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(n===void 0||n.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ma(n,this.TimeBufferType),this.values=Ma(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let n=e.constructor,i;if(n.toJSON!==this.toJSON)i=n.toJSON(e);else{i={name:e.name,times:Ma(e.times,Array),values:Ma(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),xc(e.settings)&&(i.settings={inTangents:Ma(e.settings.inTangents,Array),outTangents:Ma(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new $c(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Wc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Hc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let n=new Xc(this.times,this.values,this.getValueSize(),e);return this.settings&&(n.inTangents=this.settings.inTangents,n.outTangents=this.settings.outTangents),n}setInterpolation(e){let n;switch(e){case Co:n=this.InterpolantFactoryMethodDiscrete;break;case Dc:n=this.InterpolantFactoryMethodLinear;break;case bc:n=this.InterpolantFactoryMethodSmooth;break;case jd:n=this.InterpolantFactoryMethodBezier;break}if(n===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return We("KeyframeTrack:",i),this}return this.createInterpolant=n,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Co;case this.InterpolantFactoryMethodLinear:return Dc;case this.InterpolantFactoryMethodSmooth:return bc;case this.InterpolantFactoryMethodBezier:return jd}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let n=this.times;for(let i=0,s=n.length;i!==s;++i)n[i]+=e;xc(this.settings)&&(S0(this.settings.inTangents,e),S0(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let n=this.times;for(let i=0,s=n.length;i!==s;++i)n[i]*=e;xc(this.settings)&&(b0(this.settings.inTangents,e),b0(this.settings.outTangents,e))}return this}trim(e,n){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>n;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,n=this.getValueSize();n-Math.floor(n)!==0&&(Ve("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(Ve("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){Ve("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){Ve("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&my(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){Ve("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),n=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===bc,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let u=o*i,d=u-i,p=u+i;for(let g=0;g!==i;++g){let v=n[u+g];if(v!==n[d+g]||v!==n[p+g]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*i,d=a*i;for(let p=0;p!==i;++p)n[d+p]=n[u+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)n[l+c]=n[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=n.slice(0,a*i)):(this.times=e,this.values=n),this}clone(){let e=this.times.slice(),n=this.values.slice(),i=this.constructor,s=new i(this.name,e,n);return s.createInterpolant=this.createInterpolant,xc(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function S0(t,e){for(let n=0,i=t.length;n!==i;n+=2)t[n]+=e}function b0(t,e){for(let n=0,i=t.length;n!==i;n+=2)t[n]*=e}Qn.prototype.ValueTypeName="";Qn.prototype.TimeBufferType=Float32Array;Qn.prototype.ValueBufferType=Float32Array;Qn.prototype.DefaultInterpolation=Dc;var nr=class extends Qn{constructor(e,n,i){super(e,n,i)}};nr.prototype.ValueTypeName="bool";nr.prototype.ValueBufferType=Array;nr.prototype.DefaultInterpolation=Co;nr.prototype.InterpolantFactoryMethodLinear=void 0;nr.prototype.InterpolantFactoryMethodSmooth=void 0;var qc=class extends Qn{constructor(e,n,i,s){super(e,n,i,s)}};qc.prototype.ValueTypeName="color";var Yc=class extends Qn{constructor(e,n,i,s){super(e,n,i,s)}};Yc.prototype.ValueTypeName="number";var jc=class extends tr{constructor(e,n,i,s){super(e,n,i,s)}interpolate_(e,n,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-n)/(s-n),c=e*o;for(let h=c+o;c!==h;c+=4)qi.slerpFlat(r,0,a,c-o,a,c,l);return r}},qo=class extends Qn{constructor(e,n,i,s){super(e,n,i,s)}InterpolantFactoryMethodLinear(e){return new jc(this.times,this.values,this.getValueSize(),e)}};qo.prototype.ValueTypeName="quaternion";qo.prototype.InterpolantFactoryMethodSmooth=void 0;var ir=class extends Qn{constructor(e,n,i){super(e,n,i)}};ir.prototype.ValueTypeName="string";ir.prototype.ValueBufferType=Array;ir.prototype.DefaultInterpolation=Co;ir.prototype.InterpolantFactoryMethodLinear=void 0;ir.prototype.InterpolantFactoryMethodSmooth=void 0;var Jc=class extends Qn{constructor(e,n,i,s){super(e,n,i,s)}};Jc.prototype.ValueTypeName="vector";var Zc=class{constructor(e,n,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=n,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let p=c[u],g=c[u+1];if(p.global&&(p.lastIndex=0),p.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},pg=new Zc,Kc=class{constructor(e){this.manager=e!==void 0?e:pg,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,n){let i=this;return new Promise(function(s,r){i.load(e,s,n,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Kc.DEFAULT_MATERIAL_NAME="__DEFAULT";var Yo=class extends Mn{static registerNode(e){this.prototype._lightNode=e}constructor(e,n=1){super(),this.isLight=!0,this.type="Light",this.color=new Ze(e),this.intensity=n}copy(e,n){return super.copy(e,n),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let n=super.toJSON(e);return n.object.color=this.color.getHex(),n.object.intensity=this.intensity,n}},jo=class extends Yo{constructor(e,n,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Mn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ze(n)}copy(e,n){return super.copy(e,n),this.groundColor.copy(e.groundColor),this}toJSON(e){let n=super.toJSON(e);return n.object.groundColor=this.groundColor.getHex(),n}},Yd=new Mt,w0=new z,T0=new z,Qc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Je(512,512),this.mapType=Gn,this.map=null,this.mapPass=null,this.matrix=new Mt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Qs,this._frameExtents=new Je(1,1),this._viewportCount=1,this._viewports=[new bt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let n=this.camera;w0.setFromMatrixPosition(e.matrixWorld),n.position.copy(w0),T0.setFromMatrixPosition(e.target.matrixWorld),n.lookAt(T0),n.updateMatrixWorld(),this._updateMatrix(n,this.matrix,this._frustum)}_updateMatrix(e,n,i,s){Yd.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Yd,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Aa||e.reversedDepth?n.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):n.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),n.multiply(Yd)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},yc=new z,Mc=new qi,Vi=new z,Jo=class extends Mn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Mt,this.projectionMatrix=new Mt,this.projectionMatrixInverse=new Mt,this.coordinateSystem=ci,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,n){return super.copy(e,n),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(yc,Mc,Vi),Vi.x===1&&Vi.y===1&&Vi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(yc,Mc,Vi.set(1,1,1)).invert()}updateWorldMatrix(e,n,i=!1){let s=super.updateWorldMatrix(e,n,i);return this.matrixWorld.decompose(yc,Mc,Vi),Vi.x===1&&Vi.y===1&&Vi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(yc,Mc,Vi.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Js=new z,E0=new Je,A0=new Je,En=class extends Jo{constructor(e=50,n=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=n,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,n){return super.copy(e,n),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let n=.5*this.getFilmHeight()/e;this.fov=Nc*2*Math.atan(n),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Td*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Nc*2*Math.atan(Math.tan(Td*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,n,i){Js.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Js.x,Js.y).multiplyScalar(-e/Js.z),Js.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Js.x,Js.y).multiplyScalar(-e/Js.z)}getViewSize(e,n){return this.getViewBounds(e,E0,A0),n.subVectors(A0,E0)}setViewOffset(e,n,i,s,r,a){this.aspect=e/n,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=n,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,n=e*Math.tan(Td*.5*this.fov)/this.zoom,i=2*n,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,n-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,n,n-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let n=super.toJSON(e);return n.object.fov=this.fov,n.object.zoom=this.zoom,n.object.near=this.near,n.object.far=this.far,n.object.focus=this.focus,n.object.aspect=this.aspect,this.view!==null&&(n.object.view=Object.assign({},this.view)),n.object.filmGauge=this.filmGauge,n.object.filmOffset=this.filmOffset,n}};var Zo=class extends Jo{constructor(e=-1,n=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=n,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,n){return super.copy(e,n),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,n,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=n,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),n=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+n,l=s-n;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let n=super.toJSON(e);return n.object.zoom=this.zoom,n.object.left=this.left,n.object.right=this.right,n.object.top=this.top,n.object.bottom=this.bottom,n.object.near=this.near,n.object.far=this.far,this.view!==null&&(n.object.view=Object.assign({},this.view)),n}},Qd=class extends Qc{constructor(){super(new Zo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ko=class extends Yo{constructor(e,n){super(e,n),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Mn.DEFAULT_UP),this.updateMatrix(),this.target=new Mn,this.shadow=new Qd}dispose(){super.dispose(),this.shadow.dispose()}copy(e,n){return super.copy(e,n),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let n=super.toJSON(e);return n.object.shadow=this.shadow.toJSON(),n.object.target=this.target.uuid,n}};var Sa=-90,ba=1,Na=class extends Mn{constructor(e,n,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new En(Sa,ba,e,n);s.layers=this.layers,this.add(s);let r=new En(Sa,ba,e,n);r.layers=this.layers,this.add(r);let a=new En(Sa,ba,e,n);a.layers=this.layers,this.add(a);let o=new En(Sa,ba,e,n);o.layers=this.layers,this.add(o);let l=new En(Sa,ba,e,n);l.layers=this.layers,this.add(l);let c=new En(Sa,ba,e,n);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,n=this.children.concat(),[i,s,r,a,o,l]=n;for(let c of n)this.remove(c);if(e===ci)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Aa)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of n)this.add(c),c.updateMatrixWorld()}update(e,n){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let f=!1;e.isWebGLRenderer===!0?f=e.state.buffers.depth.getReversed():f=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,r),e.setRenderTarget(i,1,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,a),e.setRenderTarget(i,2,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,o),e.setRenderTarget(i,3,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,l),e.setRenderTarget(i,4,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,c),i.texture.mipmapsAutoUpdate=v,e.setRenderTarget(i,5,s),f&&e.autoClear===!1&&e.clearDepth(),e.render(n,h),e.setRenderTarget(u,d,p),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},eh=class extends En{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Pf="\\[\\]\\.:\\/",Wy=new RegExp("["+Pf+"]","g"),Lf="[^"+Pf+"]",$y="[^"+Pf.replace("\\.","")+"]",Xy=/((?:WC+[\/:])*)/.source.replace("WC",Lf),qy=/(WCOD+)?/.source.replace("WCOD",$y),Yy=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Lf),jy=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Lf),Jy=new RegExp("^"+Xy+qy+Yy+jy+"$"),Zy=["material","materials","bones","map"],Sc=["__proto__","constructor","prototype"],ef=class{constructor(e,n,i){let s=i||Et.parseTrackName(n);this._targetGroup=e,this._bindings=e.subscribe_(n,s)}getValue(e,n){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,n)}setValue(e,n){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,n)}bind(){let e=this._bindings;for(let n=this._targetGroup.nCachedObjects_,i=e.length;n!==i;++n)e[n].bind()}unbind(){let e=this._bindings;for(let n=this._targetGroup.nCachedObjects_,i=e.length;n!==i;++n)e[n].unbind()}},Et=class t{constructor(e,n,i){this.path=n,this.parsedPath=i||t.parseTrackName(n),this.node=t.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,n,i){return e&&e.isAnimationObjectGroup?new t.Composite(e,n,i):new t(e,n,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Wy,"")}static parseTrackName(e){let n=Jy.exec(e);if(n===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:n[2],objectName:n[3],objectIndex:n[4],propertyName:n[5],propertyIndex:n[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);Zy.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,n){if(n===void 0||n===""||n==="."||n===-1||n===e.name||n===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(n);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===n||o.uuid===n)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,n){e[n]=this.targetObject[this.propertyName]}_getValue_array(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[n++]=i[s]}_getValue_arrayElement(e,n){e[n]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,n){this.resolvedProperty.toArray(e,n)}_setValue_direct(e,n){this.targetObject[this.propertyName]=e[n]}_setValue_direct_setNeedsUpdate(e,n){this.targetObject[this.propertyName]=e[n],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,n){this.targetObject[this.propertyName]=e[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[n++]}_setValue_array_setNeedsUpdate(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[n++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,n){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[n++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,n){this.resolvedProperty[this.propertyIndex]=e[n]}_setValue_arrayElement_setNeedsUpdate(e,n){this.resolvedProperty[this.propertyIndex]=e[n],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,n){this.resolvedProperty[this.propertyIndex]=e[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,n){this.resolvedProperty.fromArray(e,n)}_setValue_fromArray_setNeedsUpdate(e,n){this.resolvedProperty.fromArray(e,n),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,n){this.resolvedProperty.fromArray(e,n),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,n){this.bind(),this.getValue(e,n)}_setValue_unbound(e,n){this.bind(),this.setValue(e,n)}bind(){let e=this.node,n=this.parsedPath,i=n.objectName,s=n.propertyName,r=n.propertyIndex;if(e||(e=t.findNode(this.rootNode,n.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){We("PropertyBinding: No target node found for track: "+this.path+".");return}if(Sc.includes(i)||Sc.includes(n.objectIndex)||Sc.includes(s)||Sc.includes(r)){Ve("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let c=n.objectIndex;switch(i){case"materials":if(!e.material){Ve("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ve("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ve("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ve("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ve("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){Ve("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){Ve("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=n.nodeName;Ve("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Ve("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ve("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(a[r]===void 0){Ve("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Et.Composite=ef;Et.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Et.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Et.prototype.GetterByBindingType=[Et.prototype._getValue_direct,Et.prototype._getValue_array,Et.prototype._getValue_arrayElement,Et.prototype._getValue_toArray];Et.prototype.SetterByBindingTypeAndVersioning=[[Et.prototype._setValue_direct,Et.prototype._setValue_direct_setNeedsUpdate,Et.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Et.prototype._setValue_array,Et.prototype._setValue_array_setNeedsUpdate,Et.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Et.prototype._setValue_arrayElement,Et.prototype._setValue_arrayElement_setNeedsUpdate,Et.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Et.prototype._setValue_fromArray,Et.prototype._setValue_fromArray_setNeedsUpdate,Et.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var jE=new Float32Array(1);var tf=class{static{this.prototype.isMatrix2=!0}constructor(e,n,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,n,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,n=0){for(let i=0;i<4;i++)this.elements[i]=e[i+n];return this}set(e,n,i,s){let r=this.elements;return r[0]=e,r[2]=n,r[1]=i,r[3]=s,this}};function Df(t,e,n,i){let s=Ky(i);switch(n){case Sf:return t*e;case ah:return t*e/s.components*s.byteLength;case oh:return t*e/s.components*s.byteLength;case ar:return t*e*2/s.components*s.byteLength;case lh:return t*e*2/s.components*s.byteLength;case bf:return t*e*3/s.components*s.byteLength;case Ii:return t*e*4/s.components*s.byteLength;case ch:return t*e*4/s.components*s.byteLength;case nl:case il:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*8;case sl:case rl:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case uh:case fh:return Math.max(t,16)*Math.max(e,8)/4;case hh:case dh:return Math.max(t,8)*Math.max(e,8)/2;case ph:case mh:case _h:case vh:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*8;case gh:case al:case xh:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case yh:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case Mh:return Math.floor((t+4)/5)*Math.floor((e+3)/4)*16;case Sh:return Math.floor((t+4)/5)*Math.floor((e+4)/5)*16;case bh:return Math.floor((t+5)/6)*Math.floor((e+4)/5)*16;case wh:return Math.floor((t+5)/6)*Math.floor((e+5)/6)*16;case Th:return Math.floor((t+7)/8)*Math.floor((e+4)/5)*16;case Eh:return Math.floor((t+7)/8)*Math.floor((e+5)/6)*16;case Ah:return Math.floor((t+7)/8)*Math.floor((e+7)/8)*16;case Rh:return Math.floor((t+9)/10)*Math.floor((e+4)/5)*16;case Ch:return Math.floor((t+9)/10)*Math.floor((e+5)/6)*16;case Ih:return Math.floor((t+9)/10)*Math.floor((e+7)/8)*16;case Ph:return Math.floor((t+9)/10)*Math.floor((e+9)/10)*16;case Lh:return Math.floor((t+11)/12)*Math.floor((e+9)/10)*16;case Dh:return Math.floor((t+11)/12)*Math.floor((e+11)/12)*16;case Nh:case Fh:case Uh:return Math.ceil(t/4)*Math.ceil(e/4)*16;case Oh:case Bh:return Math.ceil(t/4)*Math.ceil(e/4)*8;case ol:case kh:return Math.ceil(t/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${n} format.`)}function Ky(t){switch(t){case Gn:case vf:return{byteLength:1,components:1};case Oa:case xf:case Ci:return{byteLength:2,components:1};case sh:case rh:return{byteLength:2,components:4};case Ri:case ih:case ei:return{byteLength:4,components:1};case yf:case Mf:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${t}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?We("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Ug(){let t=null,e=!1,n=null,i=null;function s(r,a){i=t.requestAnimationFrame(s),n(r,a)}return{start:function(){e!==!0&&n!==null&&t!==null&&(i=t.requestAnimationFrame(s),e=!0)},stop:function(){t!==null&&t.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){n=r},setContext:function(r){t=r}}}function e2(t){let e=new WeakMap;function n(l,c){let h=l.array,u=l.usage,d=h.byteLength,p=t.createBuffer();t.bindBuffer(c,p),t.bufferData(c,h,u),l.onUploadCallback();let g;if(h instanceof Float32Array)g=t.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)g=t.HALF_FLOAT;else if(h instanceof Uint16Array)g=t.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=t.SHORT;else if(h instanceof Uint32Array)g=t.UNSIGNED_INT;else if(h instanceof Int32Array)g=t.INT;else if(h instanceof Int8Array)g=t.BYTE;else if(h instanceof Uint8Array)g=t.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=t.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:p,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function i(l,c,h){let u=c.array,d=c.updateRanges;if(t.bindBuffer(h,l),d.length===0)t.bufferSubData(h,0,u);else{d.sort(s);let p=0;for(let g=1;g<d.length;g++){let v=d[p],f=d[g];f.start<=v.start+v.count+1?v.count=Math.max(v.count,f.start+f.count-v.start):(++p,d[p]=f)}d.length=p+1;for(let g=0,v=d.length;g<v;g++){let f=d[g];t.bufferSubData(h,f.start*u.BYTES_PER_ELEMENT,u,f.start,f.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=e.get(l);c&&(t.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=e.get(l);(!u||u.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=e.get(l);if(h===void 0)e.set(l,n(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var t2=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,n2=`#ifdef USE_ALPHAHASH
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
#endif`,i2=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,s2=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,r2=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,a2=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,o2=`#ifdef USE_AOMAP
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
#endif`,l2=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,c2=`#ifdef USE_BATCHING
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
#endif`,h2=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,u2=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,d2=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,f2=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,p2=`#ifdef USE_IRIDESCENCE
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
#endif`,m2=`#ifdef USE_BUMPMAP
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
#endif`,g2=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,_2=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,v2=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,x2=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,y2=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,M2=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,S2=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,b2=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,w2=`#define PI 3.141592653589793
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
} // validated`,T2=`vec3 transformedNormal = objectNormal;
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
#endif`,E2=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,A2=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,R2=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,C2=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,I2="gl_FragColor = linearToOutputTexel( gl_FragColor );",P2=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,L2=`#ifdef USE_ENVMAP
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
#endif`,D2=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,N2=`#ifdef USE_ENVMAP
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
#endif`,F2=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,U2=`#ifdef USE_ENVMAP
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
#endif`,O2=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,B2=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,k2=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,z2=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,G2=`#ifdef USE_GRADIENTMAP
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
}`,V2=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,H2=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,W2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,$2=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,X2=`#ifdef USE_ANISOTROPY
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
#endif`,q2=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Y2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,j2=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,J2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Z2=`PhysicalMaterial material;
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
#endif`,K2=`uniform sampler2D dfgLUT;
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
}`,Q2=`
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
#endif`,eM=`#if defined( RE_IndirectDiffuse )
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
#endif`,tM=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,nM=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,iM=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,sM=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,rM=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,aM=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,oM=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,lM=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,cM=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,hM=`#if defined( USE_POINTS_UV )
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
#endif`,uM=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,dM=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,fM=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,pM=`#if defined( USE_MORPHCOLORS )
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
#endif`,mM=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gM=`#ifdef USE_MORPHTARGETS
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
#endif`,_M=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,vM=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,xM=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,yM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,MM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,SM=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,bM=`#ifdef USE_NORMALMAP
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
#endif`,wM=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,TM=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,EM=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,AM=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,RM=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,CM=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,IM=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,PM=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,LM=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,DM=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,NM=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,FM=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,UM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,OM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,BM=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,kM=`float getShadowMask() {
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
}`,zM=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,GM=`#ifdef USE_SKINNING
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
#endif`,VM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,HM=`#ifdef USE_SKINNING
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
#endif`,WM=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,$M=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,XM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,qM=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,YM=`#ifdef USE_TRANSMISSION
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
#endif`,jM=`#ifdef USE_TRANSMISSION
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
#endif`,JM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ZM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,KM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,QM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,eS=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,tS=`uniform sampler2D t2D;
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
}`,nS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,iS=`uniform float backgroundBlurriness;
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
}`,sS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,rS=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,aS=`#include <common>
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
}`,oS=`#if DEPTH_PACKING == 3200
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
}`,lS=`#define DISTANCE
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
}`,cS=`#define DISTANCE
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
}`,hS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,uS=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dS=`uniform float scale;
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
}`,fS=`uniform vec3 diffuse;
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
}`,pS=`#include <common>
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
}`,mS=`uniform vec3 diffuse;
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
}`,gS=`#define LAMBERT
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
}`,_S=`#define LAMBERT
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
}`,vS=`#define MATCAP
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
}`,xS=`#define MATCAP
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
}`,yS=`#define NORMAL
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
}`,MS=`#define NORMAL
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
}`,SS=`#define PHONG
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
}`,bS=`#define PHONG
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
}`,wS=`#define STANDARD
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
}`,TS=`#define STANDARD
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
}`,ES=`#define TOON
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
}`,AS=`#define TOON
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
}`,RS=`uniform float size;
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
}`,CS=`uniform vec3 diffuse;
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
}`,IS=`#include <common>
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
}`,PS=`uniform vec3 color;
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
}`,LS=`uniform float rotation;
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
}`,DS=`uniform vec3 diffuse;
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
}`,Qe={alphahash_fragment:t2,alphahash_pars_fragment:n2,alphamap_fragment:i2,alphamap_pars_fragment:s2,alphatest_fragment:r2,alphatest_pars_fragment:a2,aomap_fragment:o2,aomap_pars_fragment:l2,batching_pars_vertex:c2,batching_vertex:h2,begin_vertex:u2,beginnormal_vertex:d2,bsdfs:f2,iridescence_fragment:p2,bumpmap_pars_fragment:m2,clipping_planes_fragment:g2,clipping_planes_pars_fragment:_2,clipping_planes_pars_vertex:v2,clipping_planes_vertex:x2,color_fragment:y2,color_pars_fragment:M2,color_pars_vertex:S2,color_vertex:b2,common:w2,defaultnormal_vertex:T2,displacementmap_pars_vertex:E2,displacementmap_vertex:A2,emissivemap_fragment:R2,emissivemap_pars_fragment:C2,colorspace_fragment:I2,colorspace_pars_fragment:P2,envmap_fragment:L2,envmap_common_pars_fragment:D2,envmap_pars_fragment:N2,envmap_pars_vertex:F2,envmap_physical_pars_fragment:X2,envmap_vertex:U2,fog_vertex:O2,fog_pars_vertex:B2,fog_fragment:k2,fog_pars_fragment:z2,gradientmap_pars_fragment:G2,lightmap_pars_fragment:V2,lights_lambert_fragment:H2,lights_lambert_pars_fragment:W2,lights_pars_begin:$2,lights_toon_fragment:q2,lights_toon_pars_fragment:Y2,lights_phong_fragment:j2,lights_phong_pars_fragment:J2,lights_physical_fragment:Z2,lights_physical_pars_fragment:K2,lights_fragment_begin:Q2,lights_fragment_maps:eM,lights_fragment_end:tM,lightprobes_pars_fragment:nM,logdepthbuf_fragment:iM,logdepthbuf_pars_fragment:sM,logdepthbuf_pars_vertex:rM,logdepthbuf_vertex:aM,map_fragment:oM,map_pars_fragment:lM,map_particle_fragment:cM,map_particle_pars_fragment:hM,metalnessmap_fragment:uM,metalnessmap_pars_fragment:dM,morphinstance_vertex:fM,morphcolor_vertex:pM,morphnormal_vertex:mM,morphtarget_pars_vertex:gM,morphtarget_vertex:_M,normal_fragment_begin:vM,normal_fragment_maps:xM,normal_pars_fragment:yM,normal_pars_vertex:MM,normal_vertex:SM,normalmap_pars_fragment:bM,clearcoat_normal_fragment_begin:wM,clearcoat_normal_fragment_maps:TM,clearcoat_pars_fragment:EM,iridescence_pars_fragment:AM,opaque_fragment:RM,packing:CM,premultiplied_alpha_fragment:IM,project_vertex:PM,dithering_fragment:LM,dithering_pars_fragment:DM,roughnessmap_fragment:NM,roughnessmap_pars_fragment:FM,shadowmap_pars_fragment:UM,shadowmap_pars_vertex:OM,shadowmap_vertex:BM,shadowmask_pars_fragment:kM,skinbase_vertex:zM,skinning_pars_vertex:GM,skinning_vertex:VM,skinnormal_vertex:HM,specularmap_fragment:WM,specularmap_pars_fragment:$M,tonemapping_fragment:XM,tonemapping_pars_fragment:qM,transmission_fragment:YM,transmission_pars_fragment:jM,uv_pars_fragment:JM,uv_pars_vertex:ZM,uv_vertex:KM,worldpos_vertex:QM,background_vert:eS,background_frag:tS,backgroundCube_vert:nS,backgroundCube_frag:iS,cube_vert:sS,cube_frag:rS,depth_vert:aS,depth_frag:oS,distance_vert:lS,distance_frag:cS,equirect_vert:hS,equirect_frag:uS,linedashed_vert:dS,linedashed_frag:fS,meshbasic_vert:pS,meshbasic_frag:mS,meshlambert_vert:gS,meshlambert_frag:_S,meshmatcap_vert:vS,meshmatcap_frag:xS,meshnormal_vert:yS,meshnormal_frag:MS,meshphong_vert:SS,meshphong_frag:bS,meshphysical_vert:wS,meshphysical_frag:TS,meshtoon_vert:ES,meshtoon_frag:AS,points_vert:RS,points_frag:CS,shadow_vert:IS,shadow_frag:PS,sprite_vert:LS,sprite_frag:DS},ul=class extends Kn{constructor(e=1,n={}){super(e,e,n),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Ho(s),this._setTextureOptions(n),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,n){this.texture.type=n.type,this.texture.colorSpace=n.colorSpace,this.texture.generateMipmaps=n.generateMipmaps,this.texture.minFilter=n.minFilter,this.texture.magFilter=n.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new kn(5,5,5),r=new Ji({name:"CubemapFromEquirect",uniforms:Ur(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Cn,blending:Lr});r.uniforms.tEquirect.value=n;let a=new it(s,r),o=n.minFilter;return n.minFilter===Nr&&(n.minFilter=An),new Na(1,10,this).update(e,a),n.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,n=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(n,i,s);e.setRenderTarget(r)}},Wh=class{constructor(e,n){this._renderer=e,this._name=n,this._cubeCamera=new Na(1,10,null),this._boxMesh=new it(new kn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,n){let i;return e.mapping===Es||e.mapping===rr?(this._cubemapMaterial===null&&(this._cubemapMaterial=gg(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=mg(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=e,this.render(n,0,i),n}render(e,n,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=n;let a=e.width>>n;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=gg(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=mg(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function $h(t,e,n){return new ul(t,{minFilter:Nr,generateMipmaps:e,type:Ci,colorSpace:Io,depthBuffer:n})}function ka(t,e,n){return new Ji({name:t,uniforms:e,vertexShader:Qe.cube_vert,fragmentShader:n,side:Cn,blending:Lr,depthTest:!1,depthWrite:!1})}function mg(t){return ka(t+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function gg(t){return ka(t+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var NS=256,_g=256,FS=512,Uf=class{constructor(e){this._cubeMapGenerator=new Wh(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,n,i=null){let s=n*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Gh(6/r),16),NS),o=Math.min(2*a,_g),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=$h(a,!1,!1),i.texture.minFilter=An);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=US());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let n=e.image,s=e.mapping===Es||e.mapping===rr?n[0].width||n[0].image.width:n.width/8,r=Math.min(Math.max(Gh(s),_g),FS);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=$h(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function US(){return ka("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var me={common:{diffuse:{value:new Ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new $e},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new $e}},envmap:{envMap:{value:null},envMapRotation:{value:new $e},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new $e}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new $e}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new $e},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new $e},normalScale:{value:new Je(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new $e},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new $e}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new $e}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new $e}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ze(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0},uvTransform:{value:new $e}},sprite:{diffuse:{value:new Ze(16777215)},opacity:{value:1},center:{value:new Je(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new $e},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0}}},es={basic:{uniforms:Sn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:Qe.meshbasic_vert,fragmentShader:Qe.meshbasic_frag},lambert:{uniforms:Sn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new Ze(0)},envMapIntensity:{value:1}}]),vertexShader:Qe.meshlambert_vert,fragmentShader:Qe.meshlambert_frag},phong:{uniforms:Sn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new Ze(0)},specular:{value:new Ze(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphong_vert,fragmentShader:Qe.meshphong_frag},standard:{uniforms:Sn([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new Ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag},toon:{uniforms:Sn([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new Ze(0)}}]),vertexShader:Qe.meshtoon_vert,fragmentShader:Qe.meshtoon_frag},matcap:{uniforms:Sn([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:Qe.meshmatcap_vert,fragmentShader:Qe.meshmatcap_frag},points:{uniforms:Sn([me.points,me.fog]),vertexShader:Qe.points_vert,fragmentShader:Qe.points_frag},dashed:{uniforms:Sn([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qe.linedashed_vert,fragmentShader:Qe.linedashed_frag},depth:{uniforms:Sn([me.common,me.displacementmap]),vertexShader:Qe.depth_vert,fragmentShader:Qe.depth_frag},normal:{uniforms:Sn([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:Qe.meshnormal_vert,fragmentShader:Qe.meshnormal_frag},sprite:{uniforms:Sn([me.sprite,me.fog]),vertexShader:Qe.sprite_vert,fragmentShader:Qe.sprite_frag},background:{uniforms:{uvTransform:{value:new $e},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qe.background_vert,fragmentShader:Qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new $e}},vertexShader:Qe.backgroundCube_vert,fragmentShader:Qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qe.cube_vert,fragmentShader:Qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qe.equirect_vert,fragmentShader:Qe.equirect_frag},distance:{uniforms:Sn([me.common,me.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qe.distance_vert,fragmentShader:Qe.distance_frag},shadow:{uniforms:Sn([me.lights,me.fog,{color:{value:new Ze(0)},opacity:{value:1}}]),vertexShader:Qe.shadow_vert,fragmentShader:Qe.shadow_frag}};es.physical={uniforms:Sn([es.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new $e},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new $e},clearcoatNormalScale:{value:new Je(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new $e},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new $e},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new $e},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new $e},sheen:{value:0},sheenColor:{value:new Ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new $e},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new $e},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new $e},transmissionSamplerSize:{value:new Je},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new $e},attenuationDistance:{value:0},attenuationColor:{value:new Ze(0)},specularColor:{value:new Ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new $e},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new $e},anisotropyVector:{value:new Je},anisotropyMap:{value:null},anisotropyMapTransform:{value:new $e}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag};var Vh={r:0,b:0,g:0},OS=new Mt,Og=new $e;Og.set(-1,0,0,0,1,0,0,0,1);function BS(t,e,n,i,s,r){let a=new Ze(0),o=s===!0?0:1,l,c,h=null,u=0,d=null,p=new WeakMap,g=null;function v(A){let S=A.isScene===!0?A.background:null;if(S&&S.isTexture){let _=S.mapping;(_===Es||_===rr||_===el||_===tl)&&A.backgroundBlurriness>0&&S.isPMREMTexture===!1?S=f(A):S=e.get(S)}return S}function f(A){let S=A.background,_=p.get(A);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},p.set(A,_));let b=A.backgroundBlurriness;if(_.texture!==S||_.version!==S.pmremVersion||_.blurriness!==b){let L=S.image;if(!(L&&(S.isCubeTexture===!0?L.length===6&&L.includes(void 0)===!1:L.height>0)))return null;g===null&&(g=new Uf(t)),_.renderTarget=g.fromTexture(S,b,_.renderTarget),_.texture!==S&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),S.addEventListener("dispose",_.onTextureDispose),_.texture=S),_.version=S.pmremVersion,_.blurriness=b}return _.renderTarget.texture}function m(A){let S=!1,_=v(A);_===null?E(a,o):_&&_.isColor&&(E(_,1),S=!0);let b=t.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(t.autoClear||S)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil))}function M(A,S){let _=v(S);_&&_.isCubeTexture?(c===void 0&&(c=new it(new kn(1,1,1),new Ji({name:"BackgroundCubeMaterial",uniforms:Ur(es.backgroundCube.uniforms),vertexShader:es.backgroundCube.vertexShader,fragmentShader:es.backgroundCube.fragmentShader,side:Cn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(b,L,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(OS.makeRotationFromEuler(S.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Og),c.material.toneMapped=at.getTransfer(_.colorSpace)!==mt,(h!==_||u!==_.version||d!==t.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,d=t.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new it(new ji(2,2),new Ji({name:"BackgroundMaterial",uniforms:Ur(es.background.uniforms),vertexShader:es.background.vertexShader,fragmentShader:es.background.fragmentShader,side:sr,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=at.getTransfer(_.colorSpace)!==mt,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||d!==t.toneMapping)&&(l.material.needsUpdate=!0,h=_,u=_.version,d=t.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function E(A,S){A.getRGB(Vh,If(t)),n.buffers.color.setClear(Vh.r,Vh.g,Vh.b,S,r)}function w(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),p=new WeakMap,g!==null&&(g.dispose(),g=null)}return{getClearColor:function(){return a},setClearColor:function(A,S=1){a.set(A),o=S,E(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(A){o=A,E(a,o)},render:m,addToRenderList:M,dispose:w}}function kS(t,e){let n=t.getParameter(t.MAX_VERTEX_ATTRIBS),i={},s=d(null),r=s,a=!1;function o(N,P,I,U,G){let $=!1,V=u(N,U,I,P);r!==V&&(r=V,c(r.object)),$=p(N,U,I,G),$&&g(N,U,I,G),G!==null&&e.update(G,t.ELEMENT_ARRAY_BUFFER),($||a)&&(a=!1,w(N,P,I,U),G!==null&&t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,e.get(G).buffer))}function l(){return t.createVertexArray()}function c(N){return t.bindVertexArray(N)}function h(N){return t.deleteVertexArray(N)}function u(N,P,I,U){let G=U.wireframe===!0,$=i[P.id];$===void 0&&($={},i[P.id]=$);let V=N.isInstancedMesh===!0?N.id:0,K=$[V];K===void 0&&(K={},$[V]=K);let X=K[I.id];X===void 0&&(X={},K[I.id]=X);let Q=X[G];return Q===void 0&&(Q=d(l()),X[G]=Q),Q}function d(N){let P=[],I=[],U=[];for(let G=0;G<n;G++)P[G]=0,I[G]=0,U[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:I,attributeDivisors:U,object:N,attributes:{},index:null}}function p(N,P,I,U){let G=r.attributes,$=P.attributes,V=0,K=I.getAttributes();for(let X in K)if(K[X].location>=0){let xe=G[X],Me=$[X];if(Me===void 0&&(X==="instanceMatrix"&&N.instanceMatrix&&(Me=N.instanceMatrix),X==="instanceColor"&&N.instanceColor&&(Me=N.instanceColor)),xe===void 0||xe.attribute!==Me||Me&&xe.data!==Me.data)return!0;V++}return r.attributesNum!==V||r.index!==U}function g(N,P,I,U){let G={},$=P.attributes,V=0,K=I.getAttributes();for(let X in K)if(K[X].location>=0){let xe=$[X];xe===void 0&&(X==="instanceMatrix"&&N.instanceMatrix&&(xe=N.instanceMatrix),X==="instanceColor"&&N.instanceColor&&(xe=N.instanceColor));let Me={};Me.attribute=xe,xe&&xe.data&&(Me.data=xe.data),G[X]=Me,V++}r.attributes=G,r.attributesNum=V,r.index=U}function v(){let N=r.newAttributes;for(let P=0,I=N.length;P<I;P++)N[P]=0}function f(N){m(N,0)}function m(N,P){let I=r.newAttributes,U=r.enabledAttributes,G=r.attributeDivisors;I[N]=1,U[N]===0&&(t.enableVertexAttribArray(N),U[N]=1),G[N]!==P&&(t.vertexAttribDivisor(N,P),G[N]=P)}function M(){let N=r.newAttributes,P=r.enabledAttributes;for(let I=0,U=P.length;I<U;I++)P[I]!==N[I]&&(t.disableVertexAttribArray(I),P[I]=0)}function E(N,P,I,U,G,$,V){V===!0?t.vertexAttribIPointer(N,P,I,G,$):t.vertexAttribPointer(N,P,I,U,G,$)}function w(N,P,I,U){v();let G=U.attributes,$=I.getAttributes(),V=P.defaultAttributeValues;for(let K in $){let X=$[K];if(X.location>=0){let Q=G[K];if(Q===void 0&&(K==="instanceMatrix"&&N.instanceMatrix&&(Q=N.instanceMatrix),K==="instanceColor"&&N.instanceColor&&(Q=N.instanceColor)),Q!==void 0){let xe=Q.normalized,Me=Q.itemSize,nt=e.get(Q);if(nt===void 0)continue;let J=nt.buffer,ge=nt.type,Te=nt.bytesPerElement,Oe=ge===t.INT||ge===t.UNSIGNED_INT||Q.gpuType===ih;if(Q.isInterleavedBufferAttribute){let _e=Q.data,Ye=_e.isInterleavedBuffer===!0?_e.stride:_e.itemSize,$t=Q.offset;if(_e.isInstancedInterleavedBuffer||_e.isInstancedBufferAttribute){for(let ke=0;ke<X.locationSize;ke++)m(X.location+ke,_e.meshPerAttribute);N.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=_e.meshPerAttribute*_e.count)}else for(let ke=0;ke<X.locationSize;ke++)f(X.location+ke);t.bindBuffer(t.ARRAY_BUFFER,J);for(let ke=0;ke<X.locationSize;ke++)E(X.location+ke,Me/X.locationSize,ge,xe,Ye*Te,($t+Me/X.locationSize*ke)*Te,Oe)}else{if(Q.isInstancedBufferAttribute){for(let _e=0;_e<X.locationSize;_e++)m(X.location+_e,Q.meshPerAttribute);N.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let _e=0;_e<X.locationSize;_e++)f(X.location+_e);t.bindBuffer(t.ARRAY_BUFFER,J);for(let _e=0;_e<X.locationSize;_e++)E(X.location+_e,Me/X.locationSize,ge,xe,Me*Te,Me/X.locationSize*_e*Te,Oe)}}else if(V!==void 0){let xe=V[K];if(xe!==void 0)switch(xe.length){case 2:t.vertexAttrib2fv(X.location,xe);break;case 3:t.vertexAttrib3fv(X.location,xe);break;case 4:t.vertexAttrib4fv(X.location,xe);break;default:t.vertexAttrib1fv(X.location,xe)}}}}M()}function A(){L();for(let N in i){let P=i[N];for(let I in P){let U=P[I];for(let G in U){let $=U[G];for(let V in $)h($[V].object),delete $[V];delete U[G]}}delete i[N]}}function S(N){if(i[N.id]===void 0)return;let P=i[N.id];for(let I in P){let U=P[I];for(let G in U){let $=U[G];for(let V in $)h($[V].object),delete $[V];delete U[G]}}delete i[N.id]}function _(N){for(let P in i){let I=i[P];for(let U in I){let G=I[U];if(G[N.id]===void 0)continue;let $=G[N.id];for(let V in $)h($[V].object),delete $[V];delete G[N.id]}}}function b(N){for(let P in i){let I=i[P],U=N.isInstancedMesh===!0?N.id:0,G=I[U];if(G!==void 0){for(let $ in G){let V=G[$];for(let K in V)h(V[K].object),delete V[K];delete G[$]}delete I[U],Object.keys(I).length===0&&delete i[P]}}}function L(){T(),a=!0,r!==s&&(r=s,c(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:L,resetDefaultState:T,dispose:A,releaseStatesOfGeometry:S,releaseStatesOfObject:b,releaseStatesOfProgram:_,initAttributes:v,enableAttribute:f,disableUnusedAttributes:M}}function zS(t,e,n){let i;function s(l){i=l}function r(l,c){t.drawArrays(i,l,c),n.update(c,i,1)}function a(l,c,h){h!==0&&(t.drawArraysInstanced(i,l,c,h),n.update(c,i,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let p=0;p<h;p++)d+=c[p];n.update(d,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function GS(t,e,n,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let _=e.get("EXT_texture_filter_anisotropic");s=t.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(_){return!(_!==Ii&&i.convert(_)!==t.getParameter(t.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let b=_===Ci&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==Gn&&_!==ei&&!b&&i.convert(_)!==t.getParameter(t.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(t.getShaderPrecisionFormat(t.VERTEX_SHADER,t.HIGH_FLOAT).precision>0&&t.getShaderPrecisionFormat(t.FRAGMENT_SHADER,t.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&t.getShaderPrecisionFormat(t.VERTEX_SHADER,t.MEDIUM_FLOAT).precision>0&&t.getShaderPrecisionFormat(t.FRAGMENT_SHADER,t.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=n.precision!==void 0?n.precision:"highp",h=l(c);h!==c&&(We("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=n.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=n.logarithmicDepthBuffer===!0&&u===!1;n.reversedDepthBuffer===!0&&u===!1&&We("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),n.logarithmicDepthBuffer===!0&&u===!0&&We("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let p=t.getParameter(t.MAX_TEXTURE_IMAGE_UNITS),g=t.getParameter(t.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=t.getParameter(t.MAX_TEXTURE_SIZE),f=t.getParameter(t.MAX_CUBE_MAP_TEXTURE_SIZE),m=t.getParameter(t.MAX_VERTEX_ATTRIBS),M=t.getParameter(t.MAX_VERTEX_UNIFORM_VECTORS),E=t.getParameter(t.MAX_VARYING_VECTORS),w=t.getParameter(t.MAX_FRAGMENT_UNIFORM_VECTORS),A=t.getParameter(t.MAX_SAMPLES),S=t.getParameter(t.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:p,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:f,maxAttributes:m,maxVertexUniforms:M,maxVaryings:E,maxFragmentUniforms:w,maxSamples:A,samples:S}}function VS(t){let e=this,n=null,i=0,s=!1,r=!1,a=new Ti,o=new $e,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let p=u.length!==0||d||i!==0||s;return s=d,i=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){n=h(u,d,0)},this.setState=function(u,d,p){let g=u.clippingPlanes,v=u.clipIntersection,f=u.clipShadows,m=t.get(u);if(!s||g===null||g.length===0||r&&!f)r?h(null):c();else{let M=r?0:i,E=M*4,w=m.clippingState||null;l.value=w,w=h(g,d,E,p);for(let A=0;A!==E;++A)w[A]=n[A];m.clippingState=w,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==n&&(l.value=n,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,d,p,g){let v=u!==null?u.length:0,f=null;if(v!==0){if(f=l.value,g!==!0||f===null){let m=p+v*4,M=d.matrixWorldInverse;o.getNormalMatrix(M),(f===null||f.length<m)&&(f=new Float32Array(m));for(let E=0,w=p;E!==v;++E,w+=4)a.copy(u[E]).applyMatrix4(M,o),a.normal.toArray(f,w),f[w+3]=a.constant}l.value=f,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,f}}var vg=256,HS=3,WS=20,Bg=256,kg=16,$S=3,XS=new z,qS=new Ze,Xh=class t{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Wh(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,n=0,i=.1,s=100,r={}){let{size:a=256,position:o=XS}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);n>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,p=l.autoClearDepth,g=l.autoClearStencil,v=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(e.background=l.getClearColor(qS));let f=new Na(i,s,h);return f.position.copy(o),f.update(l,e),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=p,l.autoClearStencil=g,e.background=v,n>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,n)),this._applyPMREM(c),c}fromEquirectangular(e,n=null){return this._fromTexture(e,n)}fromCubemap(e,n=null){return this._fromTexture(e,n)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,n){return n>0?1-Math.sqrt(1-e/n):0}_setSize(e){this._cubeSize=Math.max(vg,Gh(e))}_fromTexture(e,n){e.mapping===Es||e.mapping===rr?this._setSize(e.image.length===0?vg:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=n||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,n=$h(e,!1,!1),i=Math.log2(e)-HS;for(let s=0;s<=i;s++)n.texture.mipmaps.push({width:e>>s,height:e>>s});return n.texture.name="PMREM",n.texture.isPMREMTexture=!0,n}_getSourceTarget(e=!1){let n=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==n||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=$h(n,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=YS(),this._integrationMaterial=jS());let n=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(n/kg);for(let a=0;a<=i;a++){let o=t.lodToRoughness(a,i);if(a>i-$S)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(n)+.5*Math.log2(6/(Bg*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,n){this._blurMaterial===null&&(this._blurMaterial=JS());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(n,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,i),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,i)}};function YS(){return ka("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Bg}u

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
	`)}function jS(){return ka("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:kg}},`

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
	`)}function JS(){return ka("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${WS}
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
	`)}function ZS(t){let e=new WeakMap,n=new WeakMap,i=null;function s(d,p=!1){return d==null?null:p?a(d):r(d)}function r(d){if(d&&d.isTexture){let p=d.mapping;if(p===el||p===tl)if(e.has(d)){let g=e.get(d).texture;return o(g,d.mapping)}else{let g=d.image;if(g&&g.height>0){let v=new ul(g.height);return v.fromEquirectangularTexture(t,d),e.set(d,v),d.addEventListener("dispose",c),o(v.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let p=d.mapping,g=p===el||p===tl,v=p===Es||p===rr;if(g||v){let f=n.get(d),m=f!==void 0?f.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return i===null&&(i=new Xh(t)),f=g?i.fromEquirectangular(d,f):i.fromCubemap(d,f),f.texture.pmremVersion=d.pmremVersion,n.set(d,f),f.texture;if(f!==void 0)return f.texture;{let M=d.image;return g&&M&&M.height>0||v&&M&&l(M)?(i===null&&(i=new Xh(t)),f=g?i.fromEquirectangular(d):i.fromCubemap(d),f.texture.pmremVersion=d.pmremVersion,n.set(d,f),d.addEventListener("dispose",h),f.texture):null}}}return d}function o(d,p){return p===el?d.mapping=Es:p===tl&&(d.mapping=rr),d}function l(d){let p=0,g=6;for(let v=0;v<g;v++)d[v]!==void 0&&p++;return p===g}function c(d){let p=d.target;p.removeEventListener("dispose",c);let g=e.get(p);g!==void 0&&(e.delete(p),g.dispose())}function h(d){let p=d.target;p.removeEventListener("dispose",h);let g=n.get(p);g!==void 0&&(n.delete(p),g.dispose())}function u(){e=new WeakMap,n=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:u}}function KS(t){let e={};function n(i){if(e[i]!==void 0)return e[i];let s=t.getExtension(i);return e[i]=s,s}return{has:function(i){return n(i)!==null},init:function(){n("EXT_color_buffer_float"),n("WEBGL_clip_cull_distance"),n("OES_texture_float_linear"),n("EXT_color_buffer_half_float"),n("WEBGL_multisampled_render_to_texture"),n("WEBGL_render_shared_exponent")},get:function(i){let s=n(i);return s===null&&Wi("WebGLRenderer: "+i+" extension not supported."),s}}}function QS(t,e,n,i){let s={},r=new WeakMap,a=new FinalizationRegistry(g=>delete s[g]);function o(g){l(g.target)}function l(g){g.index!==null&&e.remove(g.index);for(let f in g.attributes)e.remove(g.attributes[f]);g.removeEventListener("dispose",o),delete s[g.id],a.unregister(g);let v=r.get(g);v&&(e.remove(v),r.delete(g)),i.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,n.memory.geometries--}function c(g,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),n.memory.geometries++),v}function h(g){let v=g.attributes;for(let f in v)e.update(v[f],t.ARRAY_BUFFER)}function u(g){let v=g.index,f=g.attributes.position,m=0;if(f===void 0)return;let M=v!==null?v.count:f.count-1,E=f.count>=65535?ko:Bo,w=new E(Math.ceil(M/3)*6,1),A=w.array;if(v!==null){let _=v.array;m=v.version;for(let b=0,L=0;b<M;b+=3){let T=_[b+0],N=_[b+1],P=_[b+2];A[L++]=T,A[L++]=N,A[L++]=N,A[L++]=P,A[L++]=P,A[L++]=T}}else{m=f.version;for(let _=0,b=0;_<M;_+=3){let L=_+0,T=_+1,N=_+2;A[b++]=L,A[b++]=T,A[b++]=T,A[b++]=N,A[b++]=N,A[b++]=L}}w.version=m;let S=r.get(g);S&&e.remove(S),r.set(g,w)}function d(g){let v=r.get(g);if(v){let f=g.index;f!==null&&v.version<f.version&&u(g)}else u(g);return r.get(g)}function p(){for(let g in s){let v=s[g].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:d,dispose:p}}function eb(t,e,n){let i;function s(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){t.drawElements(i,d,r,u*a),n.update(d,i,1)}function c(u,d,p){p!==0&&(t.drawElementsInstanced(i,d,r,u*a,p),n.update(d,i,p))}function h(u,d,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,p);let v=0;for(let f=0;f<p;f++)v+=d[f];n.update(v,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function tb(t){let e={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(n.calls++,a){case t.TRIANGLES:n.triangles+=o*(r/3);break;case t.LINES:n.lines+=o*(r/2);break;case t.LINE_STRIP:n.lines+=o*(r-1);break;case t.LINE_LOOP:n.lines+=o*r;break;case t.POINTS:n.points+=o*r;break;default:Ve("WebGLInfo: Unknown draw mode:",a);break}}function s(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:e,render:n,programs:null,autoReset:!0,reset:s,update:i}}function nb(t,e,n){let i=new WeakMap,s=new bt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(o);if(d===void 0||d.count!==u){let L=function(){_.dispose(),i.delete(o),o.removeEventListener("dispose",L)};d!==void 0&&d.texture.dispose();let p=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,f=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],M=o.morphAttributes.color||[],E=0;p===!0&&(E=1),g===!0&&(E=2),v===!0&&(E=3);let w=o.attributes.position.count*E,A=1;w>e.maxTextureSize&&(A=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);let S=new Float32Array(w*A*4*u),_=new Do(S,w,A,u);_.type=ei,_.needsUpdate=!0;let b=E*4;for(let T=0;T<u;T++){let N=f[T],P=m[T],I=M[T],U=w*A*4*T;for(let G=0;G<N.count;G++){let $=G*b;p===!0&&(s.fromBufferAttribute(N,G),S[U+$+0]=s.x,S[U+$+1]=s.y,S[U+$+2]=s.z,S[U+$+3]=0),g===!0&&(s.fromBufferAttribute(P,G),S[U+$+4]=s.x,S[U+$+5]=s.y,S[U+$+6]=s.z,S[U+$+7]=0),v===!0&&(s.fromBufferAttribute(I,G),S[U+$+8]=s.x,S[U+$+9]=s.y,S[U+$+10]=s.z,S[U+$+11]=I.itemSize===4?s.w:1)}}d={count:u,texture:_,size:new Je(w,A)},i.set(o,d),o.addEventListener("dispose",L)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(t,"morphTexture",a.morphTexture,n);else{let p=0;for(let v=0;v<c.length;v++)p+=c[v];let g=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(t,"morphTargetBaseInfluence",g),l.getUniforms().setValue(t,"morphTargetInfluences",c)}l.getUniforms().setValue(t,"morphTargetsTexture",d.texture,n),l.getUniforms().setValue(t,"morphTargetsTextureSize",d.size)}return{update:r}}function ib(t,e,n,i,s){let r=new WeakMap;function a(c){let h=s.render.frame,u=c.geometry,d=e.get(c,u);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(n.update(c.instanceMatrix,t.ARRAY_BUFFER),c.instanceColor!==null&&n.update(c.instanceColor,t.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let p=c.skeleton;r.get(p)!==h&&(p.update(),r.set(p,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),n.remove(h.instanceMatrix),h.instanceColor!==null&&n.remove(h.instanceColor)}return{update:a,dispose:o}}var sb={[cf]:"LINEAR_TONE_MAPPING",[hf]:"REINHARD_TONE_MAPPING",[uf]:"CINEON_TONE_MAPPING",[df]:"ACES_FILMIC_TONE_MAPPING",[pf]:"AGX_TONE_MAPPING",[mf]:"NEUTRAL_TONE_MAPPING",[ff]:"CUSTOM_TONE_MAPPING"};function rb(t,e,n,i,s,r){let a=new Kn(e,n,{type:t,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Bn;h.setAttribute("position",new gt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new gt([0,2,0,0,2,0],2));let u=new zc({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new it(h,u),p=new Zo(-1,1,1,-1,0,1),g=null,v=null,f=!1,m,M=null,E=[],w=!1,A=performance.now();this.setSize=function(S,_){a.setSize(S,_),o!==null&&o.setSize(S,_),l!==null&&l.setSize(S,_);for(let b=0;b<E.length;b++){let L=E[b];L.setSize&&L.setSize(S,_)}},this.setEffects=function(S){E=S,w=E.length>0&&E[0].isRenderPass===!0;let _=a.width,b=a.height;E.length>0&&o===null&&(o=new Kn(_,b,{type:Ci,depthBuffer:!1,stencilBuffer:!1}),l=new Kn(_,b,{type:Ci,depthBuffer:!1,stencilBuffer:!1}));let L=s===!0&&E.some(T=>T.needsDepthTexture===!0);L!==(a.depthTexture!==null)&&(L===!0&&c===null&&(c=new ws(_,b),r===!0&&(c.format=Ki,c.type=Fr)),a.dispose(),a.depthTexture=L?c:null,a.resolveDepthBuffer=L,a.storeMultisampledDepthBuffer=L);for(let T=0;T<E.length;T++){let N=E[T];N.setSize&&N.setSize(_,b),L&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(c)}},this.begin=function(S,_){if(f||S.toneMapping===Zi&&E.length===0)return!1;if(M=_,_!==null){let b=_.width,L=_.height;(a.width!==b||a.height!==L)&&this.setSize(b,L)}return w===!1&&S.setRenderTarget(a),m=S.toneMapping,S.toneMapping=Zi,!0},this.hasRenderPass=function(){return w},this.end=function(S){S.toneMapping=m,f=!0;let _=performance.now(),b=(_-A)/1e3;A=_;let L=a,T=o;for(let N=0;N<E.length;N++){let P=E[N];P.enabled!==!1&&(P.render(S,T,L,b),P.needsSwap!==!1&&(L=T,T=T===o?l:o))}if(g!==S.outputColorSpace||v!==S.toneMapping){g=S.outputColorSpace,v=S.toneMapping,u.defines={},at.getTransfer(g)===mt&&(u.defines.SRGB_TRANSFER="");let N=sb[v];N&&(u.defines[N]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=L.texture,S.setRenderTarget(M),S.render(d,p),M=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var zg=new Rn,Gg=new ws(1,1),Vg=new $o(1),Hg=new Do,Wg=new Oc,$g=new Ho,xg=[],yg=[],Mg=new Float32Array(16),Sg=new Float32Array(9),bg=new Float32Array(4);function za(t,e,n){let i=t[0];if(i<=0||i>0)return t;let s=e*n,r=xg[s];if(r===void 0&&(r=new Float32Array(s),xg[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=n,t[a].toArray(r,o)}return r}function tn(t,e){if(t.length!==e.length)return!1;for(let n=0,i=t.length;n<i;n++)if(t[n]!==e[n])return!1;return!0}function nn(t,e){for(let n=0,i=e.length;n<i;n++)t[n]=e[n]}function Yh(t,e){let n=yg[e];n===void 0&&(n=new Int32Array(e),yg[e]=n);for(let i=0;i!==e;++i)n[i]=t.allocateTextureUnit();return n}function ab(t,e){let n=this.cache;n[0]!==e&&(t.uniform1f(this.addr,e),n[0]=e)}function ob(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y)&&(t.uniform2f(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y);else{if(tn(n,e))return;t.uniform2fv(this.addr,e),nn(n,e)}}function lb(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)&&(t.uniform3f(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z);else if(e.r!==void 0)(n[0]!==e.r||n[1]!==e.g||n[2]!==e.b)&&(t.uniform3f(this.addr,e.r,e.g,e.b),n[0]=e.r,n[1]=e.g,n[2]=e.b);else{if(tn(n,e))return;t.uniform3fv(this.addr,e),nn(n,e)}}function cb(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)&&(t.uniform4f(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w);else{if(tn(n,e))return;t.uniform4fv(this.addr,e),nn(n,e)}}function hb(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(tn(n,e))return;t.uniformMatrix2fv(this.addr,!1,e),nn(n,e)}else{if(tn(n,i))return;bg.set(i),t.uniformMatrix2fv(this.addr,!1,bg),nn(n,i)}}function ub(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(tn(n,e))return;t.uniformMatrix3fv(this.addr,!1,e),nn(n,e)}else{if(tn(n,i))return;Sg.set(i),t.uniformMatrix3fv(this.addr,!1,Sg),nn(n,i)}}function db(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(tn(n,e))return;t.uniformMatrix4fv(this.addr,!1,e),nn(n,e)}else{if(tn(n,i))return;Mg.set(i),t.uniformMatrix4fv(this.addr,!1,Mg),nn(n,i)}}function fb(t,e){let n=this.cache;e=Number(e),n[0]!==e&&(t.uniform1i(this.addr,e),n[0]=e)}function pb(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y)&&(t.uniform2i(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y);else{if(tn(n,e))return;t.uniform2iv(this.addr,e),nn(n,e)}}function mb(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)&&(t.uniform3i(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z);else{if(tn(n,e))return;t.uniform3iv(this.addr,e),nn(n,e)}}function gb(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)&&(t.uniform4i(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w);else{if(tn(n,e))return;t.uniform4iv(this.addr,e),nn(n,e)}}function _b(t,e){let n=this.cache;n[0]!==e&&(t.uniform1ui(this.addr,e),n[0]=e)}function vb(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y)&&(t.uniform2ui(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y);else{if(tn(n,e))return;t.uniform2uiv(this.addr,e),nn(n,e)}}function xb(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)&&(t.uniform3ui(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z);else{if(tn(n,e))return;t.uniform3uiv(this.addr,e),nn(n,e)}}function yb(t,e){let n=this.cache;if(e.x!==void 0)(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)&&(t.uniform4ui(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w);else{if(tn(n,e))return;t.uniform4uiv(this.addr,e),nn(n,e)}}function jh(t){return t.version===0&&(t.compareFunction=Ef,t.needsUpdate=!0),t}function Mb(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s);let r;this.type===t.SAMPLER_2D_SHADOW?r=jh(Gg):r=zg,n.setTexture2D(e||r,s)}function Sb(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s),n.setTexture3D(e||Wg,s)}function bb(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s);let r;this.type===t.SAMPLER_CUBE_SHADOW?r=jh(Vg):r=$g,n.setTextureCube(e||r,s)}function wb(t,e,n){let i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(t.uniform1i(this.addr,s),i[0]=s),n.setTexture2DArray(e||Hg,s)}function Tb(t){switch(t){case 5126:return ab;case 35664:return ob;case 35665:return lb;case 35666:return cb;case 35674:return hb;case 35675:return ub;case 35676:return db;case 5124:case 35670:return fb;case 35667:case 35671:return pb;case 35668:case 35672:return mb;case 35669:case 35673:return gb;case 5125:return _b;case 36294:return vb;case 36295:return xb;case 36296:return yb;case 35678:case 36198:case 36298:case 36306:case 35682:return Mb;case 35679:case 36299:case 36307:return Sb;case 35680:case 36300:case 36308:case 36293:return bb;case 36289:case 36303:case 36311:case 36292:return wb}}function Eb(t,e){t.uniform1fv(this.addr,e)}function Ab(t,e){let n=za(e,this.size,2);t.uniform2fv(this.addr,n)}function Rb(t,e){let n=za(e,this.size,3);t.uniform3fv(this.addr,n)}function Cb(t,e){let n=za(e,this.size,4);t.uniform4fv(this.addr,n)}function Ib(t,e){let n=za(e,this.size,4);t.uniformMatrix2fv(this.addr,!1,n)}function Pb(t,e){let n=za(e,this.size,9);t.uniformMatrix3fv(this.addr,!1,n)}function Lb(t,e){let n=za(e,this.size,16);t.uniformMatrix4fv(this.addr,!1,n)}function Db(t,e){t.uniform1iv(this.addr,e)}function Nb(t,e){t.uniform2iv(this.addr,e)}function Fb(t,e){t.uniform3iv(this.addr,e)}function Ub(t,e){t.uniform4iv(this.addr,e)}function Ob(t,e){t.uniform1uiv(this.addr,e)}function Bb(t,e){t.uniform2uiv(this.addr,e)}function kb(t,e){t.uniform3uiv(this.addr,e)}function zb(t,e){t.uniform4uiv(this.addr,e)}function Gb(t,e,n){let i=this.cache,s=e.length,r=Yh(n,s);tn(i,r)||(t.uniform1iv(this.addr,r),nn(i,r));let a;this.type===t.SAMPLER_2D_SHADOW?a=jh(Gg):a=zg;for(let o=0;o!==s;++o)n.setTexture2D(e[o]||a,r[o])}function Vb(t,e,n){let i=this.cache,s=e.length,r=Yh(n,s);tn(i,r)||(t.uniform1iv(this.addr,r),nn(i,r));for(let a=0;a!==s;++a)n.setTexture3D(e[a]||Wg,r[a])}function Hb(t,e,n){let i=this.cache,s=e.length,r=Yh(n,s);tn(i,r)||(t.uniform1iv(this.addr,r),nn(i,r));let a;this.type===t.SAMPLER_CUBE_SHADOW?a=jh(Vg):a=$g;for(let o=0;o!==s;++o)n.setTextureCube(e[o]||a,r[o])}function Wb(t,e,n){let i=this.cache,s=e.length,r=Yh(n,s);tn(i,r)||(t.uniform1iv(this.addr,r),nn(i,r));for(let a=0;a!==s;++a)n.setTexture2DArray(e[a]||Hg,r[a])}function $b(t){switch(t){case 5126:return Eb;case 35664:return Ab;case 35665:return Rb;case 35666:return Cb;case 35674:return Ib;case 35675:return Pb;case 35676:return Lb;case 5124:case 35670:return Db;case 35667:case 35671:return Nb;case 35668:case 35672:return Fb;case 35669:case 35673:return Ub;case 5125:return Ob;case 36294:return Bb;case 36295:return kb;case 36296:return zb;case 35678:case 36198:case 36298:case 36306:case 35682:return Gb;case 35679:case 36299:case 36307:return Vb;case 35680:case 36300:case 36308:case 36293:return Hb;case 36289:case 36303:case 36311:case 36292:return Wb}}var Of=class{constructor(e,n,i){this.id=e,this.addr=i,this.cache=[],this.type=n.type,this.setValue=Tb(n.type)}},Bf=class{constructor(e,n,i){this.id=e,this.addr=i,this.cache=[],this.type=n.type,this.size=n.size,this.setValue=$b(n.type)}},kf=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,n,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,n[o.id],i)}}},Nf=/(\w+)(\])?(\[|\.)?/g;function wg(t,e){t.seq.push(e),t.map[e.id]=e}function Xb(t,e,n){let i=t.name,s=i.length;for(Nf.lastIndex=0;;){let r=Nf.exec(i),a=Nf.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){wg(n,c===void 0?new Of(o,t,e):new Bf(o,t,e));break}else{let u=n.map[o];u===void 0&&(u=new kf(o),wg(n,u)),n=u}}}var Ba=class{constructor(e,n){this.seq=[],this.map={};let i=e.getProgramParameter(n,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(n,a),l=e.getUniformLocation(n,o.name);Xb(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,n,i,s){let r=this.map[n];r!==void 0&&r.setValue(e,i,s)}setOptional(e,n,i){let s=n[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,n,i,s){for(let r=0,a=n.length;r!==a;++r){let o=n[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,n){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in n&&i.push(a)}return i}};function Tg(t,e,n){let i=t.createShader(e);return t.shaderSource(i,n),t.compileShader(i),i}var qb=37297,Yb=0;function jb(t,e){let n=t.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,n.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${n[a]}`)}return i.join(`
`)}var Eg=new $e;function Jb(t){at._getMatrix(Eg,at.workingColorSpace,t);let e=`mat3( ${Eg.elements.map(n=>n.toFixed(4))} )`;switch(at.getTransfer(t)){case Po:return[e,"LinearTransferOETF"];case mt:return[e,"sRGBTransferOETF"];default:return We("WebGLProgram: Unsupported color space: ",t),[e,"LinearTransferOETF"]}}function Ag(t,e,n){let i=t.getShaderParameter(e,t.COMPILE_STATUS),r=(t.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return n.toUpperCase()+`

`+r+`

`+jb(t.getShaderSource(e),o)}else return r}function Zb(t,e){let n=Jb(e);return[`vec4 ${t}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Kb={[cf]:"Linear",[hf]:"Reinhard",[uf]:"Cineon",[df]:"ACESFilmic",[pf]:"AgX",[mf]:"Neutral",[ff]:"Custom"};function Qb(t,e){let n=Kb[e];return n===void 0?(We("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+t+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+t+"( vec3 color ) { return "+n+"ToneMapping( color ); }"}var Hh=new z;function e3(){at.getLuminanceCoefficients(Hh);let t=Hh.x.toFixed(4),e=Hh.y.toFixed(4),n=Hh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${t}, ${e}, ${n} );`,"	return dot( weights, rgb );","}"].join(`
`)}function t3(t){return[t.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",t.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(hl).join(`
`)}function n3(t){let e=[];for(let n in t){let i=t[n];i!==!1&&e.push("#define "+n+" "+i)}return e.join(`
`)}function i3(t,e){let n={},i=t.getProgramParameter(e,t.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=t.getActiveAttrib(e,s),a=r.name,o=1;r.type===t.FLOAT_MAT2&&(o=2),r.type===t.FLOAT_MAT3&&(o=3),r.type===t.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:t.getAttribLocation(e,a),locationSize:o}}return n}function hl(t){return t!==""}function Rg(t,e){let n=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return t.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Cg(t,e){return t.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var s3=/^[ \t]*#include +<([\w\d./]+)>/gm;function zf(t){return t.replace(s3,r3)}function r3(t,e){let n=Qe[e];if(n===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return zf(n)}var a3=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ig(t){return t.replace(a3,o3)}function o3(t,e,n,i){let s="";for(let r=parseInt(e);r<parseInt(n);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Pg(t){let e=`precision ${t.precision} float;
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
#define LOW_PRECISION`),e}var l3={[Qo]:"SHADOWMAP_TYPE_PCF",[Fa]:"SHADOWMAP_TYPE_VSM"};function c3(t){return l3[t.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var h3={[rr]:"ENVMAP_MODE_REFRACTION"};function u3(t){return t.envMap===!1?"ENVMAP_MODE_REFLECTION":h3[t.envMapMode]||"ENVMAP_MODE_REFLECTION"}var d3={[th]:"ENVMAP_BLENDING_MULTIPLY",[j0]:"ENVMAP_BLENDING_MIX",[J0]:"ENVMAP_BLENDING_ADD"};function f3(t){return t.envMap===!1?"ENVMAP_BLENDING_NONE":d3[t.combine]||"ENVMAP_BLENDING_NONE"}function p3(t,e,n,i){let s=t.getContext(),r=n.defines,a=n.vertexShader,o=n.fragmentShader,l=c3(n),c=n.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=u3(n),u=f3(n),d=t3(n),p=n3(r),g=s.createProgram(),v,f,m=n.glslVersion?"#version "+n.glslVersion+`
`:"";n.isRawShaderMaterial?(v=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p].filter(hl).join(`
`),v.length>0&&(v+=`
`),f=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p].filter(hl).join(`
`),f.length>0&&(f+=`
`)):(v=[Pg(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p,n.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",n.batching?"#define USE_BATCHING":"",n.batchingColor?"#define USE_BATCHING_COLOR":"",n.instancing?"#define USE_INSTANCING":"",n.instancingColor?"#define USE_INSTANCING_COLOR":"",n.instancingMorph?"#define USE_INSTANCING_MORPH":"",n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.map?"#define USE_MAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+h:"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.displacementMap?"#define USE_DISPLACEMENTMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.mapUv?"#define MAP_UV "+n.mapUv:"",n.alphaMapUv?"#define ALPHAMAP_UV "+n.alphaMapUv:"",n.lightMapUv?"#define LIGHTMAP_UV "+n.lightMapUv:"",n.aoMapUv?"#define AOMAP_UV "+n.aoMapUv:"",n.emissiveMapUv?"#define EMISSIVEMAP_UV "+n.emissiveMapUv:"",n.bumpMapUv?"#define BUMPMAP_UV "+n.bumpMapUv:"",n.normalMapUv?"#define NORMALMAP_UV "+n.normalMapUv:"",n.displacementMapUv?"#define DISPLACEMENTMAP_UV "+n.displacementMapUv:"",n.metalnessMapUv?"#define METALNESSMAP_UV "+n.metalnessMapUv:"",n.roughnessMapUv?"#define ROUGHNESSMAP_UV "+n.roughnessMapUv:"",n.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+n.anisotropyMapUv:"",n.clearcoatMapUv?"#define CLEARCOATMAP_UV "+n.clearcoatMapUv:"",n.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+n.clearcoatNormalMapUv:"",n.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+n.clearcoatRoughnessMapUv:"",n.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+n.diffuseRoughnessMapUv:"",n.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+n.iridescenceMapUv:"",n.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+n.iridescenceThicknessMapUv:"",n.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+n.sheenColorMapUv:"",n.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+n.sheenRoughnessMapUv:"",n.specularMapUv?"#define SPECULARMAP_UV "+n.specularMapUv:"",n.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+n.specularColorMapUv:"",n.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+n.specularIntensityMapUv:"",n.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+n.transmissionMapUv:"",n.thicknessMapUv?"#define THICKNESSMAP_UV "+n.thicknessMapUv:"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexNormals?"#define HAS_NORMAL":"",n.vertexColors?"#define USE_COLOR":"",n.vertexAlphas?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.flatShading?"#define FLAT_SHADED":"",n.skinning?"#define USE_SKINNING":"",n.morphTargets?"#define USE_MORPHTARGETS":"",n.morphNormals&&n.flatShading===!1?"#define USE_MORPHNORMALS":"",n.morphColors?"#define USE_MORPHCOLORS":"",n.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+n.morphTextureStride:"",n.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+n.morphTargetsCount:"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+l:"",n.sizeAttenuation?"#define USE_SIZEATTENUATION":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(hl).join(`
`),f=[Pg(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,p,n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",n.map?"#define USE_MAP":"",n.matcap?"#define USE_MATCAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+c:"",n.envMap?"#define "+h:"",n.envMap?"#define "+u:"",n.envMapPMREM?"#define ENVMAP_MAX_LOD "+n.envMapMaxLod+".0":"",n.envMapPMREM?"#define ENVMAP_SIZE "+n.envMapSize+".0":"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoat?"#define USE_CLEARCOAT":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",n.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",n.dispersion?"#define USE_DISPERSION":"",n.retroreflection?"#define USE_RETROREFLECTION":"",n.iridescence?"#define USE_IRIDESCENCE":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaTest?"#define USE_ALPHATEST":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.sheen?"#define USE_SHEEN":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexColors||n.instancingColor?"#define USE_COLOR":"",n.vertexAlphas||n.batchingColor?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.gradientMap?"#define USE_GRADIENTMAP":"",n.flatShading?"#define FLAT_SHADED":"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+l:"",n.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",n.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",n.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",n.toneMapping!==Zi?"#define TONE_MAPPING":"",n.toneMapping!==Zi?Qe.tonemapping_pars_fragment:"",n.toneMapping!==Zi?Qb("toneMapping",n.toneMapping):"",n.dithering?"#define DITHERING":"",n.opaque?"#define OPAQUE":"",Qe.colorspace_pars_fragment,Zb("linearToOutputTexel",n.outputColorSpace),e3(),n.useDepthPacking?"#define DEPTH_PACKING "+n.depthPacking:"",`
`].filter(hl).join(`
`)),a=zf(a),a=Rg(a,n),a=Cg(a,n),o=zf(o),o=Rg(o,n),o=Cg(o,n),a=Ig(a),o=Ig(o),n.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,v=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,f=["#define varying in",n.glslVersion===Af?"":"layout(location = 0) out highp vec4 pc_fragColor;",n.glslVersion===Af?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let M=m+v+a,E=m+f+o,w=Tg(s,s.VERTEX_SHADER,M),A=Tg(s,s.FRAGMENT_SHADER,E);s.attachShader(g,w),s.attachShader(g,A),n.index0AttributeName!==void 0?s.bindAttribLocation(g,0,n.index0AttributeName):n.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function S(T){if(t.debug.checkShaderErrors){let N=s.getProgramInfoLog(g)||"",P=s.getShaderInfoLog(w)||"",I=s.getShaderInfoLog(A)||"",U=N.trim(),G=P.trim(),$=I.trim(),V=!0,K=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(V=!1,typeof t.debug.onShaderError=="function")t.debug.onShaderError(s,g,w,A);else{let X=Ag(s,w,"vertex"),Q=Ag(s,A,"fragment");Ve("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+U+`
`+X+`
`+Q)}else U!==""?We("WebGLProgram: Program Info Log:",U):(G===""||$==="")&&(K=!1);K&&(T.diagnostics={runnable:V,programLog:U,vertexShader:{log:G,prefix:v},fragmentShader:{log:$,prefix:f}})}s.deleteShader(w),s.deleteShader(A),_=new Ba(s,g),b=i3(s,g)}let _;this.getUniforms=function(){return _===void 0&&S(this),_};let b;this.getAttributes=function(){return b===void 0&&S(this),b};let L=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return L===!1&&(L=s.getProgramParameter(g,qb)),L},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Yb++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=w,this.fragmentShader=A,this}var m3=0,Gf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,n,i){let s=this._getShaderCacheForMaterial(e);return s.has(n)===!1&&(s.add(n),n.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let n=this.materialCache.get(e);for(let i of n)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let n=this.materialCache,i=n.get(e);return i===void 0&&(i=new Set,n.set(e,i)),i}_getShaderStage(e){let n=this.shaderCache,i=n.get(e);return i===void 0&&(i=new Vf(e),n.set(e,i)),i}},Vf=class{constructor(e){this.id=m3++,this.code=e,this.usedTimes=0}};function g3(t){return t===ar||t===al||t===ol}function _3(t,e,n,i,s,r){let a=new No,o=new Gf,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(_){return l.add(_),_===0?"uv":`uv${_}`}function g(_,b,L,T,N,P){let I=T.fog,U=N.geometry,G=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?T.environment:null,$=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,V=e.get(_.envMap||G,$),K=d[_.type],X=i.precision;_.precision!==null&&(X=i.getMaxPrecision(_.precision),X!==_.precision&&We("WebGLProgram.getParameters:",_.precision,"not supported, using",X,"instead."));let Q=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,xe=Q!==void 0?Q.length:0,Me=0;U.morphAttributes.position!==void 0&&(Me=1),U.morphAttributes.normal!==void 0&&(Me=2),U.morphAttributes.color!==void 0&&(Me=3);let nt,J,ge,Te;if(K){let pe=es[K];nt=pe.vertexShader,J=pe.fragmentShader}else{nt=_.vertexShader,J=_.fragmentShader;let pe=o.getVertexShaderStage(_),Ke=o.getFragmentShaderStage(_);o.update(_,pe,Ke),ge=pe.id,Te=Ke.id}let Oe=t.getRenderTarget(),_e=t.state.buffers.depth.getReversed(),Ye=N.isInstancedMesh===!0,$t=N.isBatchedMesh===!0,ke=!!_.map,_t=!!_.matcap,It=!!V,st=It&&V.isPMREMTexture===!0,dn=!!_.aoMap,Ut=!!_.lightMap,si=!!_.bumpMap&&_.wireframe===!1,Pt=!!_.normalMap,vi=!!_.displacementMap,fn=!!_.emissiveMap,Yn=!!_.metalnessMap,ri=!!_.roughnessMap,ai=_.anisotropy>0,F=_.clearcoat>0,oi=_.diffuseRoughness>0,Lt=_.dispersion>0,Dt=_.retroreflectivity>0,le=_.iridescence>0,Qt=_.sheen>0,ze=_.transmission>0,Xe=ai&&!!_.anisotropyMap,R=F&&!!_.clearcoatMap,x=F&&!!_.clearcoatNormalMap,O=F&&!!_.clearcoatRoughnessMap,ee=oi&&!!_.diffuseRoughnessMap,Z=le&&!!_.iridescenceMap,ae=le&&!!_.iridescenceThicknessMap,ce=Qt&&!!_.sheenColorMap,Y=Qt&&!!_.sheenRoughnessMap,j=!!_.specularMap,oe=!!_.specularColorMap,Se=!!_.specularIntensityMap,C=ze&&!!_.transmissionMap,q=ze&&!!_.thicknessMap,te=!!_.gradientMap,ie=!!_.alphaMap,de=_.alphaTest>0,fe=!!_.alphaHash,Ge=!!_.extensions,ne=Zi;_.toneMapped&&(Oe===null||Oe.isXRRenderTarget===!0)&&(ne=t.toneMapping);let je=st?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,Pe={shaderID:K,shaderType:_.type,shaderName:_.name,vertexShader:nt,fragmentShader:J,defines:_.defines,customVertexShaderID:ge,customFragmentShaderID:Te,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:X,batching:$t,batchingColor:$t&&N._colorsTexture!==null,instancing:Ye,instancingColor:Ye&&N.instanceColor!==null,instancingMorph:Ye&&N.morphTexture!==null,outputColorSpace:Oe===null?t.outputColorSpace:Oe.isXRRenderTarget===!0?Oe.texture.colorSpace:at.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:ke,matcap:_t,envMap:It,envMapMode:It&&V.mapping,envMapPMREM:st,envMapMaxLod:st?je.length-1:null,envMapSize:st?je[0].width:null,aoMap:dn,lightMap:Ut,bumpMap:si,normalMap:Pt,displacementMap:vi,emissiveMap:fn,normalMapObjectSpace:Pt&&_.normalMapType===Q0,normalMapTangentSpace:Pt&&_.normalMapType===zh,packedNormalMap:Pt&&_.normalMapType===zh&&g3(_.normalMap.format),metalnessMap:Yn,roughnessMap:ri,anisotropy:ai,anisotropyMap:Xe,clearcoat:F,clearcoatMap:R,clearcoatNormalMap:x,clearcoatRoughnessMap:O,diffuseRoughness:oi,diffuseRoughnessMap:ee,dispersion:Lt,retroreflection:Dt,iridescence:le,iridescenceMap:Z,iridescenceThicknessMap:ae,sheen:Qt,sheenColorMap:ce,sheenRoughnessMap:Y,specularMap:j,specularColorMap:oe,specularIntensityMap:Se,transmission:ze,transmissionMap:C,thicknessMap:q,gradientMap:te,opaque:_.transparent===!1&&_.blending===Ua&&_.alphaToCoverage===!1,alphaMap:ie,alphaTest:de,alphaHash:fe,combine:_.combine,mapUv:ke&&p(_.map.channel),aoMapUv:dn&&p(_.aoMap.channel),lightMapUv:Ut&&p(_.lightMap.channel),bumpMapUv:si&&p(_.bumpMap.channel),normalMapUv:Pt&&p(_.normalMap.channel),displacementMapUv:vi&&p(_.displacementMap.channel),emissiveMapUv:fn&&p(_.emissiveMap.channel),metalnessMapUv:Yn&&p(_.metalnessMap.channel),roughnessMapUv:ri&&p(_.roughnessMap.channel),anisotropyMapUv:Xe&&p(_.anisotropyMap.channel),clearcoatMapUv:R&&p(_.clearcoatMap.channel),clearcoatNormalMapUv:x&&p(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:O&&p(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ee&&p(_.diffuseRoughnessMap.channel),iridescenceMapUv:Z&&p(_.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&p(_.iridescenceThicknessMap.channel),sheenColorMapUv:ce&&p(_.sheenColorMap.channel),sheenRoughnessMapUv:Y&&p(_.sheenRoughnessMap.channel),specularMapUv:j&&p(_.specularMap.channel),specularColorMapUv:oe&&p(_.specularColorMap.channel),specularIntensityMapUv:Se&&p(_.specularIntensityMap.channel),transmissionMapUv:C&&p(_.transmissionMap.channel),thicknessMapUv:q&&p(_.thicknessMap.channel),alphaMapUv:ie&&p(_.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(Pt||ai),vertexNormals:!!U.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!U.attributes.uv&&(ke||ie),fog:!!I,useFog:_.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||U.attributes.normal===void 0&&Pt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:_e,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:xe,morphTextureStride:Me,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbeGrids:P.filter(pe=>pe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:t.shadowMap.enabled&&L.length>0,shadowMapType:t.shadowMap.type,toneMapping:ne,decodeVideoTexture:ke&&_.map.isVideoTexture===!0&&at.getTransfer(_.map.colorSpace)===mt,decodeVideoTextureEmissive:fn&&_.emissiveMap.isVideoTexture===!0&&at.getTransfer(_.emissiveMap.colorSpace)===mt,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===zn,flipSided:_.side===Cn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Ge&&_.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ge&&_.extensions.multiDraw===!0||$t)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Pe.vertexUv1s=l.has(1),Pe.vertexUv2s=l.has(2),Pe.vertexUv3s=l.has(3),l.clear(),Pe}function v(_){let b=[];if(_.shaderID?b.push(_.shaderID):(b.push(_.customVertexShaderID),b.push(_.customFragmentShaderID)),_.defines!==void 0)for(let L in _.defines)b.push(L),b.push(_.defines[L]);return _.isRawShaderMaterial===!1&&(f(b,_),m(b,_)),b.push(_.customProgramCacheKey),b.join()}function f(_,b){_.push(b.precision),_.push(b.outputColorSpace),_.push(b.envMapMode),_.push(b.envMapPMREM),_.push(b.envMapMaxLod),_.push(b.envMapSize),_.push(b.mapUv),_.push(b.alphaMapUv),_.push(b.lightMapUv),_.push(b.aoMapUv),_.push(b.bumpMapUv),_.push(b.normalMapUv),_.push(b.displacementMapUv),_.push(b.emissiveMapUv),_.push(b.metalnessMapUv),_.push(b.roughnessMapUv),_.push(b.anisotropyMapUv),_.push(b.clearcoatMapUv),_.push(b.clearcoatNormalMapUv),_.push(b.clearcoatRoughnessMapUv),_.push(b.diffuseRoughnessMapUv),_.push(b.iridescenceMapUv),_.push(b.iridescenceThicknessMapUv),_.push(b.sheenColorMapUv),_.push(b.sheenRoughnessMapUv),_.push(b.specularMapUv),_.push(b.specularColorMapUv),_.push(b.specularIntensityMapUv),_.push(b.transmissionMapUv),_.push(b.thicknessMapUv),_.push(b.combine),_.push(b.fogExp2),_.push(b.sizeAttenuation),_.push(b.morphTargetsCount),_.push(b.numSunLights),_.push(b.numDirLights),_.push(b.numPointLights),_.push(b.numSpotLights),_.push(b.numSpotLightMaps),_.push(b.numHemiLights),_.push(b.numRectAreaLights),_.push(b.numSunLightShadows),_.push(b.numDirLightShadows),_.push(b.numPointLightShadows),_.push(b.numSpotLightShadows),_.push(b.numSpotLightShadowsWithMaps),_.push(b.numLightProbeGrids),_.push(b.shadowMapType),_.push(b.toneMapping),_.push(b.numClippingPlanes),_.push(b.numClipIntersection),_.push(b.depthPacking)}function m(_,b){a.disableAll(),b.instancing&&a.enable(0),b.instancingColor&&a.enable(1),b.instancingMorph&&a.enable(2),b.matcap&&a.enable(3),b.envMap&&a.enable(4),b.normalMapObjectSpace&&a.enable(5),b.normalMapTangentSpace&&a.enable(6),b.clearcoat&&a.enable(7),b.iridescence&&a.enable(8),b.alphaTest&&a.enable(9),b.vertexColors&&a.enable(10),b.vertexAlphas&&a.enable(11),b.vertexUv1s&&a.enable(12),b.vertexUv2s&&a.enable(13),b.vertexUv3s&&a.enable(14),b.vertexTangents&&a.enable(15),b.anisotropy&&a.enable(16),b.alphaHash&&a.enable(17),b.batching&&a.enable(18),b.dispersion&&a.enable(19),b.retroreflection&&a.enable(24),b.diffuseRoughness&&a.enable(25),b.batchingColor&&a.enable(20),b.gradientMap&&a.enable(21),b.packedNormalMap&&a.enable(22),b.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),b.numLightProbeGrids>0&&a.enable(22),b.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function M(_){let b=d[_.type],L;if(b){let T=es[b];L=dg.clone(T.uniforms)}else L=_.uniforms;return L}function E(_,b){let L=h.get(b);return L!==void 0?++L.usedTimes:(L=new p3(t,b,_,s),c.push(L),h.set(b,L)),L}function w(_){if(--_.usedTimes===0){let b=c.indexOf(_);c[b]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function A(_){o.remove(_)}function S(){o.dispose()}return{getParameters:g,getProgramCacheKey:v,getUniforms:M,acquireProgram:E,releaseProgram:w,releaseShaderCache:A,programs:c,dispose:S}}function v3(){let t=new WeakMap;function e(a){return t.has(a)}function n(a){let o=t.get(a);return o===void 0&&(o={},t.set(a,o)),o}function i(a){t.delete(a)}function s(a,o,l){t.get(a)[o]=l}function r(){t=new WeakMap}return{has:e,get:n,remove:i,update:s,dispose:r}}function x3(t,e){return t.groupOrder!==e.groupOrder?t.groupOrder-e.groupOrder:t.renderOrder!==e.renderOrder?t.renderOrder-e.renderOrder:t.material.id!==e.material.id?t.material.id-e.material.id:t.materialVariant!==e.materialVariant?t.materialVariant-e.materialVariant:t.z!==e.z?t.z-e.z:t.id-e.id}function Lg(t,e){return t.groupOrder!==e.groupOrder?t.groupOrder-e.groupOrder:t.renderOrder!==e.renderOrder?t.renderOrder-e.renderOrder:t.z!==e.z?e.z-t.z:t.id-e.id}function Dg(){let t=[],e=0,n=[],i=[],s=[];function r(){e=0,n.length=0,i.length=0,s.length=0}function a(d){let p=0;return d.isInstancedMesh&&(p+=2),d.isSkinnedMesh&&(p+=1),p}function o(d,p,g,v,f,m){let M=t[e];return M===void 0?(M={id:d.id,object:d,geometry:p,material:g,materialVariant:a(d),groupOrder:v,renderOrder:d.renderOrder,z:f,group:m},t[e]=M):(M.id=d.id,M.object=d,M.geometry=p,M.material=g,M.materialVariant=a(d),M.groupOrder=v,M.renderOrder=d.renderOrder,M.z=f,M.group=m),e++,M}function l(d,p,g,v,f,m,M){M.reversedDepth===!0&&(f=-f);let E=o(d,p,g,v,f,m);g.transmission>0?i.push(E):g.transparent===!0?s.push(E):n.push(E)}function c(d,p,g,v,f,m){let M=o(d,p,g,v,f,m);g.transmission>0?i.unshift(M):g.transparent===!0?s.unshift(M):n.unshift(M)}function h(d,p){n.length>1&&n.sort(d||x3),i.length>1&&i.sort(p||Lg),s.length>1&&s.sort(p||Lg)}function u(){for(let d=e,p=t.length;d<p;d++){let g=t[d];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:n,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function y3(){let t=new WeakMap;function e(i,s){let r=t.get(i),a;return r===void 0?(a=new Dg,t.set(i,[a])):s>=r.length?(a=new Dg,r.push(a)):a=r[s],a}function n(){t=new WeakMap}return{get:e,dispose:n}}function M3(){let t={};return{get:function(e){if(t[e.id]!==void 0)return t[e.id];let n;switch(e.type){case"SunLight":case"DirectionalLight":n={direction:new z,color:new Ze};break;case"SpotLight":n={position:new z,direction:new z,color:new Ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":n={position:new z,color:new Ze,distance:0,decay:0};break;case"HemisphereLight":n={direction:new z,skyColor:new Ze,groundColor:new Ze};break;case"RectAreaLight":n={color:new Ze,position:new z,halfWidth:new z,halfHeight:new z};break}return t[e.id]=n,n}}}function S3(){let t={};return{get:function(e){if(t[e.id]!==void 0)return t[e.id];let n;switch(e.type){case"SunLight":case"DirectionalLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"SpotLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"PointLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je,shadowCameraNear:1,shadowCameraFar:1e3};break}return t[e.id]=n,n}}}var b3=0;function w3(t,e){return(e.castShadow?2:0)-(t.castShadow?2:0)+(e.map?1:0)-(t.map?1:0)}function T3(t){let e=new M3,n=S3(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new z,r=new Mt,a=new Mt;function o(c){let h=0,u=0,d=0,p=0,g=0,v=0,f=0,m=0,M=0,E=0,w=0,A=0,S=0,_=0,b=0,L=0;c.sort(w3);for(let N=0,P=c.length;N<P;N++){let I=c[N],U=I.color,G=I.intensity,$=I.distance,V=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===ar?V=I.shadow.map.texture:V=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)h+=U.r*G,u+=U.g*G,d+=U.b*G;else if(I.isSunLight){let K=e.get(I);if(K.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let X=I.shadow,Q=n.get(I);Q.shadowIntensity=X.intensity,Q.shadowBias=X.bias,Q.shadowNormalBias=X.normalBias,Q.shadowRadius=X.radius,Q.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),i.sunShadow[g]=Q,i.sunShadowMap[g]=V;let xe=X.getViewportCount();for(let Me=0;Me<xe;Me++)i.sunShadowMatrix[v+Me]=X.getMatrix(Me),i.sunShadowCascade[v+Me]=X._cascadeData[Me];v+=xe,g++}i.sun[p]=K,p++}else if(I.isDirectionalLight){let K=e.get(I);if(K.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let X=I.shadow,Q=n.get(I);Q.shadowIntensity=X.intensity,Q.shadowBias=X.bias,Q.shadowNormalBias=X.normalBias,Q.shadowRadius=X.radius,Q.shadowMapSize=X.mapSize,i.directionalShadow[f]=Q,i.directionalShadowMap[f]=V,i.directionalShadowMatrix[f]=I.shadow.matrix,A++}i.directional[f]=K,f++}else if(I.isSpotLight){let K=e.get(I);K.position.setFromMatrixPosition(I.matrixWorld),K.color.copy(U).multiplyScalar(G),K.distance=$,K.coneCos=Math.cos(I.angle),K.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),K.decay=I.decay,i.spot[M]=K;let X=I.shadow;if(I.map&&(i.spotLightMap[b]=I.map,b++,X.updateMatrices(I),I.castShadow&&L++),i.spotLightMatrix[M]=X.matrix,I.castShadow){let Q=n.get(I);Q.shadowIntensity=X.intensity,Q.shadowBias=X.bias,Q.shadowNormalBias=X.normalBias,Q.shadowRadius=X.radius,Q.shadowMapSize=X.mapSize,i.spotShadow[M]=Q,i.spotShadowMap[M]=V,_++}M++}else if(I.isRectAreaLight){let K=e.get(I);K.color.copy(U).multiplyScalar(G),K.halfWidth.set(I.width*.5,0,0),K.halfHeight.set(0,I.height*.5,0),i.rectArea[E]=K,E++}else if(I.isPointLight){let K=e.get(I);if(K.color.copy(I.color).multiplyScalar(I.intensity),K.distance=I.distance,K.decay=I.decay,I.castShadow){let X=I.shadow,Q=n.get(I);Q.shadowIntensity=X.intensity,Q.shadowBias=X.bias,Q.shadowNormalBias=X.normalBias,Q.shadowRadius=X.radius,Q.shadowMapSize=X.mapSize,Q.shadowCameraNear=X.camera.near,Q.shadowCameraFar=X.camera.far,i.pointShadow[m]=Q,i.pointShadowMap[m]=V,i.pointShadowMatrix[m]=I.shadow.matrix,S++}i.point[m]=K,m++}else if(I.isHemisphereLight){let K=e.get(I);K.skyColor.copy(I.color).multiplyScalar(G),K.groundColor.copy(I.groundColor).multiplyScalar(G),i.hemi[w]=K,w++}}E>0&&(t.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=me.LTC_FLOAT_1,i.rectAreaLTC2=me.LTC_FLOAT_2):(i.rectAreaLTC1=me.LTC_HALF_1,i.rectAreaLTC2=me.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let T=i.hash;(T.sunLength!==p||T.directionalLength!==f||T.pointLength!==m||T.spotLength!==M||T.rectAreaLength!==E||T.hemiLength!==w||T.numSunShadows!==g||T.numDirectionalShadows!==A||T.numPointShadows!==S||T.numSpotShadows!==_||T.numSpotMaps!==b)&&(i.sun.length=p,i.directional.length=f,i.spot.length=M,i.rectArea.length=E,i.point.length=m,i.hemi.length=w,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=S,i.pointShadowMap.length=S,i.pointShadowMatrix.length=S,i.spotShadow.length=_,i.spotShadowMap.length=_,i.spotLightMatrix.length=_+b-L,i.spotLightMap.length=b,i.numSpotLightShadowsWithMaps=L,T.sunLength=p,T.directionalLength=f,T.pointLength=m,T.spotLength=M,T.rectAreaLength=E,T.hemiLength=w,T.numSunShadows=g,T.numDirectionalShadows=A,T.numPointShadows=S,T.numSpotShadows=_,T.numSpotMaps=b,i.version=b3++)}function l(c,h){let u=0,d=0,p=0,g=0,v=0,f=0,m=h.matrixWorldInverse;for(let M=0,E=c.length;M<E;M++){let w=c[M];if(w.isSunLight){let A=i.sun[u];A.direction.setFromMatrixPosition(w.matrixWorld),A.direction.transformDirection(m),u++}else if(w.isDirectionalLight){let A=i.directional[d];A.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(m),d++}else if(w.isSpotLight){let A=i.spot[g];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(m),A.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(m),g++}else if(w.isRectAreaLight){let A=i.rectArea[v];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(m),a.identity(),r.copy(w.matrixWorld),r.premultiply(m),a.extractRotation(r),A.halfWidth.set(w.width*.5,0,0),A.halfHeight.set(0,w.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),v++}else if(w.isPointLight){let A=i.point[p];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(m),p++}else if(w.isHemisphereLight){let A=i.hemi[f];A.direction.setFromMatrixPosition(w.matrixWorld),A.direction.transformDirection(m),f++}}}return{setup:o,setupView:l,state:i}}function Ng(t){let e=new T3(t),n=[],i=[],s=[];function r(u){h.camera=u,n.length=0,i.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):n.push(u)}function o(u){i.push(u)}function l(){e.setup(n),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){e.setupView(n,u)}let h={lightsArray:n,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function E3(t){let e=new WeakMap;function n(s,r=0){let a=e.get(s),o;return a===void 0?(o=new Ng(t),e.set(s,[o])):r>=a.length?(o=new Ng(t),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:n,dispose:i}}var A3=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,R3=`uniform sampler2D shadow_pass;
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
}`,C3=[new z(1,0,0),new z(-1,0,0),new z(0,1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1)],I3=[new z(0,-1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1),new z(0,-1,0),new z(0,-1,0)],Fg=new Mt,cl=new z,Ff=new z;function P3(t,e,n){let i=new Qs,s=new Je,r=new Je,a=new bt,o=new Gc,l=new Vc,c={},h=n.maxTextureSize,u={[sr]:Cn,[Cn]:sr,[zn]:zn},d=new Ji({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Je},radius:{value:4}},vertexShader:A3,fragmentShader:R3}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let g=new Bn;g.setAttribute("position",new Ei(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new it(g,d),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Qo;let m=this.type;this.render=function(S,_,b){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||S.length===0)return;this.type===I0&&(We("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Qo);let L=t.getRenderTarget(),T=t.getActiveCubeFace(),N=t.getActiveMipmapLevel(),P=t.state;P.setBlending(Lr),P.buffers.depth.getReversed()===!0?P.buffers.color.setClear(0,0,0,0):P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);let I=m!==this.type;I&&_.traverse(function(U){U.material&&(Array.isArray(U.material)?U.material.forEach(G=>G.needsUpdate=!0):U.material.needsUpdate=!0)});for(let U=0,G=S.length;U<G;U++){let $=S[U],V=$.shadow;if(V===void 0){We("WebGLShadowMap:",$,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let K=V.getFrameExtents();s.multiply(K),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/K.x),s.x=r.x*K.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/K.y),s.y=r.y*K.y,V.mapSize.y=r.y));let X=t.state.buffers.depth.getReversed();if(V.camera._reversedDepth=X,V.map===null||I===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Fa){if($.isPointLight){We("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Kn(s.x,s.y,{format:ar,type:Ci,minFilter:An,magFilter:An,generateMipmaps:!1}),V.map.texture.name=$.name+".shadowMap",V.map.depthTexture=new ws(s.x,s.y,ei),V.map.depthTexture.name=$.name+".shadowMapDepth",V.map.depthTexture.format=$i,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Ft,V.map.depthTexture.magFilter=Ft}else $.isPointLight?(V.map=new ul(s.x),V.map.depthTexture=new $o(s.x,Ri)):(V.map=new Kn(s.x,s.y),V.map.depthTexture=new ws(s.x,s.y,Ri)),V.map.depthTexture.name=$.name+".shadowMap",V.map.depthTexture.format=$i,this.type===Qo?(V.map.depthTexture.compareFunction=X?Tf:wf,V.map.depthTexture.minFilter=An,V.map.depthTexture.magFilter=An):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Ft,V.map.depthTexture.magFilter=Ft);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let Q=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();$.isPointLight!==!0&&V.updateMatrices($,b);let xe=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:b.layers;for(let Me=0;Me<Q;Me++){let nt=V.getCamera(Me);if($.isPointLight){let J=V.camera,ge=V.matrix,Te=$.distance||J.far;Te!==J.far&&(J.far=Te,J.updateProjectionMatrix()),cl.setFromMatrixPosition($.matrixWorld),J.position.copy(cl),Ff.copy(J.position),Ff.add(C3[Me]),J.up.copy(I3[Me]),J.lookAt(Ff),J.updateMatrixWorld(),ge.makeTranslation(-cl.x,-cl.y,-cl.z),Fg.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),V._frustum.setFromProjectionMatrix(Fg,J.coordinateSystem,J.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)t.setRenderTarget(V.map,Me),t.clear();else{Me===0&&(t.setRenderTarget(V.map),t.clear());let J=V.getViewport(Me);a.set(r.x*J.x,r.y*J.y,r.x*J.z,r.y*J.w),P.viewport(a)}i=V.getFrustum(Me),w(_,b,nt,$,xe,this.type)}V.isPointLightShadow!==!0&&this.type===Fa&&M(V,b),V.needsUpdate=!1}m=this.type,f.needsUpdate=!1,t.setRenderTarget(L,T,N)};function M(S,_){let b=e.update(v);d.defines.VSM_SAMPLES!==S.blurSamples&&(d.defines.VSM_SAMPLES=S.blurSamples,p.defines.VSM_SAMPLES=S.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),S.mapPass===null?S.mapPass=new Kn(s.x,s.y,{format:ar,type:Ci}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),d.uniforms.shadow_pass.value=S.map.depthTexture,d.uniforms.resolution.value.set(S.map.width,S.map.height),d.uniforms.radius.value=S.radius,t.setRenderTarget(S.mapPass),t.clear(),t.renderBufferDirect(_,null,b,d,v,null),p.uniforms.shadow_pass.value=S.mapPass.texture,p.uniforms.resolution.value.set(S.map.width,S.map.height),p.uniforms.radius.value=S.radius,t.setRenderTarget(S.map),t.clear(),t.renderBufferDirect(_,null,b,p,v,null)}function E(S,_,b,L){let T=null,N=b.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(N!==void 0)T=N;else if(T=b.isPointLight===!0?l:o,t.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let P=T.uuid,I=_.uuid,U=c[P];U===void 0&&(U={},c[P]=U);let G=U[I];G===void 0&&(G=T.clone(),U[I]=G,_.addEventListener("dispose",A)),T=G}if(T.visible=_.visible,T.wireframe=_.wireframe,L===Fa?T.side=_.shadowSide!==null?_.shadowSide:_.side:T.side=_.shadowSide!==null?_.shadowSide:u[_.side],T.alphaMap=_.alphaMap,T.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,T.map=_.map,T.clipShadows=_.clipShadows,T.clippingPlanes=_.clippingPlanes,T.clipIntersection=_.clipIntersection,T.displacementMap=_.displacementMap,T.displacementScale=_.displacementScale,T.displacementBias=_.displacementBias,T.wireframeLinewidth=_.wireframeLinewidth,T.linewidth=_.linewidth,b.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let P=t.properties.get(T);P.light=b}return T}function w(S,_,b,L,T,N){if(S.visible===!1)return;if(S.layers.test(T)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&N===Fa)&&(!S.frustumCulled||S.intersectsFrustum(i))){S.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,S.matrixWorld);let U=e.update(S),G=S.material;if(Array.isArray(G)){let $=U.groups;for(let V=0,K=$.length;V<K;V++){let X=$[V],Q=G[X.materialIndex];if(Q&&Q.visible){let xe=E(S,Q,L,N);S.onBeforeShadow(t,S,_,b,U,xe,X),t.renderBufferDirect(b,null,U,xe,S,X),S.onAfterShadow(t,S,_,b,U,xe,X)}}}else if(G.visible){let $=E(S,G,L,N);S.onBeforeShadow(t,S,_,b,U,$,null),t.renderBufferDirect(b,null,U,$,S,null),S.onAfterShadow(t,S,_,b,U,$,null)}}let I=S.children;for(let U=0,G=I.length;U<G;U++)w(I[U],_,b,L,T,N)}function A(S){S.target.removeEventListener("dispose",A);for(let b in c){let L=c[b],T=S.target.uuid;T in L&&(L[T].dispose(),delete L[T])}}}function L3(t,e){function n(){let C=!1,q=new bt,te=null,ie=new bt(0,0,0,0);return{setMask:function(de){te!==de&&!C&&(t.colorMask(de,de,de,de),te=de)},setLocked:function(de){C=de},setClear:function(de,fe,Ge,ne,je){je===!0&&(de*=ne,fe*=ne,Ge*=ne),q.set(de,fe,Ge,ne),ie.equals(q)===!1&&(t.clearColor(de,fe,Ge,ne),ie.copy(q))},reset:function(){C=!1,te=null,ie.set(-1,0,0,0)}}}function i(){let C=!1,q=!1,te=null,ie=null,de=null;return{setReversed:function(fe){if(q!==fe){let Ge=e.get("EXT_clip_control");fe?Ge.clipControlEXT(Ge.LOWER_LEFT_EXT,Ge.ZERO_TO_ONE_EXT):Ge.clipControlEXT(Ge.LOWER_LEFT_EXT,Ge.NEGATIVE_ONE_TO_ONE_EXT),q=fe;let ne=de;de=null,this.setClear(ne)}},getReversed:function(){return q},setTest:function(fe){fe?_e(t.DEPTH_TEST):Ye(t.DEPTH_TEST)},setMask:function(fe){te!==fe&&!C&&(t.depthMask(fe),te=fe)},setFunc:function(fe){if(q&&(fe=hg[fe]),ie!==fe){switch(fe){case Tc:t.depthFunc(t.NEVER);break;case Ec:t.depthFunc(t.ALWAYS);break;case Ac:t.depthFunc(t.LESS);break;case Ta:t.depthFunc(t.LEQUAL);break;case Rc:t.depthFunc(t.EQUAL);break;case Cc:t.depthFunc(t.GEQUAL);break;case Ic:t.depthFunc(t.GREATER);break;case Pc:t.depthFunc(t.NOTEQUAL);break;default:t.depthFunc(t.LEQUAL)}ie=fe}},setLocked:function(fe){C=fe},setClear:function(fe){de!==fe&&(de=fe,q&&(fe=1-fe),t.clearDepth(fe))},reset:function(){C=!1,te=null,ie=null,de=null,q=!1}}}function s(){let C=!1,q=null,te=null,ie=null,de=null,fe=null,Ge=null,ne=null,je=null;return{setTest:function(Pe){C||(Pe?_e(t.STENCIL_TEST):Ye(t.STENCIL_TEST))},setMask:function(Pe){q!==Pe&&!C&&(t.stencilMask(Pe),q=Pe)},setFunc:function(Pe,pe,Ke){(te!==Pe||ie!==pe||de!==Ke)&&(t.stencilFunc(Pe,pe,Ke),te=Pe,ie=pe,de=Ke)},setOp:function(Pe,pe,Ke){(fe!==Pe||Ge!==pe||ne!==Ke)&&(t.stencilOp(Pe,pe,Ke),fe=Pe,Ge=pe,ne=Ke)},setLocked:function(Pe){C=Pe},setClear:function(Pe){je!==Pe&&(t.clearStencil(Pe),je=Pe)},reset:function(){C=!1,q=null,te=null,ie=null,de=null,fe=null,Ge=null,ne=null,je=null}}}let r=new n,a=new i,o=new s,l={},c=new WeakMap,h={},u={},d={},p=new WeakMap,g=[],v=null,f=!1,m=null,M=null,E=null,w=null,A=null,S=null,_=null,b=new Ze(0,0,0),L=0,T=!1,N=null,P=null,I=null,U=null,G=null,$=t.getParameter(t.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,K=0,X=t.getParameter(t.VERSION);X.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(X)[1]),V=K>=1):X.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),V=K>=2);let Q=null,xe={},Me=t.getParameter(t.SCISSOR_BOX),nt=t.getParameter(t.VIEWPORT),J=new bt().fromArray(Me),ge=new bt().fromArray(nt);function Te(C,q,te,ie){let de=new Uint8Array(4),fe=t.createTexture();t.bindTexture(C,fe),t.texParameteri(C,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(C,t.TEXTURE_MAG_FILTER,t.NEAREST);for(let Ge=0;Ge<te;Ge++)C===t.TEXTURE_3D||C===t.TEXTURE_2D_ARRAY?t.texImage3D(q,0,t.RGBA,1,1,ie,0,t.RGBA,t.UNSIGNED_BYTE,de):t.texImage2D(q+Ge,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,de);return fe}let Oe={};Oe[t.TEXTURE_2D]=Te(t.TEXTURE_2D,t.TEXTURE_2D,1),Oe[t.TEXTURE_CUBE_MAP]=Te(t.TEXTURE_CUBE_MAP,t.TEXTURE_CUBE_MAP_POSITIVE_X,6),Oe[t.TEXTURE_2D_ARRAY]=Te(t.TEXTURE_2D_ARRAY,t.TEXTURE_2D_ARRAY,1,1),Oe[t.TEXTURE_3D]=Te(t.TEXTURE_3D,t.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),_e(t.DEPTH_TEST),a.setFunc(Ta),Pt(!1),vi(nf),_e(t.CULL_FACE),Ut(Lr);function _e(C){h[C]!==!0&&(t.enable(C),h[C]=!0)}function Ye(C){h[C]!==!1&&(t.disable(C),h[C]=!1)}function $t(C,q){return C===t.FRAMEBUFFER?d[t.DRAW_FRAMEBUFFER]===q&&d[t.READ_FRAMEBUFFER]===q?!1:(t.bindFramebuffer(t.FRAMEBUFFER,q),d[t.DRAW_FRAMEBUFFER]=q,d[t.READ_FRAMEBUFFER]=q,!0):d[C]===q?!1:(t.bindFramebuffer(C,q),d[C]=q,!0)}function ke(C){return C===t.FRAMEBUFFER&&(C=t.DRAW_FRAMEBUFFER),d[C]||null}function _t(C,q){let te=g,ie=!1;if(C){te=p.get(q),te===void 0&&(te=[],p.set(q,te));let de=C.textures;if(te.length!==de.length||te[0]!==t.COLOR_ATTACHMENT0){for(let fe=0,Ge=de.length;fe<Ge;fe++)te[fe]=t.COLOR_ATTACHMENT0+fe;te.length=de.length,ie=!0}}else te[0]!==t.BACK&&(te[0]=t.BACK,ie=!0);ie&&t.drawBuffers(te)}function It(C){return v!==C?(t.useProgram(C),v=C,!0):!1}let st={[Dr]:t.FUNC_ADD,[L0]:t.FUNC_SUBTRACT,[D0]:t.FUNC_REVERSE_SUBTRACT};st[N0]=t.MIN,st[F0]=t.MAX;let dn={[U0]:t.ZERO,[O0]:t.ONE,[B0]:t.SRC_COLOR,[of]:t.SRC_ALPHA,[W0]:t.SRC_ALPHA_SATURATE,[V0]:t.DST_COLOR,[z0]:t.DST_ALPHA,[k0]:t.ONE_MINUS_SRC_COLOR,[lf]:t.ONE_MINUS_SRC_ALPHA,[H0]:t.ONE_MINUS_DST_COLOR,[G0]:t.ONE_MINUS_DST_ALPHA,[$0]:t.CONSTANT_COLOR,[X0]:t.ONE_MINUS_CONSTANT_COLOR,[q0]:t.CONSTANT_ALPHA,[Y0]:t.ONE_MINUS_CONSTANT_ALPHA};function Ut(C,q,te,ie,de,fe,Ge,ne,je,Pe){if(C===Lr){f===!0&&(Ye(t.BLEND),f=!1);return}if(f===!1&&(_e(t.BLEND),f=!0),C!==P0){if(C!==m||Pe!==T){if((M!==Dr||A!==Dr)&&(t.blendEquation(t.FUNC_ADD),M=Dr,A=Dr),Pe)switch(C){case Ua:t.blendFuncSeparate(t.ONE,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);break;case sf:t.blendFunc(t.ONE,t.ONE);break;case rf:t.blendFuncSeparate(t.ZERO,t.ONE_MINUS_SRC_COLOR,t.ZERO,t.ONE);break;case af:t.blendFuncSeparate(t.DST_COLOR,t.ONE_MINUS_SRC_ALPHA,t.ZERO,t.ONE);break;default:Ve("WebGLState: Invalid blending: ",C);break}else switch(C){case Ua:t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);break;case sf:t.blendFuncSeparate(t.SRC_ALPHA,t.ONE,t.ONE,t.ONE);break;case rf:Ve("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case af:Ve("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ve("WebGLState: Invalid blending: ",C);break}E=null,w=null,S=null,_=null,b.set(0,0,0),L=0,m=C,T=Pe}return}de=de||q,fe=fe||te,Ge=Ge||ie,(q!==M||de!==A)&&(t.blendEquationSeparate(st[q],st[de]),M=q,A=de),(te!==E||ie!==w||fe!==S||Ge!==_)&&(t.blendFuncSeparate(dn[te],dn[ie],dn[fe],dn[Ge]),E=te,w=ie,S=fe,_=Ge),(ne.equals(b)===!1||je!==L)&&(t.blendColor(ne.r,ne.g,ne.b,je),b.copy(ne),L=je),m=C,T=!1}function si(C,q){C.side===zn?Ye(t.CULL_FACE):_e(t.CULL_FACE);let te=C.side===Cn;q&&(te=!te),Pt(te),C.blending===Ua&&C.transparent===!1?Ut(Lr):Ut(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),a.setFunc(C.depthFunc),a.setTest(C.depthTest),a.setMask(C.depthWrite),r.setMask(C.colorWrite);let ie=C.stencilWrite;o.setTest(ie),ie&&(o.setMask(C.stencilWriteMask),o.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),o.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),Yn(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?_e(t.SAMPLE_ALPHA_TO_COVERAGE):Ye(t.SAMPLE_ALPHA_TO_COVERAGE)}function Pt(C){N!==C&&(C?t.frontFace(t.CW):t.frontFace(t.CCW),N=C)}function vi(C){C!==R0?(_e(t.CULL_FACE),C!==P&&(C===nf?t.cullFace(t.BACK):C===C0?t.cullFace(t.FRONT):t.cullFace(t.FRONT_AND_BACK))):Ye(t.CULL_FACE),P=C}function fn(C){C!==I&&(V&&t.lineWidth(C),I=C)}function Yn(C,q,te){C?(_e(t.POLYGON_OFFSET_FILL),(U!==q||G!==te)&&(U=q,G=te,a.getReversed()&&(q=-q,te=-te),t.polygonOffset(q,te))):Ye(t.POLYGON_OFFSET_FILL)}function ri(C){C?_e(t.SCISSOR_TEST):Ye(t.SCISSOR_TEST)}function ai(C){C===void 0&&(C=t.TEXTURE0+$-1),Q!==C&&(t.activeTexture(C),Q=C)}function F(C,q,te){te===void 0&&(Q===null?te=t.TEXTURE0+$-1:te=Q);let ie=xe[te];ie===void 0&&(ie={type:void 0,texture:void 0},xe[te]=ie),(ie.type!==C||ie.texture!==q)&&(Q!==te&&(t.activeTexture(te),Q=te),t.bindTexture(C,q||Oe[C]),ie.type=C,ie.texture=q)}function oi(){let C=xe[Q];C!==void 0&&C.type!==void 0&&(t.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)}function Lt(){try{t.compressedTexImage2D(...arguments)}catch(C){Ve("WebGLState:",C)}}function Dt(){try{t.compressedTexImage3D(...arguments)}catch(C){Ve("WebGLState:",C)}}function le(){try{t.texSubImage2D(...arguments)}catch(C){Ve("WebGLState:",C)}}function Qt(){try{t.texSubImage3D(...arguments)}catch(C){Ve("WebGLState:",C)}}function ze(){try{t.compressedTexSubImage2D(...arguments)}catch(C){Ve("WebGLState:",C)}}function Xe(){try{t.compressedTexSubImage3D(...arguments)}catch(C){Ve("WebGLState:",C)}}function R(){try{t.texStorage2D(...arguments)}catch(C){Ve("WebGLState:",C)}}function x(){try{t.texStorage3D(...arguments)}catch(C){Ve("WebGLState:",C)}}function O(){try{t.texImage2D(...arguments)}catch(C){Ve("WebGLState:",C)}}function ee(){try{t.texImage3D(...arguments)}catch(C){Ve("WebGLState:",C)}}function Z(C){return u[C]!==void 0?u[C]:t.getParameter(C)}function ae(C,q){u[C]!==q&&(t.pixelStorei(C,q),u[C]=q)}function ce(C){J.equals(C)===!1&&(t.scissor(C.x,C.y,C.z,C.w),J.copy(C))}function Y(C){ge.equals(C)===!1&&(t.viewport(C.x,C.y,C.z,C.w),ge.copy(C))}function j(C,q){let te=c.get(q);te===void 0&&(te=new WeakMap,c.set(q,te));let ie=te.get(C);ie===void 0&&(ie=t.getUniformBlockIndex(q,C.name),t.uniformBlockBinding(q,ie,ie),te.set(C,ie))}function oe(C,q,te){let de=c.get(q).get(C);l[de]!==te&&(t.bindBufferBase(t.UNIFORM_BUFFER,de,te),l[de]=te)}function Se(){t.disable(t.BLEND),t.disable(t.CULL_FACE),t.disable(t.DEPTH_TEST),t.disable(t.POLYGON_OFFSET_FILL),t.disable(t.SCISSOR_TEST),t.disable(t.STENCIL_TEST),t.disable(t.SAMPLE_ALPHA_TO_COVERAGE),t.blendEquation(t.FUNC_ADD),t.blendFunc(t.ONE,t.ZERO),t.blendFuncSeparate(t.ONE,t.ZERO,t.ONE,t.ZERO),t.blendColor(0,0,0,0),t.colorMask(!0,!0,!0,!0),t.clearColor(0,0,0,0),t.depthMask(!0),t.depthFunc(t.LESS),a.setReversed(!1),t.clearDepth(1),t.stencilMask(4294967295),t.stencilFunc(t.ALWAYS,0,4294967295),t.stencilOp(t.KEEP,t.KEEP,t.KEEP),t.clearStencil(0),t.cullFace(t.BACK),t.frontFace(t.CCW),t.polygonOffset(0,0),t.activeTexture(t.TEXTURE0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),t.useProgram(null),t.lineWidth(1),t.scissor(0,0,t.canvas.width,t.canvas.height),t.viewport(0,0,t.canvas.width,t.canvas.height),t.pixelStorei(t.PACK_ALIGNMENT,4),t.pixelStorei(t.UNPACK_ALIGNMENT,4),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,t.BROWSER_DEFAULT_WEBGL),t.pixelStorei(t.PACK_ROW_LENGTH,0),t.pixelStorei(t.PACK_SKIP_PIXELS,0),t.pixelStorei(t.PACK_SKIP_ROWS,0),t.pixelStorei(t.UNPACK_ROW_LENGTH,0),t.pixelStorei(t.UNPACK_IMAGE_HEIGHT,0),t.pixelStorei(t.UNPACK_SKIP_PIXELS,0),t.pixelStorei(t.UNPACK_SKIP_ROWS,0),t.pixelStorei(t.UNPACK_SKIP_IMAGES,0),h={},u={},Q=null,xe={},d={},l={},p=new WeakMap,g=[],v=null,f=!1,m=null,M=null,E=null,w=null,A=null,S=null,_=null,b=new Ze(0,0,0),L=0,T=!1,N=null,P=null,I=null,U=null,G=null,J.set(0,0,t.canvas.width,t.canvas.height),ge.set(0,0,t.canvas.width,t.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:_e,disable:Ye,bindFramebuffer:$t,getBoundFramebuffer:ke,drawBuffers:_t,useProgram:It,setBlending:Ut,setMaterial:si,setFlipSided:Pt,setCullFace:vi,setLineWidth:fn,setPolygonOffset:Yn,setScissorTest:ri,activeTexture:ai,bindTexture:F,unbindTexture:oi,compressedTexImage2D:Lt,compressedTexImage3D:Dt,texImage2D:O,texImage3D:ee,pixelStorei:ae,getParameter:Z,updateUBOMapping:j,uniformBlockBinding:oe,texStorage2D:R,texStorage3D:x,texSubImage2D:le,texSubImage3D:Qt,compressedTexSubImage2D:ze,compressedTexSubImage3D:Xe,scissor:ce,viewport:Y,reset:Se}}function D3(t,e,n,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Je,h=new WeakMap,u=new Set,d,p=new WeakMap,g=new Set,v=new FinalizationRegistry(R=>g.delete(R)),f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(R,x){return f?new OffscreenCanvas(R,x):Lo("canvas")}function M(R,x,O){let ee=1,Z=Xe(R);if((Z.width>O||Z.height>O)&&(ee=O/Math.max(Z.width,Z.height)),ee<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let ae=Math.floor(ee*Z.width),ce=Math.floor(ee*Z.height);d===void 0&&(d=m(ae,ce));let Y=x?m(ae,ce):d;return Y.width=ae,Y.height=ce,Y.getContext("2d").drawImage(R,0,0,ae,ce),We("WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+ae+"x"+ce+")."),Y}else return"data"in R&&We("WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),R;return R}function E(R){return R.type===ei&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:R.generateMipmaps}function w(R){t.generateMipmap(R)}function A(R){return R.isWebGLCubeRenderTarget?t.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?t.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?t.TEXTURE_2D_ARRAY:t.TEXTURE_2D}function S(R,x,O,ee,Z,ae=!1){if(R!==null){if(t[R]!==void 0)return t[R];We("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let ce;ee&&(ce=e.get("EXT_texture_norm16"),ce||We("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Y=x;if(x===t.RED&&(O===t.FLOAT&&(Y=t.R32F),O===t.HALF_FLOAT&&(Y=t.R16F),O===t.UNSIGNED_BYTE&&(Y=t.R8),O===t.UNSIGNED_SHORT&&ce&&(Y=ce.R16_EXT),O===t.SHORT&&ce&&(Y=ce.R16_SNORM_EXT)),x===t.RED_INTEGER&&(O===t.UNSIGNED_BYTE&&(Y=t.R8UI),O===t.UNSIGNED_SHORT&&(Y=t.R16UI),O===t.UNSIGNED_INT&&(Y=t.R32UI),O===t.BYTE&&(Y=t.R8I),O===t.SHORT&&(Y=t.R16I),O===t.INT&&(Y=t.R32I)),x===t.RG&&(O===t.FLOAT&&(Y=t.RG32F),O===t.HALF_FLOAT&&(Y=t.RG16F),O===t.UNSIGNED_BYTE&&(Y=t.RG8),O===t.UNSIGNED_SHORT&&ce&&(Y=ce.RG16_EXT),O===t.SHORT&&ce&&(Y=ce.RG16_SNORM_EXT)),x===t.RG_INTEGER&&(O===t.UNSIGNED_BYTE&&(Y=t.RG8UI),O===t.UNSIGNED_SHORT&&(Y=t.RG16UI),O===t.UNSIGNED_INT&&(Y=t.RG32UI),O===t.BYTE&&(Y=t.RG8I),O===t.SHORT&&(Y=t.RG16I),O===t.INT&&(Y=t.RG32I)),x===t.RGB_INTEGER&&(O===t.UNSIGNED_BYTE&&(Y=t.RGB8UI),O===t.UNSIGNED_SHORT&&(Y=t.RGB16UI),O===t.UNSIGNED_INT&&(Y=t.RGB32UI),O===t.BYTE&&(Y=t.RGB8I),O===t.SHORT&&(Y=t.RGB16I),O===t.INT&&(Y=t.RGB32I)),x===t.RGBA_INTEGER&&(O===t.UNSIGNED_BYTE&&(Y=t.RGBA8UI),O===t.UNSIGNED_SHORT&&(Y=t.RGBA16UI),O===t.UNSIGNED_INT&&(Y=t.RGBA32UI),O===t.BYTE&&(Y=t.RGBA8I),O===t.SHORT&&(Y=t.RGBA16I),O===t.INT&&(Y=t.RGBA32I)),x===t.RGB&&(O===t.UNSIGNED_SHORT&&ce&&(Y=ce.RGB16_EXT),O===t.SHORT&&ce&&(Y=ce.RGB16_SNORM_EXT),O===t.UNSIGNED_INT_5_9_9_9_REV&&(Y=t.RGB9_E5),O===t.UNSIGNED_INT_10F_11F_11F_REV&&(Y=t.R11F_G11F_B10F)),x===t.RGBA){let j=ae?Po:at.getTransfer(Z);O===t.FLOAT&&(Y=t.RGBA32F),O===t.HALF_FLOAT&&(Y=t.RGBA16F),O===t.UNSIGNED_BYTE&&(Y=j===mt?t.SRGB8_ALPHA8:t.RGBA8),O===t.UNSIGNED_SHORT&&ce&&(Y=ce.RGBA16_EXT),O===t.SHORT&&ce&&(Y=ce.RGBA16_SNORM_EXT),O===t.UNSIGNED_SHORT_4_4_4_4&&(Y=t.RGBA4),O===t.UNSIGNED_SHORT_5_5_5_1&&(Y=t.RGB5_A1)}return(Y===t.R16F||Y===t.R32F||Y===t.RG16F||Y===t.RG32F||Y===t.RGBA16F||Y===t.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function _(R,x){let O;return R?x===null||x===Ri||x===Fr?O=t.DEPTH24_STENCIL8:x===ei?O=t.DEPTH32F_STENCIL8:x===Oa&&(O=t.DEPTH24_STENCIL8,We("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Ri||x===Fr?O=t.DEPTH_COMPONENT24:x===ei?O=t.DEPTH_COMPONENT32F:x===Oa&&(O=t.DEPTH_COMPONENT16),O}function b(R,x){return E(R)===!0||R.isFramebufferTexture&&R.minFilter!==Ft&&R.minFilter!==An?Math.log2(Math.max(x.width,x.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?x.mipmaps.length:1}function L(R){let x=new WeakRef(R);i.get(R).__ref=x,g.add(x),v.register(R,x,x)}function T(R){let x=i.get(R).__ref;x!==void 0&&(g.delete(x),v.unregister(x))}function N(R){I(R.target)}function P(R){U(R.target)}function I(R){R.removeEventListener("dispose",N),T(R),$(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&u.delete(R)}function U(R){R.removeEventListener("dispose",P),T(R),K(R)}function G(){for(let R of g){let x=R.deref();x!==void 0&&(x.isRenderTarget===!0?U(x):I(x))}g.clear(),u.clear()}function $(R){let x=i.get(R);if(x.__webglInit===void 0)return;let O=R.source,ee=p.get(O);if(ee){let Z=ee[x.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&V(R),Object.keys(ee).length===0&&p.delete(O)}i.remove(R)}function V(R){let x=i.get(R);t.deleteTexture(x.__webglTexture);let O=R.source,ee=p.get(O);delete ee[x.__cacheKey],a.memory.textures--}function K(R){let x=i.get(R);x.__depthDisposeCallback&&x.__depthDisposeCallback();let O=R.depthTexture;if(O&&O.renderTarget===R&&I(O),R.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(x.__webglFramebuffer[Z]))for(let ae=0;ae<x.__webglFramebuffer[Z].length;ae++)t.deleteFramebuffer(x.__webglFramebuffer[Z][ae]);else t.deleteFramebuffer(x.__webglFramebuffer[Z]);x.__webglDepthbuffer&&t.deleteRenderbuffer(x.__webglDepthbuffer[Z])}else{if(Array.isArray(x.__webglFramebuffer))for(let Z=0;Z<x.__webglFramebuffer.length;Z++)t.deleteFramebuffer(x.__webglFramebuffer[Z]);else t.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&t.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&t.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let Z=0;Z<x.__webglColorRenderbuffer.length;Z++)x.__webglColorRenderbuffer[Z]&&t.deleteRenderbuffer(x.__webglColorRenderbuffer[Z]);x.__webglDepthRenderbuffer&&t.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let ee=R.textures;for(let Z=0,ae=ee.length;Z<ae;Z++){let ce=i.get(ee[Z]);ce.__webglTexture&&(t.deleteTexture(ce.__webglTexture),a.memory.textures--),i.remove(ee[Z])}i.remove(R)}let X=0;function Q(){X=0}function xe(){return X}function Me(R){X=R}function nt(){let R=X;return R>=s.maxTextures&&We("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,R}function J(R){let x=[];return x.push(R.wrapS),x.push(R.wrapT),x.push(R.wrapR||0),x.push(R.magFilter),x.push(R.minFilter),x.push(R.anisotropy),x.push(R.internalFormat),x.push(R.format),x.push(R.type),x.push(R.generateMipmaps),x.push(R.mipmapsAutoUpdate),x.push(R.premultiplyAlpha),x.push(R.flipY),x.push(R.unpackAlignment),x.push(R.colorSpace),x.join()}function ge(R,x){let O=i.get(R);if(R.isVideoTexture&&Qt(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&O.__version!==R.version){let ee=R.image;if(ee===null)We("WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)We("WebGLRenderer: Texture marked for update but image is incomplete");else{Ut(O,R,x);return}}else R.isExternalTexture&&(O.__webglTexture=R.sourceTexture?R.sourceTexture:null);n.bindTexture(t.TEXTURE_2D,O.__webglTexture,t.TEXTURE0+x)}function Te(R,x){let O=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&O.__version!==R.version){Ut(O,R,x);return}else R.isExternalTexture&&(O.__webglTexture=R.sourceTexture?R.sourceTexture:null);n.bindTexture(t.TEXTURE_2D_ARRAY,O.__webglTexture,t.TEXTURE0+x)}function Oe(R,x){let O=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&O.__version!==R.version){Ut(O,R,x);return}n.bindTexture(t.TEXTURE_3D,O.__webglTexture,t.TEXTURE0+x)}function _e(R,x){let O=i.get(R);if(R.version>0&&O.__version!==R.version){si(O,R,x);return}n.bindTexture(t.TEXTURE_CUBE_MAP,O.__webglTexture,t.TEXTURE0+x)}let Ye={[Ea]:t.REPEAT,[Hi]:t.CLAMP_TO_EDGE,[Lc]:t.MIRRORED_REPEAT},$t={[Ft]:t.NEAREST,[nh]:t.NEAREST_MIPMAP_NEAREST,[_f]:t.NEAREST_MIPMAP_LINEAR,[An]:t.LINEAR,[Z0]:t.LINEAR_MIPMAP_NEAREST,[Nr]:t.LINEAR_MIPMAP_LINEAR},ke={[tg]:t.NEVER,[Ef]:t.ALWAYS,[ng]:t.LESS,[wf]:t.LEQUAL,[ig]:t.EQUAL,[Tf]:t.GEQUAL,[sg]:t.GREATER,[rg]:t.NOTEQUAL};function _t(R,x){let O=x.magFilter,ee=x.minFilter;if(x.type===ei&&x.format!==$i&&x.format!==Ki&&e.has("OES_texture_float_linear")===!1&&((O!==Ft||ee!==Ft&&ee!==nh)&&Wi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),O=Ft,ee=ee!==Ft&&ee!==An&&x.mipmaps.length>0?nh:Ft),t.texParameteri(R,t.TEXTURE_WRAP_S,Ye[x.wrapS]),t.texParameteri(R,t.TEXTURE_WRAP_T,Ye[x.wrapT]),(R===t.TEXTURE_3D||R===t.TEXTURE_2D_ARRAY)&&t.texParameteri(R,t.TEXTURE_WRAP_R,Ye[x.wrapR]),t.texParameteri(R,t.TEXTURE_MAG_FILTER,$t[O]),t.texParameteri(R,t.TEXTURE_MIN_FILTER,$t[ee]),x.compareFunction&&(t.texParameteri(R,t.TEXTURE_COMPARE_MODE,t.COMPARE_REF_TO_TEXTURE),t.texParameteri(R,t.TEXTURE_COMPARE_FUNC,ke[x.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===Ft||x.minFilter!==_f&&x.minFilter!==Nr||x.type===ei&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||i.get(x).__currentAnisotropy){let Z=e.get("EXT_texture_filter_anisotropic");t.texParameterf(R,Z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),i.get(x).__currentAnisotropy=x.anisotropy}}}function It(R,x){let O=!1;R.__webglInit===void 0&&(R.__webglInit=!0,x.addEventListener("dispose",N),L(x));let ee=x.source,Z=p.get(ee);Z===void 0&&(Z={},p.set(ee,Z));let ae=J(x);if(ae!==R.__cacheKey){Z[ae]===void 0&&(Z[ae]={texture:t.createTexture(),usedTimes:0},a.memory.textures++,O=!0),Z[ae].usedTimes++;let ce=Z[R.__cacheKey];ce!==void 0&&(Z[R.__cacheKey].usedTimes--,ce.usedTimes===0&&V(x)),R.__cacheKey=ae,R.__webglTexture=Z[ae].texture}return O}function st(R,x,O){return Math.floor(Math.floor(R/O)/x)}function dn(R,x,O,ee){let ae=R.updateRanges;if(ae.length===0)n.texSubImage2D(t.TEXTURE_2D,0,0,0,x.width,x.height,O,ee,x.data);else{ae.sort((Se,C)=>Se.start-C.start);let ce=0;for(let Se=1;Se<ae.length;Se++){let C=ae[ce],q=ae[Se],te=C.start+C.count,ie=st(q.start,x.width,4),de=st(C.start,x.width,4);q.start<=te+1&&ie===de&&st(q.start+q.count-1,x.width,4)===ie?C.count=Math.max(C.count,q.start+q.count-C.start):(++ce,ae[ce]=q)}ae.length=ce+1;let Y=n.getParameter(t.UNPACK_ROW_LENGTH),j=n.getParameter(t.UNPACK_SKIP_PIXELS),oe=n.getParameter(t.UNPACK_SKIP_ROWS);n.pixelStorei(t.UNPACK_ROW_LENGTH,x.width);for(let Se=0,C=ae.length;Se<C;Se++){let q=ae[Se],te=Math.floor(q.start/4),ie=Math.ceil(q.count/4),de=te%x.width,fe=Math.floor(te/x.width),Ge=ie,ne=1;n.pixelStorei(t.UNPACK_SKIP_PIXELS,de),n.pixelStorei(t.UNPACK_SKIP_ROWS,fe),n.texSubImage2D(t.TEXTURE_2D,0,de,fe,Ge,ne,O,ee,x.data)}R.clearUpdateRanges(),n.pixelStorei(t.UNPACK_ROW_LENGTH,Y),n.pixelStorei(t.UNPACK_SKIP_PIXELS,j),n.pixelStorei(t.UNPACK_SKIP_ROWS,oe)}}function Ut(R,x,O){let ee=t.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(ee=t.TEXTURE_2D_ARRAY),x.isData3DTexture&&(ee=t.TEXTURE_3D);let Z=It(R,x),ae=x.source;n.bindTexture(ee,R.__webglTexture,t.TEXTURE0+O);let ce=i.get(ae);if(ae.version!==ce.__version||Z===!0){if(n.activeTexture(t.TEXTURE0+O),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){let ne=at.getPrimaries(at.workingColorSpace),je=x.colorSpace===As?null:at.getPrimaries(x.colorSpace),Pe=x.colorSpace===As||ne===je?t.NONE:t.BROWSER_DEFAULT_WEBGL;n.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,x.flipY),n.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),n.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pe)}n.pixelStorei(t.UNPACK_ALIGNMENT,x.unpackAlignment);let j=M(x.image,!1,s.maxTextureSize);j=ze(x,j);let oe=r.convert(x.format,x.colorSpace),Se=r.convert(x.type),C=S(x.internalFormat,oe,Se,x.normalized,x.colorSpace,x.isVideoTexture);_t(ee,x);let q,te=x.mipmaps,ie=x.isVideoTexture!==!0,de=ce.__version===void 0||Z===!0,fe=ae.dataReady,Ge=b(x,j);if(x.isDepthTexture)C=_(x.format===Ki,x.type),de&&(ie?n.texStorage2D(t.TEXTURE_2D,1,C,j.width,j.height):n.texImage2D(t.TEXTURE_2D,0,C,j.width,j.height,0,oe,Se,null));else if(x.isDataTexture)if(te.length>0){ie&&de&&n.texStorage2D(t.TEXTURE_2D,Ge,C,te[0].width,te[0].height);for(let ne=0,je=te.length;ne<je;ne++)q=te[ne],ie?fe&&n.texSubImage2D(t.TEXTURE_2D,ne,0,0,q.width,q.height,oe,Se,q.data):n.texImage2D(t.TEXTURE_2D,ne,C,q.width,q.height,0,oe,Se,q.data);x.generateMipmaps=!1}else ie?(de&&n.texStorage2D(t.TEXTURE_2D,Ge,C,j.width,j.height),fe&&dn(x,j,oe,Se)):n.texImage2D(t.TEXTURE_2D,0,C,j.width,j.height,0,oe,Se,j.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){ie&&de&&n.texStorage3D(t.TEXTURE_2D_ARRAY,Ge,C,te[0].width,te[0].height,j.depth);for(let ne=0,je=te.length;ne<je;ne++)if(q=te[ne],x.format!==Ii)if(oe!==null)if(ie){if(fe)if(x.layerUpdates.size>0){let Pe=Df(q.width,q.height,x.format,x.type);for(let pe of x.layerUpdates){let Ke=q.data.subarray(pe*Pe/q.data.BYTES_PER_ELEMENT,(pe+1)*Pe/q.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,ne,0,0,pe,q.width,q.height,1,oe,Ke)}}else n.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,ne,0,0,0,q.width,q.height,j.depth,oe,q.data)}else n.compressedTexImage3D(t.TEXTURE_2D_ARRAY,ne,C,q.width,q.height,j.depth,0,q.data,0,0);else We("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ie?fe&&n.texSubImage3D(t.TEXTURE_2D_ARRAY,ne,0,0,0,q.width,q.height,j.depth,oe,Se,q.data):n.texImage3D(t.TEXTURE_2D_ARRAY,ne,C,q.width,q.height,j.depth,0,oe,Se,q.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{ie&&de&&n.texStorage2D(t.TEXTURE_2D,Ge,C,te[0].width,te[0].height);for(let ne=0,je=te.length;ne<je;ne++)q=te[ne],x.format!==Ii?oe!==null?ie?fe&&n.compressedTexSubImage2D(t.TEXTURE_2D,ne,0,0,q.width,q.height,oe,q.data):n.compressedTexImage2D(t.TEXTURE_2D,ne,C,q.width,q.height,0,q.data):We("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ie?fe&&n.texSubImage2D(t.TEXTURE_2D,ne,0,0,q.width,q.height,oe,Se,q.data):n.texImage2D(t.TEXTURE_2D,ne,C,q.width,q.height,0,oe,Se,q.data)}else if(x.isDataArrayTexture)if(ie){if(de&&n.texStorage3D(t.TEXTURE_2D_ARRAY,Ge,C,j.width,j.height,j.depth),fe)if(x.layerUpdates.size>0){let ne=Df(j.width,j.height,x.format,x.type);for(let je of x.layerUpdates){let Pe=j.data.subarray(je*ne/j.data.BYTES_PER_ELEMENT,(je+1)*ne/j.data.BYTES_PER_ELEMENT);n.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,je,j.width,j.height,1,oe,Se,Pe)}x.clearLayerUpdates()}else n.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,oe,Se,j.data)}else n.texImage3D(t.TEXTURE_2D_ARRAY,0,C,j.width,j.height,j.depth,0,oe,Se,j.data);else if(x.isData3DTexture)ie?(de&&n.texStorage3D(t.TEXTURE_3D,Ge,C,j.width,j.height,j.depth),fe&&n.texSubImage3D(t.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,oe,Se,j.data)):n.texImage3D(t.TEXTURE_3D,0,C,j.width,j.height,j.depth,0,oe,Se,j.data);else if(x.isFramebufferTexture){if(de)if(ie)n.texStorage2D(t.TEXTURE_2D,Ge,C,j.width,j.height);else{let ne=j.width,je=j.height;for(let Pe=0;Pe<Ge;Pe++)n.texImage2D(t.TEXTURE_2D,Pe,C,ne,je,0,oe,Se,null),ne>>=1,je>>=1}}else if(x.isHTMLTexture){if(typeof t.texElementSubImage2D=="function"){let ne=t.canvas;if(ne.getAttribute("content")!=="drawable"&&ne.setAttribute("content","drawable"),j.hasAttribute("drawable")||j.setAttribute("drawable",""),j.parentNode!==ne){ne.appendChild(j),u.add(x),ne.onpaint=Ke=>{let Xt=Ke.changedElements;for(let xi of u)Xt.includes(xi.image)&&(xi.needsUpdate=!0)},ne.requestPaint();return}let je;try{je=ne.getElementImageDefaultSize(j)}catch(Ke){if(Ke.name!=="InvalidStateError")throw Ke;ne.requestPaint();return}let Pe=Math.ceil(je.width),pe=Math.ceil(je.height);if(Pe===0||pe===0)return;(de||R.__width!==Pe||R.__height!==pe)&&(n.texImage2D(t.TEXTURE_2D,0,t.RGBA8,Pe,pe,0,t.RGBA,t.UNSIGNED_BYTE,null),R.__width=Pe,R.__height=pe),t.texElementSubImage2D(t.TEXTURE_2D,0,0,0,j,{width:Pe,height:pe}),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE)}}else if(te.length>0){if(ie&&de){let ne=Xe(te[0]);n.texStorage2D(t.TEXTURE_2D,Ge,C,ne.width,ne.height)}for(let ne=0,je=te.length;ne<je;ne++)q=te[ne],ie?fe&&n.texSubImage2D(t.TEXTURE_2D,ne,0,0,oe,Se,q):n.texImage2D(t.TEXTURE_2D,ne,C,oe,Se,q);x.generateMipmaps=!1}else if(ie){if(de){let ne=Xe(j);n.texStorage2D(t.TEXTURE_2D,Ge,C,ne.width,ne.height)}fe&&n.texSubImage2D(t.TEXTURE_2D,0,0,0,oe,Se,j)}else n.texImage2D(t.TEXTURE_2D,0,C,oe,Se,j);E(x)&&x.mipmapsAutoUpdate===!0&&w(ee),ce.__version=ae.version,x.onUpdate&&x.onUpdate(x)}R.__version=x.version}function si(R,x,O){if(x.image.length!==6)return;let ee=It(R,x),Z=x.source;n.bindTexture(t.TEXTURE_CUBE_MAP,R.__webglTexture,t.TEXTURE0+O);let ae=i.get(Z);if(Z.version!==ae.__version||ee===!0){n.activeTexture(t.TEXTURE0+O);let ce=at.getPrimaries(at.workingColorSpace),Y=x.colorSpace===As?null:at.getPrimaries(x.colorSpace),j=x.colorSpace===As||ce===Y?t.NONE:t.BROWSER_DEFAULT_WEBGL;n.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,x.flipY),n.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),n.pixelStorei(t.UNPACK_ALIGNMENT,x.unpackAlignment),n.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let oe=x.isCompressedTexture||x.image[0].isCompressedTexture,Se=x.image[0]&&x.image[0].isDataTexture,C=[];for(let pe=0;pe<6;pe++)!oe&&!Se?C[pe]=M(x.image[pe],!0,s.maxCubemapSize):C[pe]=Se?x.image[pe].image:x.image[pe],C[pe]=ze(x,C[pe]);let q=C[0],te=r.convert(x.format,x.colorSpace),ie=r.convert(x.type),de=S(x.internalFormat,te,ie,x.normalized,x.colorSpace),fe=x.isVideoTexture!==!0,Ge=ae.__version===void 0||ee===!0,ne=Z.dataReady,je=b(x,q);_t(t.TEXTURE_CUBE_MAP,x);let Pe;if(x.isDepthTexture){if(de=_(x.format===Ki,x.type),Ge)if(fe)n.texStorage2D(t.TEXTURE_CUBE_MAP,1,de,q.width,q.height);else for(let pe=0;pe<6;pe++)n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,de,q.width,q.height,0,te,ie,null)}else if(oe){fe&&Ge&&n.texStorage2D(t.TEXTURE_CUBE_MAP,je,de,q.width,q.height);for(let pe=0;pe<6;pe++){Pe=C[pe].mipmaps;for(let Ke=0;Ke<Pe.length;Ke++){let Xt=Pe[Ke];x.format!==Ii?te!==null?fe?ne&&n.compressedTexSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Ke,0,0,Xt.width,Xt.height,te,Xt.data):n.compressedTexImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Ke,de,Xt.width,Xt.height,0,Xt.data):We("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):fe?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Ke,0,0,Xt.width,Xt.height,te,ie,Xt.data):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Ke,de,Xt.width,Xt.height,0,te,ie,Xt.data)}}}else{if(Pe=x.mipmaps,fe&&Ge){Pe.length>0&&je++;let pe=Xe(C[0]);n.texStorage2D(t.TEXTURE_CUBE_MAP,je,de,pe.width,pe.height)}for(let pe=0;pe<6;pe++)if(Se){fe?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,C[pe].width,C[pe].height,te,ie,C[pe].data):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,de,C[pe].width,C[pe].height,0,te,ie,C[pe].data);for(let Ke=0;Ke<Pe.length;Ke++){let xi=Pe[Ke].image[pe].image;fe?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Ke+1,0,0,xi.width,xi.height,te,ie,xi.data):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Ke+1,de,xi.width,xi.height,0,te,ie,xi.data)}}else{fe?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,te,ie,C[pe]):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,de,te,ie,C[pe]);for(let Ke=0;Ke<Pe.length;Ke++){let Xt=Pe[Ke];fe?ne&&n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Ke+1,0,0,te,ie,Xt.image[pe]):n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Ke+1,de,te,ie,Xt.image[pe])}}}E(x)&&x.mipmapsAutoUpdate===!0&&w(t.TEXTURE_CUBE_MAP),ae.__version=Z.version,x.onUpdate&&x.onUpdate(x)}R.__version=x.version}function Pt(R,x,O,ee,Z,ae){let ce=r.convert(O.format,O.colorSpace),Y=r.convert(O.type),j=S(O.internalFormat,ce,Y,O.normalized,O.colorSpace),oe=i.get(x),Se=i.get(O);if(Se.__renderTarget=x,!oe.__hasExternalTextures){let C=Math.max(1,x.width>>ae),q=Math.max(1,x.height>>ae);Z===t.TEXTURE_3D||Z===t.TEXTURE_2D_ARRAY?n.texImage3D(Z,ae,j,C,q,x.depth,0,ce,Y,null):n.texImage2D(Z,ae,j,C,q,0,ce,Y,null)}n.bindFramebuffer(t.FRAMEBUFFER,R),le(x)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,ee,Z,Se.__webglTexture,0,Dt(x)):(Z===t.TEXTURE_2D||Z>=t.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=t.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&t.framebufferTexture2D(t.FRAMEBUFFER,ee,Z,Se.__webglTexture,ae),n.bindFramebuffer(t.FRAMEBUFFER,null)}function vi(R,x,O){if(t.bindRenderbuffer(t.RENDERBUFFER,R),x.depthBuffer){let ee=x.depthTexture,Z=ee&&ee.isDepthTexture?ee.type:null,ae=_(x.stencilBuffer,Z),ce=x.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;le(x)?o.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,Dt(x),ae,x.width,x.height):O?t.renderbufferStorageMultisample(t.RENDERBUFFER,Dt(x),ae,x.width,x.height):t.renderbufferStorage(t.RENDERBUFFER,ae,x.width,x.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,ce,t.RENDERBUFFER,R)}else{let ee=x.textures;for(let Z=0;Z<ee.length;Z++){let ae=ee[Z],ce=r.convert(ae.format,ae.colorSpace),Y=r.convert(ae.type),j=S(ae.internalFormat,ce,Y,ae.normalized,ae.colorSpace);le(x)?o.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,Dt(x),j,x.width,x.height):O?t.renderbufferStorageMultisample(t.RENDERBUFFER,Dt(x),j,x.width,x.height):t.renderbufferStorage(t.RENDERBUFFER,j,x.width,x.height)}}t.bindRenderbuffer(t.RENDERBUFFER,null)}function fn(R,x,O){let ee=x.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(t.FRAMEBUFFER,R),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let Z=i.get(x.depthTexture);Z.__renderTarget=x;let ae=ee?x.depthTexture.image[0]:x.depthTexture.image;(!Z.__webglTexture||ae.width!==x.width||ae.height!==x.height)&&(ae.width=x.width,ae.height=x.height,x.depthTexture.needsUpdate=!0),ee?_e(x.depthTexture,0):ge(x.depthTexture,0);let ce=Z.__webglTexture,Y=Dt(x),j=ee?t.TEXTURE_CUBE_MAP_POSITIVE_X+O:t.TEXTURE_2D,oe=x.depthTexture.format===Ki?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;if(x.depthTexture.format===$i)le(x)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,oe,j,ce,0,Y):t.framebufferTexture2D(t.FRAMEBUFFER,oe,j,ce,0);else if(x.depthTexture.format===Ki)le(x)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,oe,j,ce,0,Y):t.framebufferTexture2D(t.FRAMEBUFFER,oe,j,ce,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Yn(R){let x=i.get(R),O=R.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==R.depthTexture){let ee=R.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),ee){let Z=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,ee.removeEventListener("dispose",Z)};ee.addEventListener("dispose",Z),x.__depthDisposeCallback=Z}x.__boundDepthTexture=ee}if(R.depthTexture&&!x.__autoAllocateDepthBuffer)if(O)for(let ee=0;ee<6;ee++)fn(x.__webglFramebuffer[ee],R,ee);else R.texture.mipmaps.length>0?fn(x.__webglFramebuffer[0],R,0):fn(x.__webglFramebuffer,R,0);else if(O){x.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(n.bindFramebuffer(t.FRAMEBUFFER,x.__webglFramebuffer[ee]),x.__webglDepthbuffer[ee]===void 0)x.__webglDepthbuffer[ee]=t.createRenderbuffer(),vi(x.__webglDepthbuffer[ee],R,!1);else{let Z=R.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,ae=x.__webglDepthbuffer[ee];t.bindRenderbuffer(t.RENDERBUFFER,ae),t.framebufferRenderbuffer(t.FRAMEBUFFER,Z,t.RENDERBUFFER,ae)}}else if(R.texture.mipmaps.length>0?n.bindFramebuffer(t.FRAMEBUFFER,x.__webglFramebuffer[0]):n.bindFramebuffer(t.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=t.createRenderbuffer(),vi(x.__webglDepthbuffer,R,!1);else{let Z=R.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,ae=x.__webglDepthbuffer;t.bindRenderbuffer(t.RENDERBUFFER,ae),t.framebufferRenderbuffer(t.FRAMEBUFFER,Z,t.RENDERBUFFER,ae)}n.bindFramebuffer(t.FRAMEBUFFER,null)}function ri(R,x,O){let ee=i.get(R);x!==void 0&&Pt(ee.__webglFramebuffer,R,R.texture,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,0),O!==void 0&&Yn(R)}function ai(R){let x=R.texture,O=i.get(R),ee=i.get(x);R.addEventListener("dispose",P),L(R);let Z=R.textures,ae=R.isWebGLCubeRenderTarget===!0,ce=Z.length>1;if(ce||(ee.__webglTexture===void 0&&(ee.__webglTexture=t.createTexture()),ee.__version=x.version,a.memory.textures++),ae){O.__webglFramebuffer=[];for(let Y=0;Y<6;Y++)if(x.mipmaps.length>0){O.__webglFramebuffer[Y]=[];for(let j=0;j<x.mipmaps.length;j++)O.__webglFramebuffer[Y][j]=t.createFramebuffer()}else O.__webglFramebuffer[Y]=t.createFramebuffer()}else{if(x.mipmaps.length>0){O.__webglFramebuffer=[];for(let Y=0;Y<x.mipmaps.length;Y++)O.__webglFramebuffer[Y]=t.createFramebuffer()}else O.__webglFramebuffer=t.createFramebuffer();if(ce)for(let Y=0,j=Z.length;Y<j;Y++){let oe=i.get(Z[Y]);oe.__webglTexture===void 0&&(oe.__webglTexture=t.createTexture(),a.memory.textures++)}if(R.samples>0&&le(R)===!1){O.__webglMultisampledFramebuffer=t.createFramebuffer(),O.__webglColorRenderbuffer=[],n.bindFramebuffer(t.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let Y=0;Y<Z.length;Y++){let j=Z[Y];O.__webglColorRenderbuffer[Y]=t.createRenderbuffer(),t.bindRenderbuffer(t.RENDERBUFFER,O.__webglColorRenderbuffer[Y]);let oe=r.convert(j.format,j.colorSpace),Se=r.convert(j.type),C=S(j.internalFormat,oe,Se,j.normalized,j.colorSpace,R.isXRRenderTarget===!0),q=Dt(R);t.renderbufferStorageMultisample(t.RENDERBUFFER,q,C,R.width,R.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+Y,t.RENDERBUFFER,O.__webglColorRenderbuffer[Y])}t.bindRenderbuffer(t.RENDERBUFFER,null),R.depthBuffer&&(O.__webglDepthRenderbuffer=t.createRenderbuffer(),vi(O.__webglDepthRenderbuffer,R,!0)),n.bindFramebuffer(t.FRAMEBUFFER,null)}}if(ae){n.bindTexture(t.TEXTURE_CUBE_MAP,ee.__webglTexture),_t(t.TEXTURE_CUBE_MAP,x);for(let Y=0;Y<6;Y++)if(x.mipmaps.length>0)for(let j=0;j<x.mipmaps.length;j++)Pt(O.__webglFramebuffer[Y][j],R,x,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+Y,j);else Pt(O.__webglFramebuffer[Y],R,x,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0);E(x)?w(t.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&t.texParameteri(t.TEXTURE_CUBE_MAP,t.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),n.unbindTexture()}else if(ce){for(let Y=0,j=Z.length;Y<j;Y++){let oe=Z[Y],Se=i.get(oe),C=t.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(C=R.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),n.bindTexture(C,Se.__webglTexture),_t(C,oe),Pt(O.__webglFramebuffer,R,oe,t.COLOR_ATTACHMENT0+Y,C,0),E(oe)&&w(C)}n.unbindTexture()}else{let Y=t.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(Y=R.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),n.bindTexture(Y,ee.__webglTexture),_t(Y,x),x.mipmaps.length>0)for(let j=0;j<x.mipmaps.length;j++)Pt(O.__webglFramebuffer[j],R,x,t.COLOR_ATTACHMENT0,Y,j);else Pt(O.__webglFramebuffer,R,x,t.COLOR_ATTACHMENT0,Y,0);E(x)?w(Y):x.mipmaps.length>0&&t.texParameteri(Y,t.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),n.unbindTexture()}R.depthBuffer&&Yn(R)}function F(R){let x=R.textures;for(let O=0,ee=x.length;O<ee;O++){let Z=x[O];if(E(Z)&&Z.mipmapsAutoUpdate===!0){let ae=A(R),ce=i.get(Z).__webglTexture;n.bindTexture(ae,ce),w(ae),n.unbindTexture()}}}let oi=[];function Lt(R){if(R.samples>0){if(le(R)===!1){let x=R.textures,O=R.width,ee=R.height,Z=t.COLOR_BUFFER_BIT,ae=R.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,ce=i.get(R),Y=x.length>1;if(Y)for(let oe=0;oe<x.length;oe++)n.bindFramebuffer(t.FRAMEBUFFER,ce.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+oe,t.RENDERBUFFER,null),n.bindFramebuffer(t.FRAMEBUFFER,ce.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+oe,t.TEXTURE_2D,null,0);n.bindFramebuffer(t.READ_FRAMEBUFFER,ce.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?n.bindFramebuffer(t.DRAW_FRAMEBUFFER,ce.__webglFramebuffer[0]):n.bindFramebuffer(t.DRAW_FRAMEBUFFER,ce.__webglFramebuffer);for(let oe=0;oe<x.length;oe++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(Z|=t.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(Z|=t.STENCIL_BUFFER_BIT)),Y){t.framebufferRenderbuffer(t.READ_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,ce.__webglColorRenderbuffer[oe]);let Se=i.get(x[oe]).__webglTexture;t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,Se,0)}t.blitFramebuffer(0,0,O,ee,0,0,O,ee,Z,t.NEAREST),l===!0&&(oi.length=0,oi.push(t.COLOR_ATTACHMENT0+oe),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&oi.push(ae),t.invalidateFramebuffer(t.READ_FRAMEBUFFER,oi))}if(n.bindFramebuffer(t.READ_FRAMEBUFFER,null),n.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),Y)for(let oe=0;oe<x.length;oe++){n.bindFramebuffer(t.FRAMEBUFFER,ce.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+oe,t.RENDERBUFFER,ce.__webglColorRenderbuffer[oe]);let Se=i.get(x[oe]).__webglTexture;n.bindFramebuffer(t.FRAMEBUFFER,ce.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+oe,t.TEXTURE_2D,Se,0)}n.bindFramebuffer(t.DRAW_FRAMEBUFFER,ce.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let x=R.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER,[x])}}}function Dt(R){return Math.min(s.maxSamples,R.samples)}function le(R){let x=i.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function Qt(R){let x=a.render.frame;h.get(R)!==x&&(h.set(R,x),R.update())}function ze(R,x){let O=R.colorSpace,ee=R.format,Z=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||O!==Io&&O!==As&&(at.getTransfer(O)===mt?(ee!==Ii||Z!==Gn)&&We("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ve("WebGLTextures: Unsupported texture color space:",O)),x}function Xe(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=nt,this.resetTextureUnits=Q,this.getTextureUnits=xe,this.setTextureUnits=Me,this.setTexture2D=ge,this.setTexture2DArray=Te,this.setTexture3D=Oe,this.setTextureCube=_e,this.rebindTextures=ri,this.setupRenderTarget=ai,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=Lt,this.setupDepthRenderbuffer=Yn,this.setupFrameBufferTexture=Pt,this.useMultisampledRTT=le,this.dispose=G}function N3(t,e){function n(i,s=As){let r,a=at.getTransfer(s);if(i===Gn)return t.UNSIGNED_BYTE;if(i===sh)return t.UNSIGNED_SHORT_4_4_4_4;if(i===rh)return t.UNSIGNED_SHORT_5_5_5_1;if(i===yf)return t.UNSIGNED_INT_5_9_9_9_REV;if(i===Mf)return t.UNSIGNED_INT_10F_11F_11F_REV;if(i===vf)return t.BYTE;if(i===xf)return t.SHORT;if(i===Oa)return t.UNSIGNED_SHORT;if(i===ih)return t.INT;if(i===Ri)return t.UNSIGNED_INT;if(i===ei)return t.FLOAT;if(i===Ci)return t.HALF_FLOAT;if(i===Sf)return t.ALPHA;if(i===bf)return t.RGB;if(i===Ii)return t.RGBA;if(i===$i)return t.DEPTH_COMPONENT;if(i===Ki)return t.DEPTH_STENCIL;if(i===ah)return t.RED;if(i===oh)return t.RED_INTEGER;if(i===ar)return t.RG;if(i===lh)return t.RG_INTEGER;if(i===ch)return t.RGBA_INTEGER;if(i===nl||i===il||i===sl||i===rl)if(a===mt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===nl)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===il)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===sl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===rl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===nl)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===il)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===sl)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===rl)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===hh||i===uh||i===dh||i===fh)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===hh)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===uh)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===dh)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===fh)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===ph||i===mh||i===gh||i===_h||i===vh||i===al||i===xh)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===ph||i===mh)return a===mt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===gh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===_h)return r.COMPRESSED_R11_EAC;if(i===vh)return r.COMPRESSED_SIGNED_R11_EAC;if(i===al)return r.COMPRESSED_RG11_EAC;if(i===xh)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===yh||i===Mh||i===Sh||i===bh||i===wh||i===Th||i===Eh||i===Ah||i===Rh||i===Ch||i===Ih||i===Ph||i===Lh||i===Dh)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===yh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Mh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Sh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===bh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===wh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Th)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Eh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Ah)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Rh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ch)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Ih)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Ph)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Lh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Dh)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Nh||i===Fh||i===Uh)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Nh)return a===mt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Fh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Uh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Oh||i===Bh||i===ol||i===kh)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Oh)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Bh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ol)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===kh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Fr?t.UNSIGNED_INT_24_8:t[i]!==void 0?t[i]:null}return{convert:n}}var F3=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,U3=`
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

}`,Hf=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,n){if(this.texture===null){let i=new Xo(e.texture);(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let n=e.cameras[0].viewport,i=new Ji({vertexShader:F3,fragmentShader:U3,uniforms:{depthColor:{value:this.texture},depthWidth:{value:n.z},depthHeight:{value:n.w}}});this.mesh=new it(new ji(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Wf=class extends Xi{constructor(e,n){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,p=null,g=null,v=typeof XRWebGLBinding<"u",f=new Hf,m={},M=n.getContextAttributes(),E=null,w=null,A=[],S=[],_=new Je,b=null,L=null,T=new En;T.viewport=new bt;let N=new En;N.viewport=new bt;let P=[T,N],I=new eh,U=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let ge=A[J];return ge===void 0&&(ge=new Ia,A[J]=ge),ge.getTargetRaySpace()},this.getControllerGrip=function(J){let ge=A[J];return ge===void 0&&(ge=new Ia,A[J]=ge),ge.getGripSpace()},this.getHand=function(J){let ge=A[J];return ge===void 0&&(ge=new Ia,A[J]=ge),ge.getHandSpace()};function $(J){let ge=S.indexOf(J.inputSource);if(ge===-1)return;let Te=A[ge];Te!==void 0&&(Te.update(J.inputSource,J.frame,c||a),Te.dispatchEvent({type:J.type,data:J.inputSource}))}function V(){s.removeEventListener("select",$),s.removeEventListener("selectstart",$),s.removeEventListener("selectend",$),s.removeEventListener("squeeze",$),s.removeEventListener("squeezestart",$),s.removeEventListener("squeezeend",$),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",K);for(let J=0;J<A.length;J++){let ge=S[J];ge!==null&&(S[J]=null,A[J].disconnect(ge))}U=null,G=null,f.reset();for(let J in m)delete m[J];if(e.setRenderTarget(E),p=null,d=null,u=null,s=null,w=null,nt.stop(),i.isPresenting=!1,e.setPixelRatio(b),e.setSize(_.width,_.height,!1),L!==null){let J=L.camera;J.fov=L.fov,J.zoom=L.zoom,J.updateProjectionMatrix(),L=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,i.isPresenting===!0&&We("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){o=J,i.isPresenting===!0&&We("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(J){c=J},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(s,n)),u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(E=e.getRenderTarget(),s.addEventListener("select",$),s.addEventListener("selectstart",$),s.addEventListener("selectend",$),s.addEventListener("squeeze",$),s.addEventListener("squeezestart",$),s.addEventListener("squeezeend",$),s.addEventListener("end",V),s.addEventListener("inputsourceschange",K),M.xrCompatible!==!0&&await n.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(_),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let Te=null,Oe=null,_e=null;M.depth&&(_e=M.stencil?n.DEPTH24_STENCIL8:n.DEPTH_COMPONENT24,Te=M.stencil?Ki:$i,Oe=M.stencil?Fr:Ri);let Ye={colorFormat:n.RGBA8,depthFormat:_e,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Ye),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),w=new Kn(d.textureWidth,d.textureHeight,{format:Ii,type:Gn,depthTexture:new ws(d.textureWidth,d.textureHeight,Oe,void 0,void 0,void 0,void 0,void 0,void 0,Te),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Te={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,n,Te),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),w=new Kn(p.framebufferWidth,p.framebufferHeight,{format:Ii,type:Gn,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),nt.setContext(s),nt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};function K(J){for(let ge=0;ge<J.removed.length;ge++){let Te=J.removed[ge],Oe=S.indexOf(Te);Oe>=0&&(S[Oe]=null,A[Oe].disconnect(Te))}for(let ge=0;ge<J.added.length;ge++){let Te=J.added[ge],Oe=S.indexOf(Te);if(Oe===-1){for(let Ye=0;Ye<A.length;Ye++)if(Ye>=S.length){S.push(Te),Oe=Ye;break}else if(S[Ye]===null){S[Ye]=Te,Oe=Ye;break}if(Oe===-1)break}let _e=A[Oe];_e&&_e.connect(Te)}}function X(J,ge){ge===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(ge.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;let ge=J.near,Te=J.far;f.texture!==null&&(f.depthNear>0&&(ge=f.depthNear),f.depthFar>0&&(Te=f.depthFar)),I.near=N.near=T.near=ge,I.far=N.far=T.far=Te,(U!==I.near||G!==I.far)&&(s.updateRenderState({depthNear:I.near,depthFar:I.far}),U=I.near,G=I.far),I.layers.mask=J.layers.mask|6,T.layers.mask=I.layers.mask&-5,N.layers.mask=I.layers.mask&-3;let Oe=J.parent,_e=I.cameras;X(I,Oe);for(let Ye=0;Ye<_e.length;Ye++)X(_e[Ye],Oe);I.projectionMatrix.copy(T.projectionMatrix),I.projectionMatrixInverse.copy(T.projectionMatrixInverse),L===null&&J.isPerspectiveCamera&&(L={camera:J,fov:J.fov,zoom:J.zoom}),Q(J,I,Oe)};function Q(J,ge,Te){Te===null?J.matrix.copy(ge.matrixWorld):(J.matrix.copy(Te.matrixWorld),J.matrix.invert(),J.matrix.multiply(ge.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(ge.projectionMatrix),J.projectionMatrixInverse.copy(ge.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=Nc*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(d===null&&p===null))return l},this.setFoveation=function(J){l=J,d!==null&&(d.fixedFoveation=J),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=J)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(I)},this.getCameraTexture=function(J){return m[J]};let xe=null;function Me(J,ge){if(h=ge.getViewerPose(c||a),g=ge,h!==null){let Te=h.views;p!==null&&(e.setRenderTargetFramebuffer(w,p.framebuffer),e.setRenderTarget(w));let Oe=!1;Te.length!==I.cameras.length&&(I.cameras.length=0,Oe=!0);for(let ke=0;ke<Te.length;ke++){let _t=Te[ke],It=null;if(p!==null)It=p.getViewport(_t);else{let dn=u.getViewSubImage(d,_t);It=dn.viewport,ke===0&&(e.setRenderTargetTextures(w,dn.colorTexture,dn.depthStencilTexture),e.setRenderTarget(w))}let st=P[ke];st===void 0&&(st=new En,st.layers.enable(ke),st.viewport=new bt,P[ke]=st),st.matrix.fromArray(_t.transform.matrix),st.matrix.decompose(st.position,st.quaternion,st.scale),st.projectionMatrix.fromArray(_t.projectionMatrix),st.projectionMatrixInverse.copy(st.projectionMatrix).invert(),st.viewport.set(It.x,It.y,It.width,It.height),ke===0&&(I.matrix.copy(st.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),Oe===!0&&I.cameras.push(st)}let _e=s.enabledFeatures;if(_e&&_e.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){u=i.getBinding();let ke=u.getDepthInformation(Te[0]);ke&&ke.isValid&&ke.texture&&f.init(ke,s.renderState)}if(_e&&_e.includes("camera-access")&&v){e.state.unbindTexture(),u=i.getBinding();for(let ke=0;ke<Te.length;ke++){let _t=Te[ke].camera;if(_t){let It=m[_t];It||(It=new Xo,m[_t]=It);let st=u.getCameraImage(_t);It.sourceTexture=st}}}}for(let Te=0;Te<A.length;Te++){let Oe=S[Te],_e=A[Te];Oe!==null&&_e!==void 0&&_e.update(Oe,ge,c||a)}xe&&xe(J,ge),ge.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ge}),g=null}let nt=new Ug;nt.setAnimationLoop(Me),this.setAnimationLoop=function(J){xe=J},this.dispose=function(){}}},O3=new Mt,Xg=new $e;Xg.set(-1,0,0,0,1,0,0,0,1);function B3(t,e){function n(f,m){f.matrixAutoUpdate===!0&&f.updateMatrix(),m.value.copy(f.matrix)}function i(f,m){m.color.getRGB(f.fogColor.value,If(t)),m.isFog?(f.fogNear.value=m.near,f.fogFar.value=m.far):m.isFogExp2&&(f.fogDensity.value=m.density)}function s(f,m,M,E,w){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(f,m):m.isMeshLambertMaterial?(r(f,m),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(f,m),u(f,m)):m.isMeshPhongMaterial?(r(f,m),h(f,m),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(f,m),d(f,m),m.isMeshPhysicalMaterial&&p(f,m,w)):m.isMeshMatcapMaterial?(r(f,m),g(f,m)):m.isMeshDepthMaterial?r(f,m):m.isMeshDistanceMaterial?(r(f,m),v(f,m)):m.isMeshNormalMaterial?r(f,m):m.isLineBasicMaterial?(a(f,m),m.isLineDashedMaterial&&o(f,m)):m.isPointsMaterial?l(f,m,M,E):m.isSpriteMaterial?c(f,m):m.isShadowMaterial?(f.color.value.copy(m.color),f.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(f,m){f.opacity.value=m.opacity,m.color&&f.diffuse.value.copy(m.color),m.emissive&&f.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(f.map.value=m.map,n(m.map,f.mapTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,n(m.alphaMap,f.alphaMapTransform)),m.bumpMap&&(f.bumpMap.value=m.bumpMap,n(m.bumpMap,f.bumpMapTransform),f.bumpScale.value=m.bumpScale,m.side===Cn&&(f.bumpScale.value*=-1)),m.normalMap&&(f.normalMap.value=m.normalMap,n(m.normalMap,f.normalMapTransform),f.normalScale.value.copy(m.normalScale),m.side===Cn&&f.normalScale.value.negate()),m.displacementMap&&(f.displacementMap.value=m.displacementMap,n(m.displacementMap,f.displacementMapTransform),f.displacementScale.value=m.displacementScale,f.displacementBias.value=m.displacementBias),m.emissiveMap&&(f.emissiveMap.value=m.emissiveMap,n(m.emissiveMap,f.emissiveMapTransform)),m.specularMap&&(f.specularMap.value=m.specularMap,n(m.specularMap,f.specularMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest);let M=e.get(m),E=M.envMap,w=M.envMapRotation;E&&(f.envMap.value=E,f.envMapRotation.value.setFromMatrix4(O3.makeRotationFromEuler(w)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&f.envMapRotation.value.premultiply(Xg),f.reflectivity.value=m.reflectivity,f.ior.value=m.ior,f.refractionRatio.value=m.refractionRatio),m.lightMap&&(f.lightMap.value=m.lightMap,f.lightMapIntensity.value=m.lightMapIntensity,n(m.lightMap,f.lightMapTransform)),m.aoMap&&(f.aoMap.value=m.aoMap,f.aoMapIntensity.value=m.aoMapIntensity,n(m.aoMap,f.aoMapTransform))}function a(f,m){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,m.map&&(f.map.value=m.map,n(m.map,f.mapTransform))}function o(f,m){f.dashSize.value=m.dashSize,f.totalSize.value=m.dashSize+m.gapSize,f.scale.value=m.scale}function l(f,m,M,E){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,f.size.value=m.size*M,f.scale.value=E*.5,m.map&&(f.map.value=m.map,n(m.map,f.uvTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,n(m.alphaMap,f.alphaMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest)}function c(f,m){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,f.rotation.value=m.rotation,m.map&&(f.map.value=m.map,n(m.map,f.mapTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,n(m.alphaMap,f.alphaMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest)}function h(f,m){f.specular.value.copy(m.specular),f.shininess.value=Math.max(m.shininess,1e-4)}function u(f,m){m.gradientMap&&(f.gradientMap.value=m.gradientMap)}function d(f,m){f.metalness.value=m.metalness,m.metalnessMap&&(f.metalnessMap.value=m.metalnessMap,n(m.metalnessMap,f.metalnessMapTransform)),f.roughness.value=m.roughness,m.roughnessMap&&(f.roughnessMap.value=m.roughnessMap,n(m.roughnessMap,f.roughnessMapTransform)),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)}function p(f,m,M){f.ior.value=m.ior,m.diffuseRoughness>0&&(f.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(f.diffuseRoughnessMap.value=m.diffuseRoughnessMap,n(m.diffuseRoughnessMap,f.diffuseRoughnessMapTransform))),m.sheen>0&&(f.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),f.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(f.sheenColorMap.value=m.sheenColorMap,n(m.sheenColorMap,f.sheenColorMapTransform)),m.sheenRoughnessMap&&(f.sheenRoughnessMap.value=m.sheenRoughnessMap,n(m.sheenRoughnessMap,f.sheenRoughnessMapTransform))),m.clearcoat>0&&(f.clearcoat.value=m.clearcoat,f.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(f.clearcoatMap.value=m.clearcoatMap,n(m.clearcoatMap,f.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,n(m.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(f.clearcoatNormalMap.value=m.clearcoatNormalMap,n(m.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Cn&&f.clearcoatNormalScale.value.negate())),m.dispersion>0&&(f.dispersion.value=m.dispersion),m.retroreflectivity>0&&(f.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(f.iridescence.value=m.iridescence,f.iridescenceIOR.value=m.iridescenceIOR,f.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,f.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(f.iridescenceMap.value=m.iridescenceMap,n(m.iridescenceMap,f.iridescenceMapTransform)),m.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=m.iridescenceThicknessMap,n(m.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),m.transmission>0&&(f.transmission.value=m.transmission,f.transmissionSamplerMap.value=M.texture,f.transmissionSamplerSize.value.set(M.width,M.height),m.transmissionMap&&(f.transmissionMap.value=m.transmissionMap,n(m.transmissionMap,f.transmissionMapTransform)),f.thickness.value=m.thickness,m.thicknessMap&&(f.thicknessMap.value=m.thicknessMap,n(m.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=m.attenuationDistance,f.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(f.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(f.anisotropyMap.value=m.anisotropyMap,n(m.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=m.specularIntensity,f.specularColor.value.copy(m.specularColor),m.specularColorMap&&(f.specularColorMap.value=m.specularColorMap,n(m.specularColorMap,f.specularColorMapTransform)),m.specularIntensityMap&&(f.specularIntensityMap.value=m.specularIntensityMap,n(m.specularIntensityMap,f.specularIntensityMapTransform))}function g(f,m){m.matcap&&(f.matcap.value=m.matcap)}function v(f,m){let M=e.get(m).light;f.referencePosition.value.setFromMatrixPosition(M.matrixWorld),f.nearDistance.value=M.shadow.camera.near,f.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function k3(t,e,n,i){let s={},r={};function a(M,E){let w=E.program;i.uniformBlockBinding(M,w,s[M.id])}function o(M,E){let w=s[M.id];w===void 0&&(g(M),w=l(M),s[M.id]=w,M.addEventListener("dispose",f));let A=E.program;i.updateUBOMapping(M,A);let S=e.render.frame;r[M.id]!==S&&(c(M),r[M.id]=S)}function l(M){let E=t.createBuffer(),w=M.__size,A=M.usage;return t.bindBuffer(t.UNIFORM_BUFFER,E),t.bufferData(t.UNIFORM_BUFFER,w,A),t.bindBuffer(t.UNIFORM_BUFFER,null),E}function c(M){let E=s[M.id],w=M.uniforms,A=M.__cache;t.bindBuffer(t.UNIFORM_BUFFER,E);for(let S=0,_=w.length;S<_;S++){let b=w[S];if(Array.isArray(b))for(let L=0,T=b.length;L<T;L++)h(b[L],S,L,A);else h(b,S,0,A)}t.bindBuffer(t.UNIFORM_BUFFER,null)}function h(M,E,w,A){if(d(M,E,w,A)===!0){let S=M.__offset,_=M.value;if(Array.isArray(_)){let b=0;for(let L=0;L<_.length;L++){let T=_[L],N=v(T,!0);u(T,M.__data,b),b+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,M.__data,0);t.bufferSubData(t.UNIFORM_BUFFER,S,M.__data)}}function u(M,E,w){typeof M=="number"||typeof M=="boolean"?E[w]=M:M.isMatrix3?(E[w]=M.elements[0],E[w+1]=M.elements[1],E[w+2]=M.elements[2],E[w+3]=0,E[w+4]=M.elements[3],E[w+5]=M.elements[4],E[w+6]=M.elements[5],E[w+7]=0,E[w+8]=M.elements[6],E[w+9]=M.elements[7],E[w+10]=M.elements[8],E[w+11]=0):ArrayBuffer.isView(M)?E.set(M.subarray(0,E.length-w),w):M.toArray(E,w)}function d(M,E,w,A){let S=M.value,_=E+"_"+w;if(Array.isArray(S)){A[_]===void 0&&(A[_]=[]);let b=A[_],L=!1;for(let T=0;T<S.length;T++)p(S[T],b,T)===!0&&(L=!0);return L}return p(S,A,_)}function p(M,E,w){if(E[w]===void 0)return typeof M=="number"||typeof M=="boolean"?E[w]=M:ArrayBuffer.isView(M)?E[w]=M.slice():E[w]=M.clone(),!0;{let A=E[w];if(typeof M=="number"||typeof M=="boolean"){if(A!==M)return E[w]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(A.equals(M)===!1)return A.copy(M),!0}}return!1}function g(M){let E=M.uniforms,w=0,A=16;for(let _=0,b=E.length;_<b;_++){let L=Array.isArray(E[_])?E[_]:[E[_]];for(let T=0,N=L.length;T<N;T++){let P=L[T],I=Array.isArray(P.value)?P.value:[P.value],U=Array.isArray(E[_])||Array.isArray(P.value),G=w;for(let V=0,K=I.length;V<K;V++){let X=I[V],Q=v(X,U),xe=w%A,Me=xe%Q.boundary,nt=xe+Me;w+=Me,nt!==0&&A-nt<Q.storage&&(w+=A-nt),V===0&&(G=w),w+=Q.storage}let $=P.type==="int"?Int32Array:P.type==="uint"?Uint32Array:Float32Array;P.__data=new $((w-G)/Float32Array.BYTES_PER_ELEMENT),P.__offset=G}}let S=w%A;return S>0&&(w+=A-S),M.__size=w,M.__cache={},this}function v(M,E){let w={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(w.boundary=4,w.storage=4):M.isVector2?(w.boundary=8,w.storage=8):M.isVector3||M.isColor?(w.boundary=16,w.storage=12):M.isVector4?(w.boundary=16,w.storage=16):M.isMatrix3?(w.boundary=16,w.storage=48):M.isMatrix4?(w.boundary=16,w.storage=64):M.isTexture?We("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(w.boundary=16,w.storage=M.byteLength):We("WebGLRenderer: Unsupported uniform value type.",M),E===!0&&(w.boundary=16,w.storage=Math.ceil(w.storage/16)*16),w}function f(M){let E=M.target;E.removeEventListener("dispose",f),t.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function m(){for(let M in s)t.deleteBuffer(s[M]);s={},r={}}return{bind:a,update:o,dispose:m}}var z3=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Qi=null;function G3(){return Qi===null&&(Qi=new zo(z3,16,16,ar,Ci),Qi.name="DFG_LUT",Qi.minFilter=An,Qi.magFilter=An,Qi.wrapS=Hi,Qi.wrapT=Hi,Qi.generateMipmaps=!1,Qi.needsUpdate=!0),Qi}var qh=class{constructor(e={}){let{canvas:n=og(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:p=Gn}=e;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;let v=p,f=new Set([ch,lh,oh]),m=new Set([Gn,Ri,Oa,Fr,sh,rh]),M=new Uint32Array(4),E=new Int32Array(4),w={textures:[],min:[],max:[],resolution:[],intensity:[]},A=null,S=null,_=[],b=[],L=null;this.domElement=n,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Zi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,N=!1,P=null,I=null,U=null,G=null;this._outputColorSpace=Zn;let $=0,V=0,K=null,X=-1,Q=null,xe=new bt,Me=new bt,nt=null,J=new Ze(0),ge=0,Te=n.width,Oe=n.height,_e=1,Ye=null,$t=null,ke=new bt(0,0,Te,Oe),_t=new bt(0,0,Te,Oe),It=!1,st=new Qs,dn=new kc,Ut=!1,si=!1,Pt=new Mt,vi=new z,fn=new bt,Yn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ri=!1;function ai(){return K===null?_e:1}let F=i;function oi(y,D){return n.getContext(y,D)}let Lt,Dt,le,Qt,ze,Xe,R,x,O,ee,Z,ae,ce,Y,j,oe,Se,C,q,te,ie,de,fe;try{let y={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in n&&n.setAttribute("data-engine",`three.js r${"188"}`),n.addEventListener("webglcontextlost",je,!1),n.addEventListener("webglcontextrestored",Pe,!1),n.addEventListener("webglcontextcreationerror",pe,!1),F===null){let D="webgl2";if(F=oi(D,y),F===null)throw oi(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ge()}catch(y){throw n.removeEventListener("webglcontextlost",je,!1),n.removeEventListener("webglcontextrestored",Pe,!1),n.removeEventListener("webglcontextcreationerror",pe,!1),Ve("WebGLRenderer: "+y.message),y}function Ge(){Lt=new KS(F),Lt.init(),ie=new N3(F,Lt),Dt=new GS(F,Lt,e,ie),le=new L3(F,Lt),Dt.reversedDepthBuffer&&d&&le.buffers.depth.setReversed(!0),I=F.createFramebuffer(),U=F.createFramebuffer(),G=F.createFramebuffer(),Qt=new tb(F),ze=new v3,Xe=new D3(F,Lt,le,ze,Dt,ie,Qt),R=new ZS(T),x=new e2(F),de=new kS(F,x),O=new QS(F,x,Qt,de),ee=new ib(F,O,x,de,Qt),C=new nb(F,Dt,Xe),j=new VS(ze),Z=new _3(T,R,Lt,Dt,de,j),ae=new B3(T,ze),ce=new y3,Y=new E3(Lt),Se=new BS(T,R,le,ee,g,l),oe=new P3(T,ee,Dt),fe=new k3(F,Qt,Dt,le),q=new zS(F,Lt,Qt),te=new eb(F,Lt,Qt),Qt.programs=Z.programs,T.capabilities=Dt,T.extensions=Lt,T.properties=ze,T.renderLists=ce,T.shadowMap=oe,T.state=le,T.info=Qt}v!==Gn&&(L=new rb(v,n.width,n.height,o,s,r));let ne=new Wf(T,F);this.xr=ne,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let y=Lt.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){let y=Lt.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return _e},this.setPixelRatio=function(y){y===void 0||y===_e||(_e=y,this.setSize(Te,Oe,!1))},this.getSize=function(y){return y.set(Te,Oe)},this.setSize=function(y,D,W=!0){if(ne.isPresenting){We("WebGLRenderer: Can't change size while VR device is presenting.");return}Te=y,Oe=D,n.width=Math.floor(y*_e),n.height=Math.floor(D*_e),W===!0&&(n.style.width=y+"px",n.style.height=D+"px"),L!==null&&L.setSize(n.width,n.height),this.setViewport(0,0,y,D)},this.getDrawingBufferSize=function(y){return y.set(Te*_e,Oe*_e).floor()},this.setDrawingBufferSize=function(y,D,W){Te=y,Oe=D,_e=W,n.width=Math.floor(y*W),n.height=Math.floor(D*W),L!==null&&L.setSize(n.width,n.height),this.setViewport(0,0,y,D)},this.setEffects=function(y){if(v===Gn){Ve("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(y){for(let D=0;D<y.length;D++)if(y[D].isOutputPass===!0){We("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}L.setEffects(y||[])},this.getCurrentViewport=function(y){return y.copy(xe)},this.getViewport=function(y){return y.copy(ke)},this.setViewport=function(y,D,W,B){y.isVector4?ke.set(y.x,y.y,y.z,y.w):ke.set(y,D,W,B),le.viewport(xe.copy(ke).multiplyScalar(ai()).round())},this.getScissor=function(y){return y.copy(_t)},this.setScissor=function(y,D,W,B){y.isVector4?_t.set(y.x,y.y,y.z,y.w):_t.set(y,D,W,B),le.scissor(Me.copy(_t).multiplyScalar(ai()).round())},this.getScissorTest=function(){return It},this.setScissorTest=function(y){le.setScissorTest(It=y)},this.setOpaqueSort=function(y){Ye=y},this.setTransparentSort=function(y){$t=y},this.getClearColor=function(y){return y.copy(Se.getClearColor())},this.setClearColor=function(){Se.setClearColor(...arguments)},this.getClearAlpha=function(){return Se.getClearAlpha()},this.setClearAlpha=function(){Se.setClearAlpha(...arguments)},this.clear=function(y=!0,D=!0,W=!0){let B=0;if(y){let k=!1;if(K!==null){let he=K.texture.format;k=f.has(he)}if(k){let he=K.texture.type,Ee=m.has(he),ue=Se.getClearColor(),ve=Se.getClearAlpha(),Fe=ue.r,He=ue.g,rt=ue.b;Ee?(M[0]=Fe,M[1]=He,M[2]=rt,M[3]=ve,F.clearBufferuiv(F.COLOR,0,M)):(E[0]=Fe,E[1]=He,E[2]=rt,E[3]=ve,F.clearBufferiv(F.COLOR,0,E))}else B|=F.COLOR_BUFFER_BIT}D&&(B|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(B|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B!==0&&F.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(y){y.setRenderer(this),P=y},this.dispose=function(){n.removeEventListener("webglcontextlost",je,!1),n.removeEventListener("webglcontextrestored",Pe,!1),n.removeEventListener("webglcontextcreationerror",pe,!1),L!==null&&L.dispose(),Se.dispose(),ce.dispose(),Y.dispose(),Xe.dispose(),ze.dispose(),R.dispose(),ee.dispose(),O.dispose(),de.dispose(),fe.dispose(),Z.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",zm),ne.removeEventListener("sessionend",Gm),br.stop()};function je(y){y.preventDefault(),Rf("WebGLRenderer: Context Lost."),N=!0}function Pe(){Rf("WebGLRenderer: Context Restored."),N=!1;let y=Qt.autoReset,D=oe.enabled,W=oe.autoUpdate,B=oe.needsUpdate,k=oe.type;Ge(),Qt.autoReset=y,oe.enabled=D,oe.autoUpdate=W,oe.needsUpdate=B,oe.type=k}function pe(y){Ve("WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function Ke(y){let D=y.target;D.removeEventListener("dispose",Ke),Xt(D)}function Xt(y){xi(y),ze.remove(y)}function xi(y){let D=ze.get(y).programs;D!==void 0&&(D.forEach(function(W){Z.releaseProgram(W)}),(y.isShaderMaterial||y.isNodeMaterial)&&Z.releaseShaderCache(y))}this.renderBufferDirect=function(y,D,W,B,k,he){D===null&&(D=Yn);let Ee=k.isMesh&&k.matrixWorld.determinantAffine()<0,ue=sy(y,D,W,B,k);le.setMaterial(B,Ee);let ve=W.index,Fe=1;if(B.wireframe===!0){if(ve=O.getWireframeAttribute(W),ve===void 0)return;Fe=2}let He=W.drawRange,rt=W.attributes.position,Ie=He.start*Fe,tt=(He.start+He.count)*Fe;he!==null&&(Ie=Math.max(Ie,he.start*Fe),tt=Math.min(tt,(he.start+he.count)*Fe)),ve!==null?(Ie=Math.max(Ie,0),tt=Math.min(tt,ve.count)):rt!=null&&(Ie=Math.max(Ie,0),tt=Math.min(tt,rt.count));let Ot=tt-Ie;if(Ot<0||Ot===1/0)return;de.setup(k,B,ue,W,ve);let St,yt=q;if(ve!==null&&(St=x.get(ve),yt=te,yt.setIndex(St)),k.isMesh)B.wireframe===!0?(le.setLineWidth(B.wireframeLinewidth*ai()),yt.setMode(F.LINES)):yt.setMode(F.TRIANGLES);else if(k.isLine){let _n=B.linewidth;_n===void 0&&(_n=1),le.setLineWidth(_n*ai()),k.isLineSegments?yt.setMode(F.LINES):k.isLineLoop?yt.setMode(F.LINE_LOOP):yt.setMode(F.LINE_STRIP)}else k.isPoints?yt.setMode(F.POINTS):k.isSprite&&yt.setMode(F.TRIANGLES);if(k.isBatchedMesh)if(Lt.get("WEBGL_multi_draw"))yt.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{let _n=k._multiDrawStarts,Ae=k._multiDrawCounts,Tn=k._multiDrawCount,dt=ve?x.get(ve).bytesPerElement:1,wr=ze.get(B).currentProgram.getUniforms();for(let vn=0;vn<Tn;vn++)wr.setValue(F,"_gl_DrawID",vn),yt.render(_n[vn]/dt,Ae[vn])}else if(k.isInstancedMesh)yt.renderInstances(Ie,Ot,k.count);else if(W.isInstancedBufferGeometry){let _n=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Ae=Math.min(W.instanceCount,_n);yt.renderInstances(Ie,Ot,Ae)}else yt.render(Ie,Ot)};function km(y,D,W,B){P!==null&&y.isNodeMaterial&&P.setObject(B,y),Ut===!0&&j.setState(y,W,!1),y.transparent===!0&&y.side===zn&&y.forceSinglePass===!1?(y.side=Cn,y.needsUpdate=!0,vo(y,D,B),y.side=sr,y.needsUpdate=!0,vo(y,D,B),y.side=zn):vo(y,D,B)}this.compile=function(y,D,W=null){W===null&&(W=y),P!==null&&P.renderStart(y,D,W),S=Y.get(W),S.init(D),b.push(S),W.traverseVisible(function(k){k.isLight&&k.layers.test(D.layers)&&(S.pushLight(k),k.castShadow&&S.pushShadow(k))}),y!==W&&y.traverseVisible(function(k){k.isLight&&k.layers.test(D.layers)&&(S.pushLight(k),k.castShadow&&S.pushShadow(k))}),S.setupLights(),P!==null&&P.updateLights(S.state.lightsArray),si=this.localClippingEnabled,Ut=j.init(this.clippingPlanes,si),Ut===!0&&j.setGlobalState(this.clippingPlanes,D),P!==null&&oe.render(S.state.shadowsArray,W,D);let B=new Set;return y.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;let he=k.material;if(he)if(Array.isArray(he))for(let Ee=0;Ee<he.length;Ee++){let ue=he[Ee];km(ue,W,D,k),B.add(ue)}else km(he,W,D,k),B.add(he)}),S=b.pop(),P!==null&&P.renderEnd(),B},this.compileAsync=function(y,D,W=null){let B=this.compile(y,D,W);return new Promise(k=>{function he(){if(B.forEach(function(Ee){let ve=ze.get(Ee).currentProgram;(ve===void 0||ve.isReady())&&B.delete(Ee)}),B.size===0){k(y);return}setTimeout(he,10)}Lt.get("KHR_parallel_shader_compile")!==null?he():setTimeout(he,10)})};let bd=null;function ny(y){bd&&bd(y)}function zm(){br.stop()}function Gm(){br.start()}let br=new Ug;br.setAnimationLoop(ny),typeof self<"u"&&br.setContext(self),this.setAnimationLoop=function(y){bd=y,ne.setAnimationLoop(y),y===null?br.stop():br.start()},ne.addEventListener("sessionstart",zm),ne.addEventListener("sessionend",Gm),this.render=function(y,D){if(D!==void 0&&D.isCamera!==!0){Ve("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;P!==null&&P.renderStart(y,D);let W=ne.enabled===!0&&ne.isPresenting===!0,B=L!==null&&(K===null||W)&&L.begin(T,K);if(y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(L===null||L.isCompositing()===!1)&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(D),D=ne.getCamera()),y.isScene===!0&&y.onBeforeRender(T,y,D,K),S=Y.get(y,b.length),S.init(D),S.state.textureUnits=Xe.getTextureUnits(),b.push(S),Pt.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?dn.setFromArrayCamera(D):st.setFromProjectionMatrix(Pt,ci,D.reversedDepth),si=this.localClippingEnabled,Ut=j.init(this.clippingPlanes,si),A=ce.get(y,_.length),A.init(),_.push(A),this.info.render.frame++,ne.enabled===!0&&ne.isPresenting===!0){let Ee=T.xr.getDepthSensingMesh();Ee!==null&&wd(Ee,D,-1/0,T.sortObjects)}wd(y,D,0,T.sortObjects),A.finish(),P!==null&&P.updateLights(S.state.lightsArray),T.sortObjects===!0&&A.sort(Ye,$t),ri=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,ri&&Se.addToRenderList(A,y),this.info.autoReset===!0&&this.info.reset(),Ut===!0&&j.beginShadows();let k=S.state.shadowsArray;if(oe.render(k,y,D),Ut===!0&&j.endShadows(),(B&&L.hasRenderPass())===!1){let Ee=A.opaque,ue=A.transmissive;if(S.setupLights(),D.isArrayCamera){let ve=D.cameras;if(ue.length>0)for(let Fe=0,He=ve.length;Fe<He;Fe++){let rt=ve[Fe];Hm(Ee,ue,y,rt)}ri&&Se.render(y);for(let Fe=0,He=ve.length;Fe<He;Fe++){let rt=ve[Fe];Vm(A,y,rt,rt.viewport)}}else ue.length>0&&Hm(Ee,ue,y,D),ri&&Se.render(y),Vm(A,y,D)}K!==null&&V===0&&(Xe.updateMultisampleRenderTarget(K),Xe.updateRenderTargetMipmap(K)),B&&L.end(T),y.isScene===!0&&y.onAfterRender(T,y,D),de.resetDefaultState(),X=-1,Q=null,b.pop(),b.length>0?(S=b[b.length-1],Xe.setTextureUnits(S.state.textureUnits),Ut===!0&&j.setGlobalState(T.clippingPlanes,S.state.camera)):S=null,_.pop(),_.length>0?A=_[_.length-1]:A=null,P!==null&&P.renderEnd()};function wd(y,D,W,B){if(y.visible===!1)return;if(y.layers.test(D.layers)){if(y.isGroup)W=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(D);else if(y.isLight)S.pushLight(y),y.castShadow&&S.pushShadow(y);else if(y.isSprite){let Ee=D.isArrayCamera?dn:st;if(!y.frustumCulled||y.intersectsFrustum(Ee)){B&&fn.setFromMatrixPosition(y.matrixWorld).applyMatrix4(Pt);let ue=ee.update(y),ve=y.material;ve.visible&&A.push(y,ue,ve,W,fn.z,null,D)}}else if(y.isMesh||y.isLine||y.isPoints){let Ee=D.isArrayCamera?dn:st;if(!y.frustumCulled||y.intersectsFrustum(Ee)){let ue=ee.update(y),ve=y.material;if(B&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),fn.copy(y.boundingSphere.center)):(ue.boundingSphere===null&&ue.computeBoundingSphere(),fn.copy(ue.boundingSphere.center)),fn.applyMatrix4(y.matrixWorld).applyMatrix4(Pt)),Array.isArray(ve)){let Fe=ue.groups;for(let He=0,rt=Fe.length;He<rt;He++){let Ie=Fe[He],tt=ve[Ie.materialIndex];tt&&tt.visible&&A.push(y,ue,tt,W,fn.z,Ie,D)}}else ve.visible&&A.push(y,ue,ve,W,fn.z,null,D)}}}let he=y.children;for(let Ee=0,ue=he.length;Ee<ue;Ee++)wd(he[Ee],D,W,B)}function Vm(y,D,W,B){let{opaque:k,transmissive:he,transparent:Ee}=y;S.setupLightsView(W),Ut===!0&&j.setGlobalState(T.clippingPlanes,W),B&&le.viewport(xe.copy(B)),k.length>0&&ql(k,D,W),he.length>0&&ql(he,D,W),Ee.length>0&&ql(Ee,D,W),le.buffers.depth.setTest(!0),le.buffers.depth.setMask(!0),le.buffers.color.setMask(!0),le.setPolygonOffset(!1)}function Hm(y,D,W,B){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[B.id]===void 0){let Ie=Lt.has("EXT_color_buffer_half_float")||Lt.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[B.id]=new Kn(1,1,{generateMipmaps:!0,type:Ie?Ci:Gn,minFilter:Nr,samples:Math.max(4,Dt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:at.workingColorSpace})}let he=S.state.transmissionRenderTarget[B.id],Ee=B.viewport||xe;he.setSize(Ee.z*T.transmissionResolutionScale,Ee.w*T.transmissionResolutionScale);let ue=T.getRenderTarget(),ve=T.getActiveCubeFace(),Fe=T.getActiveMipmapLevel();T.setRenderTarget(he),T.getClearColor(J),ge=T.getClearAlpha(),ge<1&&T.setClearColor(16777215,.5),T.clear(),ri&&Se.render(W);let He=T.toneMapping;T.toneMapping=Zi;let rt=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),S.setupLightsView(B),Ut===!0&&j.setGlobalState(T.clippingPlanes,B),ql(y,W,B),Xe.updateMultisampleRenderTarget(he),Xe.updateRenderTargetMipmap(he),Lt.has("WEBGL_multisampled_render_to_texture")===!1){let Ie=!1;for(let tt=0,Ot=D.length;tt<Ot;tt++){let St=D[tt],{object:yt,geometry:_n,material:Ae,group:Tn}=St;if(Ae.side===zn&&yt.layers.test(B.layers)){let dt=Ae.side;Ae.side=Cn,Ae.needsUpdate=!0,Wm(yt,W,B,_n,Ae,Tn),Ae.side=dt,Ae.needsUpdate=!0,Ie=!0}}Ie===!0&&(Xe.updateMultisampleRenderTarget(he),Xe.updateRenderTargetMipmap(he))}T.setRenderTarget(ue,ve,Fe),T.setClearColor(J,ge),rt!==void 0&&(B.viewport=rt),T.toneMapping=He}function ql(y,D,W){let B=D.isScene===!0?D.overrideMaterial:null;for(let k=0,he=y.length;k<he;k++){let Ee=y[k],{object:ue,geometry:ve,group:Fe}=Ee,He=Ee.material;He.allowOverride===!0&&B!==null&&(He=B),ue.layers.test(W.layers)&&Wm(ue,D,W,ve,He,Fe)}}function Wm(y,D,W,B,k,he){P!==null&&k.isNodeMaterial&&P.setObject(y,k),y.onBeforeRender(T,D,W,B,k,he),y.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),k.onBeforeRender(T,D,W,B,y,he),k.transparent===!0&&k.side===zn&&k.forceSinglePass===!1?(k.side=Cn,k.needsUpdate=!0,T.renderBufferDirect(W,D,B,k,y,he),k.side=sr,k.needsUpdate=!0,T.renderBufferDirect(W,D,B,k,y,he),k.side=zn):T.renderBufferDirect(W,D,B,k,y,he),y.onAfterRender(T,D,W,B,k,he)}function $m(y){let D=0;for(let W of y)W.texture!==null&&D++;return D}function vo(y,D,W){D.isScene!==!0&&(D=Yn);let B=ze.get(y),k=S.state.lights,he=S.state.shadowsArray,Ee=k.state.version,ue=Z.getParameters(y,k.state,he,D,W,S.state.lightProbeGridArray),ve=Z.getProgramCacheKey(ue),Fe=B.programs;B.environment=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?D.environment:null,B.fog=D.fog;let He=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap;B.envMap=R.get(y.envMap||B.environment,He),B.envMapRotation=B.environment!==null&&y.envMap===null?D.environmentRotation:y.envMapRotation,Fe===void 0&&(y.addEventListener("dispose",Ke),Fe=new Map,B.programs=Fe,B.programVariants=new Map);let rt=Fe.get(ve);if(rt!==void 0){if(B.currentProgram===rt&&B.lightsStateVersion===Ee)return qm(y,ue),rt}else ue.uniforms=Z.getUniforms(y),P!==null&&y.isNodeMaterial&&P.build(y,W,ue),y.onBeforeCompile(ue,T),rt=Z.acquireProgram(ue,ve),Fe.set(ve,rt),B.uniforms=ue.uniforms;let Ie=B.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(Ie.clippingPlanes=j.uniform),qm(y,ue),B.needsLights=ay(y),B.lightsStateVersion=Ee,B.needsLights&&(Ie.ambientLightColor.value=k.state.ambient,Ie.sunLights.value=k.state.sun,Ie.sunLightShadows.value=k.state.sunShadow,Ie.directionalLights.value=k.state.directional,Ie.directionalLightShadows.value=k.state.directionalShadow,Ie.spotLights.value=k.state.spot,Ie.spotLightShadows.value=k.state.spotShadow,Ie.rectAreaLights.value=k.state.rectArea,Ie.ltc_1.value=k.state.rectAreaLTC1,Ie.ltc_2.value=k.state.rectAreaLTC2,Ie.pointLights.value=k.state.point,Ie.pointLightShadows.value=k.state.pointShadow,Ie.hemisphereLights.value=k.state.hemi,Ie.sunShadowMatrix.value=k.state.sunShadowMatrix,Ie.sunShadowCascade.value=k.state.sunShadowCascade,Ie.directionalShadowMatrix.value=k.state.directionalShadowMatrix,Ie.spotLightMatrix.value=k.state.spotLightMatrix,Ie.spotLightMap.value=k.state.spotLightMap,Ie.pointShadowMatrix.value=k.state.pointShadowMatrix),B.numLightProbeGrids=$m(S.state.lightProbeGridArray),B.currentProgram=rt,B.uniformsList=null,rt}function iy(y,D,W,B,k){let he=ze.get(y),Ee=he.currentProgram.id+","+B+","+k,ue=he.programVariants.get(Ee);return ue===void 0?(ue=vo(y,D,W),he.programVariants.set(Ee,ue)):(he.currentProgram=ue,he.uniformsList=null,he.outputColorSpace=B,he.toneMapping=k),ue}function Xm(y){if(y.uniformsList===null){let D=y.currentProgram.getUniforms();y.uniformsList=Ba.seqWithValue(D.seq,y.uniforms)}return y.uniformsList}function qm(y,D){let W=ze.get(y);W.outputColorSpace=D.outputColorSpace,W.batching=D.batching,W.batchingColor=D.batchingColor,W.instancing=D.instancing,W.instancingColor=D.instancingColor,W.instancingMorph=D.instancingMorph,W.skinning=D.skinning,W.morphTargets=D.morphTargets,W.morphNormals=D.morphNormals,W.morphColors=D.morphColors,W.morphTargetsCount=D.morphTargetsCount,W.numClippingPlanes=D.numClippingPlanes,W.numIntersection=D.numClipIntersection,W.vertexAlphas=D.vertexAlphas,W.vertexTangents=D.vertexTangents,W.toneMapping=D.toneMapping}function sy(y,D,W,B,k){D.isScene!==!0&&(D=Yn),Xe.resetTextureUnits();let he=D.fog,Ee=B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial?D.environment:null,ue=K===null?T.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:at.workingColorSpace,ve=B.isMeshStandardMaterial||B.isMeshLambertMaterial&&!B.envMap||B.isMeshPhongMaterial&&!B.envMap,Fe=R.get(B.envMap||Ee,ve),He=B.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,rt=!!W.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),Ie=!!W.morphAttributes.position,tt=!!W.morphAttributes.normal,Ot=!!W.morphAttributes.color,St=Zi;B.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(St=T.toneMapping);let yt=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,_n=yt!==void 0?yt.length:0,Ae=ze.get(B),Tn=S.state.lights;if(Ut===!0&&(si===!0||y!==Q)){let Tt=y===Q&&B.id===X;j.setState(B,y,Tt)}let dt=!1,wr=!1;B.version===Ae.__version?Ae.needsLights&&Ae.lightsStateVersion!==Tn.state.version||k.isBatchedMesh&&Ae.batching===!1||!k.isBatchedMesh&&Ae.batching===!0||k.isBatchedMesh&&Ae.batchingColor===!0&&k._colorsTexture===null||k.isBatchedMesh&&Ae.batchingColor===!1&&k._colorsTexture!==null||k.isInstancedMesh&&Ae.instancing===!1||!k.isInstancedMesh&&Ae.instancing===!0||k.isSkinnedMesh&&Ae.skinning===!1||!k.isSkinnedMesh&&Ae.skinning===!0||k.isInstancedMesh&&Ae.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&Ae.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&Ae.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&Ae.instancingMorph===!1&&k.morphTexture!==null||Ae.envMap!==Fe||B.fog===!0&&Ae.fog!==he||Ae.numClippingPlanes!==void 0&&(Ae.numClippingPlanes!==j.numPlanes||Ae.numIntersection!==j.numIntersection)||Ae.vertexAlphas!==He||Ae.vertexTangents!==rt||Ae.morphTargets!==Ie||Ae.morphNormals!==tt||Ae.morphColors!==Ot||Ae.morphTargetsCount!==_n||Ae.numLightProbeGrids!==$m(S.state.lightProbeGridArray)?dt=!0:(Ae.outputColorSpace!==ue||Ae.toneMapping!==St)&&(wr=!0):(dt=!0,Ae.__version=B.version);let vn=Ae.currentProgram;(dt===!0||wr===!0)&&(vn=wr===!0?iy(B,D,k,ue,St):vo(B,D,k),P&&B.isNodeMaterial&&P.onUpdateProgram(B,vn,Ae));let Yl=!1,$s=!1,Tr=!1,ct=vn.getUniforms(),ln=Ae.uniforms;if(le.useProgram(vn.program)&&(Yl=!0,$s=!0,Tr=!0),B.id!==X&&(X=B.id,$s=!0),Yl||Q!==y){le.buffers.depth.getReversed()&&y.reversedDepth!==!0&&(y._reversedDepth=!0,y.updateProjectionMatrix()),ct.setValue(F,"projectionMatrix",y.projectionMatrix),ct.setValue(F,"viewMatrix",y.matrixWorldInverse);let en=ct.map.cameraPosition;en!==void 0&&en.setValue(F,vi.setFromMatrixPosition(y.matrixWorld)),Dt.logarithmicDepthBuffer&&ct.setValue(F,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&ct.setValue(F,"isOrthographic",y.isOrthographicCamera===!0),Q!==y&&(Q=y,$s=!0,Tr=!0)}if(Ae.needsLights&&(Tn.state.sunShadowMap.length>0&&ct.setValue(F,"sunShadowMap",Tn.state.sunShadowMap,Xe),Tn.state.directionalShadowMap.length>0&&ct.setValue(F,"directionalShadowMap",Tn.state.directionalShadowMap,Xe),Tn.state.spotShadowMap.length>0&&ct.setValue(F,"spotShadowMap",Tn.state.spotShadowMap,Xe),Tn.state.pointShadowMap.length>0&&ct.setValue(F,"pointShadowMap",Tn.state.pointShadowMap,Xe)),k.isSkinnedMesh){ct.setOptional(F,k,"bindMatrix"),ct.setOptional(F,k,"bindMatrixInverse");let Tt=k.skeleton;Tt&&(Tt.boneTexture===null&&Tt.computeBoneTexture(),ct.setValue(F,"boneTexture",Tt.boneTexture,Xe))}k.isBatchedMesh&&(ct.setOptional(F,k,"batchingTexture"),ct.setValue(F,"batchingTexture",k._matricesTexture,Xe),ct.setOptional(F,k,"batchingIdTexture"),ct.setValue(F,"batchingIdTexture",k._indirectTexture,Xe),ct.setOptional(F,k,"batchingColorTexture"),k._colorsTexture!==null&&ct.setValue(F,"batchingColorTexture",k._colorsTexture,Xe));let yi=W.morphAttributes;if((yi.position!==void 0||yi.normal!==void 0||yi.color!==void 0)&&C.update(k,W,vn),($s||Ae.receiveShadow!==k.receiveShadow)&&(Ae.receiveShadow=k.receiveShadow,ct.setValue(F,"receiveShadow",k.receiveShadow)),(B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial)&&B.envMap===null&&D.environment!==null&&(ln.envMapIntensity.value=D.environmentIntensity),ln.dfgLUT!==void 0&&(ln.dfgLUT.value=G3()),$s){if(ct.setValue(F,"toneMappingExposure",T.toneMappingExposure),Ae.needsLights&&ry(ln,Tr),he&&B.fog===!0&&ae.refreshFogUniforms(ln,he),ae.refreshMaterialUniforms(ln,B,_e,Oe,S.state.transmissionRenderTarget[y.id]),Ae.needsLights&&Ae.numLightProbeGrids>0){let Tt=w,en=0;for(let zi of S.state.lightProbeGridArray)zi.texture!==null&&(Tt.textures[en]=zi.texture,Tt.min[en]=zi.boundingBox.min,Tt.max[en]=zi.boundingBox.max,Tt.resolution[en]=zi.resolution,Tt.intensity[en]=zi.intensity,en++);for(let zi in Tt)Tt[zi].length=en;ln.probesSH.value=Tt.textures,ln.probesMin.value=Tt.min,ln.probesMax.value=Tt.max,ln.probesResolution.value=Tt.resolution,ln.probesIntensity.value=Tt.intensity}Ba.upload(F,Xm(Ae),ln,Xe)}if(B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(Ba.upload(F,Xm(Ae),ln,Xe),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&ct.setValue(F,"center",k.center),ct.setValue(F,"modelViewMatrix",k.modelViewMatrix),ct.setValue(F,"normalMatrix",k.normalMatrix),ct.setValue(F,"modelMatrix",k.matrixWorld),B.uniformsGroups!==void 0){let Tt=B.uniformsGroups;for(let en=0,zi=Tt.length;en<zi;en++){let jm=Tt[en];fe.update(jm,vn),fe.bind(jm,vn)}}return vn}function ry(y,D){y.ambientLightColor.needsUpdate=D,y.sunLights.needsUpdate=D,y.sunLightShadows.needsUpdate=D,y.directionalLights.needsUpdate=D,y.directionalLightShadows.needsUpdate=D,y.pointLights.needsUpdate=D,y.pointLightShadows.needsUpdate=D,y.spotLights.needsUpdate=D,y.spotLightShadows.needsUpdate=D,y.rectAreaLights.needsUpdate=D,y.hemisphereLights.needsUpdate=D}function ay(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return $},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return K},this.setRenderTargetTextures=function(y,D,W){let B=ze.get(y);B.__autoAllocateDepthBuffer=y.resolveDepthBuffer===!1,B.__autoAllocateDepthBuffer===!1&&(B.__useRenderToTexture=!1),ze.get(y.texture).__webglTexture=D,ze.get(y.depthTexture).__webglTexture=B.__autoAllocateDepthBuffer?void 0:W,B.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(y,D){let W=ze.get(y);W.__webglFramebuffer=D,W.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(y,D=0,W=0){K=y,$=D,V=W;let B=null,k=!1,he=!1;if(y){let ue=ze.get(y);if(ue.__useDefaultFramebuffer!==void 0){le.bindFramebuffer(F.FRAMEBUFFER,ue.__webglFramebuffer),xe.copy(y.viewport),Me.copy(y.scissor),nt=y.scissorTest,le.viewport(xe),le.scissor(Me),le.setScissorTest(nt),X=-1;return}else if(ue.__webglFramebuffer===void 0)Xe.setupRenderTarget(y);else if(ue.__hasExternalTextures)Xe.rebindTextures(y,ze.get(y.texture).__webglTexture,ze.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){let He=y.depthTexture;if(ue.__boundDepthTexture!==He){if(He!==null&&ze.has(He)&&(y.width!==He.image.width||y.height!==He.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Xe.setupDepthRenderbuffer(y)}}let ve=y.texture;(ve.isData3DTexture||ve.isDataArrayTexture||ve.isCompressedArrayTexture)&&(he=!0);let Fe=ze.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(Fe[D])?B=Fe[D][W]:B=Fe[D],k=!0):y.samples>0&&Xe.useMultisampledRTT(y)===!1?B=ze.get(y).__webglMultisampledFramebuffer:Array.isArray(Fe)?B=Fe[W]:B=Fe,xe.copy(y.viewport),Me.copy(y.scissor),nt=y.scissorTest}else xe.copy(ke).multiplyScalar(_e).round(),Me.copy(_t).multiplyScalar(_e).round(),nt=It;if(W!==0&&(B=I),le.bindFramebuffer(F.FRAMEBUFFER,B)&&le.drawBuffers(y,B),le.viewport(xe),le.scissor(Me),le.setScissorTest(nt),k){let ue=ze.get(y.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+D,ue.__webglTexture,W)}else if(he){let ue=D;for(let ve=0;ve<y.textures.length;ve++){let Fe=ze.get(y.textures[ve]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+ve,Fe.__webglTexture,W,ue)}}else if(y!==null&&W!==0){let ue=ze.get(y.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ue.__webglTexture,W)}X=-1};function Ym(y){let D=ze.get(y);return(D.__readFormat!==y.format||D.__readType!==y.type)&&(D.__readFormat=y.format,D.__readType=y.type,D.__formatReadable=Dt.textureFormatReadable(y.format),D.__typeReadable=Dt.textureTypeReadable(y.type)),D}this.readRenderTargetPixels=function(y,D,W,B,k,he,Ee,ue=0){if(!(y&&y.isWebGLRenderTarget)){Ve("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=ze.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&Ee!==void 0&&(ve=ve[Ee]),Array.isArray(ve)&&(ve=ve[0]),ve){let Fe=le.getBoundFramebuffer(F.READ_FRAMEBUFFER);le.bindFramebuffer(F.READ_FRAMEBUFFER,ve);try{let He=y.textures[ue],rt=He.format,Ie=He.type;y.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ue);let tt=Ym(He);if(tt.__formatReadable===!1){Ve("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(tt.__typeReadable===!1){Ve("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=y.width-B&&W>=0&&W<=y.height-k&&F.readPixels(D,W,B,k,ie.convert(rt),ie.convert(Ie),he)}finally{le.bindFramebuffer(F.READ_FRAMEBUFFER,Fe)}}},this.readRenderTargetPixelsAsync=async function(y,D,W,B,k,he,Ee,ue=0){if(!(y&&y.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=ze.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&Ee!==void 0&&(ve=ve[Ee]),Array.isArray(ve)&&(ve=ve[0]),ve)if(D>=0&&D<=y.width-B&&W>=0&&W<=y.height-k){let Fe=le.getBoundFramebuffer(F.READ_FRAMEBUFFER);le.bindFramebuffer(F.READ_FRAMEBUFFER,ve);let He=y.textures[ue],rt=He.format,Ie=He.type;y.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ue);let tt=Ym(He);if(tt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(tt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ot=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Ot),F.bufferData(F.PIXEL_PACK_BUFFER,he.byteLength,F.STREAM_READ),F.readPixels(D,W,B,k,ie.convert(rt),ie.convert(Ie),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),le.bindFramebuffer(F.READ_FRAMEBUFFER,Fe);let St=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await cg(F,St,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Ot),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,he),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(Ot),F.deleteSync(St),he}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(y,D=null,W=0){let B=Math.pow(2,-W),k=Math.floor(y.image.width*B),he=Math.floor(y.image.height*B),Ee=D!==null?D.x:0,ue=D!==null?D.y:0;Xe.setTexture2D(y,0),le.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,W,0,0,Ee,ue,k,he),le.unbindTexture()},this.copyTextureToTexture=function(y,D,W=null,B=null,k=0,he=0){let Ee,ue,ve,Fe,He,rt,Ie,tt,Ot,St=y.isCompressedTexture?y.mipmaps[he]:y.image;if(W!==null)Ee=W.max.x-W.min.x,ue=W.max.y-W.min.y,ve=W.isBox3?W.max.z-W.min.z:1,Fe=W.min.x,He=W.min.y,rt=W.isBox3?W.min.z:0;else{let ct=Math.pow(2,-k);Ee=Math.floor(y.width*ct),ue=Math.floor(y.height*ct),y.isDataArrayTexture?ve=St.depth:y.isData3DTexture?ve=Math.floor(St.depth*ct):ve=1,Fe=0,He=0,rt=0}B!==null?(Ie=B.x,tt=B.y,Ot=B.z):(Ie=0,tt=0,Ot=0);let yt=ie.convert(D.format),_n=ie.convert(D.type),Ae;D.isData3DTexture?(Xe.setTexture3D(D,0),Ae=F.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(Xe.setTexture2DArray(D,0),Ae=F.TEXTURE_2D_ARRAY):(Xe.setTexture2D(D,0),Ae=F.TEXTURE_2D),le.activeTexture(F.TEXTURE0),le.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,D.flipY),le.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),le.pixelStorei(F.UNPACK_ALIGNMENT,D.unpackAlignment);let Tn=le.getParameter(F.UNPACK_ROW_LENGTH),dt=le.getParameter(F.UNPACK_IMAGE_HEIGHT),wr=le.getParameter(F.UNPACK_SKIP_PIXELS),vn=le.getParameter(F.UNPACK_SKIP_ROWS),Yl=le.getParameter(F.UNPACK_SKIP_IMAGES);le.pixelStorei(F.UNPACK_ROW_LENGTH,St.width),le.pixelStorei(F.UNPACK_IMAGE_HEIGHT,St.height),le.pixelStorei(F.UNPACK_SKIP_PIXELS,Fe),le.pixelStorei(F.UNPACK_SKIP_ROWS,He),le.pixelStorei(F.UNPACK_SKIP_IMAGES,rt);let $s=y.isDataArrayTexture||y.isData3DTexture,Tr=D.isDataArrayTexture||D.isData3DTexture;if(y.isDepthTexture){let ct=ze.get(y),ln=ze.get(D),yi=ze.get(ct.__renderTarget),Tt=ze.get(ln.__renderTarget);le.bindFramebuffer(F.READ_FRAMEBUFFER,yi.__webglFramebuffer),le.bindFramebuffer(F.DRAW_FRAMEBUFFER,Tt.__webglFramebuffer);for(let en=0;en<ve;en++)$s&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ze.get(y).__webglTexture,k,rt+en),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ze.get(D).__webglTexture,he,Ot+en)),F.blitFramebuffer(Fe,He,Fe+Ee,He+ue,Ie,tt,Ie+Ee,tt+ue,F.DEPTH_BUFFER_BIT,F.NEAREST);le.bindFramebuffer(F.READ_FRAMEBUFFER,null),le.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(k!==0||y.isRenderTargetTexture||ze.has(y)){let ct=ze.get(y),ln=ze.get(D);le.bindFramebuffer(F.READ_FRAMEBUFFER,U),le.bindFramebuffer(F.DRAW_FRAMEBUFFER,G);for(let yi=0;yi<ve;yi++)$s?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ct.__webglTexture,k,rt+yi):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ct.__webglTexture,k),Tr?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ln.__webglTexture,he,Ot+yi):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ln.__webglTexture,he),k!==0?F.blitFramebuffer(Fe,He,Fe+Ee,He+ue,Ie,tt,Ie+Ee,tt+ue,F.COLOR_BUFFER_BIT,F.NEAREST):Tr?F.copyTexSubImage3D(Ae,he,Ie,tt,Ot+yi,Fe,He,Ee,ue):F.copyTexSubImage2D(Ae,he,Ie,tt,Fe,He,Ee,ue);le.bindFramebuffer(F.READ_FRAMEBUFFER,null),le.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else Tr?y.isDataTexture||y.isData3DTexture?F.texSubImage3D(Ae,he,Ie,tt,Ot,Ee,ue,ve,yt,_n,St.data):D.isCompressedArrayTexture?F.compressedTexSubImage3D(Ae,he,Ie,tt,Ot,St.width,St.height,ve,yt,St.data):F.texSubImage3D(Ae,he,Ie,tt,Ot,Ee,ue,ve,yt,_n,St):y.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,he,Ie,tt,Ee,ue,yt,_n,St.data):y.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,he,Ie,tt,St.width,St.height,yt,St.data):F.texSubImage2D(F.TEXTURE_2D,he,Ie,tt,Ee,ue,yt,_n,St);le.pixelStorei(F.UNPACK_ROW_LENGTH,Tn),le.pixelStorei(F.UNPACK_IMAGE_HEIGHT,dt),le.pixelStorei(F.UNPACK_SKIP_PIXELS,wr),le.pixelStorei(F.UNPACK_SKIP_ROWS,vn),le.pixelStorei(F.UNPACK_SKIP_IMAGES,Yl),he===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&F.generateMipmap(Ae),le.unbindTexture()},this.initRenderTarget=function(y){ze.get(y).__webglFramebuffer===void 0&&Xe.setupRenderTarget(y)},this.initTexture=function(y){y.isCubeTexture?Xe.setTextureCube(y,0):y.isData3DTexture?Xe.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?Xe.setTexture2DArray(y,0):Xe.setTexture2D(y,0),le.unbindTexture()},this.resetState=function(){$=0,V=0,K=null,le.reset(),de.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ci}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let n=this.getContext();n.drawingBufferColorSpace=at._getDrawingBufferColorSpace(e),n.unpackColorSpace=at._getUnpackColorSpace()}};var bn=t=>new Da({color:t}),Zh=class{constructor(e){let n=this.r=new qh({canvas:e,antialias:!0,powerPreference:"high-performance"}),i=/Android|iPhone|iPad/i.test(navigator.userAgent);n.setPixelRatio(i?1:Math.min(devicePixelRatio,1.5)),n.shadowMap.enabled=!i;let s=this.s=new Uo;s.background=new Ze(10473714),s.fog=new Fo(10473714,45,110),this.c=new En(50,1,.1,150),s.add(new jo(16777215,7311224,2.1));let r=new Ko(16773853,2.2);r.position.set(-9,20,8),r.castShadow=!0,Object.assign(r.shadow.camera,{left:-11,right:11,top:17,bottom:-17,far:50}),r.shadow.mapSize.set(2048,2048),s.add(r);let a=(P,I,U,G)=>{let $=new it(new ji(P,I),bn(U));return $.rotation.x=-Math.PI/2,$.position.y=G,$.receiveShadow=!0,s.add($),$};a(140,140,5212763,-.02),a(20,38,3112283,-.01),a(10.97,11.885*2,2779312,0);let o=(P,I,U,G)=>{let $=new it(new ji(U,G),new cn({color:16777215}));$.rotation.x=-Math.PI/2,$.position.set(P,.012,I),s.add($)};for(let P of[-1,1])o(P*4.115,0,.07,11.885*2),o(P*5.485,0,.07,11.885*2),o(0,P*11.885,10.97,.1),o(0,P*6.4,4.115*2,.07),o(0,P*(11.885-.1),.07,.2);o(0,0,.07,12.8);let l=document.createElement("canvas");l.width=l.height=32;let c=l.getContext("2d");c.strokeStyle="#111a",c.lineWidth=3,c.strokeRect(0,0,32,32);let h=new Wo(l);h.wrapS=h.wrapT=Ea,h.repeat.set(160,12);let u=new it(new ji(12.8,.9),new cn({map:h,transparent:!0,side:zn}));u.position.y=.45,s.add(u);let d=new it(new kn(12.8,.07,.03),new cn({color:16777215}));d.position.y=.91,s.add(d);for(let P of[-1,1]){let I=new it(new Ts(.05,.05,1.07),bn(3355443));I.position.set(P*6.4,.53,0),s.add(I)}let p=(P,I,U,G)=>{let $=new it(new kn(P,1.5,.2),bn(1920827));$.position.set(I,.75,U),$.rotation.y=G,s.add($)};p(21,0,-19,0),p(42,-10.5,1,Math.PI/2),p(42,10.5,1,Math.PI/2);let g=1100,v=new Vo(new Ai(.24,6,5),bn(16777215),g),f=new Mn,m=new Ze,M=(P,I,U,G,$)=>{let V=new it(new kn(P,.7,1),bn(4017249));V.position.set(I,1+$*.7,U),V.rotation.y=G,s.add(V)};for(let P=0;P<6;P++)M(24,0,-20.5-P,0,P),M(40,-11.8-P,0,Math.PI/2,P),M(40,11.8+P,0,Math.PI/2,P);for(let P=0;P<g;P++){let I=Math.floor(Math.random()*6),U=P%3,G=1.65+I*.7;U===0?f.position.set((Math.random()-.5)*23,G,-20.5-I):f.position.set((U===1?-1:1)*(11.8+I),G,(Math.random()-.5)*38),f.updateMatrix(),v.setMatrixAt(P,f.matrix),v.setColorAt(P,m.setHSL(.58+Math.random()*.1,.25,.16+Math.random()*.2))}s.add(v),this.balle=new it(new Ai(.075,16,12),new Da({color:14876475,emissive:7833600})),this.balle.castShadow=!0,s.add(this.balle),this.ombre=new it(new Pa(.1,20),new cn({color:0,transparent:!0,opacity:.45})),this.ombre.rotation.x=-Math.PI/2,s.add(this.ombre),this.fil=new it(new kn(.018,1,.018),new cn({color:16777215,transparent:!0,opacity:.55})),this.fil.visible=!1,s.add(this.fil),this.trace=[];for(let P=0;P<10;P++){let I=new it(this.balle.geometry,new cn({color:15990682,transparent:!0,opacity:.3*(1-P/10)}));I.scale.setScalar(1-P*.07),s.add(I),this.trace.push(I)}let E=(P,I,U)=>{let G=new it(new Pr(P,I,40),new cn({color:U,transparent:!0,opacity:.85,side:zn,depthTest:!1}));return s.add(G),G};this.cible=E(.13,.16,16777215),this.cercle=E(.96,1,16765471),this.sol=new it(new Pr(.2,.32,36),new cn({color:16747039,transparent:!0,opacity:.95})),this.sol.rotation.x=-Math.PI/2,this.sol.position.y=.02,s.add(this.sol);let w=this.robot=new On,A=(P,I,U,G,$)=>{let V=new it(P,I);return V.position.set(U,G,$),V.castShadow=!0,w.add(V),V};A(new kn(.75,.75,.6),bn(15922423),0,.55,0),A(new kn(.95,.3,.75),bn(13774639),0,1.35,-.15),A(new Ts(.13,.16,.55,18),bn(2239290),0,1,.35).rotation.x=Math.PI/2;for(let P of[-1,1])A(new Ts(.17,.17,.1,18),bn(2236962),P*.42,.17,0).rotation.z=Math.PI/2;this.lampe=A(new Ai(.11,14,10),new cn({color:6710886}),0,1.65,0),w.scale.setScalar(1.35),w.position.z=yo-.9,s.add(w);let S=this.joueur=new On,_=this.jm=new cn({color:16765471,transparent:!0,opacity:.85}),b=new it(new Ts(.03,.03,1.5,10),_);b.position.y=.75;let L=new it(new Ai(.12,16,12),_);L.position.y=1.62;let T=new it(new Pr(.16,.27,32),_);T.rotation.x=-Math.PI/2,T.position.y=.03,S.add(b,L,T),S.position.z=11.3+.25,s.add(S),this.zones=[0,1].map(()=>{let P=new it(new ji(.7,.7),new cn({color:16777215,transparent:!0,opacity:.5}));return P.rotation.x=-Math.PI/2,P.position.set(0,.022,11.3+.25),s.add(P),P});let N=new it(new La(.11,.025,8,24),_);N.rotation.x=Math.PI/2,N.position.y=.95,S.add(N),this.fantome=new it(new Ai(.2,18,14),new cn({color:16777215,transparent:!0,opacity:.5})),s.add(this.fantome),this.adv=this.perso(),s.add(this.adv.g),this.raq=this.raquette(13774639),s.add(this.raq),this.elan=-9,this.elanS=1,this.advCoup=-9,this.camX=0,this.taille()}raquette(e){let n=new On,i=bn(e),s=new it(new La(.14,.014,8,28),i);s.scale.y=1.25,s.position.y=.48;let r=new it(new Pa(.135,24),new cn({color:16777215,transparent:!0,opacity:.35,side:zn}));r.scale.y=1.25,r.position.y=.48;let a=new it(new Ts(.018,.02,.32),bn(2236962));return a.position.y=.15,n.add(s,r,a),n}perso(){let e=new On,n=bn(13208931),i=bn(15755805),s=bn(2240586),r=(h,u,d,p,g,v=e)=>{let f=new it(h,u);return f.position.set(d,p,g),f.castShadow=!0,v.add(f),f};r(new er(.19,.4,6,14),i,0,1.22,0),r(new er(.17,.12,6,14),s,0,.88,0),r(new Ai(.125,18,14),n,0,1.72,0),r(new Ai(.13,18,10,0,7,0,1.5),bn(16777215),0,1.75,0);let a=h=>{let u=new On;return u.position.set(h,.85,0),e.add(u),r(new er(.07,.62,4,10),n,0,-.38,0,u),r(new kn(.11,.09,.27),bn(16777215),0,-.79,.05,u),u},o=h=>{let u=new On;return u.position.set(h,1.45,0),e.add(u),r(new er(.05,.48,4,10),n,0,-.28,0,u),u},l={g:e,jg:a(-.1),jd:a(.1),bg:o(.25),bd:o(-.25)},c=this.raquette(1925074);return c.position.y=-.55,c.rotation.x=Math.PI,l.bd.add(c),e.scale.setScalar(1.2),l}taille(){let e=innerWidth,n=innerHeight;this.r.setSize(e,n,!1),this.c.aspect=e/n,this.c.fov=e>n?50:75,this.c.updateProjectionMatrix()}image(e,n,i,s){let r=e?e.xJ:0;this.camX+=((e?.dos?0:r*.85)-this.camX)*Math.min(1,i*7);let a=!!e?.dos;a?(this.c.position.set(0,2.7,17),this.c.lookAt(0,.75,0)):(this.c.position.set(this.camX,1.95,14.1),this.c.lookAt(this.camX*.55,.75,-2)),this.joueur.visible=a,this.zones.forEach((T,N)=>{let P=a&&(e.phase==="versJoueur"||e.phase==="posee")?e.zones?.[N]:void 0;if(T.visible=P!==void 0,T.visible){T.position.x=P,T.position.z=11.885-(e.avVoulu||0);let I=Math.abs(r-P)<.35&&Math.abs(e.av-(e.avVoulu||0))<.7;T.material.color.set(I?3137643:16777215)}}),a&&(this.joueur.position.x=r,this.joueur.position.z=11.885-e.av,this.jm.color.set(this.zones.some(T=>T.visible&&T.material.color.g>.7&&T.material.color.r<.5)?3137643:16765471));let o=e?.mode==="robot";this.robot.visible=o,this.adv.g.visible=!a,this.fantome.visible=o&&e.phase==="versJoueur"&&n<e.tc,this.fantome.visible&&this.fantome.position.copy(e.contact),o&&this.lampe.material.color.set(e.phase==="attente"&&e.tPhase-n<.8?2351196:6710886);let l=e?.balle,c=!!l;if(this.balle.visible=this.ombre.visible=c,c){let T=l.pos(n);if(this.balle.position.copy(T),e.mode==="pose")this.balle.scale.setScalar(e.phase==="posee"?2.7:1.8);else if(o){let N=e.phase==="versJoueur"?Math.max(0,Math.min(1.1,(n-l.t0-l.T)/(e.tc-l.t0-l.T))):0;this.balle.scale.setScalar(1.5+Math.max(0,7.4-T.z)*.13+N*1.4)}else this.balle.scale.setScalar(1);this.fil.visible=a&&T.y>.15,this.fil.position.set(T.x,T.y/2,T.z),this.fil.scale.y=T.y,this.ombre.position.set(T.x,.02,T.z),this.ombre.scale.setScalar(1+T.y*.5),this.trace.forEach((N,P)=>{let I=n-(P+1)*.014;N.visible=I>l.t0,N.visible&&N.position.copy(l.pos(I))})}else this.fil.visible=!1,this.trace.forEach(T=>T.visible=!1);let h=c&&e.phase==="versJoueur"&&e.N.aide&&n<e.tc;if(this.cible.visible=this.cercle.visible=h,h){let T=e.contact,N=Math.max(0,e.tc-n);this.cible.position.set(T.x,T.y,11.3),this.cercle.position.copy(this.cible.position),this.cercle.visible=N<1.1,this.cercle.scale.setScalar(.16+N*.5)}if(h&&o){let T=n>=l.t0+l.T,N=Math.max(0,e.tc-n)/(e.tc-l.t0-l.T);this.cible.visible=this.cercle.visible=T,this.cercle.scale.setScalar(.17+N*.45)}this.sol.visible=h&&o&&n<l.t0+l.T,this.sol.visible&&this.sol.position.set(l.bx,.02,l.bz),h&&this.cercle.material.color.set(o&&e.tc-n<.13?3137643:16765471);let u=this.adv,d=e?e.adv.x:0,p=(d-(this.ax??d))/Math.max(i,.001);this.ax=d,u.g.position.set(d,0,-11.6-.3);let g=Math.min(1,Math.abs(p)/2.5),v=Math.sin(n*13)*.8*g;u.jg.rotation.x=v,u.jd.rotation.x=-v,u.g.rotation.y=Math.max(-.7,Math.min(.7,p*.2)),u.g.position.y=g<.1?Math.abs(Math.sin(n*5))*.04:0;let f=(n-this.advCoup)/.4,m=e?.phase==="versAdv"?Math.max(0,1-Math.max(0,e.tc-n)/.6):0;u.bd.rotation.set(-.5,0,-.5-m*.9),u.bg.rotation.set(-.7,0,.35),f<1&&u.bd.rotation.set(-1.5*Math.sin(f*Math.PI)-.5,0,-1.4+f*2.2);let M=this.main||{mx:.5*s,my:-.6},E=M.mx,w=M.my,A=(n-this.elan)/.28;!this.main&&A>=0&&A<1&&(E=this.elanS*(1.4-2.6*A),w=-.7+A*.9);let S=this.raq,_=Math.min(1,i*25);S.position.x+=(r+E*.55-S.position.x)*_,S.position.y+=(Math.max(.3,1.35+w*.5)-S.position.y)*_,S.position.z=a?11.885-.45-e.av:11.3+.1;let b=this.main&&this.dir,L=b?-Math.atan2(b.x,b.y):-Math.atan2(E,1.1+Math.max(-.6,w));S.rotation.z+=Math.atan2(Math.sin(L-S.rotation.z),Math.cos(L-S.rotation.z))*_,this.r.render(this.s,this.c)}};var Ja=typeof self<"u"?self:{};function pv(t,e){e:{for(var n=["CLOSURE_FLAGS"],i=Ja,s=0;s<n.length;s++)if((i=i[n[s]])==null){n=null;break e}n=i}return(t=n&&n[t])!=null?t:e}function Rt(t,e){t=t.split(".");for(var n,i=Ja;t.length&&(n=t.shift());)t.length||e===void 0?i=i[n]&&i[n]!==Object.prototype[n]?i[n]:i[n]={}:i[n]=e}function Or(){throw Error("Invalid UTF8")}function Yg(t,e){return e=String.fromCharCode.apply(null,e),t==null?e:t+e}var $f,$3,Kh=void 0,X3=typeof TextDecoder<"u",q3=typeof TextEncoder<"u";function mv(t){if(q3)t=($3||=new TextEncoder).encode(t);else{let n=0,i=new Uint8Array(3*t.length);for(let s=0;s<t.length;s++){var e=t.charCodeAt(s);if(e<128)i[n++]=e;else{if(e<2048)i[n++]=e>>6|192;else{if(e>=55296&&e<=57343){if(e<=56319&&s<t.length){let r=t.charCodeAt(++s);if(r>=56320&&r<=57343){e=1024*(e-55296)+r-56320+65536,i[n++]=e>>18|240,i[n++]=e>>12&63|128,i[n++]=e>>6&63|128,i[n++]=63&e|128;continue}s--}e=65533}i[n++]=e>>12|224,i[n++]=e>>6&63|128}i[n++]=63&e|128}}t=n===i.length?i:i.subarray(0,n)}return t}var jg=pv(748402147,!0),Y3=pv(1904398745,!1);function Jg(){var t=Ja.navigator;return t&&(t=t.userAgent)?t:""}function Du(t){return Du[" "](t),t}Du[" "]=function(){};var gv={},_l=null;function j3(t){var e=t.length,n=3*e/4;n%3?n=Math.floor(n):"=.".indexOf(t[e-1])!=-1&&(n="=.".indexOf(t[e-2])!=-1?n-2:n-1);var i=new Uint8Array(n),s=0;return(function(r,a){function o(c){for(;l<r.length;){let h=r.charAt(l++),u=_l[h];if(u!=null)return u;if(!/^[\s\xa0]*$/.test(h))throw Error("Unknown base64 encoding at char: "+h)}return c}_v();for(var l=0;;){let c=o(-1),h=o(0),u=o(64),d=o(64);if(d===64&&c===-1)break;a(c<<2|h>>4),u!=64&&(a(h<<4&240|u>>2),d!=64&&a(u<<6&192|d))}})(t,function(r){i[s++]=r}),s!==n?i.subarray(0,s):i}function _v(){if(!_l){_l={};var t="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".split(""),e=["+/=","+/","-_=","-_.","-_"];for(let n=0;n<5;n++){let i=t.concat(e[n].split(""));gv[n]=i;for(let s=0;s<i.length;s++){let r=i[s];_l[r]===void 0&&(_l[r]=s)}}}}var J3=typeof Uint8Array<"u",vv=!(Jg().indexOf("Trident")!=-1||Jg().indexOf("MSIE")!=-1)&&typeof btoa=="function",Zg=/[-_.]/g,Z3={"-":"+",_:"/",".":"="};function K3(t){return Z3[t]||""}function xv(t){if(!vv)return j3(t);t=Zg.test(t)?t.replace(Zg,K3):t,t=atob(t);var e=new Uint8Array(t.length);for(let n=0;n<t.length;n++)e[n]=t.charCodeAt(n);return e}function Ep(t){return J3&&t!=null&&t instanceof Uint8Array}var Za={};function Ap(t){yv(Za);var e=t.h;return(e=e==null||Ep(e)?e:typeof e=="string"?xv(e):null)==null?e:t.h=e}var Q3,is=class{j(){return new Uint8Array(Ap(this)||0)}constructor(t,e){if(yv(e),this.h=t,t!=null&&t.length===0)throw Error("ByteString should be constructed with non-empty values")}};function Xr(){return Q3||=new is(null,Za)}function yv(t){if(t!==Za)throw Error("illegal external caller")}function Mv(t,e){t.__closure__error__context__984382||(t.__closure__error__context__984382={}),t.__closure__error__context__984382.severity=e}var ew=void 0;function bl(t){return Mv(t=Error(t),"warning"),t}function Ka(t,e){if(t!=null){var n=ew??={},i=n[t]||0;i>=e||(n[t]=i+1,Mv(t=Error(),"incident"),(function(s){Ja.setTimeout(()=>{throw s},0)})(t))}}function Jr(){return typeof BigInt=="function"}var ro=typeof Symbol=="function"&&typeof Symbol()=="symbol";function Bs(t,e,n=!1){return typeof Symbol=="function"&&typeof Symbol()=="symbol"?n&&Symbol.for&&t?Symbol.for(t):t!=null?Symbol(t):Symbol():e}var dr,tw=Bs("jas",void 0,!0),Kg=Bs(void 0,"0di"),dl=Bs(void 0,"1oa"),ss=Bs(void 0,Symbol()),nw=Bs(void 0,"0ub"),iw=Bs(void 0,"0ubs"),tp=Bs(void 0,"0ubsb"),sw=Bs(void 0,"0actk"),Sv=Bs("m_m","Oa",!0),bv={Fa:{value:0,configurable:!0,writable:!0,enumerable:!1}},wv=Object.defineProperties,Re=ro?tw:"Fa",Qg=[];function Rl(t,e){ro||Re in t||wv(t,bv),t[Re]|=e}function Jt(t,e){ro||Re in t||wv(t,bv),t[Re]=e}function ao(t){return Rl(t,34),t}function wl(t){return Rl(t,8192),t}function Rp(t,e){return 2&e&&(t|=2),1|t}Jt(Qg,7),dr=Object.freeze(Qg);var Tv={};function Qa(t){return t!=null&&t[Sv]===Tv}function Pn(t,e){return e===void 0?t.j!==qr&&!!(2&t.B[Re]):!!(2&e)&&t.j!==qr}var qr={};function Nu(t,e){if(t!=null){if(typeof t=="string")t=t?new is(t,Za):Xr();else if(!(t instanceof is))if(Ep(t))t=t.length?new is(new Uint8Array(t),Za):Xr();else{if(!e)throw Error();t=void 0}}return t}var uu=class{constructor(e,n,i){this.h=e,this.j=n,this.i=i}next(){var e=this.h.next();return e.done||(e.value=this.j.call(this.i,e.value)),e}[Symbol.iterator](){return this}};function Ev(t,e,n){var i,s=128&e?0:-1,r=t.length;(i=!!r)&&(i=(i=t[r-1])!=null&&typeof i=="object"&&i.constructor===Object);var a=r+(i?-1:0);for(e=128&e?1:0;e<a;e++)n(e-s,t[e]);if(i){t=t[r-1];for(let o in t)!isNaN(o)&&n(+o,t[o])}}Object.freeze({});var rw={};function fr(t){return 128&t?rw:void 0}function Fu(t){return t.Na=!0,t}var aw=Fu(t=>typeof t=="number"),e_=Fu(t=>typeof t=="string"),ow=Fu(t=>typeof t=="boolean"),Uu=typeof Ja.BigInt=="function"&&typeof Ja.BigInt(0)=="bigint";function kt(t){var e=t;if(e_(e)){if(!/^\s*(?:-?[1-9]\d*|0)?\s*$/.test(e))throw Error(String(e))}else if(aw(e)&&!Number.isSafeInteger(e))throw Error(String(e));return Uu?BigInt(t):t=ow(t)?t?"1":"0":e_(t)?t.trim()||"0":String(t)}var np=Fu(t=>Uu?t>=cw&&t<=uw:t[0]==="-"?t_(t,lw):t_(t,hw)),lw=Number.MIN_SAFE_INTEGER.toString(),cw=Uu?BigInt(Number.MIN_SAFE_INTEGER):void 0,hw=Number.MAX_SAFE_INTEGER.toString(),uw=Uu?BigInt(Number.MAX_SAFE_INTEGER):void 0;function t_(t,e){if(t.length>e.length)return!1;if(t.length<e.length||t===e)return!0;for(let n=0;n<t.length;n++){let i=t[n],s=e[n];if(i>s)return!1;if(i<s)return!0}}var Av,dw=typeof Uint8Array.prototype.slice=="function";function Zr(t,e,n){var i=t<0;i&&(t=0-t);var s=t>>>0;return t=(t-s)/4294967296>>>0,i?Ip(s,t,e,n):e.call(n,s,t)}function Cp(t){var e=Av||=new DataView(new ArrayBuffer(8));return e.setFloat32(0,+t,!0),e.getUint32(0,!0)}function Rv(t,e){var n=4294967296*e+(t>>>0);return Number.isSafeInteger(n)?n:Yr(t,e)}function fw(t,e){return kt(Jr()?BigInt.asUintN(64,(BigInt(e>>>0)<<BigInt(32))+BigInt(t>>>0)):Yr(t,e))}function pw(t,e){var n=2147483648&e;return n&&(e=~e>>>0,(t=1+~t>>>0)==0&&(e=e+1>>>0)),typeof(t=Rv(t,e))=="number"?n?-t:t:n?"-"+t:t}function Cv(t,e){return Jr()?kt(BigInt.asIntN(64,(BigInt.asUintN(32,BigInt(e))<<BigInt(32))+BigInt.asUintN(32,BigInt(t)))):kt(Ou(t,e))}function Yr(t,e){if(t>>>=0,(e>>>=0)<=2097151)var n=""+(4294967296*e+t);else Jr()?n=""+(BigInt(e)<<BigInt(32)|BigInt(t)):(t=(16777215&t)+6777216*(n=16777215&(t>>>24|e<<8))+6710656*(e=e>>16&65535),n+=8147497*e,e*=2,t>=1e7&&(n+=t/1e7>>>0,t%=1e7),n>=1e7&&(e+=n/1e7>>>0,n%=1e7),n=e+n_(n)+n_(t));return n}function n_(t){return t=String(t),"0000000".slice(t.length)+t}function Ou(t,e){return 2147483648&e?Jr()?""+(BigInt(0|e)<<BigInt(32)|BigInt(t>>>0)):"-"+Ip(t,e,Yr):Yr(t,e)}function Kr(t,e,n){if(t.length<16)return Zr(Number(t),e,n);if(Jr())return t=BigInt(t),e.call(n,Number(t&BigInt(4294967295))>>>0,Number(t>>BigInt(32)&BigInt(4294967295)));var i=+(t[0]==="-"),s=0,r=0,a=t.length;for(let o=0+i,l=(a-i)%6+i;l<=a;o=l,l+=6)r*=1e6,(s=1e6*s+Number(t.slice(o,l)))>=4294967296&&(r+=Math.trunc(s/4294967296),s>>>=0),r>>>=0;return i?Ip(s,r,e,n):e.call(n,s,r)}function Ip(t,e,n,i){return e=~e,t?t=1+~t:e+=1,n.call(i,t>>>0,e>>>0)}function Pi(t){return Array.prototype.slice.call(t)}function Iv(t){return(function(e,n=`unexpected value ${e}!`){throw Error(n)})(t,"Unknown format requested type for int64")}var zr=typeof BigInt=="function"?BigInt.asIntN:void 0,vl=typeof BigInt=="function"?BigInt.asUintN:void 0,Li=Number.isSafeInteger,Cl=Number.isFinite,pr=Math.trunc,mw=kt(0);function ip(t){if(typeof t!="number")throw Error(`Value of float/double field must be a number, found ${typeof t}: ${t}`);return t}function ni(t){return t==null||typeof t=="number"?t:t==="NaN"||t==="Infinity"||t==="-Infinity"?Number(t):void 0}function du(t){if(t!=null&&typeof t!="boolean"){var e=typeof t;throw Error(`Expected boolean but got ${e!="object"?e:t?Array.isArray(t)?"array":e:"null"}: ${t}`)}return t}var gw=/^-?([1-9][0-9]*|0)(\.[0-9]+)?$/;function oo(t){switch(typeof t){case"bigint":return!0;case"number":return Cl(t);case"string":return gw.test(t);default:return!1}}function Fs(t){if(t!=null){if(!Cl(t))throw bl("enum");t|=0}return t}function Qr(t){if(t==null)return t;if(typeof t=="string"&&t)t=+t;else if(typeof t!="number")return;return Cl(t)?0|t:void 0}function Pv(t){if(t==null)return t;if(typeof t=="string"&&t)t=+t;else if(typeof t!="number")return;return Cl(t)?t>>>0:void 0}function Lv(t,e){if(e??=1024,!oo(t))throw bl("int64");var n=typeof t;switch(e){case 512:switch(n){case"string":return fu(t);case"bigint":return String(zr(64,t));default:return sp(t)}case 1024:switch(n){case"string":return Uv(t);case"bigint":return kt(zr(64,t));default:return kt(Li(t)?t:sp(t))}case 0:switch(n){case"string":return fu(t);case"bigint":return kt(zr(64,t));default:return Pp(t)}default:return Iv(e)}}function Xf(t){return t==null?t:Lv(t)}function Dv(t){if(t[0]==="-")return!1;var e=t.length;return e<20||e===20&&t<="18446744073709551615"}function Nv(t){var e=t.length;return t[0]==="-"?e<20||e===20&&t<="-9223372036854775808":e<19||e===19&&t<="9223372036854775807"}function Pp(t){return t=pr(t),Li(t)?t:Zr(t,pw)}function Fv(t){return(t=pr(t))>=0&&Li(t)?t:Zr(t,Rv)}function sp(t){return t=pr(t),Li(t)?String(t):Zr(t,Ou)}function i_(t){return(t=pr(t))>=0&&Li(t)?String(t):Zr(t,Yr)}function fu(t){var e=pr(Number(t));return Li(e)?String(e):((e=t.indexOf("."))!==-1&&(t=t.substring(0,e)),Nv(t)?t:Kr(t,Ou))}function Uv(t){var e=pr(Number(t));return Li(e)?kt(e):((e=t.indexOf("."))!==-1&&(t=t.substring(0,e)),Jr()?kt(zr(64,BigInt(t))):kt(Nv(t)?t:Kr(t,Ou)))}function rp(t){var e=pr(Number(t));return Li(e)&&e>=0?String(e):((e=t.indexOf("."))!==-1&&(t=t.substring(0,e)),Dv(t)?t:Kr(t,Yr))}function pu(t){var e=typeof t;return t==null?t:e==="bigint"?kt(zr(64,t)):oo(t)?e==="string"?Uv(t):kt(Li(t)?t:sp(t)):void 0}function Lp(t){if(t==null)return t;var e=typeof t;if(e==="bigint")return kt(zr(64,t));if(oo(t)){if(e==="string")return fu(t);if(e==="number")return Pp(t)}}function Ov(t){if(t==null||typeof t=="string"||t instanceof is)return t}function Bv(t){if(typeof t!="string")throw Error();return t}function Ls(t){if(t!=null&&typeof t!="string")throw Error();return t}function gn(t){return t==null||typeof t=="string"?t:void 0}function Dp(t,e,n,i){return Qa(t)?t:Array.isArray(t)?((i=(n=0|t[Re])|32&i|2&i)!==n&&Jt(t,i),new e(t)):(n?2&i?((t=e[Kg])||(ao((t=new e).B),t=e[Kg]=t),e=t):e=new e:e=void 0,e)}function _w(t,e,n){return e?Lv(t,1024):pu(t)??(n?mw:void 0)}function vw(t){return t}var xw={},yw=(function(){try{return Du(new class extends Map{constructor(){super()}}),!1}catch{return!0}})(),yl=class{constructor(){this.h=new Map}get(e){return this.h.get(e)}set(e,n){return this.h.set(e,n),this.size=this.h.size,this}delete(e){return e=this.h.delete(e),this.size=this.h.size,e}clear(){this.h.clear(),this.size=this.h.size}has(e){return this.h.has(e)}entries(){return this.h.entries()}keys(){return this.h.keys()}values(){return this.h.values()}forEach(e,n){return this.h.forEach(e,n)}[Symbol.iterator](){return this.entries()}},Mw=yw?(Object.setPrototypeOf(yl.prototype,Map.prototype),Object.defineProperties(yl.prototype,{size:{value:0,configurable:!0,enumerable:!0,writable:!0}}),yl):class extends Map{constructor(){super()}};function s_(t){return t}function qf(t){if(2&t.N)throw Error("Cannot mutate an immutable Map")}var Sw,Us=class extends Mw{constructor(t,e,n=s_,i=s_){super(),this.N=0|t[Re],this.P=e,this.aa=n,this.pa=this.P?bw:i;for(let s=0;s<t.length;s++){let r=t[s],a=n(r[0],!1,!0),o=r[1];e?o===void 0&&(o=null):o=i(r[1],!1,!0,void 0,void 0,this.N),super.set(a,o)}}da(t){return wl(Array.from(super.entries(),t))}clear(){qf(this),super.clear()}delete(t){return qf(this),super.delete(this.aa(t,!0,!1))}entries(){if(this.P){var t=super.keys();t=new uu(t,ww,this)}else t=super.entries();return t}values(){if(this.P){var t=super.keys();t=new uu(t,Us.prototype.get,this)}else t=super.values();return t}forEach(t,e){this.P?super.forEach((n,i,s)=>{t.call(e,s.get(i),i,s)}):super.forEach(t,e)}set(t,e){return qf(this),(t=this.aa(t,!0,!1))==null?this:e==null?(super.delete(t),this):super.set(t,this.pa(e,!0,!0,this.P,!1,this.N))}Ka(t){var e=this.aa(t[0],!1,!0);t=t[1],t=this.P?t===void 0?null:t:this.pa(t,!1,!0,void 0,!1,this.N),super.set(e,t)}has(t){return super.has(this.aa(t,!1,!1))}get(t){t=this.aa(t,!1,!1);var e=super.get(t);if(e!==void 0){var n=this.P;return n?((n=this.pa(e,!1,!0,n,this.Da,this.N))!==e&&super.set(t,n),n):e}}[Symbol.iterator](){return this.entries()}};function bw(t,e,n,i,s,r){return t=Dp(t,i,n,r),s&&(t=Fp(t)),t}function ww(t){return[t,this.get(t)]}function r_(){return Sw||=new Us(ao([]),void 0,void 0,void 0,xw)}function Bu(t){return ss?t[ss]:void 0}function mu(t,e){for(let n in t)!isNaN(n)&&e(t,+n,t[n])}Us.prototype.toJSON=void 0;var Tw,Ew,Aw,ap=class{};function Rw(t,e){e<100||Ka(iw,1)}function ku(t,e,n,i){var s=i!==void 0;i=!!i;var r,a=ss;!s&&ro&&a&&(r=t[a])&&mu(r,Rw),a=[];var o=t.length;r=4294967295;var l=!1,c=!!(64&e),h=c?128&e?0:-1:void 0;if(!(1&e)){var u=o&&t[o-1];u!=null&&typeof u=="object"&&u.constructor===Object?r=--o:u=void 0,!c||128&e||s||(l=!0,r=(Tw??vw)(r-h,h,t,u,void 0)+h)}e=void 0;for(var d=0;d<o;d++){let p=t[d];if(p!=null&&(p=n(p,i))!=null)if(c&&d>=r){let g=d-h;(e??={})[g]=p}else a[d]=p}if(u)for(let p in u){if((o=u[p])==null||(o=n(o,i))==null)continue;let g;d=+p,c&&!Number.isNaN(d)&&(g=d+h)<r?a[g]=o:(e??={})[p]=o}return e&&(l?a.push(e):a[r]=e),s&&(n=ss)&&(t=Bu(t))&&t instanceof ap&&(a[n]=(function(p){var g=new ap;return mu(p,(v,f,m)=>{g[f]=Pi(m)}),g.h=p.h,g})(t)),a}function Cw(t){return t[0]=Tl(t[0]),t[1]=Tl(t[1]),t}function Tl(t){switch(typeof t){case"number":return Number.isFinite(t)?t:""+t;case"bigint":return np(t)?Number(t):""+t;case"boolean":return t?1:0;case"object":if(Array.isArray(t)){var e=0|t[Re];return t.length===0&&1&e?void 0:ku(t,e,Tl)}if(Qa(t))return kv(t);if(t instanceof is){if((e=t.h)==null)t="";else if(typeof e=="string")t=e;else{if(vv){for(var n="",i=0,s=e.length-10240;i<s;)n+=String.fromCharCode.apply(null,e.subarray(i,i+=10240));n+=String.fromCharCode.apply(null,i?e.subarray(i):e),e=btoa(n)}else{n===void 0&&(n=0),_v(),n=gv[n],i=Array(Math.floor(e.length/3)),s=n[64]||"";let c=0,h=0;for(;c<e.length-2;c+=3){var r=e[c],a=e[c+1],o=e[c+2],l=n[r>>2];r=n[(3&r)<<4|a>>4],a=n[(15&a)<<2|o>>6],o=n[63&o],i[h++]=l+r+a+o}switch(l=0,o=s,e.length-c){case 2:o=n[(15&(l=e[c+1]))<<2]||s;case 1:e=e[c],i[h]=n[e>>2]+n[(3&e)<<4|l>>4]+o+s}e=i.join("")}t=t.h=e}return t}return t instanceof Us?t=t.size!==0?t.da(Cw):void 0:void 0}return t}function kv(t){return ku(t=t.B,0|t[Re],Tl)}function Gr(t,e){return zv(t,e[0],e[1])}function zv(t,e,n,i=0){if(t==null){var s=32;n?(t=[n],s|=128):t=[],e&&(s=-16760833&s|(1023&e)<<14)}else{if(!Array.isArray(t))throw Error("narr");if(s=0|t[Re],jg&&1&s)throw Error("rfarr");if(2048&s&&!(2&s)&&(function(){if(jg)throw Error("carr");Ka(sw,5)})(),256&s)throw Error("farr");if(64&s)return(s|i)!==s&&Jt(t,s|i),t;if(n&&(s|=128,n!==t[0]))throw Error("mid");e:{s|=64;var r=(n=t).length;if(r){var a=r-1;let l=n[a];if(l!=null&&typeof l=="object"&&l.constructor===Object){if((a-=e=128&s?0:-1)>=1024)throw Error("pvtlmt");for(var o in l)(r=+o)<a&&(n[r+e]=l[o],delete l[o]);s=-16760833&s|(1023&a)<<14;break e}}if(e){if((o=Math.max(e,r-(128&s?0:-1)))>1024)throw Error("spvt");s=-16760833&s|(1023&o)<<14}}}return Jt(t,64|s|i),t}function Iw(t,e){if(typeof t!="object")return t;if(Array.isArray(t)){var n=0|t[Re];return t.length===0&&1&n?void 0:a_(t,n,e)}if(Qa(t))return o_(t);if(t instanceof Us){if(2&(e=t.N))return t;if(!t.size)return;if(n=ao(t.da()),t.P)for(t=0;t<n.length;t++){let i=n[t],s=i[1];s=s==null||typeof s!="object"?void 0:Qa(s)?o_(s):Array.isArray(s)?a_(s,0|s[Re],!!(32&e)):void 0,i[1]=s}return n}return t instanceof is?t:void 0}function a_(t,e,n){return 2&e||(!n||4096&e||16&e?t=lo(t,e,!1,n&&!(16&e)):(Rl(t,34),4&e&&Object.freeze(t))),t}function Np(t,e,n){return t=new t.constructor(e),n&&(t.j=qr),t.o=qr,t}function o_(t){var e=t.B,n=0|e[Re];return Pn(t,n)?t:Up(t,e,n)?Np(t,e):lo(e,n)}function Gv(t){var e=t.B,n=0|e[Re];return Up(t,e,n)?Np(t,e,!0):new t.constructor(lo(e,n,!1))}function lo(t,e,n,i){return i??=!!(34&e),t=ku(t,e,Iw,i),i=32,n&&(i|=2),Jt(t,e=16769217&e|i),t}function Fp(t){var e=t.B,n=0|e[Re];return Pn(t,n)?Up(t,e,n)?Np(t,e,!0):new t.constructor(lo(e,n,!1)):t}function co(t){if(t.j!==qr)return!1;var e=t.B;return Rl(e=lo(e,0|e[Re]),2048),t.B=e,t.j=void 0,t.o=void 0,!0}function ea(t){if(!co(t)&&Pn(t,0|t.B[Re]))throw Error()}function mr(t,e){e===void 0&&(e=0|t[Re]),32&e&&!(4096&e)&&Jt(t,4096|e)}function Up(t,e,n){return!!(2&n)||!(!(32&n)||4096&n)&&(Jt(e,2|n),t.j=qr,!0)}var Vv=kt(0),lr={};function Nt(t,e,n,i){if((e=rs(t.B,e,void 0,i))!==null||n&&t.o!==qr)return e}function rs(t,e,n,i){if(e===-1)return null;var s=e+(n?0:-1),r=t.length-1;if(!(r<1+(n?0:-1))){if(s>=r){var a=t[r];if(a!=null&&typeof a=="object"&&a.constructor===Object){n=a[e];var o=!0}else{if(s!==r)return;n=a}}else n=t[s];if(i&&n!=null){if((i=i(n))==null)return i;if(!Object.is(i,n))return o?a[e]=i:t[s]=i,i}return n}}function qe(t,e,n,i){ea(t);var s=t.B;return jt(s,0|s[Re],e,n,i),t}function jt(t,e,n,i,s){var r=n+(s?0:-1),a=t.length-1;if(a>=1+(s?0:-1)&&r>=a){let o=t[a];if(o!=null&&typeof o=="object"&&o.constructor===Object)return o[n]=i,e}return r<=a?(t[r]=i,e):(i!==void 0&&(n>=(a=(e??=0|t[Re])>>14&1023||536870912)?i!=null&&(t[a+(s?0:-1)]={[n]:i}):t[r]=i),e)}function Hv(t,e){return Qa(t=rs(t.B,e))||Array.isArray(t)}function Wv(t,e,n){return Hv(t,e=Yv(t,n)===e?e:-1)}function Br(t,e,n,i,s){var r=t.B,a=0|r[Re];i=i&&i!==4?i!==1&&(t?Pn(t,a):2&a)?1:i:4,s=!!s||i===3,i===2&&co(t)&&(a=0|(r=t.B)[Re]);var o=(t=Op(r,e))===dr?7:0|t[Re],l=Rp(o,a),c=!(4&l);if(c){let h=0,u=0;for(;h<t.length;h++){let d=n(t[h]);d!=null&&(t[u++]=d)}u<h&&(t.length=u),n=-513&l|4,l=n&=-1025,l&=-4097}return l!==o&&(Jt(t,l),2&l&&Object.freeze(t)),$v(t,l,r,a,e,i,c,s)}function $v(t,e,n,i,s,r,a,o){var l=e,c=eo(e);return c&&r===2&&(t=Pi(t),l=0,e=Vr(e,i),i=jt(n,i,s,t),c=!1),c||(r===1||r===4&&(2&e||!(16&e)&&32&i)?((e|=!t.length||a&&!(4096&e)||32&i&&!(4096&e||16&e)?2:256)!==l&&Jt(t,e),Object.freeze(t)):(o||(e|=16),e!==l&&Jt(t,e))),2&e||!(4096&e||16&e)||mr(n,i),t}function Op(t,e,n){return t=rs(t,e,n),Array.isArray(t)?t:dr}function eo(t){return!!(2&t)&&!!(4&t)||!!(256&t)}function Xv(t){return Nu(t,!0)}function qv(t){t=Pi(t);for(let e=0;e<t.length;e++){let n=t[e]=Pi(t[e]);Array.isArray(n[1])&&(n[1]=ao(n[1]))}return wl(t)}function $a(t,e,n,i){ea(t),jt(t=t.B,0|t[Re],e,(i==="0"?Number(n)===0:n===i)?void 0:n)}function gr(t,e,n){if(2&e)throw Error();var i=fr(e),s=Op(t,n,i),r=s===dr?7:0|s[Re],a=Rp(r,e);return(2&a||eo(a)||16&a)&&(a===r||eo(a)||Jt(s,a),s=Pi(s),r=0,a=Vr(a,e),jt(t,e,n,s,i)),(a&=-1549)!==r&&Jt(s,a),s}function Yv(t,e){return kp(Bp(t=t.B),t,void 0,e)}function Bp(t){if(ro)return t[dl]??(t[dl]=new Map);if(dl in t)return t[dl];var e=new Map;return Object.defineProperty(t,dl,{value:e}),e}function jv(t,e,n,i,s){var r=Bp(t),a=kp(r,t,e,n,s);return a!==i&&(a&&(e=jt(t,e,a,void 0,s)),r.set(n,i)),e}function kp(t,e,n,i,s){var r=t.get(i);if(r!=null)return r;r=0;for(let a=0;a<i.length;a++){let o=i[a];rs(e,o,s)!=null&&(r!==0&&(n=jt(e,n,r,void 0,s)),r=o)}return t.set(i,r),r}function zp(t,e,n){var i=0|t[Re],s=fr(i),r=rs(t,n,s);if(Qa(r)){if(!Pn(r))return co(r),r.B;var a=r.B}else Array.isArray(r)&&(a=r,2&i&&ao(a));if(a){let o=0|a[Re];2&o&&(a=lo(a,o))}return(a=Gr(a,e))!==r&&jt(t,i,n,a,s),a}function Pw(t,e,n,i,s){var r=!1;if(i=(function(a,o,l,c){return rs(a,o,l,c)})(t,i,s,a=>{var o=Dp(a,n,!1,e);return r=o!==a&&o!=null,o}),i!=null)return r&&!Pn(i)&&mr(t,e),i}function pt(t,e,n,i){var s=t.B,r=0|s[Re];if((e=Pw(s,r,e,n,i))==null)return e;if(!Pn(t,r=0|s[Re])){let a=Fp(e);a!==e&&(co(t)&&(r=0|(s=t.B)[Re]),mr(s,r=jt(s,r,n,e=a,i)))}return e}function Jv(t,e,n,i,s,r,a,o){r=r&&r!==4?r!==1&&(t?Pn(t,n):2&n)?1:r:4,a=!!a||r===3;var l=!!o&&!(t?Pn(t,n):2&n);(r===2||l)&&t&&co(t)&&(n=0|(e=t.B)[Re]);var c=(t=Op(e,s))===dr?7:0|t[Re],h=Rp(c,n);if(o=!(4&h)){var u=t,d=n;let p=!!(2&h);p&&(d|=2);let g=!p,v=!0,f=0,m=0;for(;f<u.length;f++){let M=Dp(u[f],i,!1,d);if(M instanceof i){if(!p){let E=Pn(M);g&&=!E,v&&=E}u[m++]=M}}m<f&&(u.length=m),h|=4,h=v?-4097&h:4096|h,h=g?8|h:-9&h}if(h!==c&&(Jt(t,h),2&h&&Object.freeze(t)),l&&!(8&h||!t.length&&(r===1||r===4&&(2&h||!(16&h)&&32&n)))){for(eo(h)&&(t=Pi(t),h=Vr(h,n),n=jt(e,n,s,t)),i=t,l=h,c=0;c<i.length;c++)(u=i[c])!==(h=Fp(u))&&(i[c]=h);l|=8,Jt(t,h=l=i.length?4096|l:-4097&l)}return $v(t,h,e,n,s,r,o,a)}function ta(t,e,n){var i=t.B;return Jv(t,i,0|i[Re],e,n,void 0,!1,!0)}function Zv(t){return t==null&&(t=void 0),t}function Ue(t,e,n,i,s){return qe(t,n,i=Zv(i),s),i&&!Pn(i)&&mr(t.B),t}function Ds(t,e,n,i){e:{var s=i=Zv(i);ea(t);let r=t.B,a=0|r[Re];if(s==null){let o=Bp(r);if(kp(o,r,a,n)!==e)break e;o.set(n,0)}else a=jv(r,a,n,e);jt(r,a,e,s)}return i&&!Pn(i)&&mr(t.B),t}function op(t,e,n){ea(t);var i=t.B,s=0|i[Re];if(n==null)jt(i,s,e);else{var r=n===dr?7:0|n[Re],a=r,o=eo(r),l=o||Object.isFrozen(n),c=!0,h=!0;for(let d=0;d<n.length;d++){var u=n[d];o||(u=Pn(u),c&&=!u,h&&=u)}o||(r=c?13:5,r=h?-4097&r:4096|r),l&&r===a||(n=Pi(n),a=0,r=Vr(r,s)),r!==a&&Jt(n,r),s=jt(i,s,e,n),2&r||!(4096&r||16&r)||mr(i,s)}return t}function Vr(t,e){return-273&(2&e?2|t:-3&t)}function gu(t,e,n,i){ea(t);var s=t.B;t=Jv(t,s,0|s[Re],n,e,2,!0),i=i??new n,t.push(i),e=n=t===dr?7:0|t[Re],(i=Pn(i))?(n&=-9,t.length===1&&(n&=-4097)):n|=4096,n!==e&&Jt(t,n),i||mr(s)}function fi(t,e,n){return Qr(Nt(t,e,n))}function In(t,e){return Nt(t,e,void 0,ni)??0}function lp(t,e,n,i){return pt(t,e,n=Yv(t,i)===n?n:-1,void 0)}function Di(t,e,n){if(n!=null){if(typeof n!="number"||!Cl(n))throw bl("int32");n|=0}qe(t,e,n)}function iu(t,e,n){return qe(t,e,n==null?n:(function(i){if(r??=1024,!oo(i))throw bl("uint64");var s=typeof i;switch(r){case 512:switch(s){case"string":return rp(i);case"bigint":return String(vl(64,i));default:return i_(i)}case 1024:switch(s){case"string":var r=pr(Number(i));return Li(r)&&r>=0?i=kt(r):((r=i.indexOf("."))!==-1&&(i=i.substring(0,r)),i=Jr()?kt(vl(64,BigInt(i))):kt(Dv(i)?i:Kr(i,Yr))),i;case"bigint":return kt(vl(64,i));default:return kt(i>=0&&Li(i)?i:i_(i))}case 0:switch(s){case"string":return rp(i);case"bigint":return kt(vl(64,i));default:return Fv(i)}default:return Iv(r)}})(n))}function Ne(t,e,n){qe(t,e,n==null?n:ip(n))}function pi(t,e,n){$a(t,e,Ls(n),"")}function _u(t,e,n){{ea(t);let a=t.B,o=0|a[Re];if(n==null)jt(a,o,e);else{var i=t=n===dr?7:0|n[Re],s=eo(t),r=s||Object.isFrozen(n);for(s||(t=0),r||(n=Pi(n),i=0,t=Vr(t,o),r=!1),t|=5,t|=(4&t?512&t?512:1024&t?1024:0:void 0)??1024,s=0;s<n.length;s++){let l=n[s],c=Bv(l);Object.is(l,c)||(r&&(n=Pi(n),i=0,t=Vr(t,o),r=!1),n[s]=c)}t!==i&&(r&&(n=Pi(n),t=Vr(t,o)),Jt(n,t)),jt(a,o,e,n)}}}function zu(t,e,n){ea(t),Br(t,e,gn,2,!0).push(Bv(n))}var Ga=class{constructor(t,e,n){if(this.buffer=t,n&&!e)throw Error();this.h=e}};function Gu(t,e){if(typeof t=="string")return new Ga(xv(t),e);if(Array.isArray(t))return new Ga(new Uint8Array(t),e);if(t.constructor===Uint8Array)return new Ga(t,!1);if(t.constructor===ArrayBuffer)return t=new Uint8Array(t),new Ga(t,!1);if(t.constructor===is)return e=Ap(t)||new Uint8Array(0),new Ga(e,!0,t);if(t instanceof Uint8Array)return t=t.constructor===Uint8Array?t:new Uint8Array(t.buffer,t.byteOffset,t.byteLength),new Ga(t,!1);throw Error()}function Gp(t,e){var n=0,i=0,s=0,r=t.j,a=t.h;do{var o=r[a++];n|=(127&o)<<s,s+=7}while(s<32&&128&o);if(s>32)for(i|=(127&o)>>4,s=3;s<32&&128&o;s+=7)i|=(127&(o=r[a++]))<<s;if(Hr(t,a),!(128&o))return e(n>>>0,i>>>0);throw Error()}function Vp(t){for(var e=0,n=t.h,i=n+10,s=t.j;n<i;){let r=s[n++];if(e|=r,!(128&r))return Hr(t,n),!!(127&e)}throw Error()}function Os(t){return Kv(t,!1)}function Kv(t,e){var n=t.j,i=t.h,s=n[i++],r=127&s;if(128&s&&(r|=(127&(s=n[i++]))<<7,128&s&&(r|=(127&(s=n[i++]))<<14,128&s&&(r|=(127&(s=n[i++]))<<21,128&s)))){if(r|=(s=n[i++])<<28,e){if(240&s)throw Error()}else if(128&s&&128&n[i++]&&128&n[i++]&&128&n[i++]&&128&n[i++]&&128&n[i++])throw Error()}return Hr(t,i),r}function as(t){return Os(t)>>>0}function vu(t){return Gp(t,Cv)}function cp(t){var e=t.j,n=t.h,i=e[n+0],s=e[n+1],r=e[n+2];return e=e[n+3],Hr(t,t.h+4),(i|s<<8|r<<16|e<<24)>>>0}function xu(t){var e=cp(t);t=2*(e>>31)+1;var n=e>>>23&255;return e&=8388607,n==255?e?NaN:t*(1/0):n==0?1401298464324817e-60*t*e:t*Math.pow(2,n-150)*(e+8388608)}function Lw(t){return Os(t)}function Hr(t,e){if(t.h=e,e>t.i)throw Error()}function Qv(t,e){if(e<0)throw Error();var n=t.h;if((e=n+e)>t.i)throw Error();return t.h=e,n}function e1(t,e){if(e==0)return Xr();var n=Qv(t,e);return t.fa&&t.v?n=t.j.subarray(n,n+e):(t=t.j,n=n===(e=n+e)?new Uint8Array(0):dw?t.slice(n,e):new Uint8Array(t.subarray(n,e))),n.length==0?Xr():new is(n,Za)}var Dw=class{constructor(t,e,n,i){this.j=null,this.v=!1,this.h=this.i=this.o=0,this.init(t,e,n,i)}init(t,e,n,{fa:i=!1,oa:s=!1}={}){this.fa=i,this.oa=s,t&&(t=Gu(t,this.oa),this.j=t.buffer,this.v=t.h,this.o=e||0,this.i=n!==void 0?this.o+n:this.j.length,this.h=this.o)}clear(){this.j=null,this.v=!1,this.h=this.i=this.o=0,this.fa=!1}},l_=[],to=0;function t1(t,e,n,i){if(yu.length){let s=yu.pop();return s.C(i),s.h.init(t,e,n,i),s}return new Nw(t,e,n,i)}function n1(t){t.h.clear(),t.i=-1,t.j=-1,yu.length<100&&yu.push(t)}function i1(t){var e=t.h;if(e.h==e.i)return!1;t.o=t.h.h;var n=Y3?Kv(t.h,!0)>>>0:as(t.h);if(e=n>>>3,!((n&=7)>=0&&n<=5)||e<1)throw Error();return t.i=e,t.j=n,!0}function su(t){try{switch(t.j){case 0:t.j!=0?su(t):Vp(t.h);break;case 1:var e=t.h;Hr(e,e.h+8);break;case 2:if(t.j!=2)su(t);else{var n=as(t.h),i=t.h;Hr(i,i.h+n)}break;case 5:var s=t.h;Hr(s,s.h+4);break;case 3:s1();let r=t.i;try{for(;;){if(!i1(t))throw Error();if(t.j==4){if(t.i!=r)throw Error();break}su(t)}}catch(a){throw a instanceof RangeError?new SyntaxError:a}finally{to>0&&to--}break;default:throw Error()}}catch(r){throw r instanceof RangeError?new SyntaxError:r}}function s1(){if(to>=100)throw new SyntaxError;to++}function Il(t,e,n){var i=t.h.i,s=as(t.h),r=(s=t.h.h+s)-i;if(r<=0&&(t.h.i=s,n(e,t,void 0,void 0,void 0),r=s-t.h.h),r)throw Error();return t.h.h=s,t.h.i=i,e}function Hp(t){var e=as(t.h),n=Qv(t=t.h,e);if(t=t.j,X3){var i,s=t;(i=$f)||(i=$f=new TextDecoder("utf-8",{fatal:!0})),e=n+e,s=n===0&&e===s.length?s:s.subarray(n,e);try{var r=i.decode(s)}catch(o){if(Kh===void 0){try{i.decode(new Uint8Array([128]))}catch{}try{i.decode(new Uint8Array([97])),Kh=!0}catch{Kh=!1}}throw!Kh&&($f=void 0),o}}else{e=(r=n)+e,n=[];let o,l=null;for(;r<e;){var a=t[r++];a<128?n.push(a):a<224?r>=e?Or():(o=t[r++],a<194||(192&o)!=128?(r--,Or()):n.push((31&a)<<6|63&o)):a<240?r>=e-1?Or():(o=t[r++],(192&o)!=128||a===224&&o<160||a===237&&o>=160||(192&(i=t[r++]))!=128?(r--,Or()):n.push((15&a)<<12|(63&o)<<6|63&i)):a<=244?r>=e-2?Or():(o=t[r++],(192&o)!=128||o-144+(a<<28)>>30||(192&(i=t[r++]))!=128||(192&(s=t[r++]))!=128?(r--,Or()):(a=(7&a)<<18|(63&o)<<12|(63&i)<<6|63&s,a-=65536,n.push(55296+(a>>10&1023),56320+(1023&a)))):Or(),n.length>=8192&&(l=Yg(l,n),n.length=0)}r=Yg(l,n)}return r}function Wp(t){var e=as(t.h);return e1(t.h,e)}function Pl(t,e,n){var i=as(t.h);for(i=t.h.h+i;t.h.h<i;)n.push(e(t.h))}var Nw=class{constructor(t,e,n,i){if(l_.length){let s=l_.pop();s.init(t,e,n,i),t=s}else t=new Dw(t,e,n,i);this.h=t,this.o=this.h.h,this.j=this.i=-1,this.C(i)}C({ua:t=!1}={}){this.ua=t}},yu=[];function Fw(t,e){return new Mu(t,e)}function Uw(t,e){return new Su(t,e)}function Ow(t){return new Mu(4294967295&t,Math.floor(t/4294967296))}var Bw,Mu=class{constructor(t,e){this.j=t>>>0,this.h=e>>>0}};function kw(t){return new Su(4294967295&t,Math.floor(t/4294967296))}var zw,c_,h_,u_,Yf,d_,fl,Qh,Su=class{constructor(t,e){this.j=t>>>0,this.h=e>>>0}};function r1(t,e,n){return typeof BigInt64Array<"u"?(fl||(fl=new BigInt64Array(1),Qh=new Uint32Array(fl.buffer),fl[0]=BigInt(1),d_=Qh[0]===1),fl[0]=t,new e(Qh[t=d_?0:1],Qh[1-t])):(Yf||(c_=BigInt(Number.MIN_SAFE_INTEGER),h_=BigInt(Number.MAX_SAFE_INTEGER),u_=BigInt(4294967295),Yf=BigInt(32)),t>=c_&&t<=h_?n(Number(t)):(t=BigInt.asUintN(64,t),new e(Number(t&u_),Number(t>>Yf))))}function hr(t,e,n){for(;n>0||e>127;)t.h.push(127&e|128),e=(e>>>7|n<<25)>>>0,n>>>=7;t.h.push(e)}function El(t,e){t.h.push(e>>>0&255),t.h.push(e>>>8&255),t.h.push(e>>>16&255),t.h.push(e>>>24&255)}function ho(t,e){for(;e>127;)t.h.push(127&e|128),e>>>=7;t.h.push(e)}function Ll(t,e){if(e>=0)ho(t,e);else{for(let n=0;n<9;n++)t.h.push(127&e|128),e>>=7;t.h.push(1)}}var Gw=class{constructor(){this.h=[]}length(){return this.h.length}end(){var t=this.h;return this.h=[],t}};function a1(t,e){hr(this,t,e)}function Vw(t,e){var n=e>>31;hr(this,(t<<1^n)>>>0,e=((e<<1|t>>>31)^n)>>>0)}function no(t,e){e.length!==0&&(t.i.push(e),t.j+=e.length)}function Dn(t,e,n){ho(t.h,8*e+n)}function $p(t,e){return Dn(t,e,2),e=t.h.end(),no(t,e),e.push(t.j),e}function Xp(t,e){var n=e.pop();for(n=t.j+t.h.length()-n;n>127;)e.push(127&n|128),n>>>=7,t.j++;e.push(n),t.j++}function o1(t,e,n){if(n!=null)switch(Dn(t,e,0),typeof n){case"number":Zr(n,a1,t.h);break;case"bigint":e=r1(n,Su,kw),hr(t.h,e.j,e.h);break;default:e=n?/^-?\d+$/.test(n)?Kr(n,Uw):null:zw||=new Su(0,0),hr(t.h,e.j,e.h)}}function Dl(t,e,n){Dn(t,e,2),ho(t.h,n.length),no(t,t.h.end()),no(t,n)}function bu(t,e,n,i){n!=null&&(e=$p(t,e),i(n,t),Xp(t,e))}var Hw=class{constructor(){this.i=[],this.j=0,this.h=new Gw}};function gi(){var t=class{constructor(){throw Error()}};return Object.setPrototypeOf(t,t.prototype),t}var qp=gi(),l1=gi(),Yp=gi(),Vu=gi(),jp=gi(),Hu=gi(),Ww=gi(),$w=gi(),Wu=gi(),Xw=gi(),$u=gi(),Jp=gi();function ks(t,e,n){var i=t.B;ss&&ss in i&&(i=i[ss])&&delete i[e.h],i=fr(0|t.B[Re]),e.j?e.o(t,e.j,e.h,n,i):e.o(t,e.h,n,i)}var ye=class{constructor(t,e){this.B=zv(t,e,void 0,2048)}toJSON(){return kv(this)}v(){var t=kT,e=this.B,n=t.h,i=ss;return ro&&i&&e[i]?.[n]!=null&&Ka(nw,3),e=fr(0|this.B[Re]),t.j?t.i(this,t.j,t.h,e):t.i(this,t.h,t.defaultValue,e)}};ye.prototype[Sv]=Tv,ye.prototype.toString=function(){return this.B.toString()};var uo=class{constructor(t,e,n){this.h=t,this.j=e,t=qp,this.i=!!t&&n===t||!1}};function Xu(t,e){return new uo(t,e,qp)}function c1(t,e,n,i,s){bu(t,n,f1(e,i),s)}var h1,u1,qw=Xu(function(t,e,n,i,s){return t.j===2&&(Il(t,zp(e,i,n),s),!0)},c1),Yw=Xu(function(t,e,n,i,s){return t.j===2&&(Il(t,zp(e,i,n),s),!0)},c1),qu=Symbol(),Yu=Symbol(),hp=Symbol(),f_=Symbol(),p_=Symbol();function na(t,e,n,i){var s=i[t];if(s)return s;(s={}).Ca=i,s.ba=(function(u){switch(typeof u){case"boolean":return Ew||=[0,void 0,!0];case"number":return u>0?void 0:u===0?Aw||=[0,void 0]:[-u,void 0];case"string":return[0,u];case"object":return u}})(i[0]);var r=i[1],a=1;r&&r.constructor===Object&&(s.extensions=r,typeof(r=i[++a])=="function"&&r.length>0&&(s.va=!0,h1??=r,u1??=i[a+1],r=i[a+=2]));for(var o={};r&&Array.isArray(r)&&r.length&&typeof r[0]=="number"&&r[0]>0;){for(var l=0;l<r.length;l++)o[r[l]]=r;r=i[++a]}for(l=1;r!==void 0;){let u;typeof r=="number"&&(l+=r,r=i[++a]);var c=void 0;if(r instanceof uo?u=r:(u=qw,a--),u?.i){r=i[++a],c=i;var h=a;typeof r=="function"&&(r=r(),c[h]=r),c=r}for(h=l+1,typeof(r=i[++a])=="number"&&r<0&&(h-=r,r=i[++a]);l<h;l++){let d=o[l];c?n(s,l,u,c,d):e(s,l,u,d)}}return i[t]=s}function d1(t){return Array.isArray(t)?t[0]instanceof uo?t:[Yw,t]:[t,void 0]}function f1(t,e){return t instanceof ye?t.B:Array.isArray(t)?Gr(t,e):void 0}function Zp(t,e,n,i){var s=n.h;t[e]=i?(r,a,o)=>s(r,a,o,i):s}function Kp(t,e,n,i,s){var r,a,o=n.h;t[e]=(l,c,h)=>o(l,c,h,a||=na(Yu,Zp,Kp,i).ba,r||=Qp(i),s)}function Qp(t){var e=t[hp];if(e!=null)return e;var n=na(Yu,Zp,Kp,t);return e=n.va?(i,s)=>h1(i,s,n):(i,s)=>{e:{s1();try{for(;i1(s)&&s.j!=4;){let d=s.i,p=n[d];if(p==null){let g=n.extensions;if(g){let v=g[d];if(v){let f=Jw(v);f!=null&&(p=n[d]=f)}}}if(p==null||!p(s,i,d)){var r=s;let g=r.o;if(su(r),r.ua)var a=void 0;else{let v=r.h.h-g;r.h.h=g,a=e1(r.h,v)}r=void 0;var o=i,l=d,c=a;c&&((r=o[ss]??(o[ss]=new ap))[l]??(r[l]=[])).push(c)}}let u=Bu(i);u&&(u.h=n.Ca[p_]);var h=!0;break e}catch(u){throw u instanceof RangeError?new SyntaxError:u}finally{to>0&&to--}h=void 0}return h},t[hp]=e,t[p_]=jw.bind(t),e}function jw(t,e,n,i){var s=this[Yu],r=this[hp],a=Gr(void 0,s.ba),o=Bu(t);if(o){var l=!1,c=s.extensions;if(c){if(s=(h,u,d)=>{if(d.length!==0)if(c[u])for(let p of d){h=t1(p);try{l=!0,r(a,h)}finally{n1(h)}}else i?.(t,u,d)},e==null)mu(o,s);else if(o!=null){let h=o[e];h&&s(o,e,h)}if(l){let h=0|t[Re];if(2&h&&2048&h&&!n?.Qa)throw Error();let u=fr(h),d=(p,g)=>{if(rs(t,p,u)!=null){if(n?.Pa===1)return;throw Error()}g!=null&&(h=jt(t,h,p,g,u)),delete o[p]};e==null?Ev(a,0|a[Re],(p,g)=>{d(p,g)}):d(e,rs(a,e,u))}}}}function Jw(t){var e=(t=d1(t))[0].h;if(t=t[1]){let n=Qp(t),i=na(Yu,Zp,Kp,t).ba;return(s,r,a)=>e(s,r,a,i,n)}return e}function ju(t,e,n){t[e]=n.j}function Ju(t,e,n,i){var s,r,a=n.j;t[e]=(o,l,c)=>a(o,l,c,r||=na(qu,ju,Ju,i).ba,s||=p1(i))}function p1(t){var e=t[f_];if(!e){let n=na(qu,ju,Ju,t);e=(i,s)=>m1(i,s,n),t[f_]=e}return e}function m1(t,e,n){Ev(t,0|t[Re],(i,s)=>{if(s!=null){var r=(function(a,o){var l=a[o];if(l)return l;if((l=a.extensions)&&(l=l[o])){var c=(l=d1(l))[0].j;if(l=l[1]){let h=p1(l),u=na(qu,ju,Ju,l).ba;l=a.va?u1(u,h):(d,p,g)=>c(d,p,g,u,h)}else l=c;return a[o]=l}})(n,i);r?r(e,s,i):i<500||Ka(tp,3)}}),(t=Bu(t))&&mu(t,(i,s,r)=>{for(no(e,e.h.end()),i=0;i<r.length;i++)no(e,Ap(r[i])||new Uint8Array(0))})}var Zw=kt(0);function zs(t,e,n){if(Array.isArray(e)){var i=0|e[Re];if(4&i)return e;for(var s=0,r=0;s<e.length;s++){let a=t(e[s]);a!=null&&(e[r++]=a)}return r<s&&(e.length=r),t=1|i,n&&(t=-1537&t|4),t!==i&&Jt(e,t),n&&2&t&&Object.freeze(e),e}}var g1=(t,e)=>{var n=new Hw;m1(t.B,n,na(qu,ju,Ju,e)),no(n,n.h.end()),t=new Uint8Array(n.j);var i=(e=n.i).length,s=0;for(let r=0;r<i;r++){let a=e[r];t.set(a,s),s+=a.length}return n.i=[t],t};function Wt(t,e,n){return new uo(t,e,n)}function Gs(t,e,n){return new uo(t,e,n)}function an(t,e,n){jt(t,0|t[Re],e,n,fr(0|t[Re]))}var Kw=Xu(function(t,e,n,i,s){if(t.j!==2)return!1;if(t=Pi(t=Il(t,Gr([void 0,void 0],i),s)),s=fr(i=0|e[Re]),2&i)throw Error();var r=rs(e,n,s);if(r instanceof Us)2&r.N?((r=r.da()).push(t),jt(e,i,n,r,s)):r.Ka(t);else if(Array.isArray(r)){var a=0|r[Re];8192&a||Jt(r,a|=8192),2&a&&jt(e,i,n,r=qv(r),s),r.push(t)}else jt(e,i,n,wl([t]),s);return!0},function(t,e,n,i,s){if(e instanceof Us)e.forEach((r,a)=>{bu(t,n,Gr([a,r],i),s)});else if(Array.isArray(e)){for(let r=0;r<e.length;r++){let a=e[r];Array.isArray(a)&&bu(t,n,Gr(a,i),s)}wl(e)}});function _1(t,e,n){(e=ni(e))!=null&&(Dn(t,n,5),El(t.h,Cp(e)))}function em(t,e,n){(e=Lp(e))!=null&&o1(t,n,e)}function v1(t,e,n){(e=Qr(e))!=null&&e!=null&&(Dn(t,n,0),Ll(t.h,e))}function x1(t,e,n){(e=e==null||typeof e=="boolean"?e:typeof e=="number"?!!e:void 0)!=null&&(Dn(t,n,0),t.h.h.push(e?1:0))}function y1(t,e,n){(e=gn(e))!=null&&Dl(t,n,mv(e))}function M1(t,e,n,i,s){bu(t,n,f1(e,i),s)}function tm(t,e,n){(e=Ov(e))!=null&&Dl(t,n,Gu(e,!0).buffer)}function S1(t,e,n){(e=Pv(e))!=null&&e!=null&&(Dn(t,n,0),ho(t.h,e))}function b1(t,e,n){(e=Qr(e))!=null&&(e=parseInt(e,10),Dn(t,n,0),Ll(t.h,e))}function w1(t,e,n){return(t.j===5||t.j===2)&&(e=gr(e,0|e[Re],n),t.j==2?Pl(t,xu,e):e.push(xu(t.h)),!0)}function T1(t,e,n){return t.j===0&&(an(e,n,vu(t.h)),!0)}function E1(t,e,n){return(t.j===0||t.j===2)&&(e=gr(e,0|e[Re],n),t.j==2?Pl(t,Os,e):e.push(Os(t.h)),!0)}function A1(t,e,n){return t.j===2&&(an(e,n,(t=Wp(t))===Xr()?void 0:t),!0)}var m_=Wt(function(t,e,n){if(t.j!==1)return!1;var i=t.h;t=cp(i);var s=cp(i);i=2*(s>>31)+1;var r=s>>>20&2047;return t=4294967296*(1048575&s)+t,an(e,n,r==2047?t?NaN:i*(1/0):r==0?5e-324*i*t:i*Math.pow(2,r-1075)*(t+4503599627370496)),!0},function(t,e,n){(e=ni(e))!=null&&(Dn(t,n,1),t=t.h,(n=Av||=new DataView(new ArrayBuffer(8))).setFloat64(0,+e,!0),e=n.getUint32(0,!0),n=n.getUint32(4,!0),El(t,e),El(t,n))},Xw),zt=Wt(function(t,e,n){return t.j===5&&(an(e,n,xu(t.h)),!0)},_1,Wu),Qw=Gs(w1,function(t,e,n){if((e=zs(ni,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&(Dn(i,s,5),El(i.h,Cp(r)))}},Wu),nm=Gs(w1,function(t,e,n){if((e=zs(ni,e,!0))!=null&&e.length)for(Dn(t,n,2),ho(t.h,4*e.length),n=0;n<e.length;n++)El(t.h,Cp(e[n]))},Wu),eT=Wt(function(t,e,n){return t.j===5&&(an(e,n,(t=xu(t.h))===0?void 0:t),!0)},_1,Wu),pl=Wt(function(t,e,n){return T1(t,e,n)},em,Hu),At=Wt(function(t,e,n){return T1(t,e,n)},em,Hu),tT=Gs(function(t,e,n){return t.j!==0&&t.j!==2?t=!1:(e=gr(e,0|e[Re],n),t.j==2?Pl(t,vu,e):e.push(vu(t.h)),t=!0),t},function(t,e,n){if((e=zs(Lp,e,!1))!=null)for(let i=0;i<e.length;i++)o1(t,n,e[i])},Hu),ru=Wt(function(t,e,n){return t.j!==0?e=!1:(an(e,n,(t=vu(t.h))===Zw?void 0:t),e=!0),e},em,Hu),wu=Wt(function(t,e,n){return t.j!==0?t=!1:(an(e,n,Gp(t.h,fw)),t=!0),t},function(t,e,n){if(e=(function(i){if(i==null)return i;var s=typeof i;if(s==="bigint")return kt(vl(64,i));if(oo(i)){if(s==="string")return rp(i);if(s==="number")return Fv(i)}})(e),e!=null&&e!=null)switch(Dn(t,n,0),typeof e){case"number":Zr(e,a1,t.h);break;case"bigint":n=r1(e,Mu,Ow),hr(t.h,n.j,n.h);break;default:n=e?/^\d+$/.test(e)?Kr(e,Fw):null:Bw||=new Mu(0,0),hr(t.h,n.j,n.h)}},Ww),et=Wt(function(t,e,n){return t.j===0&&(an(e,n,Os(t.h)),!0)},v1,Vu),g_=Gs(E1,function(t,e,n){if((e=zs(Qr,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&(Dn(i,s,0),Ll(i.h,r))}},Vu),fo=Gs(E1,function(t,e,n){if((e=zs(Qr,e,!0))!=null&&e.length){n=$p(t,n);for(let i=0;i<e.length;i++)Ll(t.h,e[i]);Xp(t,n)}},Vu),kr=Wt(function(t,e,n){return t.j===0&&(an(e,n,(t=Os(t.h))===0?void 0:t),!0)},v1,Vu),Be=Wt(function(t,e,n){return t.j===0&&(an(e,n,Vp(t.h)),!0)},x1,l1),Wr=Wt(function(t,e,n){return t.j===0&&(an(e,n,(t=Vp(t.h))===!1?void 0:t),!0)},x1,l1),sn=Gs(function(t,e,n){return t.j===2&&(t=Hp(t),gr(e,0|e[Re],n).push(t),!0)},function(t,e,n){if((e=zs(gn,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&Dl(i,s,mv(r))}},Yp),Is=Wt(function(t,e,n){return t.j===2&&(an(e,n,(t=Hp(t))===""?void 0:t),!0)},y1,Yp),re=Wt(function(t,e,n){return t.j===2&&(an(e,n,Hp(t)),!0)},y1,Yp),Ct=(function(t,e,n=qp){return new uo(t,e,n)})(function(t,e,n,i,s){return t.j===2&&(i=Gr(void 0,i),gr(e,0|e[Re],n).push(i),Il(t,i,s),!0)},function(t,e,n,i,s){if(Array.isArray(e)){for(let r=0;r<e.length;r++)M1(t,e[r],n,i,s);1&(t=0|e[Re])||Jt(e,1|t)}}),ht=Xu(function(t,e,n,i,s,r){if(t.j!==2)return!1;var a=0|e[Re];return jv(e,a,r,n,fr(a)),Il(t,e=zp(e,i,n),s),!0},M1),Xa=Wt(function(t,e,n){return t.j===2&&(an(e,n,Wp(t)),!0)},tm,$u),R1=Gs(function(t,e,n){return t.j===2&&(t=Wp(t),gr(e,0|e[Re],n).push(t),!0)},function(t,e,n){if((e=zs(Ov,e,!1))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&Dl(i,s,Gu(r,!0).buffer)}},$u),C1=Wt(function(t,e,n){return t.j===0&&(an(e,n,as(t.h)),!0)},S1,jp),nT=Gs(function(t,e,n){return(t.j===0||t.j===2)&&(e=gr(e,0|e[Re],n),t.j==2?Pl(t,as,e):e.push(as(t.h)),!0)},function(t,e,n){if((e=zs(Pv,e,!0))!=null)for(let a=0;a<e.length;a++){var i=t,s=n,r=e[a];r!=null&&(Dn(i,s,0),ho(i.h,r))}},jp),iT=Wt(function(t,e,n){return t.j===0&&(an(e,n,(t=as(t.h))===0?void 0:t),!0)},S1,jp),be=Wt(function(t,e,n){return t.j===0&&(an(e,n,Os(t.h)),!0)},b1,Jp),au=Wt(function(t,e,n){return t.j===0&&(an(e,n,(t=Os(t.h))===0?void 0:t),!0)},b1,Jp),sT=Wt(function(t,e,n){return t.j!==0?t=!1:(an(e,n,(function(i){return Gp(i,(s,r)=>{var a=-(1&s);return Cv(s=(s>>>1|r<<31)^a,r>>>1^a)})})(t.h)),t=!0),t},function(t,e,n){if((e=Lp(e))!=null&&e!=null)switch(Dn(t,n,0),typeof e){case"number":var i=e;n=i<0,i=((i=2*Math.abs(i))-(e=i>>>0))/4294967296>>>0,n&&(e==0?i==0?i=e=4294967295:(i--,e=4294967295):e--),hr(t.h,e,i);break;case"bigint":n=e<<BigInt(1)^e>>BigInt(63),hr(t.h,Number(BigInt.asUintN(32,n)),Number(BigInt.asUintN(32,n>>BigInt(32))));break;default:Kr(e,Vw,t.h)}},$w),up=class{constructor(e,n){this.h=e,this.j=n,this.i=pt,this.o=Ue,this.defaultValue=void 0}register(){Du(this)}};function os(t,e){return new up(t,e)}function _r(t,e){return(n,i)=>{e:{let r={oa:!0};i&&Object.assign(r,i),n=t1(n,void 0,void 0,r);try{let a=new t,o=a.B;Qp(e)(o,n);var s=a;break e}catch(a){throw a instanceof RangeError?new SyntaxError:a}finally{n1(n)}s=void 0}return s}}function im(t){return e=>g1(e,t)}function Zu(t){return function(){return g1(this,t)}}var rT=[0,Xa,R1,Be,re],aT=[0,Is,[0,au,[0,ru,kr],au,-1,[0,be],au,-1],Wt(A1,tm,$u)],jf,__=class extends ye{constructor(t){super(t)}},v_=[0,Is,Wt(A1,function(t,e,n){if(e!=null){if(e instanceof ye){let i=e.Ra;return void(i?(e=i(e),e!=null&&Dl(t,n,Gu(e,!0).buffer)):Ka(tp,3))}if(Array.isArray(e))return void Ka(tp,3)}tm(t,e,n)},$u)],oT=[0,1,[0,12,et,10,Be],[0,7,[0,et,-1]]],x_=globalThis.trustedTypes,lT=class{constructor(t){this.h=t}toString(){return this.h+""}};function y_(t){var e;return jf===void 0&&(jf=(function(){var n=null;if(!x_)return n;try{let i=s=>s;n=x_.createPolicy("goog#html",{createHTML:i,createScript:i,createScriptURL:i})}catch{}return n})()),t=(e=jf)?e.createScriptURL(t):t,new lT(t)}function cT(t,...e){if(e.length===0)return y_(t[0]);var n=t[0];for(let i=0;i<e.length;i++)n+=encodeURIComponent(e[i])+t[i+1];return y_(n)}var I1=[0,et,be,Be,-1,fo,be,-1,Be,-1],P1=[0,be,-1,Be],L1=class extends ye{constructor(t){super(t)}},D1=[0,Be,re,Be,be,-1,Gs(function(t,e,n){return(t.j===0||t.j===2)&&(e=gr(e,0|e[Re],n),t.j==2?Pl(t,Lw,e):e.push(Os(t.h)),!0)},function(t,e,n){if((e=zs(Qr,e,!0))!=null&&e.length){n=$p(t,n);for(let i=0;i<e.length;i++)Ll(t.h,e[i]);Xp(t,n)}},Jp),re,-1,[0,Be,-1],be,Be,-1,P1],hT=class extends ye{constructor(t){super(t)}},uT=class extends ye{constructor(t){super(t)}},N1=class extends ye{constructor(t){super(t)}h(){return Hv(this,9)}},F1=[0,3,Be,-1,2,[0,[2],et,ht,[0,C1]],[0,be,Be,be,Be,be,4,[0,Be,re,-1,Be,et,-1,Be],be,Be,-4,be,sn,Be,sn,Be,-1,et,Be,-3,[0,Be,et],[0,re,et,-1],[0,Be],[0,Be,-1],[0,Be,et,-1]],[0,[3,4],re,-1,ht,[0,et,be],ht,[0,be,-2]],[0],re,Be],U1=[0,re,-2],M_=class extends ye{constructor(t){super(t)}},O1=[0],dT=class extends ye{constructor(t){super(t)}},B1=[0,et,Be,1,Be,-4],Ni=class extends ye{constructor(t){super(t,2)}},rn={};rn[336783863]=[0,re,Be,-1,et,[0,[1,2,3,4,5,6,7,8,9],ht,O1,ht,D1,ht,U1,ht,B1,ht,I1,ht,[0,re,-2],ht,[0,re,be],ht,F1,ht,P1],[0,re],Be,[0,[1,3],[2,4],ht,[0,fo],-1,ht,[0,sn],-1,Ct,[0,re,-1]],re];var S_=[0,ru,-1,Wr,-3,ru,fo,Is,kr,ru,-1,Wr,kr,Wr,-2,Is];function Gt(t,e){zu(t,3,e)}function ft(t,e){zu(t,4,e)}var ii=class extends ye{constructor(t){super(t,500)}C(t){return Ue(this,0,7,t)}},Ml=[-1,{}],b_=[0,re,1,Ml],w_=[0,re,sn,Ml];function Fi(t,e){gu(t,1,ii,e)}function Zt(t,e){zu(t,10,e)}function vt(t,e){zu(t,15,e)}var _i=class extends ye{constructor(t){super(t,500)}C(t){return Ue(this,0,1001,t)}},k1=[-500,Ct,[-500,Is,-1,sn,-3,[-2,rn,Be],Ct,v_,kr,-1,b_,w_,Ct,[0,Is,Wr],Is,S_,kr,sn,987,sn],4,Ct,[-500,re,-1,[-1,{}],998,re],Ct,[-500,re,sn,-1,[-2,{},Be],997,sn,-1],kr,Ct,[-500,re,sn,Ml,998,sn],sn,kr,b_,w_,Ct,[0,Is,-1,Ml],sn,-2,S_,Is,-1,Wr,[0,Wr,iT],978,Ml,Ct,v_];_i.prototype.h=Zu(k1);var fT=_r(_i,k1),pT=class extends ye{constructor(t){super(t)}},z1=class extends ye{constructor(t){super(t)}h(){return ta(this,pT,1)}},G1=[0,Ct,[0,et,zt,re,-1]],Ku=_r(z1,G1),mT=class extends ye{constructor(t){super(t)}},gT=class extends ye{constructor(t){super(t)}},Jf=class extends ye{constructor(t){super(t)}i(){return pt(this,mT,2)}h(){return ta(this,gT,5)}},V1=_r(class extends ye{constructor(t){super(t)}},[0,sn,fo,nm,[0,be,[0,et,-3],[0,zt,-3],[0,et,-1,[0,Ct,[0,et,-2]]],Ct,[0,zt,-1,re,zt]],re,-1,At,Ct,[0,et,zt],sn,At]),_T=class extends ye{constructor(t){super(t)}},qa=_r(class extends ye{constructor(t){super(t)}},[0,Ct,[0,zt,-4]]),vT=class extends ye{constructor(t){super(t)}},Nl=_r(class extends ye{constructor(t){super(t)}},[0,Ct,[0,zt,-4]]),xT=class extends ye{constructor(t){super(t)}},yT=[0,et,-1,nm,be],H1=class extends ye{constructor(t){super(t)}};H1.prototype.h=Zu([0,zt,-4,At]);var MT=class extends ye{constructor(t){super(t)}},ST=_r(class extends ye{constructor(t){super(t)}},[0,Ct,[0,1,et,re,G1],At]),bT=class extends ye{constructor(t){super(t)}},wT=class extends ye{constructor(t){super(t)}h(){var t=Nt(this,1,void 0,Xv);return t??Xr()}},TT=class extends ye{constructor(t){super(t)}},ou=[1,2],ET=_r(class extends ye{constructor(t){super(t)}},[0,Ct,[0,ou,ht,[0,nm],ht,[0,Xa],et,re],At]),sm=class extends ye{constructor(t){super(t)}},W1=[0,re,et,zt,sn,-1],T_=class extends ye{constructor(t){super(t)}},AT=[0,Be,-1],Tu=class extends ye{constructor(t){super(t)}h(){return Wv(this,2,Ns)}i(){return lp(this,N1,6,Ns)}},Ns=[1,2,3,4,5,6],Eu=class extends ye{constructor(t){super(t)}h(){return Nt(this,1,void 0,Xv)!=null}i(){return gn(Nt(this,2))!=null}},Vt=class extends ye{constructor(t){super(t)}},$1=[0,Xa,re,[0,et,At,-1],[0,wu,At]],Ht=[0,$1,Be,[0,Ns,ht,B1,ht,D1,ht,I1,ht,O1,ht,U1,ht,F1],be],RT=im(Ht),Qu=class extends ye{constructor(t){super(t)}},rm=[0,Ht,zt,-1,et],CT=os(502141897,Qu);rn[502141897]=rm;var IT=_r(class extends ye{constructor(t){super(t)}},[0,[0,be,-1,Qw,nT],yT]),X1=class extends ye{constructor(t){super(t)}},q1=class extends ye{constructor(t){super(t)}},dp=[0,Ht,zt,[0,Ht],Be],PT=os(508968150,q1);rn[508968150]=[0,Ht,rm,dp,zt,[0,[0,$1]]],rn[508968149]=dp;var Va=class extends ye{constructor(t){super(t)}i(){return pt(this,sm,2)}h(){qe(this,2)}},Y1=[0,Ht,W1];rn[478825465]=Y1;var LT=class extends ye{constructor(t){super(t)}},j1=class extends ye{constructor(t){super(t)}},am=class extends ye{constructor(t){super(t)}},om=class extends ye{constructor(t){super(t)}},J1=class extends ye{constructor(t){super(t)}},E_=[0,Ht,[0,Ht],Y1,-1],Z1=[0,Ht,zt,et],lm=[0,Ht,zt],K1=[0,Ht,Z1,lm,zt],DT=os(479097054,J1);rn[479097054]=[0,Ht,K1,E_],rn[463370452]=E_,rn[464864288]=Z1;var NT=os(462713202,om);rn[462713202]=K1,rn[474472470]=lm;var FT=class extends ye{constructor(t){super(t)}},Q1=class extends ye{constructor(t){super(t)}},ex=class extends ye{constructor(t){super(t)}},tx=class extends ye{constructor(t){super(t)}},cm=[0,Ht,zt,-1,et],fp=[0,Ht,zt,Be];tx.prototype.h=Zu([0,Ht,lm,[0,Ht],rm,dp,cm,fp]);var nx=class extends ye{constructor(t){super(t)}},UT=os(456383383,nx);rn[456383383]=[0,Ht,W1];var ix=class extends ye{constructor(t){super(t)}},OT=os(476348187,ix);rn[476348187]=[0,Ht,AT];var BT=class extends ye{constructor(t){super(t)}},A_=class extends ye{constructor(t){super(t)}},sx=[0,be,-1],kT=os(458105876,class extends ye{constructor(t){super(t)}h(){var t=this.B,e=0|t[Re],n=Pn(this,e);return t=(function(i,s,r,a){var o=A_;!a&&co(i)&&(r=0|(s=i.B)[Re]);var l=rs(s,2);if(i=!1,l==null){if(a)return r_();l=[]}else if(l.constructor===Us){if(!(2&l.N)||a)return l;l=l.da()}else Array.isArray(l)?i=!!(2&l[Re]):l=[];if(a){if(!l.length)return r_();i||(i=!0,ao(l))}else i&&(i=!1,wl(l),l=qv(l));return!i&&32&r&&Rl(l,32),r=jt(s,r,2,a=new Us(l,o,_w,void 0)),i||mr(s,r),a})(this,t,e,n),!n&&A_&&(t.Da=!0),t}});rn[458105876]=[0,sx,Kw,[!0,At,[0,re,-1,sn]],[0,fo,Be,be],Be];var rx=class extends ye{constructor(t){super(t)}},zT=os(458105758,rx);rn[458105758]=[0,Ht,re,sx];var GT=class extends ye{constructor(t){super(t)}},VT=class extends ye{constructor(t){super(t)}},HT=class extends ye{constructor(t){super(t)}},WT=im([0,Ct,[0,au,Ct,[0,eT,-1],Wr]]),ax=class extends ye{constructor(t){super(t)}},$T=os(443442058,ax);rn[443442058]=[0,Ht,re,et,zt,sn,-1,Be,zt],rn[514774813]=cm;var ox=class extends ye{constructor(t){super(t)}},XT=os(516587230,ox);function pp(t,e){return e=e?Gv(e):new sm,t.displayNamesLocale!==void 0?qe(e,1,Ls(t.displayNamesLocale)):t.displayNamesLocale===void 0&&qe(e,1),t.maxResults!==void 0?Di(e,2,t.maxResults):"maxResults"in t&&qe(e,2),t.scoreThreshold!==void 0?Ne(e,3,t.scoreThreshold):"scoreThreshold"in t&&qe(e,3),t.categoryAllowlist!==void 0?_u(e,4,t.categoryAllowlist):"categoryAllowlist"in t&&qe(e,4),t.categoryDenylist!==void 0?_u(e,5,t.categoryDenylist):"categoryDenylist"in t&&qe(e,5),e}function lx(t){var e=Number(t);return Number.isSafeInteger(e)?e:String(t)}function hm(t,e=-1,n=""){return{categories:t.map(i=>({index:fi(i,1)??0??-1,score:In(i,2)??0,categoryName:gn(Nt(i,3))??""??"",displayName:gn(Nt(i,4))??""??""})),headIndex:e,headName:n}}function qT(t){var e={classifications:ta(t,MT,1).map(n=>hm(pt(n,z1,4)?.h()??[],fi(n,2)??0,gn(Nt(n,3))??""))};return(function(n){return n==null?n:typeof n=="bigint"?(np(n)?n=Number(n):(n=zr(64,n),n=np(n)?Number(n):String(n)),n):oo(n)?typeof n=="number"?Pp(n):fu(n):void 0})(Nt(t,2,void 0,pu))!=null&&(e.timestampMs=lx(Nt(t,2,void 0,pu)??Vv)),e}function cx(t){var e=Br(t,3,ni),n=Br(t,2,Qr),i=Br(t,1,gn),s=Br(t,9,gn),r={categories:[],keypoints:[]};for(let a=0;a<e.length;a++)r.categories.push({score:e[a],index:n[a]??-1,categoryName:i[a]??"",displayName:s[a]??""});if((e=pt(t,Jf,4)?.i())&&(r.boundingBox={originX:fi(e,1,lr)??0,originY:fi(e,2,lr)??0,width:fi(e,3,lr)??0,height:fi(e,4,lr)??0,angle:0}),pt(t,Jf,4)?.h().length)for(let a of pt(t,Jf,4).h())r.keypoints.push({x:Nt(a,1,lr,ni)??0,y:Nt(a,2,lr,ni)??0,score:Nt(a,4,lr,ni)??0,label:gn(Nt(a,3,lr))??""});return r}function Fl(t){var e=[];for(let n of ta(t,vT,1))t={x:In(n,1)??0,y:In(n,2)??0,z:In(n,3)??0,visibility:In(n,4)??0},Nt(n,5,void 0,ni)!=null&&(t.presence=In(n,5)??0),e.push(t);return e}function Ya(t){var e=[];for(let n of ta(t,_T,1))t={x:In(n,1)??0,y:In(n,2)??0,z:In(n,3)??0,visibility:In(n,4)??0},Nt(n,5,void 0,ni)!=null&&(t.presence=In(n,5)??0),e.push(t);return e}function R_(t){return Array.from(t,e=>e>127?e-256:e)}function C_(t,e){if(t.length!==e.length)throw Error(`Cannot compute cosine similarity between embeddings of different sizes (${t.length} vs. ${e.length}).`);var n=0,i=0,s=0;for(let r=0;r<t.length;r++)n+=t[r]*e[r],i+=t[r]*t[r],s+=e[r]*e[r];if(i<=0||s<=0)throw Error("Cannot compute cosine similarity on embedding with 0 norm.");return n/Math.sqrt(i*s)}function I_(t){!t.h&&t.j.length>0&&(t.h=!0,t.j.shift()())}rn[516587230]=[0,Ht,cm,fp,zt],rn[518928384]=fp;var YT=class{constructor(){this.h=!1,this.j=[]}};function Wa(t,e,n){n=`wasm${n?"_module":""}_internal`;var i="https://www.gstatic.com/mediapipe/tasks-{task}/1.5.0".replace("{task}",t),s=e==null;return e=s?i:e,Promise.resolve({wasmLoaderPath:`${e}/${t}_${n}.js`,wasmBinaryPath:`${e}/${t}_${n}.wasm`,...s?{crossOriginStorage:"*"}:{}})}function $r(t,e=!1){return Wa("vision",t,e)}var Ha=class{};async function ja(t,e,n){if(e!==void 0)t={O:t,value:e};else{if(typeof t=="object"&&t!==null&&"wasmLoaderPath"in t&&"wasmBinaryPath"in t)throw Error("Missing required argument after WasmFileset.");t={value:t}}var{O:i,value:s}=t;return{O:i??await n(),value:s}}function P_(t){return qe(new mp,1,Fs(t))}Ha.forMaskTracker=function(t,e=!1){return Wa("mask_tracker",t??cT``,e)},Ha.forVisionTasks=$r,Ha.forTextTasks=function(t,e=!1){return Wa("text",t,e)},Ha.forRetrievalTasks=function(t,e=!1){return Wa("retrieval",t,e)},Ha.forDecisionTasks=function(t,e=!1){return Wa("decision",t,e)},Ha.forAudioTasks=function(t,e=!1){return Wa("audio",t,e)};var mp=class extends ye{constructor(t){super(t)}},jT=class extends ye{constructor(t){super(t)}},L_=[0,be,2,wu,-2,At,Ct,[0,be,At]],JT=class extends ye{constructor(t){super(t)}},ZT=class extends ye{constructor(t){super(t)}};function gp(t,e){return qe(t,1,Fs(e))}function _p(t,e){return qe(t,2,Fs(e))}var vp=class extends ye{constructor(t){super(t)}},Au=[3,4,5,6,7],KT=class extends ye{constructor(t){super(t)}},hx=class extends ye{constructor(t){super(t)}};hx.prototype.h=Zu([0,[0,be,re,-3,be],[0,Au,be,-1,ht,[0,be,re,wu],ht,L_,ht,[0,1,L_],ht,[0,be],ht,[0,be,re,wu]]]);var QT=class{constructor(){this.h=typeof AbortController<"u"}async send(t,e,n){var i=!!t.keepalive&&(function(a){return a?typeof a=="string"?new TextEncoder().encode(a).length:a.byteLength:0})(t.body)<=61440,s=this.h&&!i?new AbortController:void 0,r=s&&t.na>0?setTimeout(()=>{s.abort()},t.na):void 0;try{let a=await fetch(t.url,{method:t.Ja,headers:{...t.Ia},...t.body&&{body:t.body},...t.withCredentials&&{credentials:"include"},...i&&{keepalive:!0},signal:t.na&&s?s.signal:null});a.ok?e?.(await a.text()):n?.(a.status)}catch(a){a?.name==="AbortError"?n?.(408):n?.(0)}finally{clearTimeout(r)}}},eE=class extends ye{constructor(t){super(t,38)}},D_=[-4,{},oT,be,aT],N_=[0,re,be,1,re,-1,be,1,be,1,At],F_=[0,be,re,-2],U_=[0,re,be],O_=[0,re,be],B_=[0,Be,-3],k_=[0,be,re,-1,At,et,-1,re,-5,Ct,[0,re,-4],-1,Be,[0,Be,-3],be],tE=class extends ye{constructor(t){super(t,19)}},nE=im([-19,{},[0,be,1,[0,re,-6,At,et,re,-1,At],1,[0,re,1,re,-5],re,-1,[0,be,re,-8],[0,re,-3],[0,re,be,re,-2],[0,re,-1,be,re,-1,be,re,-1,[0,Ct,[0,re,-1],Be,re,-5],[0,be,Be,et,-2]],At,[0,re,-3,At,et,re,-1],[0,be,re,-1],[0,re,-9],[0,re,-6,be,re,1,re,Be,be,-1,Be,re,-2,be,re,be,re,et,-1],1,[0,be],1,[0,re,-4],1,N_,[0,[1,2,3,4,5,6],ht,N_,ht,U_,ht,O_,ht,[0,be],ht,k_,ht,F_],U_,O_,k_,[0,[0,be,re,-1,At,et,-1,re,-4,Ct,[0,re,-4],-1,1,B_],[0,be,re,-1,At,et,-1,re,-4,B_]],F_,[0,re,[0,et,-3,be],be,-2,[0,et,-1],Be],4,[0,re,be,re,-1,At,be,re,-1,be,et,-1]],be,Ct,[-38,{},pl,re,Ct,[0,re,-1],Xa,1,Xa,[0,sn,-1,g_,tT,-1],re,[0,et,re,-1],Be,et,At,re,-1,sT,rT,pl,Xa,be,g_,At,-1,[0,be,-1],re,Be,re,fo,re,-1,m_,1,m_,D_,Be,[0,be,[0,zt,et,-2],[0,zt]],[0,be,At],re],pl,R1,re,-1,pl,be,-1,[0,Be,-1,be,Be],[0,At,-1,re],[0,pl,Be,At],At,1,C1,1,D_]),iE=class{constructor(t){this.j=[],this.o=new QT,this.i=t??"",this.h=setInterval(()=>{this.flush()},6e4)}close(){this.h!==void 0&&(clearInterval(this.h),this.h=void 0),this.flush()}flush(t,e){if(this.error)e?.("net-send-failed");else if(this.j.length===0)t?.();else{var n=this.j;this.j=[],n=(function(i){var s=new tE;return op(s=qe(s,2,Fs(1786)),3,i)})(n),n=nE(n),this.o.send({url:"https://odml.pa.googleapis.com/v1/log",Ja:"POST",na:1e4,body:n,Ma:2,Ia:{"Content-Type":"application/x-protobuf","x-goog-api-key":this.i},withCredentials:!1},()=>{t?.()},i=>{this.error=Error(`Logging failed with HTTP error: ${i}`),this.j=[],this.h!==void 0&&(clearInterval(this.h),this.h=void 0),e?.("net-send-failed",i)})}}},Ru=class{constructor(){this.Z=this.T=this.Y=this.S=this.W=this.X=this.V=0}};function xp(t,e){var n=new hx;n=Ue(n,0,1,t.A),n=Ue(n,0,2,e),e=qe(e=new eE,6,Nu(n=n.h(),!1)),(t=t.m).error||t.j.push(e)}function z_(t,e){var n={V:e.V-t.i.V,X:e.X-t.i.X,W:e.W-t.i.W,S:e.S-t.i.S,Y:e.Y-t.i.Y,T:e.T,Z:e.Z},i=_p(gp(new vp,t.D),1);n=ux(t,n),xp(t,i=Ds(i,4,Au,n)),t.i=e}function ux(t,e){var n=new jT;return t=qe(n,1,Fs(t.F)),t=iu(t=qe(t,7,Xf(e.S)),5,e.T),t=iu(t,6,e.Z),e.W>0&&iu(t,4,e.Y/e.W),e.V!==0&&(n=qe(n=P_(3),2,Xf(e.V)),gu(t,8,mp,n)),e.X!==0&&(e=qe(n=P_(4),2,Xf(e.X)),gu(t,8,mp,e)),t}var sE=class{constructor(t,e,n){this.u=performance.now(),this.o=performance.now(),this.j=new Map,this.v=0,this.h=new Ru,this.i=new Ru,this.m=new iE(n),this.D=(function(i){switch(i){case"AudioClassifier":return 4;case"AudioEmbedder":return 5;case"TextClassifier":return 6;case"TextEmbedder":return 7;case"GestureRecognizer":return 8;case"HandDetector":return 9;case"HandLandmarker":return 10;case"ImageClassifier":return 11;case"ImageEmbedder":return 12;case"ImageSegmenter":return 13;case"ObjectDetector":return 14;case"FaceDetector":return 15;case"FaceLandmarker":return 16;case"InteractiveSegmenter":return 18;case"HolisticLandmarker":return 20;case"LlmInference":return 21;case"LanguageDetector":return 22;case"PoseLandmarker":return 23;case"UniversalEmbedder":return 28;case"SemanticRetriever":return 29;case"DecisionMaker":return 30;case"TextSummarizer":return 26;case"TextProofreader":return 27;case"AudioTranscriber":return 31;case"TextToSpeech":return 32;case"AudioDictation":return 33;case"MaskTracker":return 35;default:return 0}})(t),this.F=(function(i){switch(i){case"IMAGE":return 11;case"VIDEO":return 12;case"LIVE_STREAM":return 13;case"AUDIO_CLIPS":return 14;case"AUDIO_STREAM":return 15;default:return 10}})(e),t=new KT,typeof navigator>"u"?e=0:(e=navigator.userAgent,e=/Android/i.test(e)?1:/iPhone|iPad|iPod/i.test(e)?2:/Windows/i.test(e)?5:/Macintosh/i.test(e)?4:/Linux/i.test(e)?3:0),t=qe(t,1,Fs(e)),t=qe(t,2,Ls("")),t=qe(t,3,Ls("")),t=qe(t,4,Ls("1.5.0")),t=qe(t,5,Ls("")),this.A=qe(t,6,Fs((function(){var i=globalThis.__HOST_ENVIRONMENT__;if(typeof i=="string")switch(i){case"ANDROID":return 1;case"IOS":return 2;case"PYTHON":return 3;case"WEB":break;case"FLUTTER":return 5;case"FLUTTER_WEB":return 6;default:return 0}return 4})()))}ja(){var t=new ZT;t=iu(t=qe(t,1,Fs(this.F)),3,performance.now()-this.u),xp(this,t=Ds(_p(gp(new vp,this.D),0),3,Au,t)),this.o=performance.now()}ka(t){++this.h.V,this.j.set(t,performance.now())}la(t){++this.h.X,this.j.set(t,performance.now())}ma(t){var e=this.j.get(t);if(e!==void 0&&(this.j.delete(t),t=performance.now()-e,++this.h.W,this.h.Y+=t,this.h.T=Math.max(this.h.T,t),this.v=Math.max(this.v,t),performance.now()>this.o+3e4)){for(let[n,i]of this.j.entries())t=n,i<e&&(this.h.S++,this.j.delete(t));e={...this.h,Z:performance.now()-this.o},this.h.T=0,this.o=performance.now(),z_(this,e)}}ia(){var t={...this.h,S:this.h.S+this.j.size,T:this.v,Z:performance.now()-this.u};z_(this,t);var e=new JT;e=Ue(e,0,2,t=ux(this,t)),xp(this,e=Ds(t=_p(gp(new vp,this.D),2),5,Au,e))}close(){var t=this.m;typeof t.close=="function"?t.close():t.flush()}};function dx(t,e,n){return new sE(t,e,n)}function fx(){try{let t=globalThis.navigator?.crossOriginStorage;if(t&&typeof t.getFileHandle=="function")return t}catch{}}function Sl(t){if(typeof t=="object"&&t!==null&&"name"in t&&typeof(t=t.name)=="string")return t}function px(t){if(t.buffer instanceof ArrayBuffer&&t.byteOffset===0&&t.byteLength===t.buffer.byteLength)return t.buffer;var e=new Uint8Array(t.byteLength);return e.set(t),e.buffer}async function Zf(t,e){var n=await fetch(t);if(!n.ok)throw Error(`${e} ${t} (${n.status})`);return new Uint8Array(await n.arrayBuffer())}async function rE(t,e,n,i,s){if(t=await(async function(r,a,o,l){try{var c=await r.getFileHandle({algorithm:"SHA-256",value:o},l==="same-site"?{create:!0}:Array.isArray(l)?{create:!0,origins:[...l]}:{create:!0,origins:l})}catch(h){if((r=Sl(h))==="TypeError"||r==="SyntaxError")throw h;return void(r!=="QuotaExceededError"&&console.warn(`Cross-Origin Storage write could not start for ${a} (sha256: ${o}); continuing without verification:`,h))}if(c&&typeof c.createWritable=="function")try{return await c.createWritable()}catch(h){Sl(h)!=="QuotaExceededError"&&console.warn(`Cross-Origin Storage write could not start for ${a} (sha256: ${o}); continuing without verification:`,h)}})(t,e,n,i)){i=!1;try{await t.write(px(s)),i=!0,await t.close()}catch(r){if(i||typeof t.abort!="function"||await t.abort(r).catch(()=>{}),(s=Sl(r))==="DataError")throw Error(`SHA-256 mismatch for ${e}: downloaded bytes did not match expected hash ${n}.`);s!=="QuotaExceededError"&&console.warn(`Cross-Origin Storage write failed for ${e} (sha256: ${n}); continuing without verification:`,r)}}}async function mx(t,e,n,i="Failed to fetch:"){e=e.toLowerCase();var s=fx();if(!s)return Zf(t,i);var r=await(async function(a,o){try{var l=await a.getFileHandle({algorithm:"SHA-256",value:o})}catch(c){if((a=Sl(c))==="NotFoundError")return{status:"miss"};if(a==="TypeError"||a==="SyntaxError")throw c;return a==="SecurityError"||a==="NotAllowedError"||console.warn(`Cross-Origin Storage lookup failed for sha256 ${o}; falling back to network:`,c),{status:"unavailable"}}if(!l||typeof l.getFile!="function")return{status:"unavailable"};try{return{status:"hit",file:await l.getFile()}}catch(c){return(a=Sl(c))==="NotFoundError"?{status:"miss"}:(a==="SecurityError"||a==="NotAllowedError"||console.warn(`Cross-Origin Storage lookup failed for sha256 ${o}; falling back to network:`,c),{status:"unavailable"})}})(s,e);return r.status==="unavailable"?Zf(t,i):r.status==="hit"?new Uint8Array(await r.file.arrayBuffer()):(i=await Zf(t,i),await rE(s,t,e,n,i),i)}function um(){var t=navigator;return typeof OffscreenCanvas<"u"&&(!(function(e=navigator){return(e=e.userAgent).includes("Safari")&&!e.includes("Chrome")})(t)||!!((t=t.userAgent.match(/Version\/([\d]+).*Safari/))&&t.length>=1&&Number(t[1])>=17))}async function G_(t){if(typeof importScripts!="function"){let e=document.createElement("script");return e.src=t.toString(),e.crossOrigin="anonymous",new Promise((n,i)=>{e.addEventListener("load",()=>{n()},!1),e.addEventListener("error",s=>{i(s)},!1),document.body.appendChild(e)})}try{importScripts(t.toString())}catch(e){if(!(e instanceof TypeError))throw e;{let n=self.import;n?await n(t.toString()):await import(t.toString())}}}function dm(t){return t.videoWidth!==void 0?[t.videoWidth,t.videoHeight]:t.naturalWidth!==void 0?[t.naturalWidth,t.naturalHeight]:t.displayWidth!==void 0?[t.displayWidth,t.displayHeight]:[t.width,t.height]}function De(t,e,n){t.o||console.error("No wasm multistream support detected: ensure dependency inclusion of :gl_graph_runner_internal_multi_input target"),n(e=t.l.stringToNewUTF8(e)),t.l._free(e)}function gx(t,e,n){if(!t.l.canvas)throw Error("No OpenGL canvas configured.");if(n?t.l._bindTextureToStream(n):t.l._bindTextureToCanvas(),!(n=t.l.canvas.getContext("webgl2")||t.l.canvas.getContext("webgl")))throw Error("Failed to obtain WebGL context from the provided canvas. `getContext()` should only be invoked with `webgl` or `webgl2`.");t.l.gpuOriginForWebTexturesIsBottomLeft&&n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!0),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,e),t.l.gpuOriginForWebTexturesIsBottomLeft&&n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1);var[i,s]=dm(e);return!t.i||i===t.l.canvas.width&&s===t.l.canvas.height||(t.l.canvas.width=i,t.l.canvas.height=s),[i,s]}function V_(t,e,n){t.o||console.error("No wasm multistream support detected: ensure dependency inclusion of :gl_graph_runner_internal_multi_input target");var i=new Uint32Array(e.length);for(let s=0;s<e.length;s++)i[s]=t.l.stringToNewUTF8(e[s]);e=t.l._malloc(4*i.length),t.l.HEAPU32.set(i,e>>2),n(e);for(let s of i)t.l._free(s);t.l._free(e)}function ts(t,e,n){t.l.simpleListeners=t.l.simpleListeners||{},t.l.simpleListeners[e]=n}function cr(t,e,n){var i=[];t.l.simpleListeners=t.l.simpleListeners||{},t.l.simpleListeners[e]=(s,r,a)=>{r?(n(i,a),i=[]):i.push(s)}}var _x=class{constructor(t,e){this.i=!0,this.l=t,this.h=null,this.j=0,this.o=typeof this.l._addIntToInputStream=="function",e!==void 0?this.l.canvas=e:um()?this.l.canvas=new OffscreenCanvas(1,1):(console.warn("OffscreenCanvas not supported and GraphRunner constructor glCanvas parameter is undefined. Creating backup canvas."),this.l.canvas=document.createElement("canvas"))}async initializeGraph(t){var e=await(await fetch(t)).arrayBuffer();t=!(t.endsWith(".pbtxt")||t.endsWith(".textproto")),this.setGraph(new Uint8Array(e),t)}setGraphFromString(t){this.setGraph(new TextEncoder().encode(t),!1)}setGraph(t,e){var n=t.length,i=this.l._malloc(n);this.l.HEAPU8.set(t,i),e?this.l._changeBinaryGraph(n,i):this.l._changeTextGraph(n,i),this.l._free(i)}configureAudio(t,e,n,i,s){this.l._configureAudio||console.warn('Attempting to use configureAudio without support for input audio. Is build dep ":gl_graph_runner_audio" missing?'),De(this,i||"input_audio",r=>{De(this,s=s||"audio_header",a=>{this.l._configureAudio(r,a,t,e??0,n)})})}setAutoResizeCanvas(t){this.i=t}setAutoRenderToScreen(t){this.l._setAutoRenderToScreen(t)}setGpuBufferVerticalFlip(t){this.l.gpuOriginForWebTexturesIsBottomLeft=t}ga(t){ts(this,"__graph_config__",e=>{t(e)}),De(this,"__graph_config__",e=>{this.l._getGraphConfig(e,void 0)}),delete this.l.simpleListeners.__graph_config__}attachErrorListener(t){this.l.errorListener=t}attachEmptyPacketListener(t,e){this.l.emptyPacketListeners=this.l.emptyPacketListeners||{},this.l.emptyPacketListeners[t]=e}addAudioToStream(t,e,n){this.addAudioToStreamWithShape(t,0,0,e,n)}addAudioToStreamWithShape(t,e,n,i,s){var r=4*t.length;this.j!==r&&(this.h&&this.l._free(this.h),this.h=this.l._malloc(r),this.j=r),this.l.HEAPF32.set(t,this.h/4),De(this,i,a=>{this.l._addAudioToInputStream(this.h,e,n,a,s)})}addGpuBufferToStream(t,e,n){De(this,e,i=>{var[s,r]=gx(this,t,i);this.l._addBoundTextureToStream(i,s,r,n)})}addBoolToStream(t,e,n){De(this,e,i=>{this.l._addBoolToInputStream(t,i,n)})}addDoubleToStream(t,e,n){De(this,e,i=>{this.l._addDoubleToInputStream(t,i,n)})}addFloatToStream(t,e,n){De(this,e,i=>{this.l._addFloatToInputStream(t,i,n)})}addIntToStream(t,e,n){De(this,e,i=>{this.l._addIntToInputStream(t,i,n)})}addUintToStream(t,e,n){De(this,e,i=>{this.l._addUintToInputStream(t,i,n)})}addStringToStream(t,e,n){De(this,e,i=>{De(this,t,s=>{this.l._addStringToInputStream(s,i,n)})})}addStringRecordToStream(t,e,n){De(this,e,i=>{V_(this,Object.keys(t),s=>{V_(this,Object.values(t),r=>{this.l._addFlatHashMapToInputStream(s,r,Object.keys(t).length,i,n)})})})}addProtoToStream(t,e,n,i){De(this,n,s=>{De(this,e,r=>{var a=this.l._malloc(t.length);this.l.HEAPU8.set(t,a),this.l._addProtoToInputStream(a,t.length,r,s,i),this.l._free(a)})})}addEmptyPacketToStream(t,e){De(this,t,n=>{this.l._addEmptyPacketToInputStream(n,e)})}addBoolVectorToStream(t,e,n){De(this,e,i=>{var s=this.l._allocateBoolVector(t.length);if(!s)throw Error("Unable to allocate new bool vector on heap.");for(let r of t)this.l._addBoolVectorEntry(s,r);this.l._addBoolVectorToInputStream(s,i,n)})}addDoubleVectorToStream(t,e,n){De(this,e,i=>{var s=this.l._allocateDoubleVector(t.length);if(!s)throw Error("Unable to allocate new double vector on heap.");for(let r of t)this.l._addDoubleVectorEntry(s,r);this.l._addDoubleVectorToInputStream(s,i,n)})}addFloatVectorToStream(t,e,n){De(this,e,i=>{var s=this.l._allocateFloatVector(t.length);if(!s)throw Error("Unable to allocate new float vector on heap.");for(let r of t)this.l._addFloatVectorEntry(s,r);this.l._addFloatVectorToInputStream(s,i,n)})}addIntVectorToStream(t,e,n){De(this,e,i=>{var s=this.l._allocateIntVector(t.length);if(!s)throw Error("Unable to allocate new int vector on heap.");for(let r of t)this.l._addIntVectorEntry(s,r);this.l._addIntVectorToInputStream(s,i,n)})}addUintVectorToStream(t,e,n){De(this,e,i=>{var s=this.l._allocateUintVector(t.length);if(!s)throw Error("Unable to allocate new unsigned int vector on heap.");for(let r of t)this.l._addUintVectorEntry(s,r);this.l._addUintVectorToInputStream(s,i,n)})}addStringVectorToStream(t,e,n){De(this,e,i=>{var s=this.l._allocateStringVector(t.length);if(!s)throw Error("Unable to allocate new string vector on heap.");for(let r of t)De(this,r,a=>{this.l._addStringVectorEntry(s,a)});this.l._addStringVectorToInputStream(s,i,n)})}addBoolToInputSidePacket(t,e){De(this,e,n=>{this.l._addBoolToInputSidePacket(t,n)})}addDoubleToInputSidePacket(t,e){De(this,e,n=>{this.l._addDoubleToInputSidePacket(t,n)})}addFloatToInputSidePacket(t,e){De(this,e,n=>{this.l._addFloatToInputSidePacket(t,n)})}addIntToInputSidePacket(t,e){De(this,e,n=>{this.l._addIntToInputSidePacket(t,n)})}addUintToInputSidePacket(t,e){De(this,e,n=>{this.l._addUintToInputSidePacket(t,n)})}addStringToInputSidePacket(t,e){De(this,e,n=>{De(this,t,i=>{this.l._addStringToInputSidePacket(i,n)})})}addProtoToInputSidePacket(t,e,n){De(this,n,i=>{De(this,e,s=>{var r=this.l._malloc(t.length);this.l.HEAPU8.set(t,r),this.l._addProtoToInputSidePacket(r,t.length,s,i),this.l._free(r)})})}addBoolVectorToInputSidePacket(t,e){De(this,e,n=>{var i=this.l._allocateBoolVector(t.length);if(!i)throw Error("Unable to allocate new bool vector on heap.");for(let s of t)this.l._addBoolVectorEntry(i,s);this.l._addBoolVectorToInputSidePacket(i,n)})}addDoubleVectorToInputSidePacket(t,e){De(this,e,n=>{var i=this.l._allocateDoubleVector(t.length);if(!i)throw Error("Unable to allocate new double vector on heap.");for(let s of t)this.l._addDoubleVectorEntry(i,s);this.l._addDoubleVectorToInputSidePacket(i,n)})}addFloatVectorToInputSidePacket(t,e){De(this,e,n=>{var i=this.l._allocateFloatVector(t.length);if(!i)throw Error("Unable to allocate new float vector on heap.");for(let s of t)this.l._addFloatVectorEntry(i,s);this.l._addFloatVectorToInputSidePacket(i,n)})}addIntVectorToInputSidePacket(t,e){De(this,e,n=>{var i=this.l._allocateIntVector(t.length);if(!i)throw Error("Unable to allocate new int vector on heap.");for(let s of t)this.l._addIntVectorEntry(i,s);this.l._addIntVectorToInputSidePacket(i,n)})}addUintVectorToInputSidePacket(t,e){De(this,e,n=>{var i=this.l._allocateUintVector(t.length);if(!i)throw Error("Unable to allocate new unsigned int vector on heap.");for(let s of t)this.l._addUintVectorEntry(i,s);this.l._addUintVectorToInputSidePacket(i,n)})}addStringVectorToInputSidePacket(t,e){De(this,e,n=>{var i=this.l._allocateStringVector(t.length);if(!i)throw Error("Unable to allocate new string vector on heap.");for(let s of t)De(this,s,r=>{this.l._addStringVectorEntry(i,r)});this.l._addStringVectorToInputSidePacket(i,n)})}attachBoolListener(t,e){ts(this,t,e),De(this,t,n=>{this.l._attachBoolListener(n)})}attachBoolVectorListener(t,e){cr(this,t,e),De(this,t,n=>{this.l._attachBoolVectorListener(n)})}attachIntListener(t,e){ts(this,t,e),De(this,t,n=>{this.l._attachIntListener(n)})}attachIntVectorListener(t,e){cr(this,t,e),De(this,t,n=>{this.l._attachIntVectorListener(n)})}attachUintListener(t,e){ts(this,t,e),De(this,t,n=>{this.l._attachUintListener(n)})}attachUintVectorListener(t,e){cr(this,t,e),De(this,t,n=>{this.l._attachUintVectorListener(n)})}attachDoubleListener(t,e){ts(this,t,e),De(this,t,n=>{this.l._attachDoubleListener(n)})}attachDoubleVectorListener(t,e){cr(this,t,e),De(this,t,n=>{this.l._attachDoubleVectorListener(n)})}attachFloatListener(t,e){ts(this,t,e),De(this,t,n=>{this.l._attachFloatListener(n)})}attachFloatVectorListener(t,e){cr(this,t,e),De(this,t,n=>{this.l._attachFloatVectorListener(n)})}attachStringListener(t,e){ts(this,t,e),De(this,t,n=>{this.l._attachStringListener(n)})}attachStringVectorListener(t,e){cr(this,t,e),De(this,t,n=>{this.l._attachStringVectorListener(n)})}attachProtoListener(t,e,n){ts(this,t,e),De(this,t,i=>{this.l._attachProtoListener(i,n||!1)})}attachProtoVectorListener(t,e,n){cr(this,t,e),De(this,t,i=>{this.l._attachProtoVectorListener(i,n||!1)})}attachAudioListener(t,e,n){this.l._attachAudioListener||console.warn('Attempting to use attachAudioListener without support for output audio. Is build dep ":gl_graph_runner_audio_out" missing?'),ts(this,t,(i,s)=>{i=new Float32Array(i.buffer,i.byteOffset,i.length/4),e(i,s)}),De(this,t,i=>{this.l._attachAudioListener(i,n||!1)})}finishProcessing(){this.l._waitUntilIdle()}closeGraph(){this.l._closeGraph(),this.l.simpleListeners=void 0,this.l.emptyPacketListeners=void 0}},vx=async(t,e,n,i,s)=>{if(e&&await G_(e),!self.ModuleFactory)throw Error("ModuleFactory not set.");var r,a=!1,o=!1;try{let h=self.ModuleFactory.wasmHash;if(n&&(await G_(n),!self.ModuleFactory))throw Error("ModuleFactory not set.");let u=self.ModuleFactory;var l=self.Module;if(o=!0,self.ModuleFactory=void 0,a=!0,s&&s.crossOriginStorage!==void 0&&s.crossOriginStorage!==!1&&!s.instantiateWasm&&!l?.instantiateWasm){let p=s,g=typeof p.locateFile=="function"?v=>p.locateFile(v):void 0;(r=await(async function(v){var f=v.scope===!1?void 0:v.scope;if(f!==void 0&&fx()){if(v.wasmHash){var m=(function(A,S){var _=A?.split(/[?#]/)[0],b=_?.slice(_.lastIndexOf("/")+1),L=b&&/\.m?js$/.test(b)?b.replace(/\.m?js$/,".wasm"):"module.wasm";return S?S(L):A&&_!==void 0?(A=A.slice(_.length),b&&/\.m?js$/.test(b)?`${_.replace(/\.m?js$/,".wasm")}${A}`:`${_.slice(0,_.lastIndexOf("/")+1)}${L}${A}`):L})(v.La,v.locateFile);v=await mx(m,v.wasmHash,f,"Failed to fetch Wasm binary:");var M,E=await WebAssembly.compile(px(v)),w=!1;return(v=new Promise((A,S)=>{M=S})).catch(()=>{}),{instantiateWasm:(A,S)=>{var _=E;return w||!_||(async()=>{try{let b=await WebAssembly.instantiate(_,A);w||S(b,_)}catch(b){w||M?.(b)}finally{E=M=void 0}})(),{}},Ea:v,cancel(){w=!0,E=M=void 0}}}console.warn("crossOriginStorage is enabled for Wasm fileset, but the Wasm loader script does not carry an embedded wasmHash. Loading Wasm without Cross-Origin Storage.")}})({scope:s.crossOriginStorage,wasmHash:h,La:e?.toString(),locateFile:g}))&&(s={...p,...g?{locateFile:g}:{},instantiateWasm:r.instantiateWasm})}l&&s&&(l.locateFile=s.locateFile,s.mainScriptUrlOrBlob&&(l.mainScriptUrlOrBlob=s.mainScriptUrlOrBlob),s.instantiateWasm&&(l.instantiateWasm=s.instantiateWasm));let d=u(l??s);var c=r?await Promise.race([d,r.Ea]):await d}finally{r?.cancel(),a||(self.ModuleFactory=void 0),(!o||l!==void 0&&self.Module===l)&&(self.Module=void 0)}return new t(c,i)};function xx(t){return class extends t{get ra(){return this.l}ha(){if(typeof this.ra._mediapipeLoggerGetEncodedApiKey=="function"){let e=this.ra._mediapipeLoggerGetEncodedApiKey();return this.ra._decodeBase64(e)}}}}function yx(t){return class extends t{Ha(){this.l._registerModelResourcesGraphService()}}}var aE=xx(yx(_x)),oE=class extends aE{};async function lE(t,e,n,i){return(function(s,r){r=r.runningMode??"";var a=s.h.ha();s.j=dx(s.D(),r,a)})(t=await vx(t,n.wasmLoaderPath,n.assetLoaderPath,e,{locateFile:s=>s.endsWith(".wasm")?n.wasmBinaryPath.toString():n.assetBinaryPath&&s.endsWith(".data")?n.assetBinaryPath.toString():s,...n.crossOriginStorage!==void 0?{crossOriginStorage:n.crossOriginStorage}:{}}),i),await t.C(i),t}async function lu(t,e,n,i){return lE(t,e,n,i)}function eu(t,e,n){try{t.h.l.FS_unlink(`/${n}`)}catch{}t.h.l.FS_createDataFile("/",n,e,!0,!1,!0),yp(t,`/${n}`)}function yp(t,e){var n=pt(t.baseOptions,Eu,1)||new Eu;typeof e=="string"?(qe(n,2,Ls(e)),qe(n,1)):e instanceof Uint8Array&&(qe(n,1,Nu(e,!1)),qe(n,2)),Ue(t.baseOptions,0,1,n)}function H_(t){try{let e=t.K.length;if(e===1)throw Error(t.K[0].message);if(e>1)throw Error("Encountered multiple errors: "+t.K.map(n=>n.message).join(", "))}finally{t.K=[]}}function Le(t,e){t.H=Math.max(t.H,e)}function fm(t,e){t.F=new ii,pi(t.F,2,"PassThroughCalculator"),Gt(t.F,"free_memory"),ft(t.F,"free_memory_unused_out"),Zt(e,"free_memory"),Fi(e,t.F)}function Cu(t,e){Gt(t.F,e),ft(t.F,e+"_unused_out")}function pm(t){t.h.addBoolToStream(!0,"free_memory",t.H)}var Iu=class{constructor(t){this.h=t,this.K=[],this.H=0,this.h.setAutoRenderToScreen(!1)}v(t,e=!0,n=!1,i=!1){if(t.baseOptions?.modelAssetBuffer&&t.baseOptions?.modelAssetPath)throw Error("Cannot set both baseOptions.modelAssetPath and baseOptions.modelAssetBuffer");var s=t.baseOptions?(function(r){var a=r.crossOriginStorage===!1?void 0:r.crossOriginStorage;if(r.modelAssetSha256!==void 0){if(typeof r.modelAssetSha256!="string"||r.modelAssetSha256.length===0)throw Error("baseOptions.modelAssetSha256 must be a non-empty string.");var o=r.modelAssetSha256.toLowerCase()}var l=!!r.modelAssetPath;if(r=!!r.modelAssetBuffer,o!==void 0&&!l)throw Error("baseOptions.modelAssetSha256 can only be set together with baseOptions.modelAssetPath.");if(a!==void 0){if(r)throw Error("baseOptions.crossOriginStorage cannot be used with baseOptions.modelAssetBuffer.");if(!l)throw Error("baseOptions.crossOriginStorage requires baseOptions.modelAssetPath and baseOptions.modelAssetSha256.");if(o===void 0)throw Error("baseOptions.crossOriginStorage with baseOptions.modelAssetPath requires baseOptions.modelAssetSha256.")}return{wa:o,scope:a}})(t.baseOptions):{};if(e){let r=t.baseOptions||{};if(!(pt(this.baseOptions,Eu,1)?.h()||pt(this.baseOptions,Eu,1)?.i()||t.baseOptions?.modelAssetBuffer||t.baseOptions?.modelAssetPath))throw Error("Either baseOptions.modelAssetPath or baseOptions.modelAssetBuffer must be set");(function(o,l,c=!1){var h=pt(o.baseOptions,Tu,3);if(!h){var u=h=new Tu,d=new M_;Ds(u,4,Ns,d)}"delegate"in l&&(l.delegate==="GPU"?(l=h,u=new L1,Ds(l,2,Ns,u)):(l=h,u=new M_,Ds(l,4,Ns,u))),c&&(c=h.i(),l=h.h()||c?.h()===!0,c=new N1,l?Ue(c,0,9,l=new uT):Ue(c,0,8,l=new hT),Ds(h,6,Ns,c)),Ue(o.baseOptions,0,3,h)})(this,r,i);let a=n?"model.litertlm":"model.dat";if(r.modelAssetPath)return s.scope!==void 0&&s.wa!==void 0?mx(r.modelAssetPath.toString(),s.wa,s.scope).then(o=>{eu(this,o,a),this.o(),this.J()}):fetch(r.modelAssetPath.toString()).then(o=>{if(o.ok)return o.arrayBuffer();throw Error(`Failed to fetch model: ${r.modelAssetPath} (${o.status})`)}).then(o=>{eu(this,new Uint8Array(o),a),this.o(),this.J()});if(r.modelAssetBuffer instanceof Uint8Array)n?eu(this,r.modelAssetBuffer,a):yp(this,r.modelAssetBuffer);else if(r.modelAssetBuffer)return(async function(o){for(var l=[],c=0;;){let{done:h,value:u}=await o.read();if(h)break;l.push(u),c+=u.length}if(l.length===0)return new Uint8Array(0);if(l.length===1)return l[0];o=new Uint8Array(c),c=0;for(let h of l)o.set(h,c),c+=h.length;return o})(r.modelAssetBuffer).then(o=>{n?eu(this,o,a):yp(this,o),this.o(),this.J()})}return this.o(),this.J(),Promise.resolve()}J(){}ga(){var t;if(this.h.ga(e=>{t=fT(e)}),!t)throw Error("Failed to retrieve CalculatorGraphConfig");return t}setGraph(t,e){this.h.attachErrorListener((n,i)=>{this.K.push(Error(i))}),this.h.Ha(),this.h.setGraph(t,e),this.j?.ja(),this.F=void 0,this.H=0,H_(this)}finishProcessing(t){this.h.finishProcessing(),H_(this),this.j&&t!==void 0&&this.j.ma(t)}close(){this.F=void 0,this.j?.ia(),this.j?.close(),this.h.closeGraph()}};Iu.prototype.close=Iu.prototype.close;var cE=["shader-f16","subgroups"],hE=["maxBufferSize","maxStorageBufferBindingSize","maxStorageBuffersPerShaderStage","maxComputeWorkgroupStorageSize","maxTextureDimension2D"];async function uE(t){var e=typeof navigator<"u"?navigator.gpu:void 0;t=(function(i){i=[i];var s=globalThis.Module;return typeof s=="object"&&s!=null&&i.push(s),i})(t);var n=t[0].preinitializedWebGPUDevice;if(!n){if(!e)return!1;try{let i=await e.requestAdapter({powerPreference:"high-performance"});if(!i||(function(r){return!!r.isFallbackAdapter||(r=r.info,/swiftshader|llvmpipe|software|lavapipe/i.test(`${r?.vendor??""} ${r?.architecture??""} ${r?.description??""}`))})(i))return!1;e={};let s=i.limits;for(let r of hE){let a=s[r];typeof a=="number"&&(e[r]=a)}if(!(n=await i.requestDevice({requiredFeatures:cE.filter(r=>i.features.has(r)),requiredLimits:e})).adapterInfo&&i.info)try{Object.defineProperty(n,"adapterInfo",{value:i.info,writable:!0,configurable:!0})}catch{}}catch(i){return console.warn("WebGPU device initialization failed:",i),!1}}for(let i of t)i.preinitializedWebGPUDevice=n;return!0}function Ln(t,e){if(!t)throw Error(`Unable to obtain required WebGL resource: ${e}`);return t}var Mp=class{constructor(e,n,i,s){this.h=e,this.j=n,this.o=i,this.i=s}bind(){this.h.bindVertexArray(this.j)}close(){this.h.deleteVertexArray(this.j),this.h.deleteBuffer(this.o),this.h.deleteBuffer(this.i)}};function W_(t,e,n){var i=t.h;if(n=Ln(i.createShader(n),"Failed to create WebGL shader"),i.shaderSource(n,e),i.compileShader(n),!i.getShaderParameter(n,i.COMPILE_STATUS))throw Error(`Could not compile WebGL shader: ${i.getShaderInfoLog(n)}`);return i.attachShader(t.j,n),n}function $_(t,e){var n=t.h,i=Ln(n.createVertexArray(),"Failed to create vertex array");n.bindVertexArray(i);var s=Ln(n.createBuffer(),"Failed to create buffer");n.bindBuffer(n.ARRAY_BUFFER,s),n.enableVertexAttribArray(t.K),n.vertexAttribPointer(t.K,2,n.FLOAT,!1,0,0),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),n.STATIC_DRAW);var r=Ln(n.createBuffer(),"Failed to create buffer");return n.bindBuffer(n.ARRAY_BUFFER,r),n.enableVertexAttribArray(t.J),n.vertexAttribPointer(t.J,2,n.FLOAT,!1,0,0),n.bufferData(n.ARRAY_BUFFER,new Float32Array(e?[0,1,0,0,1,0,1,1]:[0,0,0,1,1,1,1,0]),n.STATIC_DRAW),n.bindBuffer(n.ARRAY_BUFFER,null),n.bindVertexArray(null),new Mp(n,i,s,r)}function mm(t,e){if(t.h){if(e!==t.h)throw Error("Cannot change GL context once initialized")}else t.h=e}function Ul(t,e,n,i){return mm(t,e),t.j||(t.o(),t.H()),n?(t.m||(t.m=$_(t,!0)),n=t.m):(t.F||(t.F=$_(t,!1)),n=t.F),e.useProgram(t.j),n.bind(),t.i(),t=i(),n.h.bindVertexArray(null),t}function ur(t,e,n){return mm(t,e),t=Ln(e.createTexture(),"Failed to create texture"),e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,n??e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,n??e.LINEAR),e.bindTexture(e.TEXTURE_2D,null),t}function ed(t,e,n){mm(t,e),t.D||(t.D=Ln(e.createFramebuffer(),"Failed to create framebuffe.")),e.bindFramebuffer(e.FRAMEBUFFER,t.D),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,n,0)}function gm(t){t.h?.bindFramebuffer(t.h.FRAMEBUFFER,null)}var ia=class{A(){return`
  precision mediump float;
  varying vec2 vTex;
  uniform sampler2D inputTexture;
  void main() {
    gl_FragColor = texture2D(inputTexture, vTex);
  }
 `}o(){var t=this.h;if(this.j=Ln(t.createProgram(),"Failed to create WebGL program"),this.U=W_(this,`
  attribute vec2 aVertex;
  attribute vec2 aTex;
  varying vec2 vTex;
  void main(void) {
    gl_Position = vec4(aVertex, 0.0, 1.0);
    vTex = aTex;
  }`,t.VERTEX_SHADER),this.R=W_(this,this.A(),t.FRAGMENT_SHADER),t.linkProgram(this.j),!t.getProgramParameter(this.j,t.LINK_STATUS))throw Error(`Error during program linking: ${t.getProgramInfoLog(this.j)}`);this.K=t.getAttribLocation(this.j,"aVertex"),this.J=t.getAttribLocation(this.j,"aTex")}H(){}i(){}close(){if(this.j){let t=this.h;t.deleteProgram(this.j),t.deleteShader(this.U),t.deleteShader(this.R)}this.D&&this.h.deleteFramebuffer(this.D),this.F&&this.F.close(),this.m&&this.m.close()}},dE=class extends ia{A(){return`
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
 `}H(){var t=this.h;t.activeTexture(t.TEXTURE1),this.u=ur(this,t,t.LINEAR),t.activeTexture(t.TEXTURE2),this.v=ur(this,t,t.NEAREST)}o(){super.o();var t=this.h;this.I=Ln(t.getUniformLocation(this.j,"backgroundTexture"),"Uniform location"),this.M=Ln(t.getUniformLocation(this.j,"colorMappingTexture"),"Uniform location"),this.L=Ln(t.getUniformLocation(this.j,"maskTexture"),"Uniform location")}i(){super.i();var t=this.h;t.uniform1i(this.L,0),t.uniform1i(this.I,1),t.uniform1i(this.M,2)}close(){this.u&&this.h.deleteTexture(this.u),this.v&&this.h.deleteTexture(this.v),super.close()}},fE=class extends ia{A(){return`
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
 `}H(){var t=this.h;t.activeTexture(t.TEXTURE1),this.v=ur(this,t),t.activeTexture(t.TEXTURE2),this.u=ur(this,t)}o(){super.o();var t=this.h;this.L=Ln(t.getUniformLocation(this.j,"defaultTexture"),"Uniform location"),this.I=Ln(t.getUniformLocation(this.j,"overlayTexture"),"Uniform location"),this.G=Ln(t.getUniformLocation(this.j,"maskTexture"),"Uniform location")}i(){super.i();var t=this.h;t.uniform1i(this.G,0),t.uniform1i(this.L,1),t.uniform1i(this.I,2)}close(){this.v&&this.h.deleteTexture(this.v),this.u&&this.h.deleteTexture(this.u),super.close()}};function Ps(t,e){switch(e){case 0:return t.h.find(n=>n instanceof Uint8Array);case 1:return t.h.find(n=>n instanceof Float32Array);case 2:return t.h.find(n=>typeof WebGLTexture<"u"&&n instanceof WebGLTexture);default:throw Error(`Type is not supported: ${e}`)}}function Sp(t){var e=Ps(t,1);if(!e){if(e=Ps(t,0))e=new Float32Array(e).map(i=>i/255);else{e=new Float32Array(t.width*t.height);let i=io(t);var n=_m(t);if(ed(n,i,Mx(t)),"iPad Simulator;iPhone Simulator;iPod Simulator;iPad;iPhone;iPod".split(";").includes(navigator.platform)||navigator.userAgent.includes("Mac")&&"document"in self&&"ontouchend"in self.document){n=new Float32Array(t.width*t.height*4),i.readPixels(0,0,t.width,t.height,i.RGBA,i.FLOAT,n);for(let s=0,r=0;s<e.length;++s,r+=4)e[s]=n[r]}else i.readPixels(0,0,t.width,t.height,i.RED,i.FLOAT,e)}t.h.push(e)}return e}function Mx(t){var e=Ps(t,2);if(!e){let n=io(t);e=bx(t);let i=Sp(t),s=Sx(t);n.texImage2D(n.TEXTURE_2D,0,s,t.width,t.height,0,n.RED,n.FLOAT,i),bp(t)}return e}function io(t){if(!t.canvas)throw Error("Conversion to different image formats require that a canvas is passed when initializing the image.");return t.i||(t.i=Ln(t.canvas.getContext("webgl2"),"You cannot use a canvas that is already bound to a different type of rendering context.")),t.i}function Sx(t){if(t=io(t),!tu)if(t.getExtension("EXT_color_buffer_float")&&t.getExtension("OES_texture_float_linear")&&t.getExtension("EXT_float_blend"))tu=t.R32F;else{if(!t.getExtension("EXT_color_buffer_half_float"))throw Error("GPU does not fully support 4-channel float32 or float16 formats");tu=t.R16F}return tu}function _m(t){return t.o||(t.o=new ia),t.o}function bx(t){var e=io(t);e.viewport(0,0,t.width,t.height),e.activeTexture(e.TEXTURE0);var n=Ps(t,2);return n||(n=ur(_m(t),e,t.v?e.LINEAR:e.NEAREST),t.h.push(n),t.m=!0),e.bindTexture(e.TEXTURE_2D,n),n}function bp(t){t.i.bindTexture(t.i.TEXTURE_2D,null)}var tu,Yt=class{constructor(t,e,n,i,s,r,a){this.h=t,this.v=e,this.m=n,this.canvas=i,this.o=s,this.width=r,this.height=a,this.m&&--X_===0&&console.error("You seem to be creating MPMask instances without invoking .close(). This leaks resources.")}J(){return!!Ps(this,0)}H(){return!!Ps(this,1)}D(){return!!Ps(this,2)}A(){return(e=Ps(t=this,0))||(e=Sp(t),e=new Uint8Array(e.map(n=>Math.round(255*n))),t.h.push(e)),e;var t,e}u(){return Sp(this)}j(){return Mx(this)}F(){var t=[];for(let e of this.h){let n;if(e instanceof Uint8Array)n=new Uint8Array(e);else if(e instanceof Float32Array)n=new Float32Array(e);else{if(!(e instanceof WebGLTexture))throw Error(`Type is not supported: ${e}`);{let i=io(this),s=_m(this);i.activeTexture(i.TEXTURE1),n=ur(s,i,this.v?i.LINEAR:i.NEAREST),i.bindTexture(i.TEXTURE_2D,n);let r=Sx(this);i.texImage2D(i.TEXTURE_2D,0,r,this.width,this.height,0,i.RED,i.FLOAT,null),i.bindTexture(i.TEXTURE_2D,null),ed(s,i,n),Ul(s,i,!1,()=>{bx(this),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),i.drawArrays(i.TRIANGLE_FAN,0,4),bp(this)}),gm(s),bp(this)}}t.push(n)}return new Yt(t,this.v,this.D(),this.canvas,this.o,this.width,this.height)}close(){this.m&&io(this).deleteTexture(Ps(this,2)),X_=-1}};Yt.prototype.close=Yt.prototype.close,Yt.prototype.clone=Yt.prototype.F,Yt.prototype.getAsWebGLTexture=Yt.prototype.j,Yt.prototype.getAsFloat32Array=Yt.prototype.u,Yt.prototype.getAsUint8Array=Yt.prototype.A,Yt.prototype.hasWebGLTexture=Yt.prototype.D,Yt.prototype.hasFloat32Array=Yt.prototype.H,Yt.prototype.hasUint8Array=Yt.prototype.J;var X_=250,pE={color:"white",lineWidth:4,radius:6};function Kf(t){return{...pE,fillColor:(t=t||{}).color,...t}}function Rs(t,e){return t instanceof Function?t(e):t}function q_(t,e,n){return Math.max(Math.min(e,n),Math.min(Math.max(e,n),t))}function ml(t){if(!t.i)throw Error("CPU rendering requested but CanvasRenderingContext2D not provided.");return t.i}function Al(t){if(!t.v)throw Error("GPU rendering requested but WebGL2RenderingContext not provided.");return t.v}function Y_(t,e,n){if(e.D())n(e.j());else{let i=e.H()?e.u():e.A();t.o=t.o??new ia;let s=Al(t);n((t=new Yt([i],e.v,!1,s.canvas,t.o,e.width,e.height)).j()),t.close()}}function j_(t,e,n,i){var s=(function(o){return o.h||(o.h=new dE),o.h})(t),r=Al(t),a=Array.isArray(n)?new ImageData(new Uint8ClampedArray(n),1,1):n;Ul(s,r,!0,()=>{(function(l,c,h,u){var d=l.h;if(d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,c),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,l.u),d.texImage2D(d.TEXTURE_2D,0,d.RGBA,d.RGBA,d.UNSIGNED_BYTE,h),l.G&&(function(p,g){if(p!==g)return!1;p=p.entries(),g=g.entries();for(let[v,f]of p){p=v;let m=f,M=g.next();if(M.done)return!1;let[E,w]=M.value;if(p!==E||m[0]!==w[0]||m[1]!==w[1]||m[2]!==w[2]||m[3]!==w[3])return!1}return!!g.next().done})(l.G,u))d.activeTexture(d.TEXTURE2),d.bindTexture(d.TEXTURE_2D,l.v);else{l.G=u;let p=Array(1024).fill(0);u.forEach((g,v)=>{if(g.length!==4)throw Error(`Color at index ${v} is not a four-channel value.`);p[4*v]=g[0],p[4*v+1]=g[1],p[4*v+2]=g[2],p[4*v+3]=g[3]}),d.activeTexture(d.TEXTURE2),d.bindTexture(d.TEXTURE_2D,l.v),d.texImage2D(d.TEXTURE_2D,0,d.RGBA,256,1,0,d.RGBA,d.UNSIGNED_BYTE,new Uint8Array(p))}})(s,e,a,i),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),r.drawArrays(r.TRIANGLE_FAN,0,4);var o=s.h;o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,null),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,null),o.activeTexture(o.TEXTURE2),o.bindTexture(o.TEXTURE_2D,null)})}function J_(t,e,n,i){var s=Al(t),r=(function(l){return l.j||(l.j=new fE),l.j})(t),a=Array.isArray(n)?new ImageData(new Uint8ClampedArray(n),1,1):n,o=Array.isArray(i)?new ImageData(new Uint8ClampedArray(i),1,1):i;Ul(r,s,!0,()=>{var l=r.h;l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,e),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,r.v),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,a),l.activeTexture(l.TEXTURE2),l.bindTexture(l.TEXTURE_2D,r.u),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,o),s.clearColor(0,0,0,0),s.clear(s.COLOR_BUFFER_BIT),s.drawArrays(s.TRIANGLE_FAN,0,4),s.bindTexture(s.TEXTURE_2D,null),(l=r.h).activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,null),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,null),l.activeTexture(l.TEXTURE2),l.bindTexture(l.TEXTURE_2D,null)})}var Vn=class{constructor(t,e){typeof CanvasRenderingContext2D<"u"&&t instanceof CanvasRenderingContext2D||t instanceof OffscreenCanvasRenderingContext2D?(this.i=t,this.v=e):this.v=t}A(t,e){if(t){var n=ml(this);e=Kf(e),n.save();var i=n.canvas,s=0;for(let r of t)n.fillStyle=Rs(e.fillColor,{index:s,from:r}),n.strokeStyle=Rs(e.color,{index:s,from:r}),n.lineWidth=Rs(e.lineWidth,{index:s,from:r}),(t=new Path2D).arc(r.x*i.width,r.y*i.height,Rs(e.radius,{index:s,from:r}),0,2*Math.PI),n.fill(t),n.stroke(t),++s;n.restore()}}u(t,e,n){if(t&&e){var i=ml(this);n=Kf(n),i.save();var s=i.canvas,r=0;for(let a of e){i.beginPath(),e=t[a.start];let o=t[a.end];e&&o&&(i.strokeStyle=Rs(n.color,{index:r,from:e,to:o}),i.lineWidth=Rs(n.lineWidth,{index:r,from:e,to:o}),i.moveTo(e.x*s.width,e.y*s.height),i.lineTo(o.x*s.width,o.y*s.height)),++r,i.stroke()}i.restore()}}D(t,e){var n=ml(this);e=Kf(e),n.save(),n.beginPath(),n.lineWidth=Rs(e.lineWidth,{}),n.strokeStyle=Rs(e.color,{}),n.fillStyle=Rs(e.fillColor,{}),n.moveTo(t.originX,t.originY),n.lineTo(t.originX+t.width,t.originY),n.lineTo(t.originX+t.width,t.originY+t.height),n.lineTo(t.originX,t.originY+t.height),n.lineTo(t.originX,t.originY),n.stroke(),n.fill(),n.restore()}m(t,e,n=[0,0,0,255]){this.i?(function(i,s,r,a){var o=Al(i);Y_(i,s,l=>{j_(i,l,r,a),(l=ml(i)).drawImage(o.canvas,0,0,l.canvas.width,l.canvas.height)})})(this,t,n,e):j_(this,t.j(),n,e)}F(t,e,n){this.i?(function(i,s,r,a){var o=Al(i);Y_(i,s,l=>{J_(i,l,r,a),(l=ml(i)).drawImage(o.canvas,0,0,l.canvas.width,l.canvas.height)})})(this,t,e,n):J_(this,t.j(),e,n)}close(){this.h?.close(),this.h=void 0,this.j?.close(),this.j=void 0,this.o?.close(),this.o=void 0}};function ns(t,e){switch(e){case 0:return t.h.find(n=>n instanceof ImageData);case 1:return t.h.find(n=>typeof ImageBitmap<"u"&&n instanceof ImageBitmap);case 2:return t.h.find(n=>typeof WebGLTexture<"u"&&n instanceof WebGLTexture);default:throw Error(`Type is not supported: ${e}`)}}function wx(t){var e=ns(t,0);if(!e){e=so(t);let n=td(t),i=new Uint8Array(t.width*t.height*4);ed(n,e,cu(t)),e.readPixels(0,0,t.width,t.height,e.RGBA,e.UNSIGNED_BYTE,i),gm(n),e=new ImageData(new Uint8ClampedArray(i.buffer),t.width,t.height),t.h.push(e)}return e}function cu(t){var e=ns(t,2);if(!e){let n=so(t);e=hu(t);let i=ns(t,1)||wx(t);n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,i),xl(t)}return e}function so(t){if(!t.canvas)throw Error("Conversion to different image formats require that a canvas is passed when initializing the image.");return t.j||(t.j=Ln(t.canvas.getContext("webgl2"),"You cannot use a canvas that is already bound to a different type of rendering context.")),t.j}function td(t){return t.i||(t.i=new ia),t.i}function hu(t){var e=so(t);e.viewport(0,0,t.width,t.height),e.activeTexture(e.TEXTURE0);var n=ns(t,2);return n||(n=ur(td(t),e),t.h.push(n),t.o=!0),e.bindTexture(e.TEXTURE_2D,n),n}function xl(t){t.j.bindTexture(t.j.TEXTURE_2D,null)}function Z_(t){var e=so(t);return Ul(td(t),e,!0,()=>(function(n,i){var s=n.canvas;if(s.width===n.width&&s.height===n.height)return i();var r=s.width,a=s.height;return s.width=n.width,s.height=n.height,n=i(),s.width=r,s.height=a,n})(t,()=>{if(e.bindFramebuffer(e.FRAMEBUFFER,null),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLE_FAN,0,4),!(t.canvas instanceof OffscreenCanvas))throw Error("Conversion to ImageBitmap requires that the MediaPipe Tasks is initialized with an OffscreenCanvas");return t.canvas.transferToImageBitmap()}))}Vn.prototype.close=Vn.prototype.close,Vn.prototype.drawConfidenceMask=Vn.prototype.F,Vn.prototype.drawCategoryMask=Vn.prototype.m,Vn.prototype.drawBoundingBox=Vn.prototype.D,Vn.prototype.drawConnectors=Vn.prototype.u,Vn.prototype.drawLandmarks=Vn.prototype.A,Vn.lerp=function(t,e,n,i,s){return q_(i*(1-(t-e)/(n-e))+s*(1-(n-t)/(n-e)),i,s)},Vn.clamp=q_;var pn=class{constructor(t,e,n,i,s,r,a){this.h=t,this.v=e,this.o=n,this.canvas=i,this.i=s,this.width=r,this.height=a,(this.v||this.o)&&--K_===0&&console.error("You seem to be creating MPImage instances without invoking .close(). This leaks resources.")}J(){return!!ns(this,0)}m(){return!!ns(this,1)}D(){return!!ns(this,2)}H(){return wx(this)}A(){var t=ns(this,1);return t||(cu(this),hu(this),t=Z_(this),xl(this),this.h.push(t),this.v=!0),t}u(){return cu(this)}F(){var t=[];for(let e of this.h){let n;if(e instanceof ImageData)n=new ImageData(e.data,this.width,this.height);else if(e instanceof WebGLTexture){let i=so(this),s=td(this);i.activeTexture(i.TEXTURE1),n=ur(s,i),i.bindTexture(i.TEXTURE_2D,n),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,this.width,this.height,0,i.RGBA,i.UNSIGNED_BYTE,null),i.bindTexture(i.TEXTURE_2D,null),ed(s,i,n),Ul(s,i,!1,()=>{hu(this),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),i.drawArrays(i.TRIANGLE_FAN,0,4),xl(this)}),gm(s),xl(this)}else{if(!(e instanceof ImageBitmap))throw Error(`Type is not supported: ${e}`);cu(this),hu(this),n=Z_(this),xl(this)}t.push(n)}return new pn(t,this.m(),this.D(),this.canvas,this.i,this.width,this.height)}close(){this.v&&ns(this,1).close(),this.o&&so(this).deleteTexture(ns(this,2)),K_=-1}};pn.prototype.close=pn.prototype.close,pn.prototype.clone=pn.prototype.F,pn.prototype.getAsWebGLTexture=pn.prototype.u,pn.prototype.getAsImageBitmap=pn.prototype.A,pn.prototype.getAsImageData=pn.prototype.H,pn.prototype.hasWebGLTexture=pn.prototype.D,pn.prototype.hasImageBitmap=pn.prototype.m,pn.prototype.hasImageData=pn.prototype.J;var K_=250;function Ui(...t){return t.map(([e,n])=>({start:e,end:n}))}var Q_,mE=yx((Q_=xx(_x),class extends Q_{get qa(){return this.l}Ba(t,e,n){De(this,e,i=>{var[s,r]=gx(this,t,i);this.qa._addBoundTextureAsImageToStream(i,s,r,n)})}sa(t,e){ts(this,t,e),De(this,t,n=>{this.qa._attachImageListener(n)})}ta(t,e){cr(this,t,e),De(this,t,n=>{this.qa._attachImageVectorListener(n)})}})),ls=class extends mE{};async function vm(t,e,n){return lu(t,n.canvas??(um()?void 0:document.createElement("canvas")),e,n)}async function cs(t,e,n){var{O:i,value:s}=await ja(e,n,()=>$r());return vm(t,i,s)}async function hs(t,e,n){var{O:i,value:s}=await ja(e,n,()=>$r());return vm(t,i,{baseOptions:{modelAssetBuffer:s}})}async function us(t,e,n){var{O:i,value:s}=await ja(e,n,()=>$r());return vm(t,i,{baseOptions:{modelAssetPath:s}})}function Tx(t,e,n,i){if(t.j&&i!==void 0){var s=pt(t.baseOptions,Tu,3);s?.h()||s?.i()?.h()?t.j.la(i):t.j.ka(i)}if(t.ca){if(s=new H1,n?.regionOfInterest){if(!t.Aa)throw Error("This task doesn't support region-of-interest.");let r=n.regionOfInterest;if(r.left>=r.right||r.top>=r.bottom)throw Error("Expected RectF with left < right and top < bottom.");if(r.left<0||r.top<0||r.right>1||r.bottom>1)throw Error("Expected RectF values to be in [0,1].");Ne(s,1,(r.left+r.right)/2),Ne(s,2,(r.top+r.bottom)/2),Ne(s,4,r.right-r.left),Ne(s,3,r.bottom-r.top)}else Ne(s,1,.5),Ne(s,2,.5),Ne(s,4,1),Ne(s,3,1);if(n?.rotationDegrees){if(n?.rotationDegrees%90!=0)throw Error("Expected rotation to be a multiple of 90°.");if(Ne(s,5,-Math.PI*n.rotationDegrees/180),n?.rotationDegrees%180!=0){let[r,a]=dm(e);n=In(s,4)*r/a,Ne(s,4,In(s,3)*a/r),Ne(s,3,n)}}t.h.addProtoToStream(s.h(),"mediapipe.NormalizedRect",t.ca,i)}t.h.Ba(e,t.za,i??performance.now()),t.finishProcessing(i)}function ds(t,e,n){if(t.L)throw Error("Task is not initialized with image mode. 'runningMode' must be set to 'IMAGE'.");Tx(t,e,n,t.H+1)}function fs(t,e,n,i){if(!t.L)throw Error("Task is not initialized with video mode. 'runningMode' must be set to 'VIDEO'.");Tx(t,e,n,i)}function Pu(t,e,n,i){var s=e.data,r=e.width,a=r*(e=e.height);if((s instanceof Uint8Array||s instanceof Float32Array)&&s.length!==a)throw Error("Unsupported channel count: "+s.length/a);return t=new Yt([s],n,!1,t.h.l.canvas,t.U,r,e),i?t.F():t}var mi=class extends Iu{constructor(t,e,n,i){super(t),this.h=t,this.za=e,this.ca=n,this.Aa=i,this.U=new ia,this.L=!1}v(t,e=!0,n=!1,i=!1){if("runningMode"in t&&(this.L=!!t.runningMode&&t.runningMode!=="IMAGE",qe(this.baseOptions,2,du(this.L))),t.canvas!==void 0&&this.h.l.canvas!==t.canvas)throw Error("You must create a new task to reset the canvas.");return super.v(t,e,n,i)}close(){this.U.close(),super.close()}};mi.prototype.close=mi.prototype.close;var hi=class extends mi{constructor(t,e){super(new ls(t,e),"image_in","norm_rect_in",!1),this.m={detections:[]},Ue(t=this.i=new Qu,0,1,e=new Vt),Ne(this.i,2,.5),Ne(this.i,3,.3)}D(){return"FaceDetector"}get baseOptions(){return pt(this.i,Vt,1)}set baseOptions(t){Ue(this.i,0,1,t)}C(t){return"minDetectionConfidence"in t&&Ne(this.i,2,t.minDetectionConfidence??.5),"minSuppressionThreshold"in t&&Ne(this.i,3,t.minSuppressionThreshold??.3),this.v(t)}u(t,e){return this.m={detections:[]},ds(this,t,e),this.m}A(t,e,n){return this.m={detections:[]},fs(this,t,n,e),this.m}o(){var t=new _i;Zt(t,"image_in"),Zt(t,"norm_rect_in"),vt(t,"detections");var e=new Ni;ks(e,CT,this.i);var n=new ii;pi(n,2,"mediapipe.tasks.vision.face_detector.FaceDetectorGraph"),Gt(n,"IMAGE:image_in"),Gt(n,"NORM_RECT:norm_rect_in"),ft(n,"DETECTIONS:detections"),n.C(e),Fi(t,n),this.h.attachProtoVectorListener("detections",(i,s)=>{for(let r of i)i=V1(r),this.m.detections.push(cx(i));Le(this,s)}),this.h.attachEmptyPacketListener("detections",i=>{Le(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};hi.prototype.detectForVideo=hi.prototype.A,hi.prototype.detect=hi.prototype.u,hi.prototype.setOptions=hi.prototype.C,hi.createFromModelPath=function(t,e){return us(hi,t,e)},hi.createFromModelBuffer=function(t,e){return hs(hi,t,e)},hi.createFromOptions=function(t,e){return cs(hi,t,e)};var xm=Ui([61,146],[146,91],[91,181],[181,84],[84,17],[17,314],[314,405],[405,321],[321,375],[375,291],[61,185],[185,40],[40,39],[39,37],[37,0],[0,267],[267,269],[269,270],[270,409],[409,291],[78,95],[95,88],[88,178],[178,87],[87,14],[14,317],[317,402],[402,318],[318,324],[324,308],[78,191],[191,80],[80,81],[81,82],[82,13],[13,312],[312,311],[311,310],[310,415],[415,308]),ym=Ui([263,249],[249,390],[390,373],[373,374],[374,380],[380,381],[381,382],[382,362],[263,466],[466,388],[388,387],[387,386],[386,385],[385,384],[384,398],[398,362]),Mm=Ui([276,283],[283,282],[282,295],[295,285],[300,293],[293,334],[334,296],[296,336]),Ex=Ui([474,475],[475,476],[476,477],[477,474]),Sm=Ui([33,7],[7,163],[163,144],[144,145],[145,153],[153,154],[154,155],[155,133],[33,246],[246,161],[161,160],[160,159],[159,158],[158,157],[157,173],[173,133]),bm=Ui([46,53],[53,52],[52,65],[65,55],[70,63],[63,105],[105,66],[66,107]),Ax=Ui([469,470],[470,471],[471,472],[472,469]),wm=Ui([10,338],[338,297],[297,332],[332,284],[284,251],[251,389],[389,356],[356,454],[454,323],[323,361],[361,288],[288,397],[397,365],[365,379],[379,378],[378,400],[400,377],[377,152],[152,148],[148,176],[176,149],[149,150],[150,136],[136,172],[172,58],[58,132],[132,93],[93,234],[234,127],[127,162],[162,21],[21,54],[54,103],[103,67],[67,109],[109,10]),Rx=[...xm,...ym,...Mm,...Sm,...bm,...wm],Cx=Ui([127,34],[34,139],[139,127],[11,0],[0,37],[37,11],[232,231],[231,120],[120,232],[72,37],[37,39],[39,72],[128,121],[121,47],[47,128],[232,121],[121,128],[128,232],[104,69],[69,67],[67,104],[175,171],[171,148],[148,175],[118,50],[50,101],[101,118],[73,39],[39,40],[40,73],[9,151],[151,108],[108,9],[48,115],[115,131],[131,48],[194,204],[204,211],[211,194],[74,40],[40,185],[185,74],[80,42],[42,183],[183,80],[40,92],[92,186],[186,40],[230,229],[229,118],[118,230],[202,212],[212,214],[214,202],[83,18],[18,17],[17,83],[76,61],[61,146],[146,76],[160,29],[29,30],[30,160],[56,157],[157,173],[173,56],[106,204],[204,194],[194,106],[135,214],[214,192],[192,135],[203,165],[165,98],[98,203],[21,71],[71,68],[68,21],[51,45],[45,4],[4,51],[144,24],[24,23],[23,144],[77,146],[146,91],[91,77],[205,50],[50,187],[187,205],[201,200],[200,18],[18,201],[91,106],[106,182],[182,91],[90,91],[91,181],[181,90],[85,84],[84,17],[17,85],[206,203],[203,36],[36,206],[148,171],[171,140],[140,148],[92,40],[40,39],[39,92],[193,189],[189,244],[244,193],[159,158],[158,28],[28,159],[247,246],[246,161],[161,247],[236,3],[3,196],[196,236],[54,68],[68,104],[104,54],[193,168],[168,8],[8,193],[117,228],[228,31],[31,117],[189,193],[193,55],[55,189],[98,97],[97,99],[99,98],[126,47],[47,100],[100,126],[166,79],[79,218],[218,166],[155,154],[154,26],[26,155],[209,49],[49,131],[131,209],[135,136],[136,150],[150,135],[47,126],[126,217],[217,47],[223,52],[52,53],[53,223],[45,51],[51,134],[134,45],[211,170],[170,140],[140,211],[67,69],[69,108],[108,67],[43,106],[106,91],[91,43],[230,119],[119,120],[120,230],[226,130],[130,247],[247,226],[63,53],[53,52],[52,63],[238,20],[20,242],[242,238],[46,70],[70,156],[156,46],[78,62],[62,96],[96,78],[46,53],[53,63],[63,46],[143,34],[34,227],[227,143],[123,117],[117,111],[111,123],[44,125],[125,19],[19,44],[236,134],[134,51],[51,236],[216,206],[206,205],[205,216],[154,153],[153,22],[22,154],[39,37],[37,167],[167,39],[200,201],[201,208],[208,200],[36,142],[142,100],[100,36],[57,212],[212,202],[202,57],[20,60],[60,99],[99,20],[28,158],[158,157],[157,28],[35,226],[226,113],[113,35],[160,159],[159,27],[27,160],[204,202],[202,210],[210,204],[113,225],[225,46],[46,113],[43,202],[202,204],[204,43],[62,76],[76,77],[77,62],[137,123],[123,116],[116,137],[41,38],[38,72],[72,41],[203,129],[129,142],[142,203],[64,98],[98,240],[240,64],[49,102],[102,64],[64,49],[41,73],[73,74],[74,41],[212,216],[216,207],[207,212],[42,74],[74,184],[184,42],[169,170],[170,211],[211,169],[170,149],[149,176],[176,170],[105,66],[66,69],[69,105],[122,6],[6,168],[168,122],[123,147],[147,187],[187,123],[96,77],[77,90],[90,96],[65,55],[55,107],[107,65],[89,90],[90,180],[180,89],[101,100],[100,120],[120,101],[63,105],[105,104],[104,63],[93,137],[137,227],[227,93],[15,86],[86,85],[85,15],[129,102],[102,49],[49,129],[14,87],[87,86],[86,14],[55,8],[8,9],[9,55],[100,47],[47,121],[121,100],[145,23],[23,22],[22,145],[88,89],[89,179],[179,88],[6,122],[122,196],[196,6],[88,95],[95,96],[96,88],[138,172],[172,136],[136,138],[215,58],[58,172],[172,215],[115,48],[48,219],[219,115],[42,80],[80,81],[81,42],[195,3],[3,51],[51,195],[43,146],[146,61],[61,43],[171,175],[175,199],[199,171],[81,82],[82,38],[38,81],[53,46],[46,225],[225,53],[144,163],[163,110],[110,144],[52,65],[65,66],[66,52],[229,228],[228,117],[117,229],[34,127],[127,234],[234,34],[107,108],[108,69],[69,107],[109,108],[108,151],[151,109],[48,64],[64,235],[235,48],[62,78],[78,191],[191,62],[129,209],[209,126],[126,129],[111,35],[35,143],[143,111],[117,123],[123,50],[50,117],[222,65],[65,52],[52,222],[19,125],[125,141],[141,19],[221,55],[55,65],[65,221],[3,195],[195,197],[197,3],[25,7],[7,33],[33,25],[220,237],[237,44],[44,220],[70,71],[71,139],[139,70],[122,193],[193,245],[245,122],[247,130],[130,33],[33,247],[71,21],[21,162],[162,71],[170,169],[169,150],[150,170],[188,174],[174,196],[196,188],[216,186],[186,92],[92,216],[2,97],[97,167],[167,2],[141,125],[125,241],[241,141],[164,167],[167,37],[37,164],[72,38],[38,12],[12,72],[38,82],[82,13],[13,38],[63,68],[68,71],[71,63],[226,35],[35,111],[111,226],[101,50],[50,205],[205,101],[206,92],[92,165],[165,206],[209,198],[198,217],[217,209],[165,167],[167,97],[97,165],[220,115],[115,218],[218,220],[133,112],[112,243],[243,133],[239,238],[238,241],[241,239],[214,135],[135,169],[169,214],[190,173],[173,133],[133,190],[171,208],[208,32],[32,171],[125,44],[44,237],[237,125],[86,87],[87,178],[178,86],[85,86],[86,179],[179,85],[84,85],[85,180],[180,84],[83,84],[84,181],[181,83],[201,83],[83,182],[182,201],[137,93],[93,132],[132,137],[76,62],[62,183],[183,76],[61,76],[76,184],[184,61],[57,61],[61,185],[185,57],[212,57],[57,186],[186,212],[214,207],[207,187],[187,214],[34,143],[143,156],[156,34],[79,239],[239,237],[237,79],[123,137],[137,177],[177,123],[44,1],[1,4],[4,44],[201,194],[194,32],[32,201],[64,102],[102,129],[129,64],[213,215],[215,138],[138,213],[59,166],[166,219],[219,59],[242,99],[99,97],[97,242],[2,94],[94,141],[141,2],[75,59],[59,235],[235,75],[24,110],[110,228],[228,24],[25,130],[130,226],[226,25],[23,24],[24,229],[229,23],[22,23],[23,230],[230,22],[26,22],[22,231],[231,26],[112,26],[26,232],[232,112],[189,190],[190,243],[243,189],[221,56],[56,190],[190,221],[28,56],[56,221],[221,28],[27,28],[28,222],[222,27],[29,27],[27,223],[223,29],[30,29],[29,224],[224,30],[247,30],[30,225],[225,247],[238,79],[79,20],[20,238],[166,59],[59,75],[75,166],[60,75],[75,240],[240,60],[147,177],[177,215],[215,147],[20,79],[79,166],[166,20],[187,147],[147,213],[213,187],[112,233],[233,244],[244,112],[233,128],[128,245],[245,233],[128,114],[114,188],[188,128],[114,217],[217,174],[174,114],[131,115],[115,220],[220,131],[217,198],[198,236],[236,217],[198,131],[131,134],[134,198],[177,132],[132,58],[58,177],[143,35],[35,124],[124,143],[110,163],[163,7],[7,110],[228,110],[110,25],[25,228],[356,389],[389,368],[368,356],[11,302],[302,267],[267,11],[452,350],[350,349],[349,452],[302,303],[303,269],[269,302],[357,343],[343,277],[277,357],[452,453],[453,357],[357,452],[333,332],[332,297],[297,333],[175,152],[152,377],[377,175],[347,348],[348,330],[330,347],[303,304],[304,270],[270,303],[9,336],[336,337],[337,9],[278,279],[279,360],[360,278],[418,262],[262,431],[431,418],[304,408],[408,409],[409,304],[310,415],[415,407],[407,310],[270,409],[409,410],[410,270],[450,348],[348,347],[347,450],[422,430],[430,434],[434,422],[313,314],[314,17],[17,313],[306,307],[307,375],[375,306],[387,388],[388,260],[260,387],[286,414],[414,398],[398,286],[335,406],[406,418],[418,335],[364,367],[367,416],[416,364],[423,358],[358,327],[327,423],[251,284],[284,298],[298,251],[281,5],[5,4],[4,281],[373,374],[374,253],[253,373],[307,320],[320,321],[321,307],[425,427],[427,411],[411,425],[421,313],[313,18],[18,421],[321,405],[405,406],[406,321],[320,404],[404,405],[405,320],[315,16],[16,17],[17,315],[426,425],[425,266],[266,426],[377,400],[400,369],[369,377],[322,391],[391,269],[269,322],[417,465],[465,464],[464,417],[386,257],[257,258],[258,386],[466,260],[260,388],[388,466],[456,399],[399,419],[419,456],[284,332],[332,333],[333,284],[417,285],[285,8],[8,417],[346,340],[340,261],[261,346],[413,441],[441,285],[285,413],[327,460],[460,328],[328,327],[355,371],[371,329],[329,355],[392,439],[439,438],[438,392],[382,341],[341,256],[256,382],[429,420],[420,360],[360,429],[364,394],[394,379],[379,364],[277,343],[343,437],[437,277],[443,444],[444,283],[283,443],[275,440],[440,363],[363,275],[431,262],[262,369],[369,431],[297,338],[338,337],[337,297],[273,375],[375,321],[321,273],[450,451],[451,349],[349,450],[446,342],[342,467],[467,446],[293,334],[334,282],[282,293],[458,461],[461,462],[462,458],[276,353],[353,383],[383,276],[308,324],[324,325],[325,308],[276,300],[300,293],[293,276],[372,345],[345,447],[447,372],[352,345],[345,340],[340,352],[274,1],[1,19],[19,274],[456,248],[248,281],[281,456],[436,427],[427,425],[425,436],[381,256],[256,252],[252,381],[269,391],[391,393],[393,269],[200,199],[199,428],[428,200],[266,330],[330,329],[329,266],[287,273],[273,422],[422,287],[250,462],[462,328],[328,250],[258,286],[286,384],[384,258],[265,353],[353,342],[342,265],[387,259],[259,257],[257,387],[424,431],[431,430],[430,424],[342,353],[353,276],[276,342],[273,335],[335,424],[424,273],[292,325],[325,307],[307,292],[366,447],[447,345],[345,366],[271,303],[303,302],[302,271],[423,266],[266,371],[371,423],[294,455],[455,460],[460,294],[279,278],[278,294],[294,279],[271,272],[272,304],[304,271],[432,434],[434,427],[427,432],[272,407],[407,408],[408,272],[394,430],[430,431],[431,394],[395,369],[369,400],[400,395],[334,333],[333,299],[299,334],[351,417],[417,168],[168,351],[352,280],[280,411],[411,352],[325,319],[319,320],[320,325],[295,296],[296,336],[336,295],[319,403],[403,404],[404,319],[330,348],[348,349],[349,330],[293,298],[298,333],[333,293],[323,454],[454,447],[447,323],[15,16],[16,315],[315,15],[358,429],[429,279],[279,358],[14,15],[15,316],[316,14],[285,336],[336,9],[9,285],[329,349],[349,350],[350,329],[374,380],[380,252],[252,374],[318,402],[402,403],[403,318],[6,197],[197,419],[419,6],[318,319],[319,325],[325,318],[367,364],[364,365],[365,367],[435,367],[367,397],[397,435],[344,438],[438,439],[439,344],[272,271],[271,311],[311,272],[195,5],[5,281],[281,195],[273,287],[287,291],[291,273],[396,428],[428,199],[199,396],[311,271],[271,268],[268,311],[283,444],[444,445],[445,283],[373,254],[254,339],[339,373],[282,334],[334,296],[296,282],[449,347],[347,346],[346,449],[264,447],[447,454],[454,264],[336,296],[296,299],[299,336],[338,10],[10,151],[151,338],[278,439],[439,455],[455,278],[292,407],[407,415],[415,292],[358,371],[371,355],[355,358],[340,345],[345,372],[372,340],[346,347],[347,280],[280,346],[442,443],[443,282],[282,442],[19,94],[94,370],[370,19],[441,442],[442,295],[295,441],[248,419],[419,197],[197,248],[263,255],[255,359],[359,263],[440,275],[275,274],[274,440],[300,383],[383,368],[368,300],[351,412],[412,465],[465,351],[263,467],[467,466],[466,263],[301,368],[368,389],[389,301],[395,378],[378,379],[379,395],[412,351],[351,419],[419,412],[436,426],[426,322],[322,436],[2,164],[164,393],[393,2],[370,462],[462,461],[461,370],[164,0],[0,267],[267,164],[302,11],[11,12],[12,302],[268,12],[12,13],[13,268],[293,300],[300,301],[301,293],[446,261],[261,340],[340,446],[330,266],[266,425],[425,330],[426,423],[423,391],[391,426],[429,355],[355,437],[437,429],[391,327],[327,326],[326,391],[440,457],[457,438],[438,440],[341,382],[382,362],[362,341],[459,457],[457,461],[461,459],[434,430],[430,394],[394,434],[414,463],[463,362],[362,414],[396,369],[369,262],[262,396],[354,461],[461,457],[457,354],[316,403],[403,402],[402,316],[315,404],[404,403],[403,315],[314,405],[405,404],[404,314],[313,406],[406,405],[405,313],[421,418],[418,406],[406,421],[366,401],[401,361],[361,366],[306,408],[408,407],[407,306],[291,409],[409,408],[408,291],[287,410],[410,409],[409,287],[432,436],[436,410],[410,432],[434,416],[416,411],[411,434],[264,368],[368,383],[383,264],[309,438],[438,457],[457,309],[352,376],[376,401],[401,352],[274,275],[275,4],[4,274],[421,428],[428,262],[262,421],[294,327],[327,358],[358,294],[433,416],[416,367],[367,433],[289,455],[455,439],[439,289],[462,370],[370,326],[326,462],[2,326],[326,370],[370,2],[305,460],[460,455],[455,305],[254,449],[449,448],[448,254],[255,261],[261,446],[446,255],[253,450],[450,449],[449,253],[252,451],[451,450],[450,252],[256,452],[452,451],[451,256],[341,453],[453,452],[452,341],[413,464],[464,463],[463,413],[441,413],[413,414],[414,441],[258,442],[442,441],[441,258],[257,443],[443,442],[442,257],[259,444],[444,443],[443,259],[260,445],[445,444],[444,260],[467,342],[342,445],[445,467],[459,458],[458,250],[250,459],[289,392],[392,290],[290,289],[290,328],[328,460],[460,290],[376,433],[433,435],[435,376],[250,290],[290,392],[392,250],[411,416],[416,433],[433,411],[341,463],[463,464],[464,341],[453,464],[464,465],[465,453],[357,465],[465,412],[412,357],[343,412],[412,399],[399,343],[360,363],[363,440],[440,360],[437,399],[399,456],[456,437],[420,456],[456,363],[363,420],[401,435],[435,288],[288,401],[372,383],[383,353],[353,372],[339,255],[255,249],[249,339],[448,261],[261,255],[255,448],[133,243],[243,190],[190,133],[133,155],[155,112],[112,133],[33,246],[246,247],[247,33],[33,130],[130,25],[25,33],[398,384],[384,286],[286,398],[362,398],[398,414],[414,362],[362,463],[463,341],[341,362],[263,359],[359,467],[467,263],[263,249],[249,255],[255,263],[466,467],[467,260],[260,466],[75,60],[60,166],[166,75],[238,239],[239,79],[79,238],[162,127],[127,139],[139,162],[72,11],[11,37],[37,72],[121,232],[232,120],[120,121],[73,72],[72,39],[39,73],[114,128],[128,47],[47,114],[233,232],[232,128],[128,233],[103,104],[104,67],[67,103],[152,175],[175,148],[148,152],[119,118],[118,101],[101,119],[74,73],[73,40],[40,74],[107,9],[9,108],[108,107],[49,48],[48,131],[131,49],[32,194],[194,211],[211,32],[184,74],[74,185],[185,184],[191,80],[80,183],[183,191],[185,40],[40,186],[186,185],[119,230],[230,118],[118,119],[210,202],[202,214],[214,210],[84,83],[83,17],[17,84],[77,76],[76,146],[146,77],[161,160],[160,30],[30,161],[190,56],[56,173],[173,190],[182,106],[106,194],[194,182],[138,135],[135,192],[192,138],[129,203],[203,98],[98,129],[54,21],[21,68],[68,54],[5,51],[51,4],[4,5],[145,144],[144,23],[23,145],[90,77],[77,91],[91,90],[207,205],[205,187],[187,207],[83,201],[201,18],[18,83],[181,91],[91,182],[182,181],[180,90],[90,181],[181,180],[16,85],[85,17],[17,16],[205,206],[206,36],[36,205],[176,148],[148,140],[140,176],[165,92],[92,39],[39,165],[245,193],[193,244],[244,245],[27,159],[159,28],[28,27],[30,247],[247,161],[161,30],[174,236],[236,196],[196,174],[103,54],[54,104],[104,103],[55,193],[193,8],[8,55],[111,117],[117,31],[31,111],[221,189],[189,55],[55,221],[240,98],[98,99],[99,240],[142,126],[126,100],[100,142],[219,166],[166,218],[218,219],[112,155],[155,26],[26,112],[198,209],[209,131],[131,198],[169,135],[135,150],[150,169],[114,47],[47,217],[217,114],[224,223],[223,53],[53,224],[220,45],[45,134],[134,220],[32,211],[211,140],[140,32],[109,67],[67,108],[108,109],[146,43],[43,91],[91,146],[231,230],[230,120],[120,231],[113,226],[226,247],[247,113],[105,63],[63,52],[52,105],[241,238],[238,242],[242,241],[124,46],[46,156],[156,124],[95,78],[78,96],[96,95],[70,46],[46,63],[63,70],[116,143],[143,227],[227,116],[116,123],[123,111],[111,116],[1,44],[44,19],[19,1],[3,236],[236,51],[51,3],[207,216],[216,205],[205,207],[26,154],[154,22],[22,26],[165,39],[39,167],[167,165],[199,200],[200,208],[208,199],[101,36],[36,100],[100,101],[43,57],[57,202],[202,43],[242,20],[20,99],[99,242],[56,28],[28,157],[157,56],[124,35],[35,113],[113,124],[29,160],[160,27],[27,29],[211,204],[204,210],[210,211],[124,113],[113,46],[46,124],[106,43],[43,204],[204,106],[96,62],[62,77],[77,96],[227,137],[137,116],[116,227],[73,41],[41,72],[72,73],[36,203],[203,142],[142,36],[235,64],[64,240],[240,235],[48,49],[49,64],[64,48],[42,41],[41,74],[74,42],[214,212],[212,207],[207,214],[183,42],[42,184],[184,183],[210,169],[169,211],[211,210],[140,170],[170,176],[176,140],[104,105],[105,69],[69,104],[193,122],[122,168],[168,193],[50,123],[123,187],[187,50],[89,96],[96,90],[90,89],[66,65],[65,107],[107,66],[179,89],[89,180],[180,179],[119,101],[101,120],[120,119],[68,63],[63,104],[104,68],[234,93],[93,227],[227,234],[16,15],[15,85],[85,16],[209,129],[129,49],[49,209],[15,14],[14,86],[86,15],[107,55],[55,9],[9,107],[120,100],[100,121],[121,120],[153,145],[145,22],[22,153],[178,88],[88,179],[179,178],[197,6],[6,196],[196,197],[89,88],[88,96],[96,89],[135,138],[138,136],[136,135],[138,215],[215,172],[172,138],[218,115],[115,219],[219,218],[41,42],[42,81],[81,41],[5,195],[195,51],[51,5],[57,43],[43,61],[61,57],[208,171],[171,199],[199,208],[41,81],[81,38],[38,41],[224,53],[53,225],[225,224],[24,144],[144,110],[110,24],[105,52],[52,66],[66,105],[118,229],[229,117],[117,118],[227,34],[34,234],[234,227],[66,107],[107,69],[69,66],[10,109],[109,151],[151,10],[219,48],[48,235],[235,219],[183,62],[62,191],[191,183],[142,129],[129,126],[126,142],[116,111],[111,143],[143,116],[118,117],[117,50],[50,118],[223,222],[222,52],[52,223],[94,19],[19,141],[141,94],[222,221],[221,65],[65,222],[196,3],[3,197],[197,196],[45,220],[220,44],[44,45],[156,70],[70,139],[139,156],[188,122],[122,245],[245,188],[139,71],[71,162],[162,139],[149,170],[170,150],[150,149],[122,188],[188,196],[196,122],[206,216],[216,92],[92,206],[164,2],[2,167],[167,164],[242,141],[141,241],[241,242],[0,164],[164,37],[37,0],[11,72],[72,12],[12,11],[12,38],[38,13],[13,12],[70,63],[63,71],[71,70],[31,226],[226,111],[111,31],[36,101],[101,205],[205,36],[203,206],[206,165],[165,203],[126,209],[209,217],[217,126],[98,165],[165,97],[97,98],[237,220],[220,218],[218,237],[237,239],[239,241],[241,237],[210,214],[214,169],[169,210],[140,171],[171,32],[32,140],[241,125],[125,237],[237,241],[179,86],[86,178],[178,179],[180,85],[85,179],[179,180],[181,84],[84,180],[180,181],[182,83],[83,181],[181,182],[194,201],[201,182],[182,194],[177,137],[137,132],[132,177],[184,76],[76,183],[183,184],[185,61],[61,184],[184,185],[186,57],[57,185],[185,186],[216,212],[212,186],[186,216],[192,214],[214,187],[187,192],[139,34],[34,156],[156,139],[218,79],[79,237],[237,218],[147,123],[123,177],[177,147],[45,44],[44,4],[4,45],[208,201],[201,32],[32,208],[98,64],[64,129],[129,98],[192,213],[213,138],[138,192],[235,59],[59,219],[219,235],[141,242],[242,97],[97,141],[97,2],[2,141],[141,97],[240,75],[75,235],[235,240],[229,24],[24,228],[228,229],[31,25],[25,226],[226,31],[230,23],[23,229],[229,230],[231,22],[22,230],[230,231],[232,26],[26,231],[231,232],[233,112],[112,232],[232,233],[244,189],[189,243],[243,244],[189,221],[221,190],[190,189],[222,28],[28,221],[221,222],[223,27],[27,222],[222,223],[224,29],[29,223],[223,224],[225,30],[30,224],[224,225],[113,247],[247,225],[225,113],[99,60],[60,240],[240,99],[213,147],[147,215],[215,213],[60,20],[20,166],[166,60],[192,187],[187,213],[213,192],[243,112],[112,244],[244,243],[244,233],[233,245],[245,244],[245,128],[128,188],[188,245],[188,114],[114,174],[174,188],[134,131],[131,220],[220,134],[174,217],[217,236],[236,174],[236,198],[198,134],[134,236],[215,177],[177,58],[58,215],[156,143],[143,124],[124,156],[25,110],[110,7],[7,25],[31,228],[228,25],[25,31],[264,356],[356,368],[368,264],[0,11],[11,267],[267,0],[451,452],[452,349],[349,451],[267,302],[302,269],[269,267],[350,357],[357,277],[277,350],[350,452],[452,357],[357,350],[299,333],[333,297],[297,299],[396,175],[175,377],[377,396],[280,347],[347,330],[330,280],[269,303],[303,270],[270,269],[151,9],[9,337],[337,151],[344,278],[278,360],[360,344],[424,418],[418,431],[431,424],[270,304],[304,409],[409,270],[272,310],[310,407],[407,272],[322,270],[270,410],[410,322],[449,450],[450,347],[347,449],[432,422],[422,434],[434,432],[18,313],[313,17],[17,18],[291,306],[306,375],[375,291],[259,387],[387,260],[260,259],[424,335],[335,418],[418,424],[434,364],[364,416],[416,434],[391,423],[423,327],[327,391],[301,251],[251,298],[298,301],[275,281],[281,4],[4,275],[254,373],[373,253],[253,254],[375,307],[307,321],[321,375],[280,425],[425,411],[411,280],[200,421],[421,18],[18,200],[335,321],[321,406],[406,335],[321,320],[320,405],[405,321],[314,315],[315,17],[17,314],[423,426],[426,266],[266,423],[396,377],[377,369],[369,396],[270,322],[322,269],[269,270],[413,417],[417,464],[464,413],[385,386],[386,258],[258,385],[248,456],[456,419],[419,248],[298,284],[284,333],[333,298],[168,417],[417,8],[8,168],[448,346],[346,261],[261,448],[417,413],[413,285],[285,417],[326,327],[327,328],[328,326],[277,355],[355,329],[329,277],[309,392],[392,438],[438,309],[381,382],[382,256],[256,381],[279,429],[429,360],[360,279],[365,364],[364,379],[379,365],[355,277],[277,437],[437,355],[282,443],[443,283],[283,282],[281,275],[275,363],[363,281],[395,431],[431,369],[369,395],[299,297],[297,337],[337,299],[335,273],[273,321],[321,335],[348,450],[450,349],[349,348],[359,446],[446,467],[467,359],[283,293],[293,282],[282,283],[250,458],[458,462],[462,250],[300,276],[276,383],[383,300],[292,308],[308,325],[325,292],[283,276],[276,293],[293,283],[264,372],[372,447],[447,264],[346,352],[352,340],[340,346],[354,274],[274,19],[19,354],[363,456],[456,281],[281,363],[426,436],[436,425],[425,426],[380,381],[381,252],[252,380],[267,269],[269,393],[393,267],[421,200],[200,428],[428,421],[371,266],[266,329],[329,371],[432,287],[287,422],[422,432],[290,250],[250,328],[328,290],[385,258],[258,384],[384,385],[446,265],[265,342],[342,446],[386,387],[387,257],[257,386],[422,424],[424,430],[430,422],[445,342],[342,276],[276,445],[422,273],[273,424],[424,422],[306,292],[292,307],[307,306],[352,366],[366,345],[345,352],[268,271],[271,302],[302,268],[358,423],[423,371],[371,358],[327,294],[294,460],[460,327],[331,279],[279,294],[294,331],[303,271],[271,304],[304,303],[436,432],[432,427],[427,436],[304,272],[272,408],[408,304],[395,394],[394,431],[431,395],[378,395],[395,400],[400,378],[296,334],[334,299],[299,296],[6,351],[351,168],[168,6],[376,352],[352,411],[411,376],[307,325],[325,320],[320,307],[285,295],[295,336],[336,285],[320,319],[319,404],[404,320],[329,330],[330,349],[349,329],[334,293],[293,333],[333,334],[366,323],[323,447],[447,366],[316,15],[15,315],[315,316],[331,358],[358,279],[279,331],[317,14],[14,316],[316,317],[8,285],[285,9],[9,8],[277,329],[329,350],[350,277],[253,374],[374,252],[252,253],[319,318],[318,403],[403,319],[351,6],[6,419],[419,351],[324,318],[318,325],[325,324],[397,367],[367,365],[365,397],[288,435],[435,397],[397,288],[278,344],[344,439],[439,278],[310,272],[272,311],[311,310],[248,195],[195,281],[281,248],[375,273],[273,291],[291,375],[175,396],[396,199],[199,175],[312,311],[311,268],[268,312],[276,283],[283,445],[445,276],[390,373],[373,339],[339,390],[295,282],[282,296],[296,295],[448,449],[449,346],[346,448],[356,264],[264,454],[454,356],[337,336],[336,299],[299,337],[337,338],[338,151],[151,337],[294,278],[278,455],[455,294],[308,292],[292,415],[415,308],[429,358],[358,355],[355,429],[265,340],[340,372],[372,265],[352,346],[346,280],[280,352],[295,442],[442,282],[282,295],[354,19],[19,370],[370,354],[285,441],[441,295],[295,285],[195,248],[248,197],[197,195],[457,440],[440,274],[274,457],[301,300],[300,368],[368,301],[417,351],[351,465],[465,417],[251,301],[301,389],[389,251],[394,395],[395,379],[379,394],[399,412],[412,419],[419,399],[410,436],[436,322],[322,410],[326,2],[2,393],[393,326],[354,370],[370,461],[461,354],[393,164],[164,267],[267,393],[268,302],[302,12],[12,268],[312,268],[268,13],[13,312],[298,293],[293,301],[301,298],[265,446],[446,340],[340,265],[280,330],[330,425],[425,280],[322,426],[426,391],[391,322],[420,429],[429,437],[437,420],[393,391],[391,326],[326,393],[344,440],[440,438],[438,344],[458,459],[459,461],[461,458],[364,434],[434,394],[394,364],[428,396],[396,262],[262,428],[274,354],[354,457],[457,274],[317,316],[316,402],[402,317],[316,315],[315,403],[403,316],[315,314],[314,404],[404,315],[314,313],[313,405],[405,314],[313,421],[421,406],[406,313],[323,366],[366,361],[361,323],[292,306],[306,407],[407,292],[306,291],[291,408],[408,306],[291,287],[287,409],[409,291],[287,432],[432,410],[410,287],[427,434],[434,411],[411,427],[372,264],[264,383],[383,372],[459,309],[309,457],[457,459],[366,352],[352,401],[401,366],[1,274],[274,4],[4,1],[418,421],[421,262],[262,418],[331,294],[294,358],[358,331],[435,433],[433,367],[367,435],[392,289],[289,439],[439,392],[328,462],[462,326],[326,328],[94,2],[2,370],[370,94],[289,305],[305,455],[455,289],[339,254],[254,448],[448,339],[359,255],[255,446],[446,359],[254,253],[253,449],[449,254],[253,252],[252,450],[450,253],[252,256],[256,451],[451,252],[256,341],[341,452],[452,256],[414,413],[413,463],[463,414],[286,441],[441,414],[414,286],[286,258],[258,441],[441,286],[258,257],[257,442],[442,258],[257,259],[259,443],[443,257],[259,260],[260,444],[444,259],[260,467],[467,445],[445,260],[309,459],[459,250],[250,309],[305,289],[289,290],[290,305],[305,290],[290,460],[460,305],[401,376],[376,435],[435,401],[309,250],[250,392],[392,309],[376,411],[411,433],[433,376],[453,341],[341,464],[464,453],[357,453],[453,465],[465,357],[343,357],[357,412],[412,343],[437,343],[343,399],[399,437],[344,360],[360,440],[440,344],[420,437],[437,456],[456,420],[360,420],[420,363],[363,360],[361,401],[401,288],[288,361],[265,372],[372,353],[353,265],[390,339],[339,249],[249,390],[339,448],[448,255],[255,339]);function ev(t){t.m={faceLandmarks:[],faceBlendshapes:[],facialTransformationMatrixes:[]}}var ut=class extends mi{constructor(t,e){super(new ls(t,e),"image_in","norm_rect",!1),this.m={faceLandmarks:[],faceBlendshapes:[],facialTransformationMatrixes:[]},this.outputFacialTransformationMatrixes=this.outputFaceBlendshapes=!1,Ue(t=this.i=new q1,0,1,e=new Vt),this.A=new X1,Ue(this.i,0,3,this.A),this.u=new Qu,Ue(this.i,0,2,this.u),Di(this.u,4,1),Ne(this.u,2,.5),Ne(this.A,2,.5),Ne(this.i,4,.5)}D(){return"FaceLandmarker"}get baseOptions(){return pt(this.i,Vt,1)}set baseOptions(t){Ue(this.i,0,1,t)}C(t){return"numFaces"in t&&Di(this.u,4,t.numFaces??1),"minFaceDetectionConfidence"in t&&Ne(this.u,2,t.minFaceDetectionConfidence??.5),"minTrackingConfidence"in t&&Ne(this.i,4,t.minTrackingConfidence??.5),"minFacePresenceConfidence"in t&&Ne(this.A,2,t.minFacePresenceConfidence??.5),"outputFaceBlendshapes"in t&&(this.outputFaceBlendshapes=!!t.outputFaceBlendshapes),"outputFacialTransformationMatrixes"in t&&(this.outputFacialTransformationMatrixes=!!t.outputFacialTransformationMatrixes),this.v(t)}G(t,e){return ev(this),ds(this,t,e),this.m}I(t,e,n){return ev(this),fs(this,t,n,e),this.m}o(){var t=new _i;Zt(t,"image_in"),Zt(t,"norm_rect"),vt(t,"face_landmarks");var e=new Ni;ks(e,PT,this.i);var n=new ii;pi(n,2,"mediapipe.tasks.vision.face_landmarker.FaceLandmarkerGraph"),Gt(n,"IMAGE:image_in"),Gt(n,"NORM_RECT:norm_rect"),ft(n,"NORM_LANDMARKS:face_landmarks"),n.C(e),Fi(t,n),this.h.attachProtoVectorListener("face_landmarks",(i,s)=>{for(let r of i)i=Nl(r),this.m.faceLandmarks.push(Fl(i));Le(this,s)}),this.h.attachEmptyPacketListener("face_landmarks",i=>{Le(this,i)}),this.outputFaceBlendshapes&&(vt(t,"blendshapes"),ft(n,"BLENDSHAPES:blendshapes"),this.h.attachProtoVectorListener("blendshapes",(i,s)=>{if(this.outputFaceBlendshapes)for(let r of i)i=Ku(r),this.m.faceBlendshapes.push(hm(i.h()??[]));Le(this,s)}),this.h.attachEmptyPacketListener("blendshapes",i=>{Le(this,i)})),this.outputFacialTransformationMatrixes&&(vt(t,"face_geometry"),ft(n,"FACE_GEOMETRY:face_geometry"),this.h.attachProtoVectorListener("face_geometry",(i,s)=>{if(this.outputFacialTransformationMatrixes)for(let r of i)(i=pt(i=IT(r),xT,2))&&this.m.facialTransformationMatrixes.push({rows:fi(i,1)??0??0,columns:fi(i,2)??0??0,data:Br(i,3,ni).slice()??[]});Le(this,s)}),this.h.attachEmptyPacketListener("face_geometry",i=>{Le(this,i)})),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};ut.prototype.detectForVideo=ut.prototype.I,ut.prototype.detect=ut.prototype.G,ut.prototype.setOptions=ut.prototype.C,ut.createFromModelPath=function(t,e){return us(ut,t,e)},ut.createFromModelBuffer=function(t,e){return hs(ut,t,e)},ut.createFromOptions=function(t,e){return cs(ut,t,e)},ut.FACE_LANDMARKS_LIPS=xm,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LIPS",ut.FACE_LANDMARKS_LIPS),ut.FACE_LANDMARKS_LEFT_EYE=ym,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_EYE",ut.FACE_LANDMARKS_LEFT_EYE),ut.FACE_LANDMARKS_LEFT_EYEBROW=Mm,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW",ut.FACE_LANDMARKS_LEFT_EYEBROW),ut.FACE_LANDMARKS_LEFT_IRIS=Ex,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS",ut.FACE_LANDMARKS_LEFT_IRIS),ut.FACE_LANDMARKS_RIGHT_EYE=Sm,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE",ut.FACE_LANDMARKS_RIGHT_EYE),ut.FACE_LANDMARKS_RIGHT_EYEBROW=bm,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW",ut.FACE_LANDMARKS_RIGHT_EYEBROW),ut.FACE_LANDMARKS_RIGHT_IRIS=Ax,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS",ut.FACE_LANDMARKS_RIGHT_IRIS),ut.FACE_LANDMARKS_FACE_OVAL=wm,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_FACE_OVAL",ut.FACE_LANDMARKS_FACE_OVAL),ut.FACE_LANDMARKS_CONTOURS=Rx,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_CONTOURS",ut.FACE_LANDMARKS_CONTOURS),ut.FACE_LANDMARKS_TESSELATION=Cx,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_TESSELATION",ut.FACE_LANDMARKS_TESSELATION);var Tm=Ui([0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]);function tv(t){t.gestures=[],t.landmarks=[],t.worldLandmarks=[],t.handedness=[]}function nv(t){return t.gestures.length===0?{gestures:[],landmarks:[],worldLandmarks:[],handedness:[],handednesses:[]}:{gestures:t.gestures,landmarks:t.landmarks,worldLandmarks:t.worldLandmarks,handedness:t.handedness,handednesses:t.handedness}}function iv(t,e=!0){var n=[];for(let s of t){var i=Ku(s);t=[];for(let r of i.h())i=e&&fi(r,1)!=null?fi(r,1)??0:-1,t.push({score:In(r,2)??0,index:i,categoryName:gn(Nt(r,3))??""??"",displayName:gn(Nt(r,4))??""??""});n.push(t)}return n}var Hn=class extends mi{constructor(t,e){super(new ls(t,e),"image_in","norm_rect",!1),this.gestures=[],this.landmarks=[],this.worldLandmarks=[],this.handedness=[],Ue(t=this.m=new J1,0,1,e=new Vt),this.A=new om,Ue(this.m,0,2,this.A),this.G=new am,Ue(this.A,0,3,this.G),this.u=new j1,Ue(this.A,0,2,this.u),this.i=new LT,Ue(this.m,0,3,this.i),Di(this.u,3,1),Ne(this.u,2,.5),Ne(this.A,4,.5),Ne(this.G,2,.5)}D(){return"GestureRecognizer"}get baseOptions(){return pt(this.m,Vt,1)}set baseOptions(t){Ue(this.m,0,1,t)}C(t){if("numHands"in t&&Di(this.u,3,t.numHands??1),"minHandDetectionConfidence"in t&&Ne(this.u,2,t.minHandDetectionConfidence??.5),"minTrackingConfidence"in t&&Ne(this.A,4,t.minTrackingConfidence??.5),"minHandPresenceConfidence"in t&&Ne(this.G,2,t.minHandPresenceConfidence??.5),t.cannedGesturesClassifierOptions){var e=new Va,n=e,i=pp(t.cannedGesturesClassifierOptions,pt(this.i,Va,3)?.i());Ue(n,0,2,i),Ue(this.i,0,3,e)}else"cannedGesturesClassifierOptions"in t&&pt(this.i,Va,3)?.h();return t.customGesturesClassifierOptions?(Ue(n=e=new Va,0,2,i=pp(t.customGesturesClassifierOptions,pt(this.i,Va,4)?.i())),Ue(this.i,0,4,e)):"customGesturesClassifierOptions"in t&&pt(this.i,Va,4)?.h(),this.v(t)}I(t,e){return tv(this),ds(this,t,e),nv(this)}M(t,e,n){return tv(this),fs(this,t,n,e),nv(this)}o(){var t=new _i;Zt(t,"image_in"),Zt(t,"norm_rect"),vt(t,"hand_gestures"),vt(t,"hand_landmarks"),vt(t,"world_hand_landmarks"),vt(t,"handedness");var e=new Ni;ks(e,DT,this.m);var n=new ii;pi(n,2,"mediapipe.tasks.vision.gesture_recognizer.GestureRecognizerGraph"),Gt(n,"IMAGE:image_in"),Gt(n,"NORM_RECT:norm_rect"),ft(n,"HAND_GESTURES:hand_gestures"),ft(n,"LANDMARKS:hand_landmarks"),ft(n,"WORLD_LANDMARKS:world_hand_landmarks"),ft(n,"HANDEDNESS:handedness"),n.C(e),Fi(t,n),this.h.attachProtoVectorListener("hand_landmarks",(i,s)=>{for(let r of i)i=Nl(r),this.landmarks.push(Fl(i));Le(this,s)}),this.h.attachEmptyPacketListener("hand_landmarks",i=>{Le(this,i)}),this.h.attachProtoVectorListener("world_hand_landmarks",(i,s)=>{for(let r of i)i=qa(r),this.worldLandmarks.push(Ya(i));Le(this,s)}),this.h.attachEmptyPacketListener("world_hand_landmarks",i=>{Le(this,i)}),this.h.attachProtoVectorListener("hand_gestures",(i,s)=>{this.gestures.push(...iv(i,!1)),Le(this,s)}),this.h.attachEmptyPacketListener("hand_gestures",i=>{Le(this,i)}),this.h.attachProtoVectorListener("handedness",(i,s)=>{this.handedness.push(...iv(i)),Le(this,s)}),this.h.attachEmptyPacketListener("handedness",i=>{Le(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};function sv(t){return{landmarks:t.landmarks,worldLandmarks:t.worldLandmarks,handednesses:t.handedness,handedness:t.handedness}}Hn.prototype.recognizeForVideo=Hn.prototype.M,Hn.prototype.recognize=Hn.prototype.I,Hn.prototype.setOptions=Hn.prototype.C,Hn.createFromModelPath=function(t,e){return us(Hn,t,e)},Hn.createFromModelBuffer=function(t,e){return hs(Hn,t,e)},Hn.createFromOptions=function(t,e){return cs(Hn,t,e)},Hn.HAND_CONNECTIONS=Tm,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$gesture_recognizer$gesture_recognizer.GestureRecognizer.HAND_CONNECTIONS",Hn.HAND_CONNECTIONS);var Wn=class extends mi{constructor(t,e){super(new ls(t,e),"image_in","norm_rect",!1),this.landmarks=[],this.worldLandmarks=[],this.handedness=[],Ue(t=this.i=new om,0,1,e=new Vt),this.u=new am,Ue(this.i,0,3,this.u),this.m=new j1,Ue(this.i,0,2,this.m),Di(this.m,3,1),Ne(this.m,2,.5),Ne(this.u,2,.5),Ne(this.i,4,.5)}D(){return"HandLandmarker"}get baseOptions(){return pt(this.i,Vt,1)}set baseOptions(t){Ue(this.i,0,1,t)}C(t){return"numHands"in t&&Di(this.m,3,t.numHands??1),"minHandDetectionConfidence"in t&&Ne(this.m,2,t.minHandDetectionConfidence??.5),"minTrackingConfidence"in t&&Ne(this.i,4,t.minTrackingConfidence??.5),"minHandPresenceConfidence"in t&&Ne(this.u,2,t.minHandPresenceConfidence??.5),this.v(t)}A(t,e){return this.landmarks=[],this.worldLandmarks=[],this.handedness=[],ds(this,t,e),sv(this)}G(t,e,n){return this.landmarks=[],this.worldLandmarks=[],this.handedness=[],fs(this,t,n,e),sv(this)}o(){var t=new _i;Zt(t,"image_in"),Zt(t,"norm_rect"),vt(t,"hand_landmarks"),vt(t,"world_hand_landmarks"),vt(t,"handedness");var e=new Ni;ks(e,NT,this.i);var n=new ii;pi(n,2,"mediapipe.tasks.vision.hand_landmarker.HandLandmarkerGraph"),Gt(n,"IMAGE:image_in"),Gt(n,"NORM_RECT:norm_rect"),ft(n,"LANDMARKS:hand_landmarks"),ft(n,"WORLD_LANDMARKS:world_hand_landmarks"),ft(n,"HANDEDNESS:handedness"),n.C(e),Fi(t,n),this.h.attachProtoVectorListener("hand_landmarks",(i,s)=>{for(let r of i)i=Nl(r),this.landmarks.push(Fl(i));Le(this,s)}),this.h.attachEmptyPacketListener("hand_landmarks",i=>{Le(this,i)}),this.h.attachProtoVectorListener("world_hand_landmarks",(i,s)=>{for(let r of i)i=qa(r),this.worldLandmarks.push(Ya(i));Le(this,s)}),this.h.attachEmptyPacketListener("world_hand_landmarks",i=>{Le(this,i)}),this.h.attachProtoVectorListener("handedness",(i,s)=>{var r=this.handedness,a=r.push,o=[];for(let l of i){i=Ku(l);let c=[];for(let h of i.h())c.push({score:In(h,2)??0,index:fi(h,1)??0??-1,categoryName:gn(Nt(h,3))??""??"",displayName:gn(Nt(h,4))??""??""});o.push(c)}a.call(r,...o),Le(this,s)}),this.h.attachEmptyPacketListener("handedness",i=>{Le(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};Wn.prototype.detectForVideo=Wn.prototype.G,Wn.prototype.detect=Wn.prototype.A,Wn.prototype.setOptions=Wn.prototype.C,Wn.createFromModelPath=function(t,e){return us(Wn,t,e)},Wn.createFromModelBuffer=function(t,e){return hs(Wn,t,e)},Wn.createFromOptions=function(t,e){return cs(Wn,t,e)},Wn.HAND_CONNECTIONS=Tm,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$hand_landmarker$hand_landmarker.HandLandmarker.HAND_CONNECTIONS",Wn.HAND_CONNECTIONS);var Ix=Ui([0,1],[1,2],[2,3],[3,7],[0,4],[4,5],[5,6],[6,8],[9,10],[11,12],[11,13],[13,15],[15,17],[15,19],[15,21],[17,19],[12,14],[14,16],[16,18],[16,20],[16,22],[18,20],[11,23],[12,24],[23,24],[23,25],[24,26],[25,27],[26,28],[27,29],[28,30],[29,31],[30,32],[27,31],[28,32]);function rv(t){t.i={faceLandmarks:[],faceBlendshapes:[],poseLandmarks:[],poseWorldLandmarks:[],poseSegmentationMasks:[],leftHandLandmarks:[],leftHandWorldLandmarks:[],rightHandLandmarks:[],rightHandWorldLandmarks:[]}}function av(t){try{if(!t.G)return t.i;t.G(t.i)}finally{pm(t)}}function nu(t,e){t=Nl(t),e.push(Fl(t))}var lt=class extends mi{constructor(t,e){super(new ls(t,e),"input_frames_image",null,!1),this.i={faceLandmarks:[],faceBlendshapes:[],poseLandmarks:[],poseWorldLandmarks:[],poseSegmentationMasks:[],leftHandLandmarks:[],leftHandWorldLandmarks:[],rightHandLandmarks:[],rightHandWorldLandmarks:[]},this.outputPoseSegmentationMasks=this.outputFaceBlendshapes=!1,Ue(t=this.m=new tx,0,1,e=new Vt),this.M=new am,Ue(this.m,0,2,this.M),this.ya=new FT,Ue(this.m,0,3,this.ya),this.u=new Qu,Ue(this.m,0,4,this.u),this.I=new X1,Ue(this.m,0,5,this.I),this.A=new Q1,Ue(this.m,0,6,this.A),this.R=new ex,Ue(this.m,0,7,this.R),Ne(this.u,2,.5),Ne(this.u,3,.3),Ne(this.I,2,.5),Ne(this.A,2,.5),Ne(this.A,3,.3),Ne(this.R,2,.5),Ne(this.M,2,.5)}D(){return"HolisticLandmarker"}get baseOptions(){return pt(this.m,Vt,1)}set baseOptions(t){Ue(this.m,0,1,t)}C(t){return"minFaceDetectionConfidence"in t&&Ne(this.u,2,t.minFaceDetectionConfidence??.5),"minFaceSuppressionThreshold"in t&&Ne(this.u,3,t.minFaceSuppressionThreshold??.3),"minFacePresenceConfidence"in t&&Ne(this.I,2,t.minFacePresenceConfidence??.5),"outputFaceBlendshapes"in t&&(this.outputFaceBlendshapes=!!t.outputFaceBlendshapes),"minPoseDetectionConfidence"in t&&Ne(this.A,2,t.minPoseDetectionConfidence??.5),"minPoseSuppressionThreshold"in t&&Ne(this.A,3,t.minPoseSuppressionThreshold??.3),"minPosePresenceConfidence"in t&&Ne(this.R,2,t.minPosePresenceConfidence??.5),"outputPoseSegmentationMasks"in t&&(this.outputPoseSegmentationMasks=!!t.outputPoseSegmentationMasks),"minHandLandmarksConfidence"in t&&Ne(this.M,2,t.minHandLandmarksConfidence??.5),this.v(t)}ea(t,e,n){var i=typeof e!="function"?e:{};return this.G=typeof e=="function"?e:n,rv(this),ds(this,t,i),av(this)}xa(t,e,n,i){var s=typeof n!="function"?n:{};return this.G=typeof n=="function"?n:i,rv(this),fs(this,t,s,e),av(this)}o(){var t=new _i;Zt(t,"input_frames_image"),vt(t,"pose_landmarks"),vt(t,"pose_world_landmarks"),vt(t,"face_landmarks"),vt(t,"left_hand_landmarks"),vt(t,"left_hand_world_landmarks"),vt(t,"right_hand_landmarks"),vt(t,"right_hand_world_landmarks");var e=new Ni,n=new __;pi(n,1,"type.googleapis.com/mediapipe.tasks.vision.holistic_landmarker.proto.HolisticLandmarkerGraphOptions"),(function(s,r){if(r!=null)if(Array.isArray(r))qe(s,2,ku(r,0,Tl));else{if(!(typeof r=="string"||r instanceof is||Ep(r)))throw Error("invalid value in Any.value field: "+r+" expected a ByteString, a base64 encoded string, a Uint8Array or a jspb array");$a(s,2,Nu(r,!1),Xr())}})(n,this.m.h());var i=new ii;pi(i,2,"mediapipe.tasks.vision.holistic_landmarker.HolisticLandmarkerGraph"),gu(i,8,__,n),Gt(i,"IMAGE:input_frames_image"),ft(i,"POSE_LANDMARKS:pose_landmarks"),ft(i,"POSE_WORLD_LANDMARKS:pose_world_landmarks"),ft(i,"FACE_LANDMARKS:face_landmarks"),ft(i,"LEFT_HAND_LANDMARKS:left_hand_landmarks"),ft(i,"LEFT_HAND_WORLD_LANDMARKS:left_hand_world_landmarks"),ft(i,"RIGHT_HAND_LANDMARKS:right_hand_landmarks"),ft(i,"RIGHT_HAND_WORLD_LANDMARKS:right_hand_world_landmarks"),i.C(e),Fi(t,i),fm(this,t),this.h.attachProtoListener("pose_landmarks",(s,r)=>{nu(s,this.i.poseLandmarks),Le(this,r)}),this.h.attachEmptyPacketListener("pose_landmarks",s=>{Le(this,s)}),this.h.attachProtoListener("pose_world_landmarks",(s,r)=>{var a=this.i.poseWorldLandmarks;s=qa(s),a.push(Ya(s)),Le(this,r)}),this.h.attachEmptyPacketListener("pose_world_landmarks",s=>{Le(this,s)}),this.outputPoseSegmentationMasks&&(ft(i,"POSE_SEGMENTATION_MASK:pose_segmentation_mask"),Cu(this,"pose_segmentation_mask"),this.h.sa("pose_segmentation_mask",(s,r)=>{this.i.poseSegmentationMasks=[Pu(this,s,!0,!this.G)],Le(this,r)}),this.h.attachEmptyPacketListener("pose_segmentation_mask",s=>{this.i.poseSegmentationMasks=[],Le(this,s)})),this.h.attachProtoListener("face_landmarks",(s,r)=>{nu(s,this.i.faceLandmarks),Le(this,r)}),this.h.attachEmptyPacketListener("face_landmarks",s=>{Le(this,s)}),this.outputFaceBlendshapes&&(vt(t,"extra_blendshapes"),ft(i,"FACE_BLENDSHAPES:extra_blendshapes"),this.h.attachProtoListener("extra_blendshapes",(s,r)=>{var a=this.i.faceBlendshapes;this.outputFaceBlendshapes&&(s=Ku(s),a.push(hm(s.h()??[]))),Le(this,r)}),this.h.attachEmptyPacketListener("extra_blendshapes",s=>{Le(this,s)})),this.h.attachProtoListener("left_hand_landmarks",(s,r)=>{nu(s,this.i.leftHandLandmarks),Le(this,r)}),this.h.attachEmptyPacketListener("left_hand_landmarks",s=>{Le(this,s)}),this.h.attachProtoListener("left_hand_world_landmarks",(s,r)=>{var a=this.i.leftHandWorldLandmarks;s=qa(s),a.push(Ya(s)),Le(this,r)}),this.h.attachEmptyPacketListener("left_hand_world_landmarks",s=>{Le(this,s)}),this.h.attachProtoListener("right_hand_landmarks",(s,r)=>{nu(s,this.i.rightHandLandmarks),Le(this,r)}),this.h.attachEmptyPacketListener("right_hand_landmarks",s=>{Le(this,s)}),this.h.attachProtoListener("right_hand_world_landmarks",(s,r)=>{var a=this.i.rightHandWorldLandmarks;s=qa(s),a.push(Ya(s)),Le(this,r)}),this.h.attachEmptyPacketListener("right_hand_world_landmarks",s=>{Le(this,s)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};lt.prototype.detectForVideo=lt.prototype.xa,lt.prototype.detect=lt.prototype.ea,lt.prototype.setOptions=lt.prototype.C,lt.createFromModelPath=function(t,e){return us(lt,t,e)},lt.createFromModelBuffer=function(t,e){return hs(lt,t,e)},lt.createFromOptions=function(t,e){return cs(lt,t,e)},lt.HAND_CONNECTIONS=Tm,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.HAND_CONNECTIONS",lt.HAND_CONNECTIONS),lt.POSE_CONNECTIONS=Ix,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.POSE_CONNECTIONS",lt.POSE_CONNECTIONS),lt.FACE_LANDMARKS_LIPS=xm,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LIPS",lt.FACE_LANDMARKS_LIPS),lt.FACE_LANDMARKS_LEFT_EYE=ym,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_EYE",lt.FACE_LANDMARKS_LEFT_EYE),lt.FACE_LANDMARKS_LEFT_EYEBROW=Mm,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_EYEBROW",lt.FACE_LANDMARKS_LEFT_EYEBROW),lt.FACE_LANDMARKS_LEFT_IRIS=Ex,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_IRIS",lt.FACE_LANDMARKS_LEFT_IRIS),lt.FACE_LANDMARKS_RIGHT_EYE=Sm,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_EYE",lt.FACE_LANDMARKS_RIGHT_EYE),lt.FACE_LANDMARKS_RIGHT_EYEBROW=bm,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW",lt.FACE_LANDMARKS_RIGHT_EYEBROW),lt.FACE_LANDMARKS_RIGHT_IRIS=Ax,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_IRIS",lt.FACE_LANDMARKS_RIGHT_IRIS),lt.FACE_LANDMARKS_FACE_OVAL=wm,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_FACE_OVAL",lt.FACE_LANDMARKS_FACE_OVAL),lt.FACE_LANDMARKS_CONTOURS=Rx,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_CONTOURS",lt.FACE_LANDMARKS_CONTOURS),lt.FACE_LANDMARKS_TESSELATION=Cx,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_TESSELATION",lt.FACE_LANDMARKS_TESSELATION);var ui=class extends mi{constructor(t,e){super(new ls(t,e),"input_image","norm_rect",!0),this.m={classifications:[]},Ue(t=this.i=new nx,0,1,e=new Vt)}D(){return"ImageClassifier"}get baseOptions(){return pt(this.i,Vt,1)}set baseOptions(t){Ue(this.i,0,1,t)}C(t){return Ue(this.i,0,2,pp(t,pt(this.i,sm,2))),this.v(t)}u(t,e){return this.m={classifications:[]},ds(this,t,e),this.m}A(t,e,n){return this.m={classifications:[]},fs(this,t,n,e),this.m}o(){var t=new _i;Zt(t,"input_image"),Zt(t,"norm_rect"),vt(t,"classifications");var e=new Ni;ks(e,UT,this.i);var n=new ii;pi(n,2,"mediapipe.tasks.vision.image_classifier.ImageClassifierGraph"),Gt(n,"IMAGE:input_image"),Gt(n,"NORM_RECT:norm_rect"),ft(n,"CLASSIFICATIONS:classifications"),n.C(e),Fi(t,n),this.h.attachProtoListener("classifications",(i,s)=>{this.m=qT(ST(i)),Le(this,s)}),this.h.attachEmptyPacketListener("classifications",i=>{Le(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};ui.prototype.classifyForVideo=ui.prototype.A,ui.prototype.classify=ui.prototype.u,ui.prototype.setOptions=ui.prototype.C,ui.createFromModelPath=function(t,e){return us(ui,t,e)},ui.createFromModelBuffer=function(t,e){return hs(ui,t,e)},ui.createFromOptions=function(t,e){return cs(ui,t,e)};var ti=class extends mi{constructor(t,e){super(new ls(t,e),"image_in","norm_rect",!0),this.i=new ix,this.embeddings={embeddings:[]},Ue(t=this.i,0,1,e=new Vt)}D(){return"ImageEmbedder"}get baseOptions(){return pt(this.i,Vt,1)}set baseOptions(t){Ue(this.i,0,1,t)}C(t){var e=this.i,n=pt(this.i,T_,2);return n=n?Gv(n):new T_,t.l2Normalize!==void 0?qe(n,1,du(t.l2Normalize)):"l2Normalize"in t&&qe(n,1),t.quantize!==void 0?qe(n,2,du(t.quantize)):"quantize"in t&&qe(n,2),Ue(e,0,2,n),this.v(t)}m(t,e){return ds(this,t,e),this.embeddings}u(t,e,n){return fs(this,t,n,e),this.embeddings}o(){var t=new _i;Zt(t,"image_in"),Zt(t,"norm_rect"),vt(t,"embeddings_out");var e=new Ni;ks(e,OT,this.i);var n=new ii;pi(n,2,"mediapipe.tasks.vision.image_embedder.ImageEmbedderGraph"),Gt(n,"IMAGE:image_in"),Gt(n,"NORM_RECT:norm_rect"),ft(n,"EMBEDDINGS:embeddings_out"),n.C(e),Fi(t,n),this.h.attachProtoListener("embeddings_out",(i,s)=>{i=ET(i),this.embeddings=(function(r){return{embeddings:ta(r,TT,1).map(a=>{var o={headIndex:fi(a,3)??0??-1,headName:gn(Nt(a,4))??""??""};if(Wv(a,1,ou))a=Br(a=lp(a,bT,1,ou),1,ni),o.floatEmbedding=a.slice();else{let l=new Uint8Array(0);o.quantizedEmbedding=lp(a,wT,2,ou)?.h()?.j()??l}return o}),timestampMs:lx(Nt(r,2,void 0,pu)??Vv)}})(i),Le(this,s)}),this.h.attachEmptyPacketListener("embeddings_out",i=>{Le(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};ti.cosineSimilarity=function(t,e){if(t.floatEmbedding&&e.floatEmbedding)t=C_(t.floatEmbedding,e.floatEmbedding);else{if(!t.quantizedEmbedding||!e.quantizedEmbedding)throw Error("Cannot compute cosine similarity between quantized and float embeddings.");t=C_(R_(t.quantizedEmbedding),R_(e.quantizedEmbedding))}return t},ti.prototype.embedForVideo=ti.prototype.u,ti.prototype.embed=ti.prototype.m,ti.prototype.setOptions=ti.prototype.C,ti.createFromModelPath=function(t,e){return us(ti,t,e)},ti.createFromModelBuffer=function(t,e){return hs(ti,t,e)},ti.createFromOptions=function(t,e){return cs(ti,t,e)};var wp=class{constructor(t,e,n){this.confidenceMasks=t,this.categoryMask=e,this.qualityScores=n}close(){this.confidenceMasks?.forEach(t=>{t.close()}),this.categoryMask?.close()}};function gE(t){var e=(function(n){return ta(n,ii,1)})(t.ga()).filter(n=>(gn(Nt(n,1))??"").includes("mediapipe.tasks.TensorsToSegmentationCalculator"));if(t.u=[],e.length>1)throw Error("The graph has more than one mediapipe.tasks.TensorsToSegmentationCalculator.");e.length===1&&(pt(e[0],Ni,7)?.v()?.h()??new Map).forEach((n,i)=>{t.u[Number(i)]=gn(Nt(n,1))??""})}function ov(t){t.categoryMask=void 0,t.confidenceMasks=void 0,t.qualityScores=void 0}function lv(t){try{let e=new wp(t.confidenceMasks,t.categoryMask,t.qualityScores);if(!t.m)return e;t.m(e)}finally{pm(t)}}wp.prototype.close=wp.prototype.close;var $n=class extends mi{constructor(t,e){super(new ls(t,e),"image_in","norm_rect",!1),this.u=[],this.outputCategoryMask=!1,this.outputConfidenceMasks=!0,this.i=new rx,this.I=new BT,Ue(this.i,0,3,this.I),Ue(t=this.i,0,1,e=new Vt)}D(){return"ImageSegmenter"}get baseOptions(){return pt(this.i,Vt,1)}set baseOptions(t){Ue(this.i,0,1,t)}C(t){return t.displayNamesLocale!==void 0?qe(this.i,2,Ls(t.displayNamesLocale)):"displayNamesLocale"in t&&qe(this.i,2),"outputCategoryMask"in t&&(this.outputCategoryMask=t.outputCategoryMask??!1),"outputConfidenceMasks"in t&&(this.outputConfidenceMasks=t.outputConfidenceMasks??!0),super.v(t)}J(){gE(this)}segment(t,e,n){var i=typeof e!="function"?e:{};return this.m=typeof e=="function"?e:n,ov(this),ds(this,t,i),lv(this)}G(t,e,n,i){var s=typeof n!="function"?n:{};return this.m=typeof n=="function"?n:i,ov(this),fs(this,t,s,e),lv(this)}A(){return this.u}o(){var t=new _i;Zt(t,"image_in"),Zt(t,"norm_rect");var e=new Ni;ks(e,zT,this.i);var n=new ii;pi(n,2,"mediapipe.tasks.vision.image_segmenter.ImageSegmenterGraph"),Gt(n,"IMAGE:image_in"),Gt(n,"NORM_RECT:norm_rect"),n.C(e),Fi(t,n),fm(this,t),this.outputConfidenceMasks&&(vt(t,"confidence_masks"),ft(n,"CONFIDENCE_MASKS:confidence_masks"),Cu(this,"confidence_masks"),this.h.ta("confidence_masks",(i,s)=>{this.confidenceMasks=i.map(r=>Pu(this,r,!0,!this.m)),Le(this,s)}),this.h.attachEmptyPacketListener("confidence_masks",i=>{this.confidenceMasks=[],Le(this,i)})),this.outputCategoryMask&&(vt(t,"category_mask"),ft(n,"CATEGORY_MASK:category_mask"),Cu(this,"category_mask"),this.h.sa("category_mask",(i,s)=>{this.categoryMask=Pu(this,i,!1,!this.m),Le(this,s)}),this.h.attachEmptyPacketListener("category_mask",i=>{this.categoryMask=void 0,Le(this,i)})),vt(t,"quality_scores"),ft(n,"QUALITY_SCORES:quality_scores"),this.h.attachFloatVectorListener("quality_scores",(i,s)=>{this.qualityScores=i,Le(this,s)}),this.h.attachEmptyPacketListener("quality_scores",i=>{this.categoryMask=void 0,Le(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};$n.prototype.getLabels=$n.prototype.A,$n.prototype.segmentForVideo=$n.prototype.G,$n.prototype.segment=$n.prototype.segment,$n.prototype.setOptions=$n.prototype.C,$n.createFromModelPath=function(t,e){return us($n,t,e)},$n.createFromModelBuffer=function(t,e){return hs($n,t,e)},$n.createFromOptions=function(t,e){return cs($n,t,e)};var _E={0:0,1:1,2:2,3:3};function Qf(){return um()?void 0:document.createElement("canvas")}var Xn=class extends Iu{constructor(t,e){super(new oE(t,e)),this.u=new ia,this.delegate="CPU",this.i=0,this.baseOptions=new Vt,this.A=this.m=0}D(){return"InteractiveSegmenter"}get l(){return this.h.l}C(t){return this.delegate=t.baseOptions?.delegate??"CPU",super.v(t)}G(t){if(this.i===0)throw Error("Segmenter is not initialized.");var e;if(this.m!==0&&(this.l._free(this.m),this.m=0),!(e=typeof ImageData<"u"&&t instanceof ImageData))if(typeof t!="object"||t===null)e=!1;else{e=t.data;var n=t.width,i=t.height;e=Number.isInteger(n)&&n>0&&Number.isInteger(i)&&i>0&&(e instanceof Uint8ClampedArray||e instanceof Uint8Array)}if(e)e=t.width,n=t.height,t=t.data;else{if([e,n]=dm(t),typeof OffscreenCanvas<"u")i=new OffscreenCanvas(e,n);else{if(typeof document>"u")throw Error("Canvas is not supported in this environment.");i=document.createElement("canvas")}if(i.width=e,i.height=n,!(i=i.getContext("2d")))throw Error("Canvas 2D context is not supported in this environment.");i.drawImage(t,0,0),t=i.getImageData(0,0,e,n).data}if(!t)throw Error("Unsupported image source or failed to extract image pixels.");i=(function({Ga:r,width:a,height:o}){if(a<=0||o<=0)throw Error(`Invalid image dimensions: ${a}x${o}. Dimensions must be positive.`);if(r%(a*o)!==0)throw Error(`Invalid image dimensions or pixel data length. Pixel data length ${r} is not a multiple of the number of pixels (${a*o}).`);if((r/=a*o)!==4&&r!==3&&r!==1)throw Error(`Invalid image dimensions or pixel data length. Calculated channels: ${r}. Expected 1, 3, or 4.`);return r})({Ga:t.length,width:e,height:n});var s=this.l._malloc(t.length);if(this.l.HEAPU8.set(t,s),this.m=s,!this.l._interactive_segmenter_set_image(this.i,s,e,n,i))throw Error("Failed to set image on native engine.")}segment(t){if(this.i===0)throw Error("Segmenter is not initialized.");var e=(function(l){l=l.map(({isCompleted:h,brushMode:u,point:d})=>{u=_E[u]??0,d=d.map(({x:g,y:v})=>{var f=new GT;return $a(f,1,g==null?g:ip(g),0),$a(f,2,v==null?v:ip(v),0),f});var p=new VT;return $a(p,3,du(h),!1),$a(p,1,Fs(u),0),op(p,2,d),p});var c=new HT;return op(c,1,l),WT(c)})(t);t=this.l._malloc(e.length),this.l.HEAPU8.set(e,t);var n=this.l._malloc(12),i=n+4,s=n+8,r=0,a=this.A++;try{if(this.j&&(this.delegate==="GPU"?this.j.la(a):this.j.ka(a)),(r=this.l._interactive_segmenter_segment(this.i,t,e.length,n,i,s))===0)throw Error("Segmentation failed.");this.j?.ma(a);let l=this.l.HEAPU32[n/4],c=this.l.HEAPU32[i/4];var o=new Float32Array(this.l.HEAPU8.buffer,r,this.l.HEAPU32[s/4]/4);let h=new Float32Array(o);if(o=l*c,(h instanceof Uint8Array||h instanceof Float32Array)&&h.length!==o)throw Error("Unsupported channel count: "+h.length/o);return new Yt([h],!0,!1,this.h.l.canvas??void 0,this.u,l,c)}finally{t!==0&&this.l._free(t),n!==0&&this.l._free(n),r!==0&&this.l._free(r)}}o(){this.i!==0&&(this.j?.ia(),this.l._interactive_segmenter_close(this.i),this.i=0),this.m!==0&&(this.l._free(this.m),this.m=0);var t=new Tu;if(this.delegate==="GPU"){var e=new L1;Ds(t,2,Ns,e)}else Di(e=new dT,1,4),Ds(t,1,Ns,e);if(Ue(this.baseOptions,0,3,t),t=RT(this.baseOptions),e=this.l._malloc(t.length),this.l.HEAPU8.set(t,e),this.i=this.l._interactive_segmenter_create(e,t.length),this.l._free(e),this.i===0)throw Error("Failed to create native InteractiveSegmenter engine.");this.j?.ja()}close(){this.i!==0&&(this.l._interactive_segmenter_close(this.i),this.i=0),this.m!==0&&(this.l._free(this.m),this.m=0),this.u.close(),super.close()}};async function vE(t){var e=t.modelAssetBuffer;if(t=t.modelAssetPath,e&&t)throw Error("Cannot set both baseOptions.modelAssetPath and baseOptions.modelAssetBuffer.");if(e instanceof Uint8Array)return e;if(e)return(async function(n){for(var i=[],s=0;;){let{done:r,value:a}=await n.read();if(r)break;i.push(a),s+=a.byteLength}n=new Uint8Array(s),s=0;for(let r of i)n.set(r,s),s+=r.byteLength;return n})(e);if(!t)throw Error("Specify either baseOptions.modelAssetPath or modelAssetBuffer.");if(!(e=await fetch(t.toString())).ok)throw Error(`Failed to fetch model (${e.status}): ${t}`);return new Uint8Array(await e.arrayBuffer())}function jr(t,e){if(!Number.isInteger(e)||e<=0||e>2**31-1)throw Error(`Cannot allocate ${e} bytes of Wasm memory.`);if(!(t=t._malloc(e)))throw Error(`Failed to allocate ${e} bytes of Wasm memory.`);return t}function gl(t){if(!Number.isInteger(t)||t<-(2**31)||t>2**31-1)throw Error(`The object id must be a 32-bit integer, got ${t}.`)}async function ep(t,e){var n=e.baseOptions??{},i=(function(u){if((u=u??"GPU")!=="CPU"&&u!=="GPU")throw Error(`Unsupported delegate: ${String(u)}`);return u})(n.delegate),s=e.gpuOptions?.device,r=(function(u){switch(u){case"NONE":return 0;case"OBJECT_MASKS":return 1;case"CATEGORY_MASK":return 2;default:throw Error(`Unsupported maskType: ${u}`)}})(e.maskType??"OBJECT_MASKS"),a=e.maskColors??[];for(var o of a)if(o.length!==4)throw Error("Each maskColors entry must be [r, g, b, a].");if((n=await vE(n)).byteLength===0)throw Error("The model asset is empty.");(o=await vx(Bt,t.wasmLoaderPath,null,null,{locateFile:u=>u.endsWith(".wasm")?t.wasmBinaryPath.toString():u})).delegate=i,o.i=dx("MaskTracker","VIDEO",o.ha());var l=o.h,c=0,h=0;try{if(i==="GPU"&&s)l.preinitializedWebGPUDevice=s;else if(i==="GPU"){let d=l.preinitializedWebGPUDevice!==void 0;if(!await uE(l))throw Error("The GPU delegate needs WebGPU on a hardware GPU, which is not available.");d||(o.u=l.preinitializedWebGPUDevice??null)}if(c=jr(l,n.byteLength),l.HEAPU8.set(n,c),a.length>0)for(h=jr(l,4*a.length*4),s=0;s<a.length;++s)l.HEAPF32.set(a[s],(h>>2)+4*s);let u=await l.ccall("mask_tracker_create","number","number number number number number number number".split(" "),[c,n.byteLength,i==="GPU"?1:0,r,e.enableRoiTracking===!1?0:1,h,a.length],{async:!0});if(!u)throw Error(`MaskTracker.create failed: ${Em(o)}`);return o.handle=u,o.i.ja(),o}catch(u){try{o.i.close()}finally{Px(o)}throw u}finally{c&&l._free(c),h&&l._free(h)}}function Em(t,e=0){return t.D.splice(e).join(" ")||"Unknown error"}function Px(t){var e=t.u;e&&(t.u=null,(t=t.h).preinitializedWebGPUDevice===e&&(t.preinitializedWebGPUDevice=void 0),t=typeof(t=globalThis.Module)=="object"&&t!==null?t:null,t?.preinitializedWebGPUDevice===e&&(t.preinitializedWebGPUDevice=void 0),e.destroy())}function Lu(t,e,n,i,s){var r=t.D.length;if(n=t.h.ccall(n,"number",i,s),t=Em(t,r),!n)throw Error(`${e} failed: ${t}`)}function Cs(t){if(!t.handle||t.m)throw Error("MaskTracker is closed.")}function cv(t,e,n,i,s){var r=s.positivePoints??[],a=s.negativePoints??[],o=r.length+a.length,l=0;try{if(o>0){let h=(l=jr(t.h,3*o*4))>>2;for(let u=0;u<r.length;++u)t.h.HEAPF32[h]=r[u].x,t.h.HEAPF32[h+1]=r[u].y,t.h.HEAPF32[h+2]=1,h+=3;for(r=0;r<a.length;++r)t.h.HEAPF32[h]=a[r].x,t.h.HEAPF32[h+1]=a[r].y,t.h.HEAPF32[h+2]=0,h+=3}let c=s.box;Lu(t,e,n,"number number number number number number number number number".split(" "),[t.handle,i,l,o,c?1:0,c?c.left:0,c?c.top:0,c?c.right:0,c?c.bottom:0])}finally{l&&t.h._free(l)}}function hv(t,e,n,i,s){var r=s.positiveStrokes??[];s=s.negativeStrokes??[];var a=[...r,...s],o=0;for(var l of a)o+=l.points.length;var c=l=0;try{a.length>0&&(l=jr(t.h,4*a.length)),o>0&&(c=jr(t.h,2*o*4)),o=c>>2;for(let h=0;h<a.length;++h){let u=a[h].points;t.h.HEAP32[(l>>2)+h]=u.length;for(let d of u)t.h.HEAPF32[o]=d.x,t.h.HEAPF32[o+1]=d.y,o+=2}Lu(t,e,n,"number number number number number number".split(" "),[t.handle,i,c,l,r.length,s.length])}finally{l&&t.h._free(l),c&&t.h._free(c)}}function uv(t){if(!t.H){t.H=!0;try{if(t.j&&(t.h._free(t.j),t.j=0,t.F=0),t.handle){let e=t.handle;t.handle=0,t.h.ccall("mask_tracker_close",null,["number"],[e])}}finally{try{t.i?.ia(),t.i?.close()}finally{Px(t)}}}}Xn.prototype.close=Xn.prototype.close,Xn.prototype.segment=Xn.prototype.segment,Xn.prototype.setImage=Xn.prototype.G,Xn.prototype.setOptions=Xn.prototype.C,Xn.createFromModelPath=async function(t,e){var{O:n,value:i}=await ja(t,e,()=>$r());return lu(Xn,Qf(),n,{baseOptions:{modelAssetPath:i}})},Xn.createFromModelBuffer=async function(t,e){var{O:n,value:i}=await ja(t,e,()=>$r());return lu(Xn,Qf(),n,{baseOptions:{modelAssetBuffer:i}})},Xn.createFromOptions=async function(t,e){var{O:n,value:i}=await ja(t,e,()=>$r());return t=i.canvas??Qf(),lu(Xn,t,n,i)};var Bt=class{constructor(t){this.handle=0,this.delegate="GPU",this.J=0,this.u=null,this.U=new YT,this.H=this.m=this.A=!1,this.F=this.j=0,this.v=this.o=null,this.D=[],this.h=t,this.h.errorListener=(e,n)=>{this.D.push(n)}}G(t,e){Cs(this),gl(t),cv(this,`addObject(${t})`,"mask_tracker_add_object",t,e)}L(t,e){Cs(this),gl(t),hv(this,`addObjectFromStrokes(${t})`,"mask_tracker_add_object_from_strokes",t,e)}ca(t,e){Cs(this),gl(t),cv(this,`updateObject(${t})`,"mask_tracker_update_object",t,e)}ea(t,e){Cs(this),gl(t),hv(this,`updateObjectFromStrokes(${t})`,"mask_tracker_update_object_from_strokes",t,e)}M(){return Cs(this),this.h.ccall("mask_tracker_supports_strokes","number",["number"],[this.handle])!==0}I(t){Cs(this),gl(t),Lu(this,`removeObject(${t})`,"mask_tracker_remove_object",["number","number"],[this.handle,t])}K(){Cs(this),Lu(this,"reset()","mask_tracker_reset",["number"],[this.handle])}async R(t,e){if(Cs(this),!Number.isFinite(e)||Math.abs(e)>Number.MAX_SAFE_INTEGER)throw Error(`timestampMs must be a finite number, got ${e}.`);var n=(function(a,o){if(typeof ImageData<"u"?o instanceof ImageData:"data"in o)return o;var l=typeof HTMLVideoElement<"u"&&o instanceof HTMLVideoElement?o.videoWidth:o.width,c=typeof HTMLVideoElement<"u"&&o instanceof HTMLVideoElement?o.videoHeight:o.height;if(l<=0||c<=0)throw Error("Input video/canvas has zero dimensions.");if(!a.o)if(typeof document<"u"){var h=document.createElement("canvas");a.o=h,a.v=h.getContext("2d",{willReadFrequently:!0})}else{if(typeof OffscreenCanvas>"u")throw Error("Canvas is not supported in this environment.");h=new OffscreenCanvas(l,c),a.o=h,a.v=h.getContext("2d",{willReadFrequently:!0})}if(a.o.width===l&&a.o.height===c||(a.o.width=l,a.o.height=c),!a.v)throw Error("Failed to obtain 2D canvas context.");return a.v.clearRect(0,0,l,c),a.v.drawImage(o,0,0,l,c),a.v.getImageData(0,0,l,c)})(this,t);t=n.width;var i=n.height,s=n.data,r=s.byteLength;if(!(s instanceof Uint8ClampedArray)||t<=0||i<=0||r!==t*i*4)throw Error("The input image must hold 8-bit RGBA pixels.");return await(async function(a,o){return new Promise((l,c)=>{a.j.push(()=>{o().then(l,c).finally(()=>{a.h=!1,I_(a)})}),I_(a)})})(this.U,()=>(async function(a,o,l){Cs(a);var c=o.width,h=o.height,u=(o=o.data).byteLength;u>a.F&&(a.j&&(a.h._free(a.j),a.j=0,a.F=0),a.j=jr(a.h,u),a.F=u),a.h.HEAPU8.set(o,a.j),a.A=!0;try{var d=a.J++;a.delegate==="GPU"?a.i?.la(d):a.i?.ka(d);try{var p=await a.h.ccall("mask_tracker_track_for_video","number","number number number number number number".split(" "),[a.handle,a.j,u,c,h,l],{async:!0})}catch(w){throw a.D.length=0,w}if(!p)throw Error(`trackForVideo() failed: ${Em(a)}`);a.D.length=0,a.i?.ma(d);let g=a.h.ccall("mask_tracker_result_object_count","number",["number"],[a.handle]),v=a.h.ccall("mask_tracker_result_mask_width","number",["number"],[a.handle]),f=a.h.ccall("mask_tracker_result_mask_height","number",["number"],[a.handle]),m=jr(a.h,28);c=m+4,h=[];try{for(d=0;d<g;++d){if(!a.h.ccall("mask_tracker_result_object_meta","number",["number","number","number","number"],[a.handle,d,m,c]))throw Error(`trackForVideo() failed to read object ${d}.`);p=c>>2;let w,A=a.h.ccall("mask_tracker_result_object_mask_ptr","number",["number","number"],[a.handle,d]);if(A&&v>0&&f>0){let S=new Uint8ClampedArray(v*f*4);S.set(a.h.HEAPU8.subarray(A,A+S.length)),w=new ImageData(S,v,f)}h.push({id:a.h.HEAP32[m>>2],score:a.h.HEAPF32[p],iouPrediction:a.h.HEAPF32[p+1],boundingBox:{left:a.h.HEAPF32[p+2],top:a.h.HEAPF32[p+3],right:a.h.HEAPF32[p+4],bottom:a.h.HEAPF32[p+5]},mask:w})}}finally{a.h._free(m)}let M,E=a.h.ccall("mask_tracker_result_category_mask_ptr","number",["number"],[a.handle]);if(E&&v>0&&f>0){let w=new Uint8ClampedArray(v*f*4);w.set(a.h.HEAPU8.subarray(E,E+w.length)),M=new ImageData(w,v,f)}return{objects:h,categoryMask:M,timestampMs:l}}finally{if(a.A=!1,a.m)try{uv(a)}catch(g){console.error("MaskTracker.close() failed:",g)}}})(this,n,e))}close(){this.m||(this.m=!0,this.A||uv(this))}ha(){if(typeof this.h._mediapipeLoggerGetEncodedApiKey=="function")try{let t=this.h._mediapipeLoggerGetEncodedApiKey();return t?atob(this.h.UTF8ToString(t)):void 0}catch{}}};Bt.prototype.close=Bt.prototype.close,Bt.prototype.trackForVideo=Bt.prototype.R,Bt.prototype.reset=Bt.prototype.K,Bt.prototype.removeObject=Bt.prototype.I,Bt.prototype.supportsStrokes=Bt.prototype.M,Bt.prototype.updateObjectFromStrokes=Bt.prototype.ea,Bt.prototype.updateObject=Bt.prototype.ca,Bt.prototype.addObjectFromStrokes=Bt.prototype.L,Bt.prototype.addObject=Bt.prototype.G,Bt.createFromModelBuffer=function(t,e,n="GPU"){return ep(t,{baseOptions:{modelAssetBuffer:e,delegate:n}})},Bt.createFromModelPath=function(t,e,n="GPU"){return ep(t,{baseOptions:{modelAssetPath:e,delegate:n}})},Bt.createFromOptions=ep;var di=class extends mi{constructor(t,e){super(new ls(t,e),"input_frame_gpu","norm_rect",!1),this.m={detections:[]},Ue(t=this.i=new ax,0,1,e=new Vt)}D(){return"ObjectDetector"}get baseOptions(){return pt(this.i,Vt,1)}set baseOptions(t){Ue(this.i,0,1,t)}C(t){return t.displayNamesLocale!==void 0?qe(this.i,2,Ls(t.displayNamesLocale)):"displayNamesLocale"in t&&qe(this.i,2),t.maxResults!==void 0?Di(this.i,3,t.maxResults):"maxResults"in t&&qe(this.i,3),t.scoreThreshold!==void 0?Ne(this.i,4,t.scoreThreshold):"scoreThreshold"in t&&qe(this.i,4),t.categoryAllowlist!==void 0?_u(this.i,5,t.categoryAllowlist):"categoryAllowlist"in t&&qe(this.i,5),t.categoryDenylist!==void 0?_u(this.i,6,t.categoryDenylist):"categoryDenylist"in t&&qe(this.i,6),this.v(t)}u(t,e){return this.m={detections:[]},ds(this,t,e),this.m}A(t,e,n){return this.m={detections:[]},fs(this,t,n,e),this.m}o(){var t=new _i;Zt(t,"input_frame_gpu"),Zt(t,"norm_rect"),vt(t,"detections");var e=new Ni;ks(e,$T,this.i);var n=new ii;pi(n,2,"mediapipe.tasks.vision.ObjectDetectorGraph"),Gt(n,"IMAGE:input_frame_gpu"),Gt(n,"NORM_RECT:norm_rect"),ft(n,"DETECTIONS:detections"),n.C(e),Fi(t,n),this.h.attachProtoVectorListener("detections",(i,s)=>{for(let r of i)i=V1(r),this.m.detections.push(cx(i));Le(this,s)}),this.h.attachEmptyPacketListener("detections",i=>{Le(this,i)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};di.prototype.detectForVideo=di.prototype.A,di.prototype.detect=di.prototype.u,di.prototype.setOptions=di.prototype.C,di.createFromModelPath=function(t,e){return us(di,t,e)},di.createFromModelBuffer=function(t,e){return hs(di,t,e)},di.createFromOptions=function(t,e){return cs(di,t,e)};var Tp=class{constructor(t,e,n){this.landmarks=t,this.worldLandmarks=e,this.segmentationMasks=n}close(){this.segmentationMasks?.forEach(t=>{t.close()})}};function dv(t){t.landmarks=[],t.worldLandmarks=[],t.segmentationMasks=void 0}function fv(t){try{let e=new Tp(t.landmarks,t.worldLandmarks,t.segmentationMasks);if(!t.u)return e;t.u(e)}finally{pm(t)}}Tp.prototype.close=Tp.prototype.close;var mn=class extends mi{constructor(t,e){super(new ls(t,e),"image_in","norm_rect",!1),this.landmarks=[],this.worldLandmarks=[],this.outputSegmentationMasks=!1,Ue(t=this.i=new ox,0,1,e=new Vt),this.A=new ex,Ue(this.i,0,3,this.A),this.m=new Q1,Ue(this.i,0,2,this.m),Di(this.m,4,1),Ne(this.m,2,.5),Ne(this.A,2,.5),Ne(this.i,4,.5)}D(){return"PoseLandmarker"}get baseOptions(){return pt(this.i,Vt,1)}set baseOptions(t){Ue(this.i,0,1,t)}C(t){return"numPoses"in t&&Di(this.m,4,t.numPoses??1),"minPoseDetectionConfidence"in t&&Ne(this.m,2,t.minPoseDetectionConfidence??.5),"minTrackingConfidence"in t&&Ne(this.i,4,t.minTrackingConfidence??.5),"minPosePresenceConfidence"in t&&Ne(this.A,2,t.minPosePresenceConfidence??.5),"outputSegmentationMasks"in t&&(this.outputSegmentationMasks=t.outputSegmentationMasks??!1),this.v(t)}G(t,e,n){var i=typeof e!="function"?e:{};return this.u=typeof e=="function"?e:n,dv(this),ds(this,t,i),fv(this)}I(t,e,n,i){var s=typeof n!="function"?n:{};return this.u=typeof n=="function"?n:i,dv(this),fs(this,t,s,e),fv(this)}o(){var t=new _i;Zt(t,"image_in"),Zt(t,"norm_rect"),vt(t,"normalized_landmarks"),vt(t,"world_landmarks"),vt(t,"segmentation_masks");var e=new Ni;ks(e,XT,this.i);var n=new ii;pi(n,2,"mediapipe.tasks.vision.pose_landmarker.PoseLandmarkerGraph"),Gt(n,"IMAGE:image_in"),Gt(n,"NORM_RECT:norm_rect"),ft(n,"NORM_LANDMARKS:normalized_landmarks"),ft(n,"WORLD_LANDMARKS:world_landmarks"),n.C(e),Fi(t,n),fm(this,t),this.h.attachProtoVectorListener("normalized_landmarks",(i,s)=>{this.landmarks=[];for(let r of i)i=Nl(r),this.landmarks.push(Fl(i));Le(this,s)}),this.h.attachEmptyPacketListener("normalized_landmarks",i=>{this.landmarks=[],Le(this,i)}),this.h.attachProtoVectorListener("world_landmarks",(i,s)=>{this.worldLandmarks=[];for(let r of i)i=qa(r),this.worldLandmarks.push(Ya(i));Le(this,s)}),this.h.attachEmptyPacketListener("world_landmarks",i=>{this.worldLandmarks=[],Le(this,i)}),this.outputSegmentationMasks&&(ft(n,"SEGMENTATION_MASK:segmentation_masks"),Cu(this,"segmentation_masks"),this.h.ta("segmentation_masks",(i,s)=>{this.segmentationMasks=i.map(r=>Pu(this,r,!0,!this.u)),Le(this,s)}),this.h.attachEmptyPacketListener("segmentation_masks",i=>{this.segmentationMasks=[],Le(this,i)})),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};mn.prototype.detectForVideo=mn.prototype.I,mn.prototype.detect=mn.prototype.G,mn.prototype.setOptions=mn.prototype.C,mn.createFromModelPath=function(t,e){return us(mn,t,e)},mn.createFromModelBuffer=function(t,e){return hs(mn,t,e)},mn.createFromOptions=function(t,e){return cs(mn,t,e)},mn.POSE_CONNECTIONS=Ix,Rt("module$exports$google3$third_party$mediapipe$tasks$web$vision$pose_landmarker$pose_landmarker.PoseLandmarker.POSE_CONNECTIONS",mn.POSE_CONNECTIONS);var sa,xE=t=>document.getElementById(t),yE={},vr=(t,e,n)=>yE[t]??=ME(t,e,n);async function ME(t,e,n){let i=xE(t);if(!i)return e;let s=Uint8Array.from(atob(i.textContent.trim()),a=>a.charCodeAt(0)),r=await new Response(new Blob([s]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();return URL.createObjectURL(new Blob([r],{type:n}))}async function Lx(){if(sa)return sa;let t={wasmLoaderPath:await vr("ia-js","./ia/vision.js","text/javascript"),wasmBinaryPath:await vr("ia-wasm","./ia/vision.wasm","application/wasm")},e=await vr("ia-modele","./ia/pose_lite.task","application/octet-stream"),n=i=>({baseOptions:{modelAssetPath:e,delegate:i},runningMode:"VIDEO",numPoses:1,minPoseDetectionConfidence:.5,minTrackingConfidence:.5});try{sa=await mn.createFromOptions(t,n("GPU"))}catch(i){console.warn("GPU indisponible",i),sa=await mn.createFromOptions(t,n("CPU"))}return sa}var nd=class{constructor(e){this.v=e,this.fps=0,this.dernier=0}async ouvre(e){this.ferme();let n={width:{ideal:640},height:{ideal:480},frameRate:{ideal:60}};e==="avant"?n.facingMode="user":e==="arriere"?n.facingMode={ideal:"environment"}:n.deviceId={exact:e};let i=this.flux=await navigator.mediaDevices.getUserMedia({video:n,audio:!1});this.v.srcObject=i,await this.v.play(),this.n=(this.n||0)+1,this.boucle(this.n)}ferme(){this.flux?.getTracks().forEach(e=>e.stop()),this.flux=null,this.n=(this.n||0)+1}boucle(e){let n=(s,r)=>{if(e!==this.n)return;let a=r?.presentedFrames;if(a){let o=performance.now();this.pf?o-this.pf[1]>2e3&&(this.brut=Math.round((a-this.pf[0])/(o-this.pf[1])*1e3),this.pf=[a,o]):this.pf=[a,o]}if(sa&&this.v.videoWidth){let o=Math.max(this.dernier+1,performance.now()),l=r?.captureTime??s??o;if(Math.abs(o-l)>400&&(l=o),this.dernier){let c=1e3/(o-this.dernier);this.fps=this.fps?this.fps+(c-this.fps)*.05:c}this.dernier=o;try{let c=sa.detectForVideo(this.v,o);this.points=c.landmarks[0]||null;let h=performance.now()-o;this.duree=this.duree?this.duree+(h-this.duree)*.05:h,this.quand?.(this.points,this.v.videoWidth/this.v.videoHeight,l/1e3)}catch(c){console.error(c)}}i()},i=()=>this.v.requestVideoFrameCallback?this.v.requestVideoFrameCallback(n):requestAnimationFrame(s=>n(s));i()}};var Am=300,SE=(t,e,n,i)=>{let s=n*(i?3.2:2.2);return{x:t-s/2,y:e-s/2,c:s}};function bE(t,e,n,i,s){let r=e.c/Am,a=null;for(let o of t){let l=e.x+o.originX*r,c=e.y+o.originY*r,h=o.width*r,u=o.height*r;Math.hypot(Math.max(l-n,n-l-h,0),Math.max(c-i,i-c-u,0))>s*.5||Math.max(h,u)>s*2.6||(!a||o.score>a.score)&&(a={score:o.score,x:l,y:c,w:h,h:u,bx:n+2*(l+h/2-n),by:i+2*(c+u/2-i)})}return a}var id=class{constructor(){this.pret=!1,this.occupe=!1,this.dernier=0,this.vue=null,this.essais=0,this.vues=0}async charge(){if(this.w)return;let e=async r=>r.startsWith("blob:")?(await fetch(r)).blob():new URL(r,document.baseURI).href,n=await vr("ia-raquette","./raquette.js?v=6","text/javascript"),i={wasmLoaderPath:await e(await vr("ia-js","./ia/vision.js","text/javascript")),wasmBinaryPath:await e(await vr("ia-wasm","./ia/vision.wasm","application/wasm"))},s=await e(await vr("ia-objets","./ia/objets.tflite","application/octet-stream"));this.w=new Worker(n),this.w.onerror=r=>{this.erreur=r.message||"erreur",this.pret=!1},this.w.onmessage=({data:r})=>{if(r.pret){this.pret=!0;return}if(r.erreur){this.erreur=r.erreur,this.occupe=!1,r.boites||(this.pret=!1),console.warn("raquette",r.erreur);return}this.occupe=!1;let a=this.demande;if(!a)return;let o=bE(r.boites,a.z,a.mx,a.my,a.buste);this.essais++,this.duree=performance.now()-a.t0,o||(this.large=!this.large),o&&(this.vues++,this.vue={...o,mx:a.mx,my:a.my,buste:a.buste,t:a.t}),this.quand?.(o,a)},this.w.postMessage({charge:{wasm:i,modele:s}})}async cherche(e,n,i,s,r,a=250){let o=performance.now();if(!this.pret||this.occupe||o-this.dernier<Math.max(a,(this.duree||0)*1.6))return;this.occupe=!0,this.dernier=o;let l=e.videoWidth,c=e.videoHeight,h=n.x*l,u=n.y*c,d=i*c,p=SE(h,u,d,this.large);try{let g=await createImageBitmap(e,Math.round(p.x),Math.round(p.y),Math.round(p.c),Math.round(p.c),{resizeWidth:Am,resizeHeight:Am});this.demande={z:p,mx:h,my:u,buste:d,t:s,t0:o,vite:r},this.w.postMessage({image:g},[g])}catch{this.occupe=!1}}};var sd=class{constructor(e,n,i){Object.assign(this,{jeu:e,video:n,points:i}),this.c=document.createElement("canvas"),this.c.width=854,this.c.height=480,this.g=this.c.getContext("2d")}demarre(e){this.jette(),this.der=0,this.t0=e;let n=[],i=["video/mp4;codecs=avc1.42E01F","video/webm;codecs=vp8","video/webm"].find(s=>window.MediaRecorder?.isTypeSupported(s));if(!i||!this.c.captureStream)return!1;try{this.r=new MediaRecorder(this.c.captureStream(15),{mimeType:i,videoBitsPerSecond:16e5})}catch{return!1}return this.ext=i.includes("mp4")?"mp4":"webm",this.r.ondataavailable=s=>s.data.size&&n.push(s.data),this.fin=new Promise(s=>{this.r.onstop=()=>{this.blob=n.length?new Blob(n,{type:i.split(";")[0]}):null,s(this.blob)}}),this.r.start(1e3),!0}image(e,n,i){if(this.r?.state!=="recording"||e-this.der<1/15-.008)return;this.der=e;let s=this.g,r=this.jeu,a=Math.max(854/r.width,480/r.height),o=r.width*a,l=r.height*a;s.drawImage(r,(854-o)/2,(480-l)/2,o,l);let c=this.video;if(c.videoWidth){let u=270*c.videoHeight/c.videoWidth;s.save(),s.translate(846,8),s.scale(-1,1),s.drawImage(c,0,0,270,u),this.points.width&&s.drawImage(this.points,0,0,270,u),s.restore()}s.font="600 20px system-ui";for(let[h,u]of[[n,30],[i,462]])if(h){let d=s.measureText(h).width;s.fillStyle="#14213dcc",s.fillRect(8,u-22,d+16,30),s.fillStyle="#fff",s.fillText(h,16,u)}}async arrete(){return this.r?.state==="recording"&&this.r.stop(),this.fin?await this.fin:null}jette(){this.r?.state==="recording"&&(this.r.onstop=null,this.r.stop()),this.r=this.blob=this.fin=null}};var rd=t=>Math.round(Math.abs(t)*20)*5,Dx=t=>t>0?"droite":"gauche",ad=class{constructor({but:e,dit:n=()=>{},evt:i=()=>{}}){Object.assign(this,{but:e,dit:n,evt:i}),this.etape="recul",this.l=[],this.marques={},this.derDit=-99,this.texte="",this.ref=0,this.debut=null}parle(e,n,i){(i||n-this.derDit>3.5)&&(this.derDit=n,this.dit(e))}va(e,n){this.etape=e,this.ok=0,this.l=[],this.derDit=n-3}passe(e){this.etape==="recul"&&(this.but=Math.max(.2,Math.floor((this.place-.1)*20)/20),this.court=!0,this.va("centre",e))}cibles(){let e=[["droite",this.but],["gauche",-this.but]],n=this.max?.[0],i=this.max?.[1];return n-this.but>.15&&e.push(["max droite",n]),i-this.but>.15&&e.push(["max gauche",-i]),e}ajoute(e,n,i){if(this.corps=e,this.debut??=i,this.etape==="pose"){if(i<this.finPose){this.texte=`Pose ta marque : ${this.nom}. ${Math.ceil(this.finPose-i)}`;return}this.suivante(i);return}if(this.etape==="fin")return;if(this.etape==="recul"){if(this.place=n,this.but+.1-n>0){this.ok=0,this.texte=`Recule encore : la caméra voit ${rd(n)} cm de chaque côté, il en faut ${rd(this.but+.1)}.`,this.parle("Recule encore un peu",i);return}this.ok||=i,this.texte="Stop, bonne distance.",i-this.ok>1&&(this.dit("Stop. Bonne distance."),this.va("centre",i),this.derDit=i);return}for(this.l.push([i,e]);i-this.l[0][0]>1.2;)this.l.shift();let s=this.l.map(h=>h[1]),r=i-(this.t0??0)>=0&&this.l.length>4&&i-this.l[0][0]>1.2*.8&&Math.max(...s)-Math.min(...s)<.08,a=s.reduce((h,u)=>h+u,0)/s.length,o=this.etape==="centre"?0:this.ref+this.cible[1],l=o-e,c=this.etape==="centre"?.12:.06;if(Math.abs(l)>c){let h=this.etape!=="centre"&&l*this.cible[1]<0,u=h?`Trop loin, reviens de ${Math.max(5,rd(l))} centimètres`:`Encore ${Math.max(5,rd(l))} centimètres à ${Dx(l)}`;this.texte=u,this.parle(u,i);return}this.texte="Ne bouge plus",this.ok||(this.ok=i,this.evt("proche")),!(!r||Math.abs(o-a)>c)&&(this.etape==="centre"?(this.ref=a,this.place=n,this.max=[n-.05-a,n-.05+a],this.nom="centre",this.marques.centre=0,this.reste=this.cibles()):(this.nom=this.cible[0],this.marques[this.nom]=a-this.ref),this.etape="pose",this.finPose=i+8,this.evt("stop"),this.dit(`Stop. Pose ta marque ici : ${this.nom.replace("max","maximum")}.`))}suivante(e){if(this.cible=this.reste.shift(),!this.cible){this.etape="fin",this.texte="Terminé",this.evt("fin");return}this.va("cible",e),this.dit(`Va à ${Dx(this.cible[1])}${/max/.test(this.cible[0])?", jusqu’au maximum":""}.`),this.derDit=e}};var Nx={D:"cd",R:"rv",S:"sv",A:"autre"},od=class{constructor(e,n="http://127.0.0.1:47130/jeu"){this.evt=e,this.url=n,this.etat="coupée",this.frappes=[],this.ecart=1/0,this.tour=0}async connecte(){let e=++this.tour,n=-1;for(this.etat="connexion…";e===this.tour;){let i=new AbortController,s=setTimeout(()=>i.abort(),15e3);try{let r=await(await fetch(n<0?this.url:`${this.url}?d=${n}`,{signal:i.signal,cache:"no-store"})).json();if(e!==this.tour)return;if(r.pourquoi)throw r.pourquoi;if(!r.ok||!Array.isArray(r.l))throw 0;this.etat!=="reliée"&&(this.etat="Journal trouvé, touche « Jeu TV » sur la montre");for(let a of r.l)this.recoit(a.m,Date.now());n=r.n}catch(r){if(e!==this.tour)return;this.etat=r==="telephone"?"téléphone introuvable, lance le pont dans Termux":r==="journal"?"ouvre Journal ESSAI sur le téléphone":this.ordi?"lance le fichier Montre-Tennis sur cet ordinateur":"Journal introuvable sur ce téléphone",n=-1,await new Promise(a=>setTimeout(a,2e3))}finally{clearTimeout(s)}}}recoit(e,n){if(!e||!Array.isArray(e.ev)||!Number.isFinite(e.env))return;this.etat="reliée";let i=n-e.env;this.ecart=Math.abs(i-this.ecart)>2e4?i:Math.min(this.ecart,i);for(let s of e.ev){let r=performance.now()/1e3-(Date.now()-(s.t+this.ecart))/1e3;if(Number.isFinite(r)){if(s.k==="pret")this.evt("pret",{t:r});else if(s.k==="coup"&&Nx[s.c]){let a={t:r,cote:Nx[s.c],rot:Math.round(s.pic)||0};this.frappes.push(a),this.frappes.length>300&&this.frappes.shift(),this.evt("frappe",a)}}}}ferme(){this.tour++,this.etat="coupée"}};function Rm(t,e,n=1){let i=[];t.forEach((r,a)=>{r.montre=null,e.forEach((o,l)=>{let c=Math.abs(o.t-(r.tc+(r.dt||0)));c<=n&&i.push([c,a,l])})});let s=new Set;for(let[,r,a]of i.sort((o,l)=>o[0]-l[0]))!t[r].montre&&!s.has(a)&&(t[r].montre=e[a],s.add(a));return e.filter((r,a)=>!s.has(a))}var Ox=[0,11,12,13,14,15,16,23,24],Cm=t=>Math.round(t*1e4)/1e4,xr={cd:"Coup droit",rv:"Revers"},Ol={doux:"doucement",moyen:"moyen",fort:"fort"},Fx=2.1,wE=2;var Ux=t=>t.length?t.reduce((e,n)=>e+n,0)/t.length:null;function TE(t=3){let e=[{calme:"immobile",texte:"Ne bouge pas",dure:5},{calme:"appuis",texte:"Petits pas sur place, sans frapper",dure:6}];for(let n=1;n<=t;n++)for(let i in xr)for(let s in Ol)e.push({cote:i,force:s,tour:n,texte:`${xr[i]}, ${Ol[s]}`});return e}var cd=class{constructor({main:e=1,seuil:n=3,evt:i=()=>{},etapes:s=TE()}){Object.assign(this,{main:e,seuil:n,evt:i,etapes:s}),this.i=-1,this.seqs=[],this.t1=0,this.reprises=0}tick(e){if(this.fini)return;if(this.i<0)return this.t1||=e+1,e<this.t1?void 0:this.suivante(e);let n=this.etapes[this.i];if(!n.calme&&!this.top&&e>=this.t0+Fx&&(this.top=e,this.evt("top")),this.attend&&e>=this.attend)return this.suivante(e);!this.attend&&e>=this.t0+(n.calme?n.dure+1.5:Fx+wE)&&this.cloture(e)}suivante(e){if(this.attend=0,this.i++,this.i>=this.etapes.length){this.fini=!0,this.evt("fin");return}this.t0=e,this.top=0,this.seq={...this.etapes[this.i],trames:[],buste:this.buste||0,total:0},this.evt("consigne",{texte:this.seq.texte,n:this.i+1,sur:this.etapes.length})}trame(e,n,i,s,r){!this.seq||this.attend||this.fini||this.seq.calme&&i<this.t0+1.5||(this.ratio=n,r&&(this.buste=r),this.seq.total++,s&&this.seq.trames.push([Math.round((i-this.t0)*1e3),...Ox.flatMap(a=>[Cm(e[a].x),Cm(e[a].y),Cm(e[a].visibility??1)])]))}cloture(e){let n=this.seq;if(this.attend=e+1.1,n.trames.length<Math.max(8,n.total*.6)&&this.reprises<4){this.reprises++,this.i--,this.evt("vu",{refaire:!0});return}n.topMs=this.top?Math.round((this.top-this.t0)*1e3):null,this.seqs.push(n);let i=ld(n,this.seuil,this.main,this.ratio);this.evt("vu",{calme:n.calme,attendu:n.cote,vus:i})}};function ld(t,e,n,i){let s=new ca({main:n,seuil:e}),r=[];s.buste=t.buste;for(let a of t.trames){let o=Array.from({length:33},()=>({x:.5,y:.5,visibility:0}));Ox.forEach((c,h)=>o[c]={x:a[1+3*h],y:a[2+3*h],visibility:a[3+3*h]});let l=s.ajoute(o,i,a[0]/1e3);l&&r.push(l)}return r}function Bx(t,e,n,i){let s=t.filter(f=>f.cote),r=t.filter(f=>f.calme),a=f=>{let m=0,M=0,E=0;for(let w of s){let A=ld(w,f,e,n);A[0]?.cote===w.cote&&m++,M+=Math.max(0,A.length-1)}for(let w of r)E+=ld(w,f,e,n).length;return{th:f,ok:m,doubles:M,faux:E,n:m*2-M-E*1.5}},o=[];for(let f=2;f<=9;f+=.5)o.push(a(f));let l=Math.max(...o.map(f=>f.n)),c=o.filter(f=>f.n===l),h=a(i),u=h.n>=l||Math.max(...o.map(f=>f.ok))<s.length/2?h:c[c.length>>1],d=s.map(f=>{let m=ld(f,u.th,e,n),M=m[0];return{cote:f.cote,force:f.force,tour:f.tour,vu:M?.cote||null,v:M?+M.vitesse.toFixed(1):null,montee:M?+M.montee.toFixed(2):null,apresTop:M&&f.topMs?Math.round(M.t*1e3-f.topMs):null,nb:m.length}}),p={},g={};for(let f in xr){p[f]={};for(let E in Ol)p[f][E]=Ux(d.filter(w=>w.cote===f&&w.force===E&&w.vu===f).map(w=>w.v));let{doux:m,fort:M}=p[f];m&&M&&M>m*1.2&&(g[f]=[+m.toFixed(1),+M.toFixed(1)])}let v=t.flatMap(f=>f.trames.slice(1).map((m,M)=>m[0]-f.trames[M][0])).filter(f=>f>0);return{seuil:u.th,avant:h,choisi:u,detail:d,vit:p,echelle:g,fps:v.length?Math.round(1e3/Ux(v)):0,trou:v.length?Math.max(...v):0}}var Pm=t=>Math.round(t*.5*3.6);var H=t=>document.getElementById(t),xd=(t,e)=>{try{return JSON.parse(localStorage.getItem(t))??e}catch{return e}},ps=(t,e)=>{try{localStorage.setItem(t,JSON.stringify(e))}catch{}},$l=/Android|iPhone|iPad/i.test(navigator.userAgent),se=Object.assign({niveau:"moyen",mode:"robot",lieu:"milieu",vitesse:"lent",depl:2,ecartBalle:"loin",metre:1,balles:20,filmer:!0,main:1,cam:"avant",jeux:3,seuil:3,voix:!0,retard:null,echelle:null},xd("tennis-tv-opt",{})),ki=new Zh(H("jeu")),on=new nd(H("video")),wn=new id,Mr=new sd(H("jeu"),H("video"),H("points")),Bi=null,qx=null,we=null,Ce=null,wt="menu",un=null,aa=null,qn=!1,fd=0,ra=0,Ws=0,Um=0,po=null,kx=0,oa=!1,Fn=()=>performance.now()/1e3,pd={robot:"Robot",pose:"Balle posée",match:"Match",cd:"Coup droit",rv:"Revers",alterne:"Alterné",hasard:"Au hasard",reglage:"Réglage du retard",enreg:"Enregistrement"},Oi,ms=(t,e,n,i="triangle",s=0)=>{if(!Oi)return;let r=Oi.currentTime,a=Oi.createGain();a.gain.setValueAtTime(n,r),a.gain.exponentialRampToValueAtTime(.001,r+e),a.connect(Oi.destination);let o=Oi.createOscillator();if(o.type=i,o.frequency.setValueAtTime(t,r),o.frequency.exponentialRampToValueAtTime(t*.5,r+e),o.connect(a),o.start(r),o.stop(r+e),s){let l=Oi.sampleRate*e|0,c=Oi.createBuffer(1,l,Oi.sampleRate),h=c.getChannelData(0);for(let d=0;d<l;d++)h[d]=(Math.random()*2-1)*(1-d/l)*s;let u=Oi.createBufferSource();u.buffer=c,u.connect(a),u.start()}},Bl=t=>{se.voix&&Xl(t)},Xl=t=>{if(!window.speechSynthesis)return;speechSynthesis.cancel();let e=new SpeechSynthesisUtterance(t);e.lang="fr-FR",e.rate=1.1,speechSynthesis.speak(e)};function gs(t){wt=t;for(let e of["menu","place","bilan"])H(e).hidden=e!==t;H("hud").hidden=t!=="jeu",H("vue").hidden=qn||t==="menu"||t==="bilan",H("vue").className=t,H("pause").hidden=!0}var Sr=t=>`${Math.round(t*20)*5} cm`,kl=()=>se.mode==="robot"&&se.lieu==="dg"||se.mode==="pose"?(Mo[se.ecartBalle]-.8)/se.depl:0;function yd(){document.querySelectorAll("[data-o]").forEach(n=>{let[i,s]=n.dataset.o.split(":");n.classList.toggle("on",String(se[i])===s)});let t=se.mode==="robot";for(let[n,i]of[["ro",!t],["rp",!t&&se.mode!=="pose"],["ma",t||se.mode==="pose"],["jx",se.mode!=="match"]])document.querySelectorAll("."+n).forEach(s=>s.hidden=i);document.querySelectorAll(".dg").forEach(n=>n.hidden=!kl()),H("besoin").textContent=kl()?`Un vrai pas d'environ ${Sr(kl())} de chaque côté`:"",H("filmer").checked=se.filmer,H("seuil").value=13-se.seuil,H("voix").checked=se.voix,H("retard").textContent=se.retard?`Retard réglé : coup droit ${Math.round(se.retard.cd*1e3)} ms, revers ${Math.round(se.retard.rv*1e3)} ms.`:"Retard pas encore réglé : avec le robot, il se règle tout seul sur tes 5 premières frappes.";let e=xd("tennis-tv-seances",[]).slice(-10).reverse();H("histo").innerHTML=e.length?"<tr><th>Date</th><th>Séance</th><th>Résultat</th><th>Coup droit</th><th>Revers</th><th>Échange</th><th></th></tr>"+e.map((n,i)=>`<tr><td>${new Date(n.debut).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"})}</td><td>${pd[n.mode]}, ${Jl[n.niveau].nom.toLowerCase()}</td><td>${n.score||"-"}</td><td>${Vl(n.cd)}</td><td>${Vl(n.rv)}</td><td>${n.echange_max||"-"}</td><td><button data-copie="${i}">📋 Copier</button></td></tr>`).join(""):"<tr><td>Aucune séance pour le moment.</td></tr>"}var Vl=t=>t.n?`${t.ok}/${t.n} (${Math.round(t.ok/t.n*100)} %)`:"-";document.addEventListener("click",t=>{let e=t.target.closest("[data-o]");if(!e)return;let[n,i]=e.dataset.o.split(":");se[n]=isNaN(i)?i:+i,ps("tennis-tv-opt",se),yd()});H("seuil").oninput=t=>{se.seuil=13-t.target.value,ps("tennis-tv-opt",se)};H("filmer").onchange=t=>{se.filmer=t.target.checked,ps("tennis-tv-opt",se)};H("voix").onchange=t=>{se.voix=t.target.checked,ps("tennis-tv-opt",se)};async function EE(){try{let t=(await navigator.mediaDevices.enumerateDevices()).filter(e=>e.kind==="videoinput"&&e.label);if(t.length<2||$l)return;H("cams").innerHTML=t.map(e=>`<button data-o="cam:${e.deviceId}">${e.label.replace(/[<>&]/g,"")}</button>`).join(""),yd()}catch{}}var Kt="match",Om;async function _o(t,e){Kt=t,qn=e,xt=null,H("rejoue").textContent="Rejouer",H("msaute").hidden=!0,H("mesure").hidden=!0,Oi||=new(window.AudioContext||window.webkitAudioContext),Oi.resume();try{await document.documentElement.requestFullscreen?.(),$l&&await screen.orientation?.lock?.("landscape")}catch{}try{Om=await navigator.wakeLock?.request("screen")}catch{}if(Ce=new ca({main:se.main,seuil:se.seuil,metre:se.metre}),ki.main=null,we=null,Bi=null,H("suivi").textContent="",H("consigne").className="",wn.vue=null,e)return md();gs("place"),ra=Vs=dd=0,Wl=-9,_d=Nm=gd=!1,H("demarre").hidden=!0,oa=!0;try{Hs("Chargement de l'analyse du mouvement…");let n=Lx();await on.ouvre(se.cam).catch(i=>{throw{cam:i}}),EE(),await n,Nm=!0,H("demarre").hidden=!1,wn.charge().catch(i=>{wn.erreur=String(i)})}catch(n){console.error(n);let i=n.cam?.name;Hs(navigator.mediaDevices?i==="NotAllowedError"?"Caméra refusée : autorise-la dans la barre d'adresse, puis recommence.":n.cam?"Caméra introuvable ou déjà utilisée par une autre appli.":"L'analyse du mouvement n'a pas pu démarrer sur cet appareil.":"La caméra est bloquée ici : ouvre le jeu depuis une adresse https ou directement sur l'ordinateur.")}}var Hs=t=>{H("consigne").textContent!==t&&(H("consigne").textContent=t)};function md(){if(Kt==="enreg")return FE();if(Kt==="marques")return BE();gs("jeu"),un=null,fd=0,Um=0,po=null,Ws=Date.now(),aa=Ce?.pos?.corps??0,oa=!0;let t=qn?{cd:0,rv:0}:se.retard||{cd:.04,rv:.04};we=new jl({niveau:se.niveau,mode:Kt,jeux:se.jeux,main:se.main,retard:{...t},lieu:se.lieu,vitesse:se.vitesse,ecartBalle:se.ecartBalle,depl:se.depl,autoRetard:!qn&&!se.retard,echelle:se.echelle,balles:Kt==="reglage"?14:Kt==="robot"||Kt==="pose"?se.balles:20,evt:AE}),Yx=Ce?.dist||0,Nn=null,yr(Kt==="reglage"?"Frappe quand la balle est dans le cercle":pd[Kt],2),H("retour").textContent="",ud(),H("jauge").hidden=!0,go=1e18,Mr.jette(),Kt==="robot"&&se.filmer&&Mr.demarre(Fn())}on.quand=(t,e,n)=>{if($E(t),!Ce)return;if(!t){Ce.complet=!1,n-Ce.hautVu>.35&&(Ce.leve=0),wt==="place"&&(gd=!1);return}let i=Ce.ajoute(t,e,n),s=Fn(),r=Ce.leve&&n-Ce.leve>.6;if(Ce.complet&&(wt==="jeu"&&we?.phase==="versJoueur"&&Math.abs(s-we.tc)<.45||wn.cherche(on.v,t[se.main>0?16:15],Ce.buste,s,Ce.v>Ce.seuil,wt==="jeu"?350:250),NE(s)),wt==="marques"){Ce.complet&&(xt.ajoute(Ce.corps,Ce.place,s),Wl=s);return}if(wt==="enreg"){Bi?.trame(t,e,s,Ce.complet,Ce.buste);return}if(Ce.leve||(oa=!1),wt==="place")gd=!0,Ce.complet&&(Wl=s);else if(wt==="jeu"&&Ce.complet){if(fd=0,ki.main=Ce.pos,un){(un.auto||r&&!oa)&&Sd();return}let a=Ce.pos.corps;we.pas=(a-aa)/.5,Kt==="pose"&&(Ce.v<Ce.seuil&&(we.av=(Yx-Ce.dist)*se.depl),IE(s)),po===null?po=a:Math.abs(a-po)>.08&&(Um+=Math.abs(a-po),po=a),we.phase==="attente"&&!we.dos&&(aa+=(a-aa)*.03),i&&we.frappe(i,s)}};function Md(t){un||wt!=="jeu"||we.fini||(un={t:Fn(),auto:t},oa=!0,H("pause").hidden=!1,H("ptxt").textContent=t?"Je ne te vois plus. Reviens devant la caméra pour reprendre.":"Pause. Lève la main pour reprendre.")}function Sd(){let t=Fn()-un.t;un=null,H("pause").hidden=!0,we.decale(t),ki.advCoup+=t,Hl+=t,go+=t}var zx=0,Yx=0,Nn=null,go=1e18,Hl=1e18,jx=0;function yr(t,e=1.6){H("msg").textContent=t,jx=Fn()+e}var Dm={lift:"liftée",slice:"coupée",plat:"à plat"};function AE(t,e){let n=Fn();if(t==="posee"){ud(),H("retour").textContent="";let i=e.nom==="moi"?"Sur toi : choisis ton côté":So[e.nom]+(e.nom==="devant"?`, ${e.cote==="cd"?"coup droit":"revers"}`:"");yr(i,2.5),Bl(i);return}if(t==="horsPortee"){let i=e.ez<-1.1?"Avance":e.ez>1.1?"Recule":e.place>1.6?"Rapproche-toi de la balle":"Trop près, écarte-toi";yr(i,1.6),Bl(i);return}if(t==="frappePosee")return CE(e,n);if(t==="retard"){se.retard={...e},ps("tennis-tv-opt",se);return}if(t==="frappeAdv"&&e.robot&&(zx=we.pas*.5),(t==="frappeJoueur"||t==="rate")&&Kt==="robot"&&!qn){let i=we.journal.at(-1);i.de=zx,i.a=we.pas*.5}if(t==="frappeAdv"&&e.robot&&(H("jauge").hidden=!0,H("retour").textContent="",ud(),queueMicrotask(()=>{go=we.tc})),t==="frappeAdv")ms(210,.12,.25,"triangle",.5),ki.advCoup=n-.15,Gx();else if(t==="frappeJoueur"){ms(160+e.q*90,.16,.6,"triangle",.9),Gx();let i=we.N.fenetre,s=Math.abs(e.dt)<i*.3?"bon timing":e.dt<0?"un peu tôt":"un peu tard";if(H("retour").textContent=[e.cote==="cd"?"Coup droit":"Revers",Dm[e.effet],s,`≈ ${Math.round(e.kmh)} km/h`].join(" · ")+(e.bonCote?e.ecart>.9&&we.N.gain?" · trop loin de la balle":"":` · il fallait un ${e.attendu==="cd"?"coup droit":"revers"}`),Kt==="robot"){let r=Math.round(Math.abs(e.dt)*1e3),a=e.reglage;a?yr(a<5?`Réglage ${a} / 5`:"Réglage terminé",1.5):(yr(r<=70?"Parfait !":e.dt<0?"Trop tôt":"Trop tard",1.8),H("jauge").hidden=!1,H("jauge").querySelector("b").style.left=50+Math.max(-.4,Math.min(.4,e.dt))/.4*48+"%"),H("retour").textContent=[e.cote==="cd"?"Coup droit":"Revers",Dm[e.effet],a?"":r<=70?"bon moment":`${r} ms ${e.dt<0?"trop tôt":"trop tard"}`,vd(e.place)].filter(Boolean).join(" · ")}Kt==="reglage"&&yr(`${we.st.cd.n+we.st.rv.n} / ${we.balles}`)}else if(t==="rate")H("retour").textContent=e.tropTot?"Geste trop tôt":"Pas touchée";else if(t==="point"){if(Hl=go=1e18,(!e.muet&&Kt!=="robot"||e.qui)&&yr(e.jeu?e.qui?"Jeu pour l'adversaire":"Jeu pour toi !":e.texte,2),Kt==="match"){let[i,s]=we.score(),r={0:"zéro","Av.":"avantage"};Bl(e.jeu?e.qui?"Jeu adversaire":"Jeu, bien joué":i==="Av."?"Avantage pour toi":s==="Av."?"Avantage adversaire":i===s?i==="40"?"Égalité":`${r[i]||i} partout`:`${r[i]||i}, ${r[s]||s}`)}ud()}else t==="fin"&&setTimeout(PE,1800)}var RE=.3;function CE(t,e){ms(220,.16,.6,"triangle",.9);let n=t.bonCote?t.bien?"Bien placé !":Math.abs(t.ez)>=.7?t.ez<0?"Un peu trop en arrière":"Un peu trop en avant":t.place<.45?"Trop près de la balle":"Trop loin de la balle":`Il fallait un ${t.attendu==="cd"?"coup droit":"revers"}`;yr(n,2),H("retour").textContent=[t.cote==="cd"?"Coup droit":"Revers",Dm[t.effet]].join(" · "),Nn={j:t.j,t:e,k:(t.cote==="cd"?-1:1)*se.main,max:-9,s:n},qn&&(Nn=null,Bl(n))}function IE(t){if(!Nn)return;Ce.pos&&(Nn.max=Math.max(Nn.max,Ce.pos.mx*Nn.k));let e=Nn.max>=RE;!e&&t-Nn.t<1.1||(Nn.j.fin=+Nn.max.toFixed(2),Nn.j.fini=e,H("retour").textContent+=e?" · geste terminé":" · va au bout du geste",Bl(e?Nn.s:`${Nn.s} Va au bout du geste`),Nn=null)}var Gx=()=>queueMicrotask(()=>{let t=we.balle;Hl=t&&!t.filet?t.t0+t.T:1e18});function ud(){let t=we,[e,n]=t.score();H("score").innerHTML=t.mode==="match"?`<tr><td>Toi</td><td>${t.jx[0]}</td><td class="p">${e}</td></tr><tr><td>Adversaire</td><td>${t.jx[1]}</td><td class="p">${n}</td></tr>`:t.dos?`<tr><td>${pd[t.mode]}</td><td class="p">${t.st.lances} / ${t.balles}</td></tr>`:`<tr><td>${pd[t.mode]}</td><td class="p">${t.st.cd.ok+t.st.rv.ok} / ${t.st.cd.n+t.st.rv.n}</td></tr>`}var hn;function PE(){if(!we?.fini||wt!=="jeu")return;let t=we,e=t.st;if(oa=!0,H("mesure").hidden=!0,H("revoir").hidden=!0,H("balles").innerHTML="",t.mode==="reglage"){let a=t.ecarts.cd,o=t.ecarts.rv,l=a.length>=3&&o.length>=3,c=h=>Math.max(-.1,Math.min(.6,Xs(h)));l&&(se.retard={cd:c(a),rv:c(o)},ps("tennis-tv-opt",se)),H("titre").textContent=l?"Réglage terminé":"Réglage à refaire",H("detail").innerHTML="",H("conseils").innerHTML=`<li>${l?"Le jeu est calé sur tes gestes et ta TV. Refais ce réglage si tu changes de TV, de câble ou de caméra.":`Je n'ai reconnu que ${a.length} coups droits et ${o.length} revers. Fais des gestes amples, avec plus de lumière, ou augmente la sensibilité dans le menu.`}</li>`,H("copier").hidden=H("fichier").hidden=!0,l&&(Kt=se.mode),gs("bilan");return}let n=a=>({n:a.n,ok:a.ok,lift:a.lift,slice:a.slice,plat:a.plat});hn={v:1,appli:"tennis-tv",act:"Tennis TV",debut:new Date(Ws).toISOString(),duree_s:Math.round((Date.now()-Ws)/1e3),mode:t.mode,niveau:t.cle,score:t.mode==="match"?t.jx.join("-"):"",cd:n(e.cd),rv:n(e.rv),echange_max:t.mode==="match"?e.echangeMax:0,depl_m:Math.round(Um)};let i={...hn,images_s:Math.round(on.fps),camera_s:on.brut||null,retard:se.retard,seuil:se.seuil,coups:e.coups};H("titre").textContent=t.mode==="match"?`${t.fini==="gagne"?"Gagné":"Perdu"} ${t.jx.join(" - ")}`:"Série terminée";let s=(a,o)=>`<tr><td>${a}</td><td>${o(e.cd)}</td><td>${o(e.rv)}</td></tr>`,r=a=>{let o=Xs(a.dt);return o===null?"-":Math.abs(o)<.03?"juste":`${Math.round(Math.abs(o)*1e3)} ms ${o<0?"trop tôt":"en retard"}`};H("detail").innerHTML="<tr><th></th><th>Coup droit</th><th>Revers</th></tr>"+s("Réussite",Vl)+s("Balles manquées",a=>a.rates)+s("Liftées / à plat / coupées",a=>`${a.lift} / ${a.plat} / ${a.slice}`)+s("Timing habituel",r)+s("Causes des ratés",a=>{let o=a===e.cd?"cd":"rv",l={};for(let c of e.coups)c[0]===o&&c[5]!=="bon"&&(l[c[5]]=(l[c[5]]||0)+1);return Object.entries(l).map(([c,h])=>`${{"non vu":"geste non vu","trop tot":"trop tôt",long:"trop long",large:"trop large"}[c]||c} ${h}`).join(", ")||"-"})+`<tr><td>Durée</td><td colspan="2">${Math.floor(hn.duree_s/60)} min ${hn.duree_s%60} s</td></tr>`+(hn.echange_max?`<tr><td>Plus long échange</td><td colspan="2">${hn.echange_max} de tes frappes</td></tr>`:"")+(qn?"":`<tr><td>Déplacements latéraux</td><td colspan="2">environ ${hn.depl_m} m</td></tr>`),H("conseils").innerHTML=Km(e,t.cle).map(a=>`<li>${a}</li>`).join(""),H("copier").hidden=!1,H("fichier").hidden=!0,H("copier").textContent="📋 Copier la séance",hn=i,t.mode==="robot"&&HE(t),t.mode==="pose"&&VE(t),gs("bilan"),qn||ps("tennis-tv-seances",[...xd("tennis-tv-seances",[]),hn].map((a,o,l)=>{if(o>=l.length-60)return a;let{coups:c,robot:h,...u}=a;return u}))}function LE(){H("film").pause(),Mr.jette(),on.ferme(),Bi=null,Om?.release?.(),we=null,un=null,qn=!1,yd(),gs("menu"),document.fullscreenElement&&document.exitFullscreen()}H("go").onclick=()=>_o(se.mode,!1);H("marques").onclick=()=>_o("marques",!1);H("enreg").onclick=()=>_o("enreg",!1);H("regler").onclick=()=>_o("reglage",!1);H("essai").onclick=()=>_o(se.mode,!0);H("rejoue").onclick=()=>{if(!xt)return md();on.ferme(),_o(se.mode,!1)};H("versmenu").onclick=H("annule").onclick=H("quitte").onclick=LE;H("bpause").onclick=()=>Md(!1);H("reprise").onclick=()=>un&&Sd();async function Jx(t,e){let n=JSON.stringify(e),i=t.textContent,s=H("copie"),r=!0;try{await navigator.clipboard.writeText(n)}catch{s.hidden=!1,s.value=n,t.after(s),s.select(),r=document.execCommand("copy")}s.hidden=r,t.textContent=r?"✔ Copié":"Copie le texte affiché",setTimeout(()=>{t.textContent=i},2500)}H("copier").onclick=()=>Jx(H("copier"),hn);H("histo").onclick=t=>{let e=t.target.closest("[data-copie]");e&&Jx(e,xd("tennis-tv-seances",[]).slice(-10).reverse()[+e.dataset.copie])};addEventListener("keydown",t=>{if(wt!=="jeu"||t.repeat)return;if(t.code==="Space")return t.preventDefault(),un?Sd():Md(!1);let e={ArrowLeft:-1,ArrowRight:1}[t.key];if(!e||!qn||un)return;let n=e===se.main?"cd":"rv";Zx(n,e)});function Zx(t,e){if(we.phase==="posee"){t=we.cote||t,we.pas=(we.contact.x-we.signe(t)*.8)/we.N.gain,we.av=we.avVoulu,we.frappe({t:Fn(),cote:t,vitesse:10,montee:.6},Fn());return}ki.elan=Fn(),ki.elanS=e,we.pas=we.N.gain?we.besoin/we.N.gain:0,we.frappe({t:Fn(),cote:t,vitesse:10,montee:.6},Fn())}H("jeu").addEventListener("pointerdown",t=>{if(qn&&we&&!un&&wt==="jeu"){let e=t.clientX>innerWidth/2?1:-1;Zx(e===se.main?"cd":"rv",e)}});addEventListener("resize",()=>ki.taille());document.addEventListener("visibilitychange",async()=>{if(document.hidden)Md(!1);else if(wt!=="menu")try{Om=await navigator.wakeLock?.request("screen")}catch{}});var Kx=-9,la=new od((t,e)=>{t==="pret"&&(Kx=e.t,wt==="jeu"&&un&&!un.auto&&Sd())});la.ordi=!$l;H("ordi").hidden=$l;var Qx=()=>{se.montre?la.connecte():la.ferme()};H("bmontre").onclick=()=>{se.montre=!se.montre,ps("tennis-tv-opt",se),Qx(),Bm()};function Bm(){H("bmontre").textContent=se.montre?"Ne plus utiliser la montre":"Utiliser ma montre",H("emontre").textContent=se.montre?`Montre : ${la.etat}.`:`Facultatif : Amazfit, avec Journal ESSAI sur ${$l?"ce":"ton"} téléphone.`}Qx();Bm();setInterval(Bm,1e3);var Vx=0,gd=!1,Wl=-9,Vs=0,dd=0,_d=!1,Nm=!1,Lm=0;function DE(t){if(!Nm)return;let e=t-Wl<1,n=kl(),i=e&&n&&Ce.place<n+.1;if(e?Lm||=t:Lm=0,!e&&!_d)ra=Vs=dd=0,H("consigne").className="",Hs(gd?"Recule un peu : je dois te voir de la tête aux genoux.":"Place-toi devant la caméra, à 2 ou 3 mètres.");else if(Kt==="marques"){md();return}else!Vs&&!_d&&i&&t-Lm<20?(ra=0,Hs(`Recule : il faut ${Sr(n+.1)} de chaque côté, la caméra en voit ${Sr(Math.max(0,Ce.place))}.`)):Vs||(ra||=t,Hs("Raquette devant toi, à hauteur de ventre, et ne bouge plus."),(Ce.enGarde&&t-ra>1||t-ra>8||Kx>ra)&&(Vs=t+3,Xl("Prêt")));if(Vs){let l=Math.ceil(Vs-t);if(l<=0){Vs=0,md();return}l!==dd&&(dd=l,H("consigne").className="top",Hs(`Ça commence dans ${l}`),ms(660,.12,.35,"sine"))}let s=Math.round(on.fps),r=e&&Ce.buste>.28,a=e&&Ce.buste<.16,o=e&&Ce.nez>.48;H("suivi").textContent=(o?"Incline l’appareil vers le bas : il filme trop le plafond · ":r?"Recule d’un pas, la raquette risque de sortir de l’image · ":a?"Avance d’un pas, tu es petit dans l’image · ":"")+(wn.erreur?"":wn.pret?ey(t,1.5)?"Raquette vue ✔":"Raquette pas encore vue, ce n’est pas bloquant":"Chargement de la détection de raquette…")+(s?` · ${s} images/s`:"")+(s&&s<12?" : trop lent, ouvre le jeu dans Chrome":"")}H("demarre").onclick=()=>{_d=!0,Vs=Fn()+5};var ey=(t,e=Ce?.v>Ce?.seuil?.15:.5)=>wn.vue&&t-wn.vue.t<e?wn.vue:null,Hx=null,hd=0;function NE(t){let e=wn.vue,n=Ce.pos,i=Math.atan2(n.dy,n.dx);if(e&&e!==Hx&&t-e.t<.4&&Ce.v<Ce.seuil){Hx=e;let r=Math.atan2(-(e.by-e.my),-(e.bx-e.mx))-i,a=Math.atan2(Math.sin(r-hd),Math.cos(r-hd));hd+=a*.4}let s=i+hd;ki.dir={x:Math.cos(s),y:Math.sin(s)}}var mo;function FE(){gs("place"),wt="enreg",H("demarre").hidden=!0,H("consigne").className="",Hs("On commence. Tiens-toi prêt."),H("suivi").textContent="Frappe à chaque bip, sans vraie balle.",Ws=Date.now(),mo={lent:[0,0],vite:[0,0]},wn.quand=(t,e)=>{let n=mo[e.vite?"vite":"lent"];n[0]++,t&&n[1]++},Bi=new cd({main:se.main,seuil:se.seuil,evt:(t,e)=>{let n=H("consigne");t==="consigne"?(n.className="",Hs(e.texte),H("suivi").textContent=`${e.n} / ${e.sur}`,Xl(e.texte)):t==="top"?(n.className="top",ms(880,.18,.5,"sine")):t==="vu"?(n.className="",H("suivi").textContent=e.refaire?"Tu es sorti de l’image, on refait ce geste.":e.calme?e.vus.length?"Mouvement pris pour une frappe":"Bien, aucune fausse frappe":e.vus.length?`Vu : ${xr[e.vus[0].cote].toLowerCase()}, main à ≈ ${Pm(e.vus[0].vitesse)} km/h`:"Frappe non vue"):t==="fin"&&UE()}})}function UE(){H("revoir").hidden=!0,H("balles").innerHTML="";let t=Bx(Bi.seqs,se.main,Bi.ratio,se.seuil),e=t.detail.length,n=c=>c[0]?Math.round(c[1]/c[0]*100):null,i=se.seuil;se.seuil=t.seuil,se.echelle=Object.keys(t.echelle).length?t.echelle:se.echelle,ps("tennis-tv-opt",se),Ce.seuil=t.seuil;let s=n(mo.lent),r=n(mo.vite);hn={v:1,appli:"tennis-tv",type:"enregistrement",date:new Date(Ws).toISOString(),main:se.main,camera:`${on.v.videoWidth}x${on.v.videoHeight}`,choixCamera:["avant","arriere"].includes(se.cam)?se.cam:"autre",images_s:t.fps,camera_s:on.brut||null,analyse_ms:Math.round(on.duree||0),buste:+Ce.buste.toFixed(2),trou_ms:t.trou,seuil:[i,t.seuil],avant:t.avant,choisi:t.choisi,echelle:t.echelle,raquette:{lent:mo.lent,vite:mo.vite,ms:Math.round(wn.duree||0),erreur:wn.erreur||null},place_m:+(Ce.place||0).toFixed(2),suivi:Ce.pieds?"pieds":"hanches",coups:t.detail},qx={...hn,ratio:Bi.ratio,points:"t puis x,y,visibilité de 0,11,12,13,14,15,16,23,24",sequences:Bi.seqs},Bi=null;let a=(c,h)=>{let u=t.detail.filter(p=>p.cote===c&&p.force===h),d=t.vit[c][h];return`${u.filter(p=>p.vu===c).length}/${u.length}${d?`, main ≈ ${Pm(d)} km/h`:""}`};H("titre").textContent=`${t.choisi.ok} gestes reconnus sur ${e}`,H("detail").innerHTML="<tr><th></th><th>Coup droit</th><th>Revers</th></tr>"+Object.keys(Ol).map(c=>`<tr><td>${{doux:"Doucement",moyen:"Moyen",fort:"Fort"}[c]}</td><td>${a("cd",c)}</td><td>${a("rv",c)}</td></tr>`).join("")+`<tr><td>Fausses frappes</td><td colspan="2">${t.choisi.faux} au repos, ${t.choisi.doubles} en trop après un geste</td></tr><tr><td>Caméra</td><td colspan="2">${t.fps} images/s analysées${on.brut?`, ${on.brut} filmées`:""}</td></tr><tr><td>Raquette vue</td><td colspan="2">${wn.erreur?"détection indisponible sur cet appareil":`${s===null?"-":s+" %"} à l'arrêt, ${r===null?"-":r+" %"} pendant les gestes rapides`}</td></tr>`;let o=[];o.push(t.choisi.ok<e/2?"Trop peu de gestes reconnus pour régler la sensibilité. Ajoute de la lumière, recule un peu et recommence.":t.seuil===i?"Ta sensibilité était déjà la bonne, je la garde.":`Sensibilité ajustée à tes gestes : ${t.avant.ok} reconnus avant, ${t.choisi.ok} maintenant.`);let l=t.detail.filter(c=>c.vu&&c.vu!==c.cote).length;l&&o.push(`${l} geste${l>1?"s":""} pris pour l'autre côté.`);for(let c in xr)o.push(t.echelle[c]?`${xr[c]} : doux et fort sont bien distingués, la puissance du jeu est réglée sur toi.`:`${xr[c]} : pas assez d'écart entre doux et fort pour régler la puissance.`);t.fps&&t.fps<24&&o.push(on.brut&&on.brut<24?"La caméra filme lentement : ajoute de la lumière.":"L’appareil est un peu lent pour analyser : essaie le S23."),Ce.buste>.28&&o.push("Tu es près de la caméra : recule d’un pas pour garder la raquette dans l’image."),r!==null&&r<50&&o.push("Pendant les gestes rapides la raquette est souvent floue : le jeu suit alors ton avant-bras."),H("mesure").hidden=!0,H("conseils").innerHTML=o.map(c=>`<li>${c}</li>`).join(""),H("copier").hidden=H("fichier").hidden=!1,H("copier").textContent="📋 Copier le résultat",Kt=se.mode,oa=!0,wn.quand=null,gs("bilan"),ms(660,.3,.4,"sine")}H("fichier").onclick=()=>{let t=URL.createObjectURL(new Blob([JSON.stringify(qx)],{type:"application/json"})),e=document.createElement("a");e.href=t,e.download=`tennis-gestes-${new Date(Ws).toISOString().slice(0,16).replace(/[T:]/g,"-")}.json`,e.click(),setTimeout(()=>URL.revokeObjectURL(t),5e3)};var xt=null,OE=()=>(Mo[se.ecartBalle]-.8)/se.depl;function BE(){gs("place"),wt="marques",H("demarre").hidden=!0,H("consigne").className="",Ws=Date.now(),xt=new ad({but:OE(),dit:Xl,evt:t=>{t==="proche"?ms(660,.1,.4,"sine"):t==="stop"?ms(990,.35,.5,"sine"):setTimeout(zE,300)}})}H("msaute").onclick=()=>xt?.passe(Fn());function kE(t){let e=t-Wl>1;H("msaute").hidden=xt.etape!=="recul",H("consigne").className=xt.etape==="pose"?"top":"",Hs(e&&xt.etape!=="pose"?"Je ne te vois plus en entier : reviens devant la caméra.":xt.texte||"Place-toi face à la caméra."),H("suivi").textContent=xt.etape==="recul"?"Aucune partie ne démarre ici. Prends du ruban adhésif.":`${Ce.pieds?"Je suis tes pieds":"Je suis tes hanches : tes pieds ne sont pas dans l’image"} · ${Math.round(on.fps)} images/s`}function zE(){if(wt!=="marques")return;let t=xt.marques,e={centre:"Centre",droite:"À droite",gauche:"À gauche","max droite":"Maximum à droite","max gauche":"Maximum à gauche"};H("revoir").hidden=!0,H("balles").innerHTML="",H("titre").textContent="Tes marques sont posées",H("detail").innerHTML="<tr><th>Marque</th><th>Distance du centre, vue par la caméra</th></tr>"+Object.entries(t).map(([n,i])=>`<tr><td>${e[n]}</td><td>${n==="centre"?"-":`${Math.round(Math.abs(i)*100)} cm`}</td></tr>`).join(""),H("conseils").innerHTML=["Commence toujours la partie sur la marque du centre.","Ne dépasse pas les marques du maximum : la caméra ne te verrait plus.","Si tu bouges l’appareil, refais les marques.",...xt.court?["La place manque pour la distance choisie : prends « Triplés » ou des balles plus proches."]:[]].map(n=>`<li>${n}</li>`).join(""),hn={v:1,appli:"tennis-tv",type:"marques",date:new Date(Ws).toISOString(),but_m:+xt.but.toFixed(2),place_m:+xt.place.toFixed(2),centre_m:+xt.ref.toFixed(2),marques_m:Object.fromEntries(Object.entries(t).map(([n,i])=>[n,+i.toFixed(2)])),suivi:Ce.pieds?"pieds":"hanches",buste:+Ce.buste.toFixed(2),metre:se.metre,mesure_cm:null},H("mesure").hidden=!(t.droite>.1),H("reel").value="",H("mdit").textContent="",H("copier").hidden=!1,H("fichier").hidden=!0,H("copier").textContent="📋 Copier le résultat",H("rejoue").textContent="Jouer",Kt=se.mode,gs("bilan"),Xl("Terminé. Tes marques sont posées.")}H("corrige").onclick=()=>{let t=+H("reel").value,e=Math.round(xt.marques.droite*100);if(!(t>=10&&t<=400)){H("mdit").textContent="Écris la distance en centimètres.";return}let n=hn.metre*t/(xt.marques.droite*100);if(hn.mesure_cm=t,n<.5||n>2){H("mdit").textContent=`La caméra a vu ${e} cm et toi ${t} : l'écart est trop grand pour être corrigé. Refais les marques.`;return}se.metre=+n.toFixed(3),ps("tennis-tv-opt",se),H("mdit").textContent=Math.abs(t-e)<=Math.max(5,e*.07)?`La caméra mesure bien : ${e} cm vus, ${t} cm réels.`:`C'est corrigé : la caméra voyait ${e} cm au lieu de ${t}. Refais « Placer mes marques » pour les remettre aux bonnes distances.`};var zl=0,GE=t=>{if(t.a==null)return"-";let e=t.a-t.de;return Math.abs(e)<.1?"sur place":`${Sr(Math.abs(e))} à ${e>0?"droite":"gauche"}`},vd=t=>t==null?"":t<.45?"trop près de la balle":t>1.15?"trop loin de la balle":"bien placé";function VE(t){let e=t.journal,n=e.length,i=e.filter(u=>u.bien).length,s=e.filter(u=>u.fini!==void 0),r={cd:"coup droit",rv:"revers",sv:"service",autre:"autre geste"},a=Rm(e,la.frappes.filter(u=>u.t>e[0]?.tc-2)),o=e.some(u=>u.montre),l=Xs(e.map(u=>u.attente)),c=(u,d)=>`<tr><td>${u}</td><td>${d}</td></tr>`,h=u=>u.cote!==u.attendu?"mauvais côté":Math.abs(u.ez)>=.7?u.ez<0?"trop en arrière":"trop en avant":vd(u.place);H("titre").textContent=`Bien placé ${i} fois sur ${n}`,H("detail").innerHTML=c("Coups droits bien placés",Vl(t.st.cd))+c("Revers bien placés",Vl(t.st.rv))+(s.length?c("Gestes terminés",`${s.filter(u=>u.fini).length} / ${s.length}`):"")+c("Temps pour te placer et frapper",l===null?"-":`${l.toFixed(1)} s`)+c("Gestes faits hors de portée",e.reduce((u,d)=>u+d.essais,0))+(o?c("Caméra et montre d'accord",`${e.filter(u=>u.montre?.cote===u.cote).length} / ${n}`)+c("Vus par la montre seule",a.length):""),H("conseils").innerHTML=`<li>${Object.entries(So).map(([u,d])=>{let p=e.filter(g=>g.nom===u);return p.length?`${d} : ${p.filter(g=>g.bien).length} / ${p.length}`:""}).filter(Boolean).join(" · ")}</li>`,H("balles").innerHTML=`<tr><th>Balle</th><th>Endroit</th><th>${o?"Caméra":"Geste"}</th>${o?"<th>Montre</th>":""}<th>Placement</th><th>Fin du geste</th></tr>`+e.map((u,d)=>`<tr><td>${d+1}</td><td>${So[u.nom]}</td><td>${r[u.cote]}</td>${o?`<td>${u.montre?r[u.montre.cote]:"rien vu"}</td>`:""}<td>${h(u)}</td><td>${u.fini===void 0?"-":u.fini?"terminé":"trop court"}</td></tr>`).join(""),hn.pose={distance:t.ecartBalle,depl:se.depl,suivi:Ce?.pieds?"pieds":"hanches",place_m:Ce?.place?+Ce.place.toFixed(2):null,balles:e.map(u=>[u.nom,u.attendu,u.cote,+u.place.toFixed(2),+u.ez.toFixed(2),u.bien?1:0,+u.vitesse.toFixed(1),u.fin??null,+u.attente.toFixed(1),u.essais,u.montre?[u.montre.cote,u.montre.rot,Math.round((u.montre.t-u.tc)*1e3)]:null]),montre_en_trop:a.map(u=>u.cote)}}async function HE(t){let e=t.journal.filter(v=>!v.rate&&!v.reglage),n=e.map(v=>v.dt),i=Xs(n),s=i===null?null:Xs(n.map(v=>Math.abs(v-i))),r=n.filter(v=>Math.abs(v)<=.07).length,a=v=>`${Math.round(Math.abs(v)*1e3)} ms ${v<0?"trop tôt":"trop tard"}`;H("titre").textContent=`${r} frappe${r>1?"s":""} au bon moment sur ${e.length}`,H("detail").innerHTML=`<tr><td>Balles lancées</td><td>${t.st.lances}</td></tr><tr><td>Touchées</td><td>${t.journal.filter(v=>!v.rate).length}</td></tr><tr><td>Timing habituel</td><td>${i===null?"-":Math.abs(i)<.03?"juste":a(i)}</td></tr><tr><td>Régularité</td><td>${s===null?"-":`± ${Math.round(s*1e3)} ms`}</td></tr><tr><td>Bien placé</td><td>${t.journal.filter(v=>vd(v.place)==="bien placé").length} / ${t.journal.filter(v=>!v.rate).length}</td></tr>`;let o=t.journal[0]?.tc-2,l=Rm(t.journal,la.frappes.filter(v=>v.t>o)),c=t.journal.some(v=>v.montre),h={cd:"coup droit",rv:"revers",sv:"service",autre:"autre geste"};if(c){let v=t.journal.filter(m=>m.montre&&!m.rate),f=v.filter(m=>m.montre.cote===m.cote).length;H("detail").innerHTML+=`<tr><td>Caméra et montre d'accord</td><td>${f} / ${v.length}</td></tr><tr><td>Vus par la caméra seule</td><td>${t.journal.filter(m=>!m.rate&&!m.montre).length}</td></tr><tr><td>Vus par la montre seule</td><td>${t.journal.filter(m=>m.rate&&m.montre).length+l.length}</td></tr>`}let u=[];e.length>=5?(Math.abs(i)>.05&&u.push(i<0?"Tu pars trop tôt : attends d’entendre le rebond avant de lancer le bras.":"Tu pars trop tard : prépare la raquette dès que le robot lance."),s>.08&&u.push("Ton moment de frappe change beaucoup : garde le même rythme, lancer, rebond, frappe."),u.length||u.push("Timing juste et régulier. Essaie une vitesse au-dessus.")):u.push("Pas assez de frappes pour juger. Refais une série."),H("conseils").innerHTML=u.map(v=>`<li>${v}</li>`).join(""),hn.robot={lieu:t.lieu,vitesse:t.vitesse,retard_utilise:t.retard,film:!!Mr.r,balles:t.journal.map(v=>[v.attendu,v.cote,v.dt==null?null:Math.round(v.dt*1e3),v.vitesse?+v.vitesse.toFixed(1):null,v.reglage||0,v.place==null?null:+v.place.toFixed(2),v.montre?[v.montre.cote,v.montre.rot,Math.round((v.montre.t-v.tc-(v.dt||0))*1e3)]:null,v.a==null?null:[+v.de.toFixed(2),+v.a.toFixed(2)]]),distance:t.ecartBalle,suivi:Ce?.pieds?"pieds":"hanches",place_m:Ce?.place?+Ce.place.toFixed(2):null,depart_m:+aa.toFixed(2),montre_en_trop:l.map(v=>v.cote),depl:t.N.gain*2};let d=Mr.t0,p=await Mr.arrete(),g=H("film");we===t&&(H("balles").innerHTML=`<tr><th>Balle</th><th>${c?"Caméra":"Geste"}</th>${c?"<th>Montre</th>":""}<th>Moment</th><th>Placement</th><th>Ton pas</th>${p?"<th>Vidéo</th>":""}</tr>`+t.journal.map((v,f)=>`<tr><td>${f+1}</td><td>${v.rate?"manquée":v.cote==="cd"?"coup droit":"revers"}</td>${c?`<td>${v.montre?h[v.montre.cote]:"rien vu"}</td>`:""}<td>${v.reglage?"réglage":v.dt==null?"-":Math.abs(v.dt)<=.07?"bon":a(v.dt)}</td><td>${vd(v.place)||"-"}</td><td>${GE(v)}</td>${p?`<td><button data-t="${(v.tc-d).toFixed(2)}">Revoir</button></td>`:""}</tr>`).join(""),p&&(H("revoir").hidden=!1,g.src&&URL.revokeObjectURL(g.src),g.src=URL.createObjectURL(p),zl=0,g.onloadedmetadata=()=>{g.duration===1/0?(g.currentTime=1e7,g.ontimeupdate=()=>{g.ontimeupdate=Wx,g.currentTime=0}):g.ontimeupdate=Wx}))}var Wx=()=>{let t=H("film");zl&&t.currentTime>=zl&&(t.pause(),zl=0)};H("balles").onclick=t=>{let e=t.target.closest("[data-t]");if(!e)return;let n=H("film"),i=+e.dataset.t;n.currentTime=Math.max(0,i-1.3),zl=i+.9,n.playbackRate=.25,n.play(),n.scrollIntoView({block:"center"})};document.querySelectorAll("[data-v]").forEach(t=>t.onclick=()=>{H("film").playbackRate=+t.dataset.v,H("film").play()});H("sauve").onclick=()=>{let t=document.createElement("a");t.href=H("film").src,t.download=`tennis-robot-${new Date(Ws).toISOString().slice(0,16).replace(/[T:]/g,"-")}.${Mr.ext}`,t.click()};function WE(t,e){if(xt.etape==="recul"||xt.etape==="centre")return i(0,"Centre",xt.etape==="centre");let n=xt.etape==="cible"?xt.cible[0]:xt.nom;i(xt.ref,"Centre",n==="centre");for(let[s,r]of xt.cibles())i(xt.ref+r,`${s[0].toUpperCase()}${s.slice(1)} ${Sr(Math.abs(r))}`,n===s);function i(s,r,a){let o=(.5-s*Ce.buste/(e.width/e.height)/(.5*se.metre))*e.width,l=/^Max/.test(r)?62:28;t.save(),t.lineWidth=a?8:3,t.strokeStyle=t.fillStyle=a?"#2fe06b":/^Max/.test(r)?"#ff5a4a":"#ffffff",t.beginPath(),t.moveTo(o,l+8),t.lineTo(o,e.height),t.stroke(),t.font="700 22px system-ui";let c=t.measureText(r).width/2+6;t.translate(Math.max(c,Math.min(e.width-c,o)),l),t.scale(-1,1),t.textAlign="center",t.shadowColor="#000",t.shadowBlur=6,t.fillText(r,0,0),t.restore()}}function $E(t){let e=H("points"),n=e.getContext("2d"),i=H("video");if(e.width!==i.videoWidth&&(e.width=i.videoWidth,e.height=i.videoHeight),n.clearRect(0,0,e.width,e.height),wt==="marques"&&xt&&Ce?.buste&&WE(n,e),!t)return;n.lineWidth=6,n.lineCap="round",n.strokeStyle="#ffd21f";let s=(f,m)=>({x:(t[f].x+t[m].x)/2,y:(t[f].y+t[m].y)/2}),r=(f,m)=>Math.min(t[f].visibility??1,t[m].visibility??1)>.4,a=se.main>0?[12,14,16]:[11,13,15],o=f=>{n.beginPath(),f.forEach((m,M)=>n[M?"lineTo":"moveTo"](m.x*e.width,m.y*e.height)),n.stroke()};o([t[0],s(11,12),s(23,24),...r(27,28)?[s(27,28)]:r(25,26)?[s(25,26)]:[]]),o(a.map(f=>t[f]));let l=se.main>0,c=t[l?16:15],h=t[l?14:13],u=Fn(),d=e.width,p=e.height,g=(Ce?.buste||0)*p,v=ey(u);if(g){let f,m,M;v?(f=v.bx-v.mx,m=v.by-v.my,M=Math.hypot(f,m)):(f=-(ki.dir?.x??0),m=-(ki.dir?.y??1),M=g*1.3);let E=Math.hypot(f,m)||1;f/=E,m/=E,M=Math.max(g*.5,Math.min(g*1.6,M));let w=c.x*d,A=c.y*p;n.save(),n.strokeStyle=v?"#2fe06b":"#ff9a2e",v||n.setLineDash([12,12]),n.beginPath(),n.moveTo(w,A),n.lineTo(w+f*M*.55,A+m*M*.55),n.stroke(),n.beginPath(),n.ellipse(w+f*M*.78,A+m*M*.78,M*.23,M*.18,Math.atan2(m,f),0,7),n.stroke(),n.restore()}n.fillStyle="#e5342c",n.beginPath(),n.arc(c.x*e.width,c.y*e.height,12,0,7),n.fill()}var Gl=H("regle"),$x=Gl.querySelectorAll(".bord"),Xx=Gl.querySelectorAll(".but");function XE(){let t=we?.dos&&!qn&&!!Ce?.place;if(Gl.hidden=!t,H("hud").classList.toggle("regle",t),!t)return;let e=se.depl,n=we.pas*.5,i=Math.max(1,kl()+.4),s=d=>Math.max(0,Math.min(100,50+d/i*50)),r=s(-Ce.place-aa),a=s(Ce.place-aa);$x[0].style.cssText=`left:0;width:${r}%`,$x[1].style.cssText=`left:${a}%;right:0`;let o=null;Xx.forEach((d,p)=>{let g=we.phase==="versJoueur"||we.phase==="posee"?we.zones?.[p]:void 0;if(d.hidden=g===void 0,d.hidden)return;let v=Math.abs(g/e-n)<.35/e;d.style.cssText=`left:${s((g-.35)/e)}%;width:${s((g+.35)/e)-s((g-.35)/e)}%`,d.classList.toggle("ok",v),we.zones.length===1&&(o=v?0:g/e-n)}),Gl.querySelector("b").style.left=s(n)+"%";let l=we.phase==="posee"?we.av-we.avVoulu:0,c=Math.abs(l)>=.7?`${l<0?"Avance":"Recule"} de ${Sr(Math.abs(l)/e)}`:"";we.zones?.length===2&&we.phase==="posee"&&[...Xx].some(d=>d.classList.contains("ok"))&&(o=0);let h=c?c+(o?` et va à ${o>0?"droite":"gauche"}`:""):o===0?"Bien placé":o?`Encore ${Sr(Math.max(.05,Math.abs(o)))} à ${o>0?"droite":"gauche"}`:Math.abs(n)<.08?"Au centre":`Tu es à ${Sr(Math.abs(n))} à ${n>0?"droite":"gauche"} du centre`,u=Gl.querySelector("span");u.textContent!==h&&(u.textContent=h)}function ty(){requestAnimationFrame(ty);let t=Fn(),e=Math.min(.1,t-kx);if(kx=t,wt==="jeu"&&we){if(!qn&&!un&&!Ce.complet&&(fd+=e,fd>2.5&&Md(!0)),!un){we.tick(t),t>=go&&(go=1e18,ms(1150,.07,.3,"sine")),t>=Hl&&(Hl=1e18,ms(520,.13,.9,"triangle",.5));let n=we.phase==="versJoueur"&&we.N.gain?we.besoin:0;H("pas").textContent=Math.abs(n)>.45?n>0?"Un pas à droite ▶":"◀ Un pas à gauche":""}XE(),t>jx&&(H("msg").textContent=""),H("fps").textContent=qn?"":`${Math.round(on.fps)} images/s`}wt==="place"&&DE(t),wt==="marques"&&kE(t),wt==="enreg"&&!document.hidden&&Bi?.tick(t),!((wt==="place"||wt==="enreg"||wt==="marques")&&t-Vx<.25)&&(Vx=t,ki.image(we,un?un.t:t,e,se.main),wt==="jeu"&&we&&Mr.image(t,we.mode==="robot"?`Balle ${we.st.lances} / ${we.balles}`:"",H("retour").textContent))}window.__tennis={amazfit:la,get mq(){return xt},raq:wn,get enr(){return Bi},get seance(){return hn},get partie(){return we},get geste(){return Ce},cam:on,opt:se};yd();gs("menu");ty();})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
