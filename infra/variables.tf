variable "region" {
  description = "AWS region to deploy resources"
  type        = string
}

variable "dynamodb_table_name" {
  description = "Name of the DynamoDB table"
  type        = string
}

variable "dynamodb_billing_mode" {
  description = "Billing mode for the DynamoDB table"
  type        = string
  validation {
    condition     = contains(["PROVISIONED", "PAY_PER_REQUEST"], var.dynamodb_billing_mode)
    error_message = "Billing mode must be either 'PROVISIONED' or 'PAY_PER_REQUEST'."
  }
}

variable "dynamodb_read_capacity" {
  description = "Read capacity units for the DynamoDB table"
  type        = number
  default     = null
}

variable "dynamodb_write_capacity" {
  description = "Write capacity units for the DynamoDB table"
  type        = number
  default     = null
}

variable "dynamodb_attributes" {
  description = "List of attributes for the DynamoDB table"
  type = list(object({
    name = string
    type = string
  }))
}

variable "dynamodb_hash_key" {
  description = "Hash key for the DynamoDB table"
  type        = string
}

variable "dynamodb_range_key" {
  description = "Range key for the DynamoDB table"
  type        = string
  default     = null
}

variable "dynamodb_ttl" {
  description = "Time to live configuration for the DynamoDB table"
  type = object({
    enabled         = bool
    attribute_name  = optional(string)
  })
  default = {
    enabled         = false
    attribute_name  = "ttl"
  }
}

variable "dynamodb_tags" {
  description = "Tags for the DynamoDB table"
  type        = map(string)
  default     = {}
}

variable "iam_role_name" {
  description = "Name of the IAM role"
  type        = string
}

variable "iam_role_tags" {
  description = "Tags for the IAM role"
  type        = map(string)
  default     = {}
}

variable "iam_user_name" {
  description = "Name of the IAM user"
  type        = string
}

variable "iam_user_tags" {
  description = "Tags for the IAM user"
  type        = map(string)
  default     = {}
}

variable "environment" {
  description = "Environment for the resources"
  validation {
    condition     = contains(["local", "dev", "staging", "prod"], var.environment)
    error_message = "Environment must be one of 'local', 'dev', 'staging', or 'prod'."
  }
  type        = string
}

variable "tags" {
  description = "Common tags for all resources"
  type        = map(string)
  default     = {}
}