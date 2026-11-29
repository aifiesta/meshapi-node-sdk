import { test } from 'node:test';
import assert from 'node:assert/strict';
import type {
  ImageFrameOptions,
  VideoDimensions,
  McpServerOrgPermission,
  McpTool,
  SearchModeOptions,
  WebSearchImageOptions,
  WebSearchImagesResult,
} from '../src/types.v1_0_441.ts';

test('image frame options serialise as snake_case fields', () => {
  const opts: ImageFrameOptions = { frame_count: 4, frame_duration_ms: 250 };
  assert.deepEqual(JSON.parse(JSON.stringify(opts)), { frame_count: 4, frame_duration_ms: 250 });
});

test('video dimensions serialise as width and height', () => {
  const dims: VideoDimensions = { width: 1280, height: 720 };
  assert.deepEqual(JSON.parse(JSON.stringify(dims)), { width: 1280, height: 720 });
});

test('mcp tool shape', () => {
  const tool: McpTool = { type: 'mcp', server_label: 'docs', require_approval: 'never' };
  assert.equal(tool.type, 'mcp');
  assert.equal(tool.server_label, 'docs');
});

test('mcp server permissions', () => {
  const perms: McpServerOrgPermission[] = ['mcp_servers:read', 'mcp_servers:write'];
  assert.equal(perms.length, 2);
});

test('search mode and web search image options', () => {
  const s: SearchModeOptions = { mode: 'auto' };
  const w: WebSearchImageOptions = { include_images: true, include_image_descriptions: true };
  assert.equal(s.mode, 'auto');
  assert.equal(w.include_images, true);
});

test('web search images parse from a response body', () => {
  const body: WebSearchImagesResult = JSON.parse(
    '{"images":[{"url":"https://example.com/a.png","title":"A","description":null}]}',
  );
  assert.equal(body.images?.[0]?.url, 'https://example.com/a.png');
  const none: WebSearchImagesResult = JSON.parse('{"images":null}');
  assert.equal(none.images, null);
});
