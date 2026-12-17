# MJU r2 本地统一构建源

本包为现有仓库 data/chapters.json / src/templates 结构的本地整合候选，不修改 GitHub 或发布目录。现有仓库 0.31.x build_runtime.py 的 TIMELINE 使用三字段，r2 需要四字段（含时间跨度）；因此本包提供独立 build_inline.py，不直接覆盖原仓库正式构建脚本。

唯一可编辑的剧情构建数据为 data/chapters.json：事件 ID、日期、时间、跨度、前置事件、标题、阶段、梗概、人物映射及人物时间数据。开局按日期梗概、运行时时间轴、Schema 事件集合、楼层标题及世界书前提注释由构建器派生。开局篇章选择范围（含固定建档边界）保留显式配置。正文仍由输入卡提供，不生成新剧情。

本地运行（Python 3.10+ / Node.js）：

```sh
python tools/build_inline.py /path/to/MoJinUniverse-0.32.0-r2-reviewed.json /path/to/output.json
```

构建器会检查事件 ID、标题、世界书事件定位、篇章集合、依赖无环与 JavaScript 语法。未自动提交、打标签、发布远程加载器或更新清单。仓库合并时还需将 r2 模板及新版数据字段接入 build_runtime.py、build_book.py、发布清单与 CI；不可覆盖既有不可变发行目录。
