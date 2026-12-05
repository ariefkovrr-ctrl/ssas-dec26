const fs=require('fs'),assert=require('assert')
const els={},window={addEventListener(){},scrollTo(){}},document={querySelectorAll:()=>[],getElementById:id=>els[id]??={showModal(){this.open=true},close(){this.open=false},scrollIntoView(){}}},localStorage={getItem:k=>localStorage[k],setItem:(k,v)=>localStorage[k]=v},confirm=()=>true
class ResizeObserver{observe(){}}
const code=['materi.js','titik.js','app.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')
for(let n=0;n<3;n++){
 eval(code+`
 $('reset').onclick()
 for(let i=0;i<=n;i++){
 mission(i);check();assert.equal(s.failed,null)
 D.ruang[i].soal.forEach((q,j)=>choose(i,j,i===n&&j===1?1:q[2]))
 check();check()
 }
 assert.equal(count(),n);assert.equal(s.failed,n)
 `)
 eval(code+`
 mapPage(1,true);art();mission((n+1)%3);choose(n,1,0);check();card();story();reward()
 assert.equal(s.room,n);assert.equal(s.answers[n][1],1)
 assert($('page').innerHTML.includes(failure));assert(!$('page').innerHTML.includes('Periksa Jawaban'))
 `)
}
eval(code+`
$('reset').onclick();assert.deepEqual(s,fresh())
for(const i of [2,0,1]){
 mission(i);D.ruang[i].soal.forEach((q,j)=>choose(i,j,q[2]))
 mapPage(5);assert.equal(s.room,i);art();mission();check();check()
}
assert.equal(count(),3);card();assert($('page').innerHTML.includes('voucher di Art Shop'))
$('note').oninput({target:{value:'Merah'}})
story(3);assert($('page').innerHTML.includes('reward()'))
reward();assert($('page').innerHTML.includes('keychain'));card();assert.equal($('note').value,'Merah')
$('reset').onclick();assert.deepEqual(s,fresh())
`)
console.log('PASS')
