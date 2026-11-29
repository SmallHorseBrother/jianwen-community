-- ============================================================
-- 问题星球 v2 补丁（2026-11-29）：语义匹配只在前台题（is_listed）里找相似题
--
-- 原因：v2 上线后旧导入题 is_listed = false 但仍有向量，question-semantics 生成的
-- 语义边大多连向这些已隐藏的旧题（184 道新题的 831 条边里只有 33 条连向其他前台题）。
-- 语义边目前只用于后台 AdminQA 的“相关问题”；/qa 星图加载时 includeEdges: false，
-- 连线由前端相似度计算，不受本补丁影响。
-- 2026-11-29 执行并重算后：新题之间 616 条边（434 对），146/184 道题至少有一条。
--
-- 只改函数体里的 WHERE 条件（新增 AND q.is_listed），签名、返回列不变；
-- CREATE OR REPLACE 保留原有执行权限。可重复执行。依赖 202611270001。
-- 执行后用 `node scripts/trigger-question-semantics.mjs --batch=question_planet_v2_20261127 --force`
-- 重算新题的语义边：向量没有变化时函数复用已存向量，不会再调用外部向量服务。
-- ============================================================

CREATE OR REPLACE FUNCTION match_question_embeddings(
  query_embedding extensions.vector(1536),
  match_count INT DEFAULT 20,
  exclude_question_id UUID DEFAULT NULL,
  match_topic TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  content TEXT,
  topic TEXT,
  tags TEXT[],
  need_type TEXT,
  audience_value TEXT,
  source_count INTEGER,
  same_question_count INTEGER,
  answer TEXT,
  is_featured BOOLEAN,
  similarity DOUBLE PRECISION
)
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
  RETURN QUERY
  SELECT
    q.id,
    q.content,
    q.topic,
    q.tags,
    q.need_type,
    q.audience_value,
    q.source_count,
    q.same_question_count,
    q.answer,
    q.is_featured,
    1 - (q.embedding <=> query_embedding) AS similarity
  FROM questions q
  WHERE q.embedding IS NOT NULL
    AND q.status <> 'ignored'
    AND q.is_listed
    AND (exclude_question_id IS NULL OR q.id <> exclude_question_id)
    AND (match_topic IS NULL OR q.topic = match_topic)
  ORDER BY q.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
