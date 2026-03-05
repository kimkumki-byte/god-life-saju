import Anthropic from '@anthropic-ai/sdk';

// 공통 Claude API 클라이언트 — 각 API route에서 재사용
export const claudeClient = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});
