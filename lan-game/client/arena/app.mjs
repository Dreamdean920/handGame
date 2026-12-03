import {SKILLS} from './rules.mjs';
import {detectGesture} from './gesture.mjs';
import {sequence} from './sequence.mjs';
const $=id=>document.getElementById(id);
const socket=io();
let state,lastHit,stream,model,epoch=0,frame,read;
const video=document.querySelector('video');
function resetSequence(){
  read=sequence(skillId=>socket.volatile.emit('cast',{skillId,castId:crypto.randomUUID()}));
}
function stop(){
  epoch++;
  cancelAnimationFrame(frame);
  stream?.getTracks().forEach(t=>t.stop());
  stream=null;
  video.srcObject=null;
  model?.close();
  model=null;
  $('camera').disabled=false;
  $('status').textContent='';
}
function lobby(message){
  stop();state=null;lastHit=null;
  $('room').hidden=true;$('lobby').hidden=false;$('msg').textContent=message;
}
socket.on('connect',()=>lobby('已连接，请创建或加入房间'));
socket.on('disconnect',()=>lobby('连接已断开，重连后请重新加入'));
socket.on('connect_error',()=>lobby('无法连接服务器'));
socket.on('left',lobby);
socket.on('notice',msg=>$('msg').textContent=msg);
$('create').onclick=()=>socket.connected && socket.emit('create');
$('join').onclick=()=>socket.connected && socket.emit('join',$('code').value.trim());
$('leave').onclick=()=>socket.emit('leave');
$('ready').onclick=()=>socket.emit('ready');
socket.on('state',r=>{
  if(state?.round!==r.round) resetSequence();
  state=r;
  $('lobby').hidden=true;$('room').hidden=false;
  $('title').textContent='房间 '+r.code+' · 第 '+r.round+' 局';
  $('players').innerHTML=r.players.map(p=> (p.id===socket.id?'你':'对手')+'　<progress max="100" value="'+p.hp+'"></progress> '+p.hp+' HP '+(p.ready?'已准备':'')).join('<br>');
  $('msg').textContent=r.phase==='active'?'对战中':r.phase==='ended'?(r.winner===socket.id?'你赢了':'对手获胜'):'等待双方准备';
  $('ready').hidden=r.phase==='active';
  $('ready').disabled=r.players.find(p=>p.id===socket.id).ready;
  $('ready').textContent=r.phase==='ended'?'再来一局':'准备';
  if(!r.hit) $('hit').textContent='';
  if(r.hit && lastHit!==r.hit.castId){
    const s=SKILLS.find(s=>s.id===r.hit.skillId);
    $('hit').textContent=(r.hit.from===socket.id?'你':'对手')+'施放 '+s.icon+' '+s.name+' · 命中 −25';
    $('hit').animate([{transform:'translateX(-20px)',opacity:0},{transform:'translateX(0)',opacity:1}],400);
    $('players').animate([{background:s.color},{background:'transparent'}],500);
  }
  lastHit=r.hit?.castId;
});
$('guide').innerText=SKILLS.map(s=>s.icon+' '+s.name+' · '+s.description).join('\n');
$('camera').onclick=async()=>{
  const token=++epoch;
  $('camera').disabled=true;
  try{
    $('status').textContent='正在打开摄像头并加载模型…';
    const local=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});
    if(token!==epoch){local.getTracks().forEach(t=>t.stop());return;}
    stream=local;video.srcObject=stream;await video.play();
    const {HandLandmarker,FilesetResolver}=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/+esm');
    const files=await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm');
    const detector=await HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'},runningMode:'VIDEO',numHands:2});
    if(token!==epoch){detector.close();return;}
    model=detector;
    let last=-1;
    function tick(){
      if(video.readyState>=2 && last!==video.currentTime){
        last=video.currentTime;
        const now=performance.now();
        const gesture=detectGesture(model.detectForVideo(video,now));
        $('status').textContent='当前手势 · '+gesture;
        if(state?.phase==='active') read(gesture,now);
      }
      frame=requestAnimationFrame(tick);
    }
    tick();
  }catch(err){if(token===epoch){stop();$('status').textContent='摄像头或模型加载失败，请检查 HTTPS、权限和网络：'+err.message;}}
};
