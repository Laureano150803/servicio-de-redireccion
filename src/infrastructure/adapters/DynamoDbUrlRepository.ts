import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";
import { IUrlRepository, UrlModel } from "../../domain/models/UrlModel";

export class DynamoDbUrlRepository implements IUrlRepository {
    private docClient: DynamoDBDocumentClient;
    private tableName: string;

    constructor() {
        const client = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });
        this.docClient = DynamoDBDocumentClient.from(client);
        this.tableName = process.env.TABLE_NAME || "UrlsTable";
    }

    async findById(id: string): Promise<UrlModel | null> {
        const command = new GetCommand({
            TableName: this.tableName,
            Key: { id }
        });
        const response = await this.docClient.send(command);
        return response.Item ? (response.Item as UrlModel) : null;
    }
}