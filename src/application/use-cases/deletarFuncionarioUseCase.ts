import { IFuncionarioRepository } from '../../domain/repositories/IFuncionarioRepository';

export class DeletarFuncionarioUseCase {
  constructor(private readonly funcionarioRepository: IFuncionarioRepository) {}

  async execute(id: string): Promise<void> {
    if (!id || id.trim() === '') {
      throw new Error('ID do funcionário é obrigatório');
    }

    const funcionarioExistente = await this.funcionarioRepository.findById(id);
    if (!funcionarioExistente) {
      throw new Error('Funcionário não encontrado');
    }

    await this.funcionarioRepository.delete(id);
  }
}




