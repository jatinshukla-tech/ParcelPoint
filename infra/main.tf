
# -----------------------------
# Virtual Network
# -----------------------------

resource "azurerm_virtual_network" "parcelpoint_vnet" {
  name                = "vnet-parcelpoint-team38"
  address_space       = ["10.0.0.0/16"]
  location            = var.location
  resource_group_name = var.resource_group_name

  tags = {
    Team        = var.team
    Environment = var.environment
    Project     = "ParcelPoint"
  }
}

# -----------------------------
# Subnet
# -----------------------------

resource "azurerm_subnet" "parcelpoint_subnet" {
  name                 = "subnet-parcelpoint"
  resource_group_name  = var.resource_group_name
  virtual_network_name = azurerm_virtual_network.parcelpoint_vnet.name
  address_prefixes     = ["10.0.1.0/24"]
}

# -----------------------------
# Network Security Group
# -----------------------------

resource "azurerm_network_security_group" "parcelpoint_nsg" {
  name                = "nsg-parcelpoint-team38"
  location            = var.location
  resource_group_name = var.resource_group_name

  security_rule {
    name                       = "Allow-SSH-My-IP"
    priority                   = 100
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "22"
    source_address_prefix      = var.ssh_allowed_cidr
    destination_address_prefix = "*"
  }

  security_rule {
    name                       = "Allow-HTTP"
    priority                   = 110
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "80"
    source_address_prefix      = "*"
    destination_address_prefix = "*"
  }

  tags = {
    Team    = var.team
    Project = "ParcelPoint"
  }
}

# -----------------------------
# Public IP
# -----------------------------

resource "azurerm_public_ip" "parcelpoint_public_ip" {
  name                = "pip-parcelpoint-team38"
  location            = var.location
  resource_group_name = var.resource_group_name
  allocation_method   = "Static"
  sku                 = "Standard"

  tags = {
    Team    = var.team
    Project = "ParcelPoint"
  }
}

# -----------------------------
# Network Interface
# -----------------------------

resource "azurerm_network_interface" "parcelpoint_nic" {
  name                = "nic-parcelpoint-team38"
  location            = var.location
  resource_group_name = var.resource_group_name

  ip_configuration {
    name                          = "internal"
    subnet_id                     = azurerm_subnet.parcelpoint_subnet.id
    private_ip_address_allocation = "Dynamic"
    public_ip_address_id          = azurerm_public_ip.parcelpoint_public_ip.id
  }

  tags = {
    Team    = var.team
    Project = "ParcelPoint"
  }
}

# -----------------------------
# Associate NSG with NIC
# -----------------------------

resource "azurerm_network_interface_security_group_association" "parcelpoint_nsg_association" {
  network_interface_id      = azurerm_network_interface.parcelpoint_nic.id
  network_security_group_id = azurerm_network_security_group.parcelpoint_nsg.id
}

# -----------------------------
# Linux Virtual Machine
# -----------------------------

resource "azurerm_linux_virtual_machine" "parcelpoint_vm" {
  name                = "vm-parcelpoint-team38"
  computer_name       = "parcelpointvm"
  resource_group_name = var.resource_group_name
  location            = var.location
  size                = var.vm_size
  admin_username      = var.admin_username

  network_interface_ids = [
    azurerm_network_interface.parcelpoint_nic.id
  ]

  admin_ssh_key {
    username   = var.admin_username
    public_key = var.ssh_public_key
  }

  os_disk {
    name                 = "disk-parcelpoint-team38"
    caching              = "ReadWrite"
    storage_account_type = "Standard_LRS"
  }

  source_image_reference {
    publisher = "Canonical"
    offer     = "ubuntu-24_04-lts"
    sku       = "server"
    version   = "latest"
  }

  disable_password_authentication = true

  # Trainer-provided Managed Identity
  identity {
    type = "UserAssigned"

    identity_ids = [
      "/subscriptions/44d80e79-9051-4a78-b819-ed7e1db15997/resourceGroups/RG-Birlasoft38/providers/Microsoft.ManagedIdentity/userAssignedIdentities/jatin-parcelpoint"
    ]
  }

  tags = {
    Team        = var.team
    Environment = var.environment
    Project     = "ParcelPoint"
  }
}
