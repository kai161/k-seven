import {chromium} from "playwright"
import {languages} from "../locale.js"
import assert from "node:assert/strict"
import fs from "node:fs"
for(const lang of languages)for(const id of ['wall','bund']){
const body=fs.readFileSync('dist/'+lang+'/'+id+'/index.html','utf8')
assert(body.includes('data-tour="'+id+'"')&&body.includes('data-tour-mode="video"'),lang)
}
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage({viewport:{width:375,height:812},hasTouch:true})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(12000)
for(const id of ['wall','bund'])for(const hash of ['tour','aerial']){
await p.goto('http://127.0.0.1:4173/zh/'+id+'/#'+hash)
if(hash==='tour'){
await p.waitForSelector('.tour-sphere canvas')
await p.waitForSelector('.tour-start',{state:'hidden'})
}else await p.waitForFunction(()=>document.querySelector('.tour-stage video').currentTime>0.15)
assert(await p.locator('.tour-stage').evaluate(el=>el.getBoundingClientRect().top<innerHeight/2))
console.log(id,hash,'OK')
await p.goto('about:blank')
}
assert.deepEqual(errors,[])
}finally{await browser.close()}
