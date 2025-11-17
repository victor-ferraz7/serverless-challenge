import { APIGatewayProxyEvent } from 'aws-lambda';
import { handler, resetDependencies } from '../handler';
import { AtualizarFuncionarioUseCase } from '../../../application/use-cases/atualizarFuncionarioUseCase';

jest.mock('../../../application/use-cases/atualizarFuncionarioUseCase');
jest.mock('../../../application/use-cases/obterFuncionarioUseCase');
jest.mock('../../../infrastructure/database/DynamoDBFuncionarioRepository');

describe('updateEmployee Handler', () => {
  let mockUpdateEmployeeUseCase: jest.Mocked<AtualizarFuncionarioUseCase>;

  beforeEach(() => {
    jest.clearAllMocks();
    resetDependencies();
    mockUpdateEmployeeUseCase = {
      execute: jest.fn(),
    } as any;

    (AtualizarFuncionarioUseCase as jest.Mock).mockImplementation(() => mockUpdateEmployeeUseCase);
  });

  it('deve atualizar um funcionário com sucesso', async () => {
    const event: Partial<APIGatewayProxyEvent> = {
      httpMethod: 'PUT',
      resource: '/funcionario/{id}',
      pathParameters: {
        id: '123',
      },
      body: JSON.stringify({
        nome: 'João Silva Santos',
        idade: 31,
      }),
    };

    const funcionarioAtualizado = {
      id: '123',
      nome: 'João Silva Santos',
      idade: 31,
      cargo: 'Desenvolvedor',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-02T00:00:00.000Z',
    };

    mockUpdateEmployeeUseCase.execute.mockResolvedValue(funcionarioAtualizado);

    const result = await handler(event as APIGatewayProxyEvent);

    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toEqual({
      message: 'Funcionário atualizado com sucesso',
      data: funcionarioAtualizado,
    });
    expect(result.headers?.['Access-Control-Allow-Origin']).toBe('*');
  });

  it('deve retornar erro 400 quando ID não for fornecido', async () => {
    const event: Partial<APIGatewayProxyEvent> = {
      httpMethod: 'PUT',
      resource: '/funcionario/{id}',
      pathParameters: null,
      body: JSON.stringify({ nome: 'Novo Nome' }),
    };

    const result = await handler(event as APIGatewayProxyEvent);

    expect(result.statusCode).toBe(400);
    expect(JSON.parse(result.body)).toEqual({
      message: 'ID do funcionário é obrigatório',
    });
  });

  it('deve retornar erro 400 quando corpo da requisição estiver vazio', async () => {
    const event: Partial<APIGatewayProxyEvent> = {
      httpMethod: 'PUT',
      resource: '/funcionario/{id}',
      pathParameters: {
        id: '123',
      },
      body: null,
    };

    const result = await handler(event as APIGatewayProxyEvent);

    expect(result.statusCode).toBe(400);
    expect(JSON.parse(result.body)).toEqual({
      message: 'Corpo da requisição é obrigatório',
    });
  });

  it('deve retornar erro 400 quando nenhum campo for fornecido para atualização', async () => {
    const event: Partial<APIGatewayProxyEvent> = {
      httpMethod: 'PUT',
      resource: '/funcionario/{id}',
      pathParameters: {
        id: '123',
      },
      body: JSON.stringify({}),
    };

    const result = await handler(event as APIGatewayProxyEvent);

    expect(result.statusCode).toBe(400);
    expect(JSON.parse(result.body)).toEqual({
      message: 'Pelo menos um campo deve ser fornecido para atualização',
    });
  });

  it('deve retornar erro 404 quando funcionário não for encontrado', async () => {
    const event: Partial<APIGatewayProxyEvent> = {
      httpMethod: 'PUT',
      resource: '/funcionario/{id}',
      pathParameters: {
        id: '999',
      },
      body: JSON.stringify({ nome: 'Novo Nome' }),
    };

    mockUpdateEmployeeUseCase.execute.mockRejectedValue(new Error('Funcionário não encontrado'));

    const result = await handler(event as APIGatewayProxyEvent);

    expect(result.statusCode).toBe(404);
    expect(JSON.parse(result.body).message).toBe('Funcionário não encontrado');
  });
});



