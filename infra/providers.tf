
terraform {
  required_version = ">= 1.5.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }

  backend "azurerm" {
    resource_group_name  = "RG-Birlasoft38"
    storage_account_name = "jatinparcelpoint"
    container_name       = "tfstate-parcelpoint"
    key                  = "parcelpoint.tfstate"
    use_azuread_auth     = true
  }
}

provider "azurerm" {
  features {}

  subscription_id = "44d80e79-9051-4a78-b819-ed7e1db15997"
  tenant_id       = "09af093f-06a6-4805-be6d-453be6a1a85e"
}
