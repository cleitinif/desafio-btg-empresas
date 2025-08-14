variable "name" {
  description = "Name of the IAM user"
  type        = string
}

variable "create_iam_access_key" {
  description = "Flag to create an IAM access key"
  type        = bool
  default     = false
}

variable "policy_arns" {
  description = "List of IAM policy ARNs to attach to the user"
  type        = list(string)
  default     = []
}

variable "tags" {
  description = "Tags to apply to the IAM user"
  type        = map(string)
  default     = {}
}