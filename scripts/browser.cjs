const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

async function check(){
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH})
  try{
    for(const width of [360,1280]){
      const page=await browser.newPage({viewport:{width,height:800},offline:true})
      const errors=[]
      page.on('pageerror',err=>errors.push(err.message))
      page.setDefaultTimeout(5000)
      if(process.env.INLINE_TEST) await page.setContent(fs.readFileSync('index.html','utf8'))
      else await page.goto(pathToFileURL(path.resolve('index.html')).href)
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
      const button=name=>page.getByRole('button',{name,exact:true}).click()
      await button(width===360?'例題をスタート':'解いてみる')
      await page.locator('#sheet input[type=text]').fill('東京')
      await page.getByRole('radio',{name:'7'}).check()
      await button('採点する')
      assert.equal(await page.locator('#score').textContent(),'2問中 1問正解')
      await button('間違いだけ再挑戦')
      await page.getByRole('radio',{name:'12'}).check()
      await button('採点する')
      assert.equal(await page.locator('#score').textContent(),'1問中 1問正解')
      await button('編集に戻る')
      page.on('dialog',dialog=>dialog.accept())
      await page.locator('input[type=file]').setInputFiles('examples/math.txt')
      await page.locator('#preview').getByText(/3問を読み込み/).waitFor()
      await page.locator('#hub summary').click()
      const download=page.waitForEvent('download')
      await button('HUB用JSONを保存')
      const pack=JSON.parse(fs.readFileSync(await (await download).path(),'utf8'))
      assert.deepEqual(pack.questions.map(q=>q.choices.find(c=>c.id===q.answerId).text),['12','7','60分'])
      assert.equal(await page.locator('#seasonPrompt').inputValue(),fs.readFileSync('examples/seasons-prompt.txt','utf8').trimEnd())
      await button('この例を使う（4問）')
      assert.deepEqual(JSON.parse(await page.locator('#src').inputValue()),JSON.parse(fs.readFileSync('examples/seasons.json','utf8')))
      await button('解いてみる')
      for(const [i,answer] of ['春','なつ','秋','ふゆ'].entries()){
        await page.locator('#sheet article').nth(i).getByRole('radio',{name:answer,exact:true}).check()
      }
      await button('採点する')
      assert.equal(await page.locator('#score').textContent(),'4問中 4問正解')
      assert.deepEqual(errors,[])
      await page.close()
      console.log('OK',width)
    }
  }finally{await browser.close()}
}
check().catch(err=>{console.error(err);process.exitCode=1})
