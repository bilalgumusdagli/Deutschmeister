const $=s=>document.querySelector(s),main=$('main'),dlg=$('dialog'),key='dm-lu-v1',day=(d=new Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const base=()=>({version:1,lang:'tr',dark:matchMedia('(prefers-color-scheme:dark)').matches,goal:15,log:[],scores:{},time:{},fav:[],notes:{},custom:[],session:null,mode:0})
let blocked=false
function loadProgress(){
 try{
  const raw=localStorage.getItem(key)
  if(raw===null)return base()
  const v=JSON.parse(raw)
  if(valid(v))return v
 }catch{}
 blocked=true
 return base()
}
let s=loadProgress(),page='home',filter=-1,range=7,deck,notetab=0,timer,toastTimer
const T=(tr,de)=>s.lang==='tr'?tr:de,E=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const titles=()=>T('Günlük Almanca|Luzern Almancası|Deyimler|Modal partiküller|Ayrılabilen fiiller|Yön ifadeleri|Konuşma dili|Sosyal hizmet|Akademik Almanca|Sık hatalar|Dinleme|Telaffuz|Diyaloglar|Anlam farkları|Günlük gramer','Alltagssprache|Schweizerdeutsch|Redewendungen|Modalpartikeln|Trennbare Verben|Hin und her|Umgangssprache|Soziale Arbeit|Akademisches Deutsch|Typische Fehler|Hörverstehen|Aussprache|Gesprächssimulationen|Synonyme|Alltagsgrammatik').split('|').concat([...new Set(s.custom.map(x=>x.lesson))])
const modes=()=>T('Karışık|Çoktan seçmeli|Boşluk doldur|Çevir|Cümle kur|Dinle|Konuş','Gemischt|Auswahl|Lückentext|Übersetzen|Satzbau|Hören|Sprechen').split('|')
const paths={home:'M3 10L12 3l9 7v11h-6v-7H9v7H3Z',book:'M12 6Q8 2 2 5v15q5-3 10 0 5-3 10 0V5q-6-3-10 1v14',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',chart:'M4 20v-7m8 7V4m8 16V9',play:'M6 4v16l14-8Z',sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',chat:'M21 12a9 9 0 1 0-16 6L3 22l6-2a9 9 0 0 0 12-8ZM8 10h8m-8 4h5',mount:'M2 20L10 5l9 15H2Zm12-9 3-6 6 15h-5M7 11l3 2 3-2',quote:'M3 18v-6q0-6 7-7l-4 6h4v7Zm11 0v-6q0-6 7-7l-4 6h4v7Z',tune:'M4 7h9m5 0h2M4 17h2m5 0h9M13 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0M6 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0',x:'M6 6l12 12M6 18L18 6',pen:'M4 16 16 4l4 4L8 20l-5 1zM13 7l4 4',sun:'M12 7a5 5 0 1 0 .1 0M12 2v1m0 18v1M3 12H2m20 0h-1M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',target:'M12 2a10 10 0 1 0 .1 0M12 7a5 5 0 1 0 .1 0M12 12h.1',plus:'M5 12h14M12 5v14',case:'M3 7h18v13H3zM9 7V4h6v3M3 12h18m-9-1v3',time:'M12 2a10 10 0 1 0 .1 0M12 6v6l4 2'}
const I=(n,f=false)=>n?'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="'+(f?'currentColor':'none')+'" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>':''
const btn=(label,act,cl='',i='',tip='')=>`<button type="button" class="${cl}" onclick="${act}" ${tip?'aria-label="'+tip+'" title="'+tip+'"':''}>${I(i,cl.includes('mark'))}${label}</button>`
const ico=(i,act,tip,cl='')=>btn('',act,'square '+cl,i,tip)
const save=()=>{if(blocked)return;try{localStorage.setItem(key,JSON.stringify(s))}catch{alert(T('Cihazda yer yok. Yedek al.','Speicher voll. Backup erstellen.'))}}
function toast(m){let o=dlg.open?dlg.querySelector('aside'):$('output');o.textContent=m;clearTimeout(toastTimer);toastTimer=setTimeout(()=>o.textContent='',4000)}
function modal(title,html){silence();dlg.innerHTML='<div class="row"><h2>'+title+'</h2>'+ico('x','dlg.close()',T('Kapat','Schliessen'))+'</div><div class="space stack">'+html+'</div><aside role=status></aside>';if(!dlg.open)dlg.showModal()}
function rebuild(){deck=[...DATA,...s.custom.map(x=>({...x,t:15+[...new Set(s.custom.map(a=>a.lesson))].indexOf(x.lesson)}))]}
const find=id=>deck.find(x=>x.id===id),score=x=>s.scores[x.id]||{n:0,err:0,due:0},due=x=>score(x).due>0&&score(x).due<=Date.now(),learned=x=>score(x).n>=3
const star=x=>ico('star',`favorite('${x.id}',this)`,T('Favori','Favorit'),s.fav.includes(x.id)?'mark':'')
function favorite(id,b){s.fav=s.fav.includes(id)?s.fav.filter(i=>i!==id):[...s.fav,id];save();b.classList.toggle('mark');b.querySelector('svg').setAttribute('fill',s.fav.includes(id)?'currentColor':'none');if(page==='notes')notes()}
const sound=x=>ico('sound',`speak('${x.id}')`,T('Dinle','Anhören'))
// Optional private adapter. No credentials are stored by the app.
function speak(id,slow=false){const x=find(id);if(pairIndex.has(id))return playPair(pairIndex.get(id),preference(),slow);sayDE(x.de,slow)}
const pages=['home','topics','notes','stats'],visits=()=>s.time[day()]||0,progress=()=>Math.min(100,Math.floor(visits()/s.goal/0.6))
function go(p){silence();clearTake();save();dlg.close();window.speechSynthesis?.cancel();page=p;draw();scrollTo(0,0)}
function draw(){
 if(blocked){
  main.innerHTML='<section class="panel stack"><h1>Kayıt açılamadı</h1><p>Mevcut verilerin üzerine yazılmadı. Site verilerini silme. Tarayıcı erişimini kontrol et veya sağlam bir yedek seç.</p>'+btn('Tekrar dene','location.reload()')+btn('Ham kaydı indir','rawCopy()')+'<input aria-label="Yedek seç" type="file" accept=".json" onchange="restore(this.files[0])"></section>'
  return
 }
 document.body.className=s.dark?'dark':'';document.documentElement.lang=s.lang
 $('header').innerHTML=`<div><div class="logo"><img src="icon192.png" alt="">DeutschMeister</div><nav>${T('Bugün|Konular|Defterim|İlerleme','Heute|Themen|Notizen|Fortschritt').split('|').map((v,i)=>btn(v,`go('${pages[i]}')`,page===pages[i]?'sel':'',['home','book','pen','chart'][i])).join('')}</nav><div class="flex">${ico(s.dark?'sun':'moon','s.dark=!s.dark;save();draw()',T('Tema','Design'),'bare')}${ico('tune','settings()',T('Ayarlar','Einstellungen'))}</div></div>`
 ;({home,topics,notes,stats,study,studio,radio})[page]()
}
function tiles(n=titles().length){return '<div class="grid">'+titles().slice(0,n).map((v,i)=>{let a=deck.filter(x=>x.t===i);return btn(`<span class="tile">${I(['chat','mount','quote','book','pen','mount','chat','case','book','pen','sound','sound','chat','quote','book'][i]||'book')}</span><span>${E(v)}<small>${a.filter(learned).length} / ${a.length} ${T('öğrenildi','gelernt')}</small></span>`,`pick(${i})`,'panel topic')}).join('')+'</div>'}
function home(){let x=deck[(Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/86400000)*17)%DATA.length],has=s.session,d=deck.filter(due).length
main.innerHTML=`<section class="hero"><div><span>Luzern &nbsp; · &nbsp; Deutsch C1 &nbsp; · &nbsp; 1.2</span><h1>Grüezi!</h1><p>${has?T('Yarım kalan çalışman seni bekliyor.','Deine Übung wartet auf dich.'):T('Bugün günlük konuşmalarda kullanabileceğin doğal ifadelerle pratik yap.','Übe heute natürliche Wendungen für deinen Alltag.')}</p>${btn(has?T('Kaldığın yerden devam et','Weiterlernen'):T('Günlük derse başla','Tageslektion starten'),has?"go('study')":'start(-1,0)','primary','play')}</div></section>
<section class="panel stack" style="margin-bottom:16px"><div class="row"><h2>${T('Sesli pratik','Sprechtraining')}</h2><small>C1 · LU / ZH</small></div><div class="wrap">${btn(T('İki sesi karşılaştır','Stimmen vergleichen'),"detail('"+x.id+"')",'','sound')}${btn(T('10 konuşma sahnesi','10 Gespräche'),"go('studio')",'primary')}${btn(T('Lehçe ve haberler','Dialekt und Nachrichten'),"go('radio')",'','sound')}${btn(T('Ses ayarları','Stimme'),'settings()')}</div></section>
<div class="cols"><section class="panel"><div class="row"><span class="tag">${I('quote')}${T('Günün ifadesi','Redewendung des Tages')}</span><div class="flex">${sound(x)}${star(x)}</div></div><button class="bare" style="display:block;text-align:left;padding:0;color:inherit" onclick="detail('${x.id}')"><span class="quote" style="display:block">${E(x.de)}</span></button><p>${E(x.tr)}</p><details><summary>Standarddeutsch ↔ Züritüütsch</summary>${comparison(x.id)}</details></section>
<section class="panel stack"><div class="row"><h3>${T('Günlük hedef','Tagesziel')}</h3>${btn(s.goal+' '+T('dk','Min.'),'settings()','bare','pen')}</div><div class="flex" style="gap:22px"><div class="ring" style="--v:${progress()}%"><div><strong>${progress()}%</strong><small>${Math.floor(visits()/60)} / ${s.goal} min</small></div></div><div class="stack"><div>${I('target')} &nbsp;<b>${deck.filter(learned).length}</b> ${T('öğrenildi','gelernt')}</div><div>${I('time')} &nbsp;<b>${d}</b> ${T('tekrar','fällig')}</div></div></div></section></div>
<section class="panel stack" style="margin-bottom:16px">
<div class="row"><h2>Luzerndütsch · 3 min</h2><span class="tag">C1</span></div>
<p>${T('SRF’de Béla Rothenbühler’in konuştuğu bir dakikayı dinle. İki ifadeyi yakala, duyduklarını standart Almancayla özetle. Sonra aynı olayı bir iş arkadaşına kendi sözlerinle anlat.','Hör Béla Rothenbühler eine Minute zu. Notiere zwei Wendungen, fasse das Gehörte auf Hochdeutsch zusammen und erzähle es dann einem Kollegen in eigenen Worten.')}</p>
<a style="color:#176452;font-weight:700" href="https://www.srf.ch/audio/dini-mundart-schnabelweid/bela-rothenbuehler-provenzhauptschtadt?id=d8476297-14c6-49e6-ab3d-04a1411cdaaa" target="_blank" rel="noopener noreferrer">SRF · Provenzhauptschtadt ↗</a>
<small>${T('Harici ses · İnternet gerekir. Kartlardaki sesler yapaydır.','Externer Beitrag · Internet erforderlich. Die Karten nutzen synthetische Stimmen.')}</small>
<details><summary>${T('Ek alıştırma · Bir ayrıntıyı gözden kaçırdın. Ne dersin?','Zusatzübung · Du hast etwas übersehen. Was sagst du?')}</summary><p>«Das esch mer völlig entgange.»</p><p>«Das ist mir völlig entgangen. Danke für den Hinweis. Ich schaue gleich nach.»</p><p>${T('İpucu için teşekkür edip hemen kontrol edeceğini söylüyorsun. Bu örnek kayıttan alınmadı.','Du bedankst dich für den Hinweis und kündigst eine Überprüfung an. Eigenes Beispiel zum Üben.')}</p></details></section>
<div class="row" style="margin-bottom:14px"><h2>${T('Konu seç','Thema wählen')}</h2>${btn(T('Tüm konular','Alle Themen')+' ('+titles().length+')',"go('topics')",'bare')}</div>${tiles(6)}`}
function topics(){main.innerHTML=`<div class="stack"><h1>${T('Konular','Themen')}</h1><p>${deck.length} ${T('ifade','Einträge')} · ${titles().length} ${T('konu','Themen')}</p>${btn(T('Karışık pratik','Freies Training'),'pick(-1)','primary','play')}${tiles()}</div>`}
function pick(i){modal(i===-1?T('Tüm konular','Alle Themen'):E(titles()[i]),`<p>${T('Alıştırma seç','Übung wählen')}</p>${modes().map((v,j)=>btn(v,`start(${i},${j})`,j?'':'primary')).join('')}${btn(T('İfadeleri incele','Einträge ansehen'),`filter=${i};notetab=0;go('notes')`,'bare','book')}`)}
function detail(id){let x=find(id);modal(E(titles()[x.t]),`<div class="row"><div class="flex">${sound(x)}${btn('0.7×',`speak('${id}',true)`)}${star(x)}</div></div>${example(x)}<textarea id="memo" maxlength="1200" placeholder="${T('Kişisel not','Eigene Notiz')}">${E(s.notes[id])}</textarea>${btn(T('Notu kaydet','Notiz speichern'),`s.notes['${id}']=$('#memo').value.trim();save();dlg.close();draw()`,'primary')}`)}
function example(x){
 return `<p>${E(x.tr)}</p>${x.t===12?'<details><summary>A · '+E(x.cue)+'</summary>'+comparison('cue'+x.id)+'</details>':''}${pairIndex.has(x.id)?comparison(x.id):'<h2>'+E(x.de)+'</h2>'}<div class="answer"><b>${E(x.focus)}</b><br>${E(x.note)}</div>`}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function start(i,m){silence();
 if(s.session&&!confirm(T('Açık soruyu değiştir? Bitirdiğin sorular kayıtlı kalır.','Aktuelle Frage wechseln? Bearbeitete Fragen bleiben gespeichert.')))return
 s.session={i,m,count:0,ok:0,seconds:0,budget:s.goal*60-(visits()%(s.goal*60)),recent:[]};nextCard();go('study')
}
// Prioritise due items, then introduce new cards. Keep a short gap between repetitions.
function nextCard(){silence();clearTake();
 let a=s.session,list=deck.filter(x=>a.i===-1||a.i===x.t||a.i===-2&&s.fav.includes(x.id)||a.i===-3&&score(x).err)
 let unused=list.filter(x=>!a.recent.includes(x.id));if(unused.length)list=unused
 let pending=list.filter(due).sort((x,y)=>score(y).err-score(x).err||score(x).due-score(y).due)
 let x=pending[0]||list.find(x=>!score(x).due)||list.sort((x,y)=>score(x).due-score(y).due)[0]
 if(!x){s.session=null;save();return}
 let mode=a.m||({10:5,11:6,12:6}[x.t]||[2,1,4,3,5,6][(a.count+score(x).n)%6])
 
 let choices=deck.filter(y=>y.id!==x.id&&y.tr!==x.tr),similar=choices.filter(y=>y.t===x.t);let options=shuffle([x.id,...Array.from(new Map(shuffle(similar.length>=3?similar:choices).map(y=>[y.tr,y.id])).values()).slice(0,3)])
 let words=x.de.split(/\s+/),order=shuffle(words.map((_,i)=>i));if(words.length>1&&order.every((n,i)=>n===i))order.reverse()
 a.q={id:x.id,mode,options,order,used:[],txt:'',show:false,rating:0};save()
}
function study(){
 let a=s.session;if(!a)return go('home')
 let q=a.q,x=find(q.id),m=q.mode,words=x.de.split(/\s+/),prompt=[null,x.de,x.de.replace(x.focus,' ______ '),x.tr,x.tr,T('Dinle ve anlamını seç','Hör zu und wähle die Bedeutung'),x.t===12?'A · '+x.cue:x.t===11?x.de:x.tr][m]
 let task=['',T('Anlamını seç','Bedeutung wählen'),T('Eksik ifadeyi yaz','Lücke ergänzen'),T('Almancaya çevir','Ins Deutsche übersetzen'),T('Kelimeleri sırala','Wörter ordnen'),T('Dinleme','Hörverstehen'),x.t===12?T('Sesli cevap ver','Antworte laut'):T('Sesli söyle','Laut sprechen')][m]
 let body=''
 if(q.show){
 body=`${q.txt?'<p>'+T('Cevabın','Deine Antwort')+' · '+E(q.txt)+'</p>':''}${example(x)}`
 if(!q.rating)body+=`<p>${T('Anlamı karşılaştır. Eşdeğer ifadeler de geçerli.','Vergleiche den Sinn. Andere Formulierungen sind möglich.')}</p><div class="wrap">${[T('Tekrar','Nochmal'),T('Zor','Schwer'),T('Bildim','Gewusst')].map((v,i)=>btn(v,'grade('+(i+1)+')',i===2?'primary':'')).join('')}</div>`
 else body+=`<b class="${q.rating===3?'good':'bad'}">${[null,T('Tekrar çalış','Wiederholen'),T('Zor','Schwer'),T('Doğru','Richtig')][q.rating]} · ${T('Planlanan tekrar','Geplante Wiederholung')} ${new Date(score(x).due).toLocaleString(s.lang==='tr'?'tr-TR':'de-CH',{dateStyle:'short',timeStyle:'short'})}</b>${btn(T('Devam','Weiter'),'advance()','primary')}`
 }else{
 body='<small>'+task+'</small><h2>'+E(prompt)+'</h2>'
 if(m===5){
  const i=pairIndex.get(x.id)
  const buttons=i===undefined?btn(T('Dinle','Anhören'),`speak('${x.id}')`):['de','zh',...(x.t===1?['lu']:[])].map(l=>playButton(i,l,pairLabels[l])+playButton(i,l,'0.7×',true)).join('')
  body+='<div class="wrap">'+buttons+(i===undefined?btn('0.7×',`speak('${x.id}',true)`):'')+btn('■','silence()')+'</div>'
 }
 if(m===1||m===5)body+=q.options.map(id=>btn(E(find(id).tr),`choose('${id}')`,'choice')).join('')
 if(m===3&&pairIndex.has(x.id))body+='<small>'+T('Standart Almanca veya Zürihçe yaz. Diğer doğal karşılıkları kendin değerlendirebilirsin.','Schreib auf Hochdeutsch oder Züritüütsch. Andere Varianten kannst du selbst bewerten.')+'</small>'
 if(m===2||m===3)body+=`${m===2?'<p>'+E(x.tr)+'</p>':''}<form class="stack" onsubmit="event.preventDefault();check()"><input aria-label="${task}" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Deutsch …" value="${E(q.txt)}" oninput="s.session.q.txt=this.value;save()"><button class="primary">${T('Kontrol et','Prüfen')}</button></form>`
 if(m===4)body+='<div class="wrap answer">'+q.used.map((j,k)=>btn(E(words[j]),'word('+k+',true)')).join('')+'</div><div class="wrap">'+q.order.filter(j=>!q.used.includes(j)).map(j=>btn(E(words[j]),'word('+j+')')).join('')+'</div>'+(q.used.length===words.length?btn(T('Kontrol et','Prüfen'),'check()','primary'):'')
 if(m===6&&x.t===12)body+=btn(T('Karşı tarafı dinle','Gegenüber hören'),"listenCue()",'bare','sound');if(m===6)body+='<p>'+T('Önce kendi cevabını sesli söyle. Ardından örnekle karşılaştır.','Sprich zuerst selbst. Vergleiche danach mit dem Beispiel.')+'</p>'
 body+=btn(T('Örneği göster','Beispiel zeigen'),'reveal()','bare')
 }
 if(m===6||q.show)body=recorder("study"+x.id)+body
 main.innerHTML=`<div class="study stack"><div class="row"><b>${E(titles()[x.t])}</b><div class="flex"><span id="clock">${clock()}</span>${btn(T('Ara ver','Pause'),"go('home')")}</div></div><div class="line"><i style="width:${progress()}%"></i></div><article class="panel stack"><div class="row"><span class="tag">${modes()[m]}</span><div class="flex">${q.show||m===1||m===5||x.t===11?sound(x):''}${star(x)}</div></div>${body}</article><div class="row"><small>${a.ok} / ${a.count} ${T('doğru','richtig')}</small>${btn(T('Oturumu bitir','Beenden'),'finish()','bare')}</div></div>`
}
function listenCue(){playPair(pairIndex.get('cue'+s.session.q.id),preference())}
function clock(){let v=visits();return Math.floor(v/60)+':'+String(v%60).padStart(2,'0')+' / '+s.goal+' min'}
function word(j,remove=false){let q=s.session.q;if(remove)q.used.splice(j,1);else q.used.push(j);q.txt=q.used.map(i=>find(q.id).de.split(/\s+/)[i]).join(' ');save();study()}
function choose(id){let q=s.session.q;q.txt=find(id).tr;grade(q.id===id?3:1)}
// Normalisation for exact checks. Alternate translations always allow self-review.
const norm=t=>t.normalize('NFC').toLowerCase().replaceAll('ß','ss').replace(/[.,!?„“”"«»]/g,'').replace(/\s+/g,' ').trim()
function check(){let q=s.session.q,x=find(q.id);if(!q.txt.trim())return reveal();const row=PAIRS[pairIndex.get(q.id)],accepted=q.mode===3&&row?[row.de,row.zh,row.lu].filter(Boolean):[q.mode===2?x.focus:x.de];if(accepted.some(t=>norm(t)===norm(q.txt)))grade(3);else reveal()}
function reveal(){s.session.q.show=true;save();study()}
// Do not promote a card through repeated early practice.
function grade(r){
 let a=s.session,q=a.q;if(q.rating)return
 let u=score(find(q.id));let early=u.due>Date.now()&&r===3&&u.n>0; if(!early){u.n=r===3?u.n+1:0;u.err+=r===3?0:1
 if(!s.adaptive)delete u.memory
 u.due=Date.now()+(s.adaptive?adaptiveDelay(u,r,Date.now()):r===1?600000:r===2?3600000:86400000*[1,3,7,14,30,60,120][Math.min(u.n-1,6)])}
 s.scores[q.id]=u;s.log.push({id:q.id,date:day(),r,m:q.mode});q.show=true;q.rating=r;a.count++;a.ok+=+(r===3);a.recent=[...a.recent,q.id].slice(-5);save();study();scrollTo(0,0)
}
function advance(){silence();clearTake();if(s.session.seconds>=s.session.budget)return finish();nextCard();study();scrollTo(0,0)}
function finish(){let a=s.session;s.session=null;save();go('home');modal(T('Oturum özeti','Rückblick'),'<h2>'+a.ok+' / '+a.count+' '+T('doğru','richtig')+'</h2><p>'+Math.floor(a.seconds/60)+' min '+a.seconds%60+' s</p>'+btn(T('İlerlemeyi gör','Fortschritt'),"go('stats')",'primary'))}
let active=Date.now();['keydown','pointerdown','scroll','visibilitychange'].forEach(e=>document.addEventListener(e,()=>active=Date.now()))
setInterval(()=>{if(page!=='study'||!s.session||document.hidden||dlg.open||Date.now()-active>120000)return;s.time[day()]=visits()+1;s.session.seconds++;if($('#clock'))$('#clock').textContent=clock();$('.line i').style.width=progress()+'%';if(visits()===s.goal*60)toast(T('Günlük hedef tamam!','Tagesziel erreicht!'));if(visits()%5===0)save()},1000)
window.addEventListener('pagehide',save)
function notes(){main.innerHTML=`<div class="stack"><div class="row"><h1>${T('Defterim','Notizen')}</h1>${btn(T('İfade ekle','Eintrag'),'add()','primary','plus')}</div><div class="wrap">${T('Tümü|Favoriler|Hatalar|Notlarım|Öğrenilenler|Eklediklerim','Alle|Favoriten|Fehler|Notiert|Gelernt|Eigene').split('|').map((v,i)=>btn(v,'notetab='+i+';filter=-1;notes()',i===notetab?'on':'')).join('')}</div><select aria-label="Thema" onchange="filter=+this.value;results()"><option value="-1">${T('Tüm konular','Alle Themen')}</option>${titles().map((t,i)=>'<option value="'+i+'" '+(filter===i?'selected':'')+'>'+E(t)+'</option>').join('')}</select><input type="search" id="search" oninput="results()" placeholder="${T('Almanca veya Türkçe ara','Deutsch oder Türkisch suchen')}"><div id="hits" class="list"></div></div>`;results()}
function results(max=40){
 let needle=norm($('#search').value),a=deck.filter(x=>(filter<0||x.t===filter)&&[true,s.fav.includes(x.id),score(x).err,s.notes[x.id],learned(x),x.t>=15][notetab]&&norm([x.de,x.tr,x.note,x.cue,s.notes[x.id]].join(' ')).includes(needle))
 if(notetab===2)a.sort((x,y)=>score(y).err-score(x).err)
 $('#hits').innerHTML='<div class="row"><p>'+a.length+' '+T('sonuç','Treffer')+'</p>'+([1,2].includes(notetab)&&a.length?btn(T('Tüm listeyi çalış','Liste üben'),'start('+(-1-notetab)+',0)'):'')+'</div>'+a.slice(0,max).map(x=>`<div class="panel item">${btn(E(x.de)+'<small>'+E(x.tr)+'</small>'+(notetab===2?'<small>'+score(x).err+' ×</small>':''),`detail('${x.id}')`,'bare')}${sound(x)}${star(x)}</div>`).join('')+(a.length>max?btn(T('Daha fazla','Mehr anzeigen'),'results('+(max+40)+')'):'')
}
function add(){modal(T('Yeni ifade','Neuer Eintrag'),`<form class="stack" onsubmit="create(event)">${[T('Ders adı','Lektion'),'Deutsch','Türkçe',T('Boşluk için cümleden bir parça','Textstelle für die Lücke'),T('İpucu veya eş anlamlı','Tipp oder Synonym')].map((l,i)=>'<label>'+l+'<input name="v" maxlength="260" '+(i===0?'value="'+T('Kişisel','Eigene')+'"':'')+(i<3?' required':'')+'></label>').join('')}<button class="primary">${T('Kaydet','Speichern')}</button></form>`)}
function create(e){e.preventDefault();let [lesson,de,tr,focus,note]=new FormData(e.target).getAll('v').map(v=>v.trim());if(!lesson||!de||!tr||!de.includes(focus)||deck.some(x=>norm(x.de)===norm(de)))return toast(T('Tekrarı, boş alanları ve hedef parçayı kontrol et.','Duplikat, Eingaben und Lücke prüfen.'));s.custom.push({lesson,de,tr,focus:focus||de,note,id:'u'+Date.now()});rebuild();save();filter=-1;notetab=5;go('notes')}
function stats(){
 let days=Array.from({length:range},(_,i)=>{let d=new Date;d.setDate(d.getDate()-range+1+i);return day(d)}),values=days.map(d=>s.time[d]||0),max=Math.max(...values,60),logs=s.log.filter(l=>days.includes(l.date)),total=logs.length,acc=total?Math.round(100*logs.filter(l=>l.r===3).length/total)+'%':'—'
 const scores=titles().map((v,i)=>{let a=logs.filter(l=>find(l.id)?.t===i);return {v,i,n:a.length,err:a.filter(l=>l.r!==3).length}}).filter(x=>x.n).sort((x,y)=>y.err-x.err)
 main.innerHTML=`<div class="stack"><h1>${T('İlerleme','Fortschritt')}</h1><div class="wrap">${[7,30].map(n=>btn(n+T(' gün',' Tage'),'range='+n+';stats()',range===n?'on':'')).join('')}</div><div class="grid stats">${[[T('Süre','Zeit'),Math.floor(values.reduce((a,b)=>a+b)/60)+' min'],[T('Cevap','Antworten'),total],[T('Başarı','Treffer'),acc]].map(([l,v])=>'<div class="panel"><small>'+l+'</small><div class="large">'+v+'</div></div>').join('')}</div><section class="panel"><h3>${T('Günlük çalışma · dakika','Tägliche Lernzeit · Minuten')}</h3><div class="chart">${values.map((v,i)=>`<div class="bar" title="${days[i]} · ${v} s"><b style="height:${v/max*100}%"><span>${v&&range===7?(v<60?'&lt;1':Math.floor(v/60)):''}</span></b></div>`).join('')}</div><div class="row"><small>${days[0]}</small><small>${days.at(-1)}</small></div></section><section class="panel stack"><h3>${T('Konu analizi','Themenanalyse')}</h3><p>${T('Zor ve yanlış yanıtlar önce gelir. Planlı tekrarlarda üst üste üç doğruyla ifade öğrenilir. Erken pratik sayacı artırmaz.','Schwierige und falsche Antworten zuerst. Drei planmässige Treffer in Folge zählen als gelernt. Frühes Üben erhöht den Zähler nicht.')}</p>${scores.map(a=>`<div class="row"><b>${E(a.v)}</b>${btn(a.err+' / '+a.n+T(' zor',' schwer'),'pick('+a.i+')')}</div><div class="line"><i style="width:${100*(1-a.err/a.n)}%"></i></div>`).join('')||btn(T('İlk dersi aç','Erste Lektion'),"go('home')")}</section></div>`
}
function settings(){modal(T('Ayarlar','Einstellungen'),`${audioControls()}<h3>${T('Günlük hedef','Tagesziel')}</h3><div class="wrap">${[15,30,60].map(v=>btn(v+' min','setting(0,'+v+')',s.goal===v?'on':'')).join('')}</div><h3>Arayüz · Sprache</h3><div class="wrap">${btn('Türkçe','setting(1,0)',s.lang==='tr'?'on':'')}${btn('Deutsch','setting(1,1)',s.lang==='de'?'on':'')}</div><h3>${T('Verilerim','Meine Daten')}</h3><p>${T('İlerleme bu tarayıcıda tutulur. Cihaz değiştirirken veya site verilerini temizlemeden önce yedekle.','Fortschritt bleibt in diesem Browser. Vor Gerätewechsel oder Löschen der Websitedaten sichern.')}</p>${btn(T('Yedek indir','Backup laden'),'backup()','primary')}<label>${T('Yedek geri yükle','Backup einspielen')}<input type="file" accept=".json,application/json" onchange="restore(this.files[0])"></label><small>${T('Ders notları Türkçedir. 2 dakika işlem yapılmazsa süre durur. Kendi kartların cihaz sesiyle okunur.','Lernhinweise bleiben auf Türkisch. Nach zwei Minuten Inaktivität pausiert die Zeit. Eigene Karten verwenden die Systemstimme.')}</small><small id="cache"></small>`);window.caches?.open('dm-luzern-v5').then(c=>c.keys()).then(a=>{if($('#cache'))$('#cache').textContent=a.length>=12&&offlineReady(a)?T('Çevrimdışı dosyalar hazır','Offline-Dateien bereit'):T('Çevrimdışı kayıt bekleniyor','Offline-Speicher ausstehend')}).catch(()=>{})}
function setting(k,v){if(k)s.lang=v?'de':'tr';else {s.goal=v;if(s.session)s.session.budget=s.session.seconds+v*60-visits()%(v*60)}save();draw();settings()}
function rawCopy(){try{let raw=localStorage.getItem(key);if(raw===null)throw Error();backup(raw)}catch{toast('Tarayıcı kaydına erişilemedi.')}}
function backup(raw=JSON.stringify(s)){let l=document.createElement('a');l.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));l.download='DeutschMeister-'+day()+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5000)}
// Reject incompatible backups before replacing local state.
function valid(v){
 let obj=x=>x&&typeof x==='object'&&!Array.isArray(x),num=x=>Number.isSafeInteger(x)&&x>=0,txt=x=>typeof x==='string'
 if(!obj(v)||v.version!==1||!['tr','de'].includes(v.lang)||![15,30,60].includes(v.goal)||typeof v.dark!=='boolean'||!Array.isArray(v.custom)||!v.custom.every(x=>txt(x.id)&&/^u\d+$/.test(x.id)&&['lesson','de','tr','focus','note'].every(k=>txt(x[k]))&&x.de&&x.de.includes(x.focus)))return false
 let ids=new Set([...DATA,...v.custom].map(x=>x.id)),known=id=>ids.has(id)
 if(ids.size!==DATA.length+v.custom.length||!Array.isArray(v.fav)||!v.fav.every(known)||!obj(v.notes)||!Object.keys(v.notes).every(i=>known(i)&&txt(v.notes[i]))||!obj(v.time)||!Object.values(v.time).every(num)||!Array.isArray(v.log)||!v.log.every(l=>known(l.id)&&txt(l.date)&&[1,2,3].includes(l.r))||!obj(v.scores)||!Object.entries(v.scores).every(([i,u])=>known(i)&&[u.n,u.err,u.due].every(num)))return false
 if(v.speed!==undefined&&![.7,.85,1,1.15].includes(v.speed))return false
 if(v.pilot!==undefined&&(!obj(v.pilot)||!Object.entries(v.pilot).every(([i,x])=>/^[0-9]$/.test(i)&&obj(x)&&num(x.at)&&typeof x.first==='boolean'&&(x.next===undefined||typeof x.next==='boolean'))))return false
 if(!Object.values(v.scores).every(({memory:m})=>!m||num(m.at)&&Number.isFinite(m.D)&&m.D>=1&&m.D<=10&&Number.isFinite(m.S)&&m.S>=.1&&m.S<=36500))return false
 let a=v.session;if(a===null)return true;if(!num(a.budget)||!a.budget||!Number.isInteger(a.m)||a.m>6)return false
 let q=a.q;if(!obj(q)||!known(q.id))return false
 let tokens=[...DATA,...v.custom].find(x=>x.id===q.id).de.split(/\s+/)
 if(!Array.isArray(q.order)||!Array.isArray(q.used)||new Set(q.order).size!==tokens.length||q.order.length!==tokens.length||new Set(q.used).size!==q.used.length||[...q.used,...q.order].some(i=>!num(i)||i>=tokens.length))return false
 return obj(q)&&known(q.id)&&Array.isArray(q.options)&&q.options.every(known)&&Array.isArray(q.used)&&Array.isArray(q.order)&&[...q.used,...q.order].every(num)&&[0,1,2,3].includes(q.rating)&&txt(q.txt)&&Array.isArray(a.recent)&&[a.count,a.seconds,a.ok,a.m].every(num)&&Number.isInteger(a.i)&&a.i>=-3&&a.i<15+new Set(v.custom.map(x=>x.lesson)).size&&[1,2,3,4,5,6].includes(q.mode)
}
async function restore(f){if(!f)return;try{let v=JSON.parse(await f.text());if(!valid(v))throw Error();if(confirm(T('Bu cihazdaki veriler yedekle değiştirilsin mi?','Lokale Daten durch Backup ersetzen?'))){localStorage.setItem(key,JSON.stringify(v));blocked=false;s=v;rebuild();go('home');toast(T('Geri yüklendi','Wiederhergestellt'))}}catch{toast(T('Yedek okunamadı. Veriler korunuyor.','Backup ungültig. Daten unverändert.'))}}
dlg.addEventListener?.('close',silence)
rebuild();draw()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})

function offlineReady(a){const urls=new Set(a.map(r=>r.url));return ['./','index.html','app.js','practice.js','pairs.js','listen.js','deck.js','style.css','icon192.png','icon512.png','see.svg','app.webmanifest'].every(f=>urls.has(new URL(f,document.baseURI).href))}
