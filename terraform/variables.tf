variable "image_tag" {
  type = string
}

variable "backend_image" {
  type    = string
  default = "nilupulbandara40/tutor-fee-system-backend"
}

variable "frontend_image" {
  type    = string
  default = "nilupulbandara40/tutor-fee-system-frontend"
}

variable "prefix" {
  type    = string
  default = "tutor-fee"
}

variable "location" {
  type    = string
  default = "southeastasia"
}

variable "vm_size" {
  type    = string
  default = "Standard_B2ats_v2"
}

variable "db_password" {
  type      = string
  sensitive = true

  validation {
    condition     = length(var.db_password) >= 12 && !strcontains(var.db_password, "'")
    error_message = "db_password needs 12+ characters and no single quote."
  }
}

variable "jwt_secret" {
  type      = string
  sensitive = true

  validation {
    condition     = length(var.jwt_secret) >= 32 && !strcontains(var.jwt_secret, "'")
    error_message = "jwt_secret needs 32+ characters and no single quote."
  }
}

variable "admin_password" {
  type      = string
  sensitive = true

  validation {
    condition     = length(var.admin_password) >= 12 && !strcontains(var.admin_password, "'")
    error_message = "admin_password needs 12+ characters and no single quote."
  }
}
