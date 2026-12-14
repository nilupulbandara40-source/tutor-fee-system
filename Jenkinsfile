pipeline {
  agent {
    label 'rootless-docker'
  }

  options {
    disableConcurrentBuilds()
    timestamps()
    timeout(time: 45, unit: 'MINUTES')
  }

  // Checks GitHub every ~2 minutes (works behind a lab firewall, unlike webhooks)
  triggers {
    pollSCM('H/2 * * * *')
  }

  environment {
    BACKEND_IMAGE  = 'nilupulbandara40/tutor-fee-system-backend'
    FRONTEND_IMAGE = 'nilupulbandara40/tutor-fee-system-frontend'

    // Change these two if your subscription does not allow them
    TF_VAR_location = 'southeastasia'
    TF_VAR_vm_size  = 'Standard_B2ats_v2'

    TF_IN_AUTOMATION = 'true'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
        script {
          // Unique even when two Jenkins servers have the same build numbers
          env.IMAGE_TAG = "${env.BUILD_NUMBER}-" + sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()
        }
      }
    }

    stage('Test') {
      steps {
        sh 'docker build --target test ./backend'
      }
    }

    stage('Build Images') {
      steps {
        sh '''
          docker build -t $BACKEND_IMAGE:$IMAGE_TAG -t $BACKEND_IMAGE:latest ./backend
          docker build -t $FRONTEND_IMAGE:$IMAGE_TAG -t $FRONTEND_IMAGE:latest ./frontend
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

            docker push $BACKEND_IMAGE:$IMAGE_TAG
            docker push $BACKEND_IMAGE:latest
            docker push $FRONTEND_IMAGE:$IMAGE_TAG
            docker push $FRONTEND_IMAGE:latest
          '''
        }
      }
    }

    stage('Deploy to Azure') {
      steps {
        withCredentials([
          string(credentialsId: 'azure-client-id', variable: 'ARM_CLIENT_ID'),
          string(credentialsId: 'azure-client-secret', variable: 'ARM_CLIENT_SECRET'),
          string(credentialsId: 'azure-tenant-id', variable: 'ARM_TENANT_ID'),
          string(credentialsId: 'azure-subscription-id', variable: 'ARM_SUBSCRIPTION_ID'),
          string(credentialsId: 'tfstate-storage-account', variable: 'TFSTATE_ACCOUNT'),
          string(credentialsId: 'db-password', variable: 'TF_VAR_db_password'),
          string(credentialsId: 'jwt-secret', variable: 'TF_VAR_jwt_secret'),
          string(credentialsId: 'admin-password', variable: 'TF_VAR_admin_password')
        ]) {
          dir('terraform') {
            sh '''
              set -eu
              terraform init -input=false -reconfigure \
                -backend-config="resource_group_name=tutor-fee-tfstate-rg" \
                -backend-config="storage_account_name=$TFSTATE_ACCOUNT" \
                -backend-config="container_name=tfstate" \
                -backend-config="key=tutor-fee.tfstate"
              terraform validate
              terraform apply -input=false -auto-approve -lock-timeout=5m \
                -var="image_tag=$IMAGE_TAG"
              terraform output -raw app_url > app_url.txt
            '''
          }
        }
      }
    }

    stage('Verify Deployment') {
      steps {
        sh '''
          set -eu
          URL=$(cat terraform/app_url.txt)
          for i in $(seq 1 30); do
            BODY=$(curl -fsS -m 10 "$URL/api/health" || true)
            case "$BODY" in
              *'"mode":"database"'*"\\"version\\":\\"$IMAGE_TAG\\""*)
                curl -fsS -m 10 -o /dev/null "$URL/"
                echo "Version $IMAGE_TAG is live at $URL"
                exit 0 ;;
            esac
            echo "Waiting for $IMAGE_TAG ($i/30): $BODY"
            sleep 10
          done
          echo "New version did not become healthy. Check the VM: Run command > 'docker compose logs'."
          exit 1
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
