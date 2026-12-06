pipeline {
  agent {
    label 'rootless-docker'
  }

  environment {
    BACKEND_IMAGE = 'nilupulbandara40/tutor-fee-system-backend'
    FRONTEND_IMAGE = 'nilupulbandara40/tutor-fee-system-frontend'
    TF_STATE_DIR = '/var/jenkins_home/tutor-fee-terraform'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Build Images') {
      steps {
        sh '''
          docker build -t $BACKEND_IMAGE:$BUILD_NUMBER ./backend
          docker build -t $FRONTEND_IMAGE:$BUILD_NUMBER \
            --build-arg VITE_API_URL=http://localhost:5000 ./frontend

          docker tag $BACKEND_IMAGE:$BUILD_NUMBER $BACKEND_IMAGE:latest
          docker tag $FRONTEND_IMAGE:$BUILD_NUMBER $FRONTEND_IMAGE:latest
        '''
      }
    }

    stage('Push to Docker Hub') {
      steps {
        withCredentials([usernamePassword(
          credentialsId: 'dockerhub-credentials',
          usernameVariable: 'DH_USER',
          passwordVariable: 'DH_TOKEN'
        )]) {
          sh '''
            echo "$DH_TOKEN" | docker login -u "$DH_USER" --password-stdin

            docker push $BACKEND_IMAGE:$BUILD_NUMBER
            docker push $BACKEND_IMAGE:latest
            docker push $FRONTEND_IMAGE:$BUILD_NUMBER
            docker push $FRONTEND_IMAGE:latest

            docker logout
          '''
        }
      }
    }

    stage('Deploy with Terraform') {
      steps {
        sh '''
          set -eu

          cp "$TF_STATE_DIR/terraform.tfstate" terraform/terraform.tfstate
          cp "$TF_STATE_DIR/terraform.auto.tfvars.json" terraform/terraform.auto.tfvars.json

          chmod 600 terraform/terraform.auto.tfvars.json

          cd terraform

          trap 'if [ -f terraform.tfstate ]; then cp terraform.tfstate "$TF_STATE_DIR/terraform.tfstate"; chmod 600 "$TF_STATE_DIR/terraform.tfstate"; fi; rm -f terraform.auto.tfvars.json' EXIT

          terraform init -input=false

          terraform apply -input=false -auto-approve \
            -var="image_tag=$BUILD_NUMBER"
        '''
      }
    }
  }

  post {
    always {
      sh 'docker logout || true'
    }
  }
}
