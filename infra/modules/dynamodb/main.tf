resource "aws_dynamodb_table" "this" {
  name         = var.table_name

  billing_mode = var.billing_mode
  read_capacity = var.read_capacity
  write_capacity = var.write_capacity

  dynamic "attribute" {
    for_each = var.attributes
    content {
      name = attribute.value.name
      type = attribute.value.type
    }
  }

  hash_key = var.hash_key
  range_key = var.range_key

  ttl {
    enabled = try(var.ttl.enabled, false)
    attribute_name = try(var.ttl.attribute_name, "ttl")
  }

  tags = var.tags
}

resource "aws_dynamodb_resource_policy" "this" {
  count = var.resource_policy != null ? 1 : 0

  resource_arn = aws_dynamodb_table.this.arn
  policy       = replace(var.resource_policy, "__DYNAMODB_TABLE_ARN__", aws_dynamodb_table.this.arn)
}