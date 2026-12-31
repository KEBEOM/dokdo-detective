const fs=require('fs'), vm=require('vm'), assert=require('assert/strict')
const k1='mukhae.dodong.v1',k2='mukhae.islet17',store={},root=process.argv[2]||require('path').resolve(__dirname,'..')
let run,G,dom,context,steps=0,portraits=new Set()
function boot(dir,block=false){
 dom={}
 function node(id){
  let cl=new Set()
  return {id,html:'',text:'',children:[],dataset:{},style:{},classList:{remove(...args){args.forEach(x=>cl.delete(x))},add(c){cl.add(c)},toggle(c,b=!cl.has(c)){if(b)cl.add(c);else cl.delete(c);return b},contains(c){return cl.has(c)}},
   get innerHTML(){return this.html},set innerHTML(h){
    this.text='';this.html=h
    for(let match of h.matchAll(/\bid=["']?([\w-]+)/g))dom[match[1]]=node(match[1])
    if(id==='d'){
      steps++
      assert((h.match(/class="portrait2"/g)||[]).length<=1,'multiple portraits')
      for(const m of h.matchAll(/onclick="([^"]+)"/g)) new vm.Script(m[1])
      for(const m of h.matchAll(/expandPortrait\(this,(\d)\)/g))portraits.add(m[1])
      
    }
    this.children=Array.from(h.matchAll(/<button\b/g),()=>node('btn'))
   },
   set textContent(s){this.text=s;this.html=''},get textContent(){return this.text||this.html.replace(/<[^>]+>/g,'')},
   showModal(){this.open=true},close(){this.open=false},focus(){},setAttribute(){},addEventListener(){},querySelector(){return node('sub')},
   getContext(){return {fillRect(){},createRadialGradient(){return {addColorStop(){}}}}},
   getBoundingClientRect(){return {left:0,top:0,width:800,height:450}},hasPointerCapture(){return true},setPointerCapture(){},
   insertAdjacentHTML(pos,x){this.html+=x},replaceChildren(){this.html='';this.children=[]},
   append(n){this.children.push(n)},contains(n){return this.children.includes(n)},remove(){}
  }
 }
 const src=fs.readFileSync(dir+'/index.html','utf-8')
 G=id=>dom[id]
 for(const m of src.split('<script>')[0].matchAll(/\bid=["']?([\w-]+)/g))dom[m[1]]=node(m[1])
 context=vm.createContext({document:{getElementById:G,createElement:node,querySelector(){return node('main')},querySelectorAll(){return []}},
 Image:class{constructor(){Object.assign(this,node('image'))}set src(url){if(fs.existsSync(dir+'/'+url)&&!block)this.onload?.();else this.onerror?.()}},
 localStorage:{getItem(key){if(block)throw Error();return store[key]},setItem(key,val){if(block)throw Error();store[key]=val}},confirm(){throw Error('native modal')}})
 run=s=>vm.runInContext(s,context)
 run(src.split('<script>')[1].split('</script>')[0])
}
// 나눠 보기 화면에서는 찾는 글이나 버튼이 나올 때까지 다음 쪽으로 넘긴다.
const leafTo=t=>{if(G('d').innerHTML.includes('leafCount'))run('turnPage(-9)');while(!G('d').innerHTML.replace(/<[^>]+>/g,'').includes(t)&&G('d').innerHTML.includes('turnPage(1)'))run('turnPage(1)')}
const text=(t,id='d')=>{if(id==='d')leafTo(t);return textNow(t,id)}
const textNow=(t,id='d')=>assert((id==='d'&&run('typeof movie!=="undefined"&&!!movie')?G('words').textContent:G(id).textContent).includes(t),t+' missing on '+G(id).textContent)
function click(t,id='d'){
 if(id==='d')leafTo(t)
 if(t==='이전'&&run('typeof movie!=="undefined"&&!!movie'))return run('moveFilm(-1)')
 if(t==='건너뛰기'&&run('typeof movie!=="undefined"&&!!movie'))return run('leaveFilm()')
 const b=Array.from(G(id).innerHTML.matchAll(/<button\b[^>]*onclick="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)).find(m=>m[2].includes(t))
 if(!b)throw Error(t+' missing in '+G(id).innerHTML)
 run(b[1])
}
function spot(t){G('map').children.find(n=>n.textContent===t).onclick()}
function pin(t){click(t,'view2')}
function route(t){click(t,'routes2')}
const play=(...arr)=>arr.forEach(t=>click(t))
const finish=id=>{assert.equal(run('movie?.id'),id);run('for(let i=0;movie&&i<30;i++)moveFilm(1);if(movie)throw Error("failed")')}
const reload=()=>{boot(root);play('게임시작','이어하기')}
const inspect=()=>{assert(!G('late').hidden);run('investigate()')}
store[k2]=JSON.stringify({room:3,intro:true,print:true,photo:true,rocks:true,done:true})
boot(root);play('게임시작','보관 상자 살피기');run('moveFilm(1);moveFilm(1)');reload();assert.equal(run('movie.step'),2);finish(8)
inspect();play('힌트','가운데','오른쪽');reload();play('종이 귀퉁이','유리판 뒤집기','울릉도');text('우산봉','answerLate');play('독도','돌아가기')
run('storagePanel();writeSlot(1);finishDecision(true);fresh();finishDecision(true);restoreSlot(1);finishDecision(true)');inspect();assert.equal(run('more.z.done.length'),1)
play('울릉도','오른쪽 · 동쪽','필름 꺼내기');finish(9);play('여기서 쉬기');reload();inspect();play('마을 골목');inspect();play('전망대');finish(10)
console.log('PASS 3, old save, step, reload, hint, wrong, manual, travel')
inspect();play('좌우 뒤집기','맨 위 글씨');reload();play('도장');text('소라가 알려 줬다');assert(!G('d').textContent.includes('봉투'));play('지도에서 선장 찾기','도동항');finish(11)
inspect();text('전시 지도');play('접힌 가운데','87.4 km');text('87.4','answerLate');reload();play('절대 보이지','범인');text('주문서','answerLate');reload();play('그림','나의 고백');text('사진 속','answerLate');play('거짓말을 찾아라')
play('인쇄판');text('선장님과','answerLate');play('닻 도장');reload();play('인쇄판','직원의 일지');text('놀이란다');play('순서대로')
play('전화했다');text('소라의 사진','answerLate');play('힌트','힌트','찍어 말렸다','갖다 놓았다');reload();assert.equal(run('more.z.tl'),2);play('떼어 옮겼다','빈자리에 붙었다','전화했다');text('도둑은 처음부터 없었다');play('몽이의 친구는');text('연습 종이')
play('박물관으로 가기','독도 박물관');finish(12)
console.log('PASS 4 skipped first, two clue photos, note, evidence')
inspect();play('이 사진에 강치가 없다','사람들이 너무 많이','한 마리도 남지','도윤이의 상상','연습 종이 펼치기')
play('●●●');text('더 작은','answerLate');play('sequence(0)'.replace(/.*/,'</em>1</span>'),'</em>4</span>','</em>8</span>','상자에서 찾은','2번 칸','1번 칸','빛판 켜기','내가 그린 몽이','종이에 남은 강치');finish(13);play('독도 박물관','박물관에 더');inspect();play('독도 박물관','전시실로');finish(14)
console.log('PASS 5 matched, sequence, lightbox, museum')
inspect();play('독도와 울릉도의 옛 이름','독도를 지키려고','강치가 사라진','직접 풀어','지도 앞으로','북서쪽');text('오른쪽','answerLate');play('남동쪽','돌아가기');run('storagePanel();writeSlot(3);finishDecision(true);slotReturn()')
for(let e of [0,1]){
 if(e)run('restoreSlot(3);finishDecision(true)')
 inspect();play(e?'두 강치를':'첫 번째 강치만','이 그림으로');run('moveFilm(1)');reload();assert.equal(run('movie.step'),1);finish(15+e)
 const check=()=>{text('전시 카드');text(e?'같은 목도리':'첫 번째 강치');assert(!G('d').textContent.includes('처음 의심한'));assert.equal(run('more.ending'),e)}
 check();let orig=JSON.stringify(store);play('다른 전시 보기');finish(16-e);check();assert.equal(JSON.stringify(store),orig)
 play('장면 다시보기','목소리를 따라');finish(8);play('돌아가기');check();assert.equal(JSON.stringify(store),orig)
 reload();check()
 console.log('PASS 6, choice',e,'epilogue reload, replay, ending saved')
}
run("lateNotes();start();fresh();finishDecision(true)");assert.equal(run('more.begun'),false);assert(run('slot(3).more.n===14'))
console.log('ALL OK',steps)
run("go2(-1);enter2(0)");text('도동 인쇄소');assert(!run("films[3].available()"))
run("leaveFilm();q.done=true;save2();film(5,1)");reload();assert(run('movie.id===5&&movie.step===1'))
run("leaveFilm();moveFilm(1)");reload();assert(run("movie.id===6&&movie.step===1"));run('leaveFilm()');text('보관 상자 살피기')
store["mukhae.slot.v1.1"]=JSON.stringify({version:1,first:{},second:{done:true,intro:true,room:3},where:{chapter:2},at:1111111})
run("restoreSlot(3);finishDecision(true);restoreSlot(1);finishDecision(true)");assert(run('more.n===0&&!more.begun&&q.done'))
console.log('PASS old manual compatibility, skipped drawer script, 2nd chapter finale mid-scene')
run("more=readMore({begun:true,n:1,loc:4,seen:[8],z:{done:[2],flip:true,pick:0}});investigate()")
reload();text('우산');play('독도');text('무릉');reload();text('남은 섬');play('울릉도');text('사진이 나왔다');play('필름 꺼내기');assert.equal(run('movie.id'),9)
// 수정 전 저장: 쪽지를 이미 펼친 기록, 설명까지 들은 기록, 이름 수를 세던 기록이 막히지 않아야 한다.
for(const [n,z,want] of [[5,{open:true},'두 개 나왔다'],[6,{done:[0,1,2]},'놀이란다'],[6,{done:[0,1,2],explained:true},'먼저 일어난'],[6,{done:[0,1,2],explained:true,count:true},'이름은 열 개']]){
 store['mukhae.more.v1']=JSON.stringify({begun:true,n,loc:0,seen:[8,9,10,11],ending:null,z,h:0})
 store['mukhae.where.v1']=JSON.stringify({chapter:4,place:0,task:n,work:true});reload();text(want)
}
// 모든 컷씬은 도입 화면으로 시작하고, 중간부터 이어 볼 때는 바로 장면이 나온다.
assert.equal(run('openings.length'),run('films.length'))
for(let i=0;i<17;i++){run('movie=null;d.classList.remove("story");film('+i+',0,true)');assert.equal(G('opening').hidden,false);assert(G('openingWhen').textContent.startsWith('10월'));run('moveFilm(1)');assert.equal(G('opening').hidden,true)}
run('movie=null;d.classList.remove("story");film(0,3,true)');assert.notEqual(G('opening').hidden,false)
assert(run('films[0].frames.some(f=>String(f[2]).includes("세상에 하나뿐"))'))
assert(run('films.every(f=>f.frames.every(c=>c.length===7&&(!c[6]||typeof sfx[c[6]]==="function")))'))
// 같은 원화를 같은 구도로 연달아 보여 주는 컷이 없어야 한다.
for(let i=0;i<17;i++)assert.equal(run(`films[${i}].frames.findIndex((f,k,a)=>k&&f[0]===a[k-1][0]&&JSON.stringify(f[5])===JSON.stringify(a[k-1][5]))`),-1,'repeated picture in film '+i)
// 전화하는 대사에는 함께 있는 그림을 쓰지 않는다.
assert(run('films.every(f=>f.frames.every(c=>!c[1].includes("전화")||[1,2,6,13].includes(c[0])))'))
assert(run('films.every(f=>f.frames.every(c=>!c[5].prop||props[c[5].prop]))'))
// 장 이름은 장마다 한 번만 나온다.
let parts=[];for(let i=0;i<16;i++){run('movie=null;d.classList.remove("story");film('+i+',0,true)');if(G('openingPart').textContent)parts.push(G('openingPart').textContent)}
assert.deepEqual(parts,['프롤로그','제2장','제3장','제4장','제5장','제6장','에필로그'])
console.log('PASS openings')
// 도장 강치에게 목도리가 있는 인쇄기 컷은 쓰지 않는다. 직원의 의심 기록은 옛 저장에 없어도 된다.
assert(run('films.every(f=>f.frames.every(x=>x[0]!==9))'));assert.equal(run('artURL(26)'),'assets/archive.webp')
console.log('PASS older chapter 4 saves')
console.log('PASS previous chapter 3 puzzle with Dongdo first and two reloads')
