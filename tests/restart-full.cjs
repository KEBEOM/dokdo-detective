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
 localStorage:{getItem(key){if(block)throw Error();return store[key]},setItem(key,val){if(block)throw Error();store[key]=val}},confirm(){return true}})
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
boot(root)
run("confirm=()=>{throw Error('native modal')}")
click('새로하기')
assert.equal(run('movie.id'),0)
assert(!G('decision').open)
run('moveFilm(1);start()')
const before=JSON.stringify(store)
click('새로하기')
assert(G('decision').open)
text('처음부터 시작','askAction')
run('finishDecision(false)')
assert(!G('decision').open)
assert.equal(before,JSON.stringify(store))
play('게임시작','이어하기')
assert.equal(run('movie.step'),1)
run('storagePanel();writeSlot(1);start()')
const manual=store['mukhae.slot.v1.1']
assert(manual)
click('새로하기')
run('finishDecision(true)')
assert.equal(run('movie.step'),0)
assert.equal(run('movie.id'),0)
reload()
assert.equal(run('movie.step'),0)
assert.equal(store['mukhae.slot.v1.1'],manual)
run('storagePanel();writeSlot(1)')
assert(G('decision').open);run('finishDecision(false)')
assert.equal(store['mukhae.slot.v1.1'],manual)
run('restoreSlot(1)');assert(G('decision').open)
run('finishDecision(false)');assert.equal(run('cursor.step'),0)
run('restoreSlot(1);finishDecision(true)');assert.equal(run('movie.step'),1)
run('moveFilm(1);storagePanel();writeSlot(1);finishDecision(true)')
assert.equal(run('slot(1).where.step'),2)
console.log('PASS new, previous, cancel, resume, restart, manual slots, reload, load, overwrite')
