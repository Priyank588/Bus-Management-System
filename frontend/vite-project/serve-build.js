const http = require("http");
const fs = require("fs");
const path = require("path");

const buildDir = path.join(__dirname, "build");
const port = process.env.PORT || 3002;

const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

const server = http.createServer((req, res) => {
  try {
    let reqPath = req.url.split("?")[0];
    if (reqPath === "/" || reqPath === "") reqPath = "/index.html";
    const filePath = path.join(buildDir, decodeURI(reqPath));

    if (!filePath.startsWith(buildDir)) {
      res.statusCode = 400;
      return res.end("Bad request");
    }

    fs.stat(filePath, (err, stats) => {
      if (!err && stats.isFile()) {
        const ext = path.extname(filePath);
        res.writeHead(200, {
          "Content-Type": mime[ext] || "application/octet-stream",
        });
        fs.createReadStream(filePath).pipe(res);
      } else {
        // fallback to index.html for SPA routing
        const indexPath = path.join(buildDir, "index.html");
        fs.readFile(indexPath, (err2, data) => {
          if (err2) {
            res.statusCode = 500;
            return res.end("Build not found. Please run npm run build");
          }
          res.writeHead(200, { "Content-Type": "text/html" });
          res.end(data);
        });
      }
    });
  } catch (e) {
    res.statusCode = 500;
    res.end("Server error");
  }
});

server.listen(port, () => {
  console.log(`Serving build folder at http://localhost:${port}`);
});
