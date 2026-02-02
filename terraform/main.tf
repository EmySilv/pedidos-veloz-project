terraform {
  required_version = ">= 1.5.0"
  
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.23"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~> 2.11"
    }
  }
  
  backend "s3" {
    bucket         = "pedidos-veloz-terraform-state"
    key            = "production/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "terraform-state-lock"
  }
}

provider "kubernetes" {
  config_path = var.kubeconfig_path
}

provider "helm" {
  kubernetes {
    config_path = var.kubeconfig_path
  }
}

# Namespace
resource "kubernetes_namespace" "pedidos_veloz" {
  metadata {
    name = var.namespace
    
    labels = {
      environment = var.environment
      managed-by  = "terraform"
    }
  }
}

# ConfigMap
resource "kubernetes_config_map" "app_config" {
  metadata {
    name      = "app-config"
    namespace = kubernetes_namespace.pedidos_veloz.metadata[0].name
  }

  data = {
    DB_HOST               = var.db_host
    DB_PORT               = var.db_port
    DB_NAME               = var.db_name
    PEDIDOS_SERVICE_URL   = "http://pedidos-service:3001"
    PAGAMENTOS_SERVICE_URL = "http://pagamentos-service:3002"
    ESTOQUE_SERVICE_URL   = "http://estoque-service:3003"
    NODE_ENV              = var.environment
    LOG_LEVEL             = var.log_level
  }
}

# Secrets
resource "kubernetes_secret" "app_secrets" {
  metadata {
    name      = "app-secrets"
    namespace = kubernetes_namespace.pedidos_veloz.metadata[0].name
  }

  data = {
    DB_USER                   = var.db_user
    DB_PASSWORD               = var.db_password
    PAYMENT_GATEWAY_API_KEY   = var.payment_gateway_api_key
    JWT_SECRET                = var.jwt_secret
  }

  type = "Opaque"
}

# Persistent Volume Claim para PostgreSQL
resource "kubernetes_persistent_volume_claim" "postgres_pvc" {
  metadata {
    name      = "postgres-pvc"
    namespace = kubernetes_namespace.pedidos_veloz.metadata[0].name
  }

  spec {
    access_modes = ["ReadWriteOnce"]
    
    resources {
      requests = {
        storage = var.postgres_storage_size
      }
    }
    
    storage_class_name = var.storage_class_name
  }
}

# Monitoring namespace
resource "kubernetes_namespace" "monitoring" {
  metadata {
    name = "monitoring"
    
    labels = {
      environment = var.environment
      managed-by  = "terraform"
    }
  }
}

# Prometheus via Helm
resource "helm_release" "prometheus" {
  name       = "prometheus"
  repository = "https://prometheus-community.github.io/helm-charts"
  chart      = "kube-prometheus-stack"
  namespace  = kubernetes_namespace.monitoring.metadata[0].name
  version    = "51.0.0"

  values = [
    file("${path.module}/helm-values/prometheus-values.yaml")
  ]

  set {
    name  = "prometheus.prometheusSpec.retention"
    value = var.prometheus_retention
  }

  set {
    name  = "prometheus.prometheusSpec.storageSpec.volumeClaimTemplate.spec.resources.requests.storage"
    value = var.prometheus_storage_size
  }
}

# Loki para logs (opcional)
resource "helm_release" "loki" {
  count      = var.enable_loki ? 1 : 0
  name       = "loki"
  repository = "https://grafana.github.io/helm-charts"
  chart      = "loki-stack"
  namespace  = kubernetes_namespace.monitoring.metadata[0].name
  version    = "2.9.10"

  set {
    name  = "loki.persistence.enabled"
    value = "true"
  }

  set {
    name  = "loki.persistence.size"
    value = var.loki_storage_size
  }
}

# Istio Service Mesh (opcional)
resource "helm_release" "istio_base" {
  count      = var.enable_istio ? 1 : 0
  name       = "istio-base"
  repository = "https://istio-release.storage.googleapis.com/charts"
  chart      = "base"
  namespace  = "istio-system"
  version    = "1.19.0"

  create_namespace = true
}

resource "helm_release" "istiod" {
  count      = var.enable_istio ? 1 : 0
  name       = "istiod"
  repository = "https://istio-release.storage.googleapis.com/charts"
  chart      = "istiod"
  namespace  = "istio-system"
  version    = "1.19.0"

  depends_on = [helm_release.istio_base]
}

# Outputs
output "namespace" {
  value       = kubernetes_namespace.pedidos_veloz.metadata[0].name
  description = "Namespace da aplicação"
}

output "monitoring_namespace" {
  value       = kubernetes_namespace.monitoring.metadata[0].name
  description = "Namespace de monitoramento"
}

output "prometheus_url" {
  value       = "http://prometheus-kube-prometheus-prometheus.monitoring:9090"
  description = "URL do Prometheus"
}
