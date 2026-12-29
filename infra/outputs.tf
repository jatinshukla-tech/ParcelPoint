output "vm_name" {
  value = azurerm_linux_virtual_machine.parcelpoint_vm.name
}

output "vm_public_ip" {
  value = azurerm_public_ip.parcelpoint_public_ip.ip_address
}

output "vm_private_ip" {
  value = azurerm_network_interface.parcelpoint_nic.private_ip_address
}