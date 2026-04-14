# 🎵 MelodAI

[![Build Status](https://img.shields.io/jenkins/build?jobUrl=http%3A%2F%2Flocalhost%3A8080%2Fjob%2Fmelodai)](http://localhost:8080)
[![Docker Pulls](https://img.shields.io/docker/pulls/yourdockerhub/mobile-api)](https://hub.docker.com/r/yourdockerhub/mobile-api)
[![Kubernetes](https://img.shields.io/badge/kubernetes-1.28-blue?logo=kubernetes)](https://kubernetes.io)
[![Terraform](https://img.shields.io/badge/IaC-Terraform-purple?logo=terraform)](https://terraform.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> AI-powered music creation & lyric writing app — fully Dockerised, 
> Kubernetes-orchestrated, and delivered via Jenkins CI/CD on WSL.

## 🏗️ Tech Stack
| Layer | Tools |
|---|---|
| Mobile App | React Native, Expo, Tone.js |
| Backend | Node.js, Python FastAPI, Redis, PostgreSQL |
| Containers | Docker, Docker Compose, Multi-stage builds |
| Orchestration | Kubernetes (kind), Helm, Nginx Ingress, HPA |
| IaC | Terraform (kubernetes + helm providers) |
| CI/CD | Jenkins Multibranch Pipeline |
| Updates | Ansible Playbooks |
| Monitoring | Prometheus, Grafana, Loki, AlertManager |
| Version Control | Git, GitHub |

## 🚀 Quick Start (WSL)
```bash
git clone https://github.com/youruser/melodai
cd melodai
chmod +x scripts/bootstrap-cluster.sh
./scripts/bootstrap-cluster.sh
```
