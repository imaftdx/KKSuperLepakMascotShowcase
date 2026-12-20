const $=id=>document.getElementById(id),F=$('frame'),g=F.getContext('2d'),V=$('video'),P=$('paper'),slots=[...document.querySelectorAll('nav button:not(#shoot)')],order=[0,1,3,2],assets=[],wait=t=>new Promise(r=>setTimeout(r,t))
let custom=false,source=null,items=[],chosen=0,shots=[],redo=-1,busy=false,skip=false,soundOn=true,bg='#fff2dd',drag=null,ready=false,token=0,music,serial=0
function play(name){if(!soundOn)return;let a=new Audio(name+'.wav');a.play().catch(()=>{})}
$('sound').onclick=()=>{$('sound').textContent=(soundOn=!soundOn)?'Sound on':'Sound off'}
const poses=['Classic','Welcome','KK Sign','Jump']
function init(){items=['Kent','Kate'].map((name,i)=>({name,id:i,p:0,show:true}));position();select(0);who(2)}
let active=0,plans=[[],[]],editing=false
function guide(){
 let m=$('guideMode').selectedIndex
 $('guide').hidden=!m||$('layout').selectedIndex===1
 $('guide').className=['','single','','trio'][m]
 $('adjust').hidden=!source
}
function remember(){if(items.length<2)return;plans[$('layout').selectedIndex][active]=items.slice(0,2).map(({x,y,s,p,flip})=>({x,y,s,p,flip}))}
function position(load=false){
 custom=false
 let solo=$('layout').selectedIndex===1
 let plan=load&&plans[+solo][active]
 items.slice(0,2).forEach((o,j)=>{
  let a=assets[o.p*2+j],ar=a&&a.width?a.width/a.height:.6
  let alone=items.slice(0,2).filter(v=>v.show).length===1
  let h=Math.min(900,730/ar),s,x,y
  if(!solo){
   const [height,top,cx]=[[[1260,76,203],[1080,101,1266]],[[1180,88,263],[920,115,1210]],[[426,28,213],[405,456,1237]],[[1230,95,279],[1060,103,1278]]][order.indexOf(o.p)][j]
   x=cx;y=top+height;s=height/h
  }else{x=alone?720:j?1440-[452,460,375,460][active]:[452,460,375,460][active];y=[890,1270,860,1160][active];s=[.96,1.38,.91,1.26][active]}
  Object.assign(o,plan?plan[j]:{s,x,y,flip:false})
  $('p'+j).selectedIndex=o.p
 })
 guide();select(chosen<items.length?chosen:0)
}
function openFrame(j){active=j;items.slice(0,2).forEach(o=>o.p=order[j]);position(true);[...$('frames').children].forEach((b,i)=>b.classList.toggle('on',i===j))}
function people(){if($('layout').selectedIndex){$('layout').selectedIndex=0;openFrame(active)}guide();$('guideMode').selectedIndex=0;guide()}
$('guideMode').onchange=()=>{if($('guideMode').selectedIndex&&$('layout').selectedIndex){$('layout').selectedIndex=0;openFrame(active)}guide()}
$('layout').onchange=()=>{if($('layout').selectedIndex)stop();else $('guideMode').selectedIndex=2;openFrame(active)}
function select(i){chosen=i;let o=items[i];$('which').textContent=o.name;$('size').value=o.s;$('remove').hidden=i<2}
function who(i){[...$('who').children].forEach((b,j)=>b.classList.toggle('on',i===j));items[0].show=i===0||i===2;items[1].show=i===1||i===2;position(true);select(i===1?1:0)}
function btn(id,t,fn){let b=document.createElement('button');b.textContent=t;b.onclick=fn;$(id).append(b);return b}
;[...$('who').children].forEach((b,i)=>b.onclick=()=>who(i))
for(let j=0;j<2;j++){$('poses').insertAdjacentHTML('beforeend','<div class=row><button id=b'+j+'>'+['Kent','Kate'][j]+'</button><select aria-label="Pose '+(j+1)+'" id=p'+j+'>'+poses.map(t=>'<option>'+t+'</option>').join('')+'</select></div>');}
for(let j=0;j<2;j++){$('b'+j).onclick=()=>select(j);$('p'+j).onchange=e=>{let prev={...items[1-j]};items[j].p=e.target.selectedIndex;position();Object.assign(items[1-j],prev);remember();select(j);draw()}}
for(let [j,c] of ['#fff2dd','#ffce28','#f7831e','#00843d','#ed1c24'].entries()){let b=btn('colors','',()=>{bg=c;stop();guide()});b.className='sw';b.style.background=c;b.title=['Cream','Yellow','Orange','Green','Red'][j]}
$('flip').onclick=()=>{items[chosen].flip=!items[chosen].flip;remember()}
$('size').oninput=e=>{custom=true;items[chosen].s=+e.target.value;remember()}
$('remove').onclick=()=>{if(chosen>=2)items.splice(chosen,1);select(0)}
$('place').onclick=()=>{position();remember();select(0)}
let facing='user',opening=false
function zoomTo(n){
 $('zoom').value=Math.max(1,Math.min(3,n)).toFixed(1)
 $('level').textContent=(+$('zoom').value).toFixed(1)+'×'
 $('minus').disabled=+$('zoom').value<=1
 $('plus').disabled=+$('zoom').value>=3
}
$('zoom').oninput=e=>zoomTo(+e.target.value)
$('minus').onclick=()=>zoomTo(+$('zoom').value-.1)
$('plus').onclick=()=>zoomTo(+$('zoom').value+.1)
$('normal').onclick=()=>zoomTo(1)
zoomTo(1)
function stop(){
 clearTimeout(orientationTimer);turningUntil=0;serial++;opening=false
 if(V.srcObject)V.srcObject.getTracks().forEach(t=>t.stop())
 V.srcObject=null;source=null;$('adjust').hidden=true;$('switchCam').hidden=true
 $('offset').value=50;zoomTo(1);update()
}
window.addEventListener('pagehide',stop)
$('clear').onclick=()=>{if(!busy){stop();$('layout').selectedIndex=1;openFrame(active);who(2);say('Mascots only')}}
async function camera(target,swap=false){
 if(busy||opening)return
 const previous=facing
 stop();opening=true;update();say('Opening camera…')
 const n=serial
 async function connect(mode,strict){
  const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:strict?{exact:mode}:{ideal:mode},width:{ideal:1920}},audio:false})
  const release=()=>stream.getTracks().forEach(t=>t.stop())
  if(n!==serial){release();return}
  const track=stream.getVideoTracks()[0]
  const actual=track.getSettings?.().facingMode||mode
  if(strict&&actual!==mode){release();throw Error('Camera unavailable')}
  V.srcObject=stream
  try{await V.play()}catch(e){release();throw e}
  if(n!==serial){release();return}
  facing=actual;source=V;if(landscapePhone())followTurn()
  if(!swap){people();select(0)}
  $('adjust').hidden=false;$('switchCam').hidden=false
  $('switchCam').textContent=facing==='user'?'Use rear camera':'Use front camera'
  say(facing==='user'?'Front camera ready.':'Rear camera ready.')
 }
 try{await connect(target,swap)}
 catch(e){
  if(n!==serial)return
  if(swap&&e.name!=='NotAllowedError'){
   try{await connect(previous,false);if(n===serial)say('No other camera available.');return}catch{}
  }
  if(n===serial){stop();say('Allow camera access on HTTPS or upload a photo.')}
 }finally{if(n===serial){opening=false;update()}}
}
$('cam').onclick=()=>camera('user')
$('switchCam').onclick=()=>camera(facing==='user'?'environment':'user',true)
$('file').onchange=async e=>{let file=e.target.files[0];if(!file)return;stop();let n=serial,img=new Image(),url=URL.createObjectURL(file);try{img.src=url;await img.decode();if(n===serial){source=img;people();select(0);say('Photo ready. Tap the shutter.')}}catch{say('Try a JPG or PNG photo.')}finally{URL.revokeObjectURL(url);e.target.value=''}}
// Browser video is normally already upright. Only compensate for a stale
// portrait stream when a handheld device is physically landscape.
function landscapePhone(){
 const axis=screen.orientation?.type
 if(!navigator.maxTouchPoints && typeof window.orientation!=='number')return false
 if(axis)return axis.startsWith('landscape')
 if(typeof window.orientation==='number')return Math.abs(window.orientation)===90
 return matchMedia('(orientation: landscape)').matches
}
function viewAngle(){
 if(!landscapePhone()||V.videoWidth>=V.videoHeight)return 0
 const angle=screen.orientation?.angle??window.orientation??90
 const sign=angle===270||angle===-90?-1:1
 return (facing==='user'?1:-1)*sign*Math.PI/2
}
let turningUntil=0,orientationTimer
function followTurn(){
 if(!V.srcObject)return
 turningUntil=performance.now()+450
 clearTimeout(orientationTimer)
 orientationTimer=setTimeout(async()=>{
  const track=V.srcObject?.getVideoTracks()[0]
  if(!track||!navigator.maxTouchPoints)return
  const horizontal=landscapePhone()
  if(horizontal===(V.videoWidth>V.videoHeight))return
  try{await track.applyConstraints({width:{ideal:horizontal?1920:1080},height:{ideal:horizontal?1080:1920},aspectRatio:{ideal:horizontal?16/9:9/16}})}catch{}
 },240)
}
screen.orientation?.addEventListener?.('change',followTurn)
window.addEventListener('orientationchange',followTurn)
matchMedia('(orientation: landscape)').addEventListener?.('change',followTurn)
V.addEventListener('resize',()=>{if(source===V)turningUntil=performance.now()+150})
function drawSource(){
 const live=source===V
 const w=live?V.videoWidth:source.naturalWidth,h=live?V.videoHeight:source.naturalHeight
 if(!w||!h||(live&&V.readyState<2))return
 const angle=live?viewAngle():0
 const width=angle?h:w,height=angle?w:h
 const k=Math.max(F.width/width,F.height/height)*Number($('zoom').value)
 const pos=Number($('offset').value)/100
 g.save()
 if(live&&facing==='user'){g.translate(F.width,0);g.scale(-1,1)}
 g.translate((F.width-width*k)*pos+width*k/2,(F.height-height*k)*pos+height*k/2)
 g.rotate(angle)
 g.drawImage(source,-w*k/2,-h*k/2,w*k,h*k)
 g.restore()
}
function draw(){
g.fillStyle=bg;g.fillRect(0,0,1440,900)
if(source)drawSource()
items.forEach((o,i)=>{if(!o.show)return
g.save();g.translate(o.x,o.y);if(o.flip)g.scale(-1,1)
if(i<2){let a=assets[o.p*2+i],ar=a.width/a.height,h=Math.min(900,730/ar)*o.s,w=h*ar;o.w=w;o.h=h;g.drawImage(a,-w/2,-h,w,h)}
else{let a=o.name==='KK'?assets[8]:o.name==='Gasing'?assets[9]:null;o.h=160*o.s;o.w=a?o.h*a.width/a.height:o.h*1.5;if(a){if(o.name==='Gasing'){g.beginPath();g.arc(0,-o.h/2,o.h/2,0,Math.PI*2);g.fillStyle='white';g.fill();g.lineWidth=8;g.strokeStyle='white';g.stroke();g.clip()}g.drawImage(a,-o.w/2,-o.h,o.w,o.h)}else{g.textAlign='center';g.fillStyle='#ed1c24';g.strokeStyle='white';g.lineWidth=9;g.font=120*o.s+'px J, sans-serif';g.strokeText(o.name,0,-o.h*.15);g.fillText(o.name,0,-o.h*.15)}}g.restore()})}
function loop(){if(ready)draw();requestAnimationFrame(loop)}
function point(e){let r=F.getBoundingClientRect();return [(e.clientX-r.left)*1440/r.width,(e.clientY-r.top)*900/r.height]}
F.onpointerdown=e=>{let [x,y]=point(e);for(let i=items.length-1;i>=0;i--){let o=items[i];if(o.show&&Math.abs(o.x-x)<o.w/2&&y<=o.y&&y>o.y-o.h){select(i);custom=true;drag=[x-o.x,y-o.y];F.setPointerCapture(e.pointerId);break}}}
F.onpointermove=e=>{if(drag){let [x,y]=point(e),o=items[chosen];o.x=Math.min(1440,Math.max(0,x-drag[0]));o.y=Math.min(900+o.h*.6,Math.max(90,y-drag[1]))}}
F.onpointerup=F.onpointercancel=()=>{if(drag)remember();drag=null}
function say(t){$('msg').textContent=t}
function pose(j){openFrame(j);F.animate([{transform:'scale(.98)'},{transform:'scale(1)'}],{duration:220})}
for(let j=0;j<4;j++)btn('frames','0'+(j+1),()=>{if(busy)return;openFrame(j);say('Editing frame '+(j+1)+'. '+(shots[j]?'Tap its thumbnail to retake.':'Your changes are saved for this frame.'))})
function update(){$('switchCam').disabled=$('cam').disabled=busy||opening;$('file').disabled=$('clear').disabled=busy;let n=shots.length;$('num').textContent='0'+n+' / 04';$('preview').hidden=n!==4;$('shoot').disabled=busy||opening||!ready||n===4&&redo<0;slots.forEach((b,i)=>{b.classList.toggle('on',redo===i);b.replaceChildren(shots[i]||'0'+(i+1))})}
slots.forEach((b,i)=>b.onclick=()=>{if(!busy&&shots[i]){redo=redo===i?-1:i;pose(redo<0?shots.length%4:i);update();say(redo<0?'Retake cancelled':'Retaking photo '+(i+1)+'. Tap the shutter.')}})
$('skip').onclick=()=>skip=true
$('shoot').onclick=async()=>{if(busy)return;busy=true;let key=token;update()
do{let j=redo>=0?redo:shots.length;if(active!==j)openFrame(j);skip=false
if($('timer').checked){$('skip').hidden=false;say('Tap the countdown to skip.');for(let t=3;t>0&&!skip;t--){$('skip').textContent=t;play('tick');for(let l=0;l<10&&!skip;l++){await wait(100);if(token!==key)return}}$('skip').hidden=true}
const deadline=performance.now()+2500
while(source===V&&(performance.now()<turningUntil||V.readyState<2||!V.videoWidth)){
 if(key!==token)return
 if(performance.now()>deadline){busy=false;update();say('Camera not ready. Please try again.');return}
 await wait(40)
}
if(key!==token)return
draw();let img=new Image();img.src=F.toDataURL();await img.decode();if(key!==token)return;shots[j]=img;redo=-1;play('shutter-v9');$('flash').animate([{background:'white'},{background:'transparent'}],150);update();say('Photo '+(j+1)+' saved.');await wait(380);if(key!==token)return;if(shots.length<4)pose(shots.length)
}while($('mode').selectedIndex&&shots.length<4)
busy=false;update();if(shots.length===4)printStrip()}
$('reset').onclick=()=>{token++;stop();busy=false;shots=[];redo=-1;bg='#fff2dd';$('skip').hidden=true;active=0;chosen=0;plans=[[],[]];$('layout').selectedIndex=0;$('guideMode').selectedIndex=2;init();pose(0);update();$('note').value='';layers=[];choose(null);$('border').value='#DE232C';$('ink').value='#196B3B';say('Ready for a new strip!')}
function paint(){let c=P.getContext('2d');c.fillStyle='#fff3e1';c.fillRect(0,0,1200,3600)
for(let y of [0,3500])for(let j=0;j<2;j++)for(let x=0;x<24;x++){c.fillStyle=(x+j)%2?'white':$('border').value;c.fillRect(x*50,y+j*50,50,50)}
c.drawImage(assets[8],360,114,480,251);c.textAlign='center'
shots.forEach((img,i)=>{let y=390+i*718;c.drawImage(img,60,y,1080,675);})
c.fillStyle=$('ink').value;const message=$('note').value.trim()||'Nak Lepak? Jom KK!'
let size=96
do{c.font=size+'px J, P';size-=2}while(size>36&&c.measureText(message).width>1080)
c.textBaseline='middle';c.fillText(message,600,3370,1080);c.textBaseline='alphabetic'
for(const o of layers){
 c.save();c.translate(o.x,o.y);c.rotate(o.angle*Math.PI/180);c.drawImage(o.img,-o.w/2,-o.h/2,o.w,o.h);c.restore()
}}
function printStrip(){if(busy||shots.length!==4)return;paint();$('feedback').textContent='';$('done').showModal();$('done').scrollTop=$('editor').scrollTop=0;P.classList.remove('print');void P.offsetWidth;P.classList.add('print');play('print');setTimeout(()=>{if($('done').open)play('ding')},2000)}
$('preview').onclick=printStrip;$('back').onclick=()=>$('done').close()
$('save').onclick=()=>{let a=document.createElement('a');a.download='KK-Snap-Lepak.png';a.href=P.toDataURL();a.click()}
$('share').onclick=()=>P.toBlob(async b=>{let files=[new File([b],'KK-Snap.png',{type:'image/png'})];try{if(!navigator.canShare?.({files}))throw Error();await navigator.share({files})}catch(e){if(e.name!=='AbortError')$('feedback').textContent='Use Save PNG, then share from your photos.'}})
init();Promise.all([...Array.from({length:8},(_,i)=>'mas'+i+'.webp'),'logo.png','kk-top-v9.png'].map(async(s,i)=>{let a=assets[i]=new Image();a.src=s;await a.decode()})).then(async()=>{await document.fonts.load('96px J').catch(()=>{});ready=true;openFrame(0);loop();update();say('Tap the red shutter to take a photo.')}).catch(()=>say('Missing artwork. Reload or check the uploaded files.'))
let layers=[],current=null,grab=null
const tones={Green:'196B3B',Orange:'E75F25',Red:'DE232C',Cream:'FCF0E0',Yellow:'FFBB0D'}
for(const [name,hex] of Object.entries(tones)){
 $('border').add(new Option('Frame · '+name,'#'+hex))
 $('ink').add(new Option('Text · '+name,'#'+hex))
}
$('border').value='#DE232C'
for(const id of ['border','ink','note'])$(id).oninput=paint
function choose(o){
 current=o;$('tools').hidden=!o
 if(o){$('scale').value=o.size;$('angle').value=o.angle}
}
function resize(o,size){
 o.size=size;let k=size/Math.max(o.img.naturalWidth,o.img.naturalHeight)
 o.w=o.img.naturalWidth*k;o.h=o.img.naturalHeight*k
}
function sticker(path,title){
 let image=new Image(),b=btn('stick','',()=>{
  const o={img:image,x:310+layers.length%3*290,y:750+718*(Math.floor(layers.length/3)%4),angle:0}
  resize(o,235);layers.push(o);choose(o);paint();$('editor').scrollTop=$('editor').scrollHeight
 })
 image.alt=title;b.title=title;b.disabled=true;image.draggable=false
 image.onload=()=>b.disabled=false;image.src=path+'.png';b.append(image)
}
for(const t of ['star','heart'])for(const [n,v] of Object.entries(tones))sticker(t+'-'+v,n+' '+t)
for(const t of ['camera','soda','drink','lightning','gasing'])sticker(t==='gasing'?'kk-top-v9':t,t)
$('del').onclick=()=>{layers=layers.filter(o=>o!==current);choose(layers.at(-1));paint()}
$('scale').oninput=e=>{if(current){resize(current,+e.target.value);paint()}}
$('angle').oninput=e=>{if(current){current.angle=+e.target.value;paint()}}
function xy(e){const r=P.getBoundingClientRect();return [(e.clientX-r.left)*1200/r.width,(e.clientY-r.top)*3600/r.height]}
P.onpointerdown=e=>{
 const [x,y]=xy(e)
 let o=[...layers].reverse().find(l=>{const a=l.angle*Math.PI/180,u=x-l.x,v=y-l.y
 return Math.abs(u*Math.cos(a)+v*Math.sin(a))<=Math.max(95,l.w/2)&&Math.abs(v*Math.cos(a)-u*Math.sin(a))<=Math.max(95,l.h/2)})
 if(!o)return
 P.setPointerCapture(e.pointerId);grab=[x-o.x,y-o.y];layers.splice(layers.indexOf(o),1);layers.push(o);choose(o);paint()
}
P.onpointermove=e=>{
 if(!grab||!current)return
 const [x,y]=xy(e);current.x=Math.max(0,Math.min(1200,x-grab[0]));current.y=Math.max(0,Math.min(3600,y-grab[1]));paint()
}
P.onlostpointercapture=P.onpointercancel=P.onpointerup=()=>grab=null
