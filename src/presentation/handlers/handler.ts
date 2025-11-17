import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { CriarFuncionarioUseCase } from '../../application/use-cases/criarFuncionarioUseCase';
import { DynamoDBFuncionarioRepository } from '../../infrastructure/database/DynamoDBFuncionarioRepository';

type Dependecies = {
    createFuncionarioUseCase: CriarFuncionarioUseCase;
}

const defaultHeaders = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
}

const jsonResponse = (
    statusCode: number,
    payload: Record<string, unknown>,
): APIGatewayProxyResult => ({
    statusCode,
    headers: defaultHeaders,
    body: JSON.stringify(payload),
});

let dependencies: Dependecies | null = null;

const getDependencies = (): Dependecies => {
    if(!dependencies) {
        const repository = new DynamoDBFuncionarioRepository();

        dependencies = {
            createFuncionarioUseCase: new CriarFuncionarioUseCase(repository),
        };

    }    
    return dependencies;
}

export const resetDependencies = (): void => {
    dependencies = null;
}

const handleCriarFuncionario = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        if(!event.body) {
            return jsonResponse(400, { message: 'Corpo da requisição não encontrado'})
    }

    const body = JSON.parse(event.body);
    const { id, nome, idade, cargo } = body;

    if(!nome || !idade || !cargo) {
        return jsonResponse( 400, { message: 'Campos obrigatórios: nome, idade e cargo'})
    }

    const input: { id?: string; nome: string; idade: number; cargo: string } = { nome, idade, cargo };
    if(id) {
        input.id = id;
    }

    const funcionario =  await getDependencies().createFuncionarioUseCase.execute(input);
    return jsonResponse(201, {
        message: 'Funcionario criado com sucesso!',
        data: funcionario,    
    });
    }
    catch(error: any){
    const statusCode  = error.statusCode || 500;
    const message = error.message || 'Erro interno do servidor';

    return  jsonResponse(statusCode, { message });
    }
}

type RouteHandler = (
    event: APIGatewayProxyEvent
) => Promise<APIGatewayProxyResult>;

const routeHandlers: Record<string, RouteHandler> = {
    'POST /funcionario': handleCriarFuncionario,
};

const getRouteKey = ( event: APIGatewayProxyEvent ): string => 
    `${(event.httpMethod || '').toUpperCase()} ${event.resource || event.path || ''}`; 

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    const routeKey = getRouteKey(event);
    const routeHandler = routeHandlers[routeKey];

    if(!routeHandler) {
        return jsonResponse(405, {message: "Rota não encontrada"})
    }

    return routeHandler(event);
}