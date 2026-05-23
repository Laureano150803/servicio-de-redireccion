provider "aws" {
  region = "us-east-1"
}

# --- REFERENCIA A LA TABLA DYNAMODB EXISTENTE ---
data "aws_dynamodb_table" "urls_table" {
  name = "UrlsTable" # El nombre exacto de la tabla que creaste en el Módulo 1
}
data "aws_dynamodb_table" "clicks_table" {
  name = "ClicksTable" 
}

# --- ROL Y PERMISOS PARA LA LAMBDA ---
resource "aws_iam_role" "lambda_role" {
  name = "modulo2_redirect_role"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "lambda_logs" {
  role       = aws_iam_role.lambda_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

# Permiso específico SOLO de LECTURA para esta tabla
resource "aws_iam_role_policy" "dynamodb_read_policy" {
  name = "dynamodb_read_policy"
  role = aws_iam_role.lambda_role.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "dynamodb:GetItem"
      ]
      Resource = data.aws_dynamodb_table.urls_table.arn
    }]
  })
}
# Permiso para registrar el evento de clic
resource "aws_iam_role_policy" "dynamodb_write_clicks_policy" {
  name = "dynamodb_write_clicks_policy"
  role = aws_iam_role.lambda_role.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "dynamodb:PutItem"
      ]
      Resource = data.aws_dynamodb_table.clicks_table.arn
    }]
  })
}

# --- LAMBDA FUNCTION ---
resource "aws_lambda_function" "redirect_lambda" {
  function_name    = "modulo2-redirect-url"
  role             = aws_iam_role.lambda_role.arn
  handler          = "index.handler"
  runtime          = "nodejs20.x"
  filename         = "deploy.zip"
  source_code_hash = filebase64sha256("deploy.zip")
  timeout          = 10

  environment {
    variables = {
      TABLE_NAME = data.aws_dynamodb_table.urls_table.name
      CLICKS_TABLE_NAME = data.aws_dynamodb_table.clicks_table.name
    }
  }
}

# --- API GATEWAY ---
resource "aws_apigatewayv2_api" "api" {
  name          = "redirect-api"
  protocol_type = "HTTP"
}

resource "aws_apigatewayv2_integration" "lambda_integration" {
  api_id           = aws_apigatewayv2_api.api.id
  integration_type = "AWS_PROXY"
  integration_uri  = aws_lambda_function.redirect_lambda.invoke_arn
}

# RUTA CORRECTA: GET /{codigo}
resource "aws_apigatewayv2_route" "route" {
  api_id    = aws_apigatewayv2_api.api.id
  route_key = "GET /{codigo}"
  target    = "integrations/${aws_apigatewayv2_integration.lambda_integration.id}"
}

resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.api.id
  name        = "$default"
  auto_deploy = true
}

resource "aws_lambda_permission" "api_gw" {
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.redirect_lambda.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.api.execution_arn}/*/*"
}

# --- URL DE SALIDA ---
output "api_endpoint" {
  value       = aws_apigatewayv2_api.api.api_endpoint
  description = "Añade el código corto al final de esta URL en tu navegador (ej: https://.../V1StGq) para probar la redirección."
}