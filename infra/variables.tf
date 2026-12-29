variable "resource_group_name" {
  description = "Existing Azure resource group"
  type        = string
}

variable "location" {
  description = "Azure region"
  type        = string
}

variable "vm_size" {
  description = "Azure virtual machine size"
  type        = string
}

variable "admin_username" {
  description = "Linux VM administrator username"
  type        = string
}

variable "ssh_public_key" {
  description = "Public SSH key for VM authentication"
  type        = string
}

variable "team" {
  description = "Team identifier"
  type        = string
}

variable "environment" {
  description = "Deployment environment"
  type        = string
}
variable "ssh_allowed_cidr" {
  description = "Approved public IP CIDR for SSH access"
  type        = string
}