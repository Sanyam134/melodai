// Jenkinsfile
pipeline {
  agent any
  environment {
    IMAGE_TAG     = "${env.GIT_COMMIT[0..7]}"
    DOCKER_REGISTRY = "yourdockerhub"
    KUBECONFIG    = credentials('kubeconfig')
  }
  stages {
    stage('Checkout')      { steps { checkout scm } }
    stage('Lint & Test') {
      parallel {
        stage('Lint API')    { steps { sh 'cd services/mobile-api && npm run lint' } }
        stage('Test Lyrics') { steps { sh 'cd services/ai-lyrics-service && pytest' } }
      }
    }
    stage('Docker Build & Push') {
      steps {
        withDockerRegistry([credentialsId: 'dockerhub']) {
          sh '''
            for svc in mobile-api ai-lyrics-service audio-engine auth-service; do
              docker build -t $DOCKER_REGISTRY/$svc:$IMAGE_TAG services/$svc/
              docker push $DOCKER_REGISTRY/$svc:$IMAGE_TAG
            done
          '''
        }
      }
    }
    stage('Terraform Plan')  { steps { sh 'cd terraform && terraform plan -out=tfplan' } }
    stage('Terraform Apply') { steps { sh 'cd terraform && terraform apply tfplan' } }
    stage('Helm Deploy') {
      steps {
        sh '''
          helm upgrade --install melodai ./helm/melodai \
            --namespace melodai \
            --set image.tag=$IMAGE_TAG \
            --wait --timeout 5m
        '''
      }
    }
    stage('Smoke Test') {
      steps {
        sh 'curl -f http://melodai.local/health || exit 1'
        sh 'curl -f http://melodai.local/api/lyrics/ping || exit 1'
      }
    }
  }
  post {
    success { slackSend color: 'good', message: "✅ MelodAI deployed: ${IMAGE_TAG}" }
    failure { slackSend color: 'danger', message: "❌ MelodAI pipeline failed!" }
  }
}
