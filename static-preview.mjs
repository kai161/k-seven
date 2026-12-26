// For browser sandboxes without loopback access, serve the production files directly.
import path from "node:path";
export async function serveBuild(tab, base) {
  const root = path.resolve("dist") + path.sep;
  await tab.route(new URL(base).origin + "/**", async (route) => {
    const pathname = decodeURIComponent(
      new URL(route.request().url()).pathname,
    );
    const file = path.resolve(
      root,
      "." + pathname + (pathname.endsWith("/") ? "index.html" : ""),
    );
    if (!file.startsWith(root)) return route.abort();
    try {
      await route.fulfill({ path: file });
    } catch {
      await route.fulfill({ status: 404 });
    }
  });
}
