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
for(let n=0;n<3;n++){
 eval(code+`
 $('reset').onclick()
 for(let i=0;i<=n;i++){
 mission(i);choose(i,0,D.ruang[i].soal[0][2]);choose(i,1,i===n?1:0);check()
 }
 assert.equal(s.failed,n);assert.equal(count(),n)
 `)
 eval(code+`
 mapPage();art();mission((n+1)%3);choose(n,1,0);check();card();story()
 assert.equal(s.answers[n][1],1);assert.equal(count(),n)
 assert($('page').innerHTML.includes(failure))
 assert(!/Periksa Jawaban|<input|openCard|Lanjut ke ruang/.test($('page').innerHTML))
 $('reset').onclick();assert.equal(s.failed,null)
 `)
}
console.log('PASS')
