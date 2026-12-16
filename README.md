# 魔禁宇宙 · MoJinUniverse

当前发布版 **0.25.5**（角色卡协议 `0.25-phase5`，加载器协议 `1`）。仓库专用于魔禁宇宙，不与科学崇拜混用发布目录。运行时数据库包含 54 个篇章、471 个事件；完整 501 条世界书由角色卡随附，不放入公共源码库。源卡仅在本地开发包提供。

## 目录与构建

- `data/chapters.json`：统一篇章、事件、因果、日期证据、人物索引和梗概数据。
- `src/`：纯逻辑模块及 `templates/` 中五个脚本模板。
- `dist/<版本>/`：不可覆盖的整包发布产物；`release.json` 是唯一稳定版本入口，固定 Git commit、路径、字节数及 SHA-256。
- `loaders/bootstrap.mjs`：多 CDN、整包校验、完整缓存回退、版本更新 UI。
- `tools/`：构建、发布、校验、源卡编译及远程卡打包；`tests/`：独立逻辑测试。

Python 3.10+、Node.js 22+。在仓库根目录运行：

```sh
python tools/check_release.py
# 构建新版本至独立目录
python tools/build_runtime.py 0.25.6
# 提交源码修改，确保工作树干净后发布；不手动覆盖旧版本目录
python tools/publish.py 0.25.6 --push
```

发布脚本先构建和验证新版本，提交产物，再生成指向该提交的 release.json、完整检查并提交；只有显式 --push 才推送。上面的独立构建示例会创建版本目录，正式发布前应在临时目录构建（--output）或清理未发布目录。

完整开发包另附 `worldbook/base-card.json`，不提交该底稿到公共仓库。编译/打包示例：

```sh
python tools/build_card.py worldbook/base-card.json 0.25.5 local-output/inline.json
python tools/pack_card.py local-output/inline.json local-output/remote.json
```

## 运行方式

远程角色卡保留世界书与单一引导脚本。引导脚本查询最新清单，筛选同协议版本，校验全部五个脚本后顺序启动；同一运行实例不混用版本。失败时退回已经验证的整包缓存或卡内固定的初始发布版本。首次启动需要网络，无法加载时可使用完整内嵌备用卡；内嵌卡仍需已有酒馆助手、MVU 与其固定外部依赖。版本更新在刷新后生效；世界书/Schema 协议变更需同步更新卡。旧卡头像仍引用科学崇拜仓库的固定版本静态资源，不会改动该仓库。

所有发布产物已通过独立源码重建和校验；完整酒馆、MVU、EJS 联动仍需实机测试。
