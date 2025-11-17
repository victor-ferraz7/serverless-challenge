import { DynamoDBDocumentClient, GetCommand, PutCommand, ScanCommand, UpdateCommand, DeleteCommand  } from '@aws-sdk/lib-dynamodb';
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

    async findById(id: string): Promise<Funcionario | null> {
        const result = await this.client.send(
          new GetCommand({
            TableName: this.tableName,
            Key: { id },
          })
        );
    
        return (result.Item as Funcionario) || null;
      }


      async findAll(): Promise<Funcionario[]> {
        const result = await this.client.send(
          new ScanCommand({
            TableName: this.tableName,
          })
        );
    
        return (result.Items as Funcionario[]) || [];
      }
    
      async update(id: string, funcionario: Partial<Funcionario>): Promise<Funcionario> {
        const updateExpression: string[] = [];
        const expressionAttributeNames: Record<string, string> = {};
        const expressionAttributeValues: Record<string, any> = {};
    
        if (funcionario.nome !== undefined) {
          updateExpression.push('#nome = :nome');
          expressionAttributeNames['#nome'] = 'nome';
          expressionAttributeValues[':nome'] = funcionario.nome;
        }
    
        if (funcionario.idade !== undefined) {
          updateExpression.push('#idade = :idade');
          expressionAttributeNames['#idade'] = 'idade';
          expressionAttributeValues[':idade'] = funcionario.idade;
        }
    
        if (funcionario.cargo !== undefined) {
          updateExpression.push('#cargo = :cargo');
          expressionAttributeNames['#cargo'] = 'cargo';
          expressionAttributeValues[':cargo'] = funcionario.cargo;
        }
    
        if (funcionario.updatedAt !== undefined) {
          updateExpression.push('updatedAt = :updatedAt');
          expressionAttributeValues[':updatedAt'] = funcionario.updatedAt;
        }
    
        if (updateExpression.length === 0) {
          const existing = await this.findById(id);
          if (!existing) {
            throw new Error('Funcionário não encontrado');
          }
          return existing;
        }
    
        await this.client.send(
          new UpdateCommand({
            TableName: this.tableName,
            Key: { id },
            UpdateExpression: `SET ${updateExpression.join(', ')}`,
            ExpressionAttributeNames: Object.keys(expressionAttributeNames).length > 0 ? expressionAttributeNames : undefined,
            ExpressionAttributeValues: expressionAttributeValues,
            ReturnValues: 'ALL_NEW',
          })
        );
    
        const updated = await this.findById(id);
        if (!updated) {
          throw new Error('Erro ao atualizar funcionário');
        }
    
        return updated;
      }

    async delete(id: string): Promise<void> {
        await this.client.send(
          new DeleteCommand({
            TableName: this.tableName,
            Key: { id },
          })
        );
      }
    
    
}