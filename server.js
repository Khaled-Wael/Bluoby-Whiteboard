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
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-120b"; 

const PORT = process.env.PORT || 3000;
const publicFolder = path.join(__dirname, "public");

const fileType = {
    ".html" : "text/html; charset=utf-8",
    ".css" : "text/css; charset=utf-8",
    ".js" : "text/javascript; charset=utf-8",
    ".png" : "image/png",
    ".svg" : "image/svg+xml"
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

function sendJson(res, status, data) {
    res.writeHead(status, {"Content-Type": "application/json; charset=utf-8"});
    res.end(JSON.stringify(data));
}


//read the body of a POST request
function readBody(req) {
    return new Promise(function(resolve) {
        let body = "";
        req.on("data", function(chank) {
            body += chank;
        });
        req.on("end", function() {
            resolve(body);
        });
    });
}


async function askGroq(question) {
    let response = await fetch(GQOK_URL, {
        method : "POST",
        headers : {
            "Content-Type" : "application/json",
            "Authorization" : "Bearer " + GROQ_API_KEY
        },
        body : JSON.stringify({
            model : MODEL,
            messages : [
                {role : "system", content : "You are Bluoby, atutor, agreat one explain things with passion. Exaplain things in as few words as possible "},
                {role : "user", content : question}
            ]
        })
    });

    if (!response.ok) {
        throw new Error("groq said" + response.status);
    }
    let data = await response.json();
    return data.choices[0].message.content;
}

async function handleAsk(req, res) {
    if (!GROQ_API_KEY) {
        sendJson(res, 500, {error : "the Groq API key is missing, please check confiq.env"});
        return;
    }

    //the browser sends "question" : ""
    let question = "";
    try {
        let body = JSON.parse(await readBody(req));
        question = String(body.question || "").trim();
    }
    catch {
        sendJson(res, 400, {error : "Bad request"});
        return;
    }
    if (question == "") {
        sendJson(res, 400, {error : "ask something first"});
        return;
    }
    try {
        let answer = await askGroq(question);
        sendJson(res, 200, {answer : answer});
    }
    catch (err) {
        console.log("ask failed:", err.message);
        sendJson(res, 500, {error : "something went wrong, try again"});

    }
}

const server = http.createServer(function(req, res) {
    let pathname = new URL(req.url, "http://localhost").pathname;

    //api routes
    if (pathname == "/api/status") {
        sendJson(res, 200, {
            groqKey : Boolean(GROQ_API_KEY),
            tavilyKey : Boolean(TAVILY_API_KEY)
        });
        return;
    }

    if (pathname == "/api/ask" && req.method == "POST") {
    handleAsk(req, res);
    return;
    }

    serveFile(pathname, res);
});


server.listen(PORT, function() {
    console.log("running on http://localhost:" + PORT);
    console.log("Groq key:", GROQ_API_KEY ? "found" : "missing");
});

