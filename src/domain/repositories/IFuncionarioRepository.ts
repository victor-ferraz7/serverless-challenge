import { Funcionario } from "../entities/Funcionario";

export interface IFuncionarioRepository {
    create(funcionario: Funcionario): Promise<Funcionario>;
}