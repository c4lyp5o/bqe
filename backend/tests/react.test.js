// React refuses to start when react and react-dom differ, and the page stays
// blank while lint and the build still pass. Updates that bump only one of the
// two have to fail here.
import { expect, test } from "bun:test";

const version = async (pkg) =>
	(await Bun.file(new URL(`../../frontend/node_modules/${pkg}/package.json`, import.meta.url)).json())
		.version;

test("react and react-dom are the same version", async () => {
	expect(await version("react-dom")).toBe(await version("react"));
});
