/* Songmo | one renderer for the editor, clipboard and Hermes. No raw HTML. */
(function(global) {
'use strict'
const themes=[
 ['青岚','#216755','#eef5f0','#304039'],
 ['朱砂','#a04332','#fbf0e9','#47352f'],
 ['素纸','#34383c','#f4f4f3','#282a2b'],
 ['靛青','#355f89','#edf3fa','#263444']
]
const fonts=['"Songti SC","STSong","Noto Serif CJK SC",SimSun,serif','"PingFang SC","Microsoft YaHei",sans-serif','"Kaiti SC",STKaiti,KaiTi,serif']
const defaults={theme:0,font:0,size:17,lh:1.9,gap:18,align:'justify',indent:false}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function normalized(o={}){
 let t={...defaults,...o}
 for(let [k,a,b] of [['theme',0,3],['font',0,2],['size',13,23],['gap',6,36],['lh',1.3,2.6]]){
  let v=Number(t[k]);t[k]=Number.isFinite(v)?Math.min(b,Math.max(a,k==='lh'?v:Math.round(v))):defaults[k]
 }
 t.align=['justify','left','center'].includes(t.align)?t.align:'justify';t.indent=!!t.indent
 return Object.fromEntries(Object.keys(defaults).map(k=>[k,t[k]]))
}
function lines(md){
 return String(md||'').split(/\r?\n/).map(line=>{
  let x=line.trim(),m
  if(!x)return null
  if((m=x.match(/^!\[([^\]]*)\]\((.+)\)$/)))return {kind:'img',txt:m[1],src:m[2]}
  if(/^---+$/.test(x))return {kind:'hr',txt:''}
  if((m=x.match(/^(#{1,4}|>|[-*+]|\d+\.)\s+(.*)$/)))return {kind:m[1][0]==='#'?'h2':m[1]==='>'?'quote':'li',txt:m[2],mark:m[1]}
  return {kind:'p',txt:x}
 }).filter(Boolean)
}
function plain(s){return s.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*|~~|__/g,'')}
function imageOK(src){return typeof src==='string'&&(/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+=*$/i.test(src)||src==='mountain.jpg'||/^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+[/:?][^\s"'<>]*$/i.test(src))}
function inline(txt,accent){
 let re=/(\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|\[[^\]]+\]\(https:\/\/[^\s)]+\))/g
 return String(txt).split(re).map((v,i)=>{
  if(!(i%2))return esc(v)
  if(v[0]==='['){let z=v.indexOf('](');return '<a style="color:'+accent+';text-decoration:underline" target="_blank" rel="noopener noreferrer" href="'+esc(v.slice(z+2,-1))+'">'+esc(v.slice(1,z))+'</a>'}
  const tag=v[0]==='~'?'s':'strong'
  return '<'+tag+' style="color:'+accent+'">'+esc(v.slice(2,-2))+'</'+tag+'>'
 }).join('')
}
function body(doc,opts={}){
 const t=normalized(doc.style),[name,color,light,ink]=themes[t.theme]
 const a=opts.dark?'#95d6bf':color,fg=opts.dark?'#dedede':ink,bg=opts.dark?'#263730':light
 const fs=t.size,ff=esc(fonts[t.font]),gap=t.gap
 let no=0
 const parts=lines(doc.md).map(({kind,txt,src,mark},index)=>{
  const text=inline(txt,a),el=(tag,styles,inside)=>'<'+tag+' style="margin:0 0 '+gap+'px;'+styles+'">'+inside+'</'+tag+'>'
  switch(kind){
   case 'h2': {
    const n=String(++no).padStart(2,'0')
    let title=t.theme===0?'<span style="font:italic normal '+(fs+5)+'px Georgia,serif;color:'+a+';margin-right:12px">'+n+'</span>'+text:t.theme===1?'「'+text+'」':text
    return el('h2','font-size:'+(fs+3)+'px;color:'+a+';font-weight:bold;line-height:1.55;padding-top:10px;'+(t.theme===3?'border-left:3px solid '+a+';padding:0 0 0 12px;':'')+(t.theme===1?'text-align:center;':''),title)
   }
   case 'quote':return el('section','padding:12px 16px;border-left:3px solid '+a+';background:'+bg+';color:'+a+';line-height:1.85;font-size:'+Math.max(14,fs-1)+'px;',text)
   case 'hr':return el('p','color:'+a+';text-align:center;font-size:16px;letter-spacing:5px','· · ·')
   case 'li':return el('p','padding-left:1.5em;text-indent:-1.2em;margin-bottom:6px;',esc(/^\d/.test(mark)?mark:'•')+'&nbsp; '+text)
   case 'img': {
    const u=opts.resolve?opts.resolve(src):src==='mountain.jpg'&&globalThis.SONGMO_MOUNTAIN?globalThis.SONGMO_MOUNTAIN:doc.images?.[src]||src
    if(!imageOK(u)||(/^https:/.test(u)&&!opts.remote))return el('p','text-align:center;color:'+a+';font-size:14px','〔图片待载入 · '+esc(txt||'无图注')+'〕')
    return el('section','text-align:center','<img src="'+esc(u)+'" alt="'+esc(txt)+'" style="width:100%;height:auto;display:block;margin:auto;max-width:100%;border-radius:3px">'+(txt?'<span style="display:block;font-size:13px;line-height:1.6;color:'+(opts.dark?'#bbbbbb':'#787c76')+';margin-top:7px">'+esc(txt)+'</span>':''))
   }
   default:return el('p','text-align:'+t.align+';'+(t.indent?'text-indent:2em;':'')+'line-height:'+t.lh+';font-size:'+fs+'px;'+(t.align==='justify'?'text-justify:inter-ideograph;':''),text)
  }
 })
 return '<section style="color:'+fg+';font-family:'+ff+';font-size:'+fs+'px;line-height:'+t.lh+';overflow-wrap:anywhere;letter-spacing:0;text-spacing-trim:trim-start">'+parts.join('')+'</section>'
}
function clean(s){
 // Only tighten punctuation in Chinese prose. Do not edit Markdown link targets or pictures.
 return s.split('\n').map(v=>{
  if(/^!\[/.test(v.trim()))return v
  return v.trimEnd().split(/(\]\([^)]*\))/g).map((part,i)=>i%2?part:part
   .replace(/[ \t　]+([，。；！？、：》】」])/g,'$1')
   .replace(/([，。；！？、：《【「])[ 　\t]+(?=\p{Script=Han})/gu,'$1')
   .replace(/(\p{Script=Han}) *([·/]) *(?=\p{Script=Han})/gu,'$1$2')
   .replace(/(\p{Script=Han}),(?=\p{Script=Han})/gu,'$1，')
  ).join('')
 }).join('\n').replace(/\n{3,}/g,'\n\n')
}
function issues(doc){
 const out=[], push=(i,s)=>out.push({i,s})
 if(clean(doc.title)!==doc.title)push(-1,'标题里的标点间距可以收紧')
 if(!doc.title.trim())push(-1,'还缺一个标题')
 if([...doc.title].length>64)push(-1,'标题超过 64 字，建议精简')
 if(!doc.md.trim())push(-1,'正文尚空')
 const seen=new Set()
 lines(doc.md).forEach(({txt,kind,src},i)=>{
  if(kind==='img'){
   if(/^https:/.test(src))push(i,'外链图片可能过期，请核对或换成本地图片')
   else if(!imageOK(doc.images?.[src]||src))push(i,'图片缺失，请重新插入')
   return
  }
  if(clean(txt)!==txt)push(i,'检查中文标点和分隔符间距')
  if(txt.length>140)push(i,'这一段较长，手机阅读时可以拆开')
  if(txt.length>10&&seen.has(txt))push(i,'发现重复段落')
  seen.add(txt)
  if(/众所周知|不难发现|毋庸置疑|在当今|总而言之|值得一提的是|让我们一起|随着时代的/.test(txt))push(i,'开头略显笼统，试着写具体的人或事')
  if(/研究表明|数据表明|据统计|(\d+(\.\d+)?\s*[%％倍])|保证治愈|根治|包治/.test(txt))push(i,'请核对数据来源和效果表述')
  if((txt.match(/“/g)||[]).length!==(txt.match(/”/g)||[]).length)push(i,'核对引号是否成对')
 })
 return out
}
function fromMD(s){
 s=String(s).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim()
 let t=s.match(/^#\s+([^\n]+)/)
 return {title:t?t[1].trim():'',md:t?s.slice(t[0].length).trim():s,style:{...defaults},author:'',images:{}}
}
const api={themes,fonts,esc,normalized,defaults,lines,body,clean,issues,fromMD,plain,imageOK,inline}
if(typeof module!=='undefined'&&module.exports)module.exports=api
else global.Songmo=api
})(globalThis)
