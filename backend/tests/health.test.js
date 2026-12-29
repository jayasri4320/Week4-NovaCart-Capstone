import test from "node:test";
import assert from "node:assert/strict";
const base = process.env.API_URL || "http://localhost:5000";
test("health endpoint responds with service status", async () => {
  const response = await fetch(`${base}/api/health`);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.status, "ok");
});
test("product endpoint returns a products array", async () => {
  const response = await fetch(`${base}/api/products`);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.ok(Array.isArray(data.products));
});
