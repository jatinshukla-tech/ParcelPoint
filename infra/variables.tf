variable "resource_group_name" {
  description = "Existing Resource Group provided by the trainer"
  type        = string
}

variable "location" {
  description = "Azure region provided by the trainer"
  type        = string
}

variable "vm_name" {
  description = "Name of the ParcelPoint virtual machine"
  type        = string
  default     = "parcelpoint-vm"
}

variable "vm_size" {
  description = "VM size approved by the trainer"
  type        = string
}

variable "admin_username" {
  description = "Linux administrator username"
  type        = string
}

variable "ssh_public_key" {
  description = "Public SSH key for VM access"
  type        = string
  sensitive   = true
}

variable "subnet_id" {
  description = "Existing subnet ID provided by the trainer"
  type        = string
}
