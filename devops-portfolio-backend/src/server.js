"use strict";

const { createServer: createHttpServer } = require("node:http");
const { readFileSync } = require("node:fs");
const path = require("node:path");

const portfolioPath = path.join(__dirname, "..", "data", "portfolio.json");
const landingPagePath = path.join(__dirname, "..", "public", "index.html");

function loadPortfolio() {
  return JSON.parse(readFileSync(portfolioPath, "utf8"));
}

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Content-Type": "application/json; charset=utf-8"
  });
  response.end(JSON.stringify(data));
}

function sendLandingPage(response, html) {
  response.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "X-Content-Type-Options": "nosniff"
  });
  response.end(html);
}

function createServer() {
  const portfolio = loadPortfolio();
  const landingPage = readFileSync(landingPagePath, "utf8");
  const routes = new Map([
    ["/api/portfolio", () => portfolio],
    ["/api/profile", () => portfolio.profile],
    ["/api/skills", () => portfolio.skills],
    ["/api/projects", () => portfolio.projects],
    ["/api/resume-bullets", () => portfolio.resumeBullets],
    ["/api/health", () => ({ status: "ok" })]
  ]);

  return createHttpServer((request, response) => {
    if (request.method === "OPTIONS") {
      response.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS"
      });
      response.end();
      return;
    }

    if (request.method !== "GET") {
      sendJson(response, 405, { error: "Method not allowed" });
      return;
    }

    const pathname = new URL(request.url, "http://localhost").pathname;

    if (pathname === "/") {
      sendLandingPage(response, landingPage);
      return;
    }

    const getData = routes.get(pathname);

    if (!getData) {
      sendJson(response, 404, { error: "Not found" });
      return;
    }

    sendJson(response, 200, getData());
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3001);
  const host = process.env.HOST || "0.0.0.0";
  createServer().listen(port, host, () => {
    console.log(`Portfolio API listening on http://${host}:${port}`);
  });
}

module.exports = { createServer };
