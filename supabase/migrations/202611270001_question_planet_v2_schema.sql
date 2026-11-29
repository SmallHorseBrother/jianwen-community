-- ============================================================
-- 问题星球 v2（2026-11-27）：精选公开题库所需的字段
--
-- 只新增字段和索引，不改 status 取值，不删除任何行。可重复执行。
-- 执行顺序：先本文件，再 202611270002_question_planet_v2_data.sql，最后发布前端。
-- 前端新版本会读取 is_listed / aliases_text 等字段，必须在本文件执行之后再发布。
-- ============================================================

alter table public.questions
  add column if not exists planet_qid text,                  -- 精选题编号，如 QP-0001
  add column if not exists aliases text[] not null default '{}',
  add column if not exists aliases_text text,                -- 别名拼接，供 ilike 搜索
  add column if not exists evidence_count integer,           -- 去重后的独立提问人数（来源证据），与站内“我也想问”分开
  add column if not exists planet_review_status text,        -- ready / review_first / needs_review
  add column if not exists canonical_question_id uuid references public.questions(id) on delete set null,
  add column if not exists related_question_id uuid references public.questions(id) on delete set null,
  add column if not exists is_listed boolean not null default true;  -- 是否出现在列表、星图、统计里

comment on column public.questions.planet_qid is '问题星球 v2 精选题编号';
comment on column public.questions.canonical_question_id is '旧题已合并到的精选题（详情页提示，不删除旧题）';
comment on column public.questions.related_question_id is '旧题相关但回答不同的精选题';
comment on column public.questions.is_listed is 'false = 不出现在 /qa 列表、星图和统计，详情页仍可访问';

create unique index if not exists questions_planet_qid_uidx
  on public.questions(planet_qid)
  where planet_qid is not null;

create index if not exists questions_is_listed_idx
  on public.questions(is_listed, same_question_count desc, source_count desc);

create index if not exists questions_canonical_question_idx
  on public.questions(canonical_question_id)
  where canonical_question_id is not null;

-- 公开提问不能写入精选相关字段（其余条件与 202606130003 相同）
drop policy if exists questions_public_insert_pending on public.questions;
create policy questions_public_insert_pending
  on public.questions
  for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and answer is null
    and answered_at is null
    and (asker_id is null or asker_id = auth.uid())
    and planet_qid is null
    and canonical_question_id is null
    and related_question_id is null
    and evidence_count is null
    and planet_review_status is null
    and is_listed = true
    and aliases = '{}'
    and aliases_text is null
  );

-- 核对（执行后应返回 8 行）
-- select column_name, data_type from information_schema.columns
--  where table_schema = 'public' and table_name = 'questions'
--    and column_name in ('planet_qid','aliases','aliases_text','evidence_count','planet_review_status',
--                        'canonical_question_id','related_question_id','is_listed');
