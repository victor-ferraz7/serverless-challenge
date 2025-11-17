import { DynamoDBDocumentClient, PutCommand  } from '@aws-sdk/lib-dynamodb';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { IFuncionarioRepository } from '../../domain/repositories/IFuncionarioRepository';
import { Funcionario } from '../../domain/entities/Funcionario';

export class DynamoDBFuncionarioRepository implements IFuncionarioRepository {
    private readonly client: DynamoDBDocumentClient;
    private readonly tableName: string;

    constructor() {
        const dynamoDBClient = new DynamoDBClient({
            region: process.env.AWS_REGION || 'us-east-1',
        });
        this.client = DynamoDBDocumentClient.from(dynamoDBClient);
        this.tableName = process.env.TABELA_FUNCIONARIOS || 'funcionarios';
    }

    async create(funcionario: Funcionario): Promise<Funcionario> {
        await this.client.send(new PutCommand({
            TableName: this.tableName,
            Item: funcionario
        }));
        return funcionario;
    }
}