'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const c=require('./core.js'),s=require('./songmo.cjs')
const d={...c.fromMD('# 山行\n\n天色将晚。\n\n![落日](mountain.jpg)\n\n## 山路\n\n风从松间过。'),cover:'mountain.jpg',format:'songmo/1'}
test('中文标点保留网址',()=>{
 assert.equal(c.clean('终南山  ·   冬至 ， 今天、  明天。卷五   /    影印本'),'终南山·冬至，今天、明天。卷五/影印本')
 assert.equal(c.clean('![相片](https://demo.example/a/b.jpg)'),'![相片](https://demo.example/a/b.jpg)')
})
test('从 Markdown 导入，定向替换，其他段落不改',()=>{
 assert.equal(d.title,'山行')
 assert.equal(s.patch(d,4,'新的一段。').md,d.md.replace('风从松间过。','新的一段。'))
 assert.throws(()=>s.patch(d,2,'换图'))
 assert.throws(()=>s.patch(d,33,'多余'))
})
test('内联样式与主题',()=>{
 for(let theme=0;theme<4;theme++){
  const result=c.body({...d,style:{theme}})
  assert.ok(result.includes(c.themes[theme][1]))
  assert.ok(result.includes('font-size'))
 }
})
test('不执行 HTML、脚本协议、样式注入或加载未批准图片',()=>{
 const bad={...d,md:'<script>alert(1)</script>\n[点我](javascript:alert)\n![图](https://example.com/a.png)',style:{size:'1;position:fixed',theme:'invalid'}}
 const html=c.body(bad)
 assert.doesNotMatch(html,/<script|<img|<a |position:fixed/)
 assert.ok(s.studio(bad).includes('\\u003cscript>'))
 assert.ok(s.render(d).includes('data:image/jpeg;base64,'))
})
test('未授权零请求，缺图与路径不会触发读取',async()=>{
 let calls=0
 const f=()=>{calls++;throw Error()}
 assert.equal((await s.draft(d,false,f)).network,false)
 await assert.rejects(s.draft({...d,md:'![相片](/local/file.jpg)'},true,f,'FAKE'))
 await assert.rejects(s.draft({...d,cover:''},true,f,'FAKE'))
 assert.equal(calls,0)
})
test('模拟微信接口只写一份草稿，正文使用转存后的图片',async()=>{
 const urls=[]
 async function mock(url,opts){
  const endpoint=new URL(url).pathname
  urls.push(endpoint)
  if(endpoint.endsWith('/draft/add')){
   const [a]=JSON.parse(opts.body).articles
   assert.equal(a.thumb_media_id,'fixture-cover')
   assert.ok(a.content.includes('https://example.com/posted.jpg'))
   return Response.json({media_id:'fixture-draft'})
  }
  return Response.json(endpoint.endsWith('uploadimg')?{url:'https://example.com/posted.jpg'}:{media_id:'fixture-cover'})
 }
 assert.equal((await s.draft(d,true,mock,'FAKE')).draft_media_id,'fixture-draft')
 assert.deepEqual(urls,['/cgi-bin/media/uploadimg','/cgi-bin/material/add_material','/cgi-bin/draft/add'])
})
test('平台报错立即停止，不回显密钥',async()=>{
 let n=0
 await assert.rejects(s.draft(d,true,async()=>{n++;return Response.json({errcode:40001,errmsg:'FAKE'})},'FAKE'),e=>!e.message.includes('FAKE')&&e.message.includes('40001'))
 assert.equal(n,1)
})

