const $=id=>document.getElementById(id), key='ssas-kunjungan'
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
 s=restore(JSON.parse(localStorage.getItem(key)))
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
 ['Bale Tonggoh','Area atas','Area luar di teras atas.'],
 ['Rumah Bambu','Area kiri','Di sisi kiri, di bawah Bale Tonggoh.'],
 ['Amphitheater','Area terbuka','Area terbuka di sisi kiri jalur menuju Ruang B.'],
 ['Pendopo / Bale Handap','Area terbuka','Area luar di teras bawah.']
]
function mapPage(i=0,rooms=false){
 const [name,category,desc]=places[i]
 const level=j=>[6,7,8,9].includes(j)?'Area luar':'Lantai '+titik[j][0]
 function floor(n){
  const markers=titik.map(([level,x,y,w,h],j)=>level!==n?'':`<button data-place="${j}" aria-label="${places[j][0]}" aria-pressed="${j===i}" style="left:${(x+w/2)/4}%;top:${(y+h/2)/2.74}%;width:${w/4}%;height:${h/2.74}%" onclick="selectPlace(${j})"></button>`).join('')
  return `<div class="level"><h2>Lantai ${n}<small>${n===2?'Atas · Pintu masuk':'Bawah · Fasilitas'}</small></h2><div class="map"><img src="lantai-${n}.svg" alt="${n===2?'Dari pintu masuk, ikuti garis menuju Ruang A lalu turun.':'Dari tangga, ikuti jalur ke Ruang B dan Ruang Sayap.'}">${markers}</div></div>`
 }
 show(`<div class="plan"><h1>Denah Selasar</h1><div class="paper">
 <div class="switch"><button aria-pressed="${!rooms}" onclick="mapPage(${i})">Denah</button><button aria-pressed="${rooms}" onclick="mapPage(${i<3?i:0},true)">Ruang</button></div>
 <div class="atlas"><div>${rooms?D.ruang.map((r,j)=>`<button data-place="${j}" class="roomPick" aria-pressed="${i===j}" onclick="selectPlace(${j})"><span class="stamp">${j+1}</span><span>${r.nama}<small>${level(j)} · ${r.judul}</small></span></button>`).join(''):floor(2)+'<div class="stairs">↓ Tangga penghubung ↑</div>'+floor(1)}</div>
 <section class="description"><article id="place" aria-live="polite"><div class="tag">${level(i)} · ${category}</div><h2>${name}</h2>${desc}</article>
 <p>Mulai di Ruang A, lalu turun menuju Ruang B dan Ruang Sayap. Pustaka Selasar bisa dikunjungi setelahnya jika kamu berminat.</p>
 <small>Denah ilustrasi, tanpa skala. Garis putus-putus menunjukkan rute misi. Ikuti petunjuk di lokasi untuk akses teras luar, Taman Batu, dan musala.</small></section></div></div></div>`)
}
function selectPlace(j){
 document.querySelectorAll('[data-place]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.place===j)))
 const [name,category,desc]=places[j]
 $('place').innerHTML=`<div class="tag">${[6,7,8,9].includes(j)?'Area luar':'Lantai '+titik[j][0]} · ${category}</div><h2>${name}</h2>${desc}`
 $('place').scrollIntoView({block:'nearest'})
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
  const options=opts.map((v,k)=>`<label><input type="radio" name="q${j}" ${s.answers[i][j]===k?'checked':''} onchange="choose(${i},${j},${k})"><span>${String.fromCharCode(65+k)}. ${v}</span></label>`).join('')
  return `<fieldset ${done?'disabled':''}><legend><small class="kind">${j===0?'01 · Seni':'02 · Pengamatan umum'}</small>${q}</legend>${j===0?'<img class="example" src="'+D.foto+'" alt="Lukisan contoh Jejak Merah">':''}${options}
  <small id="feedback${j}">${done?'✓ Tepat':''}</small></fieldset>`
 }).join('')
 show(`<div class="grid"><section><div class="tag">Misi ${i+1} dari 3 · ${count()} stempel</div>
 <h1>${r.judul}</h1><b>${r.nama} · Lantai ${i===0?2:1}</b><p>Amati lukisan pada soal pertama dan ruangan di sekitarmu untuk soal kedua. Satu jawaban salah mengakhiri seluruh misi. Kumpulkan satu stempel di setiap ruang untuk membuka Kartu Refleksi.</p>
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
