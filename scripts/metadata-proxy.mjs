const ALLOWED_HOSTS = new Set(["patents.google.com", "arxiv.org"]);
const MAX_BYTES = 1_000_000;
const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 8000;

export function isAllowedMetadataUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port && ALLOWED_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

async function fetchAllowed(target) {
  let current = target;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    if (!isAllowedMetadataUrl(current)) return null;
    const response = await fetch(current, {
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "user-agent": "Mozilla/5.0 (compatible; RiletCitationBot/1.0)", accept: "text/html" }
    });
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
      current = new URL(location, current).href;
      continue;
    }
    return response;
  }
  return null;
}

async function handle(request, response) {
  const requested = new URL(request.url ?? "", "http://localhost");
  if (requested.pathname !== "/api/page-metadata") return false;
  const send = (status, body, type = "text/plain") => {
    response.statusCode = status;
    response.setHeader("content-type", type);
    response.setHeader("cache-control", "private, max-age=3600");
    response.setHeader("x-citation-proxy", "1");
    response.end(body);
  };
  const target = requested.searchParams.get("url") ?? "";
  if (request.method !== "GET" || !isAllowedMetadataUrl(target)) {
    send(400, "Unsupported source");
    return true;
  }
  try {
    const upstream = await fetchAllowed(target);
    const type = upstream?.headers.get("content-type") ?? "";
    if (!upstream || !upstream.ok || !type.includes("html")) {
      send(502, "Source unavailable");
      return true;
    }
    const bytes = new Uint8Array(await upstream.arrayBuffer());
    send(200, Buffer.from(bytes.subarray(0, MAX_BYTES)), "text/html; charset=utf-8");
  } catch {
    send(502, "Source unavailable");
  }
  return true;
}

export function metadataProxy() {
  const middleware = (request, response, next) => {
    handle(request, response).then((handled) => {
      if (!handled) next();
    }, next);
  };
  return {
    name: "citation-metadata-proxy",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    }
  };
}
