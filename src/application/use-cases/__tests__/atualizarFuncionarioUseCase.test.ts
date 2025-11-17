import { AtualizarFuncionarioUseCase } from '../atualizarFuncionarioUseCase';
import { IFuncionarioRepository } from '../../../domain/repositories/IFuncionarioRepository';
import { Funcionario } from '../../../domain/entities/Funcionario';

describe('AtualizarFuncionarioUseCase', () => {
  let atualizarFuncionarioUseCase: AtualizarFuncionarioUseCase;
  let mockRepository: jest.Mocked<IFuncionarioRepository>;

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    } as unknown as jest.Mocked<IFuncionarioRepository>;

    atualizarFuncionarioUseCase = new AtualizarFuncionarioUseCase(mockRepository);
  });

  it('deve atualizar um funcionário com sucesso', async () => {
    const funcionarioId = '123';
    const funcionarioAtualizado: Funcionario = {
      id: funcionarioId,
      nome: 'João Silva',
      idade: 30,
      cargo: 'Desenvolvedor',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    };

    const updateData = {
      nome: 'João Silva Santos',
      idade: 31,
    };

    mockRepository.findById.mockResolvedValue(funcionarioAtualizado);
    mockRepository.update.mockResolvedValue(funcionarioAtualizado);

    const result = await atualizarFuncionarioUseCase.execute(funcionarioId, updateData);

    expect(result).toEqual(funcionarioAtualizado);
    expect(mockRepository.findById).toHaveBeenCalledWith(funcionarioId);
    expect(mockRepository.update).toHaveBeenCalledWith(
      funcionarioId,
      expect.objectContaining({
        ...updateData,
        updatedAt: expect.any(String),
      })
    );
  });

  it('deve lançar erro quando funcionário não for encontrado', async () => {
    const funcionarioId = '999';
    const updateData = { nome: 'Novo Nome' };

    mockRepository.findById.mockResolvedValue(null);

    await expect(atualizarFuncionarioUseCase.execute(funcionarioId, updateData)).rejects.toThrow(
      'Funcionário não encontrado'
    );
  });

  it('deve lançar erro quando ID estiver vazio', async () => {
    const updateData = { nome: 'Novo Nome' };

    await expect(atualizarFuncionarioUseCase.execute('', updateData)).rejects.toThrow(
      'ID do funcionário é obrigatório'
    );
  });

  it('deve atualizar apenas o campo fornecido', async () => {
    const funcionarioId = '123';
    const funcionarioExistente: Funcionario = {
      id: funcionarioId,
      nome: 'João Silva',
      idade: 30,
      cargo: 'Desenvolvedor',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    };

    const updateData = { cargo: 'Senior Developer' };

    mockRepository.findById.mockResolvedValue(funcionarioExistente);
    mockRepository.update.mockResolvedValue({
      ...funcionarioExistente,
      ...updateData,
    });

    await atualizarFuncionarioUseCase.execute(funcionarioId, updateData);

    expect(mockRepository.update).toHaveBeenCalledWith(
      funcionarioId,
      expect.objectContaining({
        cargo: 'Senior Developer',
        updatedAt: expect.any(String),
      })
    );
  });
});




