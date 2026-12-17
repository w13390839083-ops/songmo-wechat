'use strict'
let doc,db,remote=false,mode=false,dark=false,undo=[],redo=[],recorded=0,pending,focusID,editorSel,coverPic,coverRatio=2.35,sampleData=''
const title=$('#title'),author=$('#author'),rich=$('#rich'),source=$('#source')
const saved=$('#saved'),reading=$('#reading')
const setSaved=(s,yes=false)=>saved.innerHTML=(yes?icon('saved'):'')+E(s)
const storeDB=(kind,key)=>{
 return new Promise((resolve,reject)=>{
  if(!db){reject(Error('此浏览器未开放本地存储，请导出工程文件'));return}
  const tx=db.transaction('drafts',kind==='put'?'readwrite':'readonly')
  const req=tx.objectStore('drafts')[kind](key)
  tx.oncomplete=()=>resolve(req.result)
  tx.onabort=tx.onerror=()=>reject(Error('本机保存失败，请及时导出工程文件'))
 })
}
async function persist(){
 clearTimeout(pending)
 const d=doc
 try{
  await storeDB('put',d)
  try{localStorage.setItem('songmo-current',d.id)}catch{}
  if(d===doc)setSaved('已保存到本机',true)
 }catch(e){setSaved('暂未保存，请导出工程');return false}
 return true
}
function snapshot(){
 let {title,md,author,cover,style}=doc
 return {title,md,author,cover,style:{...style},when:Date.now()}
}
function checkpoint(force=true){
 if(force||Date.now()-recorded>1050){
  if(!undo.length||JSON.stringify({...undo.at(-1),when:0})!==JSON.stringify({...snapshot(),when:0}))undo.push(snapshot())
  if(undo.length>90)undo.shift()
  redo=[];recorded=Date.now()
 }
}
function pin(){
 if(doc.title||doc.md){
  doc.versions.unshift(snapshot())
  doc.versions=doc.versions.slice(0,18)
 }
}
function moveHistory(back){
 const from=back?undo:redo
 if(!from.length)return
 ;(back?redo:undo).push(snapshot());Object.assign(doc,from.pop());recorded=0;renderAll();edited()
}
function edited(){
 doc.when=Date.now()
 setSaved('正在保存…')
 clearTimeout(pending);pending=setTimeout(persist,320)
 preview()
}
function fit(el){el.style.height='auto';el.style.height=el.scrollHeight+'px'}
function imageSource(x){if(x==='mountain.jpg'&&globalThis.SONGMO_MOUNTAIN)return globalThis.SONGMO_MOUNTAIN;let s=doc.images[x]||x;return C.imageOK(s)&&(remote||!s.startsWith('https:'))?s:''}
function markup(md){
 return C.lines(md).map(({kind,txt,src,mark})=>{
  let z=C.inline(txt,'#215d4b')
  if(kind==='img'){
   const u=imageSource(src)
   return '<figure contenteditable="false" data-id="'+E(src)+'" title="点击修改图注或替换图片">'+(u?'<img alt="'+E(txt)+'" src="'+E(u)+'">':'<p class="note">点击处理未加载的图片</p>')+'<figcaption>'+E(txt)+'</figcaption></figure>'
  }
  if(kind==='hr')return '<hr>'
  if(kind==='h2')return '<h2>'+z+'</h2>'
  if(kind==='quote')return '<blockquote>'+z+'</blockquote>'
  return '<p>'+(kind==='li'?E(mark)+' ':'')+z+'</p>'
 }).join('')
}
function nodeToMD(el){
 if(el.nodeType===3)return el.nodeValue.replace(/\u00a0/g,' ')
 if(el.nodeType!==1)return ''
 const t=el.tagName
 if(t==='FIGURE')return '\n!['+(el.querySelector('figcaption')?.textContent||'')+']('+el.dataset.id+')\n'
 if(t==='HR')return '\n---\n'
 if(t==='BR')return '\n'
 const inner=Array.from(el.childNodes,nodeToMD).join('')
 if(!inner)return ''
 switch(t){
  case 'P':case 'DIV':return '\n'+inner+'\n'
  case 'H2':return '\n## '+inner.trim()+'\n'
  case 'BLOCKQUOTE':return '\n> '+inner.trim()+'\n'
  case 'B':case 'STRONG':return '**'+inner+'**'
  case 'SPAN':return el.style.fontWeight==='bold'||Number(el.style.fontWeight)>=600?'**'+inner+'**':inner
  case 'S':return '~~'+inner+'~~'
  case 'A':return '['+inner+']('+el.getAttribute('href')+')'
  default:return inner
 }
}
function readEditor(){return mode?source.value:Array.from(rich.childNodes,nodeToMD).join('').split('\n').filter(x=>x.trim()).join('\n\n')}
function editor(){
 rich.hidden=mode;source.hidden=!mode
 if(mode){source.value=doc.md;fit(source)}else{rich.innerHTML=markup(doc.md)}
 editorSel=null
 $('[data-do=mode]').classList.toggle('chosen',mode)
}
function preview(){
 const n=wordCount(doc.md)
 $('#stat').textContent=n+' 字　·　约 '+Math.max(1,Math.ceil(n/350))+' 分钟阅读'
 const last=reading.scrollTop
 const byline=matchesExample(doc,starter,'关中栖心')?
  '<a href="https://www.biheiguan.com.cn/index.html" target="_blank" rel="noopener noreferrer" title="访问关中栖心官网" style="color:inherit;text-decoration:none">关中栖心</a>':
  E(doc.author||'公众号名称')
 $('#result').innerHTML='<div class="headline">'+E(doc.title||'未命名稿件')+'</div><div class="meta"><span>'+byline+'</span>'+E(date(doc.created))+'</div>'+C.body(doc,{dark,remote})
 reading.scrollTop=last
 const issues=C.issues(doc)
 $('#number').textContent=issues.length||''
 $('#checks').innerHTML='<h3>发布前校对</h3>'+note(issues.length?'发现 '+issues.length+' 处可复核的内容。点击定位到原段。':'常规检查通过。请再核实人名、引文、图片授权和数据来源。')+issues.map(x=>row('locate:'+x.i,x.s,x.i<0?'标题与正文':'第 '+(x.i+1)+' 段 · '+C.lines(doc.md)[x.i].txt.slice(0,26))).join('')+btn('clean','整理中文标点','light')+btn('rewrite','分段改稿','light')+note('用本机规则检查文字、标点、重复段、图片和需核实的表述。结果仅供编辑参考。')
 $('[data-do=undo]').disabled=!undo.length;$('[data-do=redo]').disabled=!redo.length
}
function controls(){
 const p=doc.style
 $('#themes').innerHTML=C.themes.map(([name,color,bg],i)=>'<button data-do="theme:'+i+'" aria-pressed="'+(p.theme===i)+'" class="theme '+(p.theme===i?'active':'')+'"><span class="scheme" style="--color:'+color+';--hue:'+bg+'"><b style="font-family:'+E(C.fonts[[0,2,1,1][i]])+'">字 Aa</b><em></em><em></em></span>'+name+'</button>').join('')
 $('#font').value=p.font;$('#indent').checked=p.indent
 $('#align').innerHTML=['left','center','justify'].map((k,i)=>'<button title="'+['左对齐','居中','两端对齐'][i]+'" aria-label="'+['左对齐','居中','两端对齐'][i]+'" data-do="align:'+k+'" class="'+(p.align===k?'chosen':'')+'">'+icon(k)+'</button>').join('')
 $$('.sliders input').forEach(el=>{el.value=p[el.id];sliderLabel(el)})
}
function sliderLabel(el){el.style.setProperty('--pct',100*(+el.value-el.min)/(el.max-el.min)+'%');el.nextElementSibling.textContent=el.value+(el.id==='lh'?'':' px')}
function renderAll(){
 title.value=doc.title;fit(title);author.value=doc.author
 $('#date').textContent=new Date(doc.created).toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'})
 editor();controls();preview()
}
function pane(name){
 $('main').classList.remove('focus');$('main').dataset.active=name
 $$('[data-pane]').forEach(b=>b.classList.toggle('sel',b.dataset.pane===name))
 requestAnimationFrame(()=>{fit(title);if(mode)fit(source)})
}
async function openDoc(d){
 if(doc&&!await persist()&&doc.md){
  if(!confirm('本页内容尚未保存。确定离开当前稿件吗？'))return
 }
 closeModal();undo=[];redo=[];recorded=0;remote=false;doc=d;mode=false;pane('edit')
 renderAll();reading.scrollTop=0;$('#paper').scrollTop=0
 await persist()
}
function change(md){
 checkpoint();doc.md=md;editor();edited()
}
function transformStyle(k,v){
 checkpoint();doc.style=C.normalized({...doc.style,[k]:v});controls();edited()
}
function range(){
 const s=window.getSelection()
 if(s.rangeCount&&rich.contains(s.anchorNode)&&rich.contains(s.focusNode))return s.getRangeAt(0).cloneRange()
 if(editorSel&&rich.contains(editorSel.startContainer))return editorSel.cloneRange()
 const r=document.createRange();r.selectNodeContents(rich);r.collapse(false);return r
}
function chooseRange(r){
 rich.focus();const s=getSelection();s.removeAllRanges();s.addRange(r);editorSel=r.cloneRange()
}
function selectedIndex(){
 if(mode)return Math.max(0,C.lines(source.value.slice(0,source.selectionStart)).length-1)
 let el=range().startContainer
 while(el&&el.parentNode!==rich)el=el.parentNode
 return Math.max(0,[...rich.children].indexOf(el))
}
function locate(i){
 closeModal();pane('edit')
 if(i<0){title.focus();return}
 if(mode){
  let a=[...source.value.matchAll(/^[^\n]*\S[^\n]*$/gm)][i]
  if(a){source.focus();source.setSelectionRange(a.index,a.index+a[0].length)}
 }else{
  let el=rich.children[i]
  if(el){let r=document.createRange();r.selectNodeContents(el);chooseRange(r);el.scrollIntoView({block:'center'})}
 }
}
function insert(value,block=false){
 closeModal()
 if(mode){
  const t=block?'\n\n'+value+'\n\n':value
  checkpoint();source.setRangeText(t,source.selectionStart,source.selectionEnd,'end');source.focus();fit(source);doc.md=source.value;edited();return
 }
 if(block){
  const a=doc.md.split('\n').filter(x=>x.trim());a.splice(selectedIndex()+1,0,value);change(a.join('\n\n'));return
 }
 const r=range()
 checkpoint();r.deleteContents()
 const sp=document.createElement('span');sp.innerHTML=C.inline(value,'#215d4b')
 r.insertNode(sp);r.setStartAfter(sp);r.collapse(true);chooseRange(r);doc.md=readEditor();edited()
}
function prefix(mark){
 const i=selectedIndex(),a=doc.md.split('\n').filter(x=>x.trim())
 let row=a[i]||''
 if(/^!\[|^---/.test(row)){a.splice(i+1,0,mark+'新段落');change(a.join('\n\n'));locate(i+1);return}
 a[i]=(mark&&row.startsWith(mark)?'':mark)+(row.replace(/^(?:#{1,4}|>|[-*+]|\d+\.)\s+/,'')||'请输入文字')
 change(a.join('\n\n'));locate(i)
}
function richText(){return mode?source.value.slice(source.selectionStart,source.selectionEnd):range().toString()}
function linkDialog(){
 const text=richText()
 show('插入链接','<label>文字<input id="label" value="'+E(text)+'"></label><label>网址<input id="url" placeholder="https://"></label>'+actions(btn('close','取消'),btn('linkok','插入','green')))
}
async function library(){
 await persist()
 let all=(await storeDB('getAll')).sort((a,b)=>b.when-a.when)
 show('稿件库','<input id="search" aria-label="搜索稿件" placeholder="搜索标题或正文"><div id="items"></div>'+actions(btn('versions','当前稿历史'),btn('sample','新建示例'),btn('new','新建稿件','green')),()=>{
  const filter=()=>{let q=$('#search').value.trim();$('#items').innerHTML=all.filter(x=>(x.title+x.md).includes(q)).map(x=>row('open:'+x.id,safeName(x)+(doc.id===x.id?' · 当前稿件':''),stamp(x.when)+' · '+wordCount(x.md)+' 字')).join('')||note('没有匹配的稿件')}
  $('#search').oninput=filter;filter()
 })
}
function versions(){
 show('历史版本',note('保存当前稿作为校样，或将旧版本恢复成一篇独立稿件。')+btn('pin','保存当前版本','light')+doc.versions.map((x,i)=>row('restore:'+i,stamp(x.when),safeName(x)+' · '+wordCount(x.md)+' 字')).join(''))
}
function rewrite(i=selectedIndex()){
 let list=doc.md.split('\n').filter(l=>l.trim()),valid=list.map((s,j)=>[j,s]).filter(([j,s])=>!/^!\[|^---/.test(s))
 if(!valid.length){flash('请先写下正文');return}
 if(!valid.some(([j])=>j===i))i=valid[0][0]
 show('分段改稿','<label>选择段落<div class="select"><select id="paragraph">'+valid.map(([j,s])=>'<option '+(i===j?'selected':'')+' value="'+j+'">第 '+(j+1)+' 段 · '+E(s.slice(0,22))+'</option>').join('')+'</select>'+icon('down')+'</div></label><h3>原文</h3>'+note(list[i])+'<label>修改稿<textarea id="after">'+E(list[i])+'</textarea></label>'+note('可直接修改，或复制这段文字的改稿要求给 Hermes，再把结果粘回来。')+actions(btn('prompt','复制改稿要求'),btn('apply','仅替换本段','green')),()=>{
  $('#paragraph').onchange=e=>rewrite(+e.target.value)
  $('[data-do=prompt]').onclick=()=>copyText('请只改写下面这段公众号文字。保留作者语气、事实、引文和 Markdown 标记，删掉套话，不补充未经核实的信息。只返回修改稿。\n\n'+list[i])
  $('[data-do=apply]').onclick=()=>{if(!$('#after').value.trim())return flash('修改稿不能为空');pin();list[i]=$('#after').value.trim();change(list.join('\n\n'));locate(i);flash('已替换本段，原稿保留在历史版本中')}
 })
}
function picture(i){
 let l=C.lines(doc.md)[i],src=imageSource(l.src)
 show('正文配图',(src?'<img src="'+E(src)+'" alt="">':'')+'<label>图注<input id="caption" value="'+E(l.txt)+'"></label>'+(!src&&/^https:/.test(l.src)?note('加载外部图片会向图片所在网站发起请求。')+btn('remote','允许本篇加载外部图片','light'):'')+actions(btn('removePic','移除'),btn('replacePic','替换图片'),btn('savePic','保存图注','green')),()=>{
  const save=(s,cap)=>{let a=doc.md.split('\n').filter(x=>x.trim());a.splice(i,1,...(s?['!['+cap.replace(/\]/g,'）')+']('+s+')']:[]));change(a.join('\n\n'));closeModal()}
  $('[data-do=savePic]').onclick=()=>save(l.src,$('#caption').value)
  $('[data-do=removePic]').onclick=()=>save(null)
  $('[data-do=replacePic]').onclick=()=>pickImage(x=>save(x,$('#caption').value))
 })
}
function pickImage(done){
 const el=$('#image');el.value=''
 el.onchange=async()=>{try{if(!el.files[0])return;let data=await readImage(el.files[0]);let key='local:'+uid();doc.images[key]=data;done(key)}catch(e){flash(e.message)}}
 el.click()
}
function cover(){
 const pics=C.lines(doc.md).filter(l=>l.kind==='img'&&imageSource(l.src)&&!l.src.startsWith('https')).map(l=>l.src)
 coverPic=doc.cover||pics[0]||'mountain.jpg';coverRatio=2.35
 show('封面设计','<canvas id="poster" aria-label="封面预览"></canvas><label>封面题字<input id="caption" placeholder="留空可导出原图裁切" maxlength="34" value="'+E([...doc.title].slice(0,32).join(''))+'"></label><div class="actions">'+btn('wide','横版 2.35∶1','light')+btn('square','方形 1∶1')+'</div>'+note('居中裁切。请在微信后台单独上传封面。')+actions(btn('chooseCover','本地图片'),btn('saveCover','设为封面'),btn('download','下载 JPG','green')),()=>{
  $('#caption').oninput=drawCover
  const a=$('[data-do=wide]'),b=$('[data-do=square]')
  const ratio=r=>{coverRatio=r;a.className=r===1?'frame':'green';b.className=r===1?'green':'frame';drawCover()}
  a.onclick=()=>ratio(2.35);b.onclick=()=>ratio(1);ratio(2.35)
 })
}
function drawCover(){
 const canvas=$('#poster');const im=new Image()
 im.onload=()=>{
  if(!$('#caption')||!canvas.isConnected)return
  const w=canvas.width=coverRatio===1?1080:1880,h=canvas.height=coverRatio===1?1080:800
  const ctx=canvas.getContext('2d'),k=Math.max(w/im.width,h/im.height)
  ctx.drawImage(im,(w-k*im.width)/2,(h-k*im.height)/2,im.width*k,im.height*k)
  const text=$('#caption').value.trim();if(!text)return
  const g=ctx.createLinearGradient(0,h*.27,0,h);g.addColorStop(0,'#071e1700');g.addColorStop(1,'#061c19db')
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.fillStyle='white'
  const chars=Array.from(text),n=coverRatio===1?11:17,size=coverRatio===1?78:94
  const num=Math.ceil(chars.length/n)
  ctx.font='bold '+size+'px '+C.fonts[doc.style.font]
  for(let i=0;i<num;i++)ctx.fillText(chars.slice(i*n,(i+1)*n).join(''),w*.07,h*.86-(num-1-i)*size*1.23,w*.86)
 }
 im.onerror=()=>flash('封面图片不可用，请重新选择');im.src=imageSource(coverPic)
}
function coverData(){return $('#poster').toDataURL('image/jpeg',.93)}

function exportDoc(){
 return {format:'songmo/1',...snapshot(),images:Object.fromEntries(Object.entries(doc.images).filter(([k,v])=>doc.md.includes('('+k+')')||k===doc.cover))}
}
function parseProject(d){
 if(!d||d.format!=='songmo/1'||typeof d.md!=='string'||typeof d.title!=='string')throw Error('请选择松墨导出的工程文件')
 const z=create();z.md=d.md;z.title=d.title;z.author=String(d.author||'');z.style=C.normalized(d.style)
 for(let [k,v] of Object.entries(d.images||{}))if(/^local:[\w.-]+$/.test(k)&&C.imageOK(v)&&v.startsWith('data:'))z.images[k]=v
 if(typeof d.cover==='string'&&(d.cover==='mountain.jpg'||z.images[d.cover]?.startsWith?.('data:')))z.cover=d.cover
 return z
}
async function importDoc(file){
 if(!file)return
 if(file.size>32e6)throw Error('请选择小于 32 MB 的文件')
 const text=(await file.text()).replace(/^\uFEFF/,'')
 let d=file.name.endsWith('.json')?parseProject(JSON.parse(text)):create(text)
 if(!d.title)d.title=file.name.replace(/\.[^.]+$/,'')
 if(C.lines(d.md).length>3500)throw Error('稿件超过 3500 段，请分篇导入')
 await openDoc(d);flash('已导入为新稿件')
}
function htmlText(){
 return C.body(doc,{remote:true,resolve:k=>k==='mountain.jpg'?sampleData:doc.images[k]||k})
}
async function copyText(text){
 try{await navigator.clipboard.writeText(text);flash('已复制')}
 catch{show('手动复制','<textarea readonly>'+E(text)+'</textarea>',()=>inside.querySelector('textarea').select())}
}
async function copy(){
 if(!doc.md.trim())return flash('请先写下正文')
 if(!remote&&C.lines(doc.md).some(x=>x.kind==='img'&&/^https:/.test(x.src)))return flash('请先点击外链图片，选择加载或替换')
 const html=htmlText()
 if(html.includes('〔图片待载入'))return flash('仍有图片待载入，请先替换或移除')
 const temp=document.createElement('div');temp.innerHTML=html
 const text=Array.from(temp.firstChild.children).map(n=>n.textContent).join('\n\n')
 let success=false
 try{
  await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([text],{type:'text/plain'})})]);success=true
 }catch{
  function oncopy(e){e.clipboardData.setData('text/html',html);e.clipboardData.setData('text/plain',text);e.preventDefault()}
  document.addEventListener('copy',oncopy)
  try{success=document.execCommand('copy')}finally{document.removeEventListener('copy',oncopy)}
 }
 if(!success){
  show('选择并复制正文',note('浏览器拒绝了自动复制，请用系统复制命令。')+'<div id="manual"></div>',()=>{
   $('#manual').innerHTML=C.body(doc,{remote})
   const r=document.createRange();r.selectNodeContents($('#manual'));getSelection().removeAllRanges();getSelection().addRange(r)
  });return
 }
 pin();persist()
 show('正文已复制',note('在公众号后台新建图文，粘贴到正文区。题目和封面需分开填写。')+note(doc.title)+(C.lines(doc.md).some(l=>l.kind==='img')?note('请在后台预览配图。若粘贴后缺图，可从这里下载本地配图并补传。')+C.lines(doc.md).filter(x=>x.kind==='img'&&imageSource(x.src)&&!x.src.startsWith('https:')).map((x,i)=>btn('getimg:'+i,icon('download')+E(x.txt||'配图 '+(i+1)),'subtle')).join(''):'')+actions(btn('copyTitle','复制标题'),btn('close','完成','green')))
}
function downloadPic(i){
 let l=C.lines(doc.md).filter(x=>x.kind==='img'&&imageSource(x.src)&&!x.src.startsWith('https:'))[i]
 const a=document.createElement('a');a.download='插图-'+(i+1)+'.jpg';a.href=imageSource(l.src);a.click()
}
function exportMenu(){
 show('导出稿件',row('project','松墨工程 · JSON','包含排版、图片和封面，可重新导入或交给 Hermes')+row('html','完整文章 · HTML','可离线阅读，文字与本地图片打包到同一个文件')+row('markdown','写作原稿 · Markdown','用于继续写作，本地配图请同时保存工程文件')+row('plain','纯文本 · TXT','保留标题和段落，去掉样式')+row('cover','制作封面 · JPG','横版和方形两种比例')+row('versions','历史版本','保留标记，随时回到旧稿'))
}
function hermes(){
 show('接入 Hermes Agent',note('在安装了 Hermes 的电脑上运行下面的命令。先审阅仓库内容，再按安装提示确认。')+'<code>'+E(install)+'</code>'+btn('copyCmd','复制安装命令','light')+note('从这里导出松墨工程，交给 Hermes 并告诉它要改的段落。改好后导入新工程，原稿仍保存在稿件库。')+'<code>用松墨只润色第 3 段，保留事实和语气。给我原文对照和一份新的松墨工程，不推送。</code>'+note('网页版不会读取电脑上的 Hermes 或公众号凭据。微信草稿写入仅在本机命令行明确确认后执行。')+actions('<a class="frame" href="'+repo+'" target="_blank" rel="noopener">查看开源说明</a>',btn('project','导出工程','green')))
}
function help(){
 show('使用松墨',note('在工作台写正文，或导入 Markdown、TXT、松墨工程。飞书文档可复制为 Markdown 后粘贴到源码模式。')+note('选中一段后可调整样式或打开分段改稿。点击正文图片可修改图注、替换和移除。正文每个非空行对应一段。')+note('文章主题和正文设置用于成稿预览与导出。复制到公众号会复制带内联样式的正文。微信可能调整样式或过滤图片，请在发送前预览。')+note('稿件只留在当前浏览器，清理站点数据会删除稿件。换设备前请导出松墨工程。外链图片默认不请求。示例山水图由 AI 生成。')+actions('<a class="frame" href="'+repo+'" target="_blank" rel="noopener">GitHub</a>',btn('hermes','Hermes 接入'),btn('close','知道了','green')))
}
const commands={
 write:()=>pane('edit'),new:()=>openDoc(create()),sample:()=>openDoc(seed()),close:closeModal,library,versions,hermes,help,copy,
 open:async id=>openDoc(await storeDB('get',id)),
 pin:async()=>{pin();await persist();versions()},
 restore:i=>openDoc({...create(),...doc.versions[i],images:{...doc.images}}),
 mode:()=>{mode=!mode;editor();(mode?source:rich).focus()},
 focus:()=>{$('main').classList.toggle('focus');fit(title);if(mode)fit(source)},
 undo:()=>moveHistory(true),redo:()=>moveHistory(false),
 block:()=>show('段落样式',row('prefix:p','正文')+row('prefix:h','小标题')+row('prefix:q','引用')+row('prefix:l','列表')),
 prefix:k=>{closeModal();prefix(({p:'',h:'## ',q:'> ',l:'- '})[k])},
 bold:()=>{if(!mode&&richText()){chooseRange(range());document.execCommand('bold');return}insert('**'+(richText()||'重点文字')+'**')},
 quote:()=>prefix('> '),list:()=>prefix('- '),divider:()=>insert('---',true),
 url:linkDialog,linkok:()=>{const s=$('#url').value.trim();if(!/^https:\/\/[^\s)]+$/.test(s))return flash('请输入完整的 HTTPS 地址');insert('['+($('#label').value||s)+']('+s+')')},
 insert:()=>pickImage(k=>insert('![]('+k+')',true)),remote:()=>{closeModal();remote=true;editor();preview()},
 rewrite:()=>rewrite(),locate:i=>locate(+i),
 mobile:()=>screenMode(false),desktop:()=>screenMode(true),night:()=>{dark=!dark;$('#phone').classList.toggle('night',dark);$('[data-do=night]').classList.toggle('chosen',dark);preview()},
 theme:i=>transformStyle('theme',+i),align:k=>transformStyle('align',k),
 reset:()=>{checkpoint();doc.style={...C.defaults,theme:doc.style.theme};controls();edited()},
 clean:()=>{const a=C.clean(doc.md),t=C.clean(doc.title);if(a===doc.md&&t===doc.title)return flash('标点间距已整齐');checkpoint();doc.md=a;doc.title=t;renderAll();edited();flash('已整理标点，可撤销')},
 style:()=>tab(false),audit:()=>tab(true),
 import:()=>{$('#file').value='';$('#file').click()},
 export:exportMenu,project:()=>{download(JSON.stringify(exportDoc(),null,2),safeName(doc)+'.songmo.json','application/json');closeModal()},
 markdown:()=>{download('# '+doc.title+'\n\n'+doc.md,safeName(doc)+'.md');closeModal()},
 plain:()=>{download([doc.title,...writing(doc.md)].join('\n\n'),safeName(doc)+'.txt');closeModal()},
 html:()=>{download('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>'+E(doc.title)+'</title><article style="margin:40px auto;max-width:680px;padding:0 20px"><h1>'+E(doc.title)+'</h1><p>'+E(doc.author)+'</p>'+C.body(doc,{remote,resolve:k=>k==='mountain.jpg'?sampleData:doc.images[k]||k})+'</article></html>',safeName(doc)+'.html','text/html');closeModal()},
 cover,chooseCover:()=>pickImage(x=>{coverPic=x;drawCover()}),
 saveCover:()=>{checkpoint();const k='local:'+uid();doc.images[k]=coverData();doc.cover=k;edited();closeModal();flash('已随本篇工程保存封面')},
 download:()=>$('#poster').toBlob(f=>download(f,safeName(doc)+'-封面.jpg'),'image/jpeg',.94),
 copyTitle:()=>copyText(doc.title),copyCmd:()=>copyText(install),getimg:downloadPic
}
function tab(check){
 $('#styles').hidden=check;$('#checks').hidden=!check
 $('[data-do=style]').classList.toggle('on',!check);$('[data-do=audit]').classList.toggle('on',check)
 $('#inspector').scrollTop=0
}
function screenMode(wide){
 $('#phone').classList.toggle('wide',wide);$('[data-do=mobile]').classList.toggle('chosen',!wide);$('[data-do=desktop]').classList.toggle('chosen',wide)
}
function init(){
 $('#sliders').innerHTML=[['size','字号',13,23,1],['lh','行距',1.3,2.6,.1],['gap','段距',6,36,1]].map(([k,t,min,max,step])=>'<label>'+t+'<input id="'+k+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'"><output></output></label>').join('')
 $$('.sliders input').forEach(el=>{el.oninput=()=>{checkpoint(false);doc.style[el.id]=+el.value;sliderLabel(el);edited()}})
 $('#indent').onchange=e=>transformStyle('indent',e.target.checked)
 $('#font').onchange=e=>transformStyle('font',+e.target.value)
 $('#file').onchange=e=>importDoc(e.target.files[0]).catch(err=>flash(err.message))
 document.addEventListener('selectionchange',()=>{let sel=getSelection();if(sel.rangeCount&&rich.contains(sel.anchorNode)&&rich.contains(sel.focusNode))editorSel=sel.getRangeAt(0).cloneRange()})
 document.addEventListener('mousedown',e=>{if(e.target.closest('.tools button'))e.preventDefault()})
 document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-do],[data-pane]')
  if(!b||!doc)return
  if(b.dataset.pane)return pane(b.dataset.pane)
  const [key,param]=b.dataset.do.split(':')
  try{await commands[key]?.(param)}catch(err){flash(err.message)}
 })
 rich.addEventListener('click',e=>{
  if(e.target.closest('a'))e.preventDefault()
  const f=e.target.closest('figure');if(f)picture([...rich.children].indexOf(f))
 })
 rich.addEventListener('paste',e=>{
  e.preventDefault()
  if(e.clipboardData.files[0]?.type.startsWith('image/')){
   readImage(e.clipboardData.files[0]).then(data=>{let k='local:'+uid();doc.images[k]=data;insert('![]('+k+')',true)}).catch(err=>flash(err.message));return
  }
  const t=e.clipboardData.getData('text/plain')
  if(t.includes('\n')||/^#/.test(t)){
   if(!doc.md.trim()||range().toString().replace(/\s/g,'')===rich.innerText.replace(/\s/g,'')){
    checkpoint();let parsed=C.fromMD(t);doc.md=parsed.md;if(parsed.title)doc.title=parsed.title;renderAll();edited()
   }else{checkpoint();chooseRange(range());document.execCommand('insertHTML',false,markup(t));doc.md=readEditor();edited()}
  }else document.execCommand('insertText',false,t)
 })
 rich.addEventListener('drop',e=>e.preventDefault())
 for(let el of [title,author,rich,source]){
  el.addEventListener('input',()=>{checkpoint(false);if(el===title){doc.title=el.value.replace(/\n/g,'');fit(el)}else if(el===author)doc.author=el.value
   else{doc.md=readEditor();if(mode)fit(source)}edited()})
 }
 title.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();(mode?source:rich).focus()}}
 document.addEventListener('keydown',e=>{
  if(modal.open)return
  if(e.key==='Escape')pane('edit')
  if(!e.ctrlKey&&!e.metaKey)return
  if(e.key.toLowerCase()==='s'){e.preventDefault();pin();persist().then(ok=>{if(ok)flash('已保存当前版本')})}
  if(e.key.toLowerCase()==='z'){e.preventDefault();moveHistory(!e.shiftKey)}
 })
 window.onresize=()=>{fit(title);if(mode)fit(source)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&doc)persist()})
 window.addEventListener('pagehide',()=>{if(doc)persist()})
}
async function boot(){
 init()
 const img=new Image()
 img.onload=()=>{try{
  const c=document.createElement('canvas');c.width=1500;c.height=500;c.getContext('2d').drawImage(img,0,0,1500,500)
  sampleData=c.toDataURL('image/jpeg',.9)
 }catch{sampleData='mountain.jpg'}}
 img.src=globalThis.SONGMO_MOUNTAIN||'mountain.jpg'
 let d=null
 try{
  db=await new Promise((resolve,reject)=>{
   const r=indexedDB.open('songmo-studio-v1',1)
   r.onupgradeneeded=()=>r.result.createObjectStore('drafts',{keyPath:'id'})
   r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
  })
  let last=localStorage.getItem('songmo-current')
  if(last)d=await storeDB('get',last)
 }catch{}
 const launch=globalThis.SONGMO_IMPORT
 if(launch){try{const key='sm-open-'+location.pathname;const previous=localStorage.getItem(key);if(previous)d=await storeDB('get',previous);if(!previous||!d){d=parseProject(launch);localStorage.setItem(key,d.id)}}catch(e){d=parseProject(launch)}}
 // Only switch an untouched old example once. Keep its record and every user draft.
 const marker='songmo-example-retreat-v2'
 if(!launch){
  const url=new URL(location.href)
  const requested=url.searchParams.get('sample')==='biheiguan'
  let id
  try{id=localStorage.getItem(marker)}catch{}
  if(requested||(!id&&pristinePreviousExample(d))){
   let existing
   if(id)try{existing=await storeDB('get',id)}catch{}
   d=matchesExample(existing,starter,'关中栖心')?existing:seed()
   if(requested){
    url.searchParams.delete('sample')
    try{window.history.replaceState(null,'',url.href)}catch{}
   }
  }
 }
 await openDoc(d||seed())
 if(!launch&&matchesExample(doc,starter,'关中栖心')){
  try{localStorage.setItem(marker,doc.id)}catch{}
 }
}
boot()

