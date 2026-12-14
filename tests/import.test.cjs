const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const html = fs.readFileSync('index.html','utf8')
const {parse} = vm.runInNewContext(html.split('<script>')[1].split('</script>')[0] + '\n;({parse})')
for (const [name,input] of Object.entries({
  pipe:'首都|東京',
  csv:'正解,問題,選択肢1,選択肢2\n2,"日本,首都",大阪,東京',
  tsv:'正解\t問題\n東京\t首都',
  lines:'問1：首都？\nA. 大阪\nB. 東京\n正解：B',
  json:'[{"question":"首都","answer":"東京"}]'
})) test(name,()=>{
  const rows=parse(input)
  assert.equal(rows.length,1)
  assert.equal(rows[0].a,'東京')
  assert.equal(rows[0].issue,'')
})
test('正解の不足と不一致',()=>{
  assert.ok(parse('問1：首都？')[0].issue)
  assert.ok(parse('首都|京都||大阪|東京')[0].issue)
})
test('HUB配布ファイルには編集用ファイルの案内を出す',()=>{
  assert.throws(()=>parse(fs.readFileSync('examples/qm-demo.json','utf8')),/編集には/)
})
test('単体配布時にもライセンスを保持する',()=>{
  assert.ok(html.includes(fs.readFileSync('LICENSE','utf8')))
})
