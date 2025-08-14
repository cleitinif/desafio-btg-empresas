variable "role_name" {
  description = "The name of the IAM role"
  type        = string
}

variable "trusted_role_statements" {
  description = "List of trusted role statements"
  type        = list(object({
    actions    = list(string)
    principals = list(object({
      type        = string
      identifiers = list(string)
    }))
    conditions = list(object({
      test     = string
      variable = string
      values   = list(string)
    }))
  }))
}

variable "inline_policy_statements" {
  description = "List of inline policy statements"
  type        = list(object({
    sid           = optional(string)
    actions       = optional(list(string))
    not_actions   = optional(list(string))
    effect       = string
    resources     = optional(list(string))
    principals    = optional(list(object({
      type        = string
      identifiers = list(string)
    })))
  }))
}

variable "tags" {
  description = "Tags for the IAM role"
  type        = map(string)
  default     = {}
}