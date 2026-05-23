import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { IClickRepository } from "../../domain/models/UrlModel";

export class DynamoDbClickRepository implements IClickRepository {
    private docClient: DynamoDBDocumentClient;
    private tableName: string;

    constructor() {
        const client = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });
        this.docClient = DynamoDBDocumentClient.from(client);
        this.tableName = process.env.CLICKS_TABLE_NAME || "ClicksTable";
    }

    async saveClick(urlId: string): Promise<void> {
        const command = new PutCommand({
            TableName: this.tableName,
            Item: {
                urlId: urlId,
                timestamp: new Date().toISOString()
            }
        });
        await this.docClient.send(command);
    }
}