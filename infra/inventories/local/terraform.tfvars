region = "us-east-1"

###### DynamoDB configuration ######
dynamodb_table_name = "otp_table"
dynamodb_billing_mode = "PROVISIONED"

# TODO: Review requirements for read and write capacity
dynamodb_read_capacity = 10
dynamodb_write_capacity = 10

dynamodb_attributes = [
  {
    name = "hash_key"
    type = "S"
  }
]
dynamodb_hash_key = "hash_key"
###################################

###### IAM configuration ######
iam_role_name = "otp_service"

iam_user_name = "localstack"

###############################

##### General configuration #####
environment = "local"
tags = {
  Environment = "local"
  Project     = "otp-service"
}
#################################