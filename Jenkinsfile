pipeline {
  agent { label 'rootless-docker' }

  environment {
    DOCKERHUB_USER = 'nilupulbandara40'
    BACKEND_IMAGE = 'nilupulbandara40/tutor-fee-system-backend'
    FRONTEND_IMAGE = 'nilupulbandara40/tutor-fee-system-frontend'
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

    stage('Deploy') {
      steps {
        echo 'Images pushed successfully. Deployment will be configured separately.'
      }
    }
  }

  post {
    always {
      sh 'docker logout || true'
    }
  }
}
