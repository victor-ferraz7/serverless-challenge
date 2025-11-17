import { ObterFuncionarioUseCase } from '../obterFuncionarioUseCase';
import { IFuncionarioRepository } from '../../../domain/repositories/IFuncionarioRepository';
import { Funcionario } from '../../../domain/entities/Funcionario';

describe('GetEmployeeUseCase', () => {
  let obterFuncionarioUseCase: ObterFuncionarioUseCase;
  let mockRepository: jest.Mocked<IFuncionarioRepository>;

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
    } as unknown as jest.Mocked<IFuncionarioRepository>;

    obterFuncionarioUseCase = new ObterFuncionarioUseCase(mockRepository);
  });

  it('deve retornar um funcionário quando encontrado', async () => {
    const funcionarioId = '123';
    const funcionarioEsperado: Funcionario = {
      id: funcionarioId,
      nome: 'Pogba',
      idade: 30,
      cargo: 'Desenvolvedor',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    };

    mockRepository.findById.mockResolvedValue(funcionarioEsperado);

    const result = await obterFuncionarioUseCase.execute(funcionarioId);

    expect(result).toEqual(funcionarioEsperado);
    expect(mockRepository.findById).toHaveBeenCalledWith(funcionarioId);
    expect(mockRepository.findById).toHaveBeenCalledTimes(1);
  });

  it('deve retornar null quando funcionário não for encontrado', async () => {
    const funcionarioId = '999';

    mockRepository.findById.mockResolvedValue(null);

    const result = await obterFuncionarioUseCase.execute(funcionarioId);

    expect(result).toBeNull();
    expect(mockRepository.findById).toHaveBeenCalledWith(funcionarioId);
  });

  it('deve lançar erro quando ID estiver vazio', async () => {
    await expect(obterFuncionarioUseCase.execute('')).rejects.toThrow('ID do funcionário é obrigatório');
    await expect(obterFuncionarioUseCase.execute('   ')).rejects.toThrow('ID do funcionário é obrigatório');
  });
});




