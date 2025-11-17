import { APIGatewayProxyEvent } from 'aws-lambda';
import { handler, resetDependencies } from '../handler';
import { ListarFuncionariosUseCase } from '../../../application/use-cases/listarFuncionariosUseCase';

jest.mock('../../../application/use-cases/listarFuncionariosUseCase');
jest.mock('../../../infrastructure/database/DynamoDBFuncionarioRepository');

describe('listarFuncionarios Handler', () => {
  let mockListarFuncionariosUseCase: jest.Mocked<ListarFuncionariosUseCase>;

  beforeEach(() => {
    jest.clearAllMocks();
    resetDependencies();
    mockListarFuncionariosUseCase = {
      execute: jest.fn(),
    } as any;

    (ListarFuncionariosUseCase as jest.Mock).mockImplementation(() => mockListarFuncionariosUseCase);
  });

  it('deve retornar uma lista de funcionários com sucesso', async () => {
    const event: Partial<APIGatewayProxyEvent> = {
      httpMethod: 'GET',
      resource: '/funcionarios',
    };

    const funcionarios = [
      {
        id: '1',
        nome: 'Haaland',
        idade: 30,
        cargo: 'Desenvolvedor',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
      {
        id: '2',
        nome: 'Alvarez',
        idade: 25,
        cargo: 'Designer',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
    ];

    mockListarFuncionariosUseCase.execute.mockResolvedValue(funcionarios);

    const result = await handler(event as APIGatewayProxyEvent);

    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toEqual({
      data: funcionarios,
      count: 2,
    });
  });

  it('deve retornar uma lista vazia quando não houver funcionários', async () => {
    const event: Partial<APIGatewayProxyEvent> = {
      httpMethod: 'GET',
      resource: '/funcionarios',
    };

    mockListarFuncionariosUseCase.execute.mockResolvedValue([]);

    const result = await handler(event as APIGatewayProxyEvent);

    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toEqual({
      data: [],
      count: 0,
    });
  });
});



