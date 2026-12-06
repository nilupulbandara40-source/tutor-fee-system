terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {
  host = "unix:///var/run/docker.sock"
}

variable "image_tag" {
  type = string
}

variable "db_password" {
  type      = string
  sensitive = true
}

variable "jwt_secret" {
  type      = string
  sensitive = true
}

variable "admin_password" {
  type      = string
  sensitive = true
}

resource "docker_image" "backend" {
  name         = "nilupulbandara40/tutor-fee-system-backend:${var.image_tag}"
  keep_locally = true
}

resource "docker_image" "frontend" {
  name         = "nilupulbandara40/tutor-fee-system-frontend:${var.image_tag}"
  keep_locally = true
}

resource "docker_container" "backend" {
  name  = "tutor-fee-system-backend-cd"
  image = docker_image.backend.image_id

  restart = "unless-stopped"

  env = [
    "DB_HOST=db",
    "DB_NAME=tutor_db",
    "DB_USER=postgres",
    "DB_PORT=5432",
    "DB_PASSWORD=${var.db_password}",
    "JWT_SECRET=${var.jwt_secret}",
    "ADMIN_USERNAME=admin",
    "ADMIN_PASSWORD=${var.admin_password}"
  ]

  ports {
    internal = 5000
    external = 5000
  }

  networks_advanced {
    name = "tutor-fee-system-main_default"
  }
}

resource "docker_container" "frontend" {
  name  = "tutor-fee-system-frontend-cd"
  image = docker_image.frontend.image_id

  restart = "unless-stopped"

  ports {
    internal = 80
    external = 3000
  }

  networks_advanced {
    name = "tutor-fee-system-main_default"
  }
}
