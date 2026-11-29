// 为一批问题触发线上 question-semantics 函数（生成向量和语义边）。
// 用前端同样的匿名 key 调用，函数内部用服务端密钥读写，不需要本机持有 service role key。
// 问题文本会由线上函数发送给它配置的向量服务，执行前请确认。
//
//   node scripts/trigger-question-semantics.mjs --batch=question_planet_v2_20261127 --dry-run
//   node scripts/trigger-question-semantics.mjs --batch=question_planet_v2_20261127
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const force = args.includes("--force");
const batch = (args.find((arg) => arg.startsWith("--batch=")) || "").slice("--batch=".length);
const delayMs = Number((args.find((arg) => arg.startsWith("--delay=")) || "--delay=800").slice("--delay=".length));

if (!batch) {
	console.error("缺少 --batch=<origin_batch>");
	process.exit(1);
}

const readEnv = () => {
	const envPath = path.join(root, ".env");
	if (!existsSync(envPath)) return {};
	return Object.fromEntries(
		readFileSync(envPath, "utf8")
			.split(/\r?\n/)
			.map((line) => line.trim())
			.filter((line) => line && !line.startsWith("#") && line.includes("="))
			.map((line) => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)]),
	);
};

const env = { ...readEnv(), ...process.env };
const url = env.VITE_SUPABASE_URL || env.SUPABASE_URL;
const anonKey = env.VITE_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY;
if (!url || !anonKey) {
	console.error("缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY");
	process.exit(1);
}

const supabase = createClient(url, anonKey, { auth: { persistSession: false } });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const { data, error } = await supabase
	.from("questions")
	.select("id,planet_qid,embedding_updated_at")
	.eq("origin_batch", batch)
	.order("planet_qid", { ascending: true });
if (error) {
	console.error("读取问题失败:", error.message);
	process.exit(1);
}

const targets = force ? data : data.filter((row) => !row.embedding_updated_at);
console.log(`批次 ${batch}: 共 ${data.length} 道，待处理 ${targets.length} 道${dryRun ? "（dry-run，不调用函数）" : ""}`);
if (dryRun) process.exit(0);

let ok = 0;
const failed = [];
for (const [index, row] of targets.entries()) {
	const { error: invokeError } = await supabase.functions.invoke("question-semantics", {
		body: { questionId: row.id, force },
	});
	if (invokeError) failed.push(`${row.planet_qid}: ${invokeError.message}`);
	else ok += 1;
	if ((index + 1) % 20 === 0) console.log(`进度 ${index + 1}/${targets.length}`);
	await sleep(delayMs);
}
console.log(`完成：成功 ${ok}，失败 ${failed.length}`);
for (const line of failed) console.log("  失败", line);
process.exitCode = failed.length ? 1 : 0;
