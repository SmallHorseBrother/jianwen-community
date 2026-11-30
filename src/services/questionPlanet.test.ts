import { describe, expect, it } from "vitest";
import {
	buildQuestionSearchFilter,
	askedCount,
	buildTopicAnchors,
	formatQuestionPlatforms,
	relatedIdsFromEdges,
	resolveQuestionLink,
	sanitizeQuestionSearch,
} from "./questionPlanet";

describe("buildQuestionSearchFilter", () => {
	it("searches content, answer, topic, need type and aliases", () => {
		expect(buildQuestionSearchFilter("双力臂")).toBe(
			"content.ilike.%双力臂%,answer.ilike.%双力臂%,topic.ilike.%双力臂%,need_type.ilike.%双力臂%,aliases_text.ilike.%双力臂%",
		);
	});

	it("returns null for empty or punctuation-only input", () => {
		expect(buildQuestionSearchFilter("")).toBeNull();
		expect(buildQuestionSearchFilter("  ,%() ")).toBeNull();
		expect(buildQuestionSearchFilter(undefined)).toBeNull();
	});

	it("strips characters that break the PostgREST or() syntax", () => {
		expect(sanitizeQuestionSearch("引体(负重),50%")).toBe("引体 负重 50");
		expect(buildQuestionSearchFilter("a,b")).not.toContain("a,b");
	});
});

describe("resolveQuestionLink", () => {
	it("prefers the merged target over the related one", () => {
		expect(resolveQuestionLink({ id: "old", canonical_question_id: "new", related_question_id: "rel" })).toEqual({
			kind: "merged",
			targetId: "new",
		});
	});

	it("falls back to the related target", () => {
		expect(resolveQuestionLink({ id: "old", canonical_question_id: null, related_question_id: "rel" })).toEqual({
			kind: "related",
			targetId: "rel",
		});
	});

	it("ignores missing links and self references", () => {
		expect(resolveQuestionLink({ id: "q" })).toBeNull();
		expect(resolveQuestionLink({ id: "q", canonical_question_id: "q" })).toBeNull();
	});
});

describe("formatQuestionPlatforms", () => {
	it("labels platforms in Chinese and removes duplicates", () => {
		expect(formatQuestionPlatforms(["douyin", "website", "website_question", "wechat"])).toBe("抖音 / 网站 / 微信");
	});

	it("keeps unknown values and handles empty input", () => {
		expect(formatQuestionPlatforms(["other"])).toBe("other");
		expect(formatQuestionPlatforms(null)).toBe("");
	});
});

describe("askedCount", () => {
	it("adds evidence askers to on-site same-question clicks", () => {
		expect(askedCount({ evidence_count: 21, source_count: 21, same_question_count: 2 })).toBe(23);
	});

	it("falls back to source_count for community questions without evidence", () => {
		expect(askedCount({ evidence_count: null, source_count: 3, same_question_count: 0 })).toBe(3);
	});

	it("counts at least the asker", () => {
		expect(askedCount({ evidence_count: 0, source_count: null, same_question_count: null })).toBe(1);
		expect(askedCount({})).toBe(1);
	});
});

describe("relatedIdsFromEdges", () => {
	const edges = [
		{ question_id: "a", related_question_id: "b", similarity: 0.7 },
		{ question_id: "c", related_question_id: "a", similarity: 0.9 },
		{ question_id: "a", related_question_id: "c", similarity: 0.8 },
		{ question_id: "a", related_question_id: "a", similarity: 1 },
		{ question_id: "x", related_question_id: "y", similarity: 0.99 },
	];

	it("returns neighbours in both directions, strongest first, without duplicates or self", () => {
		expect(relatedIdsFromEdges("a", edges)).toEqual(["c", "b"]);
	});

	it("respects the limit", () => {
		expect(relatedIdsFromEdges("a", edges, 1)).toEqual(["c"]);
	});
});

describe("buildTopicAnchors", () => {
	it("averages star positions per topic, sums question counts, biggest first", () => {
		const anchors = buildTopicAnchors([
			{ topic: "街头健身", x: 0, y: 0, z: 0, count: 1 },
			{ topic: "街头健身", x: 10, y: 20, z: -10, count: 3 },
			{ topic: "学习科研", x: 5, y: 5, z: 5, count: 1 },
		]);
		expect(anchors).toEqual([
			{ topic: "街头健身", x: 5, y: 10, z: -5, count: 4 },
			{ topic: "学习科研", x: 5, y: 5, z: 5, count: 1 },
		]);
	});

	it("returns an empty list for no items", () => {
		expect(buildTopicAnchors([])).toEqual([]);
	});
});
