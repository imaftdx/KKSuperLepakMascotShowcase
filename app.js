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

for(let j=1;j<=4;j++)$('labels').insertAdjacentHTML('beforeend','<input maxlength=24 placeholder="Photo '+j+'">')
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
 serial++;opening=false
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
  facing=actual;source=V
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
function draw(){
g.fillStyle=bg;g.fillRect(0,0,1440,900)
if(source){let v=source===V,w=v?V.videoWidth:source.naturalWidth,h=v?V.videoHeight:source.naturalHeight,k=Math.max(1440/w,900/h)*Number($('zoom').value);if(w&&h){g.save();if(v&&facing==='user'){g.translate(1440,0);g.scale(-1,1)}g.drawImage(source,(1440-w*k)*$('offset').value/100,(900-h*k)*$('offset').value/100,w*k,h*k);g.restore()}}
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
draw();let img=new Image();img.src=F.toDataURL();await img.decode();if(key!==token)return;shots[j]=img;redo=-1;play('snap');$('flash').animate([{background:'white'},{background:'transparent'}],150);update();say('Photo '+(j+1)+' saved.');await wait(380);if(key!==token)return;if(shots.length<4)pose(shots.length)
}while($('mode').selectedIndex&&shots.length<4)
busy=false;update();if(shots.length===4)printStrip()}
$('reset').onclick=()=>{token++;stop();busy=false;shots=[];redo=-1;bg='#fff2dd';$('skip').hidden=true;active=0;chosen=0;plans=[[],[]];$('layout').selectedIndex=0;$('guideMode').selectedIndex=2;init();pose(0);update();$('note').value='';document.querySelectorAll('#labels input').forEach(e=>e.value='');say('Ready for a new strip!')}
function printStrip(){if(busy||shots.length!==4)return;let c=P.getContext('2d');c.fillStyle='#fff3e1';c.fillRect(0,0,1200,3600)
for(let y of [0,3500])for(let j=0;j<2;j++)for(let x=0;x<24;x++){c.fillStyle=(x+j)%2?'white':$('border').value;c.fillRect(x*50,y+j*50,50,50)}
c.drawImage(assets[8],360,114,480,251);c.textAlign='center'
shots.forEach((img,i)=>{let y=390+i*718;c.drawImage(img,60,y,1080,675);let t=$('labels').children[i].value.trim();if(t){c.font='46px J, Arial';c.fillStyle='#fff3e1';let w=Math.min(1050,c.measureText(t).width+48);c.fillRect(600-w/2,y+595,w,70);c.fillStyle='#075734';c.fillText(t,600,y+646,1010)}})
c.fillStyle='#075734';const message=$('note').value.trim()||'Nak Lepak? Jom KK!'
let size=96
do{c.font=size+'px J, Arial, sans-serif';size-=2}while(size>36&&c.measureText(message).width>1080)
c.textBaseline='middle';c.fillText(message,600,3370,1080);c.textBaseline='alphabetic'
$('feedback').textContent='';$('done').showModal();P.classList.remove('print');void P.offsetWidth;P.classList.add('print');play('print');setTimeout(()=>{if($('done').open)play('ding')},2000)}
$('preview').onclick=printStrip;$('back').onclick=()=>$('done').close()
$('save').onclick=()=>{let a=document.createElement('a');a.download='KK-Snap-Lepak.png';a.href=P.toDataURL();a.click()}
$('share').onclick=()=>P.toBlob(async b=>{let files=[new File([b],'KK-Snap.png',{type:'image/png'})];try{if(!navigator.canShare?.({files}))throw Error();await navigator.share({files})}catch(e){if(e.name!=='AbortError')$('feedback').textContent='Use Save PNG, then share from your photos.'}})
init();Promise.all([...Array.from({length:8},(_,i)=>'mas'+i+'.webp'),'logo.png','gasing.png'].map(async(s,i)=>{let a=assets[i]=new Image();a.src=s;await a.decode()})).then(async()=>{await document.fonts.load('96px J').catch(()=>{});ready=true;openFrame(0);loop();update();say('Tap the red shutter to take a photo.')}).catch(()=>say('Missing artwork. Reload or check the uploaded files.'))
