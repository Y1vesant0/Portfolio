import fs from 'node:fs'
const data=JSON.parse(fs.readFileSync('projects.json','utf8'))
const html=fs.readFileSync('template.html','utf8').replace('/*DATA*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
const names=JSON.parse(html.match(/const shotList=(\[.*\])/)[1].replaceAll("'",'"'))
const mime={png:'png',jpeg:'jpeg',jpg:'jpeg',webp:'webp'}
const paths={},embedded={}
fs.mkdirSync('dist/assets',{recursive:true})
const norm=s=>s===null?null:s.normalize('NFC').toLowerCase()
for(const f of fs.readdirSync('assets')){
 const ext=f.split('.').pop().toLowerCase()
 if(!Object.hasOwn(mime,ext))continue
 const i=names.map(norm).indexOf(norm(f.slice(0,-ext.length-1)))
 if(i<0)continue
 if(paths[i])throw Error('Duplicate: '+f)
 const bytes=fs.readFileSync('assets/'+f)
 const path='assets/kinnex-'+i+'.'+ext
 fs.writeFileSync('dist/'+path,bytes)
 paths[i]=path
 embedded[i]='data:image/'+mime[ext]+';base64,'+bytes.toString('base64')
}
if(names.filter(Boolean).length!==Object.keys(paths).length)throw Error('Missing: '+names.filter((n,i)=>n&&!paths[i]))
// Slot 32 was the old Pace Lab composite. Also retire it from incremental builds.
if(names[32]===null)fs.rmSync('dist/assets/kinnex-32.png',{force:true})
function render(images){return html.replace('/*VISUALS*/{}',()=>JSON.stringify(images))}
fs.writeFileSync('dist/index.html',render(paths))
fs.writeFileSync('portfolio-v21.html',render(embedded))
console.log('Assets included:',names.filter(Boolean).length)

// Keep recordings external in both outputs; do not inflate the image-embedded HTML.
fs.mkdirSync('dist/assets/videos',{recursive:true})
for(const file of ['app.mp4','b2b.mp4','app.jpg','b2b.jpg','analysis-poc.mp4','analysis-poc.jpg'])fs.copyFileSync('assets/videos/'+file,'dist/assets/videos/'+file)
console.log('Product recordings included: 3')
