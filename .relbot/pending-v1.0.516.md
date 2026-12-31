# Release v1.0.516

> ⚠️ Breaking changes in this release.

## Endpoints added

- GET /v1/mcp-registry/approved

## Endpoints changed

- POST /v1/rerank -> 404

## Schemas changed

- AnthropicCountTokensRequest.context_management
- AnthropicMessage.content: anyOf[array[anyOf[#/components/schemas/ImageBlock, #/components/schemas/TextBlock, #/components/schemas/ThinkingBlock, #/components/schemas/ToolResultBlock, #/components/schemas/ToolUseBlock]], string] -> anyOf[array[anyOf[#/components/schemas/ImageBlock, #/components/schemas/RedactedThinkingBlock, #/components/schemas/ServerToolUseBlock, #/components/schemas/TextBlock, #/components/schemas/ThinkingBlock, #/components/schemas/ToolResultBlock, #/components/schemas/ToolSearchResultBlock, #/components/schemas/ToolUseBlock]], string]
- AnthropicMessagesRequest.context_management
- RerankResponse — every operation returning or accepting it changes shape
- RerankResult — every operation returning or accepting it changes shape
- RerankSpan — every operation returning or accepting it changes shape
- RerankUsage — every operation returning or accepting it changes shape

_STUB: this is a generated placeholder; full reference, changelog and SDK content is produced by a later automated step._
