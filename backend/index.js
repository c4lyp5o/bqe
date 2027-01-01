// BQE v2 — server entry
// Bun + Elysia. SQLite + socket.io. 4 FE routes. No accounts.

import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { Server as Engine } from "@socket.io/bun-engine";
import { Server } from "socket.io";

import { initDb } from "./db/schema.js";
import { getFacilityByCode, facilitySnapshot } from "./db/db.js";
import { setIo } from "./realtime/io.js";
import { HealthRoute } from "./routes/health.route.js";
import { FacilityRoute } from "./routes/facility.route.js";

import { config } from "./config.js";
import { logger } from "./logger.js";

mkdirSync(dirname(config.DB_PATH), { recursive: true });
initDb(config.DB_PATH);

// ─── Realtime (socket.io) ────────────────────────────────────────
// Same port as the API, so one published port (or one proxy route) is enough.
const corsOptions = config.CLIENT_ORIGIN
	? { origin: config.CLIENT_ORIGIN, credentials: true }
	: null;
const io = new Server();
const engine = new Engine({ path: "/socket.io/", ...(corsOptions && { cors: corsOptions }) });
io.bind(engine);
setIo(io);

io.on("connection", (socket) => {
	socket.on("join:facility", ({ code }) => {
		const fac = getFacilityByCode(code);
		if (!fac) return socket.emit("error", "Facility not found");
		socket.join(`fac:${fac.id}`);
		socket.data.facilityId = fac.id;
		socket.emit("state", facilitySnapshot(fac.id));
	});

	socket.on("ping", () => socket.emit("pong", { t: Date.now() }));
});

// ─── REST (Elysia) ───────────────────────────────────────────────
const hasClient = existsSync(join(config.CLIENT_DIR, "index.html"));

new Elysia()
	.use(corsOptions ? cors(corsOptions) : new Elysia())
	.all("/socket.io/", ({ request, server }) => engine.handleRequest(request, server))
	.use(HealthRoute)
	.use(FacilityRoute)
	.get("/*", async ({ request, set }) => {
		// Built frontend: serve real files, fall back to index.html for client routes
		const { pathname } = new URL(request.url);
		if (!hasClient || pathname.startsWith("/api/")) {
			set.status = 404;
			return { ok: false, message: "Not found" };
		}
		const rel = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, "");
		const file = Bun.file(join(config.CLIENT_DIR, rel));
		if (!rel.includes("..") && (await file.exists()) && !rel.endsWith("/")) return file;
		return Bun.file(join(config.CLIENT_DIR, "index.html"));
	})
	.onError(({ code, error, set }) => {
		if (code === "VALIDATION") {
			set.status = 400;
			return { ok: false, message: "Validation error" };
		}
		if (code === "NOT_FOUND") {
			set.status = 404;
			return { ok: false, message: "Not found" };
		}
		logger.error(`[http] ${code}: ${error?.stack || error?.message || error}`);
		set.status = 500;
		return { ok: false, message: "Internal error" };
	})
	.listen({ ...engine.handler(), port: config.PORT, hostname: config.HOST });

logger.info(`[server] bqe on ${config.HOST}:${config.PORT} (${config.NODE_ENV}), database ${config.DB_PATH}`);

const shutdown = () => {
	io.close();
	process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
