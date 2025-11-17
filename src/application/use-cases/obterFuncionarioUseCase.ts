import { Funcionario } from '../../domain/entities/Funcionario';
import { IFuncionarioRepository } from '../../domain/repositories/IFuncionarioRepository';

export class ObterFuncionarioUseCase {
  constructor(private readonly FuncionarioRepository: IFuncionarioRepository) {}

  async execute(id: string): Promise<Funcionario | null> {
    if (!id || id.trim() === '') {
      throw new Error('ID do funcionário é obrigatório');
    }

    return await this.FuncionarioRepository.findById(id);
  }
}




