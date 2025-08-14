module "dynamodb" {
  source = "./modules/dynamodb"

  table_name    = var.dynamodb_table_name
  billing_mode  = var.dynamodb_billing_mode
  read_capacity = var.dynamodb_read_capacity
  write_capacity = var.dynamodb_write_capacity

  attributes = var.dynamodb_attributes
  hash_key   = var.dynamodb_hash_key
  range_key  = var.dynamodb_range_key

  tags = merge(var.dynamodb_tags, var.tags)
}