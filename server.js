// a server that serves the puplic/ folder files (for now)
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
//so the keys come from "config.env" file on my pc and from the host provider settings 
try { 
    process.loadEnvFile(path.join(__dirname, "config.env"));
}
catch {

}
const { GROQ_API_KEY, TAVILY_API_KEY } = process.env;

const PORT = process.env.PORT || 3000;
const publicFolder = path.join(__dirname, "public");

const fileType = {
    ".html" : "text/html; charset=utf-8",
    ".css" : "text/css; charset=utf-8",
    ".js" : "text/javascript; charset=utf-8",
    ".png" : "image/png",
    ".svg" : "image/svg:xml"
};

function serveFile(pathname, res) {
    if (pathname == "/") {
        pathname = "/index.html";
    }
    let filePath = path.join(publicFolder, decodeURIComponent(pathname));
    // do not let anyone read files outside puplic/ folder
    if (!filePath.startsWith(publicFolder)) {
        res.writeHead(403, {"Content-Type": "text/plain; charset=utf-8"});
        res.end("Forbidden");
        return;
    }

    fs.readFile(filePath, function(err, data) {
        if (err) {
            res.writeHead(404, {"content-Type": "text/plain; charset=utf-8"});
            res.end("ooh, can't find that file")
            return;
        }

        let type = fileType[path.extname(filePath)] || "application/octet-stream";
        res.writeHead(200, {"Content-Type": type});
        res.end(data);
    });
}

const server = http.createServer(function(req, res) {
    let pathname = new URL(req.url, "http://localhost").pathname;

    //api routes
    if (pathname == "/api/status") {
        res.writeHead(200, {"Content-Type": "application/json"});
        res.end(JSON.stringify({
            groqKey : Boolean(GROQ_API_KEY),
            tavilyKey : Boolean(TAVILY_API_KEY)
        }));
        return;
    }

    serveFile(pathname, res);
    
});


server.listen(PORT, function() {
    console.log("running on http://localhost:" + PORT);
    console.log("Groq key:", GROQ_API_KEY ? "found" : "missing");
});

