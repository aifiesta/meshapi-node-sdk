import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isRedactedThinkingBlock,
  isThinkingBlock,
  reasoningBlocks,
  type AnthropicMessage,
} from '../src/messages-content';

test('redacted_thinking block is accepted in message content', () => {
  const message: AnthropicMessage = {
    role: 'assistant',
    content: [
      { type: 'thinking', thinking: 'step one', signature: 'sig' },
      { type: 'redacted_thinking', data: 'opaque' },
      { type: 'tool_use', id: 'tu_1', name: 'lookup', input: { q: 'x' } },
    ],
  };
  const blocks = message.content as Exclude<AnthropicMessage['content'], string>;
  assert.equal(isThinkingBlock(blocks[0]), true);
  assert.equal(isRedactedThinkingBlock(blocks[1]), true);
  assert.equal(isRedactedThinkingBlock(blocks[2]), false);
});

test('reasoningBlocks keeps original order and serialises unchanged', () => {
  const message: AnthropicMessage = {
    role: 'assistant',
    content: [
      { type: 'redacted_thinking', data: 'a' },
      { type: 'text', text: 'hi' },
      { type: 'thinking', thinking: 't', signature: 's' },
    ],
  };
  const out = reasoningBlocks(message);
  assert.deepEqual(out.map((b) => b.type), ['redacted_thinking', 'thinking']);
  assert.deepEqual(JSON.parse(JSON.stringify(out[0])), { type: 'redacted_thinking', data: 'a' });
});

test('reasoningBlocks returns nothing for string content', () => {
  assert.deepEqual(reasoningBlocks({ role: 'user', content: 'hello' }), []);
});
