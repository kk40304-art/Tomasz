const words=[["你", "nǐ", "you"], ["好", "hǎo", "good"], ["你好", "nǐ hǎo", "hello"], ["您", "nín", "you (polite)"], ["你们", "nǐmen", "you (plural)"], ["对不起", "duìbuqǐ", "sorry"], ["没关系", "méi guānxi", "it's okay"], ["谢谢", "xièxie", "thank you"], ["不", "bù", "not"], ["不客气", "bú kèqi", "you're welcome"], ["再见", "zàijiàn", "goodbye"], ["叫", "jiào", "to be called"], ["什么", "shénme", "what"], ["名字", "míngzi", "name"], ["我", "wǒ", "I / me"], ["是", "shì", "to be"], ["老师", "lǎoshī", "teacher"], ["吗", "ma", "yes/no question particle"], ["学生", "xuésheng", "student"], ["人", "rén", "person"], ["中国", "Zhōngguó", "China"], ["美国", "Měiguó", "United States"], ["她", "tā", "she / her"], ["他", "tā", "he / him"], ["谁", "shéi", "who"], ["的", "de", "possessive particle"], ["汉语", "Hànyǔ", "Mandarin Chinese"], ["哪", "nǎ", "which"], ["国", "guó", "country"], ["呢", "ne", "follow-up question particle"], ["同学", "tóngxué", "classmate"], ["朋友", "péngyou", "friend"], ["我们", "wǒmen", "we / us"], ["他们", "tāmen", "they / them"], ["她们", "tāmen", "they / them (female)"], ["我的", "wǒ de", "my / mine"], ["你的", "nǐ de", "your / yours"], ["他的", "tā de", "his"], ["她的", "tā de", "her / hers"], ["我们的", "wǒmen de", "our / ours"], ["你们的", "nǐmen de", "your / yours (plural)"], ["他们的", "tāmen de", "their / theirs"], ["她们的", "tāmen de", "their / theirs (female)"], ["吃", "chī", "to eat"], ["喝", "hē", "to drink"], ["看", "kàn", "to look at / read / watch"], ["买", "mǎi", "to buy"], ["喜欢", "xǐhuan", "to like"], ["学习", "xuéxí", "to study"], ["认识", "rènshi", "to know / be acquainted with"], ["有", "yǒu", "to have"], ["没有", "méiyǒu", "to not have"], ["不是", "bú shì", "to not be"], ["爸爸", "bàba", "father"], ["妈妈", "māma", "mother"], ["哥哥", "gēge", "older brother"], ["姐姐", "jiějie", "older sister"], ["书", "shū", "book"], ["手机", "shǒujī", "mobile phone"], ["电脑", "diànnǎo", "computer"], ["水", "shuǐ", "water"], ["茶", "chá", "tea"], ["米饭", "mǐfàn", "cooked rice"], ["苹果", "píngguǒ", "apple"], ["波兰", "Bōlán", "Poland"], ["台湾", "Táiwān", "Taiwan"], ["中文", "Zhōngwén", "Chinese language"]];
const dict=Object.fromEntries(words.map(([w,p,e])=>[w,[p,e]])),keys=Object.keys(dict)
Object.assign(dict,{你:['nǐ','you (singular, informal)'],他们:['tāmen','they (male or mixed)'],他们的:['tāmen de','their (male or mixed)'],你的:['nǐ de','your (singular)'], '，':[',','pause'],托马什:['Tuōmǎshí','Tomasz'],安娜:['Ānnà','Anna'],大卫:['Dàwèi','David'],李明:['Lǐ Míng','Li Ming'],王芳:['Wáng Fāng','Wang Fang'],小林:['Xiǎolín','Xiao Lin'],哪国:['nǎ guó','which country']})
const split=s=>s.split(' '),P=split('我 你 他 她 我们 你们 他们 她们'),V=split('吃 喝 看 买 喜欢 学习 认识 有 没有 叫 是 不是'),R=split('老师 学生 同学 朋友 爸爸 妈妈 哥哥 姐姐'),O=split('书 手机 电脑 水 茶 米饭 苹果'),Q=split('吗 呢 谁 什么 哪 哪国'),groups=[keys.slice(0,11),P,P.map(x=>x+'的'),V,R,O,split('中国 美国 波兰 台湾 国 人 汉语 中文'),Q.concat(['的','不'])],
modules=['Mixed practice','Personal Pronouns','Plural Pronouns','Possessive Pronouns','Plural Possessive Pronouns','Subject vs. Possessive','Basic SVO','Possessive Objects','Possessive Subjects','Two Possessives','Identity Statements','Negative Identity','Possessive Identity','Names','Questions with 什么','Questions with 吗','Questions with 谁','Questions with 哪','Follow-ups with 呢','Negation and Possession','Grand Grammar Review','Switch the Speaker'],
skills=['Personal Pronouns','Possessive Pronouns','Basic SVO','Possessive Subjects','Possessive Objects','是 Statements','Negation','Yes/no Questions','Question Words','Question Particles','Question Formation'],rec=[1,5,6,8,7,10,19,15,16,18,15],
db={},G=[],W=keys.map((w,i)=>db[w]={id:w,m:0,en:dict[w][1],a:[w],tags:[w],label:i<7?'Lesson 1':i<11?'Lesson 2':i<22?'Lesson 3':i<32?'Lesson 4':'Supplementary'})
const cap=s=>s[0].toUpperCase()+s.slice(1), meaning=w=>dict[w][1],py=w=>dict[w][0]
function add(m,en,z,form,ctx='',alt=[]){
let id='g'+G.length,a=split(z),tags=[],tag=i=>tags.push(skills[i]),k=a.findIndex(x=>V.includes(x))
if(a.some(x=>P.includes(x)))tag(0)
if(z.includes('的'))tag(1)
if(k>=0&&!z.includes('是'))tag(2)
if(k>0&&a.slice(0,k).join('').includes('的'))tag(3)
if(k>=0&&a.slice(k+1).join('').includes('的'))tag(4)
if(z.includes('是'))tag(5)
if(/[不没]/.test(z))tag(6)
if(z.includes('吗'))tag(7)
if(/谁|什么|哪/.test(z))tag(8)
if(/[吗呢]/.test(z))tag(9)
if(en.endsWith('?'))tag(10)
for(let p of P)if(a.includes(p)||a.includes(p+'的'))tags.push('@'+p)
G.push(db[id]={id,m,en:cap(en),a,form,ctx,alt,tags,label:modules[m]})
}
const actions=[['吃 苹果','eat','apples'],['喝 茶','drink','tea'],['看 书','read','books'],['学习 中文','study','Chinese'],['喝 水','drink','water'],['买 苹果','buy','apples'],['吃 米饭','eat','rice'],['喜欢 茶','like','tea']],third=v=>v=='study'?'studies':v+'s'
P.forEach((p,i)=>{
let s=['I','you','he','she','we','you all','they','they'][i],o=['me','you','him','her','us','you all','them','them'][i],d=['my','your','his','her','our','your','their','their'][i],t=i==2||i==3,b=i==0?'am':t?'is':'are',c=['','One listener.','','','','Several listeners.','Male or mixed group.','All-female group.'][i],v=x=>t?third(x):x,pl=i>=4?'s':'',pos=p+'的',obj=i===0?'你':'我',od=i===0?'your':'my'
actions.forEach(([z,x,y],j)=>{
if(j<5)add(i<4?1:2,s+' '+v(x)+' '+y+'.',p+' '+z,'S + V + O',c)
else add(6,s+' '+v(x)+' '+y+'.',p+' '+z,'S + V + O',c)
})
;['老师','朋友','同学','书','手机','电脑','妈妈','哥哥'].forEach((n,j)=>{
add(i<4?3:4,d+' '+meaning(n)+'.',(j%2?p+' 的':pos)+' '+n,'Owner + 的 + noun',c)
})
;['学生','老师','中国 人','美国 人','波兰 人'].forEach((n,j)=>{
let y=j<2?(pl?'':'a ')+meaning(n)+pl:['Chinese','American','Polish'][j-2]
add(10,s+' '+b+' '+y+'.',p+' 是 '+n,'S + 是 + noun',c)
add(11,s+' '+b+' not '+y+'.',p+(j%2?' 不是 ':' 不 是 ')+n,'S + 不 + 是 + noun',c)
if(j<3)add(15,b+' '+s+' '+y+'?',p+' 是 '+n+' 吗','S + 是 + noun + 吗',c)
})
;['老师','朋友','同学','汉语 老师'].forEach((n,j)=>{
let y=j==3?'Mandarin teacher':meaning(n)
add(12,s+' '+b+' '+od+' '+y+pl+'.',p+' 是 '+obj+'的 '+n,'S + 是 + possessive + noun',c)
if(i<4){
add(15,b+' '+s+' '+od+' '+y+'?',p+' 是 '+obj+'的 '+n+' 吗','S + 是 + possessive + noun + 吗',c)
add(16,'who is '+d+' '+y+'?','谁 是 '+pos+' '+n,'谁 + 是 + possessive + noun',c,[pos+n.replaceAll(' ','')+'是谁'])
}
})
if(i<4){
;['托马什','安娜','大卫','李明','王芳','小林'].forEach(n=>add(13,d+' name is '+meaning(n)+'.',p+' 叫 '+n,'S + 叫 + name',c))
add(14,'what is '+d+' name?',p+' 叫 什么 名字','S + 叫 + 什么 + 名字',c)
}
;[['喜欢','like'],['喝','drink'],['吃','eat'],['买','buy']].forEach(([x,y])=>add(14,'what '+(t?'does':'do')+' '+s+' '+y+'?',p+' '+x+' 什么','S + V + 什么',c))
add(16,'who '+b+' '+s+'?',p+' 是 谁','S + 是 + 谁',c)
add(16,'who '+(t?'does':'do')+' '+s+' know?',p+' 认识 谁','S + V + 谁',c)
add(17,'what nationality '+b+' '+s+'?',p+' 是 哪 国 人','S + 是 + 哪 + 国 + 人',c)
;['老师','朋友','同学','爸爸','妈妈'].forEach(n=>add(17,'what nationality is '+d+' '+meaning(n)+'?',pos+' '+n+' 是 哪 国 人','Possessive + noun + 是 + 哪 + 国 + 人',c))
let f=i==1?'我':'你',fe=i==1?'me':'you'
if(i!=5)for(let [x,y] of [['是 学生',b+' '+(pl?'':'a ')+'student'+pl],['喜欢 茶',v('like')+' tea'],['是 波兰 人',b+' Polish'],['学习 汉语',v('study')+' Mandarin']])add(18,s+' '+y+'. What about '+fe+'?',p+' '+x+' ， '+f+' 呢','Statement + pause + person + 呢',c)
for(let n of ['电脑','手机']){
add(19,s+' '+(t?'has':'have')+' a '+meaning(n)+'.',p+' 有 '+n,'S + 有 + noun',c)
add(19,s+(t?' doesn’t':' don’t')+' have a '+meaning(n)+'.',p+' 没有 '+n,'S + 没有 + noun',c)
}
add(19,s+(t?' doesn’t':' don’t')+' like tea.',p+' 不 喜欢 茶','S + 不 + V + O',c)
add(15,(t?'does':'do')+' '+s+' like tea?',p+' 喜欢 茶 吗','S + V + O + 吗',c)
if(i>=4)return
for(let [r,e] of [['老师','teacher'],['朋友','friend'],['同学','classmate'],['姐姐','older sister'],['哥哥','older brother'],['妈妈','mother']]){
for(let [x,y] of [['喜欢','like'],['认识','know']]){
add(5,s+' '+v(y)+' '+od+' '+e+'.',p+' '+x+' '+obj+'的 '+r,'S + V + possessive + noun')
add(5,d+' '+e+' '+third(y)+' '+(i==0?'you':'me')+'.',pos+' '+r+' '+x+' '+obj,'Possessive + noun + V + object')
}
add(7,s+' '+v('know')+' '+(i==2?'her':'his')+' '+e+'.',p+' 认识 '+(i==2?'她':'他')+' 的 '+r,'S + V + owner + 的 + noun')
for(let [z,x,y] of actions.slice(4))add(8,d+' '+e+' '+third(x)+' '+y+'.',pos+' '+r+' '+z,'Possessive + noun + V + O')
for(let [n,w] of [['朋友','friend'],['老师','teacher']]){
add(9,d+' '+e+' knows '+od+' '+w+'.',pos+' '+r+' 认识 '+obj+'的 '+n,'Owner + noun + V + owner + noun')
add(20,'does '+d+' '+e+' like '+od+' '+w+'?',pos+' '+r+' 喜欢 '+obj+'的 '+n+' 吗','Possessive subject + V + possessive object + 吗')
add(20,d+' '+e+' is not '+od+' '+w+'.',pos+' '+r+' 不是 '+obj+'的 '+n,'Possessive subject + 不是 + possessive object')
}
}
add(7,s+' '+v('read')+' '+od+' book.',p+' 看 '+obj+'的 书','S + V + possessive + noun')
add(20,s+' '+v('know')+' '+od+' Mandarin teacher.',p+' 认识 '+obj+'的 汉语 老师','S + V + possessive + 汉语 + noun')
})
add(20,'She is your teacher, not my teacher.','她 是 你的 老师 ， 不是 我的 老师','Identity + pause + negative identity')
add(20,'His friend is not my classmate.','他的 朋友 不是 我的 同学','Possessive subject + 不是 + possessive object')
add(9,'Your classmate reads his book.','你的 同学 看 他的 书','Possessive subject + V + possessive object')
for(let speaker of ['Tomasz','Anna'])for(let owner of ['Tomasz','Anna'])for(let n of ['书','手机','电脑','苹果','茶','水']){
let mine=speaker==owner
add(21,(mine?'My ':'Your ')+meaning(n)+'.',(mine?'我':'你')+' 的 '+n,'Speaker or listener + 的 + noun','Speaker • '+speaker+'   /   Listener • '+(speaker=='Anna'?'Tomasz':'Anna')+'   /   Owner of the '+meaning(n)+' • '+owner)
}
for(let [m,en,z,f] of [
[5,'She knows your teacher.','她 认识 你的 老师','S + V + possessive + noun'],
[5,'Her teacher knows you.','她的 老师 认识 你','Possessive + noun + V + object'],
[7,'She knows your friend.','她 认识 你的 朋友','S + V + possessive + noun'],
[7,'I like your Mandarin teacher.','我 喜欢 你的 汉语 老师','S + V + possessive + noun'],
[8,'His teacher drinks water.','他的 老师 喝 水','Possessive subject + V + O'],
[9,'His teacher likes my friend.','他的 老师 喜欢 我的 朋友','Possessive subject + V + possessive object'],
[19,'She is not my teacher.','她 不 是 我的 老师','S + 不 + 是 + possessive + noun'],
[20,'Who is his Mandarin teacher?','谁 是 他的 汉语 老师','谁 + 是 + possessive + 汉语 + noun'],
[20,'What does your friend like?','你的 朋友 喜欢 什么','Possessive subject + V + 什么'],
[20,'What is her teacher’s name?','她的 老师 叫 什么 名字','Possessive subject + 叫 + 什么 + 名字'],
[20,'I have a book. What about you?','我 有 书 ， 你 呢','S + 有 + O + pause + person + 呢'],
[20,'What nationality is his older brother?','他的 哥哥 是 哪 国 人','Possessive subject + 是 + 哪 + 国 + 人'],
[20,'We don’t have books.','我们 没有 书','S + 没有 + O']
])add(m,en,z,f)
for(let q of G){
if(q.a[0]=='谁'&& !q.alt.length)q.alt.push(q.a.slice(2).join('')+'是谁')
if(q.m===1||q.m===2)q.form='Personal pronoun + verb + object'
}

for(let [en,z] of [['I eat apples.','我 吃 苹果'],['He drinks tea.','他 喝 茶'],['She reads books.','她 看 书'],['You study Chinese.','你 学习 中文']])add(6,en,z,'S + V + O')
add(7,'I like your teacher.','我 喜欢 你的 老师','S + V + possessive + noun')
add(7,'He reads my book.','他 看 我的 书','S + V + possessive + noun')
add(13,'His name is Wang Wei.','他 叫 王伟','S + 叫 + name')
add(13,'Her name is Li Na.','她 叫 李娜','S + 叫 + name')
Object.assign(dict,{王伟:['Wáng Wěi','Wang Wei'],李娜:['Lǐ Nà','Li Na'],张杰:['Zhāng Jié','Zhang Jie'],刘洋:['Liú Yáng','Liu Yang'],陈明:['Chén Míng','Chen Ming'],林美:['Lín Měi','Lin Mei']})
for(let x of G){
if(x.m==13){
let w=({他安娜:'张杰',他王芳:'陈明',她大卫:'林美',她托马什:'刘洋'})[x.a[0]+x.a[2]]
if(w){x.a[2]=w;x.en=x.en.split(' is ')[0]+' is '+meaning(w)+'.'}
}
if(x.m===21)x.ctx+=' • Speak from the current speaker’s perspective.'
if(x.m===5)x.pair=G.find(y=>y.m===5&&x!==y&&x.a[1]===y.a[2]&&x.a[3]===y.a[1]&&x.a[0]+'的'===y.a[0]&&x.a[2]===y.a[3]+'的')?.id
}
