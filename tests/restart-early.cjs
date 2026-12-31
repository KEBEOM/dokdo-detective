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
// 이전 버전의 2장 진행 기록을 재현한다.
store[k1]=JSON.stringify({begun:true,mail:true,cap:true})
store[k2]=JSON.stringify({room:1,intro:true,print:true})
const saved=JSON.stringify(store)
boot(root);click('게임시작');click('이어하기');text('1 / 3','log2');assert.equal(run('room2'),1);assert.equal(JSON.stringify(store),saved);route('도동항');text('나침반','goal')
console.log('PASS legacy save')
delete store[k1];delete store[k2];boot(root)
click('저작권 안내');text('저작권 및 출처');assert(!G('d').innerHTML.includes('학습 자료'));click('제목 화면');click('게임시작');text('해솔 선생님');run('moveFilm(1);moveFilm(1)');boot(root);click('게임시작');click('이어하기');text('이름표가 사라졌');click('이전');text('기념 카드');run('for(let i=0;movie&&i<40;i++)moveFilm(1)');click('건너뛰기');click('항구 둘러보기');run('fog()');G('foggy').onpointerdown({clientX:700,clientY:260,pointerId:1});text('발견','msg');run('arrival()');click('항구 둘러보기')
spot('몽이');text('우체통');click('항구로');spot('밧줄');click('항구로');spot('여객선');click('항구로');spot('우체통');click('항구로');spot('몽이');text('선장');click('항구로');spot('선장');click('항구로');run('look()');text('나침반 안에');click('나침반 살펴보기')
click('나침반 열기');text('80','msg');for(let n of ['한 자리','두 자리','7과 4']){click('힌트');text(n,'msg')}
click('오른쪽');click('오른쪽');click('나침반 열기');text('87.4');run('for(let safety=0;movie&&safety<80;safety++)moveFilm(1);if(movie)throw Error("cutscene stalled")');assert(!run("films[1].frames.some(x=>x[1].includes('선장'))"));click('항구로');spot('선장');text('저녁에 만나요');click('지도 보기');text('현재 위치');click('전망대');assert.equal(run('movie.id'),7);run('moveFilm(1)');boot(root);click('게임시작');click('이어하기');text('내 손을');run('for(let safety=0;movie&&safety<80;safety++)moveFilm(1);if(movie)throw Error("cutscene stalled")');assert(run('atHill()'));run('meetSora()');click('필름 크게 보기');text('촬영 기록');click('편지와 비교하기');run('storagePanel();writeSlot(3);finishDecision(true);go2(-1);restoreSlot(3);finishDecision(true)');assert(run('atHill()&&s.viewed'));run('travelMap()');click('도동항');assert(!run('atHill()'));run('travelMap()');click('전망대');assert(run('atHill()'));run('inspectFilm()');click('편지와 비교하기');click('힌트');text('한 번','msg');click('나침반:');click('두 말 비교하기');text('반대','msg');click('나침반:');click('편지:');click('사진:');click('두 말 비교하기');click('선장이 편지');text('글쓴이','msg');click('편지에 쓴');run('for(let i=0;movie&&i<40;i++)moveFilm(1)');text('박물관 서랍')
click('박물관으로');click('연합국');click('태정관');click('칙령');click('서랍 열기');text('순서','msg');click('힌트');text('1945','msg');click('처음부터 다시');click('태정관');click('칙령');click('연합국');click('서랍 열기');run('for(let i=0;movie&&i<40;i++)moveFilm(1)');click('탐정 수첩 보기');for(let v of ['내 이름이 열 번','여러 바위섬','87.4','편지의 말은 틀렸다'])text(v)
click('항구로');spot('몽이');click('제2장으로');click('건너뛰기')
console.log('PASS chapter 1')
for(let j of [2,3,4,0,1,4]){run('travelMap();travel('+j+')');assert(run(j===0?'cursor.chapter===1':'cursor.chapter===2&&room2==='+String(j-1)))};pin('작업 일지');text('종이가 끼어');click('돌아가기');route('마을 골목');pin('고동철');text('문틈');click('돌아가기');pin('인쇄소 문');click('수첩에 적기');click('수첩 보기');text('주문서');click('의심되는 사람');text('아직 만나 보지');assert(!G('d').textContent.includes('소매'));click('돌아가기');run('notes2()');click('몽이에게');text('소라');click('돌아가기')
route('전망대');pin('나소라');click('돌아가기');pin('사진 확대기');G('val2').textContent='5';click('또렷해졌어!');text('흐려','err2');run('(function(){'+G('d').innerHTML.match(/oninput="([^"]+)"/)[1]+'}).call({value:"17"})');click('또렷해졌어!');click('<b>가</b>');text('자국이 여기엔','err2');click('<b>나</b>');text('자리가 달라','err2');assert(!run('q.photo'));click('<b>다</b>');assert(run('q.photo'));click('돌아가기')
route('독도 박물관');pin('윤해솔');click('모형 살펴보기');click('받침 열기');text('해솔','err2');G('m20').selectedIndex=2;G('m21').selectedIndex=1;click('받침 열기');text('두 개만','err2');assert(!run('q.rocks'));click('해솔 선생님께');click('모형 살펴보기');G('m20').selectedIndex=2;G('m21').selectedIndex=1;G('rock2').checked=true;click('받침 열기');click('돌아가기')
route('자료실');pin('박물관 직원');click('돌아가기');pin('인쇄기');click('돌아가기');pin('작업 일지');text('가져간 사람');click('박물관 직원');assert.equal(run('q.guess'),2);click('주문서');click('소라의 사진');click('두 단서 비교하기');text('자국','err2');click('인쇄판');click('두 단서 비교하기');click('<b>가</b>');text('같은 방향','err2');click('<b>다</b>');text('어느 쪽','err2');click('<b>나</b>');click('따라 쓰며');text('주문서','err2');click('잘 찍히는지 시험');run('for(let i=0;movie&&i<40;i++)moveFilm(1)');text('상자에서 들린 목소리');text('지켜 준 거였다');click('돌아가기')
run('notes2()');for(let v of ['주문서','인쇄판','소라의 사진'])text(v);click('결말 보기');click('건너뛰기');click('건너뛰기');text('제2장 해결')
boot(root);click('게임시작');click('이어하기');text('사건 해결','log2')
run('storagePanel()');click('저장하기');text('기록 1에 저장');run('writeSlot(2);finishDecision(true);writeSlot(3);finishDecision(true)');click('제목 화면');click('새로하기');run('finishDecision(true)');text('해솔 선생님');assert(!run('q.done'));boot(root);click('게임시작');click('불러오기');run('restoreSlot(2);finishDecision(true)');text('사건 해결','log2');assert(run('q.done&&s.extra&&slot(1)&&slot(2)&&slot(3)')!==null)
run('start()');click('게임시작');click('장면 다시보기');let keep=JSON.stringify(store);for(let j=0;j<8;j++)run('film('+j+',0,true);for(let safety=0;movie&&safety<80;safety++)moveFilm(1);if(movie)throw Error("cutscene stalled")');assert.equal(JSON.stringify(store),keep);console.log('PASS midstory reload, manual 1,2,3, reset, load, replay immutable')
console.log('PASS chapter 2');assert.equal(portraits.size,6)
boot(root,true);run('go2(1);fallbackHarbor()');text('차단','status');text('차단','status2');assert(G('view2').innerHTML.includes('<svg'));assert(G('photo').hidden);console.log("PASS fallback, saves blocked, all portraits, total dialogs",steps)

