import { Message } from "../entitites/Message";

export interface ChatRepository {
    sendMessage(userMessage: string, history: Message[]): Promise<string>;
}