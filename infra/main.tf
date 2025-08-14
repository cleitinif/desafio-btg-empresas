locals {
  create_iam_user = var.environment == "local"
}

data "aws_caller_identity" "current" {}

data "aws_iam_policy" "AdminAccess" {
  name = "AdministratorAccess"
}

module "iam-user" {
  source = "./modules/iam-user"

  count = local.create_iam_user ? 1 : 0

  name = var.iam_user_name
  create_iam_access_key = true
  policy_arns = [data.aws_iam_policy.AdminAccess.arn]

  tags     = merge(var.iam_user_tags, var.tags)
}

module "iam-role" {
  source = "./modules/iam-role"

  inline_policy_statements = [
    {
      effect     = "Allow"
      actions    = ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem"]
      resources  = ["arn:aws:dynamodb:${var.region}:${data.aws_caller_identity.current.account_id}:table/${var.dynamodb_table_name}"]
      principals = [
        {
          type        = "AWS"
          identifiers = []
        }
      ]
    }
  ]

  trusted_role_statements = [
    {
      actions = ["sts:AssumeRole"]
      principals = [
        {
          type        = "Service"
          identifiers = ["lambda.amazonaws.com"]
        },
      ]
      conditions = []
    }
  ]

  role_name = var.iam_role_name

  tags = merge(var.iam_role_tags, var.tags)
}

module "dynamodb" {
  source = "./modules/dynamodb"

  table_name    = var.dynamodb_table_name
  billing_mode  = var.dynamodb_billing_mode
  read_capacity = var.dynamodb_read_capacity
  write_capacity = var.dynamodb_write_capacity

  attributes = var.dynamodb_attributes
  hash_key   = var.dynamodb_hash_key
  range_key  = var.dynamodb_range_key

  ttl = {
    enabled         = var.dynamodb_ttl.enabled
    attribute_name  = var.dynamodb_ttl.attribute_name
  }

  tags = merge(var.dynamodb_tags, var.tags)
}