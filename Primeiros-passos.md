# 🚀 Guia de Início Rápido - Pedidos Veloz

## Pré-requisitos

- Docker Desktop instalado e rodando
- Git instalado

## Passos para executar o projeto

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/pedidos-veloz.git
cd pedidos-veloz
```

### 2. Inicie todos os serviços

```bash
docker-compose up -d
```

Este comando irá:
- Construir as imagens Docker de todos os serviços
- Criar a rede pedidos-veloz-network
- Iniciar PostgreSQL, API Gateway, Pedidos, Pagamentos e Estoque
- Iniciar Prometheus e Grafana para monitoramento

### 3. Verifique se tudo está rodando

```bash
docker-compose ps
```

Você deve ver todos os serviços com status "Up".

### 4. Teste a aplicação

#### Health Check
```git bash
curl http://localhost:3000/health
```

#### Criar um pedido
```git bash
curl -X POST http://localhost:3000/api/pedidos \
  -H "Content-Type: application/json" \
  -d '{
    "cliente_id": 1,
    "items": [
      {
        "produto_id": 1,
        "quantidade": 2,
        "preco": 1500.00
      }
    ]
  }'
```

#### Consultar pedido criado
```bash
curl http://localhost:3000/api/pedidos/1
```

#### Verificar estoque
```bash
curl http://localhost:3000/api/estoque/1
```

#### Reservar estoque
```bash
curl -X POST http://localhost:3000/api/estoque/reservar \
  -H "Content-Type: application/json" \
  -d '{
    "produto_id": 1,
    "quantidade": 2
  }'
```

#### Processar pagamento
```bash
curl -X POST http://localhost:3000/api/pagamentos \
  -H "Content-Type: application/json" \
  -d '{
    "pedido_id": 1,
    "valor": 3000.00,
    "metodo": "credit_card"
  }'
```

### 5. Acesse as ferramentas de monitoramento

- **Prometheus**: http://localhost:9090
  - Visualize métricas em tempo real
  - Execute queries PromQL

- **Grafana**: http://localhost:3001
  - Usuário: admin
  - Senha: admin
  - Dashboards pré-configurados

### 6. Ver logs

```bash
# Todos os serviços
docker-compose logs -f

# Serviço específico
docker-compose logs -f api-gateway
docker-compose logs -f pedidos
```

### 7. Parar os serviços

```bash
docker-compose down
```

Para remover também os volumes (dados persistidos):
```bash
docker-compose down -v
```

## Troubleshooting

### Erro de porta em uso

Se alguma porta estiver em uso, você pode alterar no docker-compose.yml:

```yaml
ports:
  - "3000:3000"  # Altere o primeiro número (porta host)
```

### Containers não iniciam

Verifique os logs:
```bash
docker-compose logs <nome-do-servico>
```

### Banco de dados não conecta

Aguarde alguns segundos para o PostgreSQL inicializar completamente:
```bash
docker-compose logs postgres
```