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

Stages: Checkout → Test → Build Images → Push to Docker Hub → Deploy to Azure (Terraform) → Verify Deployment.

The pipeline polls GitHub every 2 minutes. Setup (Azure, credentials, Jenkins): see [AZURE-DEPLOY.md](AZURE-DEPLOY.md).

## 4. Docker Hub Images

Backend image:

`nilupulbandara40/tutor-fee-system-backend`

Frontend image:

`nilupulbandara40/tutor-fee-system-frontend`

Images are tagged `BUILD_NUMBER-gitsha` and `latest`.

## 5. Terraform Deployment

`terraform/` creates an Azure resource group, network, Linux VM and deploys the Docker Hub images to it.
State is stored in Azure Storage. Jenkins runs it; see [AZURE-DEPLOY.md](AZURE-DEPLOY.md).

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
- Azure and application secrets are stored only in Jenkins Credentials.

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
