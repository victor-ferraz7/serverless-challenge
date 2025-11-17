import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { CriarFuncionarioUseCase } from '../../application/use-cases/criarFuncionarioUseCase';
import { DynamoDBFuncionarioRepository } from '../../infrastructure/database/DynamoDBFuncionarioRepository';
import { AtualizarFuncionarioUseCase } from '../../application/use-cases/atualizarFuncionarioUseCase';
import { ObterFuncionarioUseCase } from '../../application/use-cases/obterFuncionarioUseCase';
import { ListarFuncionariosUseCase } from '../../application/use-cases/listarFuncionariosUseCase';
import { DeletarFuncionarioUseCase } from '../../application/use-cases/deletarFuncionarioUseCase';

type Dependecies = {
    criarFuncionarioUseCase: CriarFuncionarioUseCase;
    atualizarFuncionarioUseCase: AtualizarFuncionarioUseCase;
    obterFuncionarioUseCase: ObterFuncionarioUseCase;
    deletarFuncionarioUseCase: DeletarFuncionarioUseCase;
    listarFuncionariosUseCase: ListarFuncionariosUseCase;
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
            criarFuncionarioUseCase: new CriarFuncionarioUseCase(repository),
            atualizarFuncionarioUseCase: new AtualizarFuncionarioUseCase(repository),
            obterFuncionarioUseCase: new ObterFuncionarioUseCase(repository),
            deletarFuncionarioUseCase: new DeletarFuncionarioUseCase(repository),
            listarFuncionariosUseCase: new ListarFuncionariosUseCase(repository),
        };

    }    
    return dependencies as Dependecies;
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

    const funcionario =  await getDependencies().criarFuncionarioUseCase.execute(input);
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

const handleObterFuncionario = async (
    event: APIGatewayProxyEvent
  ): Promise<APIGatewayProxyResult> => {
    try {
      const id = event.pathParameters?.id;
  
      if (!id) {
        return jsonResponse(400, { message: 'ID do funcionário é obrigatório' });
      }
  
        const funcionario = await getDependencies().obterFuncionarioUseCase.execute(id);
  
      if (!funcionario) {
        return jsonResponse(404, { message: 'Funcionário não encontrado' });
    }

    return jsonResponse(200, { data: funcionario });
    } catch (error: any) {
        const statusCode = error.statusCode || 500;
        const message = error.message || 'Erro interno do servidor';
        return jsonResponse(statusCode, { message });
    }
}

const handleListarFuncionarios = async (): Promise<APIGatewayProxyResult> => {
    try {
      const funcionarios = await getDependencies().listarFuncionariosUseCase.execute();
  
      return jsonResponse(200, {
        data: funcionarios,
        count: funcionarios.length,
      });
    } catch (error: any) {
      return jsonResponse(500, {
        message: error?.message || 'Erro ao listar funcionários',
      });
    }
  };

const handleAtualizarFuncionario = async (
    event: APIGatewayProxyEvent
  ): Promise<APIGatewayProxyResult> => {
    try {
      const id = event.pathParameters?.id;
  
      if (!id) {
        return jsonResponse(400, { message: 'ID do funcionário é obrigatório' });
      }
  
      if (!event.body) {
        return jsonResponse(400, { message: 'Corpo da requisição é obrigatório' });
      }
  
      const body = JSON.parse(event.body);
      const updateData: Record<string, any> = {};
  
      if (body.nome !== undefined) updateData.nome = body.nome;
      if (body.idade !== undefined) updateData.idade = Number(body.idade);
      if (body.cargo !== undefined) updateData.cargo = body.cargo;
  
      if (Object.keys(updateData).length === 0) {
        return jsonResponse(400, {
          message: 'Pelo menos um campo deve ser fornecido para atualização',
        });
      }
  
      const funcionario = await getDependencies().atualizarFuncionarioUseCase.execute(
        id,
        updateData
      );
  
      return jsonResponse(200, {
        message: 'Funcionário atualizado com sucesso',
        data: funcionario,
      });
    } catch (error: any) {
      let statusCode = 500;
  
      if (error?.message?.includes('não encontrado')) {
        statusCode = 404;
      } else if (error?.message?.includes('obrigatório')) {
        statusCode = 400;
      }
  
      return jsonResponse(statusCode, {
        message: error?.message || 'Erro ao atualizar funcionário',
      });
    }
  };

  const handleDeletarFuncionario = async (
    event: APIGatewayProxyEvent
  ): Promise<APIGatewayProxyResult> => {
    try {
      const id = event.pathParameters?.id;
  
      if (!id) {
        return jsonResponse(400, { message: 'ID do funcionário é obrigatório' });
      }
  
      await getDependencies().deletarFuncionarioUseCase.execute(id);
  
      return jsonResponse(200, { message: 'Funcionário deletado com sucesso' });
    } catch (error: any) {
      let statusCode = 500;
  
      if (error?.message?.includes('não encontrado')) {
        statusCode = 404;
      } else if (error?.message?.includes('obrigatório')) {
        statusCode = 400;
      }
  
      return jsonResponse(statusCode, {
        message: error?.message || 'Erro ao deletar funcionário',
      });
    }
  };

type RouteHandler = (
    event: APIGatewayProxyEvent
) => Promise<APIGatewayProxyResult>;

const routeHandlers: Record<string, RouteHandler> = {
    'POST /funcionario': handleCriarFuncionario,
    'GET /funcionarios': handleListarFuncionarios,
    'GET /funcionario/{id}': handleObterFuncionario,
    'PUT /funcionario/{id}': handleAtualizarFuncionario,  
    'DELETE /funcionario/{id}': handleDeletarFuncionario,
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