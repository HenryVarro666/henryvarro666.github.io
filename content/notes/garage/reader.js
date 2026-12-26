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

const videos=all(".lesson"), tabs=all("[data-list]");
let filter="all";
const seen=v=>v.querySelector("input").checked;
function updateLessons(){
 const count=videos.filter(seen).length;
 $("seen").textContent="已看 "+count+" / "+videos.length;
 $("seen").nextElementSibling.value=count;
 tabs.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.list===filter)));
 videos.forEach(v=>{
   v.classList.toggle("done",seen(v));
   v.hidden=(filter==="rs"&&!v.classList.contains("rs"))||(filter==="todo"&&seen(v));
 });
 all(".chapter").forEach((group,i)=>{
   const list=Array.from(group.querySelectorAll(".lesson:not([hidden])"));
   group.hidden=!list.length;
   const duration=list.reduce((sum,v)=>{
     const [m,s]=v.querySelector("time").textContent.split(":").map(Number);
     return sum+m*60+s;
   },0);
   group.querySelector(".cap span").textContent=list.length+" 节 · "+String(Math.floor(duration/60)).padStart(2,"0")+":"+String(duration%60).padStart(2,"0");
   $("jumpStage").options[i+1].disabled=group.hidden;
 });
 $("jumpStage").disabled=!videos.some(v=>!v.hidden);
 $("vhelp").textContent=({
   all:"前 14 节主课约 82 分钟，最后 4 节选看。点击课名或时间前往 YouTube，观看进度手动勾选，仅保存在当前浏览器。",
   rs:"这 8 节直接讲 C8 RS 7，保留原课号。先核对悬架配置，空气悬架车请跳过第 16 课。",
   todo:count===videos.length?"全部看完了。切回「全部」可复习或取消勾选。":"还有 "+(videos.length-count)+" 节未看。勾选后会从此视图移除，切回「全部」可恢复。"
 })[filter];
}
tabs.forEach(b=>b.onclick=()=>{filter=b.dataset.list;updateLessons()});
$("jumpStage").onchange=event=>{
 const option=event.target;
 if(option.value)$("stage"+option.value).scrollIntoView({block:"start"});
 option.value="";
};
videos.forEach(v=>{
 const b=v.querySelector("input"),k="v-"+b.value;
 b.checked=!!state[k];
 b.onchange=()=>{mark(k,b.checked);updateLessons()};
});
updateLessons();

const supplies=all(".kitrow input"),plans=all("[data-kit]"),kitKey="cc.garage.tools.v1";
const dollars=n=>"$"+(n/100).toFixed(2);
const shopping=()=>supplies.filter(el=>el.checked);
const sumKit=items=>items.reduce((n,el)=>n+Number(el.dataset.price),0);
function kitSummary(save=true){
 const chosen=shopping(),keys=chosen.map(el=>el.value);
 $("kitcount").textContent="预算 · "+chosen.length+" 项";
 $("kitcost").textContent=dollars(sumKit(chosen));
 $("kitnotice").textContent="";
 for(const p of plans)p.setAttribute("aria-pressed",String(p.dataset.kit===keys.join(" ")));
 for(const id of ["kitreview","kitcopy","kitempty"])$(id).disabled=!chosen.length;
 if(!chosen.length)toggleCart(false);
 $("kitcart").replaceChildren(...chosen.map(el=>{
   const row=el.closest(".kitrow"),line=document.createElement("div"),link=document.createElement("a"),remove=document.createElement("button");
   link.href=row.querySelector("a").href;link.target="_blank";link.rel="noopener noreferrer";
   link.textContent=el.value+"　"+row.querySelector("strong").textContent+" · "+dollars(Number(el.dataset.price))+" ↗";
   remove.textContent="移除";remove.setAttribute("aria-label","移除"+row.querySelector("strong").textContent);
   remove.onclick=()=>{el.checked=false;kitSummary()};
   line.append(link,remove);return line;
 }));
 if(save)try{localStorage.setItem(kitKey,JSON.stringify(keys))}catch{$("kitnotice").textContent="当前浏览器无法保存清单。"}
}
function toggleCart(open){
 $("kitcart").hidden=!open;$("kitreview").setAttribute("aria-expanded",String(open));
 $("kitreview").textContent=open?"收起":"看清单";
}
function chooseKit(keys,save=true){
 for(const el of supplies)el.checked=keys.includes(el.value);
 if(keys.includes("11")&&keys.includes("12"))supplies[11].checked=false;
 toggleCart(false);kitSummary(save);
}
for(const el of supplies)el.onchange=()=>{
 if(el.checked&&["11","12"].includes(el.value))supplies[el.value==="11"?11:10].checked=false;
 kitSummary();
};
for(const p of plans)p.onclick=()=>chooseKit(p.dataset.kit.split(" "));
$("kitreview").onclick=()=>toggleCart($("kitcart").hidden);
$("kitempty").onclick=()=>chooseKit([]);
$("kitcopy").onclick=async()=>{
 const items=shopping();
 const lines=items.map(el=>{
    const row=el.closest(".kitrow");
    return [el.value,row.querySelector("strong").textContent,row.querySelector(".model").textContent,dollars(Number(el.dataset.price)),row.querySelector("a").href].join(" ");
 });
 const message=["修车工具预算 · 税前 "+dollars(sumKit(items)),...lines].join("\n");
 try{await navigator.clipboard.writeText(message);$("kitnotice").textContent="已复制型号、价格和链接。"}
 catch{toggleCart(true);$("kitnotice").textContent="无法自动复制，请从清单中选择。"}
};
let kitStart;
try{kitStart=JSON.parse(localStorage.getItem(kitKey))}catch{}
chooseKit(Array.isArray(kitStart)?kitStart:["01","02"],false);
function showTools(step){
 $("kitnotice").textContent="";
 const target=/^[1-5]$/.test(step)?step:"1";
 toggleCart(false);
 all(".kitlinks a").forEach((a,i)=>{if(i+1===Number(target))a.setAttribute("aria-current","step");else a.removeAttribute("aria-current")});
 all(".kitgroup").forEach(group=>group.hidden=group.id!=="kit"+target);
 if(step)$("kitpages").previousElementSibling.scrollIntoView({block:"start"});
}

const serviceRows=all(".svitem"),serviceMiles=$("svmile");
const usPrice=n=>"$"+(n/100).toLocaleString("en-US",{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2});
const intervalPrice=(low,high)=>usPrice(low)+(low===high?"":"–"+usPrice(high));
function priceService(){
 let self=0,low=0,high=0,outsourcedLow=0,outsourcedHigh=0;
 serviceRows.forEach(row=>{
   const action=row.querySelector("select").value;
   row.classList.toggle("omit",action==="skip");
   row.classList.toggle("athome",action==="home");
   if(action==="skip")return;
   const l=Number(row.dataset.low),h=Number(row.dataset.high);
   low+=l;high+=h;
   if(action==="home")self+=Number(row.dataset.material);
   else{outsourcedLow+=l;outsourcedHigh+=h}
 });
 $("svparts").textContent=usPrice(self);
 $("svdealer").textContent=intervalPrice(low,high);
 $("svshop").textContent=intervalPrice(outsourcedLow,outsourcedHigh);
 $("svshort").textContent=$("svtotal").textContent=intervalPrice(self+outsourcedLow,self+outsourcedHigh);
 $("svsave").textContent=intervalPrice(low-outsourcedLow-self,high-outsourcedHigh-self);
}
function chooseService(){
 const step=Number(serviceMiles.value);
 $("svwhen").textContent=(step%2?"小保养 · 换油、量刹车片厚度和多点检查":"标准保养 · 含小保养，另核天窗排水及底盘等检查")+(step%3?"":"。本次还要核对 8 支火花塞");
 serviceRows.forEach((row,i)=>row.querySelector("select").value=step%Number(row.dataset.step)?"skip":i===1||i===2?"home":"shop");
 priceService();
}
serviceRows.forEach(row=>row.querySelector("select").onchange=priceService);
serviceMiles.onchange=chooseService;
serviceMiles.value="6";
chooseService();

// Mileage narrows the illustration only. All symptoms remain searchable at any mileage.
const faultInput=$("fxquery"),faultCards=all(".fxcard"),bands=all("[data-band]");
function normalizeTerm(v){return v.toLowerCase().replace(/[\s,，-]+/g,"")}
const faultIndex=faultCards.map(card=>normalizeTerm(card.textContent+" "+card.dataset.terms));
function filterFaults(){
 const q=normalizeTerm(faultInput.value);
 let visible=0;
 faultCards.forEach((card,i)=>{
   card.hidden=!!q&&!faultIndex[i].includes(q);
   if(!card.hidden)visible++;
 });
 $("fxcount").textContent=visible+" / "+faultCards.length+" 项";
 $("fxempty").hidden=visible!==0;
}
function resetFaults(){
 faultInput.value="";
 faultCards.forEach(card=>card.open=false);
 filterFaults();
}
function pickBand(band){
 bands.forEach(btn=>{
   const picked=btn.dataset.band===band;
   btn.setAttribute("aria-pressed",String(picked));
   $(btn.getAttribute("aria-controls")).hidden=!picked;
 });
}
bands.forEach(btn=>btn.onclick=()=>pickBand(btn.getAttribute("aria-pressed")==="true"?null:btn.dataset.band));
faultInput.oninput=filterFaults;
$("fxclear").onclick=()=>{resetFaults();faultInput.focus()};
filterFaults();

// Keep only checklist choices in this browser. Price entries are transient.
const ppiKey="cc.garage.ppi.1", ppiStages=all("#ppi .ppstage"), ppiRows=all("#ppi .pprow select"), ppiJobs=all(".ppjobs input");
function ppiLocalWarning(){$("pplocal").textContent="这个浏览器无法持久保存。离开前请复制检查结果。"}
try{
 const record=localStorage.getItem(ppiKey);
 if(record&&/^[0-4]{24}$/.test(record))ppiRows.forEach((s,i)=>s.value=record[i]);
}catch{ppiLocalWarning()}
function ppiSummary(save){
 const values=ppiRows.map(s=>s.value), count=n=>values.filter(v=>v===String(n)).length;
 const pending=count(0), logged=ppiRows.length-pending;
 $("ppmeter").textContent=logged+" / "+ppiRows.length;
 $("ppi").querySelector("progress").value=logged;
 ppiStages.forEach(d=>{
   const inputs=Array.from(d.querySelectorAll("select"));
   d.querySelector("summary small").textContent=inputs.filter(s=>s.value!=="0").length+" / "+inputs.length;
 });
 ppiRows.forEach(s=>s.dataset.result=s.value);
 const title=count(4)?"已有放弃项，建议停止交易":count(2)?"暂停付款，先复核待查问题":pending?"还有 "+pending+" 项未查":count(3)?"拿分项报价再谈价":"已逐项记录，请复核报告与交割文件";
 $("ppsummary").textContent=title;
 $("ppsummary").dataset.warn=(count(4)||count(2))?"yes":"no";
 $("ppsummary").append(Object.assign(document.createElement("small"),{textContent:"通过 "+count(1)+"　待核 "+count(2)+"　议价 "+count(3)+"　放弃 "+count(4)+"　未查 "+pending}));
 if(save){
  $("ppmsg").textContent="";
  try{localStorage.setItem(ppiKey,values.join(""))}catch{ppiLocalWarning()}
 }
}
function ppiPrice(){
 const extra=$("ppother");
 if(!extra.validity.valid){$("ppsum").textContent="请输入 0 至 999,999 的金额，最多两位小数。";return}
 let lo=Math.round(Number(extra.value)*100),hi=lo;
 for(const b of ppiJobs)if(b.checked){lo+=Number(b.dataset.min);hi+=Number(b.dataset.max)}
 $("ppsum").textContent="所选合计　"+intervalPrice(lo,hi);
}
ppiRows.forEach(s=>s.onchange=()=>ppiSummary(true));
ppiJobs.forEach(b=>b.onchange=ppiPrice);
$("ppother").oninput=ppiPrice;
$("ppcopy").onclick=async()=>{
 const lines=["C8 RS 7 · 购前验车",...ppiRows.map(s=>s.closest(".pprow").querySelector("h4").innerText.trim()+"　"+s.selectedOptions[0].textContent),
 ...ppiJobs.filter(b=>b.checked).map(b=>b.parentElement.textContent),$("ppother").value?"其他费用 $"+$("ppother").value:"",$("ppsum").textContent,
 "轮胎、钢盘片仅为材料估价。未检项目不能视作通过。"].filter(Boolean);
 const report=lines.join("\n");
 const former=$("ppfallback");if(former)former.remove();
 try{await navigator.clipboard.writeText(report);$("ppmsg").textContent="已复制"}
 catch{
  const reportBox=Object.assign(document.createElement("textarea"),{readOnly:true,id:"ppfallback",rows:6,value:report});
  reportBox.setAttribute("aria-label","手动复制验车结果");
  $("ppmsg").textContent="请手动复制下方内容";
  $("pplocal").after(reportBox);reportBox.select();
 }
};
$("ppreset").onclick=()=>{
 if(!window.confirm("清空这辆车的检查结果和预算，开始看下一辆车？"))return;
 ppiRows.forEach(s=>s.value="0");
 ppiJobs.forEach((b,i)=>b.checked=i===0);
 $("ppother").value="";
 $("ppfallback")?.remove();
 all("#ppi details").forEach(d=>d.open=d.id==="ppi-seller");
 ppiSummary(true);ppiPrice();
};
ppiSummary(false);ppiPrice();


// Five years, 60,000 to 110,000 miles. No personal inputs are stored.
const oconfig={"base":{"price":64000,"sale":30000,"insurance":5790,"gas":3.66,"mpg":17,"repairs":8000,"tires":2,"set":2527.96,"front":2400,"rear":2700,"oil":330,"filters":304,"plugs":417,"fluid":260,"check":150,"other":100,"bay":100,"tools":173.59,"oilkit":135.65,"kits":52.27,"fees":500,"ppi":400,"renew":100,"tax":6.25,"interest":0,"catchup":0,"oilDIY":1},"options":[{"sale":38000,"insurance":4000,"gas":3.4,"mpg":20,"repairs":3000,"tires":1,"front":2400,"rear":0},{},{"sale":25000,"insurance":8000,"gas":4.5,"mpg":15,"repairs":16000,"tires":3,"front":4000,"rear":4000}]};
function ownership(c){
 const fuel=50000/c.mpg*c.gas;
 const extra=c.price*c.tax/100+c.fees+c.ppi+4*c.renew+c.interest;
 const depreciation=c.price-c.sale;
 const tires=[[],[3],[1,4],[1,3,5]][c.tires];
 const work=diy=>{
   const oil=diy&&c.oilDIY?c.oilkit+c.bay:c.oil;
   const filters=diy?c.kits:c.filters;
   const catchup=c.catchup*(oil+filters+c.fluid+c.plugs+c.check);
   const years=[1,2,3,4,5].map(year=>{
     const upkeep=oil+c.other+(year%2===0?filters+c.fluid+c.check:0)+(year===3?c.plugs:0)+(year===1?(diy?c.tools:0)+catchup:0);
     const wear=(tires.includes(year)?c.set:0)+(year===2?c.rear:year===3?c.front:0);
     const cash=upkeep+wear+c.insurance+fuel/5+c.repairs/5;
     return {upkeep,wear,cash};
   });
   const upkeep=years.reduce((v,r)=>v+r.upkeep,0);
   const cash=years.reduce((v,r)=>v+r.cash,0);
   const total=cash+depreciation;
   return {years,upkeep,cash,total,full:total+extra,catchup}
 };
 const diy=work(true), shop=work(false);
 return {fuel,depreciation,extra,diy,shop,save:shop.total-diy.total};
}
const ocontrols=all("[data-own]"), opresets=all("[data-ocase]");
const odollar=v=>v<0?"−"+usPrice(Math.round(-v*100)):usPrice(Math.round(v*100));
function redrawCost(preset){
 const cfg={}, invalid=ocontrols.find(e=>!e.validity.valid);
 for(const e of ocontrols){
   e.setAttribute("aria-invalid",String(!e.validity.valid));
   cfg[e.dataset.own]=Number(e.value);
 }
 opresets.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.ocase===preset)));
 $("oname").textContent=(["顺利情景","基准情景","压力情景"][preset]||"自定义情景");
 $("cost").classList.toggle("oinvalid",!!invalid);
 if(invalid){
   $("otopd").textContent=$("otops").textContent="—";
   $("omond").textContent=$("omons").textContent="";
   $("osave").textContent=$("oquick").textContent="请检查「"+invalid.labels[0].querySelector("span").textContent+"」的输入，使用有效数字并保留不超过两位小数。";
   return;
 }
 const a=ownership(cfg);
 const pair=(key,x,y=x)=>{$("od-"+key).textContent=odollar(x);$("os-"+key).textContent=odollar(y)};
 pair("ins",cfg.insurance*5);pair("gas",a.fuel);pair("repair",cfg.repairs);pair("tire",cfg.set*cfg.tires);pair("brake",cfg.front+cfg.rear);pair("depr",a.depreciation);pair("add",a.extra);
 for(const k of ["upkeep","cash","total","full"])pair(k,a.diy[k],a.shop[k]);
 pair("eachyear",a.diy.total/5,a.shop.total/5);pair("eachmonth",a.diy.total/60,a.shop.total/60);
 pair("cashmonth",a.diy.cash/60,a.shop.cash/60);pair("mile",a.diy.total/50000,a.shop.total/50000);
 for(const k of ["d","s"]){
   const val=k==="d"?a.diy:a.shop;
   $("otop"+k).textContent=odollar(val.total);
   $("omon"+k).textContent=odollar(val.total/60)+" / 月";
   val.years.forEach((year,i)=>{$("o"+k+"y"+i).textContent=odollar(year.cash)});
 }
 const win=a.save>=0?"少花":"多花";
 $("osave").textContent=(cfg.oilDIY?"自换机油和双滤":"只自换双滤")+"，五年"+win+" "+odollar(Math.abs(a.save))+"，平均每月"+win+" "+odollar(Math.abs(a.save)/60);
 $("oquick").textContent="每月仅养车 · DIY "+odollar(a.diy.cash/60)+"，全送店 "+odollar(a.shop.cash/60);
 const orders=[[],[3],[1,4],[1,3,5]][cfg.tires];
 a.diy.years.forEach((_,i)=>{
   const y=i+1, jobs=[];
   if(y===1&&cfg.tools)jobs.push("DIY 工具");
   if(y===1&&cfg.catchup)jobs.push("补 60K");
   if(y%2===0)jobs.push("双滤、制动液、标准检查");
   if(y===3)jobs.push("火花塞");
   if(orders.includes(y))jobs.push("轮胎");
   if(y===2&&cfg.rear)jobs.push("后刹");
   if(y===3&&cfg.front)jobs.push("前刹");
   $("oj"+i).textContent=jobs.join("、")||"仅年度常规项";
 });
 const pieces=[["折旧",a.depreciation],["保险",5*cfg.insurance],["油费",a.fuel],["维修预留",cfg.repairs],["轮胎",cfg.set*cfg.tires],["刹车",cfg.front+cfg.rear],["保养",a.shop.upkeep]];
 $("obarbox").hidden=a.depreciation<0||a.shop.total<=0;
 $("obar").replaceChildren();$("olegend").replaceChildren();
 pieces.forEach(([label,value],i)=>{
    if(!value||$("obarbox").hidden)return;
    const part=document.createElement("i"),entry=document.createElement("span");
    part.className=entry.className="opart"+i;
    part.style.width=(100*value/a.shop.total)+"%";
    entry.textContent=label+" "+(100*value/a.shop.total).toFixed(1)+"%";
    $("obar").appendChild(part);$("olegend").appendChild(entry);
 });
}
function chooseCost(preset){
 const settings={...oconfig.base,...oconfig.options[Number(preset)]};
 ocontrols.forEach(e=>e.value=String(settings[e.dataset.own]));
 redrawCost(preset);
}
for(const e of ocontrols)e.addEventListener("input",()=>{
 if(e.dataset.own==="oilDIY")$("own-tools").value=e.value==="1"?String(oconfig.base.tools):"103.92";
 redrawCost("");
});
opresets.forEach(b=>b.onclick=()=>chooseCost(b.dataset.ocase));
$("oreset").onclick=()=>chooseCost("1");
chooseCost("1");

// Quote amounts stay on this page. Keep cents through annualization and comparison.
const quoteRows=all("#insurance [data-quote]").map(el=>{
 const row={letter:el.dataset.quote};
 el.querySelectorAll("[data-q]").forEach(e=>row[e.dataset.q]=e);
 return row;
});
function updateQuotes(){
 $("qerror").textContent="";
 const active=[];
 for(const r of quoteRows){
   const badFee=!r.fees.validity.valid, badBase=!r.base.validity.valid||(!r.base.value&&!!r.fees.value);
   r.base.setAttribute("aria-invalid",String(badBase));
   r.fees.setAttribute("aria-invalid",String(badFee));
   const invalid=badFee||badBase;
   r.annual=invalid||!r.base.value?0:
     (Math.round(Number(r.base.value)*100)+Math.round(Number(r.fees.value)*100))*(12/Number(r.term.value));
   r.apply.disabled=!r.annual;
   r.year.textContent=r.annual?usPrice(r.annual)+" / 年":"—";
   r.month.textContent=invalid?"请核对金额，最多两位小数":r.annual?usPrice(Math.round(r.annual/12))+" / 月":"折合年费 / 月均";
   if(r.annual)active.push(r);
 }
 const [a,b]=quoteRows;
 const paired=$("qdeduct").checked;
 $("qbreak").hidden=!paired;
 if(paired){
   const saving=a.annual-b.annual;
   $("qbreak").textContent=!a.annual||!b.annual?"填好 A、B 后可算多久省回多付的 $500。":
     a.carrier.selectedIndex&&b.carrier.selectedIndex&&a.carrier.value!==b.carrier.value?"请用同一家公司的两份报价比较免赔额。":
     saving>0?"B 每年少付 "+usPrice(saving)+"。按一次足额理赔多自付 $500 计算，约 "+(50000/saving).toLocaleString("zh-CN",{maximumFractionDigits:2})+" 年省回。":
     "B 没有降低保费，单看价格和免赔额，A 更有利。";
 }
 let info="填入两份同保障报价，可查看年费和五年差额。";
 if(active.length===1)info="按当前年费不变，"+active[0].letter+" 的五年保费约 "+usPrice(5*active[0].annual)+"。";
 if(active.length>1){
   active.sort((a,b)=>a.annual-b.annual);
   const low=active[0],high=active[active.length-1],delta=high.annual-low.annual;
   info=delta?low.letter+" 比 "+high.letter+" 每年少 "+usPrice(delta)+"，五年少 "+usPrice(delta*5)+"。":"已填的有效报价折合年费相同。";
   info+=paired?" 此处只比保费，出险自付另计。":" 选择前核对保障与免赔额是否一致。";
 }
 $("qdiff").textContent=info;
}
for(const r of quoteRows)r.apply.onclick=()=>{
 updateQuotes();
 if(!r.annual)return;
 if(ocontrols.some(e=>e.dataset.own!=="insurance"&&!e.validity.valid)){
   $("qerror").textContent="请先到五年成本页修正其他无效输入，再带入年费。";
   return;
 }
 $("own-insurance").value=(r.annual/100).toFixed(2);
 redrawCost("");
 history.pushState(null,"","#cost");
 show();
};
$("insurance-compare").addEventListener("input",updateQuotes);
$("qclear").onclick=()=>{
 quoteRows.forEach(r=>{
   r.base.value=r.fees.value="";
   r.term.selectedIndex=r.carrier.selectedIndex=0;
 });
 $("qdeduct").checked=false;
 updateQuotes();
};
$("qcopy").onclick=async()=>{
 const message=all("#insurance-message p").map(p=>p.textContent).join("\n\n");
 try{
   await navigator.clipboard.writeText(message);
   $("qnotice").textContent="已复制英文模板";
 }catch{
   $("qnotice").textContent="请手动选取上面的英文段落复制。";
 }
};
updateQuotes();

function show(first=false){
 const [hash,question]=location.hash.slice(1).replace(/^handbook$/, "phrases").split("/");
 const id=hash==="phrases"?"english":(["start","videos","tools","shopping","tuning","apr","service","faults","ppi","cost","insurance","scan","checks","english","library"].includes(hash)?hash:"start");
 if(id!=="english")stop();
 all("main>section").forEach(el=>el.hidden=el.id!==id);
 all("nav a").forEach(el=>{if(el.hash==="#"+id)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current")});
 const activeTab=document.querySelector("nav [aria-current]");
 if(activeTab){
   const list=activeTab.parentElement;
   if(list.scrollWidth>list.clientWidth)list.scrollLeft+=activeTab.getBoundingClientRect().left-list.getBoundingClientRect().left+activeTab.offsetWidth/2-list.clientWidth/2;
 }
 if(id==="tuning"){
   const home=question==="apr";
   $("tu-apr").hidden=!home;
   $("tu-budget").hidden=home;
   all(".tu-switch a").forEach(a=>{
     if(a.hash===(home?"#tuning/apr":"#tuning"))a.setAttribute("aria-current","page");
     else a.removeAttribute("aria-current");
   });
 }
 if(id==="shopping"){
   const mods=question==="mods";
   $("shopping-tools").hidden=mods;
   $("shopping-mods").hidden=!mods;
   const current=mods?"#shopping/mods":"#shopping";
   all("#shopping .buy-switch a").forEach(a=>{
     if(a.hash===current)a.setAttribute("aria-current","page");
     else a.removeAttribute("aria-current");
   });
 }
 if(id==="english"){
  const n=question&&/^0[1-9]$|^10$/.test(question)?Number(question)-1:Math.max(0,cur);
  if(n!==cur)scene(n);
 }
 if((id==="cost"||id==="insurance"||id==="tuning"||id==="apr")&&question&&$(id+"-"+question)){
   const guide=$(id+"-"+question);
   if(guide.tagName==="DETAILS")guide.open=true;
   guide.scrollIntoView({block:"start"});
 }else if(id==="ppi"&&question&&$("ppi-"+question)){
   const guide=$("ppi-"+question);
   if(guide.tagName==="DETAILS")guide.open=true;
   guide.scrollIntoView({block:"start"});
 }else if(id==="faults"&&question&&$("fx-"+question)?.tagName==="DETAILS"){
   const guide=$("fx-"+question);
   resetFaults();
   guide.open=true;guide.scrollIntoView({block:"start"});
 }else if(id==="service"&&question&&$("sv-"+question)){
   const guide=$("sv-"+question);
   guide.open=true;guide.scrollIntoView({block:"start"});
 }else if(id==="tools"){
   const valid=/^[1-5]$/.test(question);showTools(valid?question:null);
   if(!valid)window.scrollTo(0,document.querySelector("header").offsetHeight);
 }else if(id==="videos"&&/^\d{2}$/.test(question)&&$("video"+question)){
   filter="all";updateLessons();$("video"+question).scrollIntoView({block:"start"});
 }else if(hash==="phrases")$("phrases").scrollIntoView({block:"start"});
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
