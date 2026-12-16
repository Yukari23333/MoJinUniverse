# 魔禁宇宙 · MoJinUniverse

第六阶段首批版本 **0.26.0**：远程加载器协议 2，保留原有存档、世界书和角色卡兼容标识。54 篇章、471 事件，501 条世界书仍由角色卡随附。世界书源码只在本地开发包提供，不上传公共仓库。

## 运行与更新

- `release.json`：旧版 0.25.5 协议 1 保底入口，保持不变。
- `release-v2.json` / `release-testing.json`：V2 稳定 / 测试渠道清单，两者初始均为 0.26.0。固定 Git 提交和每个脚本的 SHA-256 / 字节数。
- `loaders/bootstrap-v2.mjs`：有效缓存优先、主窗口共享版本解析与下载 Promise、三镜像并行查询、响应头/正文停滞/总时限分离、整包校验与下一次刷新更新。主窗口服务只管理下载；实际模块仍在角色脚本 iframe 内启动。切换渠道需确认刷新。
- `data/runtime.json`：独立记录加载器、存档、世界书和扩展协议版本及模块顺序。现有五个基础模块按固定依赖顺序启动，后续可登记附加模块。
- `data/chapters.json` / `src/templates/`：统一篇章数据和脚本模板。`dist/<版本>/` 为不可覆盖的构建产物。

首次切换协议 2 必须导入 V2 远程卡；旧协议 1 卡不会被强制跨协议更新。新卡首次加载仍需网络，失败可使用同版本完整内嵌备用卡。加载完成后可在首页或状态栏设置检查更新、切换渠道、复制诊断。诊断只含加载和协议状态，不含聊天正文、人物存档或密钥。

## 构建和发布

Python 3.10+、Node.js 22+。在仓库根目录执行：

```sh
python tools/check_v2.py
# 临时构建，不创建正式发布目录
python tools/build_v2.py 0.26.1 --output /tmp/mojin-build
# 先提交源码修改，工作树干净后，准备测试版并显式推送
python tools/publish_v2.py 0.26.1 --channel testing --push
# stable 渠道使用 --channel stable，须新建更高的不可变版本
```

构建工具校验篇章数据库、语法、模块顺序及确定性产物；发布工具生成提交固定清单、执行回归校验后才推送。原协议 1 的发布工具不再用于新版本。GitHub Actions 校验已配置。可选的离线模拟浏览器回归：安装 Playwright 与 Chromium 后运行 `python tests/test-browser-v2.py`（可用 `CHROMIUM_PATH` 指定浏览器）。

本地已有兼容的完整内嵌卡时，可生成配套的 V2 卡：

```sh
python tools/pack_v2.py old-inline.json new-inline.json new-remote.json
```

## 0.26.1 测试渠道

三模块生命周期清理、剧情窗口事件合并、创建页视觉视口适配和异步导入保护。稳定渠道暂保持 0.26.0。新增真实生成脚本的模拟宿主浏览器测试（需本地完整卡）：

```sh
python tests/test-ui-lifecycle.py /path/to/inline-card.json
```

该测试验证 390×844、320×568、844×390，旧实例卸载、延迟 MVU 初始化、事件合并及状态栏设置。不是实际酒馆联调。

## 验证边界

本阶段已进行独立逻辑、真实发布脚本哈希和模拟 iframe 生命周期测试；实际 SillyTavern / TavernHelper / MVU / EJS 联调、真实 CDN 与手机界面全面排查尚待实机确认。所有世界书及存档字段保持不变。旧头像静态资源依然引用科学崇拜仓库的固定资源版本。

## 第七阶段 · 0.27.0 测试渠道

新增独立 `book-manager` 模块，创建页版本区及状态栏设置中均有「世界书管理」。现有 V2 远程卡可通过测试渠道更新；无需为了第七阶段第一批改变 MVU 存档。世界书仍未公开上传。先使用本地更新包；只有明确获准公开时才发布 `dist/book/`。条目沿用既有 ID 作为官方稳定标识，历史标题和基线帮助识别修改/重命名。导入前校验分片、协议、篇章与事件日期映射。差异预览不写入；应用创建独立新书，原书不覆盖，绑定变更需读回校验；冲突保留，关键规则或剧情冲突阻断应用。生成中和聊天切换后禁止提交。回滚只恢复绑定、不删除世界书。世界书内容含 EJS，只使用可信来源。

本地打包（`--previous` 可重复提供历次官方卡作为三方合并基线）：

```sh
python tools/build_book.py local-output/inline.json 0.27.0 local-output/book-package.json --split-dir local-output/book/0.27.0
```

远程发布仅在内容公开范围确认后执行：将已审核分片和清单放至 `dist/book/<version>/`，提交不可变版本后执行 `python tools/book_pointer.py local-output/book/0.27.0 <内容提交SHA> local-output/book-release.json`。确认指定提交包含相同分片字节，再提交该指针为仓库根目录 `book-release.json`。目前 `.gitignore` 刻意忽略 `dist/book/`，不会随运行时代码自动发布。世界书与运行时兼容协议变化应同步更新 `data/book-contract.json`、运行时和配套角色卡；不要直接改写历史发布内容。

阶段七尚未完成角色卡脚本/正则自更新、更新公告及真实酒馆验证。测试使用模拟宿主及真实世界书离线包；公共 CI 使用无正文的合成测试夹具。
