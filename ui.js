/* Local icons, no external fonts or tracking requests. */
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const paths={
 pen:'M14 4l6 6M5 14 17 2l5 5L10 19l-7 2zM13 21h8',
 books:'M3 4h4v16H3zM10 4h3v16h-3zM15 5l3-1 4 15-3 1z',
 photo:'M3 3h18v18H3zM3 17l5-5 4 4 4-6 5 6M10 8a1.5 1.5 0 1 0-3 0 1.5 1.5 0 1 0 3 0',
 hermes:'M3 4v8h5v8M21 4v8h-5v8M7 6l5 5 5-5M12 11v10M3 8h5m8 0h5',
 help:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3M12 17v.3',
 plus:'M4 12h16M12 4v16',import:'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6',download:'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',
 history:'M3 5v5h5m-5 0a9 9 0 1 1 2 8m7-11v5l3 2',down:'M5 9l7 7 7-7',copy:'M8 8h13v13H8zM4 16H3V3h13v1',
 undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8',quote:'M3 6h7v7q0 5-6 6l3-6H3zM14 6h7v7q0 5-6 6l3-6h-4z',
 list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',link:'M11 6l2-2a5 5 0 1 1 7 7l-3 3q-4 4-8 0M13 18l-2 2a5 5 0 1 1-7-7l3-3q4-4 8 0',
 hr:'M3 12h18',code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',user:'M16 7a4 4 0 1 0-8 0 4 4 0 1 0 8 0M4 21v-2q1-5 8-5t8 5v2',
 feather:'M3 21 15 9M6 18v-5l9-10a5 5 0 0 1 6 6l-4 5h-4l2 2-3 2z',
 phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 19h2',desktop:'M2 3h20v14H2zM12 17v4M8 21h8',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z',signal:'M3 19v-3M8 19v-7m5 7V8m5 11V4',wifi:'M2 8q10-9 20 0M5 12q7-6 14 0M9 16q3-3 6 0m-3 3v1',
 battery:'M2 6h18v12H2zM22 10v4M5 9h12v6H5zM5 12h12',
 back:'M15 4l-8 8 8 8',dots:'M4 12h.5m7 0h.5m7 0h.5',
 palette:'M13 2a10 10 0 1 0 0 20c4 0 0-5 3-6 8 0 8-12-3-14zM7 9h.5m4-3h.5m5 3h.5M6 14h.5',
 check:'M6 4H4v18h16V4h-2M8 2h8v4H8zM8 13l3 3 5-6',reset:'M4 5v6h6M4 11a8 8 0 1 1 2 7',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
 tidy:'M4 5h16M4 11h10M4 17h4m4-1 3 3 6-7',close:'M5 5l14 14M19 5 5 19',left:'M3 4h18M3 10h12M3 16h18M3 21h12',center:'M3 4h18M6 10h12M3 16h18M6 21h12',justify:'M3 4h18M3 10h18M3 16h18M3 21h18',
 saved:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M7 12l3 3 7-7',
 github:'M9 21.5v-4q-5 1-6-3M15 21.5v-3q0-2-1-2.5c5-.5 7-2.5 7-6a6 6 0 0 0-1.7-4.1Q20 3.5 19 2q-2 0-4 1.5a13 13 0 0 0-6 0Q7 2 5 2q-1 1.5-.3 3.9A6 6 0 0 0 3 10q0 5 7 6-1 1-1 2'
}
function icon(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(n==='signal'||n==='dots'?3.6:1.75)+'"><path d="'+paths[n]+'"/></svg>'}
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const E=Songmo.esc, C=Songmo
const uid=()=>globalThis.crypto?.randomUUID?.()||String(Date.now())+Math.random()
const repo='https://github.com/w13390839083-ops/songmo-wechat'
const install='hermes skills install w13390839083-ops/songmo-wechat/'
const starter="# 为什么要闭黑关？\n\n![雪落终南，松间初日](mountain.jpg)\n\n等电梯的十几秒里，你有没有掏出过手机，划了两下，又放回口袋？\n\n没有消息要等，也没想好要看什么。手已经伸出去了。\n\n> 如果那一刻，手边什么都没有呢？\n\n## 静坐时，为什么还要关灯？\n\n在家静坐，最容易让人睁开眼睛的，或许是一句很轻的自问。\n\n“几点了？”\n\n瞥一眼墙上的钟，心里有了数，眼睛又闭上了。\n\n闭黑关，是在一间完全遮光的房间里，独自生活一段时间。照常吃饭、洗漱、睡觉。醒着的时候，可以静坐，也可以安静地歇一会儿。\n\n在这里，睁开眼睛，还是黑的。\n\n钟看不见了。想看钟的那份急切，倒是渐渐看清了。再听一听，心里还有下半句。\n\n**“我都坐了这么久，怎么还没静下来？”**\n\n原来，那个平日里催自己快一点的人，一路跟到了山里。连安静这件事，也催。\n\n## 门里一个人，门外有人\n\n第一次听说闭黑关，你也许会问：“万一我害怕了，谁能听见？”\n\n在终南山的关中栖心，床头和卫浴间都有呼叫铃。护关老师每天送餐时会问候你。门从里面就能打开，想提前出关，也可以随时告诉老师。\n\n知道自己可以离开，才谈得上选择留下。\n\n## 回到那十几秒\n\n下山以后，照旧有消息要回，有事情要忙，电梯也照旧要等。\n\n也许有一天，手伸进口袋，指尖碰到了手机。你忽然觉察到，自己只是有点儿着急。\n\n电梯还没来。手机留在了口袋里。\n\n那十几秒，终于是自己的了。\n\n---\n\n**终南山·关中栖心**\n\n在黑暗中，遇见真正的自己。\n\n[了解闭黑关](https://www.biheiguan.com.cn/index.html)"
const retreatV1=starter.replace('[了解闭黑关](https://www.biheiguan.com.cn/index.html)','[查看关中栖心的关房与护关安排](https://www.biheiguan.com.cn/space.html)')
const previousStarter='# 冬至，山中有一盏灯\n\n![雪落终南，松间初日](mountain.jpg)\n\n冬至那天，山里四点多就暗了。走到最后一道弯，隔着几株松树，远远看见窗子里亮着一盏灯。\n\n我以为自己来得最早。推门进去，水已经开了。\n\n## 一壶水的工夫\n\n主人把两只杯子烫过，给我倒了茶。他没有问我一路上冷不冷，只把靠炉子的那把椅子往外拉了拉。\n\n> 风从门缝里进来，茶面上那点光，一圈一圈地晃。\n\n我把手放在杯子上。上山前还想着，见了面有好些事要说。这时候，竟一件也想不起来了。\n\n## 一天里，最慢的那几分钟\n\n山下的朋友发来一张照片，案板上排满了饺子。最边上一只有点歪。我一眼就认出来，那是他女儿包的。\n\n我回了他一张窗子的照片。隔了一会儿，他问，窗外那片白是雪，还是云？\n\n我站起身去看。玻璃上有一层薄薄的雾，用袖子擦开，才发现雪已经落到了窗台上。\n\n---\n\n下山时，我又回头看了一眼。灯还亮着，比来时小了许多。'
function create(md=''){
 return {...C.fromMD(md),id:uid(),when:Date.now(),created:Date.now(),cover:'',versions:[]}
}
function seed(){return {...create(starter),author:'关中栖心',cover:'mountain.jpg'}}
function matchesExample(d,text,author){
 if(!d||d.author!==author)return false
 const sample=C.fromMD(text)
 return d.title===sample.title&&d.md===sample.md
}
function pristinePreviousExample(d){
 return (matchesExample(d,previousStarter,'松墨编辑部')||matchesExample(d,retreatV1,'关中栖心'))&&d.cover==='mountain.jpg'&&
  !d.versions?.length&&!Object.keys(d.images||{}).length&&
  Object.keys(C.defaults).every(k=>d.style?.[k]===C.defaults[k])
}
const modal=$('#modal'),inside=$('#inside')
function show(name,html,init){
 $('#dialogTitle').textContent=name;inside.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 init?.()
}
const closeModal=()=>modal.close()
const note=s=>'<p class="note">'+E(s)+'</p>'
const btn=(id,s,cl='frame')=>'<button class="'+cl+'" data-do="'+id+'">'+s+'</button>'
const actions=(...x)=>'<div class="actions">'+x.join('')+'</div>'
const row=(id,title,desc='')=>btn(id,'<b>'+E(title)+'</b><small>'+E(desc)+'</small>','row')
let toastId
function flash(msg){
 const t=$('#toast')
 if(modal.open)modal.append(t);else document.body.append(t)
 t.textContent=msg;t.hidden=false;clearTimeout(toastId);toastId=setTimeout(()=>t.hidden=true,3150)
}
modal.addEventListener('close',()=>{document.body.append($('#toast'));inside.textContent=''})
function download(s,file,type='text/plain;charset=utf-8'){
 const link=document.createElement('a')
 link.download=file.replace(/[\\/:*?"<>|]/g,'-')
 link.href=URL.createObjectURL(s instanceof Blob?s:new Blob([s],{type}))
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
const date=(x)=>new Date(x).toLocaleDateString('zh-CN',{month:'long',day:'numeric'})
const stamp=x=>new Date(x).toLocaleString('zh-CN',{hour12:false})
function readImage(file){
 return new Promise((ok,bad)=>{
  if(!file||!/^image\/(png|jpeg|webp)$/i.test(file.type)||file.size>15e6)return bad(Error('请选择 15 MB 以下的 JPG、PNG 或 WebP'))
  const im=new Image();let url=URL.createObjectURL(file)
  im.onload=()=>{
   URL.revokeObjectURL(url)
   const scale=Math.min(1,1800/Math.max(im.width,im.height))
   const c=document.createElement('canvas')
   c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale))
   const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)
   ctx.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.88))
  }
  im.onerror=()=>{URL.revokeObjectURL(url);bad(Error('图片无法打开'))};im.src=url
 })
}
function safeName(d){return d.title.trim().slice(0,52)||'未命名稿件'}
function writing(s){return C.lines(s).filter(l=>l.kind!=='img'&&l.kind!=='hr').map(l=>C.plain(l.txt))}
function wordCount(s){return writing(s).join('').replace(/\s/g,'').length}

