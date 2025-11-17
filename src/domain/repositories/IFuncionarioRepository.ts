import { Funcionario } from "../entities/Funcionario";

export interface IFuncionarioRepository {
    create(funcionario: Funcionario): Promise<Funcionario>;
    findById(id: string): Promise<Funcionario | null>;
    findAll(): Promise<Funcionario[]>;
    update(id: string, funcionario: Partial<Funcionario>): Promise<Funcionario>;
    delete(id: string): Promise<void>;

}