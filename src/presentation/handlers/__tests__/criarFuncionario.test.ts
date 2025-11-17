import { APIGatewayProxyEvent } from "aws-lambda";
import {CriarFuncionarioUseCase} from "../../../application/use-cases/criarFuncionarioUseCase";

jest.mock('../../../application/use-cases/criarFuncionarioUseCase');
jest.mock('../../../infrastructure/database/DynamoDBFuncionarioRepository');

describe('CriarFuncionario Handler', () => {

    let mockCreateFuncionarioUseCase: jest.Mocked<CriarFuncionarioUseCase>;
    let handler: any;
    let resetDependencies: () => void;

    beforeEach(async () => {
        jest.clearAllMocks();
        mockCreateFuncionarioUseCase = {
            execute: jest.fn(),
        } as any;
        (CriarFuncionarioUseCase as jest.Mock).mockImplementation(() => mockCreateFuncionarioUseCase);
        if (!handler) {
            const handlerModule = await import("../handler");
            handler = handlerModule.handler;
            resetDependencies = handlerModule.resetDependencies;
        }
        resetDependencies();
    });

    it('deve criar um funcionario com sucesso', async () => {
        resetDependencies();
        mockCreateFuncionarioUseCase.execute.mockReset();
        
        const event = {
            httpMethod: 'POST',
            resource: '/funcionario',
            body: JSON.stringify({
                id: '123',
                nome: 'Menino Ney',
                idade: 30,
                cargo: 'Desenvolvedor JR.',
            }),
        } as APIGatewayProxyEvent;

        const funcionarioEsperado = {
            id: '123',
            nome: 'Menino Ney',
            idade: 30,
            cargo: 'Desenvolvedor JR.',
            createdAt: expect.any(String),
            updatedAt: expect.any(String),
        };

        mockCreateFuncionarioUseCase.execute.mockResolvedValue(funcionarioEsperado);
        const result = await handler(event);
        expect(result.statusCode).toBe(201);
        expect(mockCreateFuncionarioUseCase.execute).toHaveBeenCalledWith({ id: '123', nome: 'Menino Ney', idade: 30, cargo: 'Desenvolvedor JR.' });
    });

    it('deve retornar erro 400 se o corpo da requisição for inválido', async () => {
        const event = {
            httpMethod: 'POST',
            resource: '/funcionario',
            body: JSON.stringify({
                id: '123',
                nome: 'Ronaldo Fenômeno',
                idade: 47,
            }),
        } as APIGatewayProxyEvent;
        const result = await handler(event);
        expect(result.statusCode).toBe(400);
        expect(result.body).toBe(JSON.stringify({ message: 'Campos obrigatórios: nome, idade e cargo' }));
    });

    it('deve retornar erro 500 se ocorrer um erro interno', async () => {
        resetDependencies();
        const error = new Error('Erro interno do servidor');
        mockCreateFuncionarioUseCase.execute.mockReset();
        mockCreateFuncionarioUseCase.execute.mockRejectedValue(error);
        
        const event = {
            httpMethod: 'POST',
            resource: '/funcionario',
            body: JSON.stringify({
                id: '123',
                nome: 'Cafú da Silva',
                idade: 40,
                cargo: 'Desenvolvedor SR.',
            }),
        } as APIGatewayProxyEvent;
        
        const result = await handler(event);
        
        expect(mockCreateFuncionarioUseCase.execute).toHaveBeenCalledWith({ id: '123', nome: 'Cafú da Silva', idade: 40, cargo: 'Desenvolvedor SR.' });
        expect(result.statusCode).toBe(500);
        expect(result.body).toBe(JSON.stringify({ message: 'Erro interno do servidor' }));
    });
});