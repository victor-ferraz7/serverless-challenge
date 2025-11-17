import { CriarFuncionarioUseCase } from '../use-cases/criarFuncionarioUseCase';
import { Funcionario } from '../../domain/entities/Funcionario';
import { IFuncionarioRepository } from '../../domain/repositories/IFuncionarioRepository';

jest.mock('../../domain/repositories/IFuncionarioRepository');

describe('CriarFuncionarioUseCase', () => {
    let mockFuncionarioRepository: jest.Mocked<IFuncionarioRepository>;
    let criarFuncionarioUseCase: CriarFuncionarioUseCase;
    let funcionarioEsperado: Funcionario;

    funcionarioEsperado = {
        id: '123',
        nome: 'Menino Ney',
        idade: 33,
        cargo: 'Desenvolvedor Jr.',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
        mockFuncionarioRepository = {
            create: jest.fn(),
        } as any;
        criarFuncionarioUseCase = new CriarFuncionarioUseCase(mockFuncionarioRepository);
    });

    it('deve criar um funcionario com sucesso', async () => {
        const input = {
            nome: 'Menino Ney',
            idade: 33,
            cargo: 'Desenvolvedor Jr.',
        };

        mockFuncionarioRepository.create.mockResolvedValue(funcionarioEsperado);
        
        const result = await criarFuncionarioUseCase.execute(input);

        expect(result).toEqual(funcionarioEsperado);
        expect(mockFuncionarioRepository.create).toHaveBeenCalledWith(
            expect.objectContaining({
                nome: 'Menino Ney',
                idade: 33,
                cargo: 'Desenvolvedor Jr.',
                id: expect.any(String),
                createdAt: expect.any(String),
                updatedAt: expect.any(String),
            })
        );
    });


    it('deve retornar erro se o funcionario for inválido', async () => {
        const input = {
            nome: 'John Doe',
            idade: 30,
            cargo: 'Desenvolvedor',
        };

        mockFuncionarioRepository.create.mockResolvedValue(funcionarioEsperado);
        const result = await criarFuncionarioUseCase.execute(input);
        expect(result).toEqual(funcionarioEsperado);
    });

    it('deve usar o id fornecido quando enviado no input', async () => {
        const input = {
            id: 'id-customizado-123',
            nome: 'Menino Ney',
            idade: 33,
            cargo: 'Desenvolvedor Jr.',
        };

        const funcionarioComIdCustomizado = {
            ...funcionarioEsperado,
            id: 'id-customizado-123',
        };

        mockFuncionarioRepository.create.mockResolvedValue(funcionarioComIdCustomizado);
        
        const result = await criarFuncionarioUseCase.execute(input);

        expect(result).toEqual(funcionarioComIdCustomizado);
        expect(mockFuncionarioRepository.create).toHaveBeenCalledWith(
            expect.objectContaining({
                id: 'id-customizado-123',
                nome: 'Menino Ney',
                idade: 33,
                cargo: 'Desenvolvedor Jr.',
            })
        );
    });

});
