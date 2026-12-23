# 魔禁宇宙 · 综合预览 01

[角色卡 JSON](MoJinUniverse-preview-01.json) 内含 508 条世界书条目。导入时一并导入同名世界书，启用随卡脚本和正则，停用旧卡脚本并新建聊天。旧存档不在支持范围内。角色数据以 0.33.0 为基础，七个修改过的模块随卡提供，其余资源使用固定的 0.33.1 远程版本，首次启动需要联网。

## 这版可以体验什么

- 晴空首页和分步建档。游戏管理提供世界书检查、存档导出、显示偏好和下载缓存维护。
- 正文对白、科学侧能力、魔法侧术式和手机消息共用显示规则。技能可展开查看当楼资料。开局、跳时和两种旅行显示独立过场。
- 快速旅行直达。普通旅行若被剧情打断，在实际遭遇点结束。下一次导航从当前位置重新规划。没有可定位的沿途点时不安排随机遭遇。
- 调整地点命名、状态栏同步、本轮操作容错和跨日跳时的事件结算。保留手动修订，楼层可查看变量记录。

## 本地验证

在仓库根目录用 Node.js 运行以下命令。操作测试需要可解析的 Zod 4，或通过环境变量 `MJU_ZOD` 指定其模块路径。界面测试使用隔离的本机 Chrome，可通过 `MJU_BROWSER` 指定可执行文件。

```sh
node tools/build-origin-test.mjs
node tests/test-origin-card.mjs
node tests/origin-operations.mjs
node tests/origin-jump.mjs
node tests/origin-trips.mjs
node tests/browser-origin.cjs --flow
node tests/browser-origin.cjs --skills
node tests/browser-origin.cjs --messages
node tests/browser-origin.cjs --settings
node tests/browser-origin.cjs --settings --trips
node tests/browser-origin.cjs --settings --world
```

构建文件为 `local-output/origin/MoJinUniverse-origin-test.json`。本次复审使用本地浏览器和模拟聊天数据，未连接真实酒馆或调用模型。宿主正则、流式生成、联网头像和模型实际结算仍需实测。
