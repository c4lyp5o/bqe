// The upgrade guarantee for real installs: 2.0.0 kept its database at
// /data/bqe.db, and an upgraded container must open that one, not a new file.
import { afterEach, expect, test } from "bun:test";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dirs = [];
// Runs a copy of config.js in its own tree: the real one also looks for an old
// bqe.db in this checkout, which may be someone's development data.
function dbPathFor({ old } = {}) {
	const root = mkdtempSync(join(tmpdir(), "bqe-config-"));
	dirs.push(root);
	const dir = join(root, "state");
	mkdirSync(dir);
	for (const f of ["config.js", "datadir.js"])
		cpSync(join(import.meta.dir, "..", f), join(root, "backend", f));
	if (old) writeFileSync(join(dir, "bqe.db"), "x");
	const out = Bun.spawnSync(
		["bun", "-e", 'import { config } from "./config.js"; process.stdout.write(config.DB_PATH)'],
		{ cwd: join(root, "backend"), env: { ...process.env, DATA_DIR: dir, DB_PATH: "" } },
	);
	return { dir, dbPath: out.stdout.toString() };
}
afterEach(() => {
	for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

test("a 2.0.0 database in DATA_DIR keeps being used", () => {
	const { dir, dbPath } = dbPathFor({ old: true });
	expect(dbPath).toBe(join(dir, "bqe.db"));
});

test("a fresh install uses bqe.sqlite", () => {
	const { dir, dbPath } = dbPathFor();
	expect(dbPath).toBe(join(dir, "bqe.sqlite"));
});
