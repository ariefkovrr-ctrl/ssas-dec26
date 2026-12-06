const fs=require('fs'),assert=require('assert')
const els={},window={addEventListener(){},scrollTo(){}},document={querySelectorAll:()=>[],getElementById:id=>els[id]??={showModal(){this.open=true},close(){this.open=false},scrollIntoView(){},focus(){},addEventListener(k,f){this[k]=f}}},localStorage={getItem:k=>localStorage[k],setItem:(k,v)=>localStorage[k]=v},confirm=()=>true
class ResizeObserver{observe(){}}
const code=['materi.js','titik.js','app.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')
for(const order of ['012','021','102','120','201','210']){
 eval(code+`
 $('reset').onclick()
 for(const [n,c] of [...order].entries()){
  const i=Number(c)
  mission(i);choose(i,0,D.ruang[i].soal[0][2]);check();assert.equal(count(),n)
  choose(i,1,1);check();assert.equal(count(),n)
  assert($('msg').textContent.includes('nomor 2'))
  s=restore(JSON.parse(localStorage[key]));mapPage();art();mission()
  assert(correct(i,0));assert.equal(s.room,i)
  choose(i,1,0);check();check();assert.equal(count(),n+1)
 }
 assert($('page').innerHTML.includes('id="openCard"'))
 $('openCard').click();assert($('page').innerHTML.includes('<textarea'))
 $('note').oninput({target:{value:'Merah'}});story(3);reward()
 `)
 eval(code+`
 mission();$('openCard').click();assert.equal($('note').value,'Merah')
 $('reset').onclick();assert.equal(count(),0)
 `)
}
eval(code+`
s=restore({answers:[[1,0],[2,1],[]],failed:1,done:[true,false,false],room:1})
mission();choose(1,1,0);check();assert.equal(count(),2)
`)
console.log('PASS: 6 urutan, koreksi, pemulihan, tombol kartu, reset.')
