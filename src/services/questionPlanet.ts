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

interface AskedCountSource {
	evidence_count?: number | null;
	source_count?: number | null;
	same_question_count?: number | null;
}

/** 问过这个问题的人数：素材里的独立提问人数（旧题用来源数）+ 站内“我也想问”，至少 1。 */
export const askedCount = (question: AskedCountSource): number => {
	const base = question.evidence_count ?? question.source_count ?? 0;
	return Math.max(1, Number(base || 0) + Number(question.same_question_count || 0));
};

interface SimilarityEdge {
	question_id: string;
	related_question_id: string;
	similarity: number | null;
}

/** 从语义边里取某题的相邻题（两个方向都算），按相似度从高到低去重，不含自己。 */
export const relatedIdsFromEdges = (questionId: string, edges: SimilarityEdge[], limit = 6): string[] => {
	const best = new Map<string, number>();
	edges.forEach((edge) => {
		const other = edge.question_id === questionId
			? edge.related_question_id
			: edge.related_question_id === questionId
				? edge.question_id
				: null;
		if (!other || other === questionId) return;
		const score = Number(edge.similarity || 0);
		if (score > (best.get(other) ?? -1)) best.set(other, score);
	});
	return Array.from(best.entries())
		.sort((left, right) => right[1] - left[1])
		.slice(0, limit)
		.map(([id]) => id);
};

export interface TopicAnchor {
	topic: string;
	x: number;
	y: number;
	z: number;
	count: number;
}

/** 星区标签的位置：同一主题的星星取平均位置，题数相加，题多的星区排前面。 */
export const buildTopicAnchors = (items: TopicAnchor[]): TopicAnchor[] => {
	const groups = new Map<string, { x: number; y: number; z: number; stars: number; count: number }>();
	items.forEach((item) => {
		const group = groups.get(item.topic) ?? { x: 0, y: 0, z: 0, stars: 0, count: 0 };
		groups.set(item.topic, {
			x: group.x + item.x,
			y: group.y + item.y,
			z: group.z + item.z,
			stars: group.stars + 1,
			count: group.count + item.count,
		});
	});
	return Array.from(groups.entries())
		.map(([topic, group]) => ({
			topic,
			x: group.x / group.stars,
			y: group.y / group.stars,
			z: group.z / group.stars,
			count: group.count,
		}))
		.sort((left, right) => right.count - left.count);
};
