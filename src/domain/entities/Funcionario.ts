export interface Funcionario {
    id: string;
    nome: string;
    idade: number;
    cargo: string;
    createdAt: string;
    updatedAt: string;
}

export class FuncionarioEntity {
    constructor(
        public readonly id: string,
        public readonly nome: string,
        public readonly idade: number,
        public readonly cargo: string,
        public readonly createdAt: string,
        public readonly updatedAt: string
    ) {
        this.validate();
    }

    private validate(): void{
        if(!this.id || this.id.trim() === ''){
            throw new Error('ID é obrigatório');
        }
        if(!this.nome || this.nome.trim() === ''){
            throw new Error('Nome é obrigatório');
        }
        if(!this.idade || this.idade <= 0){
            throw new Error('Idade é obrigatória e deve ser maior que 0');
        }
        if(!this.cargo || this.cargo.trim() === ''){
            throw new Error('Cargo é obrigatório');
        }
    }

    toJSON(): Funcionario {
        return{
            id: this.id,
            nome: this.nome,
            idade: this.idade,
            cargo: this.cargo,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        }
    }

    static fromJSON(data: Funcionario): FuncionarioEntity {
        return new FuncionarioEntity(
            data.id,
            data.nome,
            data.idade,
            data.cargo,
            data.createdAt,
            data.updatedAt
        );
    }
}