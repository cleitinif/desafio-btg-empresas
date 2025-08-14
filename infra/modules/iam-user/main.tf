resource "aws_iam_user" "this" {
  name                 = var.name

  tags = var.tags
}

resource "aws_iam_access_key" "this" {
  count = var.create_iam_access_key != "" ? 1 : 0

  user    = aws_iam_user.this.name
}

resource "aws_iam_user_policy_attachment" "this" {
  for_each = { for k, v in var.policy_arns : k => v }

  user       = aws_iam_user.this.name
  policy_arn = each.value
}