# Use the existing trainer-provided Resource Group
data "azurerm_resource_group" "existing" {
  name = var.resource_group_name
}

# Create Virtual Network
resource "azurerm_virtual_network" "parcelpoint_vnet" {
  name                = "parcelpoint-vnet"
  location            = data.azurerm_resource_group.existing.location
  resource_group_name = data.azurerm_resource_group.existing.name
  address_space       = ["10.20.0.0/16"]

  tags = {
    project     = "ParcelPoint"
    environment = "training"
    managed_by  = "Terraform"
  }
}

# Create Subnet
resource "azurerm_subnet" "parcelpoint_subnet" {
  name                 = "parcelpoint-subnet"
  resource_group_name  = data.azurerm_resource_group.existing.name
  virtual_network_name = azurerm_virtual_network.parcelpoint_vnet.name
  address_prefixes     = ["10.20.1.0/24"]
}

# Create Network Security Group
resource "azurerm_network_security_group" "parcelpoint_nsg" {
  name                = "parcelpoint-nsg"
  location            = data.azurerm_resource_group.existing.location
  resource_group_name = data.azurerm_resource_group.existing.name

  tags = {
    project = "ParcelPoint"
  }
}

# Associate NSG with Subnet
resource "azurerm_subnet_network_security_group_association" "parcelpoint_nsg_association" {
  subnet_id                 = azurerm_subnet.parcelpoint_subnet.id
  network_security_group_id = azurerm_network_security_group.parcelpoint_nsg.id
}
