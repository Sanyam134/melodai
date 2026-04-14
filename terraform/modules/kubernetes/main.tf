terraform {
  required_providers {
    kubernetes = { source = "hashicorp/kubernetes" version = "~> 2.23" }
    helm       = { source = "hashicorp/helm"       version = "~> 2.11" }
  }
}

resource "kubernetes_namespace" "melodai" {
  metadata { name = "melodai" }
}

resource "kubernetes_namespace" "monitoring" {
  metadata { name = "monitoring" }
}

resource "helm_release" "nginx_ingress" {
  name       = "nginx-ingress"
  repository = "https://kubernetes.github.io/ingress-nginx"
  chart      = "ingress-nginx"
  namespace  = "kube-system"
}

resource "helm_release" "prometheus_stack" {
  name       = "kube-prometheus-stack"
  repository = "https://prometheus-community.github.io/helm-charts"
  chart      = "kube-prometheus-stack"
  namespace  = kubernetes_namespace.monitoring.metadata[0].name
  values     = [file("${path.module}/prometheus-values.yaml")]
}
