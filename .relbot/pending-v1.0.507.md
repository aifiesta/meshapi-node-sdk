# Release v1.0.507

> ⚠️ Breaking changes in this release.

## Endpoints changed

- POST /v1/rerank -> 404

## Schemas changed

- AnthropicMessage.content: anyOf[array[anyOf[#/components/schemas/ImageBlock, #/components/schemas/TextBlock, #/components/schemas/ThinkingBlock, #/components/schemas/ToolResultBlock, #/components/schemas/ToolUseBlock]], string] -> anyOf[array[anyOf[#/components/schemas/ImageBlock, #/components/schemas/RedactedThinkingBlock, #/components/schemas/TextBlock, #/components/schemas/ThinkingBlock, #/components/schemas/ToolResultBlock, #/components/schemas/ToolUseBlock]], string]
- RerankResponse — every operation returning or accepting it changes shape
- RerankResult — every operation returning or accepting it changes shape
- RerankSpan — every operation returning or accepting it changes shape
- RerankUsage — every operation returning or accepting it changes shape

_STUB: this is a generated placeholder; full reference, changelog and SDK content is produced by a later automated step._
