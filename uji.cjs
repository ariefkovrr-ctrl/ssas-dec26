const fs=require('fs'),assert=require('assert')
const els={},window={addEventListener(){},scrollTo(){}},document={querySelectorAll:()=>[],getElementById:id=>els[id]??={showModal(){this.open=true},close(){this.open=false},scrollIntoView(){},focus(){},addEventListener(k,f){this[k]=f}}},localStorage={getItem:k=>localStorage[k]||null,setItem:(k,v)=>localStorage[k]=v},confirm=()=>true
class ResizeObserver{observe(){}}
const code=['materi.js','titik.js','app.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')
for(const order of ['012','021','102','120','201','210']){
 for(let fail=0;fail<=3;fail++)for(let question=0;question<2;question++){
 eval(code+`
 $('reset').onclick();mapPage();assert($('page').innerHTML.includes('lantai-2.svg'));mapPage(0,true)
 const answers=[[1,1],[2,0],[2,1]]
 for(const [n,c] of [...order].entries()){
 const i=Number(c);mission(i);assert.equal(D.ruang[i].soal[1][1].length,4)
 assert($('page').innerHTML.includes('Pengamatan umum'))
 answers[i].forEach((k,j)=>choose(i,j,n===fail&&j===question?(k+1)%3:k))
 check()
 if(n===fail)break
 assert.equal(count(),n+1)
 }
 `)
 eval(code+`
 art();mapPage();mission()
 assert.equal(count(),fail)
 if(fail<3){check();mission(2);assert($('page').innerHTML.includes(failure));assert(!/<input|Periksa Jawaban|openCard/.test($('page').innerHTML))}
 else{$('openCard').click();assert($('page').innerHTML.includes('textarea'));story(3);reward()}
 `)
 }
}
console.log('48 PASS')
