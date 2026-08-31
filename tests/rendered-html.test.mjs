import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the finished learning app", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>태양·그림자 관계 기록국/);
  assert.match(html, /하루 기록 세 줄에서 함께 변한 관계를 찾아요/);
  assert.match(html, /태양을 직접 보지 않아요\. 그림자를 이용해요/);
  assert.match(html, /안전 약속 3가지를 모두 확인하면 시작할 수 있어요/);
  assert.match(html, /업데이트 내역/);
  assert.match(html, /2026-08-31/);
  assert.match(html, /v1\.3\.0/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|Starter Project/);
});
