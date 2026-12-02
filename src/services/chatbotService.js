import { aiChatService } from './aiChatService';

/**
 * chatbotService (alias ke aiChatService).
 * Front-End TIDAK pernah memanggil LLM langsung — hanya REST Back-End /api/v1/ai/chat.
 */
export const chatbotService = aiChatService;

export default chatbotService;
