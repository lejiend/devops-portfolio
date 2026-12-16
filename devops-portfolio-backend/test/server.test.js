"use strict";

const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { createServer } = require("../src/server");

const server = createServer();
let baseUrl;

before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("serves the portfolio and its individual data collections", async () => {
  const portfolioResponse = await fetch(`${baseUrl}/api/portfolio`);
  assert.equal(portfolioResponse.status, 200);
  assert.equal(portfolioResponse.headers.get("access-control-allow-origin"), "*");

  const portfolio = await portfolioResponse.json();
  assert.equal(portfolio.profile.name, "lejiend");
  assert.equal(portfolio.profile.age, 31);
  assert.ok(portfolio.skills.includes("AWS EC2"));

  const projectsResponse = await fetch(`${baseUrl}/api/projects`);
  const projects = await projectsResponse.json();
  assert.equal(projects[0].id, "aws-ec2-portfolio-deployment");
});

test("serves the API landing page at the root path", async () => {
  const response = await fetch(`${baseUrl}/`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.match(await response.text(), /AVAILABLE ROUTES/);
});

test("returns JSON errors for unknown paths and unsupported methods", async () => {
  const missingResponse = await fetch(`${baseUrl}/api/missing`);
  assert.equal(missingResponse.status, 404);
  assert.deepEqual(await missingResponse.json(), { error: "Not found" });

  const methodResponse = await fetch(`${baseUrl}/api/skills`, { method: "POST" });
  assert.equal(methodResponse.status, 405);
  assert.deepEqual(await methodResponse.json(), { error: "Method not allowed" });
});

test("supports browser preflight requests", async () => {
  const response = await fetch(`${baseUrl}/api/portfolio`, { method: "OPTIONS" });
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-methods"), "GET, OPTIONS");
});
