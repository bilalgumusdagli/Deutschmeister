const sources=["https://www.srf.ch/audio/dini-mundart-schnabelweid/bela-rothenbuehler-provenzhauptschtadt?id=d8476297-14c6-49e6-ab3d-04a1411cdaaa","https://www.srf.ch/audio/dini-mundart-schnabelweid/solothurner-literaturtage-pedro-lenz-trifft-bela-rothenbuehler?id=1871a743-faa4-4b8e-b50f-524f30653036","https://www.srf.ch/audio/dini-mundart-schnabelweid/zueritueuetsch-was-ist-das-eigentlich?id=b6e9df7e-d369-403b-bde7-517f79ed2b48","https://www.srf.ch/audio/dini-mundart/dialektratis-zuerich?id=c89ca46d-9fd3-41e6-88f1-f465ed547464","https://www.srf.ch/audio/regionaljournal-zentralschweiz/schwierige-wohnungssuche-fuer-sozialhilfebeziehende-auch-in-luzern?id=AUDI20251029_NR_0061","https://www.srf.ch/audio/regionaljournal-zentralschweiz/hilfe-fuer-mieterschaft-pk-saniert-100-wohnungen-in-emmenbruecke?id=AUDI20250219_NR_0035","https://www.srf.ch/audio/regionaljournal-zentralschweiz/luzerner-kantonsrat-lehnt-hilfe-bei-zahnarzt-kosten-ab?id=AUDI20251203_NR_0066","https://www.srf.ch/audio/regionaljournal-zentralschweiz"]
const workshops=[
['LU · Provenzhauptschtadt','Wie beschreibt der Autor seinen Schauplatz?','Schauplatz','olayın geçtiği yer','Der Schauplatz prägt die Stimmung der Geschichte.'],
['LU / BE · Literaturtage','Was unterscheidet die beiden Stimmen?','auffallen','dikkatini çekmek','Mir ist vor allem der Rhythmus aufgefallen.'],
['ZH · Züritüütsch','Woran erkennst du den Dialekt?','erkennen an','bir özelliğinden tanımak','Ich erkenne den Dialekt am Klang.'],
['ZH · Dialektratis','Welche Unterschiede hörst du innerhalb des Kantons?','sich unterscheiden','farklılık göstermek','Die beiden Varianten unterscheiden sich im Vokal.'],
['LU · Wohnungssuche','Was erschwert die Wohnungssuche? Trenne Ursache und Folge.','angewiesen sein auf','bir şeye ihtiyaç duymak','Wer auf Unterstützung angewiesen ist, hat oft wenig Spielraum.'],
['Emmenbrücke · Sanierung','Welche Hilfe würde den Umzug erleichtern?','vorübergehend','geçici olarak','Während der Sanierung bräuchten wir vorübergehend eine andere Wohnung.'],
['LU · Zahnarztkosten','Welche Folgen könnte ein Aufschub haben?','aufschieben','ertelemek','Wer die Behandlung aufschiebt, riskiert höhere Kosten.'],
['Zentralschweiz · Aktuell','Wähle die neueste Meldung. Was ist belegt und was ist eine Einschätzung?','laut dem Bericht','habere göre','Laut dem Bericht steht der Entscheid noch aus.']]
const scenes=[
['Eki unuttun. Teşekkür et ve ne yapacağını söyle.','Der Anhang fehlt noch.','Danke für den Hinweis. Das ist mir entgangen. Ich schicke ihn gleich nach.','Danke, das habe ich übersehen. Ich reiche ihn gleich nach.','Eine Unterschrift fehlt.'],
['Görüşmeyi öne almayı öner.','Am Nachmittag bin ich unterwegs.','Könnten wir den Termin auf den Vormittag vorziehen?','Wie wäre es, wenn wir uns schon am Vormittag treffen?','Um drei habe ich bereits eine Besprechung.'],
['Bir talebi nazikçe netleştir.','Ich komme mit den Unterlagen nicht weiter.','An welcher Stelle kommen Sie denn nicht weiter?','Was genau bereitet Ihnen Mühe?','Mit dem Formular komme ich nicht zurecht.'],
['Endişeyi ciddiye aldığını göster.','Ich habe Angst, die Wohnung zu verlieren.','Ich verstehe Ihre Sorge. Darf ich fragen, was bisher passiert ist?','Das klingt belastend. Was ist denn bisher vorgefallen?','Mir macht die nächste Rechnung Angst.'],
['Belgeyi birlikte incelemeyi öner.','Die Abrechnung ist für mich unklar.','Gehen wir die Abrechnung doch gemeinsam durch.','Schauen wir uns die einzelnen Positionen zusammen an.','Ich verstehe diesen Brief nicht.'],
['Bir yanlış anlamayı düzelt.','Du hast doch schon zugesagt.','Da haben wir uns wohl missverstanden. Ich wollte erst nachfragen.','So war das nicht gemeint. Ich wollte das zuerst abklären.','Ich dachte, der Termin sei schon bestätigt.'],
['Bir çekinceyi dile getir.','Dann machen wir das einfach online.','Grundsätzlich gerne. Ich frage mich allerdings, ob alle Zugang haben.','Das wäre durchaus möglich. Haben denn alle Internet?','Wir könnten alles per E-Mail erledigen.'],
['Gecikmeyi açıkla ve yeni bir süre ver.','Hast du die Unterlagen schon durchgesehen?','Ich bin noch nicht dazu gekommen. Bis morgen Mittag schaffe ich es.','Noch nicht, mir ist etwas dazwischengekommen. Morgen bin ich so weit.','Wann schickst du mir den Entwurf?'],
['Sözü nazikçe geri al.','Dazu hätte ich noch eine Frage.','Darf ich den Gedanken noch kurz zu Ende führen?','Einen Moment noch, dann komme ich gerne auf Ihre Frage zurück.','Darf ich kurz einhaken?'],
['Bir sonraki adımı netleştir.','Wie geht es jetzt weiter?','Ich kläre das ab und melde mich bis Freitag bei Ihnen.','Ich frage nach und gebe Ihnen spätestens am Freitag Bescheid.','Wann kann ich mit einer Antwort rechnen?']]
let sceneNo=0,sourceNo=0,clip='',rec=null,turn=0,deadline,clipKey='',pendingMic=false
function silence(){
 window.speechSynthesis?.cancel()
 document.querySelector('audio#take')?.pause?.()
}
function voicesDE(){return (window.speechSynthesis?.getVoices()||[]).filter(v=>/^de[-_]|^de$/i.test(v.lang))}
function sayDE(text,slow=false){
 silence()
 if(rec||pendingMic)return toast(T('Önce kaydı durdur.','Zuerst Aufnahme stoppen.'))
 if(window.deutschAdapter?.speak)return window.deutschAdapter.speak(text,slow)
 if(!window.speechSynthesis)return toast(T('Ses desteği yok','Keine Sprachausgabe'))
 const vs=voicesDE(),u=new SpeechSynthesisUtterance(text)
 const voice=vs.find(v=>v.voiceURI===s.voice)||vs.find(v=>v.lang==='de-CH')||vs[0]
 if(voice)u.voice=voice
 u.lang=voice?.lang||'de-CH'
 u.rate=slow?.7:(s.speed||1)
 u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))toast(T('Cihazda Almanca sesi kontrol et.','Deutsche Systemstimme prüfen.'))}
 speechSynthesis.speak(u)
}
function micUI(){
 const b=$('#mic'),a=$('#take')
 if(b){b.textContent=pendingMic?T('İzin bekleniyor','Warte auf Erlaubnis'):rec?T('Kaydı durdur','Stopp'):T('Sesimi kaydet','Aufnehmen');b.disabled=pendingMic}
 if(a){a.hidden=!clip;if(clip)a.src=clip;else a.removeAttribute?.('src')}
}
function stopMic(){
 clearTimeout(deadline)
 const activeRec=rec;if(activeRec){if(activeRec.state!=='inactive')activeRec.stop();activeRec.stream.getTracks().forEach(t=>t.stop())}
}
function clearTake(){
 turn++;pendingMic=false;stopMic();rec=null
 if(clip)URL.revokeObjectURL(clip)
 clip='';clipKey=''
}
async function recordTake(){
 if(rec)return stopMic()
 if(pendingMic)return
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return toast(T('Kayıt için HTTPS ve desteklenen tarayıcı gerekir.','Aufnahme braucht HTTPS und Browserunterstützung.'))
 silence()
 const token=++turn
 let stream
 pendingMic=true;micUI()
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true})
  if(token!==turn){stream.getTracks().forEach(t=>t.stop());return}
  const chunks=[],r=new MediaRecorder(stream)
  r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  r.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop())
   if(token!==turn)return
   clearTimeout(deadline);rec=null
   if(chunks.length){if(clip)URL.revokeObjectURL(clip);clip=URL.createObjectURL(new Blob(chunks,{type:r.mimeType||chunks[0].type}))}
   else toast(T('Ses alınamadı.','Keine Aufnahme.'))
   micUI()
  }
  r.onerror=()=>{if(token===turn){clearTake();micUI();toast(T('Kayıt kesildi.','Aufnahme unterbrochen.'))}}
  r.start();rec=r;deadline=setTimeout(stopMic,45000)
 }catch(e){
  stream?.getTracks().forEach(t=>t.stop())
  if(token===turn)toast(T('Mikrofonu ve site iznini kontrol et.','Mikrofon und Berechtigung prüfen.'))
 }finally{if(token===turn){pendingMic=false;micUI()}}
}
function recorder(k){
 if(k!==clipKey){clearTake();clipKey=k}
 return '<div class="stack mic"><div class="wrap">'+btn(rec?T('Kaydı durdur','Stopp'):T('Sesimi kaydet','Aufnehmen'),'recordTake()','primary').replace('<button','<button id="mic"')+btn(T('Sil','Löschen'),'clearTake();micUI()')+'</div><audio id="take" controls onplay="window.speechSynthesis?.cancel()" '+(clip?'src="'+E(clip)+'"':'hidden')+'></audio><small>'+T('En çok 45 sn · Kayıt gönderilmez. Alıştırmadan çıkınca silinir.','Max. 45 Sek. · Kein Upload. Beim Verlassen der Übung gelöscht.')+'</small></div>'
}
window.addEventListener('pagehide',clearTake)
document.addEventListener('visibilitychange',()=>{if(document.hidden){silence();if(pendingMic)clearTake();else stopMic();micUI()}})
function voiceOptions(){
 return '<option value="">Auto · de-CH</option>'+voicesDE().map(v=>'<option value="'+E(v.voiceURI)+'" '+(v.voiceURI===s.voice?'selected':'')+'>'+E(v.name+' · '+v.lang)+'</option>').join('')
}
window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{if($('#voice'))$('#voice').innerHTML=voiceOptions()})
function audioControls(){
 return '<h3>'+T('Standart Almanca sesi','Standarddeutsche Stimme')+'</h3><select id="voice" aria-label="Stimme" onchange="s.voice=this.value;save()">'+voiceOptions()+'</select><div class="wrap">'+[.7,.85,1,1.15].map(n=>btn(n+'×','s.speed='+n+';save();settings()',(s.speed||1)===n?'on':'')).join('')+btn(T('Dene','Test'),'sayDE(&quot;Gehen wir das gemeinsam durch?&quot;)')+'</div><h3>'+T('Tekrar planı','Wiederholungen')+'</h3><div class="wrap">'+btn(T('Klasik','Klassisch'),'s.adaptive=false;save();settings()',!s.adaptive?'on':'')+btn('FSRS 4.5 · 90%','s.adaptive=true;save();settings()',s.adaptive?'on':'')+'</div><small>'+T('Yeni plan sonraki puanlamada uygulanır.','Der neue Plan gilt ab der nächsten Bewertung.')+'</small>'
}
const week=604800000
function roundFor(i){const a=s.pilot?.[i];return a&&Date.now()-a.at>=week?1:0}
function gradeScene(n){
 const history=s.pilot??={},a=history[sceneNo]
 if(!a)history[sceneNo]={at:Date.now(),first:n}
 else if(roundFor(sceneNo)&&a.next===undefined)a.next=n
 save();studio()
}
function studio(){
 const i=sceneNo,row=scenes[i],a=s.pilot?.[i],later=roundFor(i),done=later?a?.next!==undefined:!!a
 const totals=Object.values(s.pilot||{})
 main.innerHTML=`<section class="study stack"><div class="row"><h2>${T('Konuşma','Sprechen')} · ${i+1}/10</h2>${btn(T('Bugün','Heute'),"go('home')")}</div>
 <div class="panel stack"><small>${T('Yardımsız · ilk deneme','Ohne Hilfe · Erster Versuch')} ${totals.filter(v=>v.first).length}/10 · ${T('7 gün sonra','Nach 7 Tagen')} ${totals.filter(v=>v.next).length}/10</small>
 <span class="tag">${later?T('Yeni bağlam','Neue Situation'):T('İlk bağlam','Erste Situation')}</span>
 ${btn(T('Karşı tarafı dinle','Gegenüber hören'),'sayDE(scenes[sceneNo]['+(later?4:1)+'])','','sound')}
 <details><summary>${T('Metin ve ipucu','Text und Hinweis')}</summary><p>${row[later?4:1]}</p><p>${row[0]}</p></details>
 ${recorder('scene'+i)}
 <details><summary>${T('İki örnekle karşılaştır','Mit zwei Beispielen vergleichen')}</summary>${[2,3].map(j=>'<p>'+row[j]+'</p>'+btn(T('Dinle','Hören'),'sayDE(scenes[sceneNo]['+j+'])','','sound')+btn('0.7×','sayDE(scenes[sceneNo]['+j+'],true)')).join('')}
 <p>${T('Yeni duruma göre kişi ve nesneleri değiştir. Aynı anlamı kendi sözlerinle aktarabildin mi?','Passe die Beispiele an. Konntest du den Sinn selbst ausdrücken?')}</p>
 ${done?'':btn(T('İpucu aldım','Mit Hilfe'),'gradeScene(false)')+btn(T('Yardımsız','Ohne Hilfe'),'gradeScene(true)','primary')}</details>
 ${done?'<small>'+T('Kaydedildi','Gespeichert')+(later?'':' · '+T('Yeni bağlam','Neue Situation')+' '+new Date(a.at+week).toLocaleDateString('de-CH'))+'</small>':''}
 <div class="row">${btn('← '+T('Önceki','Zurück'),'sceneNo=(sceneNo+9)%10;studio()')}${btn(T('Sonraki','Weiter')+' →','sceneNo=(sceneNo+1)%10;studio()','primary')}</div></div></section>`
}
function radio(){
 const i=sourceNo,[title,task,word,tr,excerpt]=workshops[i]
 main.innerHTML=`<section class="study stack"><div class="row"><h2>${T('Dinleme','Hörtraining')}</h2>${btn(T('Bugün','Heute'),"go('home')")}</div>
 <select aria-label="SRF" onchange="sourceNo=Number(this.value);radio()">${workshops.map((w,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+w[0]+'</option>').join('')}</select>
 <article class="panel stack"><span class="tag">SRF · ${i<4?'Mundart':'Regionaljournal'}</span><h3>${title}</h3>
 <p>${T('Bir dakika dinle. İki ifade seç ve 30 saniyede kendi sözlerinle özetle.','Hör eine Minute zu. Wähle zwei Wendungen und fasse den Inhalt in 30 Sekunden zusammen.')}</p>
 <a target="_blank" rel="noopener noreferrer" href="${sources[i]}">${T('Kaydı SRF’de aç','Auf SRF öffnen')} ↗</a><small>${T('İnternet gerekir. Aşağıdaki örnek bağımsızdır, standart Almancayla okunur.','Internet erforderlich. Eigenes Übungsbeispiel auf Standarddeutsch.')}</small>
 <h3>${task}</h3>${recorder('radio'+i)}
 <details><summary>${T('Kelime ve örnek','Wortschatz und Beispiel')}</summary><p>${word} · ${tr}</p><p>${excerpt}</p>${btn('Standarddeutsch','sayDE(workshops[sourceNo][4])','','sound')}</details>
 <label>${T('Hangi ifade boşluğu tamamlar?','Was passt in die Lücke?')}<p>${excerpt.replace(i===0?'Schauplatz':i===1?'aufgefallen':i===2?'erkenne':i===3?'unterscheiden':i===4?'angewiesen':i===5?'vorübergehend':i===6?'aufschiebt':'Laut','_____')}</p><input id="gap" autocomplete="off"></label>
 ${btn(T('Kontrol','Prüfen'),'gapCheck()')}<div id="gapResult" role="status" style="position:static;opacity:1;transform:none;background:transparent;color:inherit"></div></article></section>`
}
function gapCheck(){
 const answer=['Schauplatz','aufgefallen','erkenne','unterscheiden','angewiesen','vorübergehend','aufschiebt','Laut'][sourceNo]
 $('#gapResult').textContent=norm($('#gap').value)===norm(answer)?T('Doğru','Richtig'):T('Çözüm · ','Lösung · ')+answer
}
// FSRS 4.5, three user ratings. Keep the existing short learning steps.
function adaptiveDelay(u,g,now){
 const d=86400000,prev=u.memory,clamp=v=>Math.max(1,Math.min(10,v))
 let S=[0,.4872,1.4003,3.7145][g],D=clamp(5.1618-(g-3)*1.2298)
 if(prev){
  const t=Math.max(0,(now-prev.at)/d),r=(1+19/81*t/prev.S)**(-.5)
  D=clamp(.031*5.1618+.969*(prev.D-.8975*(g-3)))
  S=g===1?Math.min(prev.S,2.1072*prev.D**(-.0793)*((prev.S+1)**.3246-1)*Math.exp(1.587*(1-r))):
   prev.S*(1+Math.exp(1.6474)*(11-prev.D)*prev.S**(-.1367)*Math.expm1(1.0461*(1-r))*(g===2?.2272:1))
 }
 S=Math.max(.1,Math.min(36500,S))
 u.memory={S,D,at:now}
 return g===1?600000:g===2?3600000:Math.max(1,Math.round(S))*d
}
