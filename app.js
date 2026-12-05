const $=id=>document.getElementById(id), key='ssas-'+D.versi
const fresh=()=>({answers:[[],[],[]],done:[false,false,false],failed:null,room:0,note:''})
let s=fresh(), voice, paused=false
function warn(){ $('warning').textContent='Penyimpanan tidak tersedia. Progres hanya bertahan selama halaman terbuka.' }
try{s=JSON.parse(localStorage.getItem(key))||fresh()}catch{warn()}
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
window.addEventListener('storage',e=>{if(e.key===key){s=JSON.parse(e.newValue)||fresh();home()}})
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
 <div class="player"><b>Dengarkan audio</b>${D.audio?`<audio controls src="${D.audio}"></audio>`:'<button class="btn primary" id="play" onclick="speak()">▶ Putar narasi</button><small id="status">Narasi menggunakan suara perangkat.</small>'}</div>
 </section></div>`)
}
function tab(el,a){el.parentNode.querySelector('.active').classList.remove('active');el.classList.add('active');$('reading').hidden=a}
let line=0
function speak(){
 const synth=window.speechSynthesis
 if(!synth){$('status').textContent='Suara perangkat tidak tersedia. Silakan baca tab Teks.';return}
 if(voice){voice=null;synth.cancel();paused=true;$('play').textContent='▶ Lanjutkan';return}
 if(!paused)line=0
 paused=false
 function next(){
 const u=voice=new SpeechSynthesisUtterance(D.teks[line]);u.lang='id-ID'
 $('status').textContent='Bagian '+(line+1)+' dari '+D.teks.length
 $('play').textContent='Ⅱ Jeda'
 u.onend=()=>{if(voice!==u)return;if(++line<D.teks.length)next();else{voice=null;$('play').textContent='▶ Putar ulang'}}
 u.onerror=()=>{if(voice===u){voice=null;$('play').textContent='▶ Coba lagi';$('status').textContent='Periksa suara perangkat atau baca tab Teks.'}}
 synth.speak(u)
 }
 next()
}
const failure='Maaf, ada jawaban yang belum tepat. Misi berakhir di sini, tapi kamu masih bisa lanjut menjelajahi galeri.'
const complete=i=>D.ruang[i].soal.every((q,j)=>Number.isInteger(s.answers[i][j]))
function choose(i,j,k){
 if(s.failed!==null||s.done[i]||s.room!==i)return
 s.answers[i][j]=k;save()
 $('submit').disabled=!complete(i)
}
function mission(i=s.room){
 const ended=s.failed!==null
 if(ended)i=s.failed
 s.room=i;save()
 const r=D.ruang[i],done=s.done[i]
 show(`<div class="grid"><section><div class="tag">Misi ${i+1} dari 3 · ${count()} stempel</div><h1>${r.judul}</h1>
 <b>${r.nama}</b>
 ${ended?'':`<p>Petunjuk ada di Info Karya. Isi semua soal sebelum memeriksa. Satu jawaban salah mengakhiri seluruh misi.</p>
 <div class="row rooms">${D.ruang.map((v,j)=>`<button class="${i===j?'selected':''}" onclick="mission(${j})">${s.done[j]?'✓ ':''}${v.nama}</button>`).join('')}</div>`}</section>
 <section>${r.soal.map(([q,opts],j)=>`<fieldset ${ended||done?'disabled':''}><legend>${j+1}. ${q}</legend>${opts.map((v,k)=>`<label><input type="radio" name="q${j}" ${s.answers[i][j]===k?'checked':''} onchange="choose(${i},${j},${k})">${v}</label>`).join('')}</fieldset>`).join('')}
 <div class="feedback" id="msg" role="status">${ended?failure:done?'✓ Semua benar. Stempel '+(i+1)+' terkumpul.':''}</div>
 ${ended?'':done?(count()<3?btn('Lanjut ke misi berikutnya →','mission('+s.done.indexOf(false)+')'):''):`<button id="submit" class="btn" onclick="check()" ${complete(i)?'':'disabled'}>Periksa Jawaban</button>`}
 ${ended?'':btn('Buka Kartu Refleksi →','card()',true,count()!==3)}</section></div>`)
}
function check(){
 const i=s.room
 if(s.failed!==null||s.done[i]||!complete(i))return
 const wrong=D.ruang[i].soal.flatMap((q,j)=>s.answers[i][j]===q[2]?[]:[j+1])
 if(wrong.length)s.failed=i
 else s.done[i]=true
 mission(i);$('msg').scrollIntoView({block:'center'})
}
function card(){
 if(s.failed!==null||count()!==3)return mission()
 show(`<h1>Kartu Refleksi</h1><div class="tag">3 Misi selesai</div><div class="grid"><article class="card">
 <img src="${D.kartu}" alt="Detail karya"><h2>${D.refleksi}</h2><label for="note">Apa yang paling kamu ingat?</label>
 <textarea id="note" rows="3" maxlength="500" placeholder="Tulis kesanmu di sini…"></textarea><p class="print" id="copy"></p>
 <div class="row"><span class="stamp">1</span><span class="stamp">2</span><span class="stamp">3</span><small>3 dari 3 stempel</small></div><p>Kartu dengan tiga stempel ini bisa ditukar dengan voucher di Art Shop.</p></article>
 <section class="actions">${btn('Simpan Kartu','window.print()')}${btn('Buka Cerita →','story()',true)}<p class="hint">Pilih Simpan sebagai PDF pada menu cetak.</p></section></div>`,'mission()')
 $('copy').textContent=$('note').value=s.note
 $('note').oninput=e=>{$('copy').textContent=s.note=e.target.value;save()}
}
function story(i=0){
 if(s.failed!==null||count()!==3)return mission()
 const [place,name,words]=D.adegan[i]
 show(`<div class="tag">Drama penutup</div><h1>${D.drama}</h1>${D.video?`<video controls playsinline src="${D.video}"></video>${btn("Akhiri cerita →","reward()",true)}`:`<div class="grid"><img class="photo" src="${i===1||i===2?D.foto:D.sampul}" alt=""><section><small>${i+1} / ${D.adegan.length} · ${place}</small><p class="scene">“${words}”</p><b>— ${name}</b>${i+1<D.adegan.length?btn('Lanjut →','story('+(i+1)+')',true):btn('Akhiri cerita →','reward()',true)}</section></div>`}`,i?'story('+(i-1)+')':'card()')
}
function reward(){
 if(s.failed!==null||count()!==3)return mission()
 show(`<div class="tag">3 stempel · Cerita selesai</div><h1>Suvenir untukmu</h1>
 <div class="grid"><img class="photo" src="${D.sampul}" alt="Galeri"><section>
 <h2>Gantungan kunci & stiker</h2>
 <p>Jika ingin membaca atau melihat koleksi literatur seni, kamu bisa mampir ke <b>Pustaka Selasar</b>. Kunjungan ini opsional.</p>
 <p>Tunjukkan Kartu Refleksi dengan tiga stempel di <b>Cinderamata (Art Shop)</b> untuk mengambil gantungan kunci (keychain), stiker, dan voucher.</p>
 <p>Gunakan voucher di <b>Kopi Selasar</b>.</p>
 ${btn('Tampilkan kartu','card()',true)}${btn('Menu utama','home()')}</section></div>`,D.video?'story()':'story('+(D.adegan.length-1)+')')
}
home()
