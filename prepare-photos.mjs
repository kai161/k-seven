// Optional asset preparation. Production builds only use the committed WebP files.
import fs from 'node:fs'
import sharp from 'sharp'
import {places} from './data.js'
const meta=JSON.parse(fs.readFileSync('photography.json'))
const dir='public/photos/places'
fs.mkdirSync(dir,{recursive:true})
fs.mkdirSync('sources',{recursive:true})
const sizes=[420,760,1400]
for(const [slug] of places){
 const {url}=meta[slug]
 const id=url.match(/-(\d+)\/$/)[1]
 const file='sources/shot-'+id+'.jpg'
 if(!fs.existsSync(file)){
   const res=await fetch('https://images.pexels.com/photos/'+id+'/pexels-photo-'+id+'.jpeg?auto=compress&cs=tinysrgb&w=1400')
   if(!res.ok)throw Error(slug+' '+res.status)
   fs.writeFileSync(file,new Uint8Array(await res.arrayBuffer()))
 }
 const img=sharp(file)
 const {width,height}=await img.metadata()
 if(width!==1400)throw Error('Check original width: '+slug)
 Object.assign(meta[slug],{width,height})
 await Promise.all(sizes.map(w=>img.clone().resize({width:w}).webp({quality:w===420?76:81}).toFile(dir+'/'+slug+'-'+w+'.webp')))
}
fs.writeFileSync('photography.json',JSON.stringify(meta,null,2)+'\n')
