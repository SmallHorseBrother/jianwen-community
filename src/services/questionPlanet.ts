/**
 * 问题星球 v2：精选题库相关的纯函数（不依赖 Supabase，便于单测）
 */

const SEARCH_COLUMNS = ["content", "answer", "topic", "need_type", "aliases_text"] as const;

/** 去掉会破坏 PostgREST or() 语法的字符 */
export const sanitizeQuestionSearch = (value: string): string =>
	value.replace(/[%,()]/g, " ").replace(/\s+/g, " ").trim();

/** 生成 PostgREST or() 过滤串：正文、回答、主题、需求类型、别名。空关键词返回 null。 */
export const buildQuestionSearchFilter = (raw: string | undefined | null): string | null => {
	const term = sanitizeQuestionSearch(raw ?? "");
	if (!term) return null;
	return SEARCH_COLUMNS.map((column) => `${column}.ilike.%${term}%`).join(",");
};

export type QuestionLinkKind = "merged" | "related";

export interface QuestionLink {
	kind: QuestionLinkKind;
	targetId: string;
}

interface LinkableQuestion {
	id: string;
	canonical_question_id?: string | null;
	related_question_id?: string | null;
}

/** 旧题指向精选题：合并优先于相关；指向自己时忽略。 */
export const resolveQuestionLink = (question: LinkableQuestion): QuestionLink | null => {
	if (question.canonical_question_id && question.canonical_question_id !== question.id) {
		return { kind: "merged", targetId: question.canonical_question_id };
	}
	if (question.related_question_id && question.related_question_id !== question.id) {
		return { kind: "related", targetId: question.related_question_id };
	}
	return null;
};

export const QUESTION_PLATFORM_LABELS: Record<string, string> = {
	douyin: "抖音",
	xiaohongshu: "小红书",
	bilibili: "B站",
	wechat: "微信",
	website: "网站",
	tencent_doc: "腾讯文档",
	dm: "私信",
	group_message: "群聊",
	website_question: "网站",
	doc_question: "腾讯文档",
	manual: "社区提问",
};

export const formatQuestionPlatforms = (platforms: string[] | null | undefined, limit = 6): string =>
	Array.from(new Set((platforms ?? []).map((platform) => QUESTION_PLATFORM_LABELS[platform] ?? platform)))
		.slice(0, limit)
		.join(" / ");
