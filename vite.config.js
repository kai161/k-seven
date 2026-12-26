import middleware from "./middleware.js";

// Exercise the same entry route in Vite dev and preview without a Vercel account.
function installLanguageRoute(server) {
  server.middlewares.use((req, res, next) => {
    if (req.url !== "/" && !req.url.startsWith("/?")) return next();
    const response = middleware({
      url: "http://localhost" + req.url,
      method: req.method,
      headers: new Headers(req.headers),
    });
    if (!response) return next();
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end();
  });
}

export default {
  plugins: [
    {
      name: "home-language",
      configureServer: installLanguageRoute,
      configurePreviewServer: installLanguageRoute,
    },
  ],
};
