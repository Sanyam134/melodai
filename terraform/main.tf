terraform {
  required_providers {
    kubernetes = { source = "hashicorp/kubernetes" version = "~> 2.23" }
    helm       = { source = "hashicorp/helm"       version = "~> 2.11" }
  }
}

# Point to your kind cluster kubeconfig
provider "kubernetes" {
  config_path    = "~/.kube/config"
  config_context = "kind-melodai"
}
provider "helm" {
  kubernetes { config_path = "~/.kube/config"; config_context = "kind-melodai" }
}

# Create the cluster with kind (run this first manually or via null_resource)
resource "null_resource" "kind_cluster" {
  provisioner "local-exec" {
    command = "kind create cluster --name melodai --config ${path.module}/kind-config.yaml || true"
  }
  provisioner "local-exec" {
    when    = destroy
    command = "kind delete cluster --name melodai"
  }
}

resource "kubernetes_namespace" "melodai"    { metadata { name = "melodai" }    depends_on = [null_resource.kind_cluster] }
resource "kubernetes_namespace" "monitoring" { metadata { name = "monitoring" } depends_on = [null_resource.kind_cluster] }

resource "helm_release" "ingress_nginx" {
  name       = "ingress-nginx"
  repository = "https://kubernetes.github.io/ingress-nginx"
  chart      = "ingress-nginx"
  namespace  = "kube-system"
  depends_on = [null_resource.kind_cluster]
}

resource "helm_release" "melodai_app" {
  name      = "melodai"
  chart     = "${path.module}/../helm/melodai"
  namespace = kubernetes_namespace.melodai.metadata[0].name
  values    = [file("${path.module}/helm-values.yaml")]
  depends_on = [helm_release.ingress_nginx]
}

resource "helm_release" "prometheus" {
  name       = "monitoring"
  repository = "https://prometheus-community.github.io/helm-charts"
  chart      = "kube-prometheus-stack"
  namespace  = kubernetes_namespace.monitoring.metadata[0].name
  depends_on = [null_resource.kind_cluster]
  set { name = "grafana.adminPassword"; value = "melodai_grafana" }
}
