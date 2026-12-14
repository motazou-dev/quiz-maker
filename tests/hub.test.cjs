const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const code=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
const env={TextEncoder}
const {parse,makeHubPack}=vm.runInNewContext(code+'\n;({parse,makeHubPack})',env)
const build=s=>makeHubPack(parse(s),'qm-demo','算数の練習','Quiz Maker サンプル')
test('正解と出典をIDで対応させる',()=>{
  const {json,count,skipped}=build('記述|答\n問A|B||犬|猫')
  const pack=JSON.parse(json),item=pack.questions[0]
  assert.equal(count,1)
  assert.equal(skipped[0],'問1')
  assert.equal(item.answerId,'c2')
  assert.equal(pack.sources[item.sourceIds[0]].attribution,'Quiz Maker サンプル')
})
test('記述式だけ・重複・選択肢過多・不正解・文字数超過を拒否',()=>{
  for(const [s,msg] of [['記述|答',/選択式/],['X|犬||犬|猫\nX|猫||犬|猫',/問2.*重複/],
    ['X|犬||犬|猫|鳥|魚|虫|馬',/5個/],['X|犬||馬|猫',/正解/],
    ['問'.repeat(421)+'|犬||犬|猫',/420/],['X|犬||犬|'+'猫'.repeat(251),/250/],
    ['X|犬|'+'文'.repeat(801)+'|犬|猫',/800/]])assert.throws(()=>build(s),msg)
})
test('問題数とUTF-8バイト数の上限',()=>{
  const input=(n,h='')=>Array.from({length:n},(_,i)=>'質問'+i+'|犬|'+h+'|犬|猫').join('\n')
  assert.equal(build(input(200)).count,200)
  assert.throws(()=>build(input(201)),/200問/)
  assert.throws(()=>build(input(100,'文'.repeat(700))),/192 KiB/)
})
test('混在時は確認し、キャンセルではダウンロードしない',()=>{
  const values={src:'問A|B||犬|猫\n記述|答',packTitle:'練習',packSource:'',packLicense:''}
  const fields=Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}]))
  fields.hubStatus={}
  let saved
  Object.assign(env,{document:{getElementById:k=>fields[k]},crypto:require('node:crypto').webcrypto,
    confirm:()=>false,downloadFile:(...args)=>saved=args})
  env.exportHub()
  assert.match(fields.hubStatus.textContent,/キャンセル/)
  assert.equal(saved,undefined)
  env.confirm=()=>true
  env.exportHub()
  assert.equal(JSON.parse(saved[0]).questions.length,1)
  assert.equal(saved[1],JSON.parse(saved[0]).id+'.json')
  assert.equal(saved[2],'application/json')
})
test('配布用サンプルは実際の出力と一致する',()=>{
  const {json}=build(fs.readFileSync('examples/math.txt','utf8'))
  assert.equal(fs.readFileSync('examples/qm-demo.json','utf8'),json)
})
