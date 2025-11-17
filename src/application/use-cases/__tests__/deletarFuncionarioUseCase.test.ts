import { DeletarFuncionarioUseCase } from '../deletarFuncionarioUseCase';
import { IFuncionarioRepository } from '../../../domain/repositories/IFuncionarioRepository';
import { Funcionario } from '../../../domain/entities/Funcionario';

describe('DeletarFuncionarioUseCase', () => {
  let deletarFuncionarioUseCase: DeletarFuncionarioUseCase;
  let mockRepository: jest.Mocked<IFuncionarioRepository>;

  beforeEach(() => {
    mockRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    deletarFuncionarioUseCase = new DeletarFuncionarioUseCase(mockRepository);
  });

  it('deve deletar um funcionário com sucesso', async () => {
    const funcionarioId = '123';
    const funcionarioExistente: Funcionario = {
      id: funcionarioId,
      nome: 'Haaland',
      idade: 30,
      cargo: 'Desenvolvedor',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    };

    mockRepository.findById.mockResolvedValue(funcionarioExistente);
    mockRepository.delete.mockResolvedValue();

    await deletarFuncionarioUseCase.execute(funcionarioId);

    expect(mockRepository.findById).toHaveBeenCalledWith(funcionarioId);
    expect(mockRepository.delete).toHaveBeenCalledWith(funcionarioId);
    expect(mockRepository.delete).toHaveBeenCalledTimes(1);
  });

  it('deve lançar erro quando funcionário não for encontrado', async () => {
    const funcionarioId = '999';

    mockRepository.findById.mockResolvedValue(null);

    await expect(deletarFuncionarioUseCase.execute(funcionarioId)).rejects.toThrow(
      'Funcionário não encontrado'
    );

    expect(mockRepository.delete).not.toHaveBeenCalled();
  });

  it('deve lançar erro quando ID estiver vazio', async () => {
    await expect(deletarFuncionarioUseCase.execute('')).rejects.toThrow(
      'ID do funcionário é obrigatório'
    );

    expect(mockRepository.delete).not.toHaveBeenCalled();
  });
});




