# Pedidos Veloz - Plataforma de Pedidos em Microsserviços

![CI/CD Status](https://img.shields.io/github/workflow/status/seu-usuario/pedidos-veloz/CI-CD-Pipeline)
![Coverage](https://img.shields.io/codecov/c/github/seu-usuario/pedidos-veloz)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Arquitetura](#arquitetura)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Pré-requisitos](#pré-requisitos)
- [Início Rápido](#início-rápido)
- [Desenvolvimento Local](#desenvolvimento-local)
- [Deploy em Kubernetes](#deploy-em-kubernetes)
- [CI/CD](#cicd)
- [Observabilidade](#observabilidade)
- [Segurança](#segurança)
- [Infraestrutura como Código](#infraestrutura-como-código)

## 🎯 Sobre o Projeto

Solução completa de plataforma de pedidos para e-commerce construída com arquitetura de microsserviços, containerizada com Docker, orquestrada com Kubernetes e com pipeline completo de CI/CD.

### Problema Resolvido

Este projeto resolve os desafios enfrentados pela Loja Veloz:
- ✅ Indisponibilidades durante deploys
- ✅ Dificuldades para escalar em picos de acesso
- ✅ Baixa rastreabilidade de falhas entre serviços
- ✅ Ambiente de desenvolvimento inconsistente
- ✅ Processo manual e arriscado de deploy

### Características Principais

- 🚀 **Deploy Zero-Downtime** com estratégia Canary
- 📊 **Observabilidade Completa** (métricas, logs e traces)
- 🔄 **Auto-scaling** com HPA baseado em CPU e memória
- 🔒 **Segurança** com políticas de rede e Pod Security Standards
- ⚡ **Alta Performance** com cache e otimizações
- 🛠️ **DevOps Automation** com GitHub Actions

## 🏗️ Arquitetura

```
┌─────────────────┐
│   API Gateway   │ ← Ponto de entrada único
└────────┬────────┘
         │
    ┌────┴────┬────────┬────────┐
    │         │        │        │
┌───▼──┐  ┌──▼───┐ ┌──▼────┐ ┌─▼──────┐
│Pedidos│ │Pagam.│ │Estoque│ │Database│
└───────┘  └──────┘ └───────┘ └────────┘
```

### Microsserviços

1. **API Gateway** (porta 3000)
   - Roteamento de requisições
   - Rate limiting
   - Autenticação centralizada

2. **Serviço de Pedidos** (porta 3001)
   - Criação e consulta de pedidos
   - Persistência em PostgreSQL
   - Emissão de eventos

3. **Serviço de Pagamentos** (porta 3002)
   - Integração com gateway de pagamento
   - Processamento assíncrono
   - Retry automático

4. **Serviço de Estoque** (porta 3003)
   - Reserva e liberação de itens
   - Controle de disponibilidade
   - Métricas em tempo real

5. **PostgreSQL** (porta 5432)
   - Banco de dados relacional
   - Persistência de pedidos
   - Backups automáticos

## 🛠️ Tecnologias Utilizadas

### Core
- **Node.js 18** - Runtime JavaScript
- **Express** - Framework web
- **PostgreSQL 15** - Banco de dados
- **Docker** - Containerização
- **Kubernetes** - Orquestração

### DevOps & CI/CD
- **GitHub Actions** - Pipelines de CI/CD
- **Terraform** - Infrastructure as Code
- **Helm** - Package manager para Kubernetes

### Observabilidade
- **Prometheus** - Métricas
- **Grafana** - Visualização
- **Loki** - Logs centralizados
- **OpenTelemetry** - Distributed tracing

### Segurança
- **Trivy** - Scan de vulnerabilidades
- **Network Policies** - Isolamento de rede
- **Pod Security Standards** - Políticas de segurança

## 📦 Pré-requisitos

### Desenvolvimento Local
- Docker Desktop 20.10+
- Docker Compose 2.0+
- Node.js 18+ (opcional, para desenvolvimento)
- Git

### Deploy em Produção
- Kubernetes 1.27+
- kubectl
- Helm 3+
- Terraform 1.5+ (opcional)

## 🚀 Início Rápido

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/pedidos-veloz.git
cd pedidos-veloz
```

### 2. Inicie o ambiente local

```bash
# Construir e iniciar todos os serviços
docker-compose up -d

# Verificar status
docker-compose ps

# Ver logs
docker-compose logs -f
```

### 3. Teste a aplicação

```bash
# Health check
curl http://localhost:3000/health

# Criar um pedido
curl -X POST http://localhost:3000/api/pedidos \
  -H "Content-Type: application/json" \
  -d '{
    "cliente_id": 1,
    "items": [
      {"produto_id": 1, "quantidade": 2, "preco": 1500.00}
    ]
  }'

# Consultar pedido
curl http://localhost:3000/api/pedidos/1
```

### 4. Acesse as ferramentas

- **API Gateway**: http://localhost:3000
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3001 (admin/admin)

## 💻 Desenvolvimento Local

### Estrutura do Projeto

```
pedidos-veloz/
├── services/              # Microsserviços
│   ├── api-gateway/
│   ├── pedidos/
│   ├── pagamentos/
│   └── estoque/
├── k8s/                   # Manifestos Kubernetes
│   ├── base/
│   └── production/
├── terraform/             # IaC
├── .github/workflows/     # CI/CD
├── monitoring/            # Observabilidade
└── docker-compose.yml     # Ambiente local
```

### Executar um serviço específico

```bash
# Apenas o serviço de pedidos
docker-compose up pedidos postgres

# Com rebuild
docker-compose up --build pedidos
```

### Desenvolvimento com hot-reload

```bash
cd services/pedidos
npm install
npm run dev
```

### Executar testes

```bash
# Todos os serviços
for service in api-gateway pedidos pagamentos estoque; do
  cd services/$service
  npm test
  cd ../..
done

# Serviço específico
cd services/pedidos
npm test
```

## ☸️ Deploy em Kubernetes

### Pré-requisitos

```bash
# Verificar cluster
kubectl cluster-info

# Instalar metrics-server (necessário para HPA)
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

### Build e Push das Imagens

```bash
# Login no registry
docker login ghcr.io

# Build e push
for service in api-gateway pedidos pagamentos estoque; do
  docker build -t ghcr.io/seu-usuario/pedidos-veloz-$service:1.0.0 ./services/$service
  docker push ghcr.io/seu-usuario/pedidos-veloz-$service:1.0.0
done
```

### Deploy

```bash
# Criar namespace
kubectl apply -f k8s/base/namespace.yaml

# Aplicar configurações
kubectl apply -f k8s/base/configmap.yaml
kubectl apply -f k8s/base/secrets.yaml

# Deploy dos serviços
kubectl apply -f k8s/base/

# Verificar status
kubectl get pods -n pedidos-veloz
kubectl get svc -n pedidos-veloz
```

### Verificar Deploy

```bash
# Status dos deployments
kubectl rollout status deployment/api-gateway -n pedidos-veloz
kubectl rollout status deployment/pedidos -n pedidos-veloz

# Logs
kubectl logs -f deployment/api-gateway -n pedidos-veloz

# Métricas HPA
kubectl get hpa -n pedidos-veloz
```

### Estratégias de Deploy

#### Rolling Update (Padrão)
```bash
kubectl set image deployment/api-gateway \
  api-gateway=ghcr.io/seu-usuario/pedidos-veloz-api-gateway:2.0.0 \
  -n pedidos-veloz
```

#### Canary Deployment
```yaml
# Deploy canary com 10% do tráfego
kubectl apply -f k8s/production/canary-deployment.yaml

# Monitorar
kubectl get pods -n pedidos-veloz -l version=canary

# Promover para 100%
kubectl apply -f k8s/production/production-deployment.yaml
```

## 🔄 CI/CD

### Pipeline GitHub Actions

O pipeline automatizado executa:

1. **Testes** - Linting e testes unitários
2. **Build** - Construção das imagens Docker
3. **Scan** - Análise de vulnerabilidades com Trivy
4. **Push** - Publicação no registry
5. **Deploy** - Deploy automático em staging/production

### Configuração

```bash
# Secrets necessários no GitHub
KUBE_CONFIG_STAGING
KUBE_CONFIG_PRODUCTION
SLACK_WEBHOOK (opcional)
```

### Triggers

- **Push para `develop`**: Deploy em staging
- **Push para `main`**: Deploy canary em production
- **Pull Request**: Apenas testes

### Monitorar Pipeline

```bash
# Via GitHub CLI
gh run list
gh run view <run-id>

# Logs
gh run view <run-id> --log
```

## 📊 Observabilidade

### Métricas (Prometheus)

Acesse: http://prometheus-endpoint:9090

**Queries úteis:**
```promql
# Request rate
rate(http_requests_total[5m])

# Error rate
rate(http_requests_total{status_code=~"5.."}[5m])

# Response time (p95)
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))

# Pod CPU usage
container_cpu_usage_seconds_total{namespace="pedidos-veloz"}
```

### Dashboards (Grafana)

Acesse: http://grafana-endpoint:3000

**Dashboards incluídos:**
- Overview da aplicação
- Métricas por serviço
- Infraestrutura Kubernetes
- Business metrics (pedidos, pagamentos)

### Logs (Loki)

```bash
# Ver logs de um serviço
kubectl logs -f deployment/pedidos -n pedidos-veloz

# Logs agregados via Loki
{namespace="pedidos-veloz", app="pedidos"} |= "error"
```

### Tracing Distribuído

O sistema utiliza OpenTelemetry para rastreamento:

```javascript
// Exemplo de instrumentação
const { trace } = require('@opentelemetry/api');
const tracer = trace.getTracer('pedidos-service');

const span = tracer.startSpan('create-order');
// ... operação
span.end();
```

## 🔒 Segurança

### Práticas Implementadas

1. **Container Security**
   - Imagens Alpine (minimal)
   - Usuário não-root
   - Scan de vulnerabilidades
   - Multi-stage builds

2. **Kubernetes Security**
   - Network Policies
   - Pod Security Standards (Restricted)
   - Resource limits
   - RBAC (Role-Based Access Control)

3. **Secrets Management**
   - Kubernetes Secrets
   - Variáveis de ambiente
   - Não commitar credenciais

### Scan de Vulnerabilidades

```bash
# Trivy scan local
trivy image ghcr.io/seu-usuario/pedidos-veloz-api-gateway:1.0.0

# Scan no pipeline
# Automaticamente executado no CI/CD
```

### Network Policies

```bash
# Ver políticas aplicadas
kubectl get networkpolicies -n pedidos-veloz

# Testar conectividade
kubectl run test-pod --rm -it --image=busybox -n pedidos-veloz -- sh
```

## 🏗️ Infraestrutura como Código

### Terraform

```bash
cd terraform

# Inicializar
terraform init

# Planejar
terraform plan

# Aplicar
terraform apply

# Destruir
terraform destroy
```

### Variáveis

Copie o exemplo e configure:

```bash
cp terraform.tfvars.example terraform.tfvars
# Edite terraform.tfvars com suas configurações
```

### Módulos

O código Terraform está organizado em:
- **main.tf** - Recursos principais
- **variables.tf** - Variáveis de entrada
- **outputs.tf** - Saídas

## 📈 Escalabilidade

### Horizontal Pod Autoscaler (HPA)

Configurado para escalar baseado em:
- CPU (70% threshold)
- Memória (80% threshold)

```bash
# Ver status HPA
kubectl get hpa -n pedidos-veloz

# Detalhes
kubectl describe hpa api-gateway-hpa -n pedidos-veloz
```

### Vertical Pod Autoscaler (VPA)

Para ajuste automático de recursos:

```bash
kubectl apply -f k8s/base/vpa.yaml
```

### Teste de Carga

```bash
# Usando Apache Bench
ab -n 10000 -c 100 http://api-gateway-service/api/pedidos

# Usando k6
k6 run load-test.js
```

## 🐛 Troubleshooting

### Problemas Comuns

**Pods não iniciam**
```bash
kubectl describe pod <pod-name> -n pedidos-veloz
kubectl logs <pod-name> -n pedidos-veloz
```

**Erro de conexão com banco**
```bash
# Verificar secret
kubectl get secret app-secrets -n pedidos-veloz -o yaml

# Testar conectividade
kubectl run -it --rm debug --image=postgres:15 --restart=Never -- \
  psql -h postgres-service -U postgres
```

**HPA não escala**
```bash
# Verificar metrics-server
kubectl top nodes
kubectl top pods -n pedidos-veloz

# Ver eventos HPA
kubectl get events -n pedidos-veloz --field-selector involvedObject.name=api-gateway-hpa
```

## 📚 Documentação Adicional

- [Arquitetura Detalhada](docs/architecture.md)
- [Guia de Contribuição](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)
- [Relatório Técnico](docs/relatorio-tecnico.pdf)

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor, leia o [guia de contribuição](CONTRIBUTING.md).

## 📝 Licença

Este projeto está sob a licença MIT. Veja [LICENSE](LICENSE) para mais detalhes.

## 👥 Autores

- Seu Nome - [@seu-usuario](https://github.com/seu-usuario)

## 🙏 Agradecimentos

- Documentação oficial do Kubernetes
- Comunidade Cloud Native Computing Foundation
- Exemplos e referências de arquiteturas de microsserviços

---

**🎥 Vídeo Demonstração**: [Link para o YouTube]

**📧 Contato**: seu-email@example.com
