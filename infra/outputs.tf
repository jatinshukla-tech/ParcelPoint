output "resource_group_name" {
  description = "Name of the existing Azure Resource Group"
  value       = data.azurerm_resource_group.existing.name
}

output "virtual_network_name" {
  description = "Name of the ParcelPoint Virtual Network"
  value       = azurerm_virtual_network.parcelpoint_vnet.name
}

output "subnet_id" {
  description = "ID of the ParcelPoint subnet"
  value       = azurerm_subnet.parcelpoint_subnet.id
}

output "network_security_group_name" {
  description = "Name of the ParcelPoint Network Security Group"
  value       = azurerm_network_security_group.parcelpoint_nsg.name
}

