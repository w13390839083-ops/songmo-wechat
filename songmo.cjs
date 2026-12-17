#!/usr/bin/env node
// Songmo · no external packages. Node 20+.
'use strict'
const fs=require('node:fs'),path=require('node:path'), C=require('./core.js')
const asset=name=>fs.readFileSync(path.join(__dirname,name))
const text=name=>asset(name).toString('utf8')
const sample=()=> 'data:image/jpeg;base64,'+asset('mountain.jpg').toString('base64')
const fail=s=>{throw Error(s)}
function parse(input){
 if(fs.statSync(input).size>32e6)fail('文件超过 32 MB')
 const data=fs.readFileSync(input,'utf8').replace(/^\uFEFF/,'')
 let p=/\.json$/i.test(input)?JSON.parse(data):{...C.fromMD(data),format:'songmo/1'}
 if(!p||p.format!=='songmo/1'||typeof p.title!=='string'||typeof p.md!=='string')fail('需要 Markdown 或松墨工程 JSON')
 const images=Object.create(null)
 for(const [k,value] of Object.entries(p.images||{})){
  if(/^local:[\w.-]+$/.test(k)&&C.imageOK(value)&&value.startsWith('data:'))images[k]=value
 }
 return {format:'songmo/1',title:p.title,md:p.md,author:String(p.author||''),cover:typeof p.cover==='string'?p.cover:'',style:C.normalized(p.style),images}
}
function write(output,data){
 fs.writeFileSync(output,data,{flag:'wx',mode:0o600});console.log(output)
}
function studio(d){
 const inline=s=>s.replace(/<\/script/gi,'<\\/script')
 const img=sample()
 let file=text('index.html')
 .replace('href="mark.svg"','href="data:image/svg+xml;base64,'+asset('mark.svg').toString('base64')+'"')
 .replace('<link rel="stylesheet" href="studio.css">',()=>'<style>'+text('studio.css')+'</style>')
 const boot='globalThis.SONGMO_IMPORT='+JSON.stringify(d||null).replace(/</g,'\\u003c')+';\n'
 return file.replace(/<script src="core.js">.*<\/script>/,()=>'<script>'+boot+'globalThis.SONGMO_MOUNTAIN="'+img+'";</script>\n'+['core.js','ui.js','studio.js'].map(name=>'<script>'+inline(text(name))+'</script>').join('\n'))
}
function render(p){
 let content=C.body(p,{resolve:k=>k==='mountain.jpg'?sample():p.images[k]||k})
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+C.esc(p.title)+'</title><article style="max-width:680px;margin:40px auto;padding:0 18px"><h1>'+C.esc(p.title)+'</h1><p>'+C.esc(p.author)+'</p>'+content+'</article></html>'
}
function art(p,k){
 let u=k==='mountain.jpg'?sample():p.images[k]
 if(!u||!/^data:image\/(jpeg|png);base64,/.test(u))fail('请在松墨中导入本地图片并设置封面。不能自动读取路径或远程图片。')
 let bytes=Buffer.from(u.split(',')[1],'base64')
 const jpg=bytes.subarray(0,3).toString('hex')==='ffd8ff',png=bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a'
 if(!jpg&&!png)fail('图片格式无效')
 return {bytes,ext:jpg?'jpg':'png',type:jpg?'image/jpeg':'image/png'}
}
function plan(d){
 if(!d.md.trim()||!d.title.trim()||[...d.title].length>64)fail('请检查标题和正文，标题应在 1–64 字之间')
 if(!d.cover)fail('请先在封面设计里点击设为封面，再导出工程')
 const keys=[...new Set(C.lines(d.md).filter(l=>l.kind==='img').map(l=>l.src))]
 const cover=art(d,d.cover),pics=keys.map(k=>art(d,k))
 const report={title:d.title,author:d.author,bodyImages:keys.length,coverBytes:cover.bytes.length,checks:C.issues(d)}
 return {report,keys,cover,pics}
}
async function draft(d,confirm,request=globalThis.fetch,access=process.env.WECHAT_ACCESS_TOKEN){
 const {report,keys,cover,pics}=plan(d)
 if(!confirm)return {...report,network:false}
 if(!access)fail('仅在本机设置 WECHAT_ACCESS_TOKEN，不要粘贴到对话或网页')
 async function post(route,data){
  const form=data instanceof FormData
  const endpoint='https://api.weixin.qq.com/cgi-bin/'+route+(route.includes('?')?'&':'?')+'access_token='+encodeURIComponent(access)
  let r,j
  try{
   r=await request(endpoint,{method:'POST',redirect:'error',signal:AbortSignal.timeout(30000),
    headers:form?{}:{'Content-Type':'application/json; charset=utf-8'},body:form?data:JSON.stringify(data)})
   j=await r.json()
  }catch{fail('微信接口未返回可确认的结果，请先核查素材库和草稿箱，再决定是否重试')}
  if(!r.ok||j.errcode)fail('微信接口失败 '+route.split('?')[0]+'，错误码 '+Number(j.errcode||r.status)+'。已传素材可能保留，请核对后再试。')
  return j
 }
 const upload=(route,img)=>{
  let f=new FormData();f.set('media',new Blob([img.bytes],{type:img.type}),'songmo.'+img.ext)
  return post(route,f)
 }
 const urls=new Map()
 for(let i=0;i<keys.length;i++){
  const reply=await upload('media/uploadimg',pics[i])
  const u=String(reply.url||'').replace(/^http:/,'https:')
  if(!C.imageOK(u)||!/^https:\/\//.test(u))fail('正文配图未返回有效地址')
  urls.set(keys[i],u)
 }
 const {media_id:thumb}=await upload('material/add_material?type=image',cover)
 if(!thumb)fail('未收到封面素材编号')
 const content=C.body(d,{remote:true,resolve:k=>urls.get(k)})
 const {media_id:id}=await post('draft/add',{articles:[{title:d.title,author:d.author,content,thumb_media_id:thumb,need_open_comment:0,only_fans_can_comment:0}]})
 if(!id)fail('未收到草稿编号，请核对后台再操作')
 return {draft_media_id:id,bodyImages:keys.length}
}
function patch(d,num,s){
 if(!Number.isInteger(num)||num<1||!s.trim()||/[\r\n]/.test(s))fail('需要有效的段落号和一行修改稿')
 let count=0,found=false
 const md=d.md.replace(/[^\r\n]+/g,line=>{
  if(!line.trim()||++count!==num)return line
  if(/^!\[|^---/.test(line.trim()))fail('不能用文字覆盖图片或分隔线')
  found=true;return s
 })
 if(!found)fail('没有这个段落')
 return {...d,md}
}
async function main(args){
 const [cmd,file,out,...rest]=args
 if(cmd==='offline')return write(file||'songmo.html',studio())
 if(!file||!['check','edit','render','clean','pack','patch','draft','list'].includes(cmd)){
  console.log('node songmo.cjs offline [editor.html]\nnode songmo.cjs check|list INPUT\nnode songmo.cjs render|edit INPUT OUTPUT.html\nnode songmo.cjs pack|clean INPUT OUTPUT.json\nnode songmo.cjs patch INPUT OUTPUT.json N "替换后的整行"\nnode songmo.cjs draft PROJECT.json [--confirm-draft]')
  if(cmd&&cmd!=='--help')process.exitCode=1
  return
 }
 const d=parse(file)
 if(cmd==='draft'){
  if((out&&out!=='--confirm-draft')||rest.length)fail('默认只检查，写入必须单独指定 --confirm-draft')
  return console.log(JSON.stringify(await draft(d,out==='--confirm-draft'),null,2))
 }
 if(cmd==='check')return console.log(JSON.stringify(C.issues(d).map(({i,s})=>({paragraph:i+1,detail:s})),null,2))
 if(cmd==='list')return C.lines(d.md).forEach((l,i)=>console.log(i+1,l.kind,l.txt))
 if(!out)fail('需要新文件名，不覆盖旧稿')
 if(cmd==='edit'||cmd==='render')return write(out,cmd==='edit'?studio(d):render(d))
 if(cmd==='clean'){d.md=C.clean(d.md);d.title=C.clean(d.title)}
 const result=cmd==='patch'?patch(d,Number(rest[0]),rest[1]||''):d
 return write(out,JSON.stringify(result,null,2))
}
module.exports={parse,patch,plan,render,studio,draft}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e.code==='EEXIST'?'输出文件已存在，请换一个文件名':e.message);process.exitCode=1})

