(()=>{
"use strict";
const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
const {clips,drills}=JSON.parse($("audioData").textContent);
const num=n=>String(n+1).padStart(2,"0"), key="cc.garage.v1";
let state={};
try { const x=JSON.parse(localStorage.getItem(key));if(x&&typeof x==="object"&&!Array.isArray(x))state=x }catch{}
let cur=-1,role=-1,player=null;
function refresh(){
 const n=all(".task input:checked").length, m=drills.filter((_,i)=>state["s"+i]).length;
 for(const [id,x,total] of [["count",n,4],["spoken",m,10]]) {
   $(id).textContent="已练 "+x+" / "+total;
   $(id).nextElementSibling.value=x;
 }
 all(".task").forEach((d,i)=>{
    d.classList.toggle("done",!!state["t"+i]);
    d.querySelector("em").textContent=state["t"+i]?"✓":num(i);
 });
 drills.forEach((d,i)=>{$("scene").options[i].text=num(i)+"　"+d[0]+(state["s"+i]?"　✓":"")});
}
function mark(k,val){
 state[k]=val;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{$("storage").textContent="当前浏览器未允许存储。离开后进度会丢失。"}
 refresh();
}
drills.forEach((d,i)=>$("scene").add(new Option(d[0],String(i))));
all(".task input").forEach((b,i)=>{
 b.checked=!!state["t"+i];
 b.onchange=()=>mark("t"+i,b.checked);
});
const route=all(".task");
(route.find((_,i)=>!state["t"+i])||route[0]).open=true;
refresh();
$("copy").onclick=async()=>{
 const text=$("log").querySelector("pre");
 try{await navigator.clipboard.writeText(text.textContent);$("copynote").textContent="已复制，可粘贴到笔记。"}
 catch{const r=document.createRange();r.selectNodeContents(text);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);$("copynote").textContent="已选中模板，请用系统复制。"}
};
all("#quiz button").forEach((b,i)=>b.onclick=()=>{
 const correct=i===1;
 all("#quiz button").forEach(t=>t.setAttribute("aria-pressed",t===b?"true":"false"));
 b.classList.toggle("wrong",!correct);
 $("feedback").classList.toggle("wrong",!correct);
 $("feedback").textContent=[
 "报告中的模块是记录者。通信中断本身不能证明记录者损坏。再试一次。",
 "正确。里程相同、时间只差两秒，可以把两条记录放在一起核对。根因仍需验证。",
 "先保存完整报告和发生时的数据。清码会丢失线索，也不会修好故障。再试一次。"
 ][i];
});
function draw(r){
 $("speaker").textContent=r?"车主示范":"服务顾问";
 $("wave").replaceChildren(...clips[cur][r].peaks.map(x=>{
  const i=document.createElement("i");i.style.height=Math.max(4,Math.min(100,x))+"%";return i;
 }));
}
function labels(){
 ["ask","reply"].forEach((id,i)=>{
 const active=role===i&&player;
 $(id).textContent=(active?(player.paused?"▶ 继续":"Ⅱ 暂停"):"▶ 听")+(i?"车主示范":"顾问提问");
 });
}
function stop(){
 if(player){player.ontimeupdate=player.onended=player.onerror=null;player.pause();player.removeAttribute("src");player.load();}
 player=null;role=-1;labels();
}
function hear(r){
 if(role===r&&player&&!player.paused){player.pause();labels();return}
 if(role!==r||!player){
  stop();role=r;draw(r);
  const a=player=new Audio(clips[cur][r].url);
  a.ontimeupdate=()=>{
   const nodes=$("wave").children, p=a.currentTime/a.duration;
   for(let j=0;j<nodes.length;j++)nodes[j].classList.toggle("on",j<nodes.length*p);
  };
  a.onended=()=>{player=null;role=-1;labels();$("audioNote").textContent=r?"换个条件，试着独立说一遍。":"轮到你了，先说一遍自己的回答。"};
  a.onerror=()=>{if(player===a){stop();$("audioNote").textContent="音频无法播放，展开下方中英对照继续练习。"}};
 }
 const a=player;a.playbackRate=Number($("speed").value);
 a.play().then(()=>{if(a===player){labels();$("audioNote").textContent="正在播放"+(r?"车主示范":"顾问提问")+"…"}}).catch(()=>{if(a===player)a.onerror()});
}
function scene(n){
 stop();cur=n;
 const [,title,task,qcn,acn,tip,challenge,extra]=drills[n];
 $("scene").value=String(n);$("practiced").checked=!!state["s"+n];
 $("prev").disabled=n===0;$("next").disabled=n===drills.length-1;
 $("reveal").open=$("change").open=$("change").querySelector("details").open=false;
 for(const [k,x] of Object.entries({scenario:title,cue:task,qEn:clips[n][0].line,qCn:qcn,aEn:clips[n][1].line,aCn:acn,tip,challenge,extra}))$(k).textContent=x;
 draw(0);$("audioNote").textContent="听完问题先自己答，再对照示范。";
}
$("ask").onclick=()=>hear(0);$("reply").onclick=()=>hear(1);
$("speed").onchange=()=>{if(player)player.playbackRate=Number($("speed").value)};
$("practiced").onchange=()=>mark("s"+cur,$("practiced").checked);
$("scene").onchange=()=>location.hash="english/"+num(Number($("scene").value));
$("prev").onclick=()=>location.hash="english/"+num(cur-1);
$("next").onclick=()=>location.hash="english/"+num(cur+1);

function show(first=false){
 const [hash,question]=location.hash.slice(1).replace(/^handbook$/, "phrases").split("/");
 const id=hash==="phrases"?"english":(["start","scan","checks","english","library"].includes(hash)?hash:"start");
 if(id!=="english")stop();
 all("main>section").forEach(el=>el.hidden=el.id!==id);
 all("nav a").forEach(el=>{if(el.hash==="#"+id)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current")});
 if(id==="english"){
  const n=question&&/^0[1-9]$|^10$/.test(question)?Number(question)-1:Math.max(0,cur);
  if(n!==cur)scene(n);
 }
 if(hash==="phrases")$("phrases").scrollIntoView({block:"start"});
 else if(!first||id!=="start"){
   window.scrollTo(0,document.querySelector("header").offsetHeight);
 }

}
document.addEventListener("click",event=>{
 const a=event.target.closest('a[href^="#"]');
 if(!a||event.defaultPrevented||event.button!==0||event.ctrlKey||event.altKey||event.shiftKey||event.metaKey)return;
 event.preventDefault();
 if(location.hash!==a.hash)history.pushState(null,"",a.hash);
 show();
});
window.addEventListener("hashchange",()=>show());
window.addEventListener("pagehide",stop);
if("scrollRestoration" in history)history.scrollRestoration="manual";
show(true);
})();
