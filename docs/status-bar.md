# 状态栏切换与收起测试

基于 0.34.0 内嵌卡生成单独的状态栏测试卡。保留正式版文件、下载清单和世界书。使用 Node.js 22 和 Chrome，非默认安装位置可设置 MJU_BROWSER 环境变量。

```powershell
node tools/build-status-test.mjs
node tests/browser-origin.cjs --settings --stable-0340 --widths
node tests/browser-origin.cjs --settings --stable-0340 --widths --motion
node tests/browser-origin.cjs --settings --stable-0340 --widths --motion --phone
node tests/browser-origin.cjs --settings --stable-0340 --widths --fold-check
node tests/browser-origin.cjs --settings --stable-0340 --widths --world
node tests/browser-origin.cjs --settings --stable-0340 --widths --review
node tests/browser-origin.cjs --settings --stable-0340 --widths --map-layout
```

生成文件位于 local-output/message-fix/MoJinUniverse-0340-status.json。测试在隔离的 Chrome 中模拟酒馆页面。截图和逐帧记录位于同一目录，重复运行会覆盖同名记录。

- 底栏连点时，以最后一次导航为准。收起请求附带序号，过期的收起回执不会关闭刚打开的页面。退出期间再点入口，会从当前透明度恢复原面板。
- 跳时覆盖在原画面上。由独立跳时页切换到其他页面时，等新页面就绪后再淡出跳时，避免两层同时透明。
- 逐帧检查底栏位置、面板数量、切换时的可见性、收起方向和最终页面。另测四种主题、宽窄屏布局、地图和通讯草稿。
- 真实酒馆中仍需检查实际主题和扩展对绘制的影响，尤其是连续点击日历、地图、通讯，以及从跳时返回后立即收起。
