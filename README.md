# 松墨 · 公众号成稿台

[打开成稿台](https://songmo-wechat.velvetimage16.chatgpt.site) · [下载源代码](https://github.com/w13390839083-ops/songmo-wechat/archive/refs/heads/main.zip) · [Hermes 使用说明](SKILL.md) · [MIT 许可](LICENSE)

![松间初日](mountain.jpg)

**Songmo** is a local-first editor for WeChat Official Account articles. Edit in your browser or pass a portable project to Hermes Agent. No npm install, sign-up or hosted AI key required.

给认真写中文长文的人。左侧写作、中央模拟手机阅读、右侧调整版式与校对。窄屏会切换成标签页。浏览器和 Hermes 使用同一套排版代码，工程文件能保留署名、主题、段落设置、图片和封面。

## 三分钟上手

1. 打开成稿台，点「新建稿件」或导入 UTF-8 的 Markdown、TXT 和松墨工程。飞书内容可复制成 Markdown 后粘贴到源码视图。示例为虚构散文与 AI 生成的山水图。
2. 选中一段点「分段改稿」。可直接改，也可复制单段要求交给 Hermes。核对前后差异再应用。自动保存在浏览器的 IndexedDB 中，使用 ⌘/Ctrl + S 标记历史版本。清理浏览器数据前请导出工程。
3. 选择青岚、朱砂、素纸或靛青。用手机、宽屏与深色预览复读。调整字号、行距、段距、缩进，检查重复段落、标点和待核查的数字。规则提示不判断作者身份或事实真伪。
4. 用「封面设计」导入自己的照片，添加题字并导出 2.35∶1 或 1∶1 的 JPG。需要带进工程时点「设为封面」。
5. 复制带内联样式的正文，在公众号后台粘贴，单独填写标题和封面。微信可能过滤样式、外链或本地图片，请在微信后台预览，缺图时从复制结果页下载配图补传。

## 交给 Hermes

安装 [Hermes Agent](https://hermes-agent.nousresearch.com/) 与 Node.js 20+。在终端审阅后安装，命令最后的斜杠表示仓库根目录。

```sh
hermes skills install w13390839083-ops/songmo-wechat/
```

如果版本不识别根目录安装，可把这个仓库下载解压，把含有 SKILL.md 的目录复制到当前 Hermes 配置目录的 skills/songmo-wechat 中。请勿覆盖已有修改。重开会话后示例要求如下。

> 用松墨打开我给你的工程。只修改“我把手放在杯子上”这一段，保留叙述口吻和其他段落，先给我对照，然后导出一份新工程与离线编辑页。不要推送。

网页与 Hermes 通过文件交接，网页不会自动连接机器上的 Agent。没有内置付费模型。将文件交给 Agent 前，请先了解所用模型的数据处理方式。

## 本地运行与命令行

下载源码后可直接打开 index.html，或在仓库目录执行以下命令生成一个离线文件。离线页在部分浏览器中无法持久存储，建议经常导出工程。也可以只把 index.html、studio.css、ui.js、core.js、studio.js、mark.svg 和 mountain.jpg 放到静态站点。

```sh
node songmo.cjs offline 松墨.html
node songmo.cjs list 文章.md
node songmo.cjs check 文章.md
node songmo.cjs pack 文章.md 初稿.songmo.json
node songmo.cjs clean 初稿.songmo.json 清样.songmo.json
node songmo.cjs patch 清样.songmo.json 二稿.songmo.json 3 "新的一段。"
node songmo.cjs edit 二稿.songmo.json 编辑页.html
node songmo.cjs render 二稿.songmo.json 阅读页.html
node --test test.cjs
```

脚本拒绝覆盖旧文件。支持的 Markdown 子集包括首行标题、各级小标题、引用、加粗、删除线、简单列表、HTTPS 链接、独占一行的图片和分隔线。每个非空行算一段，含图片与小标题。原始 HTML 只显示为文字。项目内嵌本地图片，单独导出的 Markdown 只保存图片标识。外链图片默认不请求，授权后加载将联系图片服务器。请勿将私人稿件提交到公开仓库。

## 可选的微信草稿桥接

使用「导出」里的松墨工程，确保已设置封面。默认运行只在本地预检，没有网络请求。

```sh
node songmo.cjs draft 二稿.songmo.json
```

写入需要具备接口权限的公众号、符合微信要求的网络环境及当前公众号有效的临时访问令牌。仅在本地受信任的终端为进程配置环境变量 WECHAT_ACCESS_TOKEN。不要把令牌写进文件、聊天、命令行参数或网页。请核对账号、稿件、配图及授权。确认上传时再执行以下命令。

```sh
node songmo.cjs draft 二稿.songmo.json --confirm-draft
```

此操作上传正文图片与永久封面素材，再创建一篇草稿。返回草稿编号后到微信后台检查。没有群发接口。外链图、缺失图或任意文件路径会在上传前被拒绝。中途失败可能留下已上传的素材，超时后先检查后台，避免重传。接口路径使用模拟响应测试，实际权限及平台限制以目标账号为准。参考[新增草稿](https://developers.weixin.qq.com/doc/offiaccount/Draft_Box/Add_draft.html)和[素材管理](https://developers.weixin.qq.com/doc/offiaccount/Asset_Management/Adding_Permanent_Assets.html)。

## 来源与贡献

灵感来自林月半子的[公众号成稿台工作流](https://mp.weixin.qq.com/s/OS6uDPLnzYmQO-pikvFipw)与[界面设计复盘](https://mp.weixin.qq.com/s/lyu2Qfgrk-6FCHvsxBYsMg)。这是为 Hermes 独立实现的社区项目。欢迎贡献排版主题、兼容性测试和校对规则。请用虚构材料复现问题，不要附真实密钥或未发表的稿件。

