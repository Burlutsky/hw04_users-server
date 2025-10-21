var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { createServer } from "http";
import { addUser, getAllUsers, getUser, updateUser, removeUser, } from "./model/users.js";
import { parseBody } from "./utils.js";
import { existsSync, createReadStream } from "fs";
import { extname, join } from "path";
import * as swaggerUiDist from "swagger-ui-dist";
const swaggerIndexHtml = `<!DOCTYPE html>
<head>
  <meta charset="utf-8"/>
  <title>Swagger UI</title>
  <link rel="stylesheet" href="/docs/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="/docs/swagger-ui-bundle.js"></script>
  <script>
  window.onload = () => {
    window.ui = SwaggerUIBundle({
      url: '/openapi.yaml',
      dom_id: '#swagger-ui'
    });
  };
  </script>
</body>
</html>`;
function serveSwaggerAsset(path, res) {
    return __awaiter(this, void 0, void 0, function* () {
        const file = join(swaggerUiDist.getAbsoluteFSPath(), path);
        if (!existsSync(file))
            return notFound(res);
        const ext = extname(file);
        const map = {
            ".js": "application/javascript",
            ".css": "text/css",
            ".png": "image/png",
            ".map": "application/json",
        };
        res.statusCode = 200;
        res.setHeader("Content-Type", map[ext] || "application/octet-stream");
        createReadStream(file).pipe(res);
    });
}
function notFound(res) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
}
function json(res, code, data) {
    res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(data));
}
const myServer = createServer((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { method, url } = req;
    if (!url || !method)
        return notFound(res);
    // CORS
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (method === "OPTIONS") {
        res.writeHead(204);
        return res.end();
    }
    // Swagger endpoints
    if (url === "/docs" && method === "GET") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        return res.end(swaggerIndexHtml);
    }
    if ((url === null || url === void 0 ? void 0 : url.startsWith("/docs/")) && method === "GET") {
        const file = url.replace("/docs/", "");
        return serveSwaggerAsset(file, res);
    }
    if (url === "/openapi.yaml" && method === "GET") {
        const specPath = join(process.cwd(), "public", "openapi.yaml");
        if (!existsSync(specPath))
            return notFound(res);
        res.writeHead(200, { "Content-Type": "application/yaml; charset=utf-8" });
        return createReadStream(specPath).pipe(res);
    }
    // API
    // /api/users (GET list, POST create)
    if (url === "/api/users" && method === "GET") {
        const users = getAllUsers();
        return json(res, 200, users);
    }
    if (url === "/api/users" && method === "POST") {
        try {
            const body = (yield parseBody(req));
            if (typeof (body === null || body === void 0 ? void 0 : body.id) !== "number" || typeof (body === null || body === void 0 ? void 0 : body.username) !== "string") {
                return json(res, 400, { error: "id:number and username:string required" });
            }
            const ok = addUser({ id: body.id, username: body.username });
            if (!ok)
                return json(res, 409, { error: "User already exists." });
            return json(res, 201, { id: body.id, username: body.username });
        }
        catch (_a) {
            return json(res, 400, { error: "Invalid JSON" });
        }
    }
    // /api/users/:id (GET one, PUT update, DELETE remove)
    const match = url.match(/^\/api\/users\/(\d+)$/);
    if (match) {
        const userId = Number(match[1]);
        if (method === "GET") {
            const u = getUser(userId);
            if (!u)
                return json(res, 404, { error: "Not found" });
            return json(res, 200, u);
        }
        if (method === "PUT") {
            try {
                const body = (yield parseBody(req));
                if (typeof (body === null || body === void 0 ? void 0 : body.username) !== "string") {
                    return json(res, 400, { error: "username:string required" });
                }
                const ok = updateUser(userId, body.username);
                if (!ok)
                    return json(res, 404, { error: "Not found" });
                return json(res, 204, null);
            }
            catch (_b) {
                return json(res, 400, { error: "Invalid JSON" });
            }
        }
        if (method === "DELETE") {
            const removed = removeUser(userId);
            if (!removed)
                return json(res, 404, { error: "Not found" });
            return json(res, 200, removed);
        }
    }
    // Fallback
    notFound(res);
}));
const myPort = 3055;
myServer.listen(myPort, () => {
    console.log(`Server started at http://localhost:${myPort}`);
    console.log(`Docs on           http://localhost:${myPort}/docs`);
});
