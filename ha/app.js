(function(){
"use strict";
var API="https://script.google.com/macros/s/AKfycbzOggo6vn1SITKTjNkYjnmqVdOFE0bfM3_w5ejadLpozF6VgZV9y_hopTKh--iO3WIY3A/exec";
if(location.hostname==="localhost")API="http://localhost:8787";
var $=function(i){return document.getElementById(i)},KEY="ha.v1";
var D=null,X=[],byCode={},admin=false,view={k:"home"},busy=0;
var ZH={main:"藥品表",rare:"很少開",stop:"沒在開了",todo:"待整理"};
function h(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt(0)+";"})}

// 首頁目錄：大類 → 分類（用名字開頭認，認不出來的放「其他」）
var GRP=[["呼吸",["鼻水","鼻噴","咳嗽","氣喘","吸入","藥水"]],["感染",["抗生素","抗病毒"]],["慢性病",["血壓","血脂","血糖","血液","痛風","甲狀腺","攝護腺"]],["腸胃止痛",["腸胃","退燒止痛","類固醇"]],["神經",["神經病","頭暈","管制"]],["外用",["藥膏","眼"]],["其他",["維他命","戒菸","其他"]]];
var SHORT={"鼻水":"鼻水","鼻噴":"鼻噴","咳嗽":"咳嗽","氣喘":"氣喘","吸入":"吸入","抗病毒":"流感、病毒","血壓":"血壓","血液":"循環","腸胃":"腸胃","退燒止痛":"止痛、肌鬆","類固醇":"類固醇","頭暈":"頭暈","藥膏":"藥膏","眼":"眼耳口","維他命":"維他命"};
// ---------- 找藥 ----------
// 平常講的話 → 分類（@）或成份
var TALK={
"止咳":"@咳嗽 noscapine codeine dextromethorphan levodropropizine benzonatate","咳":"@咳嗽","化痰":"@咳嗽 acetylcysteine ambroxol bromhexine carbocisteine","去痰":"@咳嗽","祛痰":"@咳嗽","痰":"@咳嗽",
"胃藥":"@腸胃","胃":"@腸胃","制酸":"magnesium alumin bismuth calcium","消脹氣":"simethicone dimethicone dimethylpolysiloxane","脹氣":"simethicone dimethicone dimethylpolysiloxane mosapride","止瀉":"loperamide bismuth kaolin smectite pectin racecadotril","拉肚子":"loperamide bismuth kaolin smectite pectin racecadotril","腹瀉":"loperamide bismuth kaolin smectite pectin racecadotril",
"便秘":"sennoside senna bisacodyl magnesium lactulose macrogol prucalopride","軟便":"sennoside senna bisacodyl magnesium lactulose macrogol","止吐":"metoclopramide domperidone dimenhydrinate ondansetron prochlorperazine","想吐":"metoclopramide domperidone dimenhydrinate ondansetron prochlorperazine","吐":"metoclopramide domperidone dimenhydrinate ondansetron","胃食道逆流":"prazole fexuprazan vonoprazan famotidine","ppi":"prazole","h2":"famotidine cimetidine ranitidine nizatidine","腸躁":"mebeverine otilonium pinaverium","胃痙攣":"hyoscine hyoscyamine dicyclomine mebeverine","解痙":"hyoscine hyoscyamine dicyclomine mebeverine",
"退燒":"acetaminophen ibuprofen diclofenac","發燒":"acetaminophen ibuprofen diclofenac","止痛":"@止痛","消炎":"@止痛","消炎止痛":"@止痛","肌肉鬆弛":"chlorzoxazone eperisone tolperisone baclofen orphenadrine methocarbamol carisoprodol chlormezanone tizanidine","肌鬆":"chlorzoxazone eperisone tolperisone baclofen orphenadrine methocarbamol carisoprodol chlormezanone tizanidine","普拿疼":"acetaminophen","nsaid":"ibuprofen diclofenac naproxen celecoxib etoricoxib meloxicam mefenamic ketoprofen piroxicam etodolac nabumetone",
"流鼻水":"@鼻水","鼻水":"@鼻水","鼻塞":"pseudoephedrine xylometazoline oxymetazoline phenylephrine","過敏":"@鼻水 @鼻噴","抗組織胺":"cetirizine loratadine fexofenadine chlorpheniramine cyproheptadine dexchlorpheniramine desloratadine levocetirizine hydroxyzine bilastine rupatadine ebastine","癢":"cetirizine loratadine fexofenadine chlorpheniramine cyproheptadine levocetirizine hydroxyzine crotamiton doxepin","鼻噴":"@鼻噴","噴鼻":"@鼻噴",
"喉嚨痛":"benzydamine flurbiprofen ibuprofen diclofenac","口內膏":"口內膠","嘴破":"口內膏 口內膠 benzydamine","眼藥水":"@眼","眼藥":"@眼","耳朵":"@眼","耳滴":"@眼","漱口水":"benzydamine chlorhexidine",
"氣喘":"@氣喘 @吸入","喘":"@氣喘 @吸入","擴張":"@氣喘 @吸入","支氣管":"@氣喘 @吸入","吸入":"@吸入","吸的":"@吸入","類固醇":"@類固醇 prednisolone dexamethasone betamethasone methylprednisolone triamcinolone fluticasone budesonide mometasone clobetasol hydrocortisone beclomethasone",
"血壓":"@血壓","高血壓":"@血壓","降壓":"@血壓","心臟":"@血壓","利尿":"furosemide hydrochlorothiazide spironolactone indapamide bumetanide trichlormethiazide","血脂":"@血脂","膽固醇":"@血脂","三酸甘油脂":"fenofibrate gemfibrozil omega","史他汀":"statin","血糖":"@血糖","糖尿病":"@血糖","胰島素":"insulin","腸泌素":"glutide","瘦瘦針":"glutide tirzepatide","排糖":"gliflozin","sglt2":"gliflozin","dpp4":"gliptin","抗凝血":"clopidogrel aspirin warfarin xaban dabigatran ticagrelor dipyridamole","抗血栓":"clopidogrel aspirin warfarin xaban dabigatran","通血路":"clopidogrel aspirin","阿斯匹靈":"aspirin","arb":"sartan","acei":"april","ccb":"dipine diltiazem verapamil",
"安眠":"zolpidem zopiclone estazolam flunitrazepam triazolam brotizolam lormetazepam nitrazepam flurazepam","安眠藥":"zolpidem zopiclone estazolam flunitrazepam triazolam brotizolam lormetazepam nitrazepam flurazepam","睡覺":"zolpidem zopiclone estazolam flunitrazepam triazolam brotizolam","失眠":"zolpidem zopiclone estazolam flunitrazepam triazolam brotizolam","鎮定":"zepam zolam","抗焦慮":"zepam zolam oxazolam","焦慮":"zepam zolam oxazolam","憂鬱":"@神經病","抗憂鬱":"@神經病","情緒":"@神經病","精神":"@神經病","管制":"@管制","管藥":"@管制",
"抗生素":"@抗生素 cillin cef ceph mycin floxacin cycline sulfamethoxazole","消炎藥":"@抗生素 @止痛","抗黴菌":"conazole terbinafine nystatin ciclopirox","黴菌":"conazole terbinafine nystatin ciclopirox","香港腳":"conazole terbinafine","灰指甲":"terbinafine itraconazole ciclopirox amorolfine","抗病毒":"@抗病毒 acyclovir","流感":"oseltamivir baloxavir @抗病毒","皰疹":"clovir","帶狀皰疹":"clovir","克流感":"oseltamivir","新冠":"paxlovid nirmatrelvir molnupiravir",
"藥膏":"@藥膏","外用":"@藥膏","擦的":"@藥膏","抹的":"@藥膏","藥水":"@藥水","糖漿":"@藥水","喝的":"@藥水","小孩":"@藥水","貼布":"patch 貼","酸痛":"@止痛 piroxicam diclofenac",
"頭暈":"@頭暈","眩暈":"@頭暈","暈車":"dimenhydrinate diphenidol","偏頭痛":"triptan ergotamine flunarizine @頭暈","痛風":"@痛風","降尿酸":"febuxostat allopurinol benzbromarone","尿酸":"febuxostat allopurinol benzbromarone","甲狀腺":"@甲狀腺","攝護腺":"@攝護腺","頻尿":"fenacin mirabegron flavoxate oxybutynin tolterodine","泌尿":"@攝護腺 fenacin mirabegron flavoxate","壯陽":"denafil dalafil","戒菸":"@戒菸","戒煙":"@戒菸","維他命":"@維他命","維生素":"@維他命","鈣片":"calcium","鐵":"iron ferr","葉酸":"folic","驅蟲":"mebendazole albendazole pyrantel","蟯蟲":"mebendazole albendazole pyrantel"};
function nz(s){return String(s||"").normalize("NFKC").toLowerCase().replace(/[\s\-_.,()（）［］\[\]'"’“”/／、，。＋+]/g,"")}
var F=[["c",100],["a",92],["n",80],["z",70],["i",64],["h",50],["g",46],["x",45],["m",34],["w",20]];
function index(){
 X=[];byCode={};
 ["main","rare","stop","todo"].forEach(function(k){(D.L[k]||[]).forEach(function(o){
  var x={o:o,k:k,use:+String(o.q12||0).replace(/,/g,"")||0,t:{}};
  F.forEach(function(f){x.t[f[0]]=f[0]==="a"?String(o.a||"").split("、").map(nz).filter(Boolean):[nz(o[f[0]])].filter(Boolean)});
  x.words=(o.n+" "+(o.i||"")+" "+(o.z||"")).toLowerCase().split(/[^a-z0-9]+/).filter(function(w){return w.length>3});
  X.push(x);[o.c].concat(String(o.a||"").split("、")).forEach(function(c){if(c&&!byCode[c])byCode[c]=x});byCode[o.c]=byCode[o.c].o.c===o.c?byCode[o.c]:x;
 })});
}
function far(a,b,m){ // 差幾個字（含相鄰對調），超過 m 就算了
 if(Math.abs(a.length-b.length)>m)return 9;var p2,p=[],c,i,j;for(j=0;j<=b.length;j++)p[j]=j;
 for(i=1;i<=a.length;i++){c=[i];for(j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],p2[j-2]+1)}p2=p;p=c}return p[b.length]}
function one(x,t){
 var s=0,i,j,f,v,q;
 for(i=0;i<F.length;i++){f=F[i];for(j=0;j<x.t[f[0]].length;j++){v=x.t[f[0]][j];q=v.indexOf(t);if(q<0)continue;
  s=Math.max(s,f[1]+(v===t?60:q===0?22:0)-(f[0]==="c"||f[0]==="a"?(q>0?45:Math.min(12,v.length-t.length)):0))}}
 return s}
function talk(x,t){var w=TALK[t]||(t.length>2&&t.slice(-1)==="藥"?TALK[t.slice(0,-1)]:0);if(!w)return 0;return w.split(" ").some(function(p){return p[0]==="@"?(x.o.g||"").indexOf(p.slice(1))>=0:(x.t.i[0]||"").indexOf(nz(p))>=0||(x.t.n[0]||"").indexOf(nz(p))>=0})?58:0}
function fuzzy(x,t){if(!/^[a-z0-9]{4,}$/.test(t))return 0;var m=t.length>7?2:1,b=9;x.words.forEach(function(w){b=Math.min(b,far(t,w,m),w.length>t.length?far(t,w.slice(0,t.length),m):9)});return b<=m?30-b*8:0}
var CJK=/[\u3400-\u9fff]/;
function hit(x,t){return Math.max(one(x,t),talk(x,t))}
function split(t){ // 「類固醇藥膏」沒有空格也拆得開
 var r=[],w="",i=0,n,p;if(!CJK.test(t))return null;
 while(i<t.length){for(n=Math.min(6,t.length-i);n>0;n--){p=t.substr(i,n);if(TALK[p]||(n>1&&D.cats.some(function(c){return c.indexOf(p)>=0})))break}
  if(n){if(w){r.push(w);w=""}r.push(p);i+=n}else w+=t[i++]}
 if(w)r.push(w);return r.length>1?r:null}
function search(q){
 var T=q.normalize("NFKC").trim().replace(/([\u3400-\u9fff])([A-Za-z0-9])/g,"$1 $2").replace(/([A-Za-z0-9])([\u3400-\u9fff])/g,"$1 $2").split(/\s+/).map(nz).filter(Boolean),all=nz(q),res,loose=false;
 if(!T.length)return{r:[]};
 function run(T,fz){var out=[];X.forEach(function(x){var s=0,i,v;for(i=0;i<T.length;i++){v=hit(x,T[i])||(fz?fuzzy(x,T[i]):0);if(!v){s=0;break}s+=v}
   v=one(x,all);if(v&&T.length>1)s=Math.max(s,v+80*T.length);if(s)out.push({x:x,s:s/T.length})});return out}
 res=run(T);
 if(!res.length){var T2=[];T.forEach(function(t){T2=T2.concat(X.some(function(x){return hit(x,t)})?[t]:split(t)||[t])});if(T2.length>T.length){res=run(T2);T=T2}}
 if(!res.length){res=run(T,true);loose=res.length>0}
 var P={main:0,rare:6,stop:14,todo:3};
 res.forEach(function(r){r.s+=Math.min(14,Math.log(r.x.use+1)*1.5)-P[r.x.k]-(r.x.o.x?200:0)});
 res.sort(function(a,b){return b.s-a.s||b.x.use-a.x.use});
 var ex=res.length&&(nz(res[0].x.o.c)===all||res[0].x.t.a.indexOf(all)>=0);
 return{r:res.map(function(r){return r.x}),loose:loose,exact:ex}}

// ---------- 畫面 ----------
var EX="藥局沒有這個藥，開外籤專用";
function sub(o){var a=[];if(o.z)a.push(h(o.z));if(o.i)a.push(h(o.i)+(o.s?" "+h(o.s):""));return a.join("<br>")}
function cs(c,w,m){c=String(c);return Math.min(m,Math.floor(w/(c.length*.43)))}
function more(o,w){return String(o.a||"").split("、").filter(Boolean).map(function(c){return"<i"+(w?" style='font-size:"+cs(c,w,20)+"px'":"")+">"+h(c)+"</i>"}).join("")}
function row(x,o2){var o=x.o,s=sub(o);
 if(x.k==="stop")s="<em>沒在開了"+(o.w?"，現在開 "+h(o.w):"")+"</em>"+(s?"<br>"+s:"");
 else if(x.k==="rare")s="<em>很少開</em>"+(o.l?"，上次 "+h(o.l):"")+(s?"<br>"+s:"");
 if(o.m)s+=(s?"<br>":"")+h(o.m);
 if(o.x)s="<strong class='ex'>"+EX+"</strong>"+s;
 return"<div class='row"+(x.k==="stop"?" off":"")+"'><button data-c='"+h(o.c)+"'><span class='code' style='font-size:"+cs(o.c,92,32)+"px'>"+h(o.c)+more(o,92)+"</span><span class='tx'><b>"+h(o.n)+"</b><small>"+s+"</small></span></button>"+
  (admin&&x.k!=="main"?"<button class='back' data-mv='"+h(o.c)+"'>移回</button>":"")+"</div>"}
function hd(t,n,low){return"<h2 class='hd"+(low?" low":"")+"'>"+h(t)+(n==null?"":"<i>"+n+"</i>")+"</h2>"}
var CH="<p class='ch'><span>院內代碼</span><span>藥名</span></p>";
function groups(r,t){var g={main:[],rare:[],stop:[],todo:[]},s="";r.forEach(function(x){g[x.k].push(x)});
 if(t)s+=hd(t,g.main.length+g.todo.length);
 var c=CH,m=g.main.length+g.todo.length;if(m){s+=c;c=""}
 s+=g.main.concat(g.todo).map(row).join("");
 if(g.rare.length)s+=hd("很少開",g.rare.length,1)+c+g.rare.map(row).join("");
 if(g.rare.length)c="";
 if(g.stop.length)s+=hd("沒在開了",g.stop.length,1)+c+g.stop.map(row).join("");return s}
function draw(){
 var app=$("app"),L=$("list"),home=view.k==="home";
 document.documentElement.classList.toggle("admin",admin);
 document.querySelector("meta[name=theme-color]").content=admin?"#A8201A":"#FFFFFF";
 app.classList.toggle("listing",!home);$("pit").hidden=!home;L.hidden=home;$("clr").hidden=home;$("q").placeholder=home?"院內代碼、藥名、成份都能找":"再找一個";
 $("adm").hidden=!admin;
 if(D){
  $("alert").hidden=!D.warn;$("alert").textContent=D.warn||"";
  $("say").innerHTML="<b>"+D.L.main.concat(D.L.rare).filter(function(o){return !o.x}).length+"</b><span>種藥現在有在開<br>"+(admin?"管理中，改錯都能復原":D.old?"沒網路，這是 "+h(D.old)+" 的":h((String(D.src||"").match(/～\s*([\d/]+)/)||[])[1]||"")+" 更新"+(D.note?"，"+h(D.note):""))+"</span>";
  if(admin)$("adm").innerHTML="<button data-v='add'>新增藥</button><button data-v='err'>勘誤<i>"+D.err.length+"</i></button><button data-v='todo'>待整理<i>"+D.L.todo.length+"</i></button><button data-v='rare'>很少開<i>"+D.L.rare.length+"</i></button><button data-v='stop'>沒在開<i>"+D.L.stop.length+"</i></button><button data-v='log'>修改紀錄</button><button class='out' data-v='out'>離開管理</button>";
 }else $("say").innerHTML=busy?"<span>正在拿藥品表</span>":"";
 if(home){if(D)pour();return}
 var s="",r;
 if(!D)s="<div class='none'><b>還沒拿到藥品表</b>連上網路後再開一次。</div>";
 else if(view.k==="q"){
  r=search(view.q);
  if(!r.r.length)s="<div class='none'><b>找不到「"+h(view.q)+"」</b>少打幾個字，或換成份、中文名試試。</div>";
  else{
   if(r.loose)s+="<div class='none' style='padding:16px 16px 12px'>沒有「"+h(view.q)+"」，是不是這個？</div>";
   var t=r.r[0],o=t.o,rest=r.r;
   if(t.k!=="stop"&&(r.exact||r.r.length<=12||view.q.length>2)&&!TALK[nz(view.q)]){
    rest=r.r.slice(1);
    s+="<button class='best' data-c='"+h(o.c)+"'><span class='lb'>院內代碼</span><span class='code' style='font-size:min("+cs(o.c,86,27)+"vw,84px)'>"+h(o.c)+"</span>"+(o.a?"<span class='code mo'>"+more(o)+"</span>":"")+"<b>"+h(o.n)+"</b>"+(o.x?"<strong class='ex'>"+EX+"</strong>":"")+"<small>"+sub(o)+(t.k==="rare"?"<br>很少開":"")+(o.m?"<br>"+h(o.m):"")+"</small></button>"}
   s+=groups(rest)}
 }else if(view.k==="g"){r=X.filter(function(x){return x.o.g===view.g}).sort(use);s=groups(r,view.g)}
 else if(view.k==="rare"||view.k==="stop"||view.k==="todo"){
  r=X.filter(function(x){return x.k===view.k});
  s=hd(ZH[view.k],r.length)+(r.length?CH+r.map(row).join(""):"<div class='none'>"+(view.k==="todo"?"沒有要整理的。診所出現新藥時會先放在這裡，等你決定放哪一類。":"現在是空的。")+"</div>")}
 else if(view.k==="ext"){r=X.filter(function(x){return x.o.x});s=hd("外籤專用",r.length)+CH+r.map(row).join("")}
 else if(view.k==="help")s=help();
 else if(view.k==="rx")s=rxPage();
 else if(view.k==="err")s=errs();else if(view.k==="log")s=logs();else if(view.k==="add")s=addForm();
 L.innerHTML=s}
function use(a,b){return b.use-a.use}

// ---------- 一張藥 ----------
function parts(i){return String(i||"").toLowerCase().split(/\s*\+\s*|、/).map(function(s){return s.replace(/\(.*?\)/g,"").trim()}).filter(function(s){return s.length>3})}
function card(code,pt){
 var x=byCode[code],C=$("card"),was=C.hidden;if(!x){C.hidden=true;return}
 var o=x.o,W=Math.min(innerWidth,620)-40,s,p=parts(o.i),same;
 var m=document.createElement("canvas").getContext("2d");m.font="900 100px Code";
 var fs=Math.min(W/m.measureText(o.c).width*100,120);
 s="<div class='in'><div class='up'><div class='bar'><span>"+h(x.k==="main"?o.g:(x.k==="stop"||x.k==="todo"?ZH[x.k]:"很少開，"+(o.g||"")))+"</span><button class='x' data-x aria-label='關掉'><svg viewBox='0 0 20 20'><path d='M4 4l12 12M16 4L4 16'/></svg></button></div>"+
  "<span class='lb'>院內代碼</span><span class='code' style='font-size:"+Math.floor(fs)+"px'>"+h(o.c)+"</span>"+(o.a?"<p>一樣的藥，院內代碼也可以打&ensp;"+o.a.split("、").map(function(a){return"<span>"+h(a)+"</span>"}).join("")+"</p>":"")+"</div>"+(o.x?"<p class='exb'>"+EX+"</p>":"")+"<div class='dn'>"+
  "<h2>"+h(o.n)+"</h2>"+(o.z?"<p class='z'>"+h(o.z)+"</p>":"")+(o.i?"<p class='ing'>"+h(o.i)+(o.s?"<span>"+h(o.s)+"</span>":"")+"</p>":"");
 if(x.k==="stop"){var n=(String(o.w||"").match(/^[^（(、\s]+/)||[""])[0],nx=byCode[n];
  s+="<p class='stopn'>沒在開了。"+(o.w?"現在開 "+(nx?"<button data-c='"+h(nx.o.c)+"'>"+h(o.w)+"</button>":h(o.w)):"")+"</p>"}
 if(o.m)s+="<p class='note'>"+h(o.m)+"</p>";
 var N=[];if(o.p&&o.p!=="—")N.push([o.p,"健保價"]);if(o.q3)N.push([o.q3,"近 3 個月開"]);if(o.q12)N.push([o.q12,"近一年開"]);
 if(N.length)s+="<dl class='nums'>"+N.map(function(a){return"<div><dd"+(/^[\d.,]+$/.test(a[0])?"":" class='t'")+">"+h(a[0])+"</dd><dt>"+a[1]+"</dt></div>"}).join("")+"</dl>";
 var e=[];if(o.h&&o.h!=="—")e.push("健保碼 "+h(o.h));if(o.l)e.push("最後一次開 "+h(o.l));if(e.length)s+="<p class='etc'>"+e.join("<br>")+"</p>";
 if(admin)s+=manage(x);
 same=p.length?X.filter(function(y){if(y===x)return false;var q=parts(y.o.i);return q.some(function(a){return p.indexOf(a)>=0})}):[];
 same.sort(function(a,b){return(a.k==="stop")-(b.k==="stop")||b.use-a.use});
 if(same.length)s+="<h3>有一樣的成份</h3><div class='same'>"+same.slice(0,12).map(function(y){return"<button data-c='"+h(y.o.c)+"'><span class='code' style='font-size:"+cs(y.o.c,96,29)+"px'>"+h(y.o.c)+more(y.o,96)+"</span><span>"+h(y.o.n)+(y.o.x?"<strong class='ex'>"+EX+"</strong>":"")+"<small>"+h(y.o.i)+" "+h(y.o.s||"")+(y.k==="main"?"":"，"+ZH[y.k])+"</small></span></button>"}).join("")+"</div>";
 C.style.cssText="--x:"+(pt?pt[0]:innerWidth/2)+"px;--y:"+(pt?pt[1]:innerHeight/2)+"px";
 C.innerHTML=s+"</div></div>";C.hidden=false;C.scrollTop=0;
 if(pt){C.classList.remove("open");void C.offsetWidth;C.classList.add("open")}
 if(was||pt)C.focus({preventScroll:true})}

// ---------- 放到桌面的教學 ----------
var UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1),AND=/Android/.test(UA),
 DESK=!!(navigator.standalone||matchMedia("(display-mode:standalone)").matches),
 INAPP=/ Line\//i.test(UA)?"LINE":/MessengerForiOS|MessengerLite|Orca-Android|FBAN\/Messenger/.test(UA)?"Messenger":/FBAN|FBAV|FB_IAB/.test(UA)?"Facebook":/Instagram/.test(UA)?"Instagram":/MicroMessenger/.test(UA)?"微信":"",
 ENV=INAPP?"in":IOS?(/CriOS/.test(UA)?"ic":/FxiOS|EdgiOS|OPiOS|DuckDuckGo/.test(UA)?"io":"is"):AND?(/SamsungBrowser/.test(UA)?"as":"ac"):"pc",
 BR=IOS?"Safari":"Chrome",LINK=location.origin+location.pathname,ask=null;
addEventListener("beforeinstallprompt",function(e){e.preventDefault();ask=e;if(D&&(view.k==="help"||view.k==="home"))draw()});
function install(){if(!ask){nav({k:"help"});return}var a=ask;ask=null;a.prompt();if(a.userChoice)a.userChoice.then(function(c){if(c&&c.outcome!=="accepted")ask=a;if(D)draw()})}
addEventListener("appinstalled",function(){ask=null;try{localStorage.setItem("ha.tip","1")}catch(e){}if(D)draw();say("放好了，之後從桌面打開就好")});
function ic(k){return"<svg class='ic' viewBox='0 0 24 24' aria-hidden='true'>"+{share:"<path d='M12 15V3M8 6.5L12 2.8l4 3.7M7.5 10H5v11h14V10h-2.5'/>",plus:"<rect x='4' y='4' width='16' height='16' rx='3.5'/><path d='M12 8.5v7M8.5 12h7'/>",dots:"<path d='M5 12h.01M12 12h.01M19 12h.01'/>",vdots:"<path d='M12 5v.01M12 12v.01M12 19v.01'/>",bars:"<path d='M4 7h16M4 12h16M4 17h16'/>"}[k]+"</svg>"}
var HOW={
 is:["iPhone、iPad 用 Safari 開",["點下面的分享 "+ic("share")+"。沒看到的話，先點 "+ic("dots")+"，裡面就有「分享」","往下滑，點「加入主畫面」"+ic("plus"),"如果有「網頁 App」的開關，讓它開著","點右上角的「加入」"]],
 ic:["iPhone 用 Chrome 開",["點網址旁邊的分享 "+ic("share"),"往下滑，點「加入主畫面」"+ic("plus"),"點「加入」"]],
 io:["iPhone 用其他瀏覽器開",["點分享 "+ic("share")+"，通常在選單裡","找「加入主畫面」"+ic("plus")+"，點「加入」","找不到的話，改用 Safari 開這個網頁再做"]],
 ac:["Android 用 Chrome 開",["點右上角的 "+ic("vdots"),"點「加到主畫面」，有的手機寫「安裝應用程式」","點「安裝」或「新增」"]],
 as:["三星手機內建的瀏覽器",["點右下角的 "+ic("bars"),"點「新增網頁至」，選「主螢幕」","點「新增」"]],
 pc:["電腦用 Chrome 或 Edge 開",["看網址那一列的最右邊，點安裝的圖示","點「安裝」，桌面就會出現圖示"]]};
function steps(k){return"<ol class='how'>"+HOW[k][1].map(function(t){return"<li><span>"+t+"</span></li>"}).join("")+"</ol>"}
function help(){
 var s=hd("放到手機桌面"),o;
 if(DESK)return s+"<div class='form'><p class='lead'>已經放好了，你現在就是從桌面打開的。</p></div>";
 s+="<div class='form'>";
 if(INAPP){
  s+="<p class='exb hb'>你現在是在 "+INAPP+" 裡面看，這裡沒辦法放到桌面</p><p class='lead'>要先換成 "+BR+" 打開，再放到桌面。</p><h3>第一步：換成 "+BR+"</h3><div class='go'>"+
   (INAPP==="LINE"||AND?"<a class='btn' href='"+h(INAPP==="LINE"?LINK+"?openExternalBrowser=1":"intent://"+location.host+location.pathname+"#Intent;scheme=https;package=com.android.chrome;end")+"'>用瀏覽器打開</a>":"")+"<button class='btn q' data-do='copy'>複製網址</button></div>"+
   "<p class='s2'>按了沒反應的話，點畫面角落的 "+ic(IOS?"dots":"vdots")+"，選「用預設瀏覽器開啟」。或是複製網址，自己貼到 "+BR+"。</p><h3>第二步：在 "+BR+" 裡放到桌面</h3>"+steps(IOS?"is":"ac");
  o=IOS?"is":"ac"
 }else{
  o=ENV;s+="<p class='lead'>放好之後，點桌面的圖示就能開，不用再找網址。</p><h3>"+HOW[o][0]+"</h3>"+(ask?"<div class='go'><button class='btn' data-do='install'>直接放到桌面</button></div><p class='s2'>沒有成功的話，照下面做：</p>":"")+steps(o)}
 s+="<h3>其他手機怎麼放</h3>";
 ["is","ic","ac","as","pc"].filter(function(k){return k!==o}).forEach(function(k){s+="<details><summary>"+HOW[k][0]+"</summary>"+steps(k)+"</details>"});
 if(!INAPP)s+="<details><summary>從 LINE 點連結開的</summary><p class='s2'>LINE 裡面的瀏覽器不能放到桌面。點畫面角落的選單，選「用預設瀏覽器開啟」，換成 Safari 或 Chrome 之後再放。</p></details>";
 return s+"</div>"}
function tipbar(){var no=0;try{no=sessionStorage.getItem("ha.tip")||(!INAPP&&localStorage.getItem("ha.tip"))}catch(e){}
 if(DESK||no||ENV==="pc")return"";
 return"<div class='tip"+(INAPP?" bad":"")+"'><button data-v='"+(ask?"install":"help")+"'>"+(ask?"放到手機桌面，下次點一下就開。<u>直接放</u>":INAPP?"你是用 "+INAPP+" 開的，不能放到桌面。<u>看怎麼換</u>":"放到手機桌面，下次點一下就開。<u>看怎麼放</u>")+"</button><button class='x' data-v='notip' aria-label='不要再顯示'><svg viewBox='0 0 20 20'><path d='M4 4l12 12M16 4L4 16'/></svg></button></div>"}

// ---------- 換頁（手機的上一頁也會動） ----------
function nav(v,rep){view=v;history[rep?"replaceState":"pushState"]({v:v},"");draw();$("list").scrollTop=0}
function openCard(c,e){var b=e&&e.clientX?[e.clientX,e.clientY]:[innerWidth/2,innerHeight/2];history.pushState({v:view,c:c},"");cur=c;$("q").blur();card(c,b)}
var cur=null;
addEventListener("popstate",function(e){var s=e.state||{v:{k:"home"}};view=s.v;cur=s.c||null;
 if(view.k!=="q")$("q").value="";else if(document.activeElement!==$("q"))$("q").value=view.q;
 if(cur)card(cur);else{$("card").hidden=true;$("card").innerHTML=""}
 var t=$("list").scrollTop;draw();$("list").scrollTop=t});
function home(){$("q").value="";$("q").blur();if(view.k!=="home")nav({k:"home"})}
$("q").addEventListener("input",function(){var q=this.value;if(!q.trim()){if(view.k!=="home")nav({k:"home"},view.k==="q");return}nav({k:"q",q:q.trim()},view.k==="q")});
$("find").addEventListener("submit",function(e){e.preventDefault();$("q").blur()});
$("clr").onclick=home;
$("list").addEventListener("scroll",function(){if(document.activeElement===$("q")&&this.scrollTop>30)$("q").blur()},{passive:true});
$("list").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
 if(b.dataset.rx)return rxDo(b.dataset.rx,b.dataset.a);
 if(b.dataset.mv)return bring(byCode[b.dataset.mv]);
 if(b.dataset.c)return openCard(b.dataset.c,e);
 act(b)});
$("card").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
 if("x"in b.dataset)return history.back();
 if(b.dataset.c)return openCard(b.dataset.c,e);
 act(b)});
addEventListener("keydown",function(e){if(e.key==="Escape"){if(!$("card").hidden)history.back();else home()}});
$("adm").onclick=function(e){var b=e.target.closest("button");if(!b)return;var v=b.dataset.v;$("q").value="";
 if(v==="out"){admin=false;home();draw();say("離開管理");return}
 nav({k:v},view.k!=="home")};

// ---------- 數字點 4 下進管理 ----------
var taps=[];
$("say").addEventListener("click",function(e){if(!D||!e.target.closest("b"))return;
 var n=Date.now();taps=taps.filter(function(t){return n-t<2000});taps.push(n);
 if(taps.length>=4){taps=[];admin=!admin;draw();say(admin?"管理員模式。點任何一個藥就能改":"離開管理")}});

function pour(){
 var left=D.cats.slice(),n={},s;X.forEach(function(x){if(x.k==="main")n[x.o.g]=(n[x.o.g]||0)+1});
 function sec(t,b){return"<section><h2>"+t+"</h2><div>"+b+"</div></section>"}
 function one(g,t){return"<button data-g='"+h(g)+"'><b>"+h(t)+"</b><i>"+(n[g]||0)+"</i></button>"}
 s=GRP.map(function(q){var it=[];q[1].forEach(function(k){for(var i=0;i<left.length;i++)if(left[i].indexOf(k)===0){it.push([left[i],SHORT[k]||left[i]]);left.splice(i,1);break}});return[q[0],it]});
 left.forEach(function(g){s[s.length-1][1].push([g,g])});
 $("pit").innerHTML=tipbar()+"<button class='rxgo' data-v='rx'><b>處方集</b><span>看醫師平常怎麼開</span></button>"+s.filter(function(q){return q[1].length}).map(function(q){return sec(q[0],q[1].map(function(a){return one(a[0],a[1])}).join(""))}).join("")+
  sec("少用","<button data-v='ext'><b>外籤專用</b><i>"+X.filter(function(x){return x.o.x}).length+"</i></button><button data-v='rare'><b>很少開</b><i>"+D.L.rare.length+"</i></button><button data-v='stop'><b>沒在開了</b><i>"+D.L.stop.length+"</i></button>")+(DESK?"":"<button class='foot' data-v='help'>放到手機桌面的教學</button>")+(D.end?"<p class='end'>"+h(D.end)+"</p>":"")}
$("pit").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(b.dataset.v==="notip"){try{(INAPP?sessionStorage:localStorage).setItem("ha.tip","1")}catch(x){}pour();return}if(b.dataset.v==="install")return install();if(b.dataset.v)nav({k:b.dataset.v});else nav({k:"g",g:b.dataset.g})});

// ---------- 處方集（要密碼，處方只放在記憶體，不存在手機） ----------
var RX=null,rxw=0,rxo={dr:"",kid:0},SK="ha.star",PK="ha.rx";
function stars(){try{return JSON.parse(localStorage.getItem(SK))||[]}catch(e){return[]}}
function keep(a){try{localStorage.setItem(SK,JSON.stringify(a));return true}catch(e){say("這個瀏覽器不能記星號");return false}}
function hash(t){var a=5381,i;for(i=0;i<t.length;i++)a=(a*33^t.charCodeAt(i))>>>0;return a.toString(36)}
function rxIn(p,typed){if(rxw)return;rxw=1;net({a:"rx",p:p}).then(function(d){rxw=0;
  if(!d.ok){try{localStorage.removeItem(PK)}catch(e){}draw();if(typed||d.err!=="pw")say(d.err==="lock"?"錯太多次，10 分鐘後再試":d.err==="pw"?"密碼不對":"拿不到處方，再試一次");return}
  try{localStorage.setItem(PK,p)}catch(e){}
  RX=d.rx.map(function(a){return{dr:a[0],ds:a[1],kid:a[2],no:a[3],age:a[4],kg:a[5],dx:a[6],rx:a[7],id:hash(JSON.stringify(a))}});
  if(!rxo.dr&&RX[0])rxo.dr=RX[0].dr;if(view.k==="rx")draw()}).catch(function(){rxw=0;draw();say("連不上，檢查一下網路")})}
function rxOne(id){return RX.filter(function(o){return o.id===id})[0]}
function rxWt(o,w){return!w||(w===1?o.kg<10:w===2?o.kg>=10&&o.kg<20:w===3?o.kg>=20&&o.kg<30:o.kg>=30)}
function rxSet(v){return RX.filter(function(o){return o.dr===v.dr&&o.ds===v.ds&&o.kid===v.kid&&rxWt(o,v.w)})}
var rxq={};
function rxNext(v){var a=rxSet(v),k=[v.dr,v.ds,v.kid,v.w||0].join(),q=rxq[k],i,j,t;if(!a.length)return"";
 if(!q||!q.length){q=a.map(function(o){return o.id});for(i=q.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=q[i];q[i]=q[j];q[j]=t}if(q.length>1&&q[q.length-1]===v.id)q.unshift(q.pop());rxq[k]=q}
 return q.pop()}
function rxAge(a){return a<2?Math.round(a*12)+" 個月":a+" 歲"}
function chip(t,a,on,x){return"<button class='chip"+(on?" on":"")+"' data-rx='"+a+"' data-a='"+h(x)+"'"+(on?" aria-pressed='true'":"")+">"+h(t)+"</button>"}
function rxPage(){var s="",p="",n,c,o,st,m;
 if(!RX){try{p=localStorage.getItem(PK)||""}catch(e){}
  if(p&&!rxw)setTimeout(function(){rxIn(p)},0);
  return hd("處方集")+(p||rxw?"<div class='none'>正在拿處方…</div>":"<form class='form' id='ed' onsubmit='return false'><label class='f'>密碼<input id='rxp' type='password' inputmode='numeric' autocomplete='off'></label><div class='go' style='margin-top:16px'><button class='btn' data-rx='in'>進入</button></div></form>")}
 st=stars();
 if(view.p==="star"){
  n=st.filter(function(x){return rxOne(x.i)});s=hd("記著的處方",n.length);
  return s+(n.length?n.map(function(x){o=rxOne(x.i);return"<button class='rxl' data-rx='open' data-a='"+x.i+"'><b>"+h(o.ds)+"</b><span>"+h(o.dr)+"，"+rxAge(o.age)+(o.kg?"，"+o.kg+" 公斤":"")+"<br>"+h(o.rx.map(function(t){return t[0]}).join(" "))+(x.t?"<em>"+h(x.t)+"</em>":"")+"</span></button>"}).join(""):"<div class='none'>還沒有。看處方的時候按「記著」，就會放在這裡。</div>")}
 if(view.id){
  o=rxOne(view.id);if(!o)return hd("處方集")+"<div class='none'>這張已經不在了。</div>";
  m=st.filter(function(x){return x.i===o.id})[0];
  s="<div class='rxt'><p>"+h(o.dr)+"　"+h(o.ds)+(o.kid?"　小孩":"　大人")+"</p>";
  if(o.kid&&!view.st)s+="<div class='chips'>"+["全部","10 公斤以下","10–20","20–30","30 以上"].map(function(t,i){var v={dr:o.dr,ds:o.ds,kid:1,w:i};return rxSet(v).length?chip(t,"wt",(view.w||0)===i,i):""}).join("")+"</div>";
  s+="<h2>"+rxAge(o.age)+(o.kg?"，"+o.kg+" 公斤":"")+"</h2><dl><div><dt>診斷</dt><dd>"+h(o.dx)+"</dd></div><div><dt>病歷號</dt><dd class='no'>"+h(o.no)+"</dd></div></dl></div>";
  s+=o.rx.map(function(t){var x=byCode[t[1]],d=x?x.o:{},u=t[5]==="W"?" cc":t[5]==="L"?" 條":"";
   return"<button class='rxr' data-c='"+h(t[1])+"'><span class='code' style='font-size:"+cs(t[0],92,28)+"px'>"+h(t[0])+"</span><span class='tx'><b>"+h(d.n||t[0])+"</b><small>"+h(d.i||"")+"</small></span><span class='us'><b>"+h(t[2]+u)+"</b>"+h(t[3])+"<br>"+h(t[4])+" 天</span></button>"}).join("");
  s+="<div class='rxn'>"+(m?"<label class='f' id='ed'>我的備註<textarea id='rxm' rows='2' placeholder='問到的事寫在這裡'>"+h(m.t||"")+"</textarea></label>":"")+"<p>這是過去開過的處方，不是建議用藥。</p></div>";
  return s+"<div class='rxb'><button class='btn q' data-rx='star' data-a='"+o.id+"'>"+(m?"★ 已記著":"☆ 記著")+"</button>"+(view.st?"":"<button class='btn nx' data-rx='next'>下一張</button>")+"</div>"}
 n={};c=[];RX.forEach(function(x){if(x.dr===rxo.dr&&x.kid===rxo.kid){if(!n[x.ds]){n[x.ds]=0;c.push(x.ds)}n[x.ds]++}});
 var ds=[];RX.forEach(function(x){if(ds.indexOf(x.dr)<0)ds.push(x.dr)});
 c.sort(function(a,b){return n[b]-n[a]});
 s=hd("處方集")+"<div class='chips big'>"+ds.map(function(d){return chip(d,"dr",d===rxo.dr,d)}).join("")+"</div><div class='chips big'>"+chip("大人","kid",!rxo.kid,0)+chip("小孩（未滿 12 歲）","kid",!!rxo.kid,1)+"</div>";
 s+=c.map(function(d){return"<button class='rxd' data-rx='ds' data-a='"+h(d)+"'><b>"+h(d)+"</b><i>"+n[d]+"</i></button>"}).join("");
 return s+"<button class='rxd st' data-rx='stars'><b>★ 記著的處方</b><i>"+st.filter(function(x){return rxOne(x.i)}).length+"</i></button>"}
function rxDo(a,v){var o,s,i,n;
 if(a==="in"){v=$("rxp").value.trim();if(!v){$("rxp").focus();return}rxIn(v,1);return}
 if(a==="dr"){rxo.dr=v;draw()}
 else if(a==="kid"){rxo.kid=+v;draw()}
 else if(a==="stars")nav({k:"rx",p:"star"});
 else if(a==="open")nav({k:"rx",id:v,st:1});
 else if(a==="ds"){n={k:"rx",dr:rxo.dr,ds:v,kid:rxo.kid,w:0};n.id=rxNext(n);nav(n)}
 else if(a==="next"||a==="wt"){n={k:"rx",dr:view.dr,ds:view.ds,kid:view.kid,w:a==="wt"?+v:view.w,id:view.id};n.id=rxNext(n);if(a==="next"&&rxSet(n).length<2)say("這一類只有這一張");nav(n,true)}
 else if(a==="star"){s=stars();i=s.map(function(x){return x.i}).indexOf(v);if(i<0)s.unshift({i:v,t:""});else{if(s[i].t&&!confirm("備註也會一起刪掉，確定不記了？"))return;s.splice(i,1)}if(keep(s)){n=$("list").scrollTop;draw();$("list").scrollTop=n}}}
$("list").addEventListener("input",function(e){if(e.target.id!=="rxm")return;var s=stars();s.forEach(function(x){if(x.i===view.id)x.t=e.target.value.slice(0,500)});keep(s)});
$("list").addEventListener("keydown",function(e){if(e.target.id==="rxp"&&e.key==="Enter"){e.preventDefault();rxDo("in")}});

// ---------- 管理 ----------
function opts(g){return"<option value=''>選一類</option>"+D.cats.map(function(c){return"<option"+(c===g?" selected":"")+">"+h(c)+"</option>"}).join("")}
function inp(k,t,v,ta){return"<label class='f'>"+t+(ta?"<textarea rows='2' data-f='"+k+"'>"+h(v)+"</textarea>":"<input data-f='"+k+"' value='"+h(v)+"' autocomplete='off' autocapitalize='off'>")+"</label>"}
function fields(o,add){return"<label class='f'>分類<select data-g>"+opts(o.g)+"</select></label>"+inp("n","藥名",o.n)+inp("i","成份",o.i)+"<div class='two'>"+inp("s","含量",o.s)+inp("z","中文名",o.z)+inp("c","院內代碼",o.c)+inp("a","同藥的院內代碼（用、隔開）",o.a)+inp("h","健保碼",o.h)+inp("p","健保價",o.p)+"</div>"+inp("m","備註",o.m,1)}
function manage(x){var s="",e=D.err.filter(function(q){return q.c===x.o.c});
 if(e.length)s+="<div class='man'><h3>勘誤</h3>"+e.map(function(q){return errOne(q,1)}).join("")+"</div>";
 s+="<div class='man'><h3>放到哪裡</h3><div class='go'>"+["main","rare","stop"].filter(function(k){return k!==x.k}).map(function(k){return"<button class='btn' data-do='move' data-to='"+k+"'>移到"+ZH[k]+"</button>"}).join("")+(x.k==="todo"?"<button class='btn q' data-do='hide'>不用列</button>":"")+"</div></div>";
 return s+"<div class='man' id='ed'><h3>改內容</h3>"+fields(x.o)+(x.k==="stop"?inp("w","現在開哪個",x.o.w):"")+"<div class='go' style='margin-top:16px'><button class='btn' data-do='save'>存起來</button></div></div>"}
function errOne(q,bare){var x=byCode[q.c],fix=x&&(q.k==="藥名"||q.k==="成份"),act="";
 if(q.k==="很久沒開"&&x&&x.k==="main")act="<button class='btn' data-do='tmove' data-to='stop' data-i='"+q.r+"'>移到沒在開了</button>";
 if(q.k==="又開始開了"&&x&&x.k!=="main")act="<button class='btn' data-do='tmove' data-to='main' data-i='"+q.r+"'>移回藥品表</button>";
 return"<div class='it'"+(bare?" style='padding-left:0;padding-right:0'":"")+">"+(bare?"":"<b><span class='code'>"+h(q.c)+"</span>"+h(q.n)+"</b>")+"<p>"+h(q.k)+(q.o||q.t?"："+(q.o?"「"+h(q.o)+"」":"")+(q.t?"改成「"+h(q.t)+"」":""):"")+"</p>"+(q.d?"<p class='s'>"+h(q.d)+"</p>":"")+
 "<div class='go'>"+act+"<button class='btn"+(act?" q":"")+"' data-do='tip' data-d='ok' data-i='"+q.r+"'>"+(fix?"就用現在這個":"知道了")+"</button>"+(fix?"<button class='btn q' data-do='tip' data-d='old' data-i='"+q.r+"'>改回原本</button>":"")+"</div></div>"}
function errs(){return hd("勘誤",D.err.length)+(D.err.length?D.err.map(function(q){return errOne(q)}).join(""):"<div class='none'>都看完了。</div>")}
function logs(){return hd("修改紀錄")+(D.log.length?D.log.map(function(l){return"<div class='it'><p>"+h(l.t)+"</p><p class='s'>"+h(l.at)+(l.off?"，已復原":"")+"</p>"+(l.off?"":"<div class='go'><button class='btn q' data-do='undo' data-id='"+h(l.id)+"'>復原</button></div>")+"</div>"}).join(""):"<div class='none'>還沒有人改過。</div>")}
function addForm(){return hd("新增藥")+"<div class='form' id='ed'><label class='f'>放到哪裡<select data-to><option value='main'>藥品表</option><option value='rare'>很少開</option><option value='stop'>沒在開了</option></select></label>"+fields({})+"<div class='go' style='margin-top:16px'><button class='btn' data-do='add'>新增這個藥</button></div></div>"}
function form(){var f={},E=$("ed");if(!E)return f;[].forEach.call(E.querySelectorAll("[data-f]"),function(i){f[i.dataset.f]=i.value.trim()});return f}
function bring(x){if(!x)return;if(D.cats.indexOf(x.o.g)<0){openCard(x.o.c);say("先選一個分類再移");return}send({a:"move",c:x.o.c,to:"main",g:x.o.g},x.o.c+" 移回藥品表了",1)}
function act(b){
 var d=b.dataset.do,x=cur?byCode[cur]:null,G=($("ed")||document).querySelector("[data-g]"),g=G&&G.value!==undefined?G.value:"",q;if(!d)return;
 if(d==="install"){install();return}
 if(d==="copy"){(navigator.clipboard?navigator.clipboard.writeText(LINK):Promise.reject()).then(function(){say("複製好了，貼到 "+BR+" 的網址列")},function(){var t=document.createElement("textarea");t.value=LINK;document.body.appendChild(t);t.select();var k=document.execCommand("copy");t.remove();say(k?"複製好了，貼到 "+BR+" 的網址列":LINK)});return}
 if(d==="move"){if(b.dataset.to==="main"&&!g){say("先在下面選一個分類");G.focus();return}
  send({a:"move",c:x.o.c,to:b.dataset.to,g:g||x.o.g},x.o.c+" 移到"+ZH[b.dataset.to].replace("了","")+"了",1)}
 if(d==="save"){q=form();if(!q.c||!q.n){say("院內代碼和藥名不能空白");return}var nc=q.c;send({a:"edit",c:x.o.c,f:q,g:g},"存好了",1,function(){if(cur!==nc){cur=nc;history.replaceState({v:view,c:nc},"")}})}
 if(d==="add"){q=form();if(!q.c||!q.n){say("院內代碼和藥名要寫");return}if(!g){say("選一個分類");return}
  var to=$("ed").querySelector("select[data-to]").value;send({a:"add",to:to,g:g,f:q},q.c+" 加進"+ZH[to].replace("了","")+"了",1,function(){view={k:"g",g:g};history.replaceState({v:view},"")})}
 if(d==="hide")send({a:"hide",c:x.o.c},x.o.c+" 以後不列",1,function(){history.back()});
 if(d==="tip"||d==="tmove"){q=D.err.filter(function(e){return e.r===+b.dataset.i})[0];if(!q)return;
  if(d==="tip")send({a:"tip",c:q.c,k:q.k,d:b.dataset.d},b.dataset.d==="old"?"改回原本的了":"好",1);
  else send({a:"move",c:q.c,to:b.dataset.to,g:byCode[q.c].o.g},q.c+" 移到"+ZH[b.dataset.to].replace("了","")+"了",0,function(){send({a:"tip",c:q.c,k:q.k,d:"ok"})})}
 if(d==="undo")send({a:"undo",id:b.dataset.id},"復原了")}

// ---------- 跟試算表說話 ----------
var ERR={gone:"這一筆剛剛被改過了，已經換成最新的，再做一次",dup:"這個院內代碼已經有了",cat:"沒有這個分類，重新選一個",need:"院內代碼和藥名不能空白",busy:"有人正在改，等幾秒再按一次",quota:"這個小時改太多次了，晚點再改"};
function net(q){busy++;$("busy").hidden=false;var c=new AbortController(),t=setTimeout(function(){c.abort()},40000);
 return fetch(API,{method:"POST",body:JSON.stringify(q),credentials:"omit",signal:c.signal}).then(function(r){return r.json()}).finally(function(){clearTimeout(t);busy--;$("busy").hidden=!busy})}
function take(d){D=d;D.old="";try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}index()}
var got=0,seen=0;
// 記錄用：手機型號和從哪個 App 開。Safari 不給型號，只能從螢幕大小猜，猜的寫在括號裡
var IPH={"10,1":"8","10,4":"8","10,2":"8 Plus","10,5":"8 Plus","10,3":"X","10,6":"X","11,2":"XS","11,4":"XS Max","11,6":"XS Max","11,8":"XR","12,1":"11","12,3":"11 Pro","12,5":"11 Pro Max","12,8":"SE2","13,1":"12 mini","13,2":"12","13,3":"12 Pro","13,4":"12 Pro Max","14,4":"13 mini","14,5":"13","14,2":"13 Pro","14,3":"13 Pro Max","14,6":"SE3","14,7":"14","14,8":"14 Plus","15,2":"14 Pro","15,3":"14 Pro Max","15,4":"15","15,5":"15 Plus","16,1":"15 Pro","16,2":"15 Pro Max","17,1":"16 Pro","17,2":"16 Pro Max","17,3":"16","17,4":"16 Plus","17,5":"16e","18,1":"17 Pro","18,2":"17 Pro Max","18,3":"17","18,4":"Air"},
 SIZE={"375x667":"8/SE","375x812":"X/11Pro/mini","414x896":"11/XR/XS Max","390x844":"12/13/14","428x926":"12/13ProMax","393x852":"14Pro/15/16","430x932":"15/16 大台","402x874":"16Pro/17","440x956":"16/17ProMax","420x912":"Air"};
function device(){
 var u=UA,m,w=Math.min(screen.width,screen.height),l=Math.max(screen.width,screen.height);
 if(/iPhone/.test(u)){m=u.match(/iPhone(\d+,\d+)/);if(m)return"iPhone "+(IPH[m[1]]||m[1]);m=SIZE[w+"x"+l];return"iPhone"+(m?"（"+m+"）":"")}
 if(IOS)return"iPad";
 if(AND){m=u.match(/Android [\d.]+; ([^;)]+?)(?: Build|;|\))/);m=m&&m[1].trim();return m&&m!=="K"&&m!=="wv"&&!/^[a-z]{2}-[a-z]{2}$/i.test(m)?(/^SM-/.test(m)?"三星 ":"Android ")+m:"Android"}
 return/Windows/.test(u)?"Windows 電腦":/Macintosh/.test(u)?"Mac":"其他"}
function where(){
 var u=UA,m,v="",b=DESK?"桌面圖示":INAPP||(/CriOS/.test(u)?"Chrome":/EdgiOS|EdgA|Edg\//.test(u)?"Edge":/FxiOS|Firefox/.test(u)?"Firefox":/SamsungBrowser/.test(u)?"三星瀏覽器":/GSA\//.test(u)?"Google App":/DuckDuckGo/.test(u)?"DuckDuckGo":/Chrome\//.test(u)?"Chrome":/Version\/.*Safari/.test(u)?"Safari":"其他瀏覽器");
 if(IOS){m=u.match(/FBSV\/([\d.]+)/)||u.match(/Version\/(\d+(?:\.\d+)?)/);if(!m){m=u.match(/ OS (\d+)_(\d+)/);m=m&&!(m[1]==="18"&&m[2]>5)?[0,m[1]+"."+m[2]]:null}if(m)v="iOS "+m[1]} // 新版 iOS 會假裝自己是 18.6、18.7，那種就不寫
 else if(AND){m=u.match(/Android (\d+)/);if(m&&!/; K\)/.test(u))v="安卓 "+m[1]}
 return b+(v?"（"+v+"）":"")}
function opened(){ // 有人打開：記一筆到試算表（離開超過 30 分鐘再回來也算一次）
 var n=Date.now();if(!API||n-seen<18e5)return;seen=n;
 var id="",d=device(),w=where();
 try{id=localStorage.getItem("ha.id");if(!id){id=Math.random().toString(36).slice(2,12);localStorage.setItem("ha.id",id)}}catch(e){}
 fetch(API,{method:"POST",body:JSON.stringify({a:"open",id:id||"",d:d,w:w}),credentials:"omit",keepalive:true}).then(function(r){return r.json()}).then(function(r){if(!r.ok)seen=0}).catch(function(){seen=0})}
function typing(){var a=document.activeElement;return a&&$("ed")&&$("ed").contains(a)}
function load(){if(!API){$("say").innerHTML="<span>還沒接上試算表</span>";return}
 draw();net({a:"get"}).then(function(d){if(!d.ok)throw 0;got=Date.now();var same=D&&JSON.stringify([d.L,d.err,d.log,d.warn,d.src,d.cats])===JSON.stringify([D.L,D.err,D.log,D.warn,D.src,D.cats]);take(d);if(typing())return;
  var t=$("list").scrollTop;draw();$("list").scrollTop=t;if(!same&&cur)card(cur)})
 .catch(function(){if(D){var t=new Date(D.at);D.old=(t.getMonth()+1)+"/"+t.getDate()+" "+t.getHours()+":"+("0"+t.getMinutes()).slice(-2)}draw();if(!D)$("say").innerHTML="<span>連不上，檢查一下網路</span>"})}
function send(q,ok,und,then){if(busy&&q.a!=="tip"){say("上一個還在存，等一下");return}
 net(q).then(function(d){if(!d.ok){say(ERR[d.err]||"沒存到，再按一次");if(d.err==="gone")load();return}
  take(d);got=Date.now();if(then)then();var t=$("list").scrollTop;draw();$("list").scrollTop=t;if(cur){if(byCode[cur])card(cur);else history.back()}
  if(ok)say(ok,und&&d.log[0]?d.log[0].id:0)}).catch(function(){say("沒存到，檢查網路後再按一次")})}
var tt;function say(t,id){var T=$("toast");T.innerHTML="<span>"+h(t)+"</span>"+(id?"<button data-id='"+h(id)+"'>復原</button>":"");T.hidden=false;clearTimeout(tt);tt=setTimeout(function(){T.hidden=true},id?7000:3200)}
$("toast").onclick=function(e){var b=e.target.closest("button");if(!b)return;$("toast").hidden=true;send({a:"undo",id:b.dataset.id},"復原了")};
document.addEventListener("visibilitychange",function(){if(document.hidden)return;opened();if(API&&Date.now()-got>300000)load()});

history.replaceState({v:view},"",location.pathname);
try{var s=JSON.parse(localStorage.getItem(KEY));if(s&&s.L){D=s;index()}}catch(e){}
(document.fonts&&document.fonts.load?Promise.all([document.fonts.load("700 20px HaSerif","A藥"),document.fonts.load("900 20px Code","A")]):Promise.resolve()).catch(function(){}).then(function(){load();opened()});
if("serviceWorker"in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(function(){});
window.__ha={search:function(q){return D?search(q).r.map(function(x){return x.o.c+"|"+x.o.n}):[]}};
})();
