terraform {
  required_version = ">= 1.5"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
    tls = {
      source  = "hashicorp/tls"
      version = "~> 4.0"
    }
  }

  # Values are supplied by Jenkins with -backend-config
  backend "azurerm" {}
}

# Credentials come from ARM_* environment variables
provider "azurerm" {
  features {}
}

resource "azurerm_resource_group" "app" {
  name     = "${var.prefix}-rg"
  location = var.location
}

resource "azurerm_virtual_network" "app" {
  name                = "${var.prefix}-vnet"
  address_space       = ["10.10.0.0/16"]
  location            = azurerm_resource_group.app.location
  resource_group_name = azurerm_resource_group.app.name
}

resource "azurerm_subnet" "app" {
  name                 = "${var.prefix}-subnet"
  resource_group_name  = azurerm_resource_group.app.name
  virtual_network_name = azurerm_virtual_network.app.name
  address_prefixes     = ["10.10.1.0/24"]
}

# Only HTTP is open. No SSH: deployments go through the Azure API.
resource "azurerm_network_security_group" "app" {
  name                = "${var.prefix}-nsg"
  location            = azurerm_resource_group.app.location
  resource_group_name = azurerm_resource_group.app.name

  security_rule {
    name                       = "allow-http"
    priority                   = 100
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "80"
    source_address_prefix      = "*"
    destination_address_prefix = "*"
  }
}

resource "azurerm_public_ip" "app" {
  name                = "${var.prefix}-ip"
  location            = azurerm_resource_group.app.location
  resource_group_name = azurerm_resource_group.app.name
  allocation_method   = "Static"
  sku                 = "Standard"
}

resource "azurerm_network_interface" "app" {
  name                = "${var.prefix}-nic"
  location            = azurerm_resource_group.app.location
  resource_group_name = azurerm_resource_group.app.name

  ip_configuration {
    name                          = "primary"
    subnet_id                     = azurerm_subnet.app.id
    private_ip_address_allocation = "Dynamic"
    public_ip_address_id          = azurerm_public_ip.app.id
  }
}

resource "azurerm_network_interface_security_group_association" "app" {
  network_interface_id      = azurerm_network_interface.app.id
  network_security_group_id = azurerm_network_security_group.app.id
}

# Azure requires a key for Linux VMs; port 22 stays closed
resource "tls_private_key" "vm" {
  algorithm = "RSA"
  rsa_bits  = 4096
}

resource "azurerm_linux_virtual_machine" "app" {
  name                  = "${var.prefix}-vm"
  location              = azurerm_resource_group.app.location
  resource_group_name   = azurerm_resource_group.app.name
  size                  = var.vm_size
  admin_username        = "azureuser"
  network_interface_ids = [azurerm_network_interface.app.id]

  admin_ssh_key {
    username   = "azureuser"
    public_key = tls_private_key.vm.public_key_openssh
  }

  os_disk {
    caching              = "ReadWrite"
    storage_account_type = "Standard_LRS"
  }

  source_image_reference {
    publisher = "Canonical"
    offer     = "ubuntu-24_04-lts"
    sku       = "server"
    version   = "latest"
  }
}

# Re-runs on the VM whenever the image tag (or a secret) changes
resource "azurerm_virtual_machine_run_command" "deploy" {
    name               = "deploy-${var.image_tag}"
  location           = azurerm_resource_group.app.location
  virtual_machine_id = azurerm_linux_virtual_machine.app.id

  source {
    script = replace(templatefile("${path.module}/deploy.sh.tftpl", {
      compose_b64    = base64encode(file("${path.module}/compose.prod.yml"))
      backend_image  = var.backend_image
      frontend_image = var.frontend_image
      image_tag      = var.image_tag
    }), "\r\n", "\n")
  }

  protected_parameter {
    name  = "DB_PASSWORD"
    value = var.db_password
  }

  protected_parameter {
    name  = "JWT_SECRET"
    value = var.jwt_secret
  }

  protected_parameter {
    name  = "ADMIN_PASSWORD"
    value = var.admin_password
  }

  depends_on = [azurerm_network_interface_security_group_association.app]
}
