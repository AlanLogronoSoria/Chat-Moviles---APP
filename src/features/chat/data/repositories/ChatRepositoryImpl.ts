import { Message } from "../../domain/entitites/Message";
import { ChatRepository } from "../../domain/repositories/ChatRepository";
import { GeminiDataSource } from "../datasources/GeminiDataSource";

export class ChatRepositoryImpl implements ChatRepository {
  private dataSource: GeminiDataSource;

    constructor() {
        this.dataSource = new GeminiDataSource();
    }

    async sendMessage(userMessage: string, history: Message[]): Promise<string> {
        return this.dataSource.generateResponse(userMessage, history);
    }
}