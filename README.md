# Tutor Fee Management System

A web-based tutor fee management application with a DevOps CI/CD workflow.

## Technology Stack

- Frontend: React / Vite
- Backend: Node.js
- Database: PostgreSQL
- Containerization: Docker
- CI/CD: Jenkins
- Container Registry: Docker Hub
- Infrastructure as Code: Terraform
- Source Control: Git and GitHub

## Project Structure

- `backend/` - Backend application
- `frontend/` - Frontend application
- `terraform/` - Infrastructure configuration
- `Jenkinsfile` - CI/CD pipeline
- `docker-compose.yml` - Docker services
- `.gitignore` - Files excluded from Git

## Prerequisites

- Git
- Docker Engine
- Docker Compose
- Terraform
- Jenkins
- Docker Hub account

## 1. Clone the Repository

Run these commands:

    git clone https://github.com/nilupulbandara40-source/tutor-fee-system.git
    cd tutor-fee-system

## 2. Run with Docker Compose

Check the configuration:

    docker compose config

Build and start the application:

    docker compose up -d --build

Check running containers:

    docker ps

Open the application:

- Frontend: http://localhost:3000
- Backend: http://localhost:5000

To stop the application:

    docker compose down

IMPORTANT: Do not use `docker compose down -v` unless you intend to delete database volumes and stored data.

## 3. Jenkins CI/CD Pipeline

The Jenkinsfile defines these stages:

1. Checkout source code from GitHub.
2. Build backend and frontend Docker images.
3. Tag images using the Jenkins build number.
4. Login to Docker Hub using Jenkins credentials.
5. Push images to Docker Hub.
6. Deploy images using Terraform.

Jenkins job configuration:

- Repository: https://github.com/nilupulbandara40-source/tutor-fee-system.git
- Branch: main
- Script Path: Jenkinsfile
- Credential ID: dockerhub-credentials

Run the pipeline using Build Now and inspect Console Output.

## 4. Docker Hub Images

Backend image:

`nilupulbandara40/tutor-fee-system-backend`

Frontend image:

`nilupulbandara40/tutor-fee-system-frontend`

Images are tagged using the Jenkins build number and latest.

## 5. Terraform Deployment

Go to the Terraform directory:

    cd terraform

Create a local variables file:

    cp terraform.auto.tfvars.example terraform.auto.tfvars.json

Edit the file and provide secure values for:

- db_password
- jwt_secret
- admin_password

Initialize Terraform:

    terraform init

Format and validate:

    terraform fmt
    terraform validate

Deploy using an image tag that exists in Docker Hub:

    terraform apply -var="image_tag=BUILD_NUMBER"

Replace BUILD_NUMBER with the actual Jenkins build number.

Terraform deployment requires the PostgreSQL container and Docker network configured by this project to be available.

## 6. Application Testing

Open http://localhost:3000 and test:

- Login
- Student Management
- Fee Collection
- Payments
- Reports

Verify that saved data remains available after restarting application containers.

## 7. Security

- Never commit real passwords or API tokens.
- Never commit Terraform state files.
- Never commit real Terraform variable files.
- Keep Jenkins credentials inside Jenkins Credentials.
- Use strong, unique passwords.
- Use `terraform.auto.tfvars.example` as a template only.

## 8. Useful Commands

- `docker ps` - List running containers.
- `docker images` - List Docker images.
- `docker compose ps` - Check Compose services.
- `docker compose logs` - View application logs.
- `terraform init` - Initialize Terraform.
- `terraform fmt` - Format Terraform files.
- `terraform validate` - Validate configuration.
- `terraform plan` - Preview infrastructure changes.
- `terraform state list` - List managed Terraform resources.

## GitHub Repository

https://github.com/nilupulbandara40-source/tutor-fee-system
