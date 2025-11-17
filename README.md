# Serverless Challenge API

API serverless para cadastro e gestão de funcionários construída para o desafio `Serverless Challenge`. O projeto provê uma Lambda única (roteador) exposta via API Gateway e persiste os dados em uma tabela DynamoDB provisionada pelo próprio Serverless Framework. Todo o fluxo segue os princípios de Clean Architecture para facilitar testes e evolução.

## Stack Principal
- Node.js 20 + TypeScript
- Serverless Framework 4
- AWS Lambda + API Gateway HTTP API
- DynamoDB (on-demand)
- AWS SDK v3 (DocumentClient)
- Jest + ts-jest para testes unitários

## Arquitetura em Camadas
| Camada | Responsabilidade | Principais pastas |
| --- | --- | --- |
| Domain | Entidades e contratos puros | `src/domain/entities`, `src/domain/repositories` |
| Application | Casos de uso orquestrando regras de negócio | `src/application/use-cases` |
| Infrastructure | Adaptações para tecnologias externas (DynamoDB) | `src/infrastructure/database` |
| Presentation | Handlers da Lambda/APIGateway e roteamento | `src/presentation/handlers` |

Os casos de uso não conhecem detalhes de infraestrutura; tudo é injetado via interfaces. Isso possibilita testes unitários completos sem tocar AWS.

## Pré-requisitos
- Node.js 20.x e npm 10.x
- Conta AWS com credenciais configuradas (`aws configure`)
- Serverless Framework instalado globalmente (`npm i -g serverless`) ou uso via `npx`

## Como executar localmente
1. Clone o repositório e instale dependências:
   ```bash
   npm install
   ```
2. (Opcional) Ajuste variáveis de ambiente antes de rodar offline:
   ```bash
   set AWS_REGION=us-east-1
   set TABELA_FUNCIONARIOS=serverless-challenge-api-funcionarios-dev
   ```
3. Suba o ambiente local com API Gateway/Lambda simulados:
   ```bash
   npm run offline
   ```

> Dica: caso ainda não exista a tabela DynamoDB local ou em sua conta AWS, execute `npm run deploy` ao menos uma vez para que a infraestrutura seja criada via CloudFormation.

## Testes e Qualidade
- `npm test` executa toda a suíte Jest (casos de uso e handlers)
- `npm run test:watch` mantém o watch mode
- `npm run test:coverage` gera relatório
- `npm run lint` aplica ESLint com regras TypeScript

## Deploy
```bash
# Ambiente padrão (stage = dev)
npm run deploy

# Ambientes específicos
npm run deploy:dev
npm run deploy:prod
```
O arquivo `serverless.yml` cria a Lambda `funcionariosApi` e a tabela `serverless-challenge-api-funcionarios-{stage}` (billing PAY_PER_REQUEST). Todas as permissões mínimas de DynamoDB estão configuradas no role da função.

## Endpoints
Todos os endpoints ficam sob o mesmo handler e são identificados por método + rota. O API Gateway HTTP deve ser configurado com os caminhos abaixo (o `serverless.yml` inicial já expõe `POST /funcionario`; basta duplicar o bloco `events` para os demais métodos quando for publicar).

| Método | Caminho | Descrição | Payload esperado |
| --- | --- | --- | --- |
| POST | `/funcionario` | Cria funcionário | `{ "nome": "Fulano", "idade": 30, "cargo": "Dev", "id?" }` |
| GET | `/funcionarios` | Lista todos | — |
| GET | `/funcionario/{id}` | Busca por ID | — |
| PUT | `/funcionario/{id}` | Atualiza parcialmente | `{ "nome?": "...", "idade?": 31, "cargo?": "..." }` |
| DELETE | `/funcionario/{id}` | Remove registro | — |

### Exemplo de criação
Request:
```http
POST /funcionario
Content-Type: application/json

{
  "nome": "Joana Silva",
  "idade": 27,
  "cargo": "Analista"
}
```

Response:
```json
{
  "message": "Funcionario criado com sucesso!",
  "data": {
    "id": "329f0f14-...",
    "nome": "Joana Silva",
    "idade": 27,
    "cargo": "Analista",
    "createdAt": "2025-11-17T08:00:00.000Z",
    "updatedAt": "2025-11-17T08:00:00.000Z"
  }
}
```

## Variáveis de ambiente
| Nome | Descrição | Default |
| --- | --- | --- |
| `AWS_REGION` | Região utilizada pelo DynamoDB | `us-east-1` |
| `TABELA_FUNCIONARIOS` | Nome da tabela usada pelo repositório | `serverless-challenge-api-funcionarios-{stage}` |
| `STAGE` | Stage atual (controla nomes de recursos) | `dev` |

## Estrutura de pastas
```
src/
 ├── domain/            # Entidades e contratos
 ├── application/       # Casos de uso + testes
 ├── infrastructure/    # Repositório DynamoDB
 └── presentation/      # Handler lambda + testes de rota
```

## Próximos passos sugeridos
- Adicionar definições dos demais endpoints no `serverless.yml` ou migrar para `serverless-httpApi` para facilitar rotas múltiplas.
- Incluir camada de validação (e.g. Zod) para payloads complexos.
- Disponibilizar coleção Postman/Insomnia com exemplos prontos.
- Automatizar pipeline (GitHub Actions) para lint/test/deploy.

---

Qualquer dúvida sobre arquitetura, build ou deploy é só abrir uma issue 👍
