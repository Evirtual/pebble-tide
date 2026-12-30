// The stages that are painted: what a mini or medium level is about, drawn on one canvas above the board, with real light and movement. The rules are
// in engine.js. A scene gets the state of the game (set), acts out what happens (act) and says how long that takes, and names the place where what
// flies over from the board comes down (spot). It is painted 30 times a second while it is calm, on every frame while something happens, and not at
// all while it is out of sight. With reduced motion it is painted once for every state
(function (root) {
let X, L0 = 0, R0 = 412;   // the canvas painted on, and how far to the left and the right it can be seen
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (a, b, t) => { t = cl((t - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, out = t => 1 - (1 - t) ** 2.4;
const rnd = i => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };
const rr = (x, y, w, h, r) => { X.beginPath(); X.roundRect(x, y, w, h, r); };
const shade = (x0, y0, x1, y1, ...c) => { const g = X.createLinearGradient(x0, y0, x1, y1); c.forEach((q, i) => g.addColorStop(i / (c.length - 1), q)); return g; };
const bez = (a, b, c, d, v) => { const m = 1 - v; return [0, 1].map(i => m * m * m * a[i] + 3 * m * m * v * b[i] + 3 * m * v * v * c[i] + v * v * v * d[i]); };
// drops, sand and sparks: thrown, falling, gone
const burst = (s, x, y, n, v, c, back = .12) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.9, q = v * (.4 + Math.random() * .75); s.drops.push({ x: x + (Math.random() - .5) * 12, y, vx: Math.cos(a) * q - v * back, vy: Math.sin(a) * q, r: 1 + Math.random() * 2.5, c: c || (Math.random() < .6 ? '#ffffff' : '#a6e0ff'), l: 1 }); } };
const fall = (s, dt, floor) => { for (const d of s.drops) { d.vy += 250 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.l -= dt * (d.y > floor ? 4 : .9); } s.drops = s.drops.filter(d => d.l > 0); };
const paintDrops = s => { for (const d of s.drops) { X.globalAlpha = cl(d.l * 1.6); X.fillStyle = d.c; X.beginPath(); X.arc(d.x, d.y, d.r, 0, 7); X.fill(); } X.globalAlpha = 1; };
const SCENES = {};

// ---------- Castle Walls: three towers on the beach, and the wave ----------
// The sea is on the right. After every third move one wave comes without a stop: the sea draws back into it, it rises, tips over, breaks and runs up the
// beach. It washes the lowest storey away from the first unfinished tower it reaches that has one, and what stands on it comes down
{
const HI = 4, TX = [36, 94, 152], TW = 52, FH = 23, FOOT = 146, SEA = 158, FLAGS = ['#ff6f7d', '#ffc73c', '#a46bff'], FAST = 1.7;   // FAST: the wave was made at an easier pace than a game has
const H = 196, L = 10.2;
// the beach: flat under the castle, then down into the sea
const sand=x=>x<214?FOOT:mix(FOOT,202,sm(212,352,x));
// moments, in seconds
const M={pull:2.6,roll:3.2,crash:5.55,hit:6.0,back:6.7,calm:8.4};
// one wave in one movement: it grows out of the sea far out, gets steep as the ground rises under it, tips over and falls
function wave(t){if(t<M.pull||t>M.crash+.55)return null;const p=(t-M.pull)/(M.crash-M.pull);
  if(p<=1){const q=p*p*(1.55-.55*p);return{x:mix(505,251,q),h:70*sm(.02,.78,p)*(1-.20*sm(.86,1,p)),wf:mix(120,34,sm(.2,.86,p)),wb:mix(150,92,sm(.2,.95,p)),st:sm(.34,.86,p),tip:sm(.66,1,p)}}
  const k=(t-M.crash)/.55;return{x:mix(251,222,out(k)),h:56*(1-k)**1.5,wf:mix(34,22,k),wb:mix(92,70,k),st:1,tip:1,end:k}}
const level=(t,c)=>SEA+1.3*Math.sin(c*1.25)*(1-sm(M.pull,M.roll,t)*(1-sm(M.calm,L,t)))+9*sm(M.pull,M.roll+1.2,t)*(1-sm(M.crash-.3,M.crash+.25,t))+3*sm(M.back,M.back+.9,t)*(1-sm(M.calm-.4,M.calm+.9,t)); // the sea draws back into the wave
function front(t,stop){ // the foam front running up the beach, and back
  if(t<M.crash-.05)return null;const far=stop;
  if(t<M.back)return{x:mix(236,far,out((t-M.crash)/(M.back-M.crash))),d:mix(20,7,sm(M.crash,M.back,t)),up:1};
  if(t<M.calm)return{x:mix(far,268,((t-M.back)/(M.calm-M.back))**1.5),d:mix(7,2,sm(M.back,M.calm,t)),up:0};return null}
function shore(lv){for(let x=200;x<330;x++)if(sand(x)>=lv)return x;return 330}
function floor(x,y,w,h,wet,seed){ // one floor of the sand castle
  X.fillStyle=shade(x,0,x+w,0,`rgb(${mix(252,196,wet)},${mix(218,150,wet)},${mix(140,94,wet)})`,`rgb(${mix(240,180,wet)},${mix(198,133,wet)},${mix(114,78,wet)})`,`rgb(${mix(214,160,wet)},${mix(164,112,wet)},${mix(84,62,wet)})`);rr(x,y,w,h,2.5);X.fill();
  X.fillStyle=`rgba(255,240,190,${.55*(1-wet)})`;X.fillRect(x+2,y+1.6,w-4,2.6);X.fillStyle='rgba(150,96,34,.20)';X.fillRect(x+w-8,y+2,6.5,h-3);
  X.fillStyle='rgba(130,80,28,.35)';for(let i=0;i<9;i++){X.beginPath();X.arc(x+4+rnd(seed+i)*(w-8),y+4+rnd(seed+i+40)*(h-7),.55+rnd(seed+i+9)*.5,0,7);X.fill()}
  X.lineWidth=2;X.strokeStyle='#8a5520';rr(x,y,w,h,2.5);X.stroke()}
function tower(i,u,melt,wet,t,falls){ // melt 0..1: the lowest floor softens, slumps and is washed away; what stands on it comes down
  const x=TX[i],done=u>=HI,drop=FH*sm(.25,1,melt);let on=0,a=1; // on, a: the battlements come down with the last floor
  if(!done)still('plan'+i,x-2,FOOT-HI*FH-2,TW+4,HI*FH+4,()=>{X.setLineDash([4,4]);X.lineWidth=1.6;X.strokeStyle='#ffffffa0';const top=FOOT-HI*FH;rr(x+1,top,TW-2,HI*FH,3);X.stroke()})();
  for(let k=0;k<u;k++){let y=FOOT-(k+1)*FH;
    if(k===0&&melt>0){const s=sm(.1,1,melt),h=FH*(1-s)+1.5*(1-melt),b=11*Math.sin(Math.PI*cl(melt*.9))+3*s; if(h<1.6)continue;
      X.fillStyle=`rgb(${mix(225,150,s)},${mix(178,108,s)},${mix(102,62,s)})`;X.strokeStyle='#7a4a1c';X.lineWidth=2;X.beginPath();X.moveTo(x+1,FOOT-h);X.bezierCurveTo(x-1,FOOT-h*.7,x-b,FOOT-h*.35,x-b-2,FOOT+1);X.lineTo(x+TW+b+4,FOOT+1);X.bezierCurveTo(x+TW+b,FOOT-h*.4,x+TW+2,FOOT-h*.6,x+TW-1,FOOT-h);X.closePath();X.fill();X.stroke();continue}
    if(k>0&&melt>0)y+=drop;const j=melt>0&&melt<1?Math.sin(t*46+k)*.7*(1-melt):0;const f=falls.find(f=>f.i===i&&f.k===k),p=f?f.t:1,q=p<.6?-46*(1-(p/.6)**2):0,z=p<.6?0:Math.sin(Math.PI*(p-.6)/.4)*3;X.globalAlpha=f?cl(p*5):1;if(f&&k===u-1){on=q+z;a=cl(p*5)}floor(x+j-z*.5,y+q+z,TW+z,FH-z,k===0?wet:wet*.35*(k===1?1:0),i*31+k*7);X.globalAlpha=1}
  if(u>0){const y=FOOT-u*FH+(melt>0?drop:0)+on;if(done){X.globalAlpha=a;for(let q=0;q<4;q++){X.fillStyle='#f4cd7a';X.strokeStyle='#8a5520';X.lineWidth=2;rr(x-3+q*15.3,y-8,11.5,9,1.5);X.fill();X.stroke()}
      X.strokeStyle='#8a5520';X.lineWidth=2;X.beginPath();X.moveTo(x+TW/2,y-6);X.lineTo(x+TW/2,y-26);X.stroke();const f=Math.sin(t*3+i);X.fillStyle=FLAGS[i];X.beginPath();X.moveTo(x+TW/2+1,y-26);X.quadraticCurveTo(x+TW/2+8,y-24+f,x+TW/2+16,y-20+f);X.lineTo(x+TW/2+1,y-15);X.fill();
      X.fillStyle='#6b3f18';X.beginPath();X.arc(x+TW/2,y+17,5,Math.PI,0);X.lineTo(x+TW/2+5,y+25);X.lineTo(x+TW/2-5,y+25);X.fill();X.globalAlpha=1}}}
function foam(x,y,r,a=1){X.fillStyle=`rgba(255,255,255,${a})`;X.beginPath();X.arc(x,y,r,0,7);X.fill()}
// how much of the wave's height the water has at x: a long back, and a front that hollows out as it gets steep
const lift=(w,x)=>{if(!w)return 0;const d=(x-w.x)/(x<w.x?w.wf:w.wb);if(Math.abs(d)>=1)return 0;const c=(1+Math.cos(Math.PI*d))/2;return w.h*(x<w.x?c**(1+1.7*w.st):c**(1+.25*w.st))};
const N=46,LIP=.42;
// the front of the wave as one line, from the top over the lip to its tip, back under it and down to the foot
function face(w,lv){const{x,h,tip}=w,wd=25+h*.60,b=lv,m=sm(0,.30,tip),TX0=x-wd*.10-wd*.86*tip,TY=b-h*(1-.66*tip**1.9),top=[x,b-h],T=[TX0,TY],foot=[x-wd*1.05,b],mid=[x+wd*.13*tip-wd*.13,b-h*.44],o=[];
  for(let k=0;k<=N;k++){const u=k/N;let p;if(u<LIP)p=bez(top,[x-wd*.30*tip-wd*.04,b-h*1.02],[x-wd*.76*tip-wd*.07,b-h*(1-.15*tip)],T,u/LIP);else if(u<.72)p=bez(T,[x-wd*.48*tip-wd*.09,b-h*(.97-.24*tip)],[x+wd*.18*tip-wd*.10,b-h*(.88-.16*tip)],mid,(u-LIP)/(.72-LIP));else p=bez(mid,[x+wd*.08*tip-wd*.16,b-h*.13],[x-wd*.45,b],foot,(u-.72)/.28);
    const q=x-w.wf*u,l=[q,lv-lift(w,q)];o.push([mix(l[0],p[0],m),mix(l[1],p[1],m)])}return o}
function sea(t,lv,w){const s=shore(lv),calm=w?1-.6*cl(w.h/50):1,rip=x=>calm*(1.9*Math.sin(x*.048+t*1.9)+1.0*Math.sin(x*.095+t*2.6+1)),sw=x=>lv+rip(x)-lift(w,x),near=x=>sm(s,s+26,x),P=[[s,lv]];
  if(w&&w.h>2){const F=face(w,lv),foot=F[N][0];for(let x=s+2;x<foot;x+=2)P.push([x,mix(lv,lv+rip(x)*sm(0,45,foot-x),near(x))]);for(let k=N;k>=0;k--)P.push(F[k]);for(let x=w.x+2;x<=R0+4;x+=2)P.push([x,lv+rip(x)*sm(0,45,x-w.x)-lift(w,x)])}else for(let x=s+2;x<=R0+4;x+=2)P.push([x,mix(lv,sw(x),near(x))]);
  const up=w?w.h:0,g=X.createLinearGradient(0,lv-4-up,0,H),all=H-lv+up+4;if(up>4){g.addColorStop(0,'#a2e6ff');g.addColorStop(up/all*.4,'#55b8f4')}g.addColorStop((up+4)/all,'#3a9ee8');g.addColorStop(1,'#165a9e');
  const body=()=>{X.beginPath();P.forEach(p=>X.lineTo(p[0],p[1]));X.lineTo(R0+4,H);X.lineTo(Math.min(s,P[0][0]),H);X.closePath()};X.fillStyle=g;body();X.fill();
  if(w&&w.h>6){const{x,h,st,tip}=w,wd=25+h*.6,fade=1-(w.end||0);X.save();body();X.clip();
    // the hollow is darker, and water is drawn up the face
    X.fillStyle='#0c4a92';X.globalAlpha=.36*Math.max(tip,.45*st)*fade;X.beginPath();X.ellipse(x-wd*(.10+.10*tip),lv-h*.40,wd*(.26+.12*tip),h*.42,.28,0,7);X.fill();
    X.strokeStyle='#eafaff';X.lineWidth=1.7;X.lineCap='round';for(let i=0;i<6;i++){const a=(i/6+t*.3)%1,ox=wd*(.02+i*.13);X.globalAlpha=.42*st*fade*Math.sin(Math.PI*a);const at=v=>bez([x+ox-wd*.05,lv+4],[x+ox+wd*.10,lv-h*.3],[x+ox+wd*.06,lv-h*.68],[x+ox*1.5+wd*.10,lv-h*(.95-i*.07)],v);X.beginPath();for(let k=0;k<=8;k++){const q=at(a*.62+k/8*.36);k?X.lineTo(...q):X.moveTo(...q)}X.stroke()}X.restore()}
  X.strokeStyle='#d8f3ff';X.lineWidth=2.1;X.lineJoin='round';X.beginPath();P.forEach(p=>X.lineTo(p[0],p[1]));X.stroke();
  X.strokeStyle='#ffffff44';X.lineWidth=1.6;X.lineCap='round';for(let i=0;i<7;i++){const x=318+i*25+4*Math.sin(t+i*2),y=lv+13+(i%2)*9;X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(x+6,y-2.5,x+12,y);X.stroke()}}
function breaker(w,t,lv){const{x,h,st,tip}=w;if(h<3)return;const fade=1-(w.end||0),wh=sm(.3,.8,st)*fade,F=face(w,lv),n=Math.round(N*LIP),T=F[n],Y=q=>lv-lift(w,q);if(wh<=0)return;
  // white along the top edge: thin behind, thick where it falls
  X.globalAlpha=wh;X.strokeStyle='#fff';X.lineCap='round';const E=[];for(let k=0;k<9;k++){const q=x+w.wb*.40*(1-k/9);E.push([q,Y(q)])}for(let k=0;k<=n;k++)E.push(F[k]);for(let k=1;k<E.length;k++){const z=k/E.length;X.lineWidth=1.3+z**1.7*(1.2+4.4*tip);X.beginPath();X.moveTo(...E[k-1]);X.lineTo(...E[k]);X.stroke();if(tip>.08&&z>.45)foam(E[k][0]+Math.sin(t*10+k*2)*1.1,E[k][1]+Math.cos(t*9+k*1.7)*1.3,(z-.35)*5*tip)}
  for(let i=0;i<9;i++){const a=(t*1.5+rnd(i))%1;foam(x+14+a*(20+rnd(i+4)*22),lv-h+2-Math.sin(a*2.6)*(5+rnd(i+8)*8)+a*7,(1.5-a)*.95*st,(1-a)*.8*wh)}X.globalAlpha=1;
  // where the lip lands the water boils up
  if(tip>.8){const k=sm(.8,1,tip)*(1-.6*(w.end||0)),y0=Math.min(sand(T[0]),lv);for(let i=0;i<18;i++){const a=i*2.4+t*6;foam(T[0]+2+Math.cos(a)*14*k+(rnd(i)-.35)*12,y0-Math.abs(Math.sin(a*1.3+i))*16*k,(2+rnd(i+3)*5)*k,.96)}}}
function sheet(f,T,t,lv){const s=Math.max(shore(lv)+46,296),n=[];for(let x=f.x;x<=s;x+=4)n.push(x);n.push(s);
  const top=x=>{const p=cl((x-f.x)/(s-f.x||1));const e=1-sm(s-58,s,x);return Math.min(sand(x),lv+1)-e*f.d*(f.up?mix(1,.42,p):.5+.5*p)+e*1.1*Math.sin(x*.16+t*8)*(f.up?1:.4)};
  const low=x=>x<214?FOOT+17-4*sm(200,214,x)*0+1.4*Math.sin(x*.09+t*2):mix(FOOT+17,lv+3,sm(226,s,x))+9*Math.sin(Math.PI*sm(226,s,x));
  const g=X.createLinearGradient(0,FOOT-12,0,FOOT+20);g.addColorStop(0,'rgba(120,208,250,.93)');g.addColorStop(1,'rgba(48,146,220,.86)');X.fillStyle=g;X.beginPath();X.moveTo(f.x-2,FOOT+7);n.forEach(x=>X.lineTo(x,top(x)));for(let i=n.length-1;i>=0;i--)X.lineTo(n[i],low(n[i]));X.quadraticCurveTo(f.x-9,FOOT+15,f.x-2,FOOT+7);X.fill();
  X.strokeStyle='#ffffffd9';X.lineWidth=1.8;X.beginPath();n.forEach((x,i)=>i?X.lineTo(x,top(x)):X.moveTo(x,top(x)));X.stroke();
  // foam lines left lying on the water
  for(let i=0;i<15;i++){const x=f.x+8+rnd(i+3)*(s-f.x-10);if(x>s)continue;const y=mix(top(x)+3,low(x)-3,rnd(i+20));X.strokeStyle='#ffffff8c';X.lineWidth=1.5;X.beginPath();X.moveTo(x-4,y);X.quadraticCurveTo(x,y-2.6+Math.sin(t*4+i),x+5,y);X.stroke()}
  if(f.up){const r=mix(9,4,sm(M.crash,M.back,T));for(let i=0;i<13;i++){const a=t*11+i*2.1,p=rnd(i);foam(f.x+p*15+Math.sin(a)*2.2,mix(FOOT+14,top(f.x+6)+2,rnd(i+7))+Math.cos(a)*1.6,r*(.45+rnd(i+13)*.65))}}
  else for(let i=0;i<12;i++)foam(f.x+2+rnd(i)*6,mix(FOOT+1,FOOT+15,i/11),1.1+rnd(i+5)*1.5,.85)}
// What never changes is painted once, at the size it is seen, and then only laid on
const kept = {};
function still(name, x, y, w, h, paint) {   // returns how to lay it on: where it was painted, to the pixel, or moved there and with a size
  const { a: k, e, f } = X.getTransform(), ox = Math.floor(e + x * k), oy = Math.floor(f + y * k), key = [k, e, f, x, w].join(), own = X; let p = kept[name];
  if (p?.key !== key) { p = kept[name] = Object.assign(document.createElement('canvas'), { key, width: Math.ceil(w * k) + 1, height: Math.ceil(h * k) + 1 }); X = p.getContext('2d'); X.setTransform(k, 0, 0, k, e - ox, f - oy); try { paint(); } finally { X = own; } }
  return (X0, Y0, z = 1) => { if (X0 === undefined) { X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(p, ox, oy); X.setTransform(k, 0, 0, k, e, f); } else X.drawImage(p, X0 + ((ox - e) / k) * z, Y0 + ((oy - f) / k) * z, p.width / k * z, p.height / k * z); };
}
// evening: the light comes from the low sun over the sea. The colours of the sky lie behind the canvas (.air.castle in ocean.css), here is what moves in it
function dusk(t, glee) {
  const star = still('star', -2, -2, 4, 4, () => { X.fillStyle = '#fff3d8'; X.beginPath(); X.arc(0, 0, 1.4, 0, 7); X.fill(); });
  for (let i = 0; i < 16; i++) { X.globalAlpha = .25 + .45 * (.5 + .5 * Math.sin(t * (.7 + rnd(i)) + i * 2)); star(L0 + rnd(i + 3) * (R0 - L0), kit.sky + 6 + rnd(i + 20) * (62 - kit.sky), .5 + rnd(i + 9) * .5); } X.globalAlpha = 1;
  still('sun', 236, 81, 124, 90, () => { const g = X.createRadialGradient(298, 143, 8, 298, 143, 62); g.addColorStop(0, 'rgba(255,240,190,.85)'); g.addColorStop(.35, 'rgba(255,206,130,.4)'); g.addColorStop(1, 'rgba(255,180,110,0)'); X.fillStyle = g; X.fillRect(236, 81, 124, 90); X.beginPath(); X.arc(298, 143, 17, 0, 7); X.fillStyle = shade(0, 126, 0, 160, '#fff6d0', '#ffcf74', '#ff9a5a'); X.fill(); })();
  for (const [x, y, k, v] of [[40, 66, 1, 2.1], [250, 92, .8, 3], [360, 58, 1.15, 1.6]]) { const w = R0 - L0 + 120, a = L0 - 60 + (((x - L0 + t * v) % w) + w) % w; still('cloud' + k, -26 * k, -13 * k, 52 * k, 22 * k, () => { X.fillStyle = shade(0, -9 * k, 0, 6 * k, '#ffd9b4', '#e08f8c'); X.beginPath(); for (const [d, u, q] of [[-17, 1, 6], [-7, -3, 8.5], [6, -1.5, 7.5], [17, 1.5, 5.5]]) { X.moveTo((d + q) * k, u * k); X.arc(d * k, u * k, q * k, 0, 7); } X.fill(); })(a, y); }
  const birds = new Path2D(); for (let i = 0; i < (glee ? 4 : 2); i++) { const u = t * (.16 + .03 * i) + i * 2.4, x = 205 + (96 + 18 * i) * Math.cos(u), y = 48 + i * 7 + 12 * Math.sin(u * 1.6), f = 3.4 * Math.sin(t * (4.6 + .7 * i) + i), k = .8 + .12 * i; birds.moveTo(x - 8 * k, y - f); birds.quadraticCurveTo(x - 4 * k, y - 3 - f * .3, x, y); birds.quadraticCurveTo(x + 4 * k, y - 3 - f * .3, x + 8 * k, y - f); }
  X.lineCap = 'round'; for (const [w, col] of [[3.4, '#5a3550'], [1.7, '#fff']]) { X.lineWidth = w; X.strokeStyle = col; X.stroke(birds); } X.lineCap = 'butt';
}
// the way the sun lays on the water
const glow = (t, lv, a) => { X.lineCap = 'round'; X.lineWidth = 1.8; X.strokeStyle = '#ffe2a6'; for (let i = 0; i < 6; i++) { if (i % 2 === 0) { X.globalAlpha = a * (.75 - .1 * i); X.beginPath(); } const w = (15 - i * 1.6) * (.7 + .3 * Math.sin(t * 1.9 + i * 1.7)), x = 298 + 3 * Math.sin(t * 1.1 + i * 2.2); X.moveTo(x - w, lv + 4 + i * 3.6); X.lineTo(x + w, lv + 4 + i * 3.6); if (i % 2) X.stroke(); } X.globalAlpha = 1; X.lineCap = 'butt'; };
SCENES.castle = {
  air: () => 1, sea: SEA + 6, won(s) { s.glee = 1e-6; },
  box: [398, 168, 22], still: 6.35,   // how much of it has to be seen: width, height, from where. still: the moment that stands for the wave with reduced motion
  start: o => ({ up: [0, 0, 0], T: 0, tg: -1, drops: [], falls: [], broke: false, hit: false, pics: o.pics }),
  set(s, d) { s.up = [...d.up]; s.T = 0; s.falls = []; },
  spot: (s, i) => [TX[i] + TW / 2, FOOT - (Math.min(HI, s.up[i] + 1) - .5) * FH],
  // under the picture the slope goes on down, as steep as it left it
  deep(c, y) { let x = 280; while (sand(x) < y) x += .5; const dy = sand(x + 1) - sand(x - 1), far = 900; c.fillStyle = 'rgb(211,160,85)'; c.beginPath(); c.moveTo(280, y - 2); c.lineTo(x, y - 2); c.lineTo(x, y); c.lineTo(x + far, y + far * dy / 2); c.lineTo(280, y + far * dy / 2); c.fill(); },
  act: {
    storey(s, i) { s.up[i]++; s.falls.push({ i, k: s.up[i] - 1, t: 0 }); return 380; },
    call(s) { s.call = 1; return 700; },   // a line that builds nothing: the towers that wait show what they want
    wave(s, d) { Object.assign(s, { T: M.pull, tg: d.i, broke: false, hit: false }); return { crash: (M.crash - M.pull) / FAST * 1000, hit: (M.hit + 1.05 - M.pull) / FAST * 1000, end: (L - M.pull) / FAST * 1000 }; },
  },
  skip(s) { if (s.T && s.tg >= 0 && s.T < M.hit + 1.05) s.up[s.tg]--; s.T = 0; },
  step(s, dt) {
    s.t += dt; if (s.glee) { const n = Math.floor(s.glee / .55); s.glee += dt; if (Math.floor(s.glee / .55) > n) burst(s, TX[n % 3] + TW / 2, FOOT - HI * FH - 14, 7, 58, FLAGS[n % 3], 0); }   // it stands: bright paper flies from one tower after the other
    if (s.call) s.call = Math.max(0, s.call - dt / .7); for (const f of s.falls) f.t += dt / .36; s.falls = s.falls.filter(f => f.t < 1); fall(s, dt, FOOT + 12); if (!s.T) return s.falls.length || s.drops.length || s.call;
    const was = s.T; s.T += dt * FAST;
    if (!s.broke && s.T > M.crash - .1) { s.broke = true; burst(s, 232, FOOT + 4, 26, 105); }
    if (!s.hit && s.T > M.hit - .18) { s.hit = true; for (let i = 2; i >= 0 && i >= s.tg; i--) if (s.up[i]) burst(s, TX[i] + TW + 2, FOOT - 2, s.up[i] >= HI ? 30 : 14, s.up[i] >= HI ? 150 : 92); }
    if (s.tg >= 0 && s.T > M.hit + .1 && s.T < M.hit + .9 && Math.random() < dt * 34 * FAST) burst(s, TX[s.tg] + TW * Math.random(), FOOT - 6, 1, 46, Math.random() < .5 ? '#c08a48' : '#a06c32', 0);
    if (s.tg >= 0 && was <= M.hit + 1.05 && s.T > M.hit + 1.05) { s.up[s.tg]--; s.gone = true; }
    if (s.T >= L) { s.T = 0; s.gone = false; } return true;
  },
  draw(s) {
    const T = s.T, t = s.t, tg = s.tg, lv = level(T, t), stop = tg < 0 ? 20 : TX[tg] - 6, w = T ? wave(T) : null, f = T ? front(T, stop) : null, melt = T && !s.gone ? sm(M.hit, M.hit + 1.05, T) : 0, wet = T ? sm(M.crash + .1, M.hit + .1, T) * (1 - sm(M.calm, L - .3, T)) : 0;
    dusk(t, s.glee); sea(t, lv, w); glow(t, lv, T ? 1 - sm(M.pull, M.roll, T) * (1 - sm(M.calm, L, T)) : 1); if (w) breaker(w, t, lv);
    still('beach', L0 - 2, FOOT - 1, 354 - L0, H - FOOT + 1, () => { X.fillStyle = shade(0, FOOT, 0, H, '#f2cf86', '#cf9a4e'); X.beginPath(); X.moveTo(L0 - 2, FOOT + 2); for (let x = L0 - 2; x <= 352; x += 4) X.lineTo(x, sand(x)); X.lineTo(352, H); X.lineTo(L0 - 2, H); X.closePath(); X.fill(); })();
    X.strokeStyle = '#8a5520'; X.lineWidth = 2; X.beginPath(); for (let x = L0 - 2; x <= shore(lv) + 2; x += 3) X.lineTo(x, sand(x)); X.stroke();
    // where water has been the sand is dark, and dries slowly
    const reach = f && f.up ? f.x : stop, dark = !T || T < M.crash ? 0 : 1 - sm(M.calm, L - .2, T); if (dark > 0) { X.fillStyle = `rgba(120,74,30,${.42 * dark})`; X.beginPath(); X.moveTo(reach, FOOT + 8); X.quadraticCurveTo(reach - 6, FOOT + 16, reach + 6, FOOT + 20); for (let x = reach + 8; x <= 320; x += 4) X.lineTo(x, Math.max(sand(x) + 1, mix(FOOT + 20, 186, sm(214, 304, x)))); for (let x = 320; x >= reach; x -= 4) X.lineTo(x, sand(x) + 1); X.fill(); }
    if (lv > SEA + 1.6) { const a = shore(SEA), b = shore(lv); X.fillStyle = `rgba(120,74,30,${.36 * sm(1.6, 4, lv - SEA)})`; X.beginPath(); for (let x = a - 3; x <= b + 14; x += 3) X.lineTo(x, sand(x) + 1); for (let x = b + 14; x >= a - 3; x -= 3) X.lineTo(x, sand(x) + 1 + 9 * Math.sin(Math.PI * cl((x - a + 3) / (b + 14 - a + 3))) ** .7); X.fill(); }
    for (let i = 0; i < 3; i++) tower(i, s.up[i], i === tg ? melt : 0, i >= tg ? wet * (s.up[i] >= HI ? .55 : 1) : 0, t, s.falls);
    if (T && tg >= 0 && T < M.hit) { X.strokeStyle = `rgba(255,120,108,${.55 + .35 * Math.sin(t * 7)})`; X.lineWidth = 2.6; rr(TX[tg] - 1, FOOT - FH - 1, TW + 2, FH + 2, 4); X.stroke(); }
    if (f) sheet(f, T, t, lv); paintDrops(s);
    for (let i = 0; i < 3; i++) { const x = TX[i] + TW / 2, y = FOOT + 14, im = s.pics[i], done = s.up[i] >= HI, z = 1 + (done || !s.call ? 0 : .32 * Math.abs(Math.sin(s.call * Math.PI * 2))); X.fillStyle = done ? '#1c6b4a' : '#0c3a56'; X.strokeStyle = T && i === tg && T < M.hit ? '#ff9a8e' : done ? '#8ff0b8' : '#eefbff'; X.lineWidth = 2; X.beginPath(); X.arc(x, y, 12.5 * z, 0, 7); X.fill(); X.stroke(); if (im.complete && im.naturalWidth) X.drawImage(im, x - 10 * z, y - 10 * z, 20 * z, 20 * z); }
  },
};
}

// ---------- the stage they all share ----------
function open(host, name, o) {   // o: calm() no motion, held() keep still for a moment (not after the win: while the bonus runs on the board, life goes on up here), seen() in sight, and what the scene itself wants
  const S = SCENES[name], [bw, bh, by] = S.box; host.innerHTML = '<i class="air"></i><canvas class="under" aria-hidden="true"></canvas><canvas class="paint" aria-hidden="true"></canvas>'; const [air, under, c] = host.children, g = c.getContext('2d'), u = under.getContext('2d'); air.className += ' ' + name;
  const pic = src => { const i = new Image(); i.onload = () => wake(); i.src = src; return i; }, s = Object.assign(S.start({ ...o, pics: (o.pics || []).map(pic) }), { t: 0 });
  let front = null, fc = null, id = 0, last = 0, drawn = 0, k = 1, d = 1, left = 0, right = 0, sky = 0, fade = null, stale = true, alive = false, won = false, over = false;   // alive: something happens here that has to be seen to its end, also while the board moves
  // The scene keeps its shape: as large as fits, on the ground. The canvas itself is as wide as the screen and begins at its upper edge, so nothing of the
  // picture ends before the screen does. Below it the last row of the picture goes on behind the board and fades there (under), so that row
  // holds nothing but ground, water or sky. Where the ground is not level there, the scene draws how it goes on itself (deep)
  const fit = () => {
    const w = host.clientWidth, h = host.clientHeight, full = document.documentElement.clientWidth, r = host.getBoundingClientRect(), high = Math.round(r.top + h); d = Math.min(2.5, devicePixelRatio || 1); if (!w || !h) return false; const W = Math.round(full * d), H = Math.round(high * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    k = Math.min(w / bw, h / bh); left = (r.left + (w - bw * k) / 2) / k; right = full / k - left; s.top = h / k - bh; sky = by - s.top - r.top / k;
    c.style.cssText = `left:${-r.left}px;top:${-r.top}px;width:${full}px;height:${high}px`; under.style.cssText = `left:${-r.left}px;top:${h - 1}px;width:${full}px;height:${Math.max(0, innerHeight - high + 1)}px`; if (S.sea) air.style.setProperty('--sea', (S.sea - sky) * k + 'px'); air.style.left = -r.left + 'px'; air.style.top = -r.top + 'px';
    if (front) { const fh = Math.max(1, Math.round(r.top + 1)); front.width = W; front.height = Math.round(fh * d); front.style.cssText = `left:${-r.left}px;top:${-r.top}px;width:${full}px;height:${fh}px`; }
    const uh = S.deep ? Math.max(2, innerHeight - high + 1) : 64; if (under.width !== full || under.height !== uh) { under.width = full; under.height = uh; stale = true; fade = u.createLinearGradient(0, 0, 0, uh); for (const [at, a] of [[0, 1], [.05, .9], [.16, .56], [.3, .28], [.55, .09], [.9, 0]]) fade.addColorStop(at, `rgba(0,0,0,${a})`); } return true;
  };
  const paint = () => { if (!c.width || c.width < 2) { if (!fit()) return; } X = g; L0 = -left; R0 = right; kit.sky = sky; X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, c.width, c.height); X.setTransform(d * k, 0, 0, d * k, left * d * k, -sky * d * k); X.lineCap = 'butt'; X.lineJoin = 'round'; X.globalAlpha = 1; const show = () => S.draw(s, X, { l: L0, r: R0, top: by - s.top, sky }); if (stale && s.drops?.length) { const was = s.drops; s.drops = []; show(); ground(); s.drops = was; X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, c.width, c.height); X.setTransform(d * k, 0, 0, d * k, left * d * k, -sky * d * k); } show(); drawn++; c.dataset.n = drawn;
    if (front) { X = fc; X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, front.width, front.height); X.setTransform(d * k, 0, 0, d * k, left * d * k, -sky * d * k); X.lineCap = 'butt'; X.lineJoin = 'round'; S.front(s, X, { sky }); X = g; if (S.fin(s)) { front.remove(); front = null; } }
    if (S.air) { const a = S.air(s).toFixed(2); if (air.style.opacity !== a) air.style.opacity = a; }
    if (stale || !(alive || s.T || drawn % 24)) ground();   // the ground hardly changes. What a wave does, a spark or a flame stays in the picture: in the last row it would become a stripe
  };
  const ground = () => { stale = false;
    const uw = under.width, uh = under.height; u.setTransform(1, 0, 0, 1, 0, 0); u.globalCompositeOperation = 'copy'; u.drawImage(c, 0, c.height - 1, c.width, 1, 0, 0, uw, uh); if (S.deep) { u.globalCompositeOperation = 'source-over'; u.setTransform(k, 0, 0, k, left * k, -(by + bh) * k); S.deep(u, by + bh); u.setTransform(1, 0, 0, 1, 0, 0); } u.globalCompositeOperation = 'destination-in'; u.fillStyle = fade; u.fillRect(0, 0, uw, uh); };
  const loop = now => {
    id = 0; if (over || !c.isConnected || !o.seen()) return; if (o.calm()) { alive = false; S.skip?.(s); s.drops = []; paint(); return; }
    const dt = Math.min(.25, (now - last) / 1000), busy = alive; if (!busy && (dt < .031 || o.held())) { if (o.held()) last = now; id = requestAnimationFrame(loop); return; }
    last = now; alive = !!S.step(s, dt); paint(); id = requestAnimationFrame(loop);
  };
  const wake = () => { if (!id && !over) { last = performance.now(); id = requestAnimationFrame(loop); } };
  const sizes = new ResizeObserver(() => { if (!over && host.contains(c) && fit()) paint(); }); sizes.observe(host); sizes.observe(document.documentElement);
  return {
    set(d) { S.set(s, d); if (fit()) paint(); wake(); },
    act(what, d) { alive = true; const r = S.act[what](s, d); wake(); return r; },
    still(what, d) { S.act[what](s, d); if (S.still) { s.T = S.still; } s.hit = s.broke = true; if (fit()) paint(); },   // one clear picture of what happens
    // where it is on the page
    spot(...a) { const [x, y] = S.spot(s, ...a); return { left: (x + left) * k, top: (y - sky) * k, width: 0, height: 0 }; },
    // front: what flies on over the panel and the title, out of the screen. busy: the ending is still to be seen
    won() { won = true; S.won?.(s); alive = true; if (S.front && !o.calm() && !front) { front = document.createElement('canvas'); front.className = 'front'; host.append(front); fc = front.getContext('2d'); fit(); } wake(); },
    get busy() { return !o.calm() && !over && (won && S.fin ? !S.fin(s) : alive); },
    get state() { return s; }, close() { over = true; sizes.disconnect(); cancelAnimationFrame(id); },
  };
}
// the three dots that show how the next step wants its line: [size, turn, pale]. After three that lay the other way (s.call, from 1 down to 0) they first
// lie like those did, pale, and then turn the way it takes
const sign = (s, t) => { const p = 1 - s.call, u = sm(.36, .6, p), v = s.call ? sm(0, .1, p) * (1 - u) : 0; return [1 + .05 * Math.sin(t * 3) + .24 * Math.sin(Math.PI * cl((p - .5) / .5)), -v * Math.PI / 2, v > .5]; };
// what the scenes in the other files draw with. The canvas comes first in each of these
const kit = { sign, cl, sm, mix, out, rnd, bez, burst, fall,
  rr: (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); },
  shade: (c, x0, y0, x1, y1, ...q) => { const g = c.createLinearGradient(x0, y0, x1, y1); q.forEach((v, i) => g.addColorStop(i / (q.length - 1), v)); return g; },
  ball: (c, x, y, r, ...q) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.1); q.forEach((v, i) => g.addColorStop(i / (q.length - 1), v)); return g; },
  // one shape: filled, then its outline. path is a string as in an SVG
  put: (c, d, fill, line, w = 2.4) => { const p = typeof d === 'string' ? new Path2D(d) : d; if (fill) { c.fillStyle = fill; c.fill(p); } if (line) { c.lineWidth = w; c.strokeStyle = line; c.stroke(p); } },
  dot: (c, x, y, r, fill, line, w = 2) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.lineWidth = w; c.strokeStyle = line; c.stroke(); } },
  drops: s => paintDrops(s), spring: (t, n = 3) => t >= 1 ? 1 : 1 - Math.cos(t * Math.PI * n) * (1 - t) ** 2,
  // where s goes to g, a little nearer every moment: the same on a fast and a slow phone
  near: (s, g, dt, v = 6) => Math.abs(g - s) < .002 ? g : s + (g - s) * (1 - Math.exp(-dt * v)),
  // an eye that blinks is a soft line for a moment, not a flat eye
  lash: (c, x, y, r, line, w = 2.2) => { c.beginPath(); c.moveTo(x - r, y - r * .1); c.quadraticCurveTo(x, y + r * .7, x + r, y - r * .1); c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = line; c.stroke(); c.lineCap = 'butt'; },
  // the surface of the sea across the whole stage
  sea(c, y, t, l, r, bottom, a = 1, col = ['#4fb4f2', '#1d6fb4'], top = '#d8f3ff') { const w = x => y + a * (1.8 * Math.sin(x * .045 + t * 1.5) + .9 * Math.sin(x * .1 - t * 2.1)); c.beginPath(); c.moveTo(l - 4, bottom); for (let x = l - 4; x <= r + 4; x += 4) c.lineTo(x, w(x)); c.lineTo(r + 4, bottom); c.closePath(); c.fillStyle = kit.shade(c, 0, y, 0, bottom, ...col); c.fill(); c.beginPath(); for (let x = l - 4; x <= r + 4; x += 4) c.lineTo(x, w(x)); c.lineWidth = 2; c.strokeStyle = top; c.stroke(); return w; } };
// a small square picture of what a scene is about: done or not yet, or what works against the player. It is drawn once
const small = {}, icon = (name, what = false) => small[name + what] ||= (() => { const e = document.createElement('canvas'), c = e.getContext('2d', { willReadFrequently: true }); e.width = e.height = 240;   // read back at once: without the graphics chip that is quicker, and the same picture every time
  c.scale(2.4, 2.4); c.lineJoin = 'round'; SCENES[name].icon(c, what); return e.toDataURL(); })();
// the goal: how the level ends, not how it is now. Bolder than the small picture, as it is seen no higher than a line of numbers, and cut to what is drawn, so that every one is equally high
const goal = name => small[name + ' goal'] ||= (() => { const e = document.createElement('canvas'), c = e.getContext('2d', { willReadFrequently: true }), n = e.width = e.height = 288; c.translate(24, 24); c.scale(2.4, 2.4); c.lineJoin = c.lineCap = 'round'; SCENES[name].goal(c);
  const { data } = c.getImageData(0, 0, n, n); let l = n, r = 0, t = n, b = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (data[(y * n + x) * 4 + 3] > 90) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
  const o = document.createElement('canvas'); o.width = r - l + 1; o.height = b - t + 1; o.getContext('2d').drawImage(e, -l, -t); return o.toDataURL(); })();
root.Scenes = { open, icon, goal, drawIcon: (name, c, what) => SCENES[name].icon(c, what), drawGoal: (name, c) => SCENES[name].goal(c), kit, add: (name, scene) => { SCENES[name] = scene; }, names: () => Object.keys(SCENES), size: name => SCENES[name].box };
})(globalThis);
