import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";

const baseUrl = process.env.BASE_URL ?? "http://127.0.0.1:3099/posts/alpha";
const userAgents = {
  browser:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/537.36 Chrome/124 Safari/537.36",
  googlebot:
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Googlebot/2.1; +http://www.google.com/bot.html) Safari/537.36",
  bingbot:
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Safari/537.36",
};

function curl(userAgent) {
  return new Promise((resolve, reject) => {
    const child = spawn("curl", ["-sS", "-A", userAgent, baseUrl], {
      stdio: ["ignore", "pipe", "inherit"],
    });
    let body = "";
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      body += chunk;
    });
    child.on("exit", (code) => {
      if (code === 0) {
        resolve(body);
      } else {
        reject(new Error(`curl exited ${code}`));
      }
    });
  });
}

for (const [name, userAgent] of Object.entries(userAgents)) {
  const html = await curl(userAgent);
  const headEnd = html.indexOf("</head>");
  const head = headEnd >= 0 ? html.slice(0, headEnd + "</head>".length) : "";
  console.log(name, {
    titleInHead: head.includes("<title>Post alpha</title>"),
    hiddenMetadataWrapper: html.includes("<div hidden=\"\">"),
    bodyTitleIndex: html.indexOf("<title>Post alpha</title>"),
    bytes: Buffer.byteLength(html),
  });
}
