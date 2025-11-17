import { Funcionario } from '../../domain/entities/Funcionario';
import { IFuncionarioRepository } from '../../domain/repositories/IFuncionarioRepository';

export class ListarFuncionariosUseCase {
  constructor(private readonly funcionarioRepository: IFuncionarioRepository) {}

  async execute(): Promise<Funcionario[]> {
    return await this.funcionarioRepository.findAll();
  }
}
