// The IDs of bundled cards are stable across application updates.
const pairIndex=new Map(PAIRS.map((r,i)=>[r.id,i]))
const audioRoot='https://bilalgumusdagli.github.io/Deutschmeister/audio/'
let modelPlayer=null,playSeq=0,shadowTimer,playingButton=null
function stopModel(){
 playSeq++;clearTimeout(shadowTimer)
 if(modelPlayer){modelPlayer.onended=modelPlayer.onerror=null;modelPlayer.pause()}
 if(playingButton){playingButton.classList.remove('on');playingButton.setAttribute?.('aria-pressed','false');playingButton=null}
}
const pairLabels={de:'Standarddeutsch',zh:'Züritüütsch',lu:'Luzerndütsch'}
function preference(){return ['de','zh','lu'].includes(s.listening)?s.listening:'de'}
function playPair(i,lang,slow=false,button=null){
 const row=PAIRS[i]
 if(!row)return
 if(rec||pendingMic)return toast(T('Önce kaydı durdur.','Zuerst die Aufnahme stoppen.'))
 silence()
 const sequence=lang==='both'?['de','zh']:lang==='echo'?['zh','zh']:[row[lang]?lang:'de']
 const ticket=playSeq
 function playOne(){
  if(ticket!==playSeq)return
  const dialect=sequence.shift(),text=row[dialect]
  if(dialect==='de'&&((s.systemVoice&&lang!=='both')||typeof Audio==='undefined'))return sayDE(text,slow)
  if(typeof Audio==='undefined')return toast(T('Tarayıcı ses desteği yok.','Kein Audio verfügbar.'))
  const a=modelPlayer??=new Audio()
  if(button){button.setAttribute?.('aria-pressed','true')}
  if(button){playingButton=button;button.classList.add('on')}
  const fail=()=>{
   if(ticket!==playSeq)return
   stopModel()
   if(dialect==='de'){sayDE(text,slow);toast(T('Cihaz sesi kullanılıyor.','Systemstimme aktiv.'))}
   else toast(T('Lehçe kaydı açılamadı. İnterneti kontrol et.','Dialektaufnahme nicht verfügbar. Internet prüfen.'))
  }
  a.src=audioRoot+dialect+i+'.mp3'
  a.playbackRate=slow?.7:(s.speed||1)
  a.onended=()=>{
   if(ticket!==playSeq)return
   if(!sequence.length)return stopModel()
   const wait=lang==='echo'?Math.min(12500,Math.max(2500,a.duration*1100)):650
   shadowTimer=setTimeout(playOne,wait)
  }
  a.onerror=fail
  a.play().catch(fail)
 }
 playOne()
}
function playButton(i,l,label,slow=false){
 return btn(label,'playPair('+i+',&quot;'+l+'&quot;,'+slow+',this)','','sound')
}
function comparison(id){
 const i=pairIndex.get(id),x=PAIRS[i]
 if(!x)return ''
 const line=l=>'<section class="voiceRow"><div class="wrap">'+playButton(i,l,pairLabels[l])+btn('0.7×','playPair('+i+',&quot;'+l+'&quot;,true,this)','bare')+'</div><p lang="'+(l==='de'?'de':'gsw')+'">'+E(x[l])+'</p></section>'
 return '<div class="parallel">'+line('de')+line('zh')+(x.lu?line('lu'):'')+'<div class="wrap">'+playButton(i,'both','DE → ZH')+playButton(i,'echo',T('Dinle · söyle · dinle','Hören · sprechen · hören'))+btn('■ '+T('Dur','Stopp'),'silence()','bare')+'</div></div>'
}
function listeningSettings(){
 return '<h3>'+T('Derslerde ilk ses','Erste Stimme')+'</h3><div class="wrap">'+['de','zh','lu'].map(l=>btn(pairLabels[l],'s.listening=&quot;'+l+'&quot;;save();settings()',preference()===l?'on':'')).join('')+'</div><small>'+T('Luzern kaydı olmayan kartlarda standart Almanca çalar. Zürihçe tüm hazır kartlarda var.','Ohne Luzerner Aufnahme hörst du Standarddeutsch. Zürichdeutsch gibt es für alle mitgelieferten Karten.')+'</small><div class="wrap">'+playButton(0,'de','DE')+playButton(0,'zh','ZH')+playButton(1,'lu','LU')+btn('■','silence()')+'</div><label><input type="checkbox" '+(s.systemVoice?'checked':'')+' onchange="s.systemVoice=this.checked;save()"> '+T('Standart Almancada cihaz sesini kullan','Systemstimme für Hochdeutsch verwenden')+'</label><small>'+T('Yapay sesler · İlk dinleme internet gerektirir. DE → ZH iki model sesini kullanır. Lehçe metinleri çalışma örneğidir.','Synthetische Stimmen · Erste Wiedergabe online. DE → ZH nutzt beide Modellstimmen. Dialekttexte zum Üben.')+' <a href="https://huggingface.co/d41k4n/piper-swissdial" target="_blank" rel="noopener">Piper SwissDial · d41k4n</a> · ETH Zürich, Dogan-Schönberger, Mäder &amp; Hofmann · <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener">CC BY-NC 4.0</a> · Thorsten / M. Hansen (CC0)</small>'
}
