// Biblioteca de arte vectorial original (dirección artística v1). Devuelve texto SVG.
const C={verde:'#245C43',ama:'#F4C34F',rojo:'#D85C3D',crema:'#F6E8CE',azul:'#468EAD',mad:'#865638',tinta:'#2B2233',papel:'#FFFAF0'};
const U=64,V=32,Z=78;
const P=(x,y,z=0)=>[(x-y)*U,(x+y)*V-z*Z];
const f1=n=>+n.toFixed(1);
const pts=a=>a.map(p=>p.map(f1).join()).join(' ');
const hx=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const mix=(a,b,t)=>'#'+hx(a).map((v,i)=>Math.round(v+(hx(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
const lt=(c,t)=>mix(c,'#FFF3D6',t), dk=(c,t)=>mix(c,'#3A2440',t);
let defs={},LETRERO='MI COLMADITO';
const G=c=>{const i='v'+c.slice(1);defs[i]=`<linearGradient id="${i}" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0" stop-color="${lt(c,.22)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${dk(c,.24)}"/></linearGradient>`;return `url(#${i})`};
const R=c=>{const i='r'+c.slice(1);defs[i]=`<radialGradient id="${i}" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="${lt(c,.25)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${dk(c,.26)}"/></radialGradient>`;return `url(#${i})`};
const g=(id,s,t='')=>`<g ${id?`id="${id}"`:''} ${t?`transform="${t}"`:''}>${s}</g>`;
const at=(x,y,k,s,id='')=>g(id,s,`translate(${f1(x)} ${f1(y)}) scale(${k})`);
const poly=(a,f,x='')=>`<polygon points="${pts(a)}" fill="${f}" ${x}/>`;
const el=(x,y,a,b,f,k='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${k}/>`;
const rc=(x,y,w,h,r,f,k='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${k}/>`;
const pa=(d,f,k='')=>`<path d="${d}" fill="${f}" ${k}/>`;
const st=(d,c,w,k='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${k}/>`;
const T=(x,y,s,t,o={})=>`<text x="${x}" y="${y}" font-family="Nunito, 'Segoe UI', sans-serif" font-size="${s}" font-weight="${o.w||600}" fill="${o.f||C.tinta}" text-anchor="${o.a||'start'}" ${o.k||''}>${t}</text>`;
const face=(a,c)=>poly(a,c,`stroke="${c}" stroke-width="2" stroke-linejoin="round"`);
function box(x,y,z,w,d,h,c,o={}){return face([P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)],o.r||dk(c,.24))+face([P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)],o.l||c)+face([P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)],o.t||lt(c,.35))}
const mtx=(a,p,s)=>`<g transform="matrix(${a} ${f1(p[0])} ${f1(p[1])})">${s}</g>`;
const fy=(Y,x0,zt,s)=>mtx('.64 .32 0 .78',P(x0,Y,zt),s);   // cara +y, unidades cm
const fx=(X,y1,zt,s)=>mtx('.64 -.32 0 .78',P(X,y1,zt),s);  // cara +x
const ft=(z,x0,y0,s)=>mtx('.64 .32 -.64 .32',P(x0,y0,z),s); // plano superior
const sh=(x,y,w,d,o=.16)=>poly([P(x,y),P(x+w,y),P(x+w,y+d),P(x,y+d)],'#3A2440',`opacity="${o}"`);

/* ---------- productos: base en (0,0), ~100 de alto ---------- */
const lab=(y,w,h,c)=>pa(`M${-w} ${y} Q0 ${y+w*.35} ${w} ${y} V${y+h} Q0 ${y+h+w*.35} ${-w} ${y+h}Z`,c);
function sack(c,fill,dot,mark){let d='';for(let i=0;i<26;i++){const a=i*2.4,r=Math.sqrt(i/26);d+=el(f1(Math.cos(a)*r*24),f1(-66-(1-r)*9+Math.sin(a)*r*9),2.8,1.8,i%3?dot:lt(dot,.4))}
 return pa('M-32 -62 C-42 -30 -40 -6 -32 -2 Q0 14 32 -2 C40 -6 42 -30 32 -62Z',G(c))+mark+el(0,-63,34,14,lt(c,.35))+el(0,-65,29,11,fill)+pa('M-28 -66 Q0 -92 28 -66 Q0 -52 -28 -66Z',fill)+d}
function bottle(liq,cap,lb,o={}){const w=o.w||17;return pa(`M${-w} -4 Q0 ${w*.45} ${w} -4 V-52 C${w} -68 7 -70 7 -82 H-7 C-7 -70 ${-w} -68 ${-w} -52Z`,G(liq))+lab(-42,w,20,lb)+(o.m||'')+rc(-8.5,-93,17,12,3,G(cap))+el(0,-93,8.5,3.5,lt(cap,.4))+st(`M${-w+5} -12 V-54`,'#ffffff',3,'opacity=".45"')}
function ibox(w,d,h,c,l='',r=''){ // caja iso centrada, px
 const a=[-(w+d)/2+ (w+d)/2,0];const k=.5,W=w,D=d;const L=[-D,-(W)*k+ (W-0)*0],B=[0,0];
 const p0=[W-D-(W-D)/2,0];const cx=(W-D)/2;const F=[-cx,0],Rr=[W-cx,-W*k],Ll=[-D-cx,-D*k],Bk=[W-D-cx,-(W+D)*k];const up=q=>[q[0],q[1]-h];
 return face([F,Rr,up(Rr),up(F)],dk(c,.24))+face([Ll,F,up(F),up(Ll)],c)+face([up(Ll),up(F),up(Rr),up(Bk)],lt(c,.35))+(l?`<g transform="matrix(1 .5 0 1 ${Ll[0]} ${Ll[1]-h})">${l}</g>`:'')+(r?`<g transform="matrix(1 -.5 0 1 ${F[0]} ${F[1]-h})">${r}</g>`:'')}
const PR={
arroz:()=>sack('#E9DCC0','#FFFDF4','#F1E9D4',el(0,-26,17,15,C.verde)+pa('M-7 -18 Q-6 -34 0 -38 Q6 -34 7 -18 Q0 -22 -7 -18Z','#FFF6DC')),
habichuelas:()=>sack('#C99A62','#8E3230','#A8413A',el(0,-26,17,15,C.crema)+pa('M-9 -28 C-9 -38 9 -38 9 -28 C9 -18 3 -20 0 -24 C-3 -20 -9 -18 -9 -28Z','#8E3230')),
azucar:()=>sack('#F0E3CF','#D9A765','#C48C48',rc(-15,-40,30,26,6,C.azul)+rc(-8,-33,12,12,2,'#fff')+rc(-1,-29,10,10,2,'#E8F3F6')),
huevo:()=>{let e='';for(let r=0;r<3;r++)for(let c=0;c<4;c++){const x=(c-r)*13-6,y=(c+r)*6.5-46;e+=pa(`M${x-8} ${y} C${x-8} ${y-17} ${x+8} ${y-17} ${x+8} ${y} C${x+8} ${y+8} ${x-8} ${y+8} ${x-8} ${y}Z`,R((r+c)%3?'#EBC7A0':'#F8EBD8'))}return ibox(62,48,14,'#9C8F86')+g('',e,'translate(0 3)')},
aceite:()=>bottle('#EDB52E','#D85C3D','#FFF6DC',{w:19,m:pa('M-6 -26 Q0 -44 6 -26 Q0 -18 -6 -26Z','#E09A1E')}),
salami:()=>pa('M-38 -34 L20 -5 C36 0 44 -30 28 -38 L-28 -66 C-48 -72 -54 -42 -38 -34Z',G('#A63A33'))+el(-38,-50,13,17,'#D9776A','transform="rotate(-20 -38 -50)"')+[[-42,-56],[-34,-52],[-40,-45],[-33,-42],[-44,-49]].map(p=>el(p[0],p[1],2.3,2.3,'#F8DCCB')).join('')+pa('M-8 -57 L14 -46 C18 -34 14 -20 8 -11 L-14 -22 C-8 -32 -5 -46 -8 -57Z','#F6E8CE')+st('M2 -42 L6 -40 M-1 -32 L5 -29',C.rojo,3)+el(33,-23,4,5,'#6E2824'),
platano:()=>[[-14,6],[0,0],[14,-5]].map((p,i)=>pa('M-34 -52 C-30 -18 0 -2 30 -10 C34 -12 33 -17 29 -18 C6 -18 -12 -34 -20 -60 C-24 -68 -35 -64 -34 -52Z',G(['#5F8F35','#74A53F','#8AB84C'][i]),`transform="translate(${p[0]} ${p[1]-4})"`)+st('M-25 -50 C-18 -30 2 -16 24 -14','#4B7429',1.6,`opacity=".6" transform="translate(${p[0]} ${p[1]-4})"`)).join('')+pa('M-44 -52 Q-26 -76 -2 -68 L-6 -60 Q-24 -64 -36 -50Z','#5A4326'),
refresco:()=>bottle('#D9482F','#F4C34F','#F4C34F',{w:15,m:pa('M-8 -31 L8 -35 L4 -28 L10 -27 L-6 -18 L-2 -26Z','#fff')}),
pan:()=>[[-12,-14],[10,-2]].map(p=>g('',el(0,-12,34,14,R('#D9964A'),'transform="rotate(20 0 -12)"')+st('M-16 -23 Q-10 -16 -14 -9 M-3 -20 Q3 -12 -1 -5 M10 -15 Q16 -7 12 0','#F7DDA6',4),`translate(${p[0]} ${p[1]})`)).join(''),
leche:()=>ibox(34,34,58,'#F4F7F5',rc(0,26,34,32,0,C.azul)+pa('M8 48 Q8 34 17 34 Q26 34 26 48Z','#fff'),rc(0,26,34,32,0,'#377490'))+poly([[-34,-75],[0,-58],[0,-80],[-17,-94]],'#fff')+poly([[0,-58],[34,-75],[17,-101],[0,-80]],'#CDD9DA')+poly([[-17,-94],[17,-101],[17,-107],[-17,-100]],'#E8EFEE'),
papitas:()=>pa('M-28 -82 Q0 -76 28 -82 C22 -56 34 -28 26 -2 Q0 6 -26 -2 C-34 -28 -22 -56 -28 -82Z',G('#F2B233'))+pa('M-28 -88 Q0 -80 28 -88 V-78 Q0 -70 -28 -78Z',C.rojo)+el(0,-38,19,19,'#D8482F')+[[-6,-42,-20],[7,-38,25],[-1,-30,0]].map(p=>el(p[0],p[1],9,6,'#FBDD8B',`transform="rotate(${p[2]} ${p[0]} ${p[1]})"`)).join('')+st('M-19 -66 C-23 -40 -24 -24 -20 -10','#fff',3,'opacity=".4"'),
cafe:()=>ibox(34,24,56,'#5B3524',rc(0,14,24,26,0,C.ama)+el(12,27,7,9,'#5B3524'),rc(0,14,34,26,0,'#D6A53B'))+poly([[-22,-70],[2,-58],[36,-75],[12,-86]],'#7A4C35')+st('M-8 -73 L22 -73','#F6E8CE',3),
agua:()=>bottle('#A9D8E6','#468EAD','#FFFFFF',{w:15,m:st('M-9 -28 Q-4 -34 0 -28 T9 -28','#468EAD',3.5)}),
espaguetis:()=>g('',rc(-14,-92,28,90,5,G('#F1C861'))+[-8,-3,2,7].map(x=>st(`M${x} -86 V-8`,'#D9A23A',1.6)).join('')+rc(-14,-66,28,38,0,C.rojo)+el(0,-47,9,9,'#FFF6DC')+st('M-5 -48 Q0 -54 5 -48 M-5 -44 Q0 -50 5 -44','#D9A23A',2),'rotate(8)'),
jabon:()=>ibox(56,30,24,'#E9BE4A',rc(6,7,18,10,2,'#FFF1C4'),rc(10,6,36,12,3,C.verde))+st('M-6 -45 L20 -58','#C99A2C',3)};
const NOM={arroz:['Arroz','libra','35'],habichuelas:['Habichuelas','libra','60'],huevo:['Huevo','unidad','10'],aceite:['Aceite pequeño','botella','65'],salami:['Salami','paquete','100'],platano:['Plátano','unidad','25'],refresco:['Refresco','unidad','30'],pan:['Pan','unidad','8'],leche:['Leche','envase','70'],papitas:['Papitas','funda','25'],cafe:['Café pequeño','paquete','55'],agua:['Agua','botella','15'],azucar:['Azúcar','libra','35'],espaguetis:['Espaguetis','paquete','45'],jabon:['Jabón','unidad','45']};
const pr=(n,x,y,z,k=.34)=>{const p=P(x,y,z);return at(p[0],p[1],k,PR[n]())};

/* ---------- mobiliario ---------- */
function shelf(x,y,w,rows,c=C.mad,nm='Estante'){const d=.45,gp=.56;let s=box(x,y,0,w,.05,rows.length*gp+.1,dk(c,.18));rows.forEach((r,i)=>{s+=box(x,y+.05,i*gp,w,d,.07,c);r.forEach((n,j)=>{if(n)s+=pr(n,x+(j+.5)*w/r.length,y+.32,i*gp+.07,.36)})});
 s+=box(x+w-.05,y,0,.07,d+.05,rows.length*gp+.12,c)+box(x-.02,y+d,0,.06,.05,rows.length*gp+.12,lt(c,.12));return g(nm,s)}
const fridge1=(y=.9)=>g('Nevera_nivel1',sh(0,y,1,.95)+box(0,y,.06,.75,.88,1.72,'#D6E0DA')+fx(.75,y+.88,1.78,rc(3,4,82,48,5,'#BECBC6')+rc(3,56,82,112,5,'#C6D2CD')+rc(9,16,5,26,2,'#7D8B88')+rc(9,66,5,40,2,'#7D8B88')+pa('M60 168 Q64 150 84 146 V168Z','#B0704A','opacity=".8"')+pa('M3 40 Q14 44 12 52 H3Z','#B0704A','opacity=".7"')+rc(38,14,22,20,2,C.ama)+rc(48,72,16,22,1,'#fff')+rc(34,78,12,12,6,C.rojo)));
const fridge2=(y=.9)=>g('Nevera_nivel2',sh(0,y,1.05,1.35)+box(0,y,.06,.8,1.3,2,C.azul)+fx(.8,y+1.3,2.06,rc(4,4,122,24,4,C.ama)+T(65,22,17,'BIEN FRÍA',{a:'middle',w:900,f:C.verde})+rc(6,34,56,150,4,'#DFF4F7')+rc(68,34,56,150,4,'#DFF4F7')+[82,130,178].map((yy,r)=>[16,34,51,78,96,113].map((x,i)=>at(x,yy,.42,PR[['refresco','agua','leche'][(r+(i>2?1:0))%3]]())).join('')+rc(6,yy,56,3,0,'#8FB9C6')+rc(68,yy,56,3,0,'#8FB9C6')).join('')+pa('M10 38 H26 L10 90Z','#fff','opacity=".5"')+pa('M72 38 H88 L72 90Z','#fff','opacity=".5"')+rc(57,90,4,34,2,'#F6E8CE')+rc(69,90,4,34,2,'#F6E8CE')));
const inversor=(x=0,y=0)=>g('Inversor',sh(x,y,1.2,.6)+box(x,y,0,1.05,.5,.1,C.mad)+[0,.35,.7].map(i=>box(x+i,y+.08,.1,.3,.36,.34,'#3F4A55')+fy(y+.44,x+i,.44,rc(5,12,20,12,2,C.ama)+rc(7,3,5,4,1,C.rojo)+rc(18,3,5,4,1,'#222'))).join('')+box(x+.18,y+.05,.52,.68,.3,.52,C.verde)+fy(y+.35,x+.18,1.04,rc(8,8,52,20,3,'#CFF0C0')+pa('M36 10 L28 19 H34 L31 26 L41 16 H35Z',C.verde)+el(16,38,4,4,'#8DE06A')+el(30,38,4,4,C.ama)+[44,50,56].map(q=>rc(q,34,3,12,1,'#163D2C')).join(''))+st(`M${P(x+.3,y+.42,.5)} Q${P(x+.2,y+.6,.5)} ${P(x+.2,y+.42,.42)}`,C.rojo,3));
const crate=(x,y,z,c,b)=>box(x,y,z,.45,.38,.28,c)+fy(y+.38,x,z+.28,rc(4,6,37,6,2,dk(c,.35))+rc(4,16,37,6,2,dk(c,.35)))+(b?[0,1,2].map(i=>pr(b,x+.1+i*.13,y+.2,z+.2,.26)).join(''):'');
const register=(x,y,z)=>g('Caja_manual',box(x,y,z,.55,.45,.16,'#A8472F')+fy(y+.45,x,z+.16,rc(20,5,14,4,2,C.ama))+box(x+.05,y+.05,z+.16,.45,.3,.2,C.rojo)+[0,1,2].map(i=>[0,1].map(j=>{const p=P(x+.13+i*.13,y+.13+j*.12,z+.37);return el(f1(p[0]),f1(p[1]),4,2.4,C.crema)}).join('')).join('')+box(x+.1,y+.02,z+.36,.35,.1,.2,C.rojo)+fy(y+.12,x+.1,z+.56,rc(4,4,27,12,2,'#FFF6DC')+T(17.5,14,10,'165',{a:'middle',w:800})));
const balanza=(x,y,z)=>{const p=P(x+.2,y+.2,z+.52);return g('Balanza',box(x,y,z,.4,.4,.1,C.azul)+box(x+.12,y+.12,z+.1,.16,.16,.34,C.azul)+fy(y+.28,x+.04,z+.46,el(16,18,15,15,'#FFFAF0','stroke="#2D6E88" stroke-width="3"')+st('M16 18 L22 9',C.rojo,2.5))+el(f1(p[0]),f1(p[1]),27,12,'#8FA3AB')+el(f1(p[0]),f1(p[1]-3),27,12,'#D8E3E6')+el(f1(p[0]),f1(p[1]-1),21,8,'#B7C6CC'))};
const libreta=(x,y,z)=>g('Libreta_fiado',box(x,y,z,.3,.36,.05,'#2F5F8F')+ft(z+.05,x,y,rc(4,5,22,14,1,C.crema)+rc(7,9,16,2,0,C.rojo)));
function counter(x,y,w){let s=sh(x,y,w+.3,.75)+box(x,y,0,w,.6,.92,C.mad)+box(x-.06,y-.05,.92,w+.12,.72,.08,'#B07A4C');let pl='';for(let i=0;i*50<w*100-20;i++)pl+=rc(6+i*50,10,42,74,3,i%2?'#9A6643':'#93603F');return g('Mostrador',s+fy(y+.6,x,.92,pl+rc(w*50+w*12-62,18,124,52,6,C.crema)+T(w*62,40,14.5,'FÍO CON GUSTO',{a:'middle',w:900,f:C.verde})+T(w*62,58,13,'…mañana',{a:'middle',w:800,f:'#B8432A'})))}

/* ---------- personajes: pies en (0,0), ~150 de alto ---------- */
function cara(c,q,ex){const d=q?6:0,sk=c.skin,ln=dk(sk,.72);let s='';
 const e1=-9+d*1.1,e2=9+d*.75,y=-110;
 if(ex==='impaciente')s+=st(`M${e1-5} ${y-9.5} L${e1+4} ${y-8} M${e2-4} ${y-8} L${e2+5} ${y-9.5}`,c.brow||ln,2.6);
 else if(ex==='sorpresa')s+=st(`M${e1-4} ${y-12} Q${e1} ${y-16} ${e1+4} ${y-12} M${e2-4} ${y-12} Q${e2} ${y-16} ${e2+4} ${y-12}`,c.brow||ln,2.6);
 else s+=st(`M${e1-4} ${y-9} Q${e1} ${y-12} ${e1+4} ${y-9} M${e2-4} ${y-9} Q${e2} ${y-12} ${e2+4} ${y-9}`,c.brow||ln,2.6);
 if(ex==='feliz')s+=st(`M${e1-4} ${y+1} Q${e1} ${y-5} ${e1+4} ${y+1} M${e2-4} ${y+1} Q${e2} ${y-5} ${e2+4} ${y+1}`,ln,2.6);
 else{const r=ex==='sorpresa'?5:4.2;s+=[e1,e2].map(x=>el(x,y,3.4,r,'#2B1B22')+el(x-1,y-1.6,1.2,1.4,'#fff')).join('');if(ex==='impaciente')s+=[e1,e2].map(x=>pa(`M${x-5} ${y-5} H${x+5} V${y-1.5} H${x-5}Z`,sk)).join('')}
 s+=pa(`M${d-3} ${y+7} Q${d+1} ${y+2} ${d+4} ${y+7} Q${d+1} ${y+10} ${d-3} ${y+7}Z`,dk(sk,.22));
 s+=el(e1-4,y+8,4,2.6,'#E0604A','opacity=".28"')+el(e2+4,y+8,4,2.6,'#E0604A','opacity=".28"');
 if(c.big)s+=pa(`M${d-9} ${y+12} Q${d} ${y+6} ${d+9} ${y+12} Q${d} ${y+14} ${d-9} ${y+12}Z`,c.big);
 const my=y+14;
 s+=ex==='feliz'?pa(`M${d-7} ${my} Q${d} ${my+2} ${d+7} ${my} Q${d} ${my+11} ${d-7} ${my}Z`,'#7A2630')+pa(`M${d-5.5} ${my+.8} Q${d} ${my+2.4} ${d+5.5} ${my+.8} L${d+4} ${my+3} H${d-4}Z`,'#fff'):ex==='impaciente'?st(`M${d-5} ${my+3} Q${d-1} ${my-1} ${d+6} ${my+2}`,ln,2.4):ex==='sorpresa'?el(d,my+2,3.4,4.4,'#7A2630'):st(`M${d-5} ${my} Q${d} ${my+4} ${d+5} ${my}`,ln,2.4);
 if(c.barba)s+=pa(`M${d-15} ${my-1} Q${d-11} ${my+12} ${d} ${my+12} Q${d+11} ${my+12} ${d+14} ${my-1} Q${d+8} ${my+8} ${d} ${my+8} Q${d-8} ${my+8} ${d-15} ${my-1}Z`,c.hc);
 if(c.lentes)s+=`<g fill="none" stroke="#7A3B52" stroke-width="2"><circle cx="${e1}" cy="${y}" r="7.5"/><circle cx="${e2}" cy="${y}" r="7.5"/><path d="M${e1+7.5} ${y} H${e2-7.5}"/></g>`;
 return s}
function pelo(c,q){const h=c.hc,d=q?3:0,top=(k=0)=>pa(`M-26 -106 C-32 ${-150-k} 32 ${-150-k} 26 -106 C24 -118 ${14+d} -127 ${2+d} -127 C${-12+d} -127 -22 -120 -26 -106Z`,G(h));let b='',f='';
 if(c.pelo==='mono'){b=el(-4,-141,13,11,R(h));f=top()+st('M-16 -122 Q-4 -132 10 -128',lt(h,.4),2)}
 if(c.pelo==='gorra'){b=pa('M-25 -108 Q-27 -96 -21 -94 L-19 -112Z M25 -108 Q27 -96 21 -94 L19 -112Z',h);f=pa('M-27 -116 C-28 -146 28 -146 27 -116 Q0 -124 -27 -116Z',G(c.gorra))+(q?pa('M2 -121 Q30 -124 42 -113 Q26 -112 4 -115Z',dk(c.gorra,.25)):pa('M-24 -121 Q0 -131 24 -121 Q16 -115 0 -115 Q-16 -115 -24 -121Z',dk(c.gorra,.25)))+el(d,-131,6,6,C.crema)}
 if(c.pelo==='rizos'){for(const p of [[-24,-122,15],[24,-122,15],[-14,-140,15],[14,-140,15],[0,-145,14],[-29,-106,11],[29,-106,11]])b+=el(p[0],p[1],p[2],p[2],R(h));f=top(-4)+st('M-24 -122 Q0 -138 24 -122',C.ama,5)}
 if(c.pelo==='fade'){f=pa(`M-25 -112 C-27 -144 27 -144 25 -112 L21 -119 Q${d} -127 -21 -119Z`,G(h))}
 if(c.pelo==='rolos'){b=pa('M-27 -112 C-34 -86 -26 -80 -20 -82 L-18 -110Z M27 -112 C34 -86 26 -80 20 -82 L18 -110Z',h);f=top()+[-15,0,15].map((x,i)=>g('',rc(-7,-7,14,13,5,G('#E88BA5'))+st('M-3 -5 V4 M2 -5 V4','#C65F80',1.5),`translate(${x+d} ${-128-(i===1?5:0)}) rotate(${(i-1)*18})`)).join('')+pa('M-28 -112 C-31 -148 31 -148 28 -112 L25 -118 C20 -138 -20 -138 -25 -118Z',G('#7B5AA6'))}
 if(c.pelo==='trenzas'){b=[-1,1].map(k=>st(`M${k*22} -112 Q${k*32} -96 ${k*25} -78`,h,9)+el(k*25,-76,4.5,4.5,C.ama)).join('');f=top()+st('M-14 -138 Q-12 -128 -16 -120 M0 -141 V-128 M14 -138 Q12 -128 16 -120',lt(h,.22),1.6)}
 return[b,f]}
function ch(c,o={}){const q=o.v!=='f',ex=o.ex||'normal',w=(c.w||1)*(q?.92:1),tw=17*w,by=c.panza||0,ps=o.pose||'idle',sk=c.skin,k=c.k||1;let s='';const [hb,hf]=pelo(c,q);
 s+=el(0,1,26*w,8,'#3A2440','opacity=".2"')+hb;
 const leg=(x,a)=>g('',c.falda?st(`M${x} -34 V-7`,sk,8)+pa(`M${x-5} -7 H${x+5} L${x+9} 0 Q${x+2} 3 ${x-6} 0Z`,c.zap||'#6B3E2E'):st(`M${x} -40 V-8`,c.pant,12.5)+pa(`M${x-6} -8 H${x+6} L${x+11} 0 Q${x+2} 4 ${x-7} 0Z`,c.zap||'#4A3440'),a?`rotate(${a} ${x} -38)`:'');
 s+=ps==='anda'?leg(-6,20)+leg(6,-22):leg(-7,0)+leg(7,0);
 const arm=(a,b,e,h=1)=>st(`M${a} Q${b} ${e}`,sk,8)+st(`M${a} L${(a[0]+b[0]*2)/3} ${(a[1]+b[1]*2)/3}`,dk(c.top,h?.0:.2),11)+el(e[0],e[1],5,5,sk);
 s+=arm([-tw+2,-78],[-tw-10-by*.5,-60],ps==='cruza'?[2,-58]:[-tw-6-by*.5,-42]);
 s+=c.falda?pa(`M${-tw} -84 Q0 -92 ${tw} -84 L${tw+2} -56 L${tw+11} -26 Q0 -18 ${-tw-11} -26 L${-tw-2} -56Z`,G(c.top)):pa(`M${-tw} -84 Q0 -92 ${tw} -84 C${tw+3+by} -66 ${tw+3+by} -50 ${tw+1} -38 Q0 -32 ${-tw-1} -38 C${-tw-3-by} -50 ${-tw-3-by} -66 ${-tw} -84Z`,G(c.top));
 s+=(c.ropa?c.ropa(tw,by,q?4:0):'');
 const eR=[tw-2,-78];s+=ps==='paga'?arm(eR,[tw+8,-56],[tw+22,-66])+g('',rc(-10,-6,22,12,2,'#8CB98A')+el(1,0,4,4,'#F6E8CE'),`translate(${tw+27} -72) rotate(-14)`):ps==='saluda'?arm(eR,[tw+18,-72],[tw+16,-98]):ps==='cruza'?arm(eR,[tw+9,-58],[-2,-60]):arm(eR,[tw+9+by*.5,-60],[tw+6+by*.5,-42]);
 s+=(o.lleva||c.lleva||'');
 s+=st('M0 -90 V-82',dk(sk,.2),12)+(q?el(-23,-108,5,7,dk(sk,.12)):el(-25,-108,5,7,sk)+el(25,-108,5,7,dk(sk,.15)))+pa('M-25 -112 C-25 -142 25 -142 25 -112 C25 -92 13 -84 0 -84 C-13 -84 -25 -92 -25 -112Z',R(sk))+(c.aro?el(q?-23:-26,-98,2.6,3.4,C.ama)+(q?'':el(26,-98,2.6,3.4,C.ama)):'')+cara(c,q,ex)+hf;
 return g('',s,k!==1?`scale(${k})`:'')}
const flor=(tw)=>[[-10,-72],[6,-64],[-4,-50],[11,-44],[-14,-38],[2,-32]].map(p=>el(p[0],p[1],3.6,3.6,'#FFE3A0')+el(p[0],p[1],1.5,1.5,C.rojo)).join('');
const delantal=(tw,by,d)=>pa(`M${-10+d} -80 H${10+d} V-64 H${tw} L${tw} -34 Q0 -28 ${-tw} -34 L${-tw} -64 H${-10+d}Z`,G(C.verde))+st(`M${-10+d} -80 L-9 -88 M${10+d} -80 L9 -88`,C.verde,3)+rc(-9+d,-54,18,12,3,dk(C.verde,.25))+pa(`M${-6+d} -73 Q${d} -66 ${7+d} -72 Q${d} -62 ${-6+d} -73Z`,C.ama);
const PJ={
duena:{n:'Dueña (opción 1)',skin:'#A56A45',hc:'#33211F',pelo:'trenzas',top:'#F4C34F',pant:'#3F6079',ropa:delantal,aro:1},
dueno:{n:'Dueño (opción 2)',skin:'#7C4A31',hc:'#241A1C',pelo:'fade',top:'#F6E8CE',pant:'#3F6079',w:1.1,ropa:delantal,barba:1},
milagros:{n:'Doña Milagros',skin:'#B97C55',hc:'#B9B3B8',brow:'#8C8389',pelo:'mono',top:'#8E4B78',falda:1,w:1.14,k:.93,lentes:1,aro:1,ropa:flor,lleva:g('',pa('M-9 0 H9 L7 16 H-7Z','#E7C08A')+st('M-6 0 Q0 -14 6 0','#865638',2.5),'translate(-28 -42)')},
ramon:{n:'Don Ramón',skin:'#8A5437',hc:'#6E6668',pelo:'gorra',gorra:'#2F5F8F',top:'#FBF3E2',pant:'#55606B',w:1.18,panza:8,big:'#6E6668',ropa:(t,b,d)=>st(`M${-9+d} -86 L${-9+d} -36 M${3+d} -86 V-35 M${14+d} -84 V-36 M-19 -80 V-38`,'#C9D4DC',1.6)+T(5+d,-54,20,'23',{a:'middle',w:900,f:C.rojo})},
camila:{n:'Camila',skin:'#C98F64',hc:'#3B2520',pelo:'rizos',top:'#9CC5DC',pant:'#C2A571',k:.84,w:.92,ropa:(t,b,d)=>pa(`M${d-7} -88 L${d} -78 L${d+7} -88Z`,'#fff')+st(`M-12 -84 V-46 M12 -84 V-46`,C.rojo,5)},
jose:{n:'El vecino José',skin:'#BC8860',hc:'#33241F',pelo:'fade',top:'#D85C3D',pant:'#6F7F5C',zap:'#2B2233',k:1.06,w:.96,barba:1,ropa:(t,b,d)=>pa(`M-17 -62 Q0 -56 18 -62 V-54 Q0 -48 -17 -54Z`,C.crema)},
maritza:{n:'Maritza',skin:'#7A4A33',hc:'#2E1D1B',pelo:'rolos',top:'#2F9C95',pant:'#4B4E7A',w:1.06,aro:1,lleva:g('',pa('M-11 0 H11 L13 24 H-13Z','#F4C34F')+st('M-7 0 Q0 -16 7 0','#C98F2C',3)+st('M-8 9 H8 M-8 16 H8','#D85C3D',2.5),'translate(-26 -42)')},
victor:{n:'Víctor',skin:'#A8714C',hc:'#2C2022',pelo:'gorra',gorra:'#E08A2E',top:'#468EAD',pant:'#3B4252',w:1.08,k:1.03,ropa:(t,b,d)=>pa(`M${d-8} -88 L${d} -76 L${d+8} -88Z`,'#F6E8CE')+rc(5+d,-70,11,8,1.5,C.crema),lleva:g('',ibox(30,24,22,'#C69660',rc(2,8,20,5,0,'#E8CFA2')),'translate(4 -34)')}};
const pj=(n,x,y,o={},k=.86)=>{const p=P(x,y);return at(p[0],p[1],k,o.m?g('',ch(PJ[n],o),'scale(-1 1)'):ch(PJ[n],o),n)};

/* ---------- escena ---------- */
function calado(n,m){let s='';for(let i=0;i<n;i++)for(let j=0;j<m;j++)s+=rc(i*22,j*20,20,18,2,'#E7DCC4')+el(i*22+10,j*20+9,6,5.5,'#4C6A68');return s}
function interior(o={}){const z=o.pz||pr;const w1='#93CDBB',w2='#79B5A5';let s='';
 s+=g('Aceras_y_calle',(o.solo?'':poly([P(-9,6.9),P(16,6.9),P(16,9.6),P(-9,9.6)],'#6D6A75')+poly([P(-9,8.2),P(16,8.2),P(16,8.28),P(-9,8.28)],'#E8D9A8','opacity=".5"'))+(o.solo?box(-.3,-.3,-.35,6.9,7.3,.3,'#B9AD9C'):box(-9,5.1,-.12,25,1.8,.1,'#C9BDA9'))+(o.solo?[0,1,2,3,4,5]:[-3,-2,-1,0,1,2,3,4,5]).map(x=>poly([P(x+.5,5.15),P(x+.53,5.15),P(x+.53,6.9),P(x+.5,6.9)],'#A89C8A','opacity=".7"')).join(''));
 let fl=poly([P(0,0),P(6,0),P(6,5),P(0,5)],'#EAD7B4');for(let i=0;i<12;i++)for(let j=0;j<10;j++){const x=i/2,y=j/2;if((i+j)%2)fl+=poly([P(x,y),P(x+.5,y),P(x+.5,y+.5),P(x,y+.5)],'#DDB98C');else fl+=poly([P(x+.25,y+.1),P(x+.4,y+.25),P(x+.25,y+.4),P(x+.1,y+.25)],'#C9805D','opacity=".75"')}
 s+=g('Piso_mosaico',fl+poly([P(2.1,5),P(3.9,5),P(4.8,3.3),P(3,3.3)],'#FFE9A8','opacity=".38"'));
 s+=g('Pared_fondo',poly([P(0,0),P(6,0),P(6,0,2.9),P(0,0,2.9)],w1)+poly([P(0,0),P(6,0),P(6,0,.9),P(0,0,.9)],'#3B7A5E')+poly([P(0,0,.9),P(6,0,.9),P(6,0,.96),P(0,0,.96)],C.ama)+box(-.15,-.15,2.9,6.15,.15,.08,'#E9DCC0')+fy(0,4.35,2.72,calado(6,2))+(o.inv?'':'')+fy(0,4.5,2.1,rc(0,0,76,40,4,C.crema,'stroke="#865638" stroke-width="3"')+T(38,17,11.5,'HOY NO FÍO',{a:'middle',w:900,f:'#B8432A'})+T(38,32,11.5,'mañana sí',{a:'middle',w:800,f:C.verde})));
 s+=g('Pared_izquierda',poly([P(0,0),P(0,5),P(0,5,2.9),P(0,0,2.9)],w2)+poly([P(0,0),P(0,5),P(0,5,.9),P(0,0,.9)],'#2F664E')+poly([P(0,0,.9),P(0,5,.9),P(0,5,.96),P(0,0,.96)],'#D9A93F')+box(-.15,-.15,2.9,.15,5.15,.08,'#E9DCC0')+fx(0,4.6,2.45,rc(-5,-5,120,100,3,'#E9DCC0')+rc(0,0,110,90,0,o.noche?'#2A3358':'#BFE4EA')+Array.from({length:9},(_,i)=>rc(0,i*10+1,110,6.5,1,'#F8F2E2')).join('')+rc(53,0,4,90,0,'#E9DCC0'))+fx(0,2.95,2.2,rc(0,0,40,50,2,'#fff')+rc(0,0,40,22,2,C.rojo)+el(20,11,7,7,C.ama)+[0,1,2,3].map(i=>[0,1,2].map(j=>rc(5+i*8,27+j*7,5,4,1,i==2&&j==1?C.rojo:'#C9BDA9')).join('')).join('')));
 s+=o.estante?o.estante():shelf(.95,.02,3.1,[['jabon','jabon','jabon','aceite','aceite','aceite','aceite'],['cafe','cafe','cafe','espaguetis','espaguetis','espaguetis','leche'],['papitas','papitas','papitas','papitas','salami','salami','salami'],['aceite','aceite','cafe','cafe','jabon','jabon','espaguetis']]);
 s+=o.nevera?o.nevera():o.n2?fridge2(.85):fridge1(1);
 s+=g('Refrescos',crate(.08,2.2,0,C.rojo)+crate(.08,2.2,.3,C.ama,o.sinref?'':'refresco'));
 if(o.est2)s+=o.estante2?o.estante2():'';s+=g('Almacen',sh(4.3,.15,1.6,1.25)+box(4.35,.15,0,1.55,1.1,.1,C.mad)+box(4.4,.2,.1,.65,.5,.5,'#C69660')+fy(.7,4.4,.6,rc(6,18,53,8,0,'#E8CFA2'))+box(4.45,.22,.6,.55,.42,.38,'#B98650')+z('platano',4.72,.45,.98,.5)+z('arroz',5.5,.5,.1,.62)+z('habichuelas',5.05,.98,.1,.58)+z('azucar',5.62,1.02,.1,.58),o.est2?'translate(-70 45)':'');
 if(o.inv)s+=inversor(.05,3.6);
 const h=P(4.35,.1,1.5);
 if(o.noche)s+=g('Bombillo',st(`M${P(2.8,2.2,3.3)} L${P(2.8,2.2,2.75)}`,'#4A3440',2)+el(P(2.8,2.2,2.7)[0],P(2.8,2.2,2.7)[1],7,8,o.noche?'#FFF0B0':'#FFF8DC')+(o.noche?el(P(2.8,2.2,2.7)[0],P(2.8,2.2,2.7)[1],60,60,'#FFE08A','opacity=".16"'):''));
 if(!o.vacio)s+=o.dep?'<g id="dep"></g>':pj(o.av||'duena',2.75,2.1,{ex:'feliz',m:1});
 s+=counter(1,2.7,3.9)+register(3.95,2.78,1)+balanza(2.02,2.82,1)+libreta(2.85,2.85,1);
 s+=g('Mostrador_objetos',z('pan',1.35,3.05,1,.42)+z('huevo',4.72,3.02,1,.34));
 const cl=o.cli===undefined?'milagros':o.cli;if(!o.vacio&&cl)s+=pj(cl,2.9,4.05,{ex:o.ex||(cl==='milagros'?'feliz':'normal'),pose:o.pose||(o.fila?'idle':'paga')});
 s+=g('Muros_corte',box(0,4.95,0,2.1,.15,.32,'#79B5A5')+box(3.9,4.95,0,2.1,.15,.32,'#79B5A5')+box(5.95,0,0,.15,5.1,.32,'#79B5A5'));
 if(!o.vacio)(o.fila||[['camila'],['jose','impaciente','cruza']]).forEach((q,i)=>{s+=pj(q[0],i?2.9:2.95,i?6.55:5.35,{ex:q[1],pose:q[2]})});
 s+=g('Mesa_domino',sh(4.5,5.55,1.1,1.1)+box(4.55,5.35,0,.36,.3,.42,C.ama)+box(4.95,5.95,0,.08,.08,.62,'#6B4630')+box(4.6,5.65,.62,.8,.8,.06,'#B07A4C')+ft(.68,4.6,5.65,[[14,20,0],[26,20,0],[38,20,0],[44,32,90],[44,46,90],[22,52,20]].map(p=>rc(p[0]-5,p[1]-9,9,17,1.5,'#FFFDF4',`stroke="#8a7a66" transform="rotate(${p[2]} ${p[0]} ${p[1]})"`)).join(''))+box(5.55,5.9,0,.36,.3,.42,C.azul));
 s+=mata(.55,5.75)+(o.solo?'':mata(-.35,5.75,.8));
 return s}
const mata=(x,y,k=1)=>{const p=P(x,y);return at(p[0],p[1],k,el(3,1,22,8,'#3A2440','opacity=".18"')+pa('M-14 -24 H14 L10 0 Q0 5 -10 0Z',G(C.rojo))+[-60,-32,-8,18,44,66].map((a,i)=>pa('M0 0 C-14 -18 -10 -42 0 -54 C10 -42 14 -18 0 0Z',G(i%2?'#4F9650':'#3B7D45'),`transform="translate(0 -24) rotate(${a})"`)).join('')+el(0,-24,14,5,'#8A3F2B'),'Mata')};
function casa(x,y,w,d,h,c,rf){let z=box(x,y,0,w,d,h,c)+fy(y+d,x,h,rc(w*20,60,60,h*100-60,3,dk(c,.45))+rc(w*62,70,60,60,3,'#F8F2E2')+[0,1,2,3,4].map(i=>rc(w*62+3,75+i*11,54,6,1,'#BFD8D8')).join(''))+fx(x+w,y+d,h,rc(d*35,65,60,60,3,'#E8DFC9')+[0,1,2,3,4].map(i=>rc(d*35+3,70+i*11,54,6,1,'#9FBABA')).join(''));
 z+=box(x-.15,y-.15,h,w+.3,d+.3,.1,rf);for(let i=0;i<w*3;i++)z+=poly([P(x-.1+i/3,y-.15,h+.1),P(x+i/3,y-.15,h+.1),P(x+i/3,y+d+.15,h+.1),P(x-.1+i/3,y+d+.15,h+.1)],dk(rf,.12),'opacity=".6"');return z}
const tinaco=(x,y,z)=>{const p=P(x,y,z);return at(p[0],p[1],1,pa('M-32 -8 Q0 12 32 -8 V-62 Q26 -82 0 -84 Q-26 -82 -32 -62Z',G('#3C4048'))+[-20,-34,-48].map(q=>st(`M-32 ${q} Q0 ${q+18} 32 ${q}`,'#23262C',2)).join('')+el(0,-82,11,4.5,'#5C626C'),'Tinaco')};
function poste(x,y,h=4.6){const a=P(x,y),b=P(x,y,h);return g('Poste',el(a[0],a[1],12,5,'#3A2440','opacity=".2"')+st(`M${a} L${b}`,'#8E857C',11)+st(`M${a[0]-3} ${a[1]} L${b[0]-3} ${b[1]}`,'#B5ACA0',3)+st(`M${b[0]-30} ${b[1]+4} L${b[0]+30} ${b[1]+26}`,'#6B4630',7)+rc(b[0]+8,b[1]+34,22,32,7,G('#7F8A90')))}
function fachada(){let s=box(-.6,-.3,-.35,7.4,7.5,.3,'#B9AD9C');
 s+=g('Edificio',box(0,0,0,6,5,3.1,'#8CCBB8')+fy(5,0,.95,rc(0,0,600,95,0,'#3B7A5E')+rc(0,-6,600,7,0,C.ama))+fx(6,5,.95,rc(0,0,500,95,0,'#28533F')+rc(0,-6,500,7,0,'#C99A3A'))+box(-.12,-.12,3.1,6.24,5.24,.28,'#E9DCC0'));
 s+=g('Mural_lateral',fx(6,5,2.75,rc(70,0,330,150,8,C.rojo)+T(235,58,46,'REFRESCO',{a:'middle',w:900,f:'#FFF3D6'})+T(235,105,46,'LA YOLA',{a:'middle',w:900,f:C.ama})+st('M130 124 Q180 144 235 124 T340 124','#FFF3D6',6)));
 s+=g('Varillas',[[.3,.3],[5.7,.3],[5.7,4.7],[.3,4.7]].map(c=>[0,.12,.24].map(i=>st(`M${P(c[0]+i-.1,c[1],3.38)} l${(i*20-2).toFixed(1)} -34`,'#A0603F',2.6)).join('')).join(''))+tinaco(1.6,1.4,3.38);
 s+=g('Vano_puerta',fy(5,2.15,2.35,rc(-6,-6,182,241,2,'#E9DCC0')+rc(0,0,170,235,0,'#4A3440')+rc(0,0,170,235,0,'#F4B94F','opacity=".28"')+[60,115].map(y=>rc(12,y,146,5,0,C.mad)+['papitas','aceite','cafe','leche','jabon','espaguetis'].map((n,i)=>at(26+i*24,y,.36,PR[n]())).join('')).join('')+rc(0,165,170,70,0,C.mad)+rc(-2,158,174,9,2,'#B07A4C')+rc(0,0,170,26,0,'#B8C2C4')+[5,11,17,23].map(y=>rc(0,y,170,2,0,'#8C989B')).join('')));
 s+=g('Ventana_verja',fy(5,.45,2.1,rc(-6,-6,132,107,2,'#E9DCC0')+rc(0,0,120,95,0,'#5D7F86')+[14,32,50].map((x,i)=>at(x,92,.6,PR.platano())).slice(0,1).join('')+Array.from({length:7},(_,i)=>rc(8+i*17,0,3.5,95,1,'#FBF3E2')).join('')+st('M8 30 Q34 8 60 30 T112 30 M8 66 Q34 88 60 66 T112 66','#FBF3E2',3.5)));
 s+=g('Pizarra',fy(5,4.55,2.05,rc(0,0,100,92,4,C.mad)+rc(6,6,88,80,2,'#2D4A40')+T(50,27,16,'HOY HAY',{a:'middle',w:900,f:C.ama})+T(50,48,14.5,'Salami 100',{a:'middle',w:700,f:'#fff'})+T(50,65,14.5,'Plátano 25',{a:'middle',w:700,f:'#fff'})+T(50,80,10.5,'Fiao: pregunte',{a:'middle',w:600,f:'#F6C7B8'})));
 s+=g('Tendedero',st(`M${P(2.7,2.9,3.38)} L${P(2.7,2.9,4.5)} M${P(5.2,2.9,3.38)} L${P(5.2,2.9,4.5)}`,'#8E857C',4)+st(`M${P(2.7,2.9,4.45)} L${P(5.2,2.9,4.45)}`,'#4A3F4F',1.6)+fy(2.9,2.7,4.45,rc(22,0,48,52,3,C.rojo)+rc(82,0,40,62,3,'#FFFAF0')+rc(134,0,34,40,3,C.azul)+pa('M182 0 H222 V56 H206 V18 H198 V56 H182Z','#4B4E7A')));let zc='';for(let i=0;i<30;i++){const x=.1+i*.195;zc+=poly([P(x,4.9,2.62),P(x+.195,4.9,2.62),P(x+.195,5.75,2.42),P(x,5.75,2.42)],i%2?'#C3CBCB':'#E4E9E6')}
 s+=g('Alero_zinc',poly([P(.2,5.02,2.3),P(5.9,5.02,2.3),P(5.9,5.02,2.15),P(.2,5.02,2.15)],'#3A2440','opacity=".22"')+zc+poly([P(.1,5.75,2.42),P(5.95,5.75,2.42),P(5.95,5.75,2.36),P(.1,5.75,2.36)],'#98A3A5')+pa(`M${P(2.8,5.5,2.46)} l14 6 l-8 5 l-14 -6Z`,'#B0704A','opacity=".6"'));
 s+=g('Postes_alero',[.25,4.42].map(x=>st(`M${P(x,5.7)} L${P(x,5.7,2.42)}`,C.mad,7)).join(''));
 s+=g('Letrero',box(.75,4.95,2.72,4.5,.1,.82,C.verde)+fy(5.05,.75,3.54,rc(5,5,440,72,6,C.verde,`stroke="${C.ama}" stroke-width="4"`)+T(225,46,Math.min(43,43*12/LETRERO.length),LETRERO,{a:'middle',w:900,f:'#FFF3D6'})+T(225,69,18,'Arroz · Salami · Fría · De tó un poco',{a:'middle',w:700,f:C.ama})));
 s+=g('Nevera_hielo',sh(4.4,5.25,1.2,.75)+box(4.45,5.25,0,1.05,.6,.8,'#EDF3F2')+fy(5.85,4.45,.8,T(52,50,34,'HIELO',{a:'middle',w:900,f:C.azul})+rc(0,62,105,8,0,C.azul)));
 s+=g('Refrescos',crate(1.3,5.3,0,C.rojo)+crate(1.3,5.3,.3,C.ama,'refresco'))+mata(.8,5.75)+pj('ramon',1.9,6.6,{ex:'feliz',pose:'saluda'})+pj('maritza',3.6,6.5,{ex:'feliz',m:1});
 return s}

/* ---------- logotipo: letras dibujadas a trazo ---------- */
const LT={M:[74,'M0 100 V2 L37 58 L74 2 V100'],i:[0,'M0 42 V100'],C:[70,'M70 22 C50 -10 0 -6 0 50 C0 106 50 110 70 78'],o:[60,'M30 40 A30 30 0 1 1 29.9 40Z'],l:[12,'M0 0 V84 Q0 100 14 100'],m:[84,'M0 100 V40 M0 64 Q2 40 22 40 Q42 40 42 64 V100 M42 64 Q44 40 64 40 Q84 40 84 64 V100'],a:[60,'M30 40 A30 30 0 1 0 30.1 40Z M60 40 V100'],d:[60,'M30 40 A30 30 0 1 0 30.1 40Z M60 0 V100'],t:[28,'M10 12 V82 Q10 100 28 100 M-6 42 H28'],R:[62,'M0 100 V0 H30 C70 0 70 54 30 54 H0 M32 54 L62 100'],D:[66,'M0 0 V100 H20 C82 100 82 0 20 0Z']};
function word(w,sp=34){let x=0,d=[],dots=[],hol=[];[...w].forEach((c,i)=>{const jig=[0,-4,2,-2,3,-3,1,-2,2][i%9];d.push(`<g transform="translate(${x} ${jig})"><path d="${LT[c][1]}"/></g>`);if("oad".includes(c))hol.push(el(x+30,70+jig,30,30,C.tinta));if(c==='i')dots.push([x,14+jig]);x+=LT[c][0]+sp});return{s:d.join(''),hol:hol.join(''),dots,w:x-sp}}
const trz=(s,c,w)=>`<g fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
const techo=(w,m)=>{let s='';const n=Math.round(w/26);for(let i=0;i<n;i++){const a=i/n*w,b=(i+1)/n*w,t=z=>w*.07+z*.86;s+=poly([[t(a),0],[t(b),0],[b,44],[a,44]],m||(i%2?'#CBD3D2':'#EEF1EC'))+(m?st(`M${t(b)} 4 L${b} 40`,m==='#ffffff'?C.verde:'#fff',3):'')+pa(`M${a} 43 Q${(a+b)/2} 60 ${b} 43Z`,m||(i%2?C.rojo:C.ama))}return s};
const platanoS=(m)=>pa('M0 0 C90 46 330 52 440 -8 C452 -16 462 -4 452 8 C360 88 90 82 -6 14 C-18 4 -10 -6 0 0Z',m||G('#7DAF43'))+(m?'':st('M14 10 C110 54 330 58 436 2','#A9CF66',5))+pa('M440 -8 L462 -26 L472 -16 L452 8Z',m||'#5A4326');
function logo(m){const a=word('Mi'),b=word('Colmadito'),r=word('RD',30);const L=(s,x,y,k,c)=>{const t=`translate(${x} ${y}) scale(${k})`;return m?g('',trz(s.s,m,23),t):g('',g('',trz(s.s,C.tinta,43),'translate(0 9)')+trz(s.s,C.tinta,40)+s.hol+trz(s.s,'#FFF6DC',27)+trz(s.s,c,19),t)};
 const dot=(p,x,y,k)=>{const X=x+p[0]*k,Y=y+p[1]*k;return m?el(X,Y,15*k,15*k,m):el(X,Y+3,21*k,21*k,C.tinta)+el(X,Y,18*k,18*k,'#FFF6DC')+el(X,Y,14*k,14*k,C.ama)+el(X-3*k,Y-4*k,4*k,3*k,'#fff')};
 return g('Techo_zinc',techo(730,m),'translate(14 0)')+g('Mi',L(a,328,78,.92,C.rojo)+a.dots.map(p=>dot(p,328,78,.92)).join(''))+g('Colmadito',L(b,30,200,.98,C.verde)+b.dots.map(p=>dot(p,30,200,.98)).join(''))+g('Platano',platanoS(m),'translate(40 330) scale(1.08)')+g('RD',m?pa('M0 0 H150 L176 42 L150 84 H0Z',m)+trz(g('',r.s,'translate(24 20) scale(.45)'),m==='#ffffff'?C.verde:'#fff',24)+el(154,42,6,6,m==='#ffffff'?C.verde:'#fff'):pa('M0 5 H150 L176 47 L150 89 H0Z',C.tinta)+pa('M0 0 H150 L176 42 L150 84 H0Z',G(C.ama))+trz(g('',r.s,'translate(24 20) scale(.45)'),C.tinta,24)+el(154,42,6,6,C.tinta),'translate(556 340) rotate(-5) scale(1.05)')}
function logoC(m){const a=word('Mi');const inv=m==='#ffffff'?C.verde:'#ffffff';return(m?rc(0,0,200,200,46,m):rc(0,0,200,200,46,G(C.verde)))+g('',techo(170,m?inv:0),'translate(15 26)')+g('',(m?trz(a.s,inv,23):trz(a.s,C.tinta,40)+trz(a.s,'#FFF6DC',24))+a.dots.map(p=>el(p[0],p[1]+4,17,17,m?inv:C.ama)).join(''),'translate(50 88) scale(.72)')+g('',platanoS(m?inv:0),'translate(32 160) scale(.3)')}

/* ---------- iconos ---------- */
const IC={reloj:'M12 3 A9 9 0 1 0 12.1 3 M12 7 V12 L16 14',caja:'M3 7 H21 V18 H3Z M12 10 A2.5 2.5 0 1 0 12.1 10',estrella:'M12 3 L14.7 9 L21 9.6 L16.2 13.8 L17.7 20.4 L12 16.9 L6.3 20.4 L7.8 13.8 L3 9.6 L9.3 9Z',pausa:'M8 5 V19 M16 5 V19',inv:'M4 8 L12 4 L20 8 V17 L12 21 L4 17Z M4 8 L12 12 L20 8 M12 12 V21',sup:'M2 6 H14 V17 H2Z M14 10 H19 L22 13 V17 H14 M7 19 A2 2 0 1 0 7.1 19 M18 19 A2 2 0 1 0 18.1 19',fiado:'M6 3 H19 V21 H6Z M6 3 V21 M10 8 H16 M10 12 H16 M10 16 H13',fin:'M4 20 V12 M10 20 V6 M16 20 V14 M22 20 V3 M2 21 H23',mej:'M12 3 L20 11 H15 V20 H9 V11 H4Z',x:'M6 6 L18 18 M18 6 L6 18',ok:'M4 13 L10 19 L20 6',cara:'M12 3 A9 9 0 1 0 12.1 3 M9 9 V11 M15 9 V11 M8 14 Q12 18 16 14',rayo:'M13 2 L5 13 H11 L9 22 L19 10 H13Z',alerta:'M12 3 L22 20 H2Z M12 9 V14 M12 17 V17.2'};
IC.serio='M12 3 A9 9 0 1 0 12.1 3 M9 9 V11 M15 9 V11 M8.5 15.5 H15.5';IC.triste='M12 3 A9 9 0 1 0 12.1 3 M9 9 V11 M15 9 V11 M8 16.5 Q12 12.5 16 16.5';
