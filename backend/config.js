import path from "node:path";
import { dataDir, keepLegacy } from "./datadir.js";

const env = process.env;
const ROOT = path.join(import.meta.dir, "..");

// All state lives under DATA_DIR (ez standard). Up to 2.0.0 the database was
// bqe.db: in /data in the image, in the working directory from source. One that
// is still there keeps being used until it is moved.
export const DATA_DIR = dataDir(ROOT);
export const LOG_DIR = path.join(DATA_DIR, "logs");

export const config = {
	PORT: Number(env.PORT) || 5000,
	HOST: env.HOST || "0.0.0.0",
	NODE_ENV: env.NODE_ENV || "development",
	DB_PATH:
		env.DB_PATH ||
		keepLegacy(path.join(DATA_DIR, "bqe.sqlite"), [
			path.join(DATA_DIR, "bqe.db"),
			path.join(ROOT, "backend/bqe.db"),
			path.join(ROOT, "bqe.db"),
		]),
	CLIENT_DIR: env.CLIENT_DIR || path.join(ROOT, "frontend/dist"),
	// Only for a frontend served from another origin; the built one needs none.
	CLIENT_ORIGIN: env.CLIENT_ORIGIN || "",
};
