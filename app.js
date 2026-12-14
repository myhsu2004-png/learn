const $=id=>document.getElementById(id),KEY='elderly_flashcards_v2_105';
const TOPICS=['全部','自我數字','用藥身體','居家飲食','外出購物','親情節慶'];
let S={currentDay:1,stageFilter:'all',surname:'陳',givenName:'美',speechRate:.85,showBopomofo:false,keepScreenAwake:true,learnedDays:[]},target,lock,timer;
function merge(o){if(!o||typeof o!=='object')return;
 for(const k of ['surname','givenName'])if(typeof o[k]==='string'&&o[k].trim())S[k]=o[k].trim().slice(0,2);
 if(o.speechRate>=.5&&o.speechRate<=1.5)S.speechRate=+o.speechRate;
 for(const k of ['showBopomofo','keepScreenAwake'])if(typeof o[k]==='boolean')S[k]=o[k];
 if(Array.isArray(o.learnedDays))S.learnedDays=[...new Set(o.learnedDays.filter(n=>Number.isInteger(n)&&n>0&&n<=105))];
 if(Number.isInteger(o.currentDay)&&o.currentDay>0&&o.currentDay<=105)S.currentDay=o.currentDay;
 if(['all',1,2,3,4,5].includes(o.stageFilter))S.stageFilter=o.stageFilter}
try{merge(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
function all(){return BASE_CURRICULUM.map(x=>{const c={...x,pic:PICS[x.day-1]};
 if(x.isCustomSurname){c.char=S.surname;c.word=`${S.surname}先生、${S.surname}女士`;c.bopomofo='';c.tip=`「${c.char}」就是我們家的姓。去醫院看診，看到這個字就知道在叫你。`;c.quizPhrase='我們家的姓氏'}
 if(x.isCustomGiven){c.char=S.givenName;c.word=S.surname+S.givenName;c.bopomofo='';c.tip=`「${c.char}」是你名字裡的字，跟姓合起來就是你的大名。`;c.quizPhrase='你的名字'}
 return c})}
const list=()=>all().filter(x=>S.stageFilter==='all'||x.stage===S.stageFilter);
const cur=()=>all()[S.currentDay-1];
const learned=d=>S.learnedDays.includes(d);
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2800)}
function say(t){if(!window.speechSynthesis)return toast('這支手機沒有語音功能');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='zh-TW';u.rate=S.speechRate;const v=speechSynthesis.getVoices().find(v=>/zh[-_]TW/i.test(v.lang));if(v)u.voice=v;u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))toast('唸不出來，請檢查手機的中文語音')};speechSynthesis.speak(u)}
function el(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
function img(src){const i=el('img');i.src=src;i.alt='';return i}
function render(){const x=cur(),l=list(),i=l.findIndex(a=>a.day===x.day);
 $('count').textContent=`已學會 ${S.learnedDays.length} / 105 字`;
 $('chips').replaceChildren(...TOPICS.map((t,n)=>{const v=n||'all',b=el('button',t,S.stageFilter===v?'on':'');b.onclick=()=>{S.stageFilter=v;if(!list().some(a=>a.day===S.currentDay))S.currentDay=(list().find(a=>!learned(a.day))||list()[0]).day;save();render()};return b}));
 $('pic').src=x.pic;$('char').textContent=x.char;$('word').textContent=x.word;$('zy').textContent=S.showBopomofo?x.bopomofo:'';
 $('tip').textContent=x.tip;$('act').textContent=x.action;$('seal').hidden=!learned(x.day);
 $('mark').textContent=learned(x.day)?'已學會（再按一次取消）':'👍 我會這個字了';
 $('prev').disabled=i<=0;$('next').disabled=i>=l.length-1}
function move(n){const l=list(),t=l[l.findIndex(a=>a.day===S.currentDay)+n];if(t){S.currentDay=t.day;save();render();say(t.char);scrollTo(0,0)}}
function quiz(){let pool=all();if($('range').value==='learned'){const p=pool.filter(x=>learned(x.day));if(p.length>1)pool=p;else toast('學會兩個字以後才能只練學會的字')}
 target=pool[Math.random()*pool.length|0];
 const other=all().filter(x=>x.char!==target.char).sort(()=>Math.random()-.5)[0];
 $('q').textContent=`哪一個是「${target.quizPhrase}」的「${target.char}」？`;$('fb').hidden=true;
 $('opts').replaceChildren(...[target,other].sort(()=>Math.random()-.5).map(o=>{const b=el('button',o.char);b.onclick=()=>{const ok=o===target;b.classList.toggle('sun',ok);$('fb').hidden=false;$('fb').textContent=ok?'答對了，真厲害！':`這個是「${o.char}」，再找找看。`;say(ok?'答對了，真厲害':`這個是${o.char}，再找找看`)};return b}));
 ask()}
const ask=()=>say(`請找出，${target.quizPhrase}，的，${target.char}`);
function wall(){const nodes=[];for(let n=1;n<6;n++){const g=el('div','','wall');all().filter(x=>x.stage===n).forEach(x=>{const b=el('button','',learned(x.day)?'done':'');b.append(img(x.pic),x.char);b.onclick=()=>{S.currentDay=x.day;S.stageFilter='all';save();show('learn');say(x.char)};g.append(b)});nodes.push(el('h2',TOPICS[n]),g)}$('wall').replaceChildren(...nodes)}
function show(t){window.speechSynthesis?.cancel();for(const n of ['learn','write','quiz','wall'])$(n).hidden=n!==t;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));({learn:render,write,quiz,wall})[t]();scrollTo(0,0)}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.t));
async function awake(){try{if(S.keepScreenAwake&&document.visibilityState==='visible')lock=await navigator.wakeLock?.request('screen');else await lock?.release()}catch(e){}}
document.addEventListener('visibilitychange',awake);
$('card').onclick=()=>say(cur().char);$('sayWord').onclick=()=>say(`${cur().char}。${cur().word}`);$('sayTip').onclick=()=>say(cur().tip);
$('mark').onclick=()=>{const d=S.currentDay;if(learned(d))S.learnedDays=S.learnedDays.filter(n=>n!==d);else{S.learnedDays.push(d);say(`真厲害，學會了${cur().char}`);toast('蓋好章了，真厲害！')}save();render()};
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);$('again').onclick=ask;$('nq').onclick=quiz;$('range').onchange=quiz;
$('gear').onclick=()=>{$('sn').value=S.surname;$('gn').value=S.givenName;$('rate').value=S.speechRate;$('bp').checked=S.showBopomofo;$('awake').checked=S.keepScreenAwake;$('reset').textContent='清除學習紀錄';$('set').showModal()};
$('close').onclick=()=>$('set').close();
$('save').onclick=()=>{merge({surname:$('sn').value,givenName:$('gn').value,speechRate:+$('rate').value,showBopomofo:$('bp').checked,keepScreenAwake:$('awake').checked});save();awake();$('set').close();show('learn')};
$('reset').onclick=e=>{if(e.target.textContent!=='再按一次確定清除')return e.target.textContent='再按一次確定清除';S.learnedDays=[];S.currentDay=1;S.stageFilter='all';save();$('set').close();show('learn')};
$('exp').onclick=()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({data:S})],{type:'application/json'}));a.download='字卡進度.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
$('imp').onchange=async e=>{try{const o=JSON.parse(await e.target.files[0].text()),d=o.data||o;if(!Array.isArray(d.learnedDays))throw 0;merge(d);save();$('set').close();show('learn')}catch(x){$('set').close();toast('這個檔案不是字卡進度檔')}e.target.value=''};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
const pad=$('pad'),ink=pad.getContext('2d');let strokes=[],line=null,shown='';
function draw(){ink.clearRect(0,0,600,600);ink.lineWidth=26;ink.lineCap=ink.lineJoin='round';ink.strokeStyle='#16241C';
 for(const s of strokes){ink.beginPath();ink.moveTo(...s[0]);for(const p of s)ink.lineTo(...p);ink.stroke()}
 $('undo').disabled=$('clear').disabled=!strokes.length}
function write(){const x=cur(),l=list(),i=l.findIndex(a=>a.day===x.day),key=x.day+x.char;
 if(key!==shown){shown=key;strokes=[];line=null}
 $('wt').textContent=`寫寫看：${x.char}`;$('guide').textContent=x.char;
 $('guide').style.fontSize=`calc(min(90vw,420px,50vh) * ${.78/[...x.char].length})`;
 $('wprev').disabled=i<=0;$('wnext').disabled=i>=l.length-1;draw()}
const point=e=>{const r=pad.getBoundingClientRect();return[(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*600/r.height]};
pad.onpointerdown=e=>{if(!e.isPrimary)return;pad.setPointerCapture(e.pointerId);line=[point(e)];strokes.push(line);draw()};
pad.onpointermove=e=>{if(line&&e.isPrimary){line.push(point(e));draw()}};
pad.onpointerup=pad.onpointercancel=()=>line=null;
$('undo').onclick=()=>{strokes.pop();draw()};$('clear').onclick=()=>{strokes=[];draw()};
$('hint').onclick=()=>{const g=$('guide'),off=g.style.visibility!=='hidden';g.style.visibility=off?'hidden':'';$('hint').textContent=off?'顯示淡字':'隱藏淡字'};
$('wsay').onclick=()=>say(cur().char);
const turn=n=>{const l=list(),t=l[l.findIndex(a=>a.day===S.currentDay)+n];if(t){S.currentDay=t.day;save();write();say(t.char)}};
$('wprev').onclick=()=>turn(-1);$('wnext').onclick=()=>turn(1);
show('learn');awake();
