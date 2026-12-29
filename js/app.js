

// ===== Подставьте свои файлы здесь =====
const IMG_CALM='assets/images/calm.jpg', IMG_ANGRY='assets/images/angry.jpg', MUSIC='assets/audio/music-1.mp3';
const MUSIC_LIST=[MUSIC,'assets/audio/music-2.mp3','assets/audio/music-3.mp3','assets/audio/music-4.m4a'];
let musicIdx=0;


const T={
ru:{title:'Слава Нетаньяху и Израилю',intro:'Жми пробел или тапай, когда стрелка в зелёном. Пять промахов, и коалиция распадается.',start:'Начать игру',again:'Заново',
score:'Счёт',lives:'Жизни',speed:'Скорость',none:'нет',over:'Ты не попал в цель. Мир осудит тебя. Но не так, как ты сам себя. Счёт: ',
mazal:'Поздравляем!',won:' попаданий! Вы получили гражданство Израиля (в игре 🇮🇱)',next:'Дальше',pause:'⏸ Пауза',resume:'▶ Продолжить',restart:'↻ Заново',
cit:'Гражданства: ',shop:'Магазин',openShop:'🛒 Магазин',back:'Назад',wallet:n=>'Гражданств у вас: '+n+'. Покупка действует со следующей игры.',bought:'куплено ✓',price:'цена: ',
items:['❤️ Дополнительная жизнь','🟡 Золотая стрелка','🟢 Широкая зелёная зона','🐢 Медленный разгон'],
lines:['Я всё видел. Я всегда всё вижу.','Не оборачивайся.','Твоё имя уже в списке.','Я знаю, что ты не спишь.','Зелёной зоны больше нет. Есть только я.','Промахнись ещё раз. Я жду.','Кто это дышит у тебя за спиной?','Закрой глаза. Я всё равно тут.','Международный суд не отвечает. Его телефон у меня.','Ты нажал. Теперь нажмут тебя.','Свет в твоей комнате выключаю я.']},
he:{mazal:'מזל טוב!',won:' פגיעות! קיבלתם אזרחות ישראלית (במשחק 🇮🇱)',next:'המשך',pause:'⏸ השהה',resume:'▶ המשך',restart:'↻ מחדש',
cit:'אזרחויות: ',shop:'חנות',openShop:'🛒 חנות',back:'חזרה',wallet:n=>'יש לכם '+n+' אזרחויות. הקנייה פועלת מהמשחק הבא.',bought:'נקנה ✓',price:'מחיר: ',
items:['❤️ חיים נוספים','🟡 מחוג זהב','🟢 אזור ירוק רחב','🐢 האצה איטית'],title:'תהילה לנתניהו ולישראל',intro:'לחצו על רווח או הקישו כשהמחוג בירוק. חמש החטאות, והקואליציה מתפרקת.',start:'התחל משחק',again:'שוב',
score:'ניקוד',lives:'חיים',speed:'מהירות',none:'אין',over:'לא פגעת במטרה. העולם ישפוט אותך. אבל לא כמו שתשפוט את עצמך. ניקוד: ',
lines:['ראיתי הכול. אני תמיד רואה הכול.','אל תסתובב.','השם שלך כבר ברשימה.','אני יודע שאתה לא ישן.','אין יותר אזור ירוק. יש רק אני.',
'תחטיא עוד פעם. אני מחכה.','מי זה נושם מאחוריך?','תעצום עיניים. אני עדיין כאן.','בית הדין הבינלאומי לא עונה. הטלפון שלו אצלי.','לחצת. עכשיו ילחצו עליך.','את האור בחדר שלך מכבה אני.']}};
let lang='ru',over=false;
try{if(localStorage.getItem('gz-lang')==='he')lang='he'}catch(e){}
const $=id=>document.getElementById(id), cv=$('c'), x=cv.getContext('2d');
const rnd=(a,b)=>a+Math.random()*(b-a), TAU=Math.PI*2;
new Image().src=IMG_ANGRY;
const IMG_KIPA='assets/images/kipa.jpg';
var useKipa=false;
const face=src=>{$('pic').src=useKipa&&src===IMG_CALM?IMG_KIPA:src;$('game').classList.toggle('angry',src===IMG_ANGRY)};
face(IMG_CALM);
const music=new Audio(MUSIC_LIST[musicIdx]); music.loop=false;
music.addEventListener('ended',()=>{
  musicIdx=(musicIdx+1)%MUSIC_LIST.length;
  music.src=MUSIC_LIST[musicIdx];music.currentTime=0;
  music.play().catch(()=>{});
});
music.volume=.55;
let ac,W,H,playing=false,score,lives,speed,angle,zone,size,drift,dir,last=0,calmT,lockUntil=0,bits=[];

function tone(f,to,dur,type,vol,delay=0){
  if(!ac)return;
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur);
}
function newZone(){
  // любое место круга, но не под стрелкой и не там же, где была
  const far=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b))),old=zone;
  do zone=Math.random()*TAU;while(far(zone,angle)<1||(old!==undefined&&far(zone,old)<.8));
  drift=score>2&&Math.random()<.55?rnd(.3,.5+score*.05)*(Math.random()<.5?-1:1):0}
function hud(){const L=T[lang];$('hud').innerHTML=`${L.score}: ${score} &nbsp; ${L.lives}: ${save.admin?'∞':'✡'.repeat(lives)||L.none} &nbsp; ${L.speed}: x${(speed/2).toFixed(1)}`}
const playMusic=()=>music.play().catch(()=>{});
playMusic();
['pointerdown','keydown','touchend','click'].forEach(ev=>addEventListener(ev,()=>{if(music.paused&&!won&&!document.body.classList.contains('dark'))playMusic()}));
function menu(){
  const L=T[lang];
  $('title').textContent=L.title;$('title').hidden=over;
  $('text').textContent=over?L.over+score+'.':L.intro;
  $('btn').textContent=over?L.again:L.start;
  for(const id of ['screen','say','hud'])$(id).dir=lang==='he'?'rtl':'ltr';
  document.documentElement.lang=lang;
  
  if(score!==undefined)hud();
}
menu();
const laserSnd=new Audio('assets/audio/laser.mp3');
laserSnd.addEventListener('ended',()=>music.volume=.55);
const winSnd=new Audio('assets/audio/win.mp3');
winSnd.addEventListener('ended',()=>{if(won)playMusic()});
// праздник: конфетти, салюты и звёзды поверх экрана гражданства
function party(){
  const c=$('party'),g=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
  const col=['#0038b8','#19a0ff','#ffd34d','#fff','#7fa6f0'];
  const conf=[...Array(90)].map((_,i)=>({x:Math.random()*c.width,y:-Math.random()*c.height,v:rnd(2,5),r:rnd(0,TAU),c:col[i%5]}));
  let fire=[],n=0;
  (function step(){
    g.clearRect(0,0,c.width,c.height);
    if(!won){c.width=c.height=0;return}
    if(n++%24===0){const x=rnd(.1,.9)*c.width,y=rnd(.08,.5)*c.height,k=col[n%3];for(let i=0;i<30;i++){const a=i/30*TAU,v=rnd(2,5);fire.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:k})}}
    fire=fire.filter(f=>f.l>0);
    for(const f of fire){f.x+=f.vx;f.y+=f.vy;f.vy+=.06;f.l-=.022;g.globalAlpha=Math.max(0,f.l);g.fillStyle=f.c;g.fillRect(f.x-3,f.y-3,6,6)}
    g.globalAlpha=1;g.font='28px sans-serif';
    conf.forEach((q,i)=>{q.y+=q.v;q.r+=.08;if(q.y>c.height)q.y=-20;g.save();g.translate(q.x+Math.sin(q.r)*14,q.y);g.rotate(q.r);g.fillStyle=q.c;
      if(i%9===0){g.fillStyle='#0038b8';g.fillText('✡',-12,10)}else g.fillRect(-5,-3,10,7);g.restore()});
    requestAnimationFrame(step);
  })();
}
const BONUS=[['life',1],['zone',2],['slow',2]];
const SKINS=[
  ['gold','needle',1,'#d4a017'],['red','needle',1,'#e0102f'],['blue','needle',1,'#19a0ff'],['green','needle',1,'#1aa260'],['black','needle',2,'#06154a'],
  ['night','dial',2,'#9db8f5'],['dcream','dial',2,'#fff3d6'],['drose','dial',2,'#ffd6e0'],['dmint','dial',2,'#c9f2df'],
  ['fgold','frame',2,'#d4a017'],['fneon','frame',2,'#00e5ff'],['fsilver','frame',2,'#c0c0c0'],['fblue','frame',2,'#19a0ff'],['fstars','frame',3,'stars'],
  ['set','set',50,'#d4a017']
];
const SKIN_CATS=['dial','frame','needle','set'];
const SYM=['✡','🇮🇱','⭐','🕊'];
const S={ru:{tabs:['Бонусы','Скины','Казино','Коды'],bonus:{life:'❤️ Дополнительная жизнь',zone:'🟢 Широкая зелёная зона',slow:'🐢 Медленный разгон'},
skinCats:['Циферблаты','Рамки','Стрелки','Комплекты'],
skins:{gold:'Золотая стрелка',red:'Красная стрелка',blue:'Синяя стрелка',green:'Зелёная стрелка',black:'Чёрная стрелка',
night:'Голубой циферблат',dcream:'Кремовый циферблат',drose:'Розовый циферблат',dmint:'Мятный циферблат',
fgold:'Золотая рамка',fneon:'Неоновая рамка',fsilver:'Серебряная рамка',fblue:'Синяя рамка',fstars:'Рамка со звёздами',
set:'👑 Звёздный комплект'},
on:'надето ✓ (снять)',wear:'надеть',spin:'🎰 Крутить за 1 гражданство',rules:'Три одинаковых: получаете 5. Два одинаковых: ставка возвращается. Только игровые гражданства.',win:n=>n?'Выигрыш: '+n:'Мимо!'},
he:{tabs:['בונוסים','סקינים','קזינו','קודים'],bonus:{life:'❤️ חיים נוספים',zone:'🟢 אזור ירוק רחב',slow:'🐢 האצה איטית'},
skinCats:['לוחות','מסגרות','מחוגים','סטים'],
skins:{gold:'מחוג זהב',red:'מחוג אדום',blue:'מחוג כחול',green:'מחוג ירוק',black:'מחוג שחור',
night:'לוח תכלת',dcream:'לוח קרם',drose:'לוח ורוד',dmint:'לוח מנטה',
fgold:'מסגרת זהב',fneon:'מסגרת ניאון',fsilver:'מסגרת כסף',fblue:'מסגרת כחולה',fstars:'מסגרת כוכבים',
set:'👑 סט כוכבים'},
on:'בשימוש ✓ (הסר)',wear:'השתמש',spin:'🎰 סובב תמורת אזרחות אחת',rules:'שלושה זהים: מקבלים 5. שניים זהים: ההימור חוזר. אזרחויות של המשחק בלבד.',win:n=>n?'זכייה: '+n:'החטאה!'}};
let save={cit:0,own:{},skin:{},admin:false,adminUntil:0,extra:0},tab=0,skinSub=0,reels=['✡','✡','✡'],result=null;
try {
  const v=JSON.parse(localStorage.getItem('gz-save'));
  if(v && typeof v==='object' && !Array.isArray(v)) {
    save.cit=Number.isFinite(Number(v.cit))?Math.max(0,Math.floor(Number(v.cit))):0;
    save.own=v.own && typeof v.own==='object' && !Array.isArray(v.own)?v.own:{};
    save.skin=v.skin && typeof v.skin==='object' && !Array.isArray(v.skin)?v.skin:{};
    save.admin=v.admin===true;
    save.adminUntil=Number.isFinite(Number(v.adminUntil))?Number(v.adminUntil):0;
    save.extra=Number.isFinite(Number(v.extra))?Math.max(0,Math.min(1000,Math.floor(Number(v.extra)))):0;
  }
} catch(e) { console.warn('Не удалось прочитать сохранение игры:',e); }
for(const key of ['life','zone','slow']) save.own[key]=save.own[key]===true;
for(const [id,type] of SKINS) { if(save.own[id]!==true) save.own[id]=false; }
for(const type of ['needle','dial','frame','set']) {
  const selected=save.skin[type];
  if(selected && !SKINS.some(item=>item[0]===selected && item[1]===type)) save.skin[type]=null;
}
function skinColor(type,def){const k=SKINS.find(q=>q[0]===save.skin[type]);return k?k[3]:def}
function formatCit(value){return new Intl.NumberFormat(lang==='he'?'he-IL':'ru-RU',{maximumFractionDigits:0}).format(value)}
function store(){try{localStorage.setItem('gz-save',JSON.stringify(save))}catch(e){console.warn('Не удалось сохранить игру:',e)}$('cit').textContent=T[lang].cit+formatCit(save.cit);if(!$('shop').hidden)shopDraw()}
function add(text,fn,off,cls){const b=document.createElement('button');b.textContent=text;b.disabled=!!off;b.onclick=fn;if(cls)b.className=cls;$('items').appendChild(b);return b}
const WHEEL=[0,2,0,3,0,2,0,0];
let bet=1,turn=0,spinning=false;
const luck=()=>(save.skin.set?.24:0)+(lang==='he'?.24:0);
function wheelDraw(){
  const W2=lang==='he'
    ?{spin:'🎰 סובב',bet:'הימור: ',all:'הכול',win:n=>n?'זכיתם: '+n:'לא זכיתם כלום',info:'אזרחויות של המשחק בלבד.',none:'כלום'}
    :{spin:'🎰 Крутить',bet:'Ставка: ',all:'Всё',win:n=>n?'Вы получили: '+n:'Ничего не выпало',info:'Только игровые гражданства.',none:'0'};
  bet=Math.max(1,Math.min(bet,save.cit||1));
  const box=document.createElement('div');box.id='wheelbox';
  box.innerHTML='<b>▼</b><canvas id="wheel" width="240" height="240"></canvas>';$('items').appendChild(box);
  const c=box.querySelector('canvas'),g=c.getContext('2d'),step=Math.PI*2/WHEEL.length;
  g.translate(120,120);g.textAlign='center';g.font='900 24px Arial';
  WHEEL.forEach((m,i)=>{
    const a0=i*step-Math.PI/2-step/2;
    g.fillStyle=m===3?'#d4a017':m===2?'#0038b8':i%2?'#dfe8ff':'#fff';
    g.beginPath();g.moveTo(0,0);g.arc(0,0,116,a0,a0+step);g.closePath();g.fill();g.strokeStyle='#0038b8';g.lineWidth=3;g.stroke();
    g.save();g.rotate(i*step);g.fillStyle=m?'#fff':'#0038b8';g.fillText(m?m+'x':W2.none,0,-80);g.restore();
  });
  c.style.transform=`rotate(${turn}deg)`;
  const row=document.createElement('div');row.id='betrow';$('items').appendChild(row);
  const mk=(text,fn)=>{const q=document.createElement('button');q.textContent=text;q.disabled=spinning;q.onclick=fn;row.appendChild(q)};
  mk('−',()=>{bet--;shopDraw()});
  const n=document.createElement('span');n.textContent=W2.bet+bet;row.appendChild(n);
  mk('+',()=>{bet++;shopDraw()});mk(W2.all,()=>{bet=save.cit;shopDraw()});
  const go=add(W2.spin,()=>{
    if(spinning||save.cit<bet)return;
    let i=Math.random()*WHEEL.length|0;
    // бонус удачи: часть проигрышей превращается в выигрыш
    if(!WHEEL[i]&&Math.random()<luck()){const wins=WHEEL.map((m,k)=>m?k:-1).filter(k=>k>=0);i=wins[Math.random()*wins.length|0]}
    const got=bet*WHEEL[i];
    save.cit+=got-bet;try{localStorage.setItem('gz-save',JSON.stringify(save))}catch(e){}
    spinning=true;result=null;go.disabled=true;row.querySelectorAll('button').forEach(q=>q.disabled=true);
    turn=Math.ceil(turn/360)*360+1800+(360-i*360/WHEEL.length)%360;
    c.style.transform=`rotate(${turn}deg)`;
    setTimeout(()=>{spinning=false;result=got;shopDraw()},3100);
  },spinning||save.cit<1);
  const q=document.createElement('p');q.textContent=(result===null?'':W2.win(result)+' · ')+(lang==='he'?'סיכוי לזכות: ':'Шанс выигрыша: ')+Math.round((.375+.625*luck())*100)+'% · '+W2.info;$('items').appendChild(q);
}
let codeMsg='';
// в файле лежат только отпечатки (SHA-256), сами код и пароль по ним не восстановить
async function sha256(v){
  const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v));
  return [...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
const ADMIN_CODE_HASH='13a99ef0728e90978c33ef2c8450ae9f11cdcf618b9adf3ec0103b2eec01a3cb';
const ADMIN_PASS_HASH='66e6b886df07ef655c9680c1b08d4190afd5eface38182bff687bb85c1e03b87';
const ADMIN_MS=15*60*1000;
function adminActive(){return save.admin&&save.adminUntil&&Date.now()<save.adminUntil}
function codesDraw(){
  const he=lang==='he',active=adminActive();
  if(save.admin&&!active){save.admin=false;save.adminUntil=0;store();return}
  const field=(type,ph)=>{const i=document.createElement('input');i.type=type;i.placeholder=ph;i.autocapitalize='off';i.autocomplete='off';$('items').appendChild(i);return i};
  if(!active){
    const code=field('password',he?'הכניסו קוד':'Введите код');
    add(he?'הפעל':'Применить',async()=>{
      const hash=await sha256(code.value.trim());
      if(hash===ADMIN_CODE_HASH){save.admin=true;save.adminUntil=Date.now()+ADMIN_MS;codeMsg='';if(score!==undefined)hud()}
      else codeMsg=he?'קוד שגוי':'Неверный код';
      store();
    });
  }else{
    const left=Math.max(0,save.adminUntil-Date.now()),mm=Math.floor(left/60000),ss=String(Math.floor(left/1000)%60).padStart(2,'0');
    const n=field('number',he?'כמה אזרחויות':'Сколько гражданств');n.min=1;
    const pw=field('password',he?'סיסמה':'Пароль');
    add(he?'קבל אזרחויות':'Выдать гражданства',async()=>{
      const v=Math.floor(Number(n.value));
      if(!(v>0))return;
      const hash=await sha256(pw.value.trim());
      if(hash!==ADMIN_PASS_HASH){codeMsg=he?'סיסמה שגויה':'Неверный пароль';store();return}
      save.cit+=v;codeMsg='';store();
    });
    add(he?'כבה מצב מנהל':'Выключить режим админа',()=>{save.admin=false;save.adminUntil=0;if(score!==undefined){lives=Math.max(1,lives);hud()}store()});
    const t=document.createElement('p');t.id='admtimer';t.textContent=(he?'זמן שנותר: ':'Осталось времени: ')+mm+':'+ss;$('items').appendChild(t);
  }
  const q=document.createElement('p');q.textContent=active?(he?'מצב מנהל: חיים אינסופיים':'Режим админа: бесконечные жизни')+(codeMsg?' · '+codeMsg:''):codeMsg;$('items').appendChild(q);
}
// тикающий таймер режима админа: обновляет только текст, не трогая поля ввода
setInterval(()=>{
  const el=document.getElementById('admtimer');
  if(!el)return;
  if(!adminActive()){codesDraw();return;}
  const left=Math.max(0,save.adminUntil-Date.now()),mm=Math.floor(left/60000),ss=String(Math.floor(left/1000)%60).padStart(2,'0');
  el.textContent=(lang==='he'?'זמן שנותר: ':'Осталось времени: ')+mm+':'+ss;
},1000);
function preview(type,color){
  if(type==='frame'){const i=new Image();i.src=IMG_CALM;i.className='pv';if(color==='stars')i.classList.add('stars');else i.style.border='6px solid '+color;return i}
  const c=document.createElement('canvas');c.width=c.height=80;c.className='pv';
  const g=c.getContext('2d');g.translate(40,40);
  if(type==='set'){
    c.classList.add('stars');
    g.fillStyle='#fff';g.strokeStyle='#0038b8';g.lineWidth=3;g.beginPath();g.arc(0,0,38,0,7);g.fill();g.stroke();
    for(let i=0;i<12;i++){g.save();g.translate(Math.cos(i*TAU/12)*30,Math.sin(i*TAU/12)*30);drawStar(g,5,'#0038b8',1);g.restore()}
    g.save();g.rotate(.7);starNeedle(g,40);g.restore();hubStar(g,10);return c;
  }
  g.fillStyle=type==='dial'?color:'#fff';g.strokeStyle='#0038b8';g.lineWidth=6;g.beginPath();g.arc(0,0,36,0,7);g.fill();g.stroke();
  g.fillStyle='#39ff14';g.beginPath();g.moveTo(0,0);g.arc(0,0,33,.3,1.1);g.fill();
  g.rotate(-.6);g.fillStyle=type==='needle'?color:'#06154a';g.beginPath();g.moveTo(-7,0);g.lineTo(0,-31);g.lineTo(7,0);g.fill();
  g.fillStyle='#0038b8';g.beginPath();g.arc(0,0,7,0,7);g.fill();
  return c;
}
function drawStar(g,r,color='#0038b8',width=2){
  g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round';
  for(const k of[1,-1]){g.beginPath();g.moveTo(0,-r*k);g.lineTo(r*.87,r*.5*k);g.lineTo(-r*.87,r*.5*k);g.closePath();g.stroke()}
}
function starNeedle(g,R){
  g.beginPath();g.moveTo(-R*.09,0);g.lineTo(-R*.07,-R*.66);g.lineTo(0,-R*.82);g.lineTo(R*.07,-R*.66);g.lineTo(R*.09,0);g.closePath();
  g.fillStyle='#fff';g.fill();g.strokeStyle='#0038b8';g.lineWidth=3;g.stroke();
  for(const d of[.32,.47,.62]){g.save();g.translate(0,-R*d);drawStar(g,R*.055,'#0038b8',1.5);g.restore()}
}
function hubStar(g,r){
  g.fillStyle='#fff';g.beginPath();g.arc(0,0,r*1.08,0,TAU);g.fill();
  drawStar(g,r,'#0038b8',Math.max(2,r*.18));
}
// высокая менора по бокам: чаши с огнём на уровне фото, ножка тянется до низа
const menorah=new Image();menorah.src='assets/images/menorah.png';
let flame=1;
function candles(t){
  if(document.body.classList.contains('dark')||!menorah.complete||!menorah.width)return;
  const angry=$('game').classList.contains('angry');
  flame=angry?Math.max(0,flame-.035):Math.min(1,flame+.03);
  const x=f2,pc=$('pic'),left=W/2-pc.offsetWidth/2,sw=menorah.width,sh=menorah.height,split=sh*0.2625,base=sh*0.8200;
  const inner=left+pc.clientLeft,mw=Math.min(260,inner-20);
  if(mw<30)return;
  const u=mw/sw,th=split*u,bh=(sh-base)*u,my=pc.offsetTop+pc.offsetHeight*.45-th/2,bottom=H-30,j=angry?6:0;
  for(const side of[-1,1]){
    const edge=Math.max(20,inner-mw);
    const mx=(side<0?edge:W-edge-mw)+rnd(-j,j),y=my+rnd(-j,j),stem=Math.max(10,bottom-y-th-bh);
    x.drawImage(menorah,0,0,sw,split,mx,y,mw,th);
    x.drawImage(menorah,0,split,sw,base-split,mx,y+th-.5,mw,stem+1);
    x.drawImage(menorah,0,base,sw,sh-base,mx,y+th+stem,mw,bh);
    [0.0755, 0.2188, 0.362, 0.5052, 0.6458, 0.7865, 0.9323].forEach((c,n)=>{
      const f=Math.sin(t*11+n*2+side)*.5+Math.sin(t*17+n*3)*.5,fx=mx+c*mw,fy=y+2,hh=mw*(.48+f*.08)*flame,fw=mw*.085*flame;
      if(flame<.3){x.fillStyle='rgba(120,120,135,.5)';for(let q=0;q<3;q++){const v=(t*.9+q/3+n*.13)%1;x.globalAlpha=1-v;x.beginPath();x.arc(fx+Math.sin(v*6+n)*4,fy-v*mw*.4,1.5+v*3,0,TAU);x.fill()}x.globalAlpha=1}
      x.fillStyle='rgba(255,190,40,.3)';x.beginPath();x.arc(fx,fy-hh*.5,hh*.65,0,TAU);x.fill();
      for(const [k,col] of [[1,'#ff7a00'],[.55,'#ffee55']]){
        x.fillStyle=col;x.beginPath();x.moveTo(fx+f,fy-hh*k);
        x.quadraticCurveTo(fx+fw*1.6*k,fy-hh*k*.25,fx,fy);x.quadraticCurveTo(fx-fw*1.6*k,fy-hh*k*.25,fx+f,fy-hh*k);x.fill();
      }
    });
  }
}
function shopDraw(){
  document.body.classList.toggle('set',!!save.skin.set);
  useKipa=!!save.skin.set;if(!$('game').classList.contains('angry'))face(IMG_CALM);
  const L=T[lang],K=S[lang];
  $('cit').textContent=L.cit+formatCit(save.cit);
  $('pic').style.borderColor=skinColor('frame','');$('pic').classList.toggle('stars',skinColor('frame','')==='stars'||!!save.skin.set);
  $('wallet').textContent=L.cit+formatCit(save.cit);
  $('items').innerHTML='';$('tabs').innerHTML='';
  K.tabs.forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.className=i===tab?'sel':'';b.onclick=()=>{tab=i;result=null;shopDraw()};$('tabs').appendChild(b)});
  if(tab===0)for(const [id,price] of BONUS)
    add(K.bonus[id]+' · '+(save.own[id]?L.bought:L.price+price),()=>{save.cit-=price;save.own[id]=true;store()},save.own[id]||save.cit<price);
  $('subtabs').innerHTML='';
  if(tab===1){
    K.skinCats.forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.className=i===skinSub?'sel':'';b.onclick=()=>{skinSub=i;shopDraw()};$('subtabs').appendChild(b)});
    const cat=SKIN_CATS[skinSub];
    for(const [id,type,price,color] of SKINS){
      if(type!==cat)continue;
      const has=save.own[id],on=save.skin[type]===id;
      add(K.skins[id]+' · '+(on?K.on:has?K.wear:L.price+price),()=>{
        if(!has){save.cit-=price;save.own[id]=true}
        save.skin[type]=on?null:id;if(type!=='set')save.skin.set=null;store();
      },!has&&save.cit<price,'skin');
      const bt=$('items').lastChild;bt.style.borderColor=color;bt.prepend(preview(type,color));
    }
  }
  if(tab===2)wheelDraw();
  if(tab===3)codesDraw();
}
shopDraw();
let shopWasPaused=false;
function openShop(){
  shopWasPaused=paused;
  if(playing && !paused) setPause(true);
  shopDraw();$('shop').hidden=false;
}
function closeShop(){
  $('shop').hidden=true;
  const side=$('side');if(side){const g=side.getContext('2d');g.clearRect(0,0,side.width,side.height)}
  if(playing && !shopWasPaused) setPause(false);
}
$('openShop').onclick=()=>{$('openShop').blur();openShop()};
$('back').onclick=()=>{$('back').blur();closeShop()};
let streak=0,won=false,paused=false;
function setPause(v){paused=v;$('pmenu').hidden=!v;$('pmenu').dir=lang==='he'?'rtl':'ltr';
  $('ptitle').textContent=lang==='he'?'הפסקה':'Пауза';$('presume').textContent=T[lang].resume;$('pshop').textContent=T[lang].openShop;
  $('phome').textContent=lang==='he'?'🏠 תפריט ראשי':'🏠 В главное меню';
  $('pause').textContent=v?T[lang].resume:T[lang].pause}
setPause(false);
$('presume').onclick=()=>{$('presume').blur();setPause(false)};
$('pshop').onclick=()=>{$('pshop').blur();$('pmenu').hidden=true;openShop()};
$('phome').onclick=()=>{
  $('phome').blur();setPause(false);playing=false;over=false;won=false;
  clearTimeout(calmT);face(IMG_CALM);$('say').className='';$('screen').hidden=false;menu();
};
$('pause').onclick=()=>{$('pause').blur();if(playing)setPause(!paused)};
$('restart').onclick=()=>{$('restart').blur();won=false;lockUntil=performance.now()+300;start()};
function citizen(){
  won=true;playing=false;over=false;$('screen').hidden=false;
  $('title').hidden=false;$('title').textContent=T[lang].mazal;
  $('text').textContent=score+T[lang].won;
  $('btn').textContent=T[lang].next;
  $('pass').hidden=false;document.body.classList.add('win');
  music.pause();winSnd.currentTime=0;winSnd.play().catch(()=>playMusic());party();
}
function start(){
  winSnd.pause();$('pass').hidden=true;document.body.classList.remove('win');
  laserSnd.pause();music.volume=.55;document.body.classList.remove('dark');
  if(won){won=false;score=0;speed=2;music.playbackRate=1;hud();$('screen').hidden=true;playing=true;playMusic();return}
  streak=0;over=false;setPause(false);
  score=0;lives=Math.min(10,5+(save.own.life?1:0)+(save.extra||0));
  if(save.extra){save.extra=0;store()}speed=2;angle=0;size=save.own.zone?.95:.75;dir=1;newZone();hud();
  clearTimeout(calmT);face(IMG_CALM);$('say').className='';$('screen').hidden=true;playing=true;
  try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(AudioCtx){ac=ac||new AudioCtx();ac.resume().catch(()=>{});}}catch(e){console.warn('Аудио недоступно:',e)}
  music.playbackRate=1;playMusic();
}
const diff=()=>Math.atan2(Math.sin(angle-zone),Math.cos(angle-zone));
function hit(){
  const now=performance.now();
  if(!playing||paused||now<lockUntil)return;
  lockUntil=now+200;
  if(Math.abs(diff())<=shown/2+.03){
    score++;streak++;speed=Math.min(7,speed+(save.own.slow?.18:.28));
    if(score%5==0)dir*=-1;
    music.playbackRate=Math.min(1.5,1+score*.02);
    
    for(let i=0;i<28;i++)bits.push({x:W/2,y:(dialY||H*.7)-H*.06,vx:rnd(-9,9),vy:rnd(-11,5),life:1});
    newZone();
    if(score%20===0){save.cit++;store();citizen()}
  }else miss();
  hud();
}
function miss(){
  if(!save.admin)lives--;streak=0;lockUntil=performance.now()+350;
  
  face(IMG_ANGRY);
  $('say').textContent=T[lang].lines[Math.random()*T[lang].lines.length|0];$('say').className='on';
  document.body.classList.remove('miss');void document.body.offsetWidth;document.body.classList.add('miss');
  navigator.vibrate&&navigator.vibrate(250);
  clearTimeout(calmT);
  if(lives>0){calmT=setTimeout(()=>{face(IMG_CALM);$('say').className=''},2200);newZone();return}
  playing=false;
  music.pause();document.body.classList.add('dark');
  laserSnd.currentTime=0;laserSnd.play().catch(()=>{});
  calmT=setTimeout(()=>{
    $('say').className='';$('screen').hidden=false;over=true;menu();document.body.classList.remove('dark');
  },6700);
}
// Флаги: полотно режется на вертикальные полоски, каждая смещается бегущей волной
const flag=document.createElement('canvas');flag.width=220;flag.height=160;
{const f=flag.getContext('2d',{willReadFrequently:true});f.fillStyle='#fff';f.fillRect(0,0,220,160);
f.fillStyle=f.strokeStyle='#0038b8';f.fillRect(0,18,220,25);f.fillRect(0,117,220,25);f.lineWidth=5;
for(const s of[1,-1]){f.beginPath();for(let i=0;i<3;i++){const a=i*TAU/3-Math.PI/2;f.lineTo(110+Math.cos(a)*30*s,80+Math.sin(a)*30*s)}f.closePath();f.stroke()}}
const FLAGS=[[.02,.16,.8,3.1,0],[.76,.04,.9,2.3,2],[.04,.50,.55,4.2,4],[.84,.48,.7,3.6,1],[.28,.02,.45,5,3],[.62,.87,.55,2.8,5],
[.02,.82,.85,2.6,1.5],[.80,.80,.95,3.3,2.5],[.55,.02,.35,4.6,.7],[.05,.32,.4,3.9,3.6],[.86,.28,.45,4.4,5.2],[.22,.89,.45,3.4,4.4],[.88,.66,.35,5.2,.3],[.07,.68,.35,4.8,2.9],
[.24,.47,.4,3.8,1.1],[.60,.49,.4,4.1,3.3],[.42,.55,.3,4.7,5.6],[.20,.60,.3,3.2,.9],[.72,.58,.35,3.7,2.2],[.30,.74,.4,4.3,4.8],[.56,.73,.35,3.5,1.9],
[.44,.83,.5,2.9,3.9],[.14,.39,.35,4.5,.4],[.74,.42,.35,3.3,5],[.40,.43,.3,5.1,2.7],[.42,.93,.4,4,1.4],[.64,.22,.4,3.6,2.6],[.20,.20,.4,4.2,3.1],
[.33,.12,.35,3.7,.2],[.70,.13,.35,4.4,1.7],[.46,.18,.3,4.9,3.4],[.02,.29,.45,3.4,5.5],[.90,.40,.4,3.9,2.1],[.12,.55,.35,4.6,4.1],[.82,.53,.4,3.1,.8],[.24,.86,.4,4.2,2.6],
[.78,.72,.35,4.8,3.8],[.02,.92,.5,3.3,.5],[.82,.93,.5,2.7,5.1],[.62,.95,.35,4.5,1.2],[.18,.69,.3,5,3],[.66,.66,.3,3.8,5.9],[.44,.66,.25,4.1,.6],[.60,.84,.3,5.2,4.5],
[.02,.09,.4,3.5,1.3],[.17,.13,.35,4.2,2.8],[.50,.10,.4,3.2,4.9],[.86,.17,.4,4.6,.6],[.36,.23,.45,3,2],[.53,.27,.35,4.4,5.4],[.74,.25,.45,3.7,3.5],[.05,.23,.3,4.9,.1],
[.30,.33,.4,3.3,4.3],[.46,.36,.45,4,1],[.62,.33,.35,3.6,2.4],[.82,.34,.35,4.3,5.8],[.20,.30,.3,5,3.7],[.68,.07,.3,4.7,2.2],[.24,.03,.35,3.9,5]];
const FRAMES=[...Array(32)].map((_,n)=>{
  const c=document.createElement('canvas');c.width=230;c.height=210;
  const g=c.getContext('2d',{willReadFrequently:true}),ph=n/32*TAU;
  for(let i=0;i<220;i+=4){
    const a=i/220,p=i*.045-ph,y=28+Math.sin(p)*18*a+a*a*10,sh=Math.cos(p)*.35*a;
    g.drawImage(flag,i,0,4,160,i,y,5,160);
    g.fillStyle=sh>0?`rgba(0,0,30,${sh})`:`rgba(255,255,255,${-sh})`;
    g.fillRect(i,y,4,160);
  }
  return c;
});
function drawFlag([px,py,s,sp,ph],t){
  const k=s*Math.min(1,W/900+.15),n=Math.floor(((t*sp+ph)/TAU)%1*32);
  x.drawImage(FRAMES[n],px*W,py*H+Math.sin(t*sp*.3+ph)*4-28*k,230*k,210*k);
}
function sector(r,a,b,color){x.beginPath();x.moveTo(0,0);x.arc(0,0,r,a-Math.PI/2,b-Math.PI/2);x.closePath();x.fillStyle=color;x.fill()}
const fx=$('fx'),f2=fx.getContext('2d');
function lasers(t){
  if(fx.width!==Math.round(W)||fx.height!==Math.round(H)){fx.width=W;fx.height=H}
  f2.clearRect(0,0,W,H);
  if(!$('game').classList.contains('angry'))return;
  const r=$('pic').getBoundingClientRect(),o=fx.getBoundingClientRect(),bw=$('pic').clientLeft,w=r.width-2*bw,h=r.height-2*bw;
  // координаты глаз на чёрной фотке (доли ширины и высоты)
  [[528/1084,-1],[616/1084,1]].forEach(([ex,side])=>{
    let x0=r.left-o.left+bw+w*ex,y0=r.top-o.top+bw+h*287/932;
    if(document.body.classList.contains('dark')){
      const k=Math.max(r.width/1084,r.height/932);
      x0=r.left-o.left+(r.width-1084*k)/2+1084*k*ex;y0=r.top-o.top+(r.height-932*k)/2+287*k;
    }
    const still=document.body.classList.contains('dark');
    const x1=x0+side*W*(.28+(still?0:.18*Math.sin(t*5))),y1=H;
    f2.lineCap='round';
    for(const [lw,c] of [[22,'rgba(0,90,255,.3)'],[10,'rgba(0,140,255,.9)'],[3,'#fff']]){
      f2.lineWidth=lw*(still?1:1+.25*Math.sin(t*40));f2.strokeStyle=c;
      f2.beginPath();f2.moveTo(x0,y0);f2.lineTo(x1,y1);f2.stroke();
    }
    f2.fillStyle='#19a0ff';f2.beginPath();f2.arc(x0,y0,still?6:6+2*Math.sin(t*30),0,TAU);f2.fill();
  });
  if(!document.body.classList.contains('dark'))for(const [sx,dir] of [[.11,1],[.89,-1]]) [.24,.46,.68].forEach((sy,n)=>{
    const rr=Math.min(W*.09,42)*(1+.12*Math.sin(t*6+n));
    f2.save();f2.translate(sx*W,sy*H);f2.rotate(dir*(t*3+n));f2.lineJoin='round';
    for(const [lw,c] of [[12,'#fff'],[6,'#0050ff']]){
      f2.lineWidth=lw;f2.strokeStyle=c;
      for(const turn of [0,Math.PI]){
        f2.beginPath();
        for(let i=0;i<3;i++){const a=turn+i*TAU/3-Math.PI/2;f2.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}
        f2.closePath();f2.stroke();
      }
    }
    f2.restore();
  });
}
let since=null;
// эффекты промаха: кольца, молнии, дождь из искр, большой крест
function boom(t){
  if(!$('game').classList.contains('angry')){since=null;return}
  if(since===null)since=t;
  if(document.body.classList.contains('dark'))return;
  const a=t-since;
  for(let i=0;i<3;i++){
    const p=a*1.3-i*.22;
    if(p>0&&p<1){f2.lineWidth=16*(1-p)+2;f2.strokeStyle=`rgba(${i%2?'255,255,255':'0,110,255'},${1-p})`;f2.beginPath();f2.arc(W/2,H*.4,p*H*.7,0,TAU);f2.stroke()}
  }
  if(a<1.2){
    for(const x0 of [W*.2,W*.8,W*.5]){
      let px=x0,py=0;const path=new Path2D();path.moveTo(px,py);
      while(py<H*.35){px+=rnd(-28,28);py+=rnd(18,42);path.lineTo(px,py)}
      for(const [lw,c] of [[8,'rgba(0,140,255,.6)'],[2,'#fff']]){f2.lineWidth=lw;f2.strokeStyle=c;f2.stroke(path)}
    }
  }
  for(let i=0;i<40;i++){
    const px=(i*97)%W,py=(i*53+t*(260+i%7*60))%H;
    f2.fillStyle=i%2?'#fff':'#19a0ff';f2.fillRect(px,py,3,12+i%5*4);
  }
}
// флаги по бокам магазина на широком экране
function sideFlags(t){
  const c=$('side');

  if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}
  const g=c.getContext('2d'),bottom=$('shop').getBoundingClientRect().bottom,mid=c.width/2;
  g.clearRect(0,0,c.width,c.height);
  // «случайные», но постоянные числа, чтобы флаги не прыгали от кадра к кадру
  const r=(i,j,k)=>{const v=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return v-Math.floor(v)};
  for(let i=-1;i*135<c.width;i++)for(let j=0;j*105<c.height;j++){
    const w=75+r(i,j,1)*95,h=w*.91;
    const x0=i*135+r(i,j,2)*75,y0=j*105+r(i,j,3)*65-20;
    // не заезжаем на название и кнопки магазина
    if(x0+w*.95>mid-280&&x0<mid+280&&y0+h*.15<bottom+8)continue;
    g.save();g.translate(x0+w/2,y0+h/2);g.rotate((r(i,j,4)-.5)*.5);
    g.drawImage(FRAMES[Math.floor(((t*(2+r(i,j,5)*3)+r(i,j,6)*TAU)/TAU)%1*32)],-w/2,-h/2,w,h);
    g.restore();
  }
}
function frame(ms){
  if(ms-last*1000<21){requestAnimationFrame(frame);return}
  const t=ms/1000,dt=Math.min(.05,t-last);last=t;
  x.setTransform(cv.width/W,0,0,cv.height/H,0,0);
  x.clearRect(0,0,W,H);
  FLAGS.forEach(f=>drawFlag(f,t));
  if(playing&&!paused){
    angle=(angle+speed*dir*dt+TAU)%TAU;
    zone+=drift*dt;
  }
  const pc=$('pic'),dark=document.body.classList.contains('dark');
  if(!dark&&pc.offsetHeight){dialTop=pc.offsetTop+pc.offsetHeight+18;}
  const room=H-92-dialTop, R=Math.max(40,Math.min(W*.23,room/2-12)), dialY=dialTop+Math.max(R+12,room/2);
  const z=size;
  x.save();x.translate(W/2,dialY);
  
  sector(R+12,0,TAU,'#0038b8');
  sector(R,0,TAU,skinColor('dial','#ffffff'));
  const set=save.skin.set;
  if(set)for(let i=0;i<18;i++){const a=i*TAU/18;x.save();x.translate(Math.cos(a)*R*.88,Math.sin(a)*R*.88);drawStar(x,R*.09);x.restore()}
  else for(let i=0;i<36;i++){x.fillStyle='#0038b8';x.save();x.rotate(i*TAU/36);x.fillRect(-2,-R,4,R*.08);x.restore()}
  if(zone!==undefined){sector(R,zone-z/2,zone+z/2,'#39ff14')}
  x.rotate(angle||0);
  if(set)starNeedle(x,R);else{x.beginPath();x.moveTo(-9,0);x.lineTo(0,-R*.82);x.lineTo(9,0);x.closePath();
  x.lineJoin='round';x.lineWidth=4;x.strokeStyle='#fff';x.stroke();x.fillStyle=skinColor('needle','#06154a');x.fill();}
  if(set){x.rotate(-(angle||0));hubStar(x,R*.22)}else sector(17,0,TAU,'#0038b8');
  x.restore();
  // при попадании проверяем ровно тот размер зоны, что на экране
  shown=z;
  lasers(t);if(!$('shop').hidden && W>=900)sideFlags(t);boom(t);
  if(save.skin.set)candles(t);
  bits=bits.filter(b=>b.life>0);
  for(const b of bits){b.x+=b.vx;b.y+=b.vy;b.vy+=.35;b.life-=.02;x.fillStyle=`hsl(220,90%,${35+b.life*40}%)`;x.fillRect(b.x,b.y+H*.06,8,8)}
  requestAnimationFrame(frame);
}
let shown=.75,dialTop=300,dialY=0;
function resize(){const d=Math.min(1.25,window.devicePixelRatio||1);W=Math.max(1,cv.clientWidth);H=Math.max(1,cv.clientHeight);cv.width=Math.round(W*d);cv.height=Math.round(H*d);x.setTransform(d,0,0,d,0,0)}
addEventListener('resize',resize);resize();requestAnimationFrame(frame);
addEventListener('pointerdown',e=>{if(e.target.closest('button,input,textarea,select'))return;if(!$('shop').hidden||!$('pmenu').hidden)return;hit()});
addEventListener('keydown',e=>{
  if(e.code!=='Space'||e.target.closest('button,input,textarea,select'))return;
  e.preventDefault();
  if(e.repeat)return;
  if(!$('shop').hidden){return}
  if(playing)hit();else if(!$('screen').hidden)start();
});
$('btn').onclick=()=>{$('btn').blur();start()};
function applyLang(){
  const L=T[lang];
  menu();setPause(paused);shopDraw();
  $('restart').textContent=L.restart;$('openShop').textContent=L.openShop;$('back').textContent=L.back;
  document.querySelector('#shop h2').textContent=L.shop;
  for(const id of ['cit','shop','bar'])$(id).dir=lang==='he'?'rtl':'ltr';
  document.title=L.title;
  document.querySelectorAll('.lang button').forEach(b=>b.classList.toggle('sel',b.dataset.l===lang));
}
document.querySelectorAll('.lang button').forEach(b=>b.onclick=()=>{b.blur();lang=b.dataset.l;try{localStorage.setItem('gz-lang',lang)}catch(e){}applyLang()});
applyLang();



// Pause nonessential animation/audio while the tab is hidden.
document.addEventListener('visibilitychange',()=>{if(document.hidden){music.pause();}else if(playing&&!paused&&!won)playMusic()});
