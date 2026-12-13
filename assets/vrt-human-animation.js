/* Human-motion VRT engine adapted from the user's uploaded demonstration HTML. */
window.mountVRTDemonstration=function(host,initialIndex){
 const root=host;
 root.innerHTML='<section class="vrt-motion-card"><div class="vrt-motion-heading"><div><span class="vrt-eyebrow">GUIDED HUMAN DEMONSTRATION</span><h3 id="title"></h3><p>Follow the movement at a comfortable pace. Use the level and speed controls only as advised by your clinician.</p></div><span class="vrt-motion-count">14 exercises</span></div><canvas id="c" width="600" height="500" role="img" aria-label="Animated human demonstration"></canvas><p id="cue" class="vrt-motion-cue" aria-live="polite"></p><div class="vrt-motion-controls"><button type="button" id="play" class="primary">Pause</button><button type="button" id="prev">Previous</button><button type="button" id="next">Next</button><label>Exercise<select id="pick" aria-label="Choose exercise"></select></label><label>Level<select id="lvl"><option value="0">1 · Gentle</option><option value="1">2 · Moderate</option><option value="2">3 · Advanced</option></select></label><label>Speed <output id="speedValue">1.0×</output><input id="spd" type="range" min="0.4" max="1.4" step="0.1" value="1"></label></div><section class="vrt-instruction-panel"><h4>How to perform</h4><ol id="steps"></ol><p id="dose" class="vrt-dose"></p><p id="stop" class="vrt-stop"></p></section><p class="vrt-emergency"><strong>Seek urgent medical care</strong> for sudden severe headache, new weakness or numbness, slurred speech, double vision, new hearing loss, chest pain, fainting, or sudden inability to walk.</p></section>';
 const cv=root.querySelector('#c'),g=cv.getContext('2d'),$=id=>root.querySelector('#'+id);
 let disposed=false;

const cv=document.getElementById('c'),g=cv.getContext('2d'),$=id=>document.getElementById(id);
const D=Math.PI/180,sin=Math.sin,cos=Math.cos;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),nor=a=>mul(a,1/(len(a)||1));
const Ry=(v,a)=>[v[0]*cos(a)+v[2]*sin(a),v[1],-v[0]*sin(a)+v[2]*cos(a)];
const Rx=(v,a)=>[v[0],v[1]*cos(a)-v[2]*sin(a),v[1]*sin(a)+v[2]*cos(a)];
const Rz=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a),v[2]];
let cam=0,zoom=2.6,ox=300;
const view=p=>Ry(p,-0)&&[p[0]*cos(cam)+p[2]*sin(cam),p[1],-p[0]*sin(cam)+p[2]*cos(cam)];
const pr=p=>{const q=view(p);return[ox+q[0]*zoom,470-(q[1]-q[2]*.12)*zoom,q[2]]};
function shade(c,k){const n=parseInt(c.slice(1),16);return'rgb('+[16,8,0].map(s=>Math.max(0,Math.min(255,((n>>s)&255)*k|0)))+')'}
function cap(a,b,r1,r2,c){const A=pr(a),B=pr(b),R=r1*zoom,S=r2*zoom,an=Math.atan2(B[1]-A[1],B[0]-A[0]),n=an+Math.PI/2,m=Math.max(R,S),mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2;
const G=g.createLinearGradient(mx+cos(n)*m,my+sin(n)*m,mx-cos(n)*m,my-sin(n)*m);G.addColorStop(0,shade(c,.75));G.addColorStop(.45,shade(c,1.12));G.addColorStop(1,shade(c,.82));
g.fillStyle=G;g.beginPath();g.arc(A[0],A[1],R,an+Math.PI/2,an-Math.PI/2);g.arc(B[0],B[1],S,an-Math.PI/2,an+Math.PI/2);g.closePath();g.fill()}
function poly(pts,fill,stroke){g.beginPath();pts.map(pr).forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}}
function line(a,b,c,w,dash){const A=pr(a),B=pr(b);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.setLineDash(dash||[]);g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke();g.setLineDash([])}
function ik(a,b,l1,l2,h){let v=sub(b,a),d=Math.min(len(v),l1+l2-.01);d=Math.max(d,Math.abs(l1-l2)+.01);const n=nor(v),x=(l1*l1-l2*l2+d*d)/(2*d),y=Math.sqrt(Math.max(0,l1*l1-x*x)),p=nor(sub(h,mul(n,dot(h,n))));return[add(a,add(mul(n,x),mul(p,y))),add(a,mul(n,d))]}
const base={p:[0,89,0],turn:0,lean:0,side:0,twist:0,hy:0,hp:0,lf:[10,6,0],rf:[-10,6,0],lh:[22,-55,3],rh:[-22,-55,3],br:0,smile:1};
function person(P,o={}){
const T=v=>Ry(Rx(Rz(Ry(v,P.twist*D),P.side*D),P.lean*D),P.turn*D),H=v=>T(Ry(Rx(v,P.hp*D),P.hy*D));
const pel=P.p,neck=add(pel,T([0,50,0])),ch=add(pel,T([0,36,0])),waist=add(pel,T([0,16,0])),head=add(neck,add(T([0,6,0]),H([0,10,1])));
const shirt=o.shirt||'#2f8f8a',pants='#35476b',skin=o.skin||'#c98d68',hair=o.hair||'#2b1d18',items=[];
const put=(pts,fn,bias=0)=>items.push({z:pts.reduce((s,p)=>s+view(p)[2],0)/pts.length+bias,fn});
[[1,P.lf,P.lh,P.lw],[-1,P.rf,P.rh,P.rw]].forEach(([s,foot,hl,hw])=>{
const hip=add(pel,T([9*s,0,0])),[kn,an]=ik(hip,foot,43,42,T([0,0,1]));
put([hip,kn],()=>cap(hip,kn,8,5.6,pants));put([kn,an],()=>cap(kn,an,5.6,3.6,pants));
const toe=add(an,Ry([s,-2,13],P.turn*D));put([an,toe],()=>cap(an,toe,4,3.4,'#e8e4de'),.5);
const sh=add(neck,T([17*s,-6,0])),target=hw||add(neck,T(hl)),[el,wr]=ik(sh,target,30,28,T([s,-.4,-.7]));
put([sh,el],()=>{cap(sh,el,5,3.7,skin);cap(sh,add(sh,mul(sub(el,sh),.55)),5.8,4.7,shirt)});
put([el,wr],()=>{cap(el,wr,3.7,2.4,skin);cap(wr,add(wr,mul(nor(sub(wr,el)),6)),2.9,2,skin)})});
put([pel,ch,neck],()=>{const b=P.br*2.5;cap(add(pel,T([5,0,0])),add(pel,T([-5,0,0])),9,9,pants);cap(pel,waist,12,10.5,shirt);cap(waist,ch,10.5,13.5+b,shirt);cap(ch,add(neck,T([0,-7,0])),13.5+b,10,shirt);cap(add(neck,T([12,-6,0])),add(neck,T([-12,-6,0])),6.5,6.5,shirt);cap(neck,add(neck,T([0,8,1])),4.6,4.2,skin)});
put([head],()=>{
const at=(x,y,z)=>add(head,H([x*9.4,y*11.8,z*10])),face=(x,y)=>[x,y,Math.sqrt(Math.max(0,1-x*x-y*y))],nz=(x,y,z)=>view(H([x,y,z]))[2];
const C=pr(head),R=10.3*zoom,G=g.createRadialGradient(C[0]-R*.3,C[1]-R*.4,2,C[0],C[1],R*1.3);G.addColorStop(0,shade(skin,1.15));G.addColorStop(1,shade(skin,.8));
g.fillStyle=G;g.beginPath();g.ellipse(C[0],C[1],R*.95,R*1.12,0,0,7);g.fill();
g.fillStyle=hair;for(let i=0;i<420;i++){const y=1-2*(i+.5)/420,r=Math.sqrt(1-y*y),a=i*2.39996,x=r*cos(a),z=r*sin(a);if((y>.68||(z<.15&&y>-.35)||(z<-.45&&y>-.7))&&nz(x,y,z)>-.12){const q=pr(at(x,y,z));g.beginPath();g.arc(q[0],q[1],2.1*zoom,0,7);g.fill()}}
[-1,1].forEach(s=>{if(nz(s,0,0)>-.15){const q=pr(at(s*1.02,-.05,-.05));g.fillStyle=shade(skin,.9);g.beginPath();g.ellipse(q[0],q[1],2*zoom,3*zoom,0,0,7);g.fill()}});
[-1,1].forEach(s=>{const e=face(s*.38,.05),f=nz(...e);if(f>.15){const q=pr(at(...e)),w=Math.min(1,f+.15);g.fillStyle='#fff';g.beginPath();g.ellipse(q[0],q[1],2.3*zoom*w,1.35*zoom,0,0,7);g.fill();g.fillStyle='#241610';g.beginPath();g.arc(q[0]+(P.ex||0)*1.2*zoom*w,q[1]-(P.ey||0)*zoom,.95*zoom,0,7);g.fill();line(at(...face(s*.22,.26)),at(...face(s*.56,.25)),hair,1.8)}});
if(nz(0,-.1,1)>0){line(at(0,.08,.99),at(0,-.22,1.17),shade(skin,.68),2.5);line(at(0,-.22,1.17),at(.1,-.27,.98),shade(skin,.68),2.5)}
if(nz(0,-.5,.85)>.1){line(at(...face(-.25,-.48)),at(...face(0,-.53)),'#8d4a44',2.4);line(at(...face(0,-.53)),at(...face(.25,-.48)),'#8d4a44',2.4)}},3);
return{items,head,neck,H}}
function draw(figs){figs.flatMap(f=>f.items).sort((a,b)=>a.z-b.z).forEach(i=>i.fn())}
function box(x1,x2,y1,y2,z1,z2,c){const v=(x,y,z)=>[x,y,z],side=cos(cam)>=0?z2:z1,xs=sin(cam)>0?x1:x2;
poly([v(x1,y1,side),v(x2,y1,side),v(x2,y2,side),v(x1,y2,side)],shade(c,.85));poly([v(xs,y1,z1),v(xs,y1,z2),v(xs,y2,z2),v(xs,y2,z1)],shade(c,.72));poly([v(x1,y2,z1),v(x2,y2,z1),v(x2,y2,z2),v(x1,y2,z2)],shade(c,1.08))}
function legs(x1,x2,z1,z2,h){[x1,x2].forEach(x=>[z1,z2].forEach(z=>line([x,0,z],[x,h,z],'#6d5a48',5)))}
function chair(){legs(-20,20,-24,12,45);box(-22,22,43,48,-27,14,'#a87b55');box(-22,22,62,95,-29,-25,'#a87b55');line([-20,48,-27],[-20,66,-27],'#6d5a48',5);line([20,48,-27],[20,66,-27],'#6d5a48',5)}
function bed(z1){legs(-30,30,z1+4,90,44);box(-33,33,42,55,z1,95,'#9fb8d4')}
function rail(z,w=38){[-w,w].forEach(x=>line([x,0,z],[x,95,z],'#8a949b',5));line([-w,95,z],[w,95,z],'#a9763f',9)}
function screen(t,sp,z,kind){const q=(u,v)=>[u,v,z],c=[q(-32,95),q(32,95),q(32,185),q(-32,185)];poly(c,'#f4f7f8','#33474d');g.save();g.beginPath();c.map(pr).forEach(p=>g.lineTo(p[0],p[1]));g.clip();
if(kind){for(let i=0;i<48;i++){const u=((i*23+t*sp)%70)-35,v=100+(i*37)%82;const p=pr(q(u,v));g.fillStyle=i%2?'#2f6f86':'#d28b2c';g.beginPath();g.arc(p[0],p[1],5,0,7);g.fill()}}else for(let u=-44;u<44;u+=14){const a=u+(t*sp)%14;poly([q(a,95),q(a+6,95),q(a+6,185),q(a,185)],'#47747f')}g.restore()}
function card(p){const q=(x,y)=>add(p,[x,y,0]);poly([q(-7,-7),q(7,-7),q(7,7),q(-7,7)],'#ffd257','#6b4a00');line(q(-4,-4),q(4,4),'#222',4);line(q(-4,4),q(4,-4),'#222',4)}
function topView(yaw,targets,active){const cx=82,cy=108;g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.roundRect(10,10,144,148,12);g.fill();g.fillStyle='#12343b';g.font='bold 14px sans-serif';g.textAlign='center';g.fillText('Seen from above',cx,30);g.fillText('L',24,cy+5);g.fillText('R',140,cy+5);
targets.forEach((t,i)=>{const x=cx-t[0]*1.4,y=cy-t[1];if(i===active){g.strokeStyle='#0b6e75';g.setLineDash([5,4]);g.lineWidth=2;g.beginPath();g.moveTo(cx,cy);g.lineTo(x,y);g.stroke();g.setLineDash([])}g.fillStyle=i===active?'#e59b12':'#aaa';g.fillRect(x-7,y-5,14,10)});
g.save();g.translate(cx,cy+8);g.rotate(-yaw*D);g.fillStyle='#c98d68';g.beginPath();g.moveTo(-6,-15);g.lineTo(0,-27);g.lineTo(6,-15);g.fill();g.beginPath();g.arc(0,0,17,0,7);g.fill();g.fillStyle='#2b1d18';g.beginPath();g.arc(0,2,14,0,Math.PI);g.fill();g.restore()}
const P=o=>Object.assign({},base,o),wave=(t,T)=>sin(t*2*Math.PI/T);
const sitP={p:[0,56,-6],lf:[11,6,36],rf:[-11,6,36],lh:[14,-44,24],rh:[-14,-44,24]};
const hold={lh:[20,-40,26],rh:[-20,-40,26]};
function stance(L){return[{lf:[13,6,0],rf:[-13,6,0]},{lf:[5,6,0],rf:[-5,6,0]},{lf:[4,6,11],rf:[-4,6,-9]}][L]}
function gaze(t,L,mode,standing){cam=50*D;ox=250;
const T=[3,2.2,1.6][L],s=wave(t,T),yaw=25*s,tx=mode===2?-10*s:0,tg=[tx,standing?155:122,standing?52:48];
if(standing){rail(-22,30)}else chair();
const o=standing?Object.assign({},stance(L),{lh:[24,-48,-8]}):Object.assign({},sitP);
o.hy=yaw;o.ex=Math.max(-1,Math.min(1,-(yaw-Math.atan2(tx,55)/D)/28));
if(mode===2)o.rw=[tx-2,tg[1]-12,tg[2]-3];else line([0,0,tg[2]+3],[0,tg[1]-7,tg[2]+3],'#8a949b',4);
const f=person(P(o));draw([f]);line(add(f.head,f.H([0,1,11])),tg,'#0b6e75',2,[6,5]);card(tg);topView(yaw,[[tx,55]],0);
const dir=s>0?'left':'right';return mode===2?`Head ${dir}, target ${s>0?'right':'left'}. Eyes stay on the X.`:`Head turns ${dir}. Eyes stay on the X.`}
const E=[];
const ex=(name,steps,dose,stop,o)=>E.push(Object.assign({name,steps,dose,stop},o));
ex('VOR X1: stationary target',['Sit tall. Place an X at eye level, about an arm’s length away.','Look at the centre of the X.','Turn your head left and right in a small arc, keeping the X sharp.','Slow down if the X blurs or jumps. Rest until symptoms settle.'],'Common starting point: 30–60 seconds, 3 times a day. Your clinician sets the dose.','Stop for neck pain, or symptoms that stay worse for more than 20–30 minutes.',{run:(t,L)=>gaze(t,L,1)});
ex('VOR X2: moving target',['Sit tall and hold the X at arm’s length.','Move the X one way while your head turns the opposite way.','Keep both movements small and your eyes on the X.','Progress to this only when VOR X1 is comfortable.'],'Common starting point: 30 seconds, 2–3 times a day.','Stop and go back to VOR X1 if you cannot keep the X clear.',{run:(t,L)=>gaze(t,L,2)});
ex('Eye–head shifts between two targets',['Place two targets at eye level, one each side.','Look at one target with head and eyes together.','Move your eyes to the other target first.','Then turn your head to follow, keeping your eyes on it.'],'About 10 shifts each way, 2–3 times a day.','Rest if you feel sick or your vision stays blurred.',{run:(t,L)=>{cam=35*D;ox=270;chair();const T=[3.6,2.8,2][L],n=Math.floor(t/T),f=(t%T)/T,to=n%2?-1:1,k=Math.min(1,Math.max(0,(f-.25)/.35)),yaw=28*(-to+2*to*k*k*(3-2*k)),eye=f<.1?-to:to,A=[[30,122,42],[-30,122,42]];
const p=person(P(Object.assign({},sitP,{hy:yaw,ex:Math.max(-1,Math.min(1,-(eye*35-yaw)/40))})));A.forEach(a=>line([a[0],0,a[2]],a,'#8a949b',3));draw([p]);A.forEach(card);line(add(p.head,p.H([0,1,11])),A[eye>0?0:1],'#0b6e75',2,[6,5]);topView(yaw,[[30,42],[-30,42]],eye>0?0:1);return f<.1?'Rest your eyes on this target':f<.25?'1. Eyes move first':f<.62?'2. Head follows':'Hold, both on target'}});
ex('Graded head turns (habituation)',['Sit with your back supported and feet flat.','Turn your head gently to one side, then the other.','Return to the middle and notice your symptoms.','Make turns bigger or faster only when the current level feels easy.'],'5 turns each way. Aim for mild symptoms that settle within a few minutes.','Do not force your neck. Stop for pain, pins and needles or faintness.',{run:(t,L)=>{cam=15*D;ox=300;chair();const T=[7,5,3.5][L],y=[22,35,50][L]*wave(t,T);draw([person(P(Object.assign({},sitP,{hy:y})))]);topView(y,[],0);return Math.abs(y)<6?'Through the middle':y>0?'Turn gently left':'Turn gently right'}});
ex('Visual-motion exposure (low intensity)',['Sit supported, facing a screen with a slow moving pattern.','Keep your head still and breathe normally.','Watch for a short time, then look at something still.','Increase time or speed one step at a time.'],'Start with 30 seconds. Keep symptoms mild.','Look away and stop if symptoms rise quickly, or you get a migraine. Skip if you have photosensitive epilepsy.',{run:(t,L)=>{cam=55*D;ox=230;chair();screen(t,[5,11,20][L],75);draw([person(P(sitP))]);return'Watch calmly. Head stays still.'}});
ex('Supported standing: weight shifts',['Stand facing a sturdy counter, feet hip-width apart, hands resting on it.','Shift your weight slowly over your right foot.','Return through the middle, then shift over your left foot.','Keep both feet flat and your body upright.'],'10 shifts each side, once or twice a day.','Sit down if your knees buckle or you feel faint.',{run:(t,L)=>{cam=12*D;ox=300;const s=wave(t,[7,5.5,4.5][L]),x=[5,8,11][L]*s;draw([person(P({p:[x,88,0],side:-3*s,lf:[13,6,0],rf:[-13,6,0],lw:[18,97,27],rw:[-18,97,27]}))]);rail(29);return Math.abs(s)<.25?'Middle':s>0?'Weight over your left foot':'Weight over your right foot'}});
ex('Sit-to-stand practice',['Sit near the front of a stable chair, feet slightly back.','Lean forward, nose over toes.','Push through your feet and stand up.','Stand still until steady.','Reach your hips back and sit down slowly.'],'5 repetitions, building to 10. Use armrests or hands on thighs if needed.','Do not walk off while dizzy.',{cam:80,ox:290,props:chair,keys:[[3,0,{p:[0,56,-4],lf:[10,6,24],rf:[-10,6,24],lh:[18,-45,20],rh:[-18,-45,20]}],[2.5,1,{p:[0,58,0],lean:42}],[2.5,2,{p:[0,89,22],lean:0,lh:[22,-55,3],rh:[-22,-55,3]}],[3,3,{}],[2,4,{p:[0,68,4],lean:38,lh:[18,-45,20],rh:[-18,-45,20]}],[2,4,{p:[0,56,-4],lean:0}]]});
ex('Walking progression',['Walk beside a wall or counter you can touch.','Level 1: short, slow steps looking ahead.','Level 2: a comfortable, even pace with arms swinging.','Level 3: add slow head turns while walking.'],'Start with 2–5 minutes and add a minute as tolerated.','Stop if you veer badly or nearly fall. Have someone beside you at first.',{run:(t,L)=>{cam=68*D;ox=300;const T=[2.2,1.6,1.4][L],S=[10,18,18][L];line([-40,95,-90],[-40,95,90],'#a9763f',8);for(let z=-80;z<80;z+=30){const a=(((z+80-t*S*3.3/T)%160)+160)%160-80;line([30,0,a],[-30,0,a],'#9ab4b8',2)}
const foot=ph=>{const u=((t/T+ph)%1+1)%1;return u<.6?[0,6,S*(1-u/.3)]:[0,6+8*sin((u-.6)/.4*Math.PI),-S*cos((u-.6)/.4*Math.PI)]},a=foot(0),b=foot(.5),sw=(a[2]-b[2])*.45;a[0]=8;b[0]=-8;
draw([person(P({p:[0,87+1.5*Math.abs(cos(t/T*2*Math.PI)),0],lean:4,lf:a,rf:b,lh:[22,-54,3-sw],rh:[-22,-54,3+sw],hy:L===2?30*wave(t,5):0}))]);return L===2?'Walk and turn your head slowly':'Heel first, eyes ahead'}});
ex('Comfortable paced breathing',['Sit supported with shoulders relaxed and hands on your tummy.','Breathe in gently through your nose for about 4 seconds.','Breathe out slowly for about 6 seconds.','Do not take big breaths. Comfort matters more than the count.'],'2–5 minutes, whenever helpful.','Return to normal breathing if you feel tingly or light-headed.',{run:(t,L)=>{cam=30*D;ox=300;chair();const u=t%10,b=u<4?(1-cos(u/4*Math.PI))/2:(1+cos((u-4)/6*Math.PI))/2;g.strokeStyle='#0b6e75';g.lineWidth=4;g.beginPath();g.arc(510,90,25+40*b,0,7);g.stroke();draw([person(P(Object.assign({},sitP,{br:b,lh:[5,-35,17+b*3],rh:[-5,-37,17+b*3]})))]);return u<4?'Breathe in… '+(1+u|0):'Breathe out… '+(u-3|0)}});
ex('PPPD: graded visual-motion and balance',['Stand on a firm floor with a counter within reach.','Level 1: feet apart, very slow pattern.','Level 2: feet together, slightly faster pattern.','Level 3: one foot half ahead. Look at the pattern, then rest.'],'20–60 seconds, 3 rounds. Change only one thing at a time.','Stop if symptoms surge and do not settle with rest. Never practise unsupported if you might fall.',{run:(t,L)=>{cam=55*D;ox=220;rail(-22,30);screen(t,[4,9,16][L],75,1);draw([person(P(Object.assign({p:[wave(t,4),88.5,0],lh:[23,-48,-12]},stance(L))))]);return'Stand tall, soft knees, watch the moving dots'}});
ex('Vestibulopathy: gaze stability and balance',['Stand with a counter or sturdy support behind or beside you.','Choose your stance: apart (1), together (2), half-tandem (3).','Look at the X and turn your head, keeping it clear.','Hold the support whenever you need to.'],'Guidelines suggest at least 12 minutes a day of gaze exercises in total for recent vestibular loss (20 if long-standing), split into short bouts.','Stop if you are about to lose balance, or symptoms stay high.',{run:(t,L)=>gaze(t,L,1,1)});
ex('BPPV: clinician-selected repositioning (example: right-ear Epley)',['A clinician tests which ear and canal are involved, for example with the Dix–Hallpike test.','Sitting on the couch, your head is turned 45° to the right.','You are laid back quickly, head slightly below the couch. Hold 30–60 seconds.','Head is turned 90° to the left. Hold.','You roll onto your left side, face angled down. Hold.','You are helped to sit up. Stay seated until steady.'],'This is one example. Other ears and canals need different manoeuvres.','Do not try this yourself unless a clinician has assessed you and taught you. Tell them first about neck, back, blood vessel or retina problems.',{cam:75,ox:300,props:()=>bed(-44),helper:1,keys:[[4,0,{p:[0,63,0],lf:[9,60,80],rf:[-9,60,80],lh:[18,-48,14],rh:[-18,-48,14]}],[4,1,{hy:-45}],[7,2,{p:[0,64,0],lean:-90,hp:-22}],[6,3,{hy:45}],[7,4,{twist:90,p:[0,70,0]}],[3,5,{turn:90,twist:0,lean:0,hy:0,hp:8,p:[6,63,0],lf:[45,6,-9],rf:[45,6,9]}],[3,5,{}]]});
ex('Ménière’s disease: balance recovery',['Practise only between attacks, next to a sturdy counter.','Rest your fingertips on it and stand tall.','Sway gently forward and back from your ankles.','Level 2: feet together. Level 3: one foot half ahead.'],'30 seconds, 3–5 times.','Do not exercise during a vertigo attack. Sit or lie down safely. Report changes in hearing promptly.',{run:(t,L)=>{cam=65*D;ox=280;const s=wave(t,6);box(27,42,88,94,-35,45,'#a9763f');legs(30,39,-30,40,88);draw([person(P(Object.assign({p:[0,88,3*s],lean:3*s,lw:[28,96,14],rh:[-22,-54,3]},stance(L))))]);return s>0?'Sway gently forward':'Sway gently back'}});
ex('Orthostatic dizziness: staged position change',['Lie down. Pump your ankles and squeeze your legs.','Sit up slowly on the edge of the bed, feet on the floor.','Stay seated for about 1 minute. Pump ankles again.','Stand up with support nearby.','Stand still for about 1 minute before walking.'],'Use every time you get up. The animation shortens the waiting times.','If you feel faint or vision greys, sit or lie down at once. Repeated fainting or falls need a medical check.',{cam:72,ox:300,props:()=>bed(-82),keys:[[4,0,{p:[0,64,0],lean:-90,lf:[9,59,82],rf:[-9,59,82],lh:[20,-55,0],rh:[-20,-55,0]}],[1,0,{lf:[9,65,82],rf:[-9,65,82]}],[1,0,{lf:[9,59,82],rf:[-9,59,82]}],[4,1,{turn:90,lean:5,p:[18,63,0],lf:[55,6,-10],rf:[55,6,10],lh:[22,-52,4],rh:[-22,-52,4]}],[5,2,{lean:0}],[1.5,3,{lean:35,p:[25,66,0]}],[2,3,{lean:0,p:[50,89,0],lf:[52,6,-10],rf:[52,6,10]}],[5,4,{}]]});
let i=0,L=0,t=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,speed=1,last=0,cur=-1;
function timeline(e){let prev=P(e.keys[0][2]),s=0;return e.keys.map(([d,st,o])=>{const to=Object.assign({},prev,o),k={d,st,from:prev,to,at:s};prev=to;s+=d;return k})}
const mix=(a,b,k)=>Array.isArray(a)?a.map((v,j)=>v+(b[j]-v)*k):typeof a==='number'?a+(b-a)*k:b;
function keyed(e){const total=e.tl.reduce((s,k)=>s+k.d,0),u=t%total,k=e.tl.find(k=>u<k.at+k.d);let f=Math.min(1,(u-k.at)/Math.min(2,k.d));f=f*f*(3-2*f);const o={};for(const n in k.to)o[n]=mix(k.from[n],k.to[n],f);
cam=e.cam*D;ox=e.ox;e.props();const me=person(P(o)),figs=[me];
if(e.helper){const h=me.head;figs.push(person(P({p:[60,89,h[2]*.6],turn:-90,lean:25,lf:[60,6,h[2]*.6-10],rf:[60,6,h[2]*.6+10],lw:add(h,[9,0,-7]),rw:add(h,[9,0,7])}),{shirt:'#e9eef2',skin:'#a86f4e',hair:'#4a3426'}))}
draw(figs);setStep(k.st);return e.steps[k.st]}
function setStep(n){if(n===cur)return;cur=n;[...$('steps').children].forEach((li,j)=>li.setAttribute('aria-current',j===n))}
function render(){const e=E[i];g.clearRect(0,0,600,500);g.fillStyle='rgba(18,52,59,.1)';g.beginPath();g.ellipse(300,472,210,18,0,0,7);g.fill();zoom=2.35;const c=e.keys?keyed(e):e.run(t,L);if($('cue').textContent!==c)$('cue').textContent=c}
function choose(n){i=(n+E.length)%E.length;t=0;cur=-1;const e=E[i];$('title').textContent=(i+1)+'. '+e.name;cv.setAttribute('aria-label','Animated demonstration: '+e.name);
$('steps').innerHTML='';e.steps.forEach((s,j)=>{const li=document.createElement('li');li.textContent=s;if(e.keys){li.className='click';li.tabIndex=0;li.onclick=li.onkeydown=ev=>{if(ev.type==='click'||ev.key==='Enter'){const k=e.tl.find(k=>k.st===j);t=k.at+Math.min(2,k.d);render()}}}$('steps').append(li)});
$('dose').textContent=e.dose;$('stop').textContent=e.stop;$('lvl').disabled=!!e.keys||i===8;$('pick').value=i;render()}
 E.forEach((e,n)=>$('pick').add(new Option((n+1)+'. '+e.name.split(' (example')[0],n)));
 const label=()=>$('play').textContent=playing?'Pause':'Play';
 $('play').onclick=()=>{playing=!playing;label()};
 $('prev').onclick=()=>choose(i-1);$('next').onclick=()=>choose(i+1);
 $('pick').onchange=e=>choose(+e.target.value);
 $('lvl').onchange=e=>{L=+e.target.value;t=0;render()};
 $('spd').oninput=e=>{$('speedValue').textContent=(+e.target.value).toFixed(1)+'×';speed=+e.target.value};
 label();choose(initialIndex||0);
 (function loop(now=0){if(disposed)return;if(playing){t+=Math.min(.05,(now-last)/1000||0)*speed;render()}last=now;requestAnimationFrame(loop)})();
 return function(){disposed=true;playing=false};
};
