const $=id=>document.getElementById(id), key='ssas-discovery'
const fresh=()=>({answers:[[],[],[]],done:[false,false,false],checked:[false,false,false],failed:null,room:0,note:''})
let s=fresh(), voice, paused=false
function warn(){ $('warning').textContent='Penyimpanan tidak tersedia. Progres hanya bertahan selama halaman terbuka.' }
// Pulihkan progres pada alamat yang sama, termasuk sesi lama yang terkunci.
function restore(raw){
 const state=fresh()
 if(!raw)return state
 state.room=[0,1,2].includes(raw.room)?raw.room:0
 state.note=typeof raw.note==='string'?raw.note.slice(0,500):''
 D.ruang.forEach((r,i)=>{
  state.answers[i]=r.soal.map((q,j)=>{
   const k=raw.answers?.[i]?.[j]
   return Number.isInteger(k)&&k>=0&&k<q[1].length?k:null
  })
  state.checked[i]=Boolean(raw.checked?.[i]||raw.done?.[i]||raw.failed===i)
  state.done[i]=Boolean(raw.done?.[i])&&r.soal.every((q,j)=>q[2]===state.answers[i][j])
 })
 const failed=state.checked.findIndex((checked,i)=>checked&&!state.done[i])
 if(failed>=0)state.room=state.failed=failed
 return state
}
try{
 const old=Object.keys(localStorage).filter(k=>/^ssas-[0-9]+$/.test(k)).sort().pop()
 s=restore(JSON.parse(localStorage.getItem(key)??(old?localStorage.getItem(old):null)))
 save()
}catch{warn()}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{warn()}}
const count=()=>s.done.filter(Boolean).length
const btn=(label,fn,primary=false,lock=false)=>`<button class="btn ${primary?'primary':''}" onclick="${fn}" ${lock?'disabled':''}>${label}</button>`
const links=[['Denah','mapPage()'],['Info Karya','art()'],['Misi','mission()']]
for(const id of ['nav','choices']) $(id).innerHTML=links.map(([name,fn])=>`<button onclick="${fn}">${name}${id==='choices'?'<span>→</span>':''}</button>`).join('')
function stop(){
 voice=null;paused=false;window.speechSynthesis?.cancel()
 document.querySelectorAll('audio,video').forEach(m=>m.pause())
}
function show(html,back='home()'){
 stop()
 if($('menu').open)$('menu').close()
 $('page').innerHTML=(back?`<button class="back" aria-label="Kembali" onclick="${back}">‹</button>`:'')+html
 window.scrollTo(0,0)
}
function home(){
 show(`<div class="hero"><img src="${D.sampul}" alt="Ruang pamer Selasar">${btn('Buka Art Discovery','home()',true)}</div>`,null)
 $('menu').showModal()
}
new ResizeObserver(()=>document.body.style.setProperty('--sheet',$('menu').offsetHeight+'px')).observe($('menu'))
$('reset').onclick=()=>{
 if(confirm('Hapus seluruh jawaban, stempel, dan refleksi di peramban ini?')){s=fresh();save();home()}
}
window.addEventListener('storage',e=>{if(e.key===key){s=restore(JSON.parse(e.newValue));home()}})
const places=[
 ...D.ruang.map((r,i)=>[r.nama,'Ruang pamer · Titik misi '+(i+1),r.judul]),
 ['Cinderamata (Art Shop)','Penukaran kartu','Tukarkan kartu tiga stempel di sini untuk mengambil gantungan kunci, stiker, dan voucher.'],
 ['Kopi Selasar','Penggunaan voucher','Gunakan voucher dari Art Shop di Kopi Selasar.'],
 ['Pustaka Selasar','Rekomendasi · Opsional','Singgah untuk membaca koleksi literatur seni. Kunjungan ini tidak wajib.'],
 ['Bale Tonggoh','Area atas','Di bagian atas denah, melewati Rumah Bambu.'],
 ['Rumah Bambu','Area kiri','Di sisi kiri, di bawah Bale Tonggoh.'],
 ['Amphitheater','Area terbuka','Di tengah, di sebelah kiri tiga ruang pamer.'],
 ['Pendopo / Bale Handap','Area terbuka','Di bagian bawah-kiri, dekat Cinderamata.']
]
function mapPage(i=5, rooms=false){
 const [name,category,description]=places[i]
 show(`<div class="plan"><h1>Selasar Sunaryo<br>Art Space</h1>
 <div class="paper"><div class="switch"><button aria-pressed="${!rooms}" onclick="mapPage()">Denah</button><button aria-pressed="${rooms}" onclick="mapPage(0,true)">Ruang</button></div>
 <div class="grid"><div class="map"><img src="Denah_SSAS.png" alt="Denah ilustrasi. Rute putus-putus dari pintu masuk menuju tiga ruang pamer di tengah-kanan.">
 ${titik.map(([x,y,w,h],j)=>`<button aria-label="${places[j][0]}" aria-pressed="${j===i}" style="left:${x/4}%;top:${y/4.2}%;width:${w/4}%;height:${h/4.2}%" onclick="mapPage(${j},${rooms&&j<3})"></button>`).join('')}</div>
 <section><p class="hint">Ketuk lokasi · Garis putus-putus menunjukkan rute ilustrasi.</p>
 ${rooms?'<div class="row rooms">'+D.ruang.map((r,j)=>`<button class="${i===j?'selected':''}" onclick="mapPage(${j},true)">${r.nama}</button>`).join('')+'</div>':''}
 <article><div class="tag">${category}</div><h2>${name}</h2>${description}</article>
 <p class="hint">Taman Batu dan Mushola juga tersedia. Lokasinya belum ditandai pada denah contoh.</p></section></div></div></div>`)
}
function art(){
 show(`<h1>Informasi Karya</h1><div class="grid"><img class="photo" src="${D.foto}" alt="${D.karya}"><section><small>Contoh karya</small><h2>${D.karya}</h2>
 <div class="tabs"><button class="active" onclick="tab(this,false)">Teks</button><button onclick="tab(this,true)">Audio</button></div>
 <div id="reading">${D.teks.map(t=>'<p>'+t+'</p>').join('')}</div>
 <div class="player"><b>Dengarkan audio</b>${D.audio?`<audio controls src="${D.audio}"></audio>`:'<label>Tempo <select id="speed"><option value="0.85">Tenang</option><option value="0.72">Lebih lambat</option><option value="1">Normal</option></select></label><button class="btn primary" id="play" onclick="speak()">▶ Putar narasi</button><small id="status">Aktifkan suara Bahasa Indonesia di perangkat untuk pelafalan terbaik.</small>'}</div>
 </section></div>`)
}
function tab(el,a){el.parentNode.querySelector('.active').classList.remove('active');el.classList.add('active');$('reading').hidden=a}
const narration=[D.karya+'.',...D.teks.flatMap(t=>(t.match(/[^.!?]+[.!?]*/g)||[t]))]
window.speechSynthesis?.getVoices()
let line=0
function speak(){
 const synth=window.speechSynthesis
 if(!synth){$('status').textContent='Suara perangkat tidak tersedia. Silakan baca tab Teks.';return}
 if(voice){voice=null;synth.cancel();paused=true;$('play').textContent='▶ Lanjutkan';return}
 if(!paused)line=0
 paused=false
 function next(){
 const u=voice=new SpeechSynthesisUtterance(narration[line]);u.lang='id-ID'
 const voices=synth.getVoices().filter(v=>/^(id|in)(-|_|$)/i.test(v.lang))
 const speaker=voices.find(v=>/natural|premium|enhanced|neural/i.test(v.name))||voices[0]
 if(speaker)u.voice=speaker
 u.rate=Number($('speed').value);u.pitch=1;u.volume=1
 $('status').textContent='Bagian '+(line+1)+' dari '+narration.length
 $('play').textContent='Ⅱ Jeda'
 u.onend=()=>{if(voice!==u)return;if(++line<narration.length)next();else{voice=null;$('play').textContent='▶ Putar ulang'}}
 u.onerror=()=>{if(voice===u){voice=null;$('play').textContent='▶ Coba lagi';$('status').textContent='Periksa suara perangkat atau baca tab Teks.'}}
 synth.speak(u)
 }
 next()
}
const complete=i=>D.ruang[i].soal.every((q,j)=>Number.isInteger(s.answers[i][j]))
const correct=(i,j)=>s.answers[i][j]===D.ruang[i].soal[j][2]
function choose(i,j,k){
 if(s.failed!==null||s.done[i]||s.room!==i)return
 s.answers[i][j]=k
 save()
 $('submit').disabled=!complete(i)
 }
const failure='Maaf, ada jawaban yang belum tepat. Misi berakhir di sini, tapi kamu masih bisa lanjut menjelajahi galeri.'
function mission(i=s.room){
 if(s.failed!==null){
  const r=D.ruang[s.failed]
  show(`<div class="finish"><div class="tag">${r.nama} · ${count()} dari 3 stempel</div>
   <h1>Misi berakhir</h1>
   ${r.soal.map(([q,opts],j)=>`<p><b>${j+1}. ${q}</b><br>${opts[s.answers[s.failed][j]]??'—'}</p>`).join('')}
   ${btn('Kembali ke menu utama','home()',true)}
   <p id="msg" class="feedback" role="alert">${failure}</p></div>`)
  return
 }
 if(count()===3){
  show(`<div class="finish"><div class="tag">3 dari 3 stempel</div>
  <h1>Semua misi selesai</h1><p>Ketiga ruang sudah selesai. Kartu Refleksimu siap dibuka.</p>
  <button type="button" id="openCard" class="btn primary">Buka Kartu Refleksi →</button>
  ${D.ruang.map((r,j)=>`<p><span class="stamp">${j+1}</span> ${r.nama} ✓</p>`).join('')}</div>`)
  $('openCard').addEventListener('click',card)
  $('openCard').focus({preventScroll:true})
  return
 }
 s.room=i;save()
 const r=D.ruang[i],done=s.done[i]
 const questions=r.soal.map(([q,opts],j)=>{
  const options=opts.map((v,k)=>`<label><input type="radio" name="q${j}" ${s.answers[i][j]===k?'checked':''} onchange="choose(${i},${j},${k})">${v}</label>`).join('')
  return `<fieldset ${done?'disabled':''}><legend>${j+1}. ${q}</legend>${options}
  <small id="feedback${j}">${done?'✓ Tepat':''}</small></fieldset>`
 }).join('')
 show(`<div class="grid"><section><div class="tag">Misi ${i+1} dari 3 · ${count()} stempel</div>
 <h1>${r.judul}</h1><b>${r.nama}</b><p>Petunjuk ada di Info Karya. Periksa pilihanmu dengan teliti. Satu jawaban salah mengakhiri seluruh misi. Kumpulkan satu stempel di setiap ruang untuk membuka Kartu Refleksi.</p>
 <div class="row rooms">${D.ruang.map((v,j)=>`<button class="${i===j?'selected':''}" onclick="mission(${j})">${s.done[j]?'✓ ':''}${v.nama}</button>`).join('')}</div></section>
 <section>${questions}<div class="feedback" id="msg" role="status">${done?'✓ Semua benar. Stempel ruang ini terkumpul.':''}</div>
 ${done?btn('Lanjut ke ruang berikutnya →','mission('+s.done.indexOf(false)+')',true):`<button id="submit" class="btn primary" onclick="check()" ${complete(i)?'':'disabled'}>Periksa Jawaban</button>`}
 <p class="hint">Kartu Refleksi terbuka setelah ${3-count()} stempel lagi.</p></section></div>`)
}
function check(){
 const i=s.room
 if(s.failed!==null||s.done[i]||!complete(i))return
 const wrong=D.ruang[i].soal.flatMap((q,j)=>correct(i,j)?[]:[j+1])
 s.checked[i]=true
 if(wrong.length)s.failed=i
 else s.done[i]=true
 save()
 mission(i)
 if(count()===3)return
 $('msg').scrollIntoView({block:'center'})
}
function card(){
 if(count()!==3)return mission()
 show(`<h1>Kartu Refleksi</h1><div class="tag">3 Misi selesai</div><div class="grid"><article class="card">
 <img src="${D.kartu}" alt="Detail karya"><h2>${D.refleksi}</h2><label for="note">Apa yang paling kamu ingat?</label>
 <textarea id="note" rows="3" maxlength="500" placeholder="Tulis kesanmu di sini…"></textarea><p class="print" id="copy"></p>
 <div class="row"><span class="stamp">1</span><span class="stamp">2</span><span class="stamp">3</span><small>3 dari 3 stempel</small></div><p>Kartu dengan tiga stempel ini bisa ditukar dengan voucher di Art Shop.</p></article>
 <section class="actions">${btn('Simpan Kartu','window.print()')}${btn('Buka Cerita →','story()',true)}<p class="hint">Pilih Simpan sebagai PDF pada menu cetak.</p></section></div>`,'mission()')
 $('copy').textContent=$('note').value=s.note
 $('note').oninput=e=>{$('copy').textContent=s.note=e.target.value;save()}
}
function story(i=0){
 if(count()!==3)return mission()
 const [place,name,words]=D.adegan[i]
 show(`<div class="tag">Drama penutup</div><h1>${D.drama}</h1>${D.video?`<video controls playsinline src="${D.video}"></video>${btn("Akhiri cerita →","reward()",true)}`:`<div class="grid"><img class="photo" src="${i===1||i===2?D.foto:D.sampul}" alt=""><section><small>${i+1} / ${D.adegan.length} · ${place}</small><p class="scene">“${words}”</p><b>— ${name}</b>${i+1<D.adegan.length?btn('Lanjut →','story('+(i+1)+')',true):btn('Akhiri cerita →','reward()',true)}</section></div>`}`,i?'story('+(i-1)+')':'card()')
}
function reward(){
 if(count()!==3)return mission()
 show(`<div class="tag">3 stempel · Cerita selesai</div><h1>Suvenir untukmu</h1>
 <div class="grid"><img class="photo" src="${D.sampul}" alt="Galeri"><section>
 <h2>Gantungan kunci & stiker</h2>
 <p>Jika ingin membaca atau melihat koleksi literatur seni, kamu bisa mampir ke <b>Pustaka Selasar</b>. Kunjungan ini opsional.</p>
 <p>Tunjukkan Kartu Refleksi dengan tiga stempel di <b>Cinderamata (Art Shop)</b> untuk mengambil gantungan kunci (keychain), stiker, dan voucher.</p>
 <p>Gunakan voucher di <b>Kopi Selasar</b>.</p>
 ${btn('Tampilkan kartu','card()',true)}${btn('Menu utama','home()')}</section></div>`,D.video?'story()':'story('+(D.adegan.length-1)+')')
}
home()
