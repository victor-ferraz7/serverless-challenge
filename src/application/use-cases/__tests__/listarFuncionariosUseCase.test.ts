import { ListarFuncionariosUseCase } from '../listarFuncionariosUseCase';
import { IFuncionarioRepository } from '../../../domain/repositories/IFuncionarioRepository';
import { Funcionario } from '../../../domain/entities/Funcionario';

describe('ListarFuncionariosUseCase', () => {
  let listarFuncionariosUseCase: ListarFuncionariosUseCase;
  let mockRepository: jest.Mocked<IFuncionarioRepository>;

  beforeEach(() => {
    mockRepository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    listarFuncionariosUseCase = new ListarFuncionariosUseCase(mockRepository);
  });

  it('deve retornar uma lista de funcionários', async () => {
    const funcionarios: Funcionario[] = [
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

    mockRepository.findAll.mockResolvedValue(funcionarios);

    const result = await listarFuncionariosUseCase.execute();

    expect(result).toEqual(funcionarios);
    expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
  });

  it('deve retornar uma lista vazia quando não houver funcionários', async () => {
    mockRepository.findAll.mockResolvedValue([]);

    const result = await listarFuncionariosUseCase.execute();

    expect(result).toEqual([]);
    expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
  });
});




