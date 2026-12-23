// ---------------------------------------------------------------------------
// Anthropic-style message content blocks (`AnthropicMessage.content`)
// ---------------------------------------------------------------------------

/** Plain text content. */
export interface TextBlock {
  type: 'text';
  text: string;
}

/** Image content, sent inline as base64 or by URL. */
export interface ImageBlock {
  type: 'image';
  source:
    | { type: 'base64'; media_type: string; data: string }
    | { type: 'url'; url: string };
}

/**
 * A signed reasoning block returned by Claude.
 *
 * Send it back unchanged, in its original position, on the next turn of a
 * tool-using conversation so the model keeps its reasoning between steps.
 */
export interface ThinkingBlock {
  type: 'thinking';
  thinking: string;
  signature: string;
}

/**
 * A reasoning block whose content is encrypted by the provider.
 *
 * Treat `data` as opaque: send the block back unchanged, in its original
 * position, alongside any `thinking` blocks from the same assistant turn.
 */
export interface RedactedThinkingBlock {
  type: 'redacted_thinking';
  data: string;
}

/** A tool call made by the assistant. */
export interface ToolUseBlock {
  type: 'tool_use';
  id: string;
  name: string;
  input: Record<string, unknown>;
}

/** The result of a tool call, sent by the caller. */
export interface ToolResultBlock {
  type: 'tool_result';
  tool_use_id: string;
  content?: string | Array<TextBlock | ImageBlock>;
  is_error?: boolean;
}

/** Any block accepted in `AnthropicMessage.content`. */
export type AnthropicContentBlock =
  | ImageBlock
  | RedactedThinkingBlock
  | TextBlock
  | ThinkingBlock
  | ToolResultBlock
  | ToolUseBlock;

/** A single message in an Anthropic-style conversation. */
export interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string | AnthropicContentBlock[];
}

/** Returns true when `block` is a `thinking` block. */
export function isThinkingBlock(block: AnthropicContentBlock): block is ThinkingBlock {
  return block.type === 'thinking';
}

/** Returns true when `block` is a `redacted_thinking` block. */
export function isRedactedThinkingBlock(
  block: AnthropicContentBlock,
): block is RedactedThinkingBlock {
  return block.type === 'redacted_thinking';
}

/**
 * Returns the reasoning blocks (`thinking` and `redacted_thinking`) of a
 * message in their original order, ready to be sent back on the next turn.
 */
export function reasoningBlocks(
  message: AnthropicMessage,
): Array<ThinkingBlock | RedactedThinkingBlock> {
  if (typeof message.content === 'string') return [];
  return message.content.filter(
    (b): b is ThinkingBlock | RedactedThinkingBlock =>
      isThinkingBlock(b) || isRedactedThinkingBlock(b),
  );
}
