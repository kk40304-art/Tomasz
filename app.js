const $=id=>document.getElementById(id),app=$('app'),dlg=$('dlg'),key='tomasz.hsk.v1',now=()=>Date.now(),day=86400000,uniq=a=>[...new Set(a)],pick=a=>a[Math.floor(Math.random()*a.length)],shuffle=a=>{a=a.slice();for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),btn=(s,fn,c='',dis=false)=>'<button class="'+c+'" onclick="'+fn+'" '+(dis?'disabled':'')+'>'+s+'</button>',fresh=()=>({version:1,xp:0,log:[],runs:[],active:null,opt:{vol:.9,fx:.35,auto:true,pin:true,voice:''},sr:{},badges:[]})
let D=fresh(),s,q,playing=false,last=now(),blocked=false,currentScreen='',voices=[],synth=window.speechSynthesis,serial=0,ctx,timer,utter
function validate(d){
const check=b=>{if(!b)throw Error('Invalid backup')},num=x=>Number.isFinite(x)&&x>=0
check(d.version===1&&num(d.xp)&&Array.isArray(d.log)&&Array.isArray(d.runs)&&Array.isArray(d.badges)&&d.badges.every(x=>typeof x=='string')&&d.sr&&typeof d.sr=='object'&&num(d.opt.vol)&&num(d.opt.fx)&&d.opt.vol<=1&&d.opt.fx<=1&&typeof d.opt.voice=='string'&&['auto','pin'].every(k=>typeof d.opt[k]=='boolean'))
for(let r of d.runs)check(num(r.id)&&num(r.ms)&&num(r.xp)&&typeof r.name=='string')
for(let e of d.log)check(Object.hasOwn(db,e.id)&&num(e.time)&&num(e.run)&&num(e.h)&&num(e.try)&&typeof e.ok=='boolean'&&typeof e.ans=='string'&&(db[e.id].m||keys.includes(e.ans))&&Array.isArray(e.errors)&&e.errors.every(x=>typeof x=='string')&&Array.isArray(e.cats)&&e.cats.every(x=>typeof x=='string'))
for(let [id,r] of Object.entries(d.sr))check(Object.hasOwn(db,id)&&num(r.due)&&num(r.level))
let a=d.active
if(a){check(d.runs.at(-1)?.id===a.run&&['g','v','r'].includes(a.mode)&&num(a.mod)&&num(a.n)&&num(a.i)&&num(a.h)&&num(a.tries)&&Array.isArray(a.ids)&&a.ids.length&&a.ids.every(x=>Object.hasOwn(db,x))&&Object.hasOwn(db,a.id)&&(a.mode=="r"||a.ids.includes(a.id))&&a.bank.length<=32&&a.bank.every(x=>Object.hasOwn(dict,x))&&(!a.pair||Object.hasOwn(db,a.pair))&&typeof a.fb=='boolean'&&a.h<=3&&[a.sel,...a.undo].every(l=>l.every(x=>Number.isInteger(x)&&a.bank[x]))&&a.recent.every(x=>Object.hasOwn(db,x))&&a.queue.every(x=>Object.hasOwn(db,x.id)&&num(x.at))&&(!a.fb||d.log.length)&&(!a.bank.length?false:db[a.id].m||a.bank.length===6))}
return d}
try{let raw=localStorage.getItem(key);if(raw)D=validate(JSON.parse(raw))}catch{blocked=true;$('notice').textContent='Save unavailable or damaged. Export a backup before leaving. Reset or import in My Progress.'}
function save(){if(!blocked)try{localStorage.setItem(key,JSON.stringify(D))}catch{$('notice').textContent='Could not save. Export your JSON backup.'}$('points').textContent=D.xp+' XP'}
function tick(){let t=now();if(playing&&!document.hidden&&s&&D.active===s&&!dlg.open)D.runs.at(-1).ms+=Math.min(t-last,5000);last=t}
setInterval(()=>{tick();if(playing)save()},4000);onpagehide=()=>{tick();save()};document.onvisibilitychange=()=>{tick();save()}
function stopSpeech(){serial++;clearTimeout(timer);synth?.cancel();if($('audio'))$('audio').textContent='';document.querySelectorAll('mark').forEach(x=>x.replaceWith(x.textContent))}
function loadVoices(){voices=(synth?.getVoices()||[]).filter(v=>/^(zh[-_]CN|cmn[-_](Hans[-_])?CN|zh[-_]Hans)/i.test(v.lang));if($('voice'))voiceMenu();if($('audio')&&!voices.length)$('audio').textContent='No Mandarin voice detected. Install a Chinese (Mainland) speech voice or try another browser.'}
if(synth)synth.onvoiceschanged=loadVoices;loadVoices()
function say(text,slow=false,read=false){
stopSpeech();loadVoices();if(!voices.length)return
let id=serial,u=utter=new SpeechSynthesisUtterance(text),status=x=>{if(id==serial&&$('audio'))$('audio').textContent=x}
u.voice=voices.find(v=>v.name==D.opt.voice)||voices[0];u.lang='zh-CN';u.rate=slow?.65:.9;u.volume=D.opt.vol
status('Loading Mandarin…');timer=setTimeout(()=>status('Playback delayed. Tap Listen or check the voice in Audio Settings.'),4000)
u.onstart=()=>{if(id!=serial)return;clearTimeout(timer);status('Playing Mandarin…')}
u.onboundary=e=>{if(read&&id==serial&&$('line'))$('line').innerHTML=[...text].map((x,i)=>i===e.charIndex?'<mark>'+x+'</mark>':x).join('')}
u.onend=u.onerror=e=>{if(id!=serial)return;clearTimeout(timer);status(e.error?'Audio unavailable. Tap Listen or choose another voice.':'');if(read&&$('line'))$('line').textContent=text}
synth.speak(u)}
function tone(win=false){try{ctx??=new AudioContext();ctx.resume();(win?[523,659,784,1046]:[659,880]).forEach((n,i)=>{let t=ctx.currentTime+i*.09,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=n;g.gain.value=.13*D.opt.fx;g.gain.exponentialRampToValueAtTime(.0001,t+.25);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.26)})}catch{}}
function voiceMenu(){$('voice').innerHTML=voices.length?voices.map(v=>'<option '+(D.opt.voice==v.name?'selected':'')+'>'+esc(v.name)+'</option>').join(''):'<option>No Mandarin voice installed</option>'}
function settings(){stopSpeech();dlg.innerHTML='<h2>Audio Settings</h2><label>Mandarin voice<select id="voice" onchange="D.opt.voice=this.value;save()"></select></label>'+['Speech volume','Sound effects'].map((n,i)=>'<label>'+n+'<input type="range" min="0" max="1" step=".05" value="'+D.opt[i?'fx':'vol']+'" oninput="D.opt.'+(i?'fx':'vol')+'=+this.value;save()"></label>').join('')+'<label><input type="checkbox" '+(D.opt.auto?'checked':'')+' onchange="D.opt.auto=this.checked;save()"> Auto-play new vocabulary</label><p id="test"></p>'+btn('Test voice',"say('你好');$('test').textContent=voices.length?'你好 • nǐ hǎo':'Install a Mainland Chinese voice first.'")+' '+btn('Done','stopSpeech();dlg.close()','hot');loadVoices();dlg.showModal()}
function page(html,name=''){tick();playing=false;currentScreen=name;stopSpeech();document.body.className=name;app.innerHTML=html;scrollTo(0,0);save()}
function home(){page(`<section class="intro"><div class="eyebrow">HSK 1　 /　 Foundations training</div><h1>Tomasz's Mandarin<br><em>Bootcamp</em></h1><div class="gold">Master the Foundations of Chinese</div><h3>Welcome, Tomasz!</h3><p>Your Mandarin journey starts here. Build your vocabulary, master Chinese sentence structures, and become more confident with every practice session.</p>`+
[['词','Vocabulary','Learn to recognize, understand, and pronounce essential Mandarin vocabulary.'],['句','Grammar','Build Chinese sentences, master word order, and strengthen your grammar foundations.']].map(([x,n,l],i)=>btn('<b>'+x+'</b><span>'+n.toUpperCase()+' TRAINING<small>'+l+'</small></span><i>→</i>',"setup('"+(i?'g':'v')+"')",'path '+(i?'red':''))).join('')+'<div class="row">'+(D.active?btn('Continue Last Session','resume()','hot'):'')+btn('Review My Mistakes','mistakes()')+btn('My Progress','report()')+btn('Teacher Report','report(true)')+'</div></section>','hero')}
const modes=['All Vocabulary','Lessons 1–2','Lessons 3–4','Personal Pronouns','Possessive Pronouns','Verbs','People and Relationships','Objects and Food','Difficult Words','Review Mistakes'],options=(a,i=0)=>a.map((x,j)=>'<option value="'+j+'" '+(i==j?'selected':'')+'>'+x+'</option>').join('')
function setup(mode,mod=0){let g=mode=='g';page('<div class="quiz card"><div class="eyebrow">HSK 1 • Choose your route</div><h2>'+(g?'Grammar':'Vocabulary')+' Training</h2><label>Practice focus<select id="mod">'+options(g?modules.map((m,i)=>i&&i<21?i+' · '+m:m):modes,mod)+'</select></label><label>Session length<select id="len">'+[10,20,30,50,0].map(x=>'<option value="'+x+'">'+(x?x+' questions':'Endless practice')+'</option>').join('')+'</select></label><p>'+(g?'Use full possessives with 的. Mixed practice emphasizes pronouns and word order. Try Switch the Speaker to practice changing perspectives.':'All Vocabulary includes supplementary words. Difficult Words prioritizes missed words, then less practiced ones.')+'</p><div class="row">'+btn('Start Training',"start('"+mode+"',+$('mod').value,+$('len').value)",'hot')+btn('Main Menu','home()')+'</div></div>')}
const first=e=>e.try===0,ind=e=>first(e)&&!e.h&&e.ok,miss=e=>!e.ok,rate=a=>a.length?Math.round(100*a.filter(e=>e.ok).length/a.length)+'%':'—',hist=id=>D.log.filter(e=>e.id===id),run=()=>D.runs.at(-1)
function resolved(e){let a=D.log.filter(x=>x.time>e.time&&x.id===e.id);return new Set(a.slice(a.findLastIndex(miss)+1).filter(ind).map(x=>x.run)).size>=2}
function start(mode,mod,n,items){
let pool=items|| (mode=='g'?G.filter(x=>!mod||x.m==mod):W.filter((x,i)=>mod==1?i<11:mod==2?i>=11&&i<32:mod>=3&&mod<=7?groups[mod-2].includes(x.id):mod==9?hist(x.id).some(miss):true))
if(!pool.length)return alert('No mistakes here yet. Try a new practice session.')
if(D.active&&!confirm('End the unfinished session and start a new one? Your answers will stay in history.'))return
let id=now();D.runs.push({id,ms:0,xp:0,name:mode=='g'?modules[mod]:mode=='v'?modes[mod]:'Mistake review'})
s=D.active={run:id,mode,mod,n,i:0,ids:pool.map(x=>x.id),queue:[],recent:[]};next()}
function resume(){s=D.active;q=db[s.id];quiz(true)}
function weight(x,stats){
let r=D.sr[x.id],w=1+(r?.due<=now()?6:0)+(stats[x.id]||0)*3
for(let t of x.tags)if(t!=x.id)w+=Math.min(5,(stats[t]||0)*.5)
return w/(r&&r.due>now()?2:1)}
function choose(){
let pool=s.ids.map(id=>db[id]),stats=Object.create(null)
for(let e of D.log.slice(-300)){let x=db[e.id];for(let t of uniq([x.id,...x.tags,...e.cats]))stats[t]=Math.max(0,(stats[t]||0)+(e.ok?e.h?0:-.4:1))}
if(s.pair){let pair=db[s.pair];s.pair=null;if(pair&&s.ids.includes(pair.id)&&!s.recent.slice(-4).includes(pair.id))return pair}
let due=s.queue.find(x=>x.at<=s.i),mix=s.mode=='g'&&!s.mod
if(due&&(!mix||s.i%10>=6||db[due.id].m<=9||db[due.id].m==21)){s.queue.splice(s.queue.indexOf(due),1);let x=db[due.id],similar=pool.filter(y=>x.m?x.m==y.m&&x.id!=y.id&&x.tags.some(t=>t.startsWith('@')&&y.tags.includes(t)):x==y);if(similar.length)pool=similar}
else if(mix&&s.i%10<6)pool=pool.filter(x=>x.m<=9||x.m==21)
else if(s.mode=='v'&&s.mod==8){let hard=pool.filter(x=>stats[x.id]>0);if(hard.length>=3)pool=hard}
if(s.mode=='r'&&s.i%3==2){let x=pick(pool);if(x.m)pool=G.filter(y=>x.m==y.m&&x!=y)}
let fresh=pool.filter(x=>!s.recent.includes(x.id));if(fresh.length)pool=fresh
return pool.map(x=>[x,Math.random()**(1/weight(x,stats))]).sort((a,b)=>b[1]-a[1])[0][0]}
function bank(x){
let a=x.a,extra=[]
if(!x.m){let group=(x.id=='不'?groups.at(-1):groups.find(g=>g.includes(x.id)))||keys;return shuffle([x.id,...uniq([...shuffle(group),...shuffle(keys)]).filter(w=>keys.includes(w)&&w!=x.id).slice(0,5)])}
for(let w of a){if(P.includes(w))extra.push(w+'的');if(P.includes(w.slice(0,-1))&&w.endsWith('的'))extra.push(w.slice(0,-1));if(/[他她]/.test(w))extra.push(w.replace(/[他她]/,c=>c=='他'?'她':'他'))}
if(a.includes('不'))extra.unshift('没有')
if(a.some(w=>Q.includes(w)))extra.push(...shuffle(['吗','呢','谁','什么']))
extra.push(...shuffle(['是','的','不','认识','喜欢','有','你','我']))
return shuffle(a.concat(uniq(extra).filter(w=>!a.includes(w)).slice(0,3)))}
function next(){stopSpeech();q=choose();if(q.pair)s.pair=q.pair;s.recent.push(q.id);if(s.recent.length>30)s.recent.shift();Object.assign(s,{id:q.id,bank:bank(q),sel:[],undo:[],h:0,tries:0,fb:false});quiz(true)}

const sentence=x=>x.a.join('')+(!x.m||[3,4,21].includes(x.m)?'':x.en.endsWith('?')?'？':'。'),roman=x=>{let r=x.a.map((w,i)=>w=='不'&&x.a[i+1]=='是'?'bú':py(w)).join(' ').replace(' ,',',');return x.m?cap(r)+(x.en.endsWith('?')?'?':'.'):r},chosen=()=>s.sel.map(i=>s.bank[i]),colors={Subject:'#73bcff',Verb:'#ff8174',Object:'#74dfb2',Possessive:'#cda0ff',Question:'#ffb257',Negation:'#aaaeb9',Pause:'#fff'}
function role(w,i){
if(w=='，')return 'Pause';if(i<0&&P.includes(w)&&q.a.includes(w+'的'))i=q.a.indexOf(w+'的')
if(w.endsWith('的')||q.a[i+1]=='的'&&q.a[i]==w)return 'Possessive'
if(Q.includes(w))return 'Question'
if(['不','没有','不是'].includes(w))return 'Negation'
if(V.includes(w))return 'Verb'
return i<q.a.findIndex(x=>V.includes(x))?'Subject':'Object'}
function tile(i){let w=s.bank[i],r=role(w,q.a.indexOf(w));return '<button class="tile" data-i="'+i+'" style="border-color:'+(s.h>=2?colors[r]:'')+'" onclick="move('+i+')" onkeydown="arrows(event,'+i+')"><span class="zh" lang="zh-CN">'+w+'</span><span class="pin">'+py(w)+'</span>'+(s.h>=2?'<small>'+r+'</small>':'')+'</button>'}
function arrows(e,i){let j=s.sel.indexOf(i),d=e.key=='ArrowLeft'?-1:e.key=='ArrowRight'?1:0;if(j>=0&&d&&s.sel[j+d]!=null){e.preventDefault();move(i,j+d);app.querySelector('[data-i="'+i+'"]').focus()}}
function setSel(a){s.undo.push(s.sel);s.sel=a;quiz()}
function move(i,to){if(s.fb)return;let a=s.sel.filter(j=>j!==i);if(to!=null||!s.sel.includes(i))a.splice(to??a.length,0,i);setSel(a)}
let drag
app.onpointerdown=e=>{let el=e.target.closest('.tile');if(!el||e.button)return;drag={el,x:e.clientX,y:e.clientY,i:+el.dataset.i};el.setPointerCapture(e.pointerId)}
app.onpointermove=e=>{if(!drag)return;let d=drag;if(!d.g&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>7){d.g=d.el.cloneNode(true);d.g.classList.add('ghost');document.body.append(d.g)}if(d.g){d.g.style.left=e.clientX+'px';d.g.style.top=e.clientY+'px';document.querySelector('.over')?.classList.remove('over');document.elementFromPoint(e.clientX,e.clientY)?.closest('.tile,#pool,#bank')?.classList.add('over')}}
app.onpointercancel=()=>{drag?.g?.remove();drag=null;document.querySelector('.over')?.classList.remove('over')}
app.onpointerup=e=>{let d=drag;app.onpointercancel();if(!d?.g)return;let el=document.elementFromPoint(e.clientX,e.clientY),target=el?.closest('.tile');if(el?.closest('#pool'))move(d.i,target?s.sel.indexOf(+target.dataset.i):s.sel.length);else if(el?.closest('#bank')&&s.sel.includes(d.i))move(d.i);else quiz()}
function diff(a,b){let c=b.slice();return a.filter(w=>{let i=c.indexOf(w);if(i<0)return true;c.splice(i,1);return false})}
function analyze(x,a){
let errors=[],cats=[],z=a.join(''),t=x.a.join(''),add=(c,msg)=>{cats.push(c);errors.push(msg)}
if(!x.m){let w=a[0];add('Vocabulary',x.id+' ('+py(x.id)+') means “'+x.en+'”. '+w+' ('+py(w)+') means “'+meaning(w)+'”.');if(py(w)==py(x.id))add('Personal Pronouns','These sound identical. Use the written character to tell them apart.');return {errors,cats}}
let normalize=l=>l.flatMap(w=>groups[2].includes(w)?[w.slice(0,-1),'的']:w=='不是'?['不','是']:[w])
let missing=diff(normalize(x.a),normalize(a)),extra=diff(normalize(a),normalize(x.a))
if(/[他她]/.test(t)&&z!=t&&z.replaceAll('他','她')==t.replaceAll('他','她')||extra.some(w=>/[他她]/.test(w)&&missing.includes(w.replace(/[他她]/,c=>c=='他'?'她':'他'))))add('Personal Pronouns','他 refers to a male person and 她 to a female person. Both sound like tā. Check the English context. With 们, 他们 can also mean a mixed group.')
for(let p of P){
if(z.startsWith(p+'的')&&x.a[0]==p&&x.a[1]!='的'&&a[0].startsWith(p))add('Possessive Pronouns','Use '+p+' (“'+meaning(p)+'”) as the subject here. '+p+'的 means “'+meaning(p+'的')+'”.')
if(t.includes(p+'的')&&!z.includes(p+'的')){let n=t.split(p+'的')[1];add('Possessive Pronouns','Use '+p+'的 (“'+meaning(p+'的')+'”) before '+(keys.filter(w=>n.startsWith(w)).sort((a,b)=>b.length-a.length)[0]||'the noun')+'. This drill uses full possessives. In familiar relationships 的 can sometimes be omitted.')}
}
for(let w of ['吗','呢'])if(t.endsWith(w)&&!z.endsWith(w)||!t.endsWith(w)&&z.includes(w))add('Question Particles',t.endsWith(w)?'Finish with '+w+(w=='吗'?' for this yes/no question.':' to ask the same question back.'):'Leave out '+w+'. '+(x.tags.includes(skills[8])?'The question word already asks for information.':'Follow the sentence type in the prompt.'))
if(t.includes('不是')&&!z.includes('不是')||z.includes('是不'))add('Negation','Place 不 before 是 to form 不是 (“am/is/are not”).')
if(t.includes('没有')&&!z.includes('没有')||z.includes('不有'))add('Negation','Use 没有 for “do not have”.')
if(t.includes('不喜欢')&&!z.includes('不喜欢'))add('Negation','Place 不 immediately before 喜欢 to mean “do not like”.')
let k=x.a.findIndex(w=>V.includes(w)),verb=x.a[k]
if(k>=0&&a.includes(verb)&&a.slice(0,a.indexOf(verb)).join('')!=x.a.slice(0,k).join('')&&a.indexOf(verb)!=k&&!x.a.includes('，'))add('Basic SVO','In this pattern, put '+verb+' after '+x.a.slice(0,k).join('')+' and before '+x.a.slice(k+1).join('')+'.')
if(!missing.length&&!extra.length&&!errors.length){let j=a.findIndex((w,i)=>w!=x.a[i]);if(!x.a[j])j=0;add('Word Order','At position '+(j+1)+', use '+x.a[j]+' ('+role(x.a[j],j).toLowerCase()+') before '+a[j]+'.')}
for(let [arr,label] of [[missing,'Missing'],[extra,'Extra']])if(arr.length)add(arr.some(w=>P.includes(w))?'Personal Pronouns':label+' words',label+' here • '+arr.map(w=>w+' (“'+meaning(w)+'”, '+role(w,x.a.indexOf(w)).toLowerCase()+')').join(' · '))
if(!errors.length)add('Word Order','Compare your sequence with '+x.form+'.')
return {errors:uniq(errors),cats:uniq(cats)}}
function check(i){
if(s.fb)return;tick()
let a=q.m?chosen():[s.bank[i]],z=a.join(''),ok=z===q.a.join('')||!!q.alt?.includes(z),analysis=ok?{errors:[],cats:[]}:analyze(q,a),r=D.sr[q.id]??={level:0,due:0}
let xp=ok?((s.tries?4:s.h?5:q.m?15:10)+(r.due&&r.due<=now()?5:0)):0
D.log.push({prompt:q.en,context:q.ctx||'',correct:sentence(q),pinyin:roman(q),previous:hist(q.id).filter(miss).length,id:q.id,run:s.run,time:now(),ans:z,ok,h:s.h,try:s.tries++,xp,...analysis})
if(ok){if(!s.h&&s.tries==1)r.level++;r.due=now()+day*[.1,1,3,7,14,30][Math.min(5,r.level)];tone()}
else{r.level=0;r.due=now()+600000;if(s.tries==1)s.queue.push({at:s.i+4,id:q.id})}
D.xp+=xp;run().xp+=xp;s.fb=true;award();save();quiz();say(sentence(q));$('feedback').scrollIntoView({block:'nearest'})}
function proceed(){tick();s.i++;if(s.n&&s.i>=s.n)finish(true);else next()}
function retry(){s.fb=false;s.sel=[];s.undo=[];s.bank=shuffle(s.bank);quiz(true)}
const listen=w=>btn('▷ '+w+' · '+py(w),"say('"+w+"')"),sound=()=>btn('▷ Listen Again','say(sentence(q))')+btn('Slow Playback','say(sentence(q),true)'),
lines=a=>a.map(x=>'<p>'+esc(x)+'</p>').join('')
function feedback(e){return '<div id="feedback" class="card feedback"><h3>'+(e.ok?'Excellent, Tomasz!　+'+e.xp+' XP':'Not quite. Let’s learn the difference.')+'</h3>'+(!e.ok?'<p>Your answer • '+esc(q.m?e.ans:meaning(e.ans))+'</p>'+lines(e.errors):'')+'<div class="eyebrow">'+(e.ok?'Model answer':'Correct answer')+'</div><div class="zh" id="line" lang="zh-CN">'+sentence(q)+'</div><div class="gold">'+roman(q)+'</div>'+q.en+(q.m?'<p>'+q.form+'<br>Listen, then repeat the sentence aloud.</p>':'')+'<div class="row">'+sound()+(q.m?btn('Read Along','say(sentence(q),true,true)'):'')+'</div><div class="row">'+uniq(q.a.concat(!q.m&&!e.ok?[e.ans]:[])).filter(w=>w!='，').map(listen).join('')+'</div><div class="row">'+(!e.ok?btn('Try Again','retry()','hot'):'')+btn(s.n==s.i+1?'View Results':'Next →','proceed()',e.ok?'hot':'')+'</div></div>'}
function quiz(newQ=false){
tick();playing=true;currentScreen='quiz';document.body.className='';let e=D.log.at(-1),top=scrollY
let html='<div class="quiz"><div class="row"><span class="eyebrow">'+q.label+'　 •　 '+(s.i+1)+' / '+(s.n||'∞')+'</span>'+btn('Pause','home()')+btn('End Session','finish()')+btn('Pinyin '+(D.opt.pin?'on':'off'),'D.opt.pin=!D.opt.pin;quiz()')+'</div>'+(s.n?'<progress max="'+s.n+'" value="'+(s.i+Number(s.fb))+'"></progress>':'')+'<div class="'+(D.opt.pin?'':'hide')+'">'
if(q.m){let idx=chosen().findIndex((w,i)=>q.a[i]!=w);if(idx<0)idx=s.sel.length
html+='<div class="eyebrow">'+(q.ctx||'Build the sentence')+'</div><h2>'+q.en+'</h2>'
if(!s.fb)html+='<small>Tap or drag to move. Tap again to return a tile. Use full 的 forms.</small><div class="pool" id="pool">'+(s.sel.map(tile).join('')||'<small>Your answer</small>')+'</div><div class="row" id="bank">'+s.bank.map((w,i)=>s.sel.includes(i)?'':tile(i)).join('')+'</div><div class="row">'+btn('Undo','s.sel=s.undo.pop();quiz()','',!s.undo.length)+btn('Clear','setSel([])','',!s.sel.length)+btn('Hint '+s.h+'/3','s.h++;quiz()','',s.h>=3)+btn('Check Answer','check()','hot',!s.sel.length)+'</div>'+(s.h?'<strong>'+q.form+'</strong><p>S = subject · V = verb · O = object</p>':'')+(s.h>=3?'Start with '+q.a[0]+'. '+(q.a[idx]?'Position '+(idx+1)+' needs '+role(q.a[idx],idx).toLowerCase()+'.':'Check for extra tiles.'):'')
}else html+='<div class="center"><div class="zh big" lang="zh-CN">'+q.id+'</div><span class="pin">'+py(q.id)+'</span><div class="row">'+sound()+btn('Auto-play '+(D.opt.auto?'on':'off'),'D.opt.auto=!D.opt.auto;quiz()')+'</div></div><div class="grid options">'+s.bank.map((w,i)=>btn(meaning(w),'check('+i+')',s.fb?w==q.id?'good':w==e.ans?'bad':'':'',s.fb)).join('')+'</div>'
app.innerHTML=html+'</div><div role="status" id="audio" class="gold"></div>'+(s.fb?feedback(e):'')+'</div>';loadVoices();save();scrollTo(0,newQ?0:top);if(newQ&&!q.m&&D.opt.auto&&!s.fb)say(q.id)}

const duration=ms=>Math.floor(ms/60000)+'m '+Math.floor(ms/1000%60)+'s',date=t=>new Date(t).toLocaleString('en-GB'),stats=o=>'<div class="grid">'+Object.entries(o).map(([k,v])=>'<div class="stat"><strong>'+v+'</strong>'+k+'</div>').join('')+'</div>',rows=(a,t)=>a.filter(e=>db[e.id].tags.includes(t)&&first(e)),master=a=>{let b=a.slice(a.findLastIndex(e=>!ind(e))+1);return b.length>=3&&new Set(b.map(e=>e.run)).size>=2&&(!db[b[0].id].m||new Set(b.map(e=>db[e.id].a.join(''))).size>=3)},mastered=t=>master(rows(D.log,t)),vm=()=>keys.filter(mastered).length,gm=()=>skills.filter(mastered).length
const awards=['First Steps','Vocabulary Explorer','Pronoun Master','Possessive Master','Sentence Builder','Word Order Champion','Question Master','Mistake Crusher','Grammar Champion','HSK Foundations Master']
function award(){let c=D.log.filter(ind),g=c.filter(e=>db[e.id].m),tests=[c.length,uniq(c.filter(e=>!db[e.id].m).map(e=>e.id)).length>=10,mastered(skills[0]),mastered(skills[1]),g.length>=10,mastered(skills[2]),mastered(skills[10]),D.log.filter(e=>e.ok&&e.try).length>=5,g.length>=100,vm()==W.length&&gm()==skills.length]
tests.forEach((x,i)=>{if(x&&!D.badges.includes(awards[i])){D.badges.push(awards[i]);$('notice').textContent='★ Achievement unlocked • '+awards[i];setTimeout(()=>{if($('notice').textContent.startsWith('★'))$('notice').textContent=''},3000)}})}
function streak(){let days=new Set(D.log.map(e=>new Date(e.time).toDateString())),t=new Date(),n=0;if(!days.has(t.toDateString()))t.setDate(t.getDate()-1);while(days.has(t.toDateString())){n++;t.setDate(t.getDate()-1)}return n}
function ranking(a){return [...skills,...keys].map(t=>[t,rows(a,t)]).filter(([,b])=>b.length).sort(([,a],[,b])=>a.filter(ind).length/a.length-b.filter(ind).length/b.length||b.length-a.length)}
function advice(a){let b=ranking(a).filter(([,r])=>r.some(e=>!ind(e))).slice(0,4);return '<h3>Your Current Weaknesses</h3>'+(b.map(([t,r])=>{let m=rec[skills.indexOf(t)];return '<p>'+t+' • '+rate(r)+' first try, '+Math.round(100*r.filter(ind).length/r.length)+'% independent</p>'+btn(m?'Module '+m+' · '+modules[m]:'Difficult Words',"setup('"+(m?'g':'v')+"',"+(m||8)+")",'printAdvice')}).join('')||'<p>No recorded gaps yet. Try mixed grammar practice.</p>')}
const wrong=()=>D.log.filter(miss)
function details(a,open=false){return a.slice().reverse().map(e=>{let x=db[e.id];return '<details '+(open?'open':'')+'><summary>'+esc(x.m?x.en:x.id+' • '+x.en)+'　'+(resolved(e)?'Resolved':'Review')+'</summary><p>'+date(e.time)+' · '+(x.m?'Grammar':'Vocabulary')+' / '+x.label+' · '+e.h+' hints · '+hist(e.id).filter(y=>!y.ok&&y.time<e.time).length+' previous errors</p>'+esc(x.ctx||'')+'<p>Submitted　'+esc(e.ans)+(x.m?'':' · '+esc(dict[e.ans]?.[1]))+'</p><strong>'+sentence(x)+'　'+roman(x)+'</strong><p>'+esc(e.cats.join(' / '))+'</p>'+lines(e.errors)+'</details>'}).join('')||'<p>No mistakes to show.</p>'}
const filters=['All mistakes','Vocabulary','Grammar','Personal Pronouns','Possessive Pronouns','Word Order','Negation','Question Structures','Recently Incorrect','Frequently Incorrect','Still learning']
let filtered=[]
function mistakes(i=0){filtered=wrong().filter(e=>{let x=db[e.id],t=x.tags.concat(e.cats);return [true,!x.m,!!x.m,t.includes(skills[0])||P.includes(e.id),t.includes(skills[1])||groups[2].includes(e.id),t.includes(skills[2])||t.includes('Word Order'),t.includes(skills[6]),t.includes(skills[10]),now()-e.time<7*day,hist(e.id).filter(miss).length>=2,!resolved(e)][i]})
page('<h2>Mistake Bank</h2><p>Resolve a question with independent correct answers in two sessions after the last error. History stays available.</p><select aria-label="Filter mistakes" onchange="mistakes(+this.value)">'+options(filters,i)+'</select><div class="row">'+btn('Practice My Mistakes',"review()",'hot',!filtered.length)+btn('Main Menu','home()')+'</div>'+details(filtered))}
function review(){start('r',0,10,uniq(filtered.map(e=>db[e.id])))}
function finish(full=false){tick();if(!full&&!confirm('Finish here and view results?'))return;let a=D.log.filter(e=>e.run==s.run),b=a.filter(first),rank=ranking(a),r=run()
if(full&&s.n||!s.n&&a.length){D.xp+=20;r.xp+=20;tone(true)}
D.active=null;page('<div class="win"><div class="eyebrow">Session results • '+esc(r.name)+'</div><h2>'+(b.length&&b.filter(ind).length/b.length>=.7?'Great work, Tomasz!':'Keep practicing, Tomasz!')+'</h2>'+stats({'Questions completed':b.length,'Correct attempts':a.filter(e=>e.ok).length,'Incorrect attempts':a.filter(miss).length,'First-attempt accuracy':rate(b),'Without hints':rate(b.filter(e=>!e.h)),'Time spent':duration(r.ms),'XP earned':r.xp,'Strongest skill':rank.at(-1)?.[0]||'—','Weakest skill':rank[0]?.[0]||'—'})+'<div class="row">'+btn('Practice Again','again()','hot')+btn('Review Mistakes','mistakes()')+btn('Continue Training',"setup('"+(s.mode=='v'?'v':'g')+"')")+btn('Return to Main Menu','home()')+'</div>'+advice(a)+'<h3>Corrections</h3>'+details(a.filter(miss),true)+'</div>')}
function again(){start(s.mode,s.mod,s.n,s.ids.map(x=>db[x]))}
function freq(a){let counts=new Map();for(let x of a)counts.set(x,(counts.get(x)||0)+1);return [...counts].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([w,n])=>esc(w)+' × '+n).join('　')||'No errors recorded'}
function report(teacher=false){
let a=D.log,b=a.filter(first),v=a.filter(e=>!db[e.id].m),g=a.filter(e=>db[e.id].m),bad=g.filter(miss),r=D.runs,w=v.filter(miss),trend=r.filter(x=>b.some(e=>e.run==x.id)).slice(-10)
page('<div class="eyebrow">Tomasz　 /　 '+date(now())+'</div><h2>'+(teacher?'Teacher Report':'My Progress')+'</h2><div class="row">'+btn('Main Menu','home()')+btn(teacher?'My Progress':'Teacher Report','report('+!teacher+')')+btn('Print / Save PDF','window.print()','hot')+btn('Mistake Bank','mistakes()')+'</div>'+stats({'Questions answered':b.length,'Vocabulary accuracy':rate(v),'Grammar accuracy':rate(g),'First-attempt accuracy':rate(b),'Without hints':rate(b.filter(e=>!e.h)),'Hints used':a.reduce((n,e)=>n+e.h,0),'Total practice':duration(r.reduce((n,x)=>n+x.ms,0)),'Learning streak':streak()+' days','Experience':D.xp+' XP','Sessions started':r.length,'Words mastered':vm()+' / '+W.length,'Concepts mastered':gm()+' / '+skills.length})+'<small>Mode accuracy includes retries. Without hints counts unassisted first attempts only. Mastery requires three consecutive independent successes across two sessions, with distinct examples for grammar.</small>'+advice(a)+'<div class="card"><h3>Grammar skills</h3>'+skills.map(t=>{let l=rows(a,t),p=l.length?Math.round(l.filter(ind).length/l.length*100):0;return '<p>'+t+'　'+rate(l)+' first try · '+(l.length?p+'% independent':'No attempts')+(mastered(t)?' ★ Mastered':'')+'</p><progress value="'+p+'" max="100"></progress>'}).join('')+'</div><h3>Frequently confused words</h3>'+freq(w.map(e=>e.id+' → '+e.ans))+'<h3>Pronoun errors · target → submitted</h3>'+freq(w.filter(e=>P.includes(e.id)||groups[2].includes(e.id)).map(e=>e.id+' → '+e.ans).concat(bad.filter(e=>e.cats.some(c=>c.includes('Pronoun'))).map(e=>db[e.id].a.join('')+' → '+e.ans)))+'<h3>Common grammar mistakes</h3>'+freq(bad.flatMap(e=>e.cats))+'<h3>Recent sessions · first-attempt trend</h3>'+ (trend.map(x=>{let l=b.filter(e=>e.run==x.id);return '<p>'+date(x.id)+' · '+esc(x.name)+' · '+duration(x.ms)+' · '+l.length+' questions · '+rate(l)+'</p><progress value="'+l.filter(e=>e.ok).length+'" max="'+l.length+'"></progress>'}).join('')||'<p>Complete a question to see your trend.</p>')+(teacher?'<h3>Module performance</h3>'+modules.slice(1).map((m,i)=>{let l=b.filter(e=>db[e.id].m==i+1);return '<p>'+m+' · '+l.length+' attempts · '+rate(l)+'</p>'}).join('')+'<h3>Recent corrections</h3>'+details(wrong().slice(-15),true):'<h3>Achievements</h3><div class="grid">'+awards.map(t=>'<div class="stat '+(D.badges.includes(t)?'gold':'dim')+'">'+(D.badges.includes(t)?'★ ':'☆ ')+t+'</div>').join('')+'</div>')+'<div class="card noprint"><h3>Learning data</h3><p>Saved in this browser on this device only. No automatic sync. Use JSON to move your progress.</p><div class="row">'+btn('Export JSON','download()')+btn('Import JSON',"$('file').click()")+btn('Export CSV','download(true)')+btn('Reset Data','resetData()','red')+'</div></div>')}
function resetData(){if(confirm('Delete all local answers, progress, settings and sessions permanently?')){blocked=false;D=fresh();$('notice').textContent='';home()}}
$('file').onchange=async e=>{let file=e.target.files[0];e.target.value='';if(!file)return;try{let d=validate(JSON.parse(await file.text()));if(confirm('Replace current progress with this backup?')){D=d;blocked=false;$('notice').textContent='';home()}}catch{alert('Invalid or incompatible backup. Your data was kept.')}}
function download(csv=false){let data=JSON.stringify(D),ext='json'
if(csv){ext='csv';data='\ufeff'+[['Time','Session','Mode','Category','Prompt','Context','Answer','Correct','Pinyin','Meaning','Result','Hints','Attempt','Error','Explanation','XP','Status'],...D.log.map(e=>{let x=db[e.id];return [date(e.time),e.run,x.m?'Grammar':'Vocabulary',x.label,x.m?x.en:x.id,x.ctx||'',e.ans,sentence(x),roman(x),x.en,e.ok,e.h,e.try+1,e.cats.join('/'),e.errors.join(' '),e.xp,e.ok?'':resolved(e)?'Resolved':'Review']})].map(row=>row.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')}
let a=document.createElement('a');a.download='Tomasz-'+now()+'.'+ext;a.href=URL.createObjectURL(new Blob([data],{type:csv?'text/csv':'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
home()
