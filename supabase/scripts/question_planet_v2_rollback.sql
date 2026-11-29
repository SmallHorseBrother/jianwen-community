-- ============================================================
-- 问题星球 v2 回滚（只在需要撤回上线时执行）
-- 恢复旧题出现在列表，隐藏 v2 精选题。不恢复旧题的 source_channels（那是隐私修复）。
-- 注意：会删除 v2 精选题上的全部“我也想问”记录，包括上线后用户新点的。
-- ============================================================
begin;
delete from public.question_reactions r
 using public.questions q
 where r.question_id = q.id and q.origin_batch = 'question_planet_v2_20261127';
update public.questions
   set is_listed = true, canonical_question_id = null, related_question_id = null
 where origin_batch in ('social_high_medium_20260603', 'private_messages_20260603', 'early_all_channel_final');
update public.questions
   set status = 'ignored', is_listed = false
 where origin_batch = 'question_planet_v2_20261127';
commit;
