# 问题星球 v2：精选题库上线说明

把 `/qa` 前台从约 4,600 道旧导入题换成 184 道精选题。旧题不删除：不再出现在列表、星图和统计里，详情页链接继续可用，并提示“已合并到”或“相关的精选问题”。

## 包含什么

| 部分 | 文件 |
|---|---|
| 新增字段、索引，收紧公开提问的写入策略 | `supabase/migrations/202611270001_question_planet_v2_schema.sql` |
| 导入 184 道精选题；隐藏旧导入题；旧题指向新题；同问复制 | `supabase/migrations/202611270002_question_planet_v2_data.sql` |
| 回滚 | `supabase/scripts/question_planet_v2_rollback.sql` |
| 列表、星图、统计、标签只读前台题；搜索包含别名 | `src/services/questionService.ts`、`src/services/questionPlanet.ts` |
| 旧题详情页提示 | `src/pages/QADetail.tsx` |
| 管理页“前台题 / 含已隐藏的旧题”切换 | `src/pages/AdminQA.tsx` |
| 为新题触发线上向量 | `scripts/trigger-question-semantics.mjs` |

## 一、执行数据库迁移

Supabase Dashboard → `SQL Editor` → `New query`，按顺序执行（每次粘贴一个文件的全部内容，点 `Run`）：

1. `202611270001_question_planet_v2_schema.sql`：给 `questions` 新增 8 个字段（`planet_qid`、`aliases`、`aliases_text`、`evidence_count`、`planet_review_status`、`canonical_question_id`、`related_question_id`、`is_listed`），加 3 个索引，重建公开提问的 insert 策略（禁止匿名写入这些新字段）。不改数据，可以重复执行。
2. `202611270002_question_planet_v2_data.sql`：在一个事务里完成四件事：
   - 插入 184 道精选题（`origin_batch = question_planet_v2_20261127`，状态 `pending`）；
   - 三批旧导入题（`social_high_medium_20260603`、`private_messages_20260603`、`early_all_channel_final`）设为 `is_listed = false`，并清空它们的 `source_channels`（旧数据里有私信会话 ID 和私聊名称，这一项是隐私修复，回滚时不恢复）；
   - 1,522 个旧题 `imported_key` 写入 `canonical_question_id`（合并），895 个写入 `related_question_id`（相关），其余旧题只隐藏；
   - 旧题上的“我也想问”复制到合并后的新题（原记录保留）。

   文件末尾的核对查询单独运行：`v2_rows = 184`、`v2_listed = 184`、`old_listed = 0`、`old_with_channels = 0`。`old_merged` 约 1,520，`old_related` 约 895（线上已删过 3 道旧题，所以略少于映射数）。`listed_total` = 184 + 网站上用户自己提交的问题。

两个文件都可以重复执行。本地临时库已按线上表结构预演：两遍执行结果一致；匿名用户写不了新字段、普通提问照常；旧题对公众仍可读；回滚后恢复原状。

## 二、发布前端

迁移执行完再发布（新前端会读 `is_listed`、`aliases_text`，迁移前发布会让列表报错）。迁移后、发布前的这段时间，旧前端会同时显示新旧题，不影响使用。

## 三、为新题生成线上向量（需确认后执行）

```
node scripts/trigger-question-semantics.mjs --batch=question_planet_v2_20261127 --dry-run
node scripts/trigger-question-semantics.mjs --batch=question_planet_v2_20261127
```

逐题调用线上 `question-semantics` 函数（默认每题间隔 0.8 秒），由函数用线上配置的向量模型生成向量和语义边。问题文本会发送给该向量服务。语义边目前只在后台 AdminQA 的“相关问题”里用到；`/qa` 星图加载时 `includeEdges: false`，连线一直由前端相似度计算，不依赖这一步。匹配函数需先执行补丁 `202611290001_question_planet_v2_match_listed.sql`，只在前台题里找相似题。

## 四、上线后检查

- `/qa` 首页总数约为 184 + 用户提问数；按主题筛选正常；搜索“单引”这类别名能搜到对应精选题（别名只收录了同组里的规范问法，“双立臂”这类错别字目前搜不到）。
- 打开一个旧题链接（管理页切到“含已隐藏的旧题”找一条）：页面正常，顶部有“已合并到 / 相关的精选问题”提示，点击能进入新题。
- 新题详情页“来源与记录”显示“来自 抖音 / 小红书 …”，“N 次来源”就是去重后的独立提问人数。

## 五、回滚

在 SQL Editor 执行 `supabase/scripts/question_planet_v2_rollback.sql`：旧题恢复显示，新题设为 `ignored`。会删掉新题上的“我也想问”记录（包括上线后新点的）。前端新版本在旧数据上也能运行，回滚后不必回退前端。
