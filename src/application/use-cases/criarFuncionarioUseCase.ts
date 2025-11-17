import { Funcionario, FuncionarioEntity } from '../../domain/entities/Funcionario';
import { IFuncionarioRepository } from '../../domain/repositories/IFuncionarioRepository';
import { v4 as uuidv4 } from 'uuid';

export class CriarFuncionarioUseCase {
  constructor(private readonly funcionarioRepository: IFuncionarioRepository) {}

  async execute(input: Omit<Funcionario, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<Funcionario> {
    const id = input.id || uuidv4();
    const now = new Date().toISOString();

    const funcionario = new FuncionarioEntity(
      id,
      input.nome,
      input.idade,
      input.cargo,
      now,
      now
    );

    return await this.funcionarioRepository.create(funcionario.toJSON());
  }
}




