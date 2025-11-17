import { Funcionario } from '../../domain/entities/Funcionario';
import { IFuncionarioRepository } from '../../domain/repositories/IFuncionarioRepository';

export class AtualizarFuncionarioUseCase {
  constructor(private readonly funcionarioRepository: IFuncionarioRepository) {}

  async execute(
    id: string,
    input: Partial<Omit<Funcionario, 'id' | 'createdAt'>>
  ): Promise<Funcionario> {
    if (!id || id.trim() === '') {
      throw new Error('ID do funcionário é obrigatório');
    }

    const funcionarioExistente = await this.funcionarioRepository.findById(id);
    if (!funcionarioExistente) {
      throw new Error('Funcionário não encontrado');
    }

    const updatedData: Partial<Funcionario> = {
      ...input,
      updatedAt: new Date().toISOString(),
    };

    return await this.funcionarioRepository.update(id, updatedData);
  }
}




