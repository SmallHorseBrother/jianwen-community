import { describe, expect, it } from "vitest";
import {
	buildQuestionSearchFilter,
	formatQuestionPlatforms,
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
