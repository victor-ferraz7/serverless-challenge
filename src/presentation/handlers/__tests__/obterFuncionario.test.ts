import { APIGatewayProxyEvent } from 'aws-lambda';
import { handler } from '../handler';
import { ObterFuncionarioUseCase } from '../../../application/use-cases/obterFuncionarioUseCase';

jest.mock('../../../application/use-cases/obterFuncionarioUseCase');
jest.mock('../../../infrastructure/database/DynamoDBFuncionarioRepository');

describe('obterFuncionario Handler', () => {
  let mockObterFuncionarioUseCase: jest.Mocked<ObterFuncionarioUseCase>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockObterFuncionarioUseCase = {
      execute: jest.fn(),
    } as any;

    (ObterFuncionarioUseCase as jest.Mock).mockImplementation(() => mockObterFuncionarioUseCase);
  });

  it('deve retornar um funcionário com sucesso', async () => {
    const event: Partial<APIGatewayProxyEvent> = {
      httpMethod: 'GET',
      resource: '/funcionario/{id}',
      pathParameters: {
        id: '123',
      },
    };

    const funcionarioEsperado = {
      id: '123',
      nome: 'Haaland',
      idade: 30,
      cargo: 'Desenvolvedor',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    };

    mockObterFuncionarioUseCase.execute.mockResolvedValue(funcionarioEsperado);

    const result = await handler(event as APIGatewayProxyEvent);

    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toEqual({
      data: funcionarioEsperado,
    });
  });

  it('deve retornar erro 400 quando ID não for fornecido', async () => {
    const event: Partial<APIGatewayProxyEvent> = {
      httpMethod: 'GET',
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



