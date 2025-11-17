import { APIGatewayProxyEvent } from 'aws-lambda';
import { handler, resetDependencies } from '../handler';
import { DeletarFuncionarioUseCase } from '../../../application/use-cases/deletarFuncionarioUseCase';

jest.mock('../../../application/use-cases/deletarFuncionarioUseCase');
jest.mock('../../../infrastructure/database/DynamoDBFuncionarioRepository');

describe('deletarFuncionario Handler', () => {
  let mockDeletarFuncionarioUseCase: jest.Mocked<DeletarFuncionarioUseCase>;

  beforeEach(() => {
    resetDependencies();
    jest.clearAllMocks();
    mockDeletarFuncionarioUseCase = {
      execute: jest.fn(),
    } as any;

    (DeletarFuncionarioUseCase as jest.Mock).mockImplementation(() => mockDeletarFuncionarioUseCase);
  });

  it('deve deletar um funcionário com sucesso', async () => {
    const event: Partial<APIGatewayProxyEvent> = {
      httpMethod: 'DELETE',
      resource: '/funcionario/{id}',
      pathParameters: {
        id: '123',
      },
    };

    mockDeletarFuncionarioUseCase.execute.mockResolvedValue();

    const result = await handler(event as APIGatewayProxyEvent);

    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toEqual({
      message: 'Funcionário deletado com sucesso',
    });
  });

  it('deve retornar erro 400 quando ID não for fornecido', async () => {
    const event: Partial<APIGatewayProxyEvent> = {
      httpMethod: 'DELETE',
      resource: '/funcionario/{id}',
      pathParameters: null,
    };

    const result = await handler(event as APIGatewayProxyEvent);

    expect(result.statusCode).toBe(400);
    expect(JSON.parse(result.body)).toEqual({
      message: 'ID do funcionário é obrigatório',
    });
  });
});



