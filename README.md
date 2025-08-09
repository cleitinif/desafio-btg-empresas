# Desafio BTG

## Descrição

## Rodando o projeto

- [ ] Terraform 1.12.0
- [ ] Docker
- [ ] Nodejs 24.4

## Premissas

Por ser um desafio técnico e não ter tido um refinamento técnico ou uma entrevista de system design, vou seguir meus devaneios

### Requisitos mínimos

| Requisito                                                                           | Descrição                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| O OTP deve estar associado a uma entidade no banco de dados (conta, usuário, etc)   | Dado que o OTP é utilizado para autenticação, será criado uma entidade mínima no banco de dados, apenas com um identificador para ser relacionado com o token.                                                                                                                                                                                                                                                                                               |
| Lidar com tentativas excessivas ao validar o token, bloqueando o usuário em questão | Visando evitar ataques de força bruta, o sistema deve identificar erros consecutivos na validação de um token e realizar o bloqueio temporário do usuário, evitando que o mesmo gere e valide novos tokens. O ideal seria um rate limit por owner do token e por cliente da API (outra API, podendo ser identificada por um token por exemplo, ou um usuário identificado pelo IP. Este rate limit poderia ser configurado através do AWS API Gateway e WAF) |
| Expirar o token após o uso                                                          | O sistema deve evitar reutilização de tokens                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Permitir que o token tenha um tempo de expiração configurável                       | O sistema deve inutilizar um token automaticamente de acordo com a configuração de TTL                                                                                                                                                                                                                                                                                                                                                                       |

## Estratégia de geração de código OTP

Foram avaliadas duas estratégias para a geração do código OTP.

### Número aleatório e unpredictable

Uma possibilidade seria gerar um número (ou string) aleatória e armazenar o resultando no banco de dados para uma validação posterior.

Para uma maior segurança, seria interessante manter os tokens criptografados ou apenas o hash no banco de dados, pois caso um atacante tenha acesso ao Dynamo, não consiga ter acesso diretamente ao token.

Esta opção traz simplicidade e customização no algoritmo.

### Seguindo a RFC 4226

Outra possibilidade seria seguir a proposta da [RFC 4226](https://datatracker.ietf.org/doc/html/rfc4226). Com isso, seria seguido um padrão já conhecido e implementado pelo mercado, possibilitando a extensão da [RFC 6238](https://datatracker.ietf.org/doc/html/rfc6238) para utilizar o TOTP. Também por não ser necessário a implementação de um software/hardware do lado do cliente, não seria necessário implementar features relacionadas a isso, já que o envio poderá ser feito via email ou sms.

Esta opção traz padronização, extensibilidade para implementar TOTP no futuro e se apoia em RFCs.

## Diagramas

### Diagrama de sequência da rota POST /hotp

```mermaid
---
config:
  look: neo
  theme: redux-color
---
sequenceDiagram
  actor User as User
  participant OTPController as OTPController
  participant HOTPHandler as HOTPHandler
  participant OTPRepository as OTPRepository
  participant ValidateService as ValidateService
  participant OTP as OTP
  autonumber
  User ->> OTPController: POST /hotp/
  OTPController ->> OTPController: Validate body
  alt body is valid
    OTPController ->> HOTPHandler: generateCode()
    HOTPHandler ->> OTPRepository: Get OTP/User metadata

    alt user found
      OTPRepository -->> HOTPHandler: 
      HOTPHandler ->> ValidateService: Validate attempts, user suspended, etc
      ValidateService -->> HOTPHandler: 
      alt user is suspended
        HOTPHandler -->> OTPController: Error
        OTPController -->> User: 403
      end
    end
    HOTPHandler ->> HOTPHandler: Sum the counter (start from 0 if user not exists yet)
    HOTPHandler ->> OTPRepository: Upsert OTP/User metadata
    
    HOTPHandler ->> OTP: generateCode()
    OTP -->> HOTPHandler: 
    HOTPHandler ->> NotifyService: sendCode()
    NotifyService -->> HOTPHandler:

    HOTPHandler -->> OTPController:<br>
    OTPController -->> User: 201
  else body is invalid
    OTPController -->> User: 422
  end
```

### Diagrama de sequência da rota POST /hotp/validate

```mermaid
---
config:
  look: neo
  theme: redux-color
---
sequenceDiagram
  actor User as User
  participant OTPController as OTPController
  participant HOTPHandler as HOTPHandler
  participant OTPRepository as OTPRepository
  participant ValidateService as ValidateService
  participant OTP as OTP
  autonumber
  User ->> OTPController: POST /hotp/validate
  OTPController ->> OTPController: Validate body
  alt body is valid
    OTPController ->> HOTPHandler: Validate code
    HOTPHandler ->> OTPRepository: Get OTP/User metadata
    OTPRepository -->> HOTPHandler: 

    alt user found
      HOTPHandler ->> HOTPHandler: Check if otp is already validated

      alt otp is not validated yet
        HOTPHandler ->> ValidateService: Validate attempts, user suspended, etc
        ValidateService -->> HOTPHandler: 
        alt attempt is valid or user is not suspended
          HOTPHandler ->> HOTPHandler: Validate if code is expired
          alt code is not expired
            HOTPHandler ->> OTP: generateCode()
            OTP -->> HOTPHandler: 
            HOTPHandler ->> HOTPHandler: compare received code with generated code
            alt code is equal
              HOTPHandler ->> OTPRepository: Update counter, clear attempts and expires_at
              OTPRepository -->> HOTPHandler:
              HOTPHandler -->> OTPController: <br>
              OTPController -->> User: 200
            else code is not equal
              HOTPHandler ->> OTPRepository: Update attempts
              OTPRepository -->> HOTPHandler:
              HOTPHandler -->> OTPController: Error
              OTPController -->> User: 400
            end
          else code is expired
            HOTPHandler -->> OTPController: Error
            OTPController -->> User: 400
          end
      else otp is already validated
        HOTPHandler -->> OTPController: Error
        OTPController -->> User: 400
      end
      else user is suspended
        HOTPHandler -->> OTPController: Error
        OTPController -->> User: 403
      end
    else user not found
      HOTPHandler -->> OTPController: Error
      OTPController -->> User: 404
    end
  else body is invalid
    OTPController -->> User: 422
  end
```

### Diagrama de componentes

Devido ao curto prazo, foi adotado a seguinte arquitetura para entregar o projeto proposto:

```mermaid
architecture-beta
    group aws(cloud)[AWS]

    service user(internet)[User]

    service lambda(server)[Lambda] in aws
    service dynamo(database)[DynamoDB] in aws
    service ses(server)[SES] in aws

    user:B --> T:lambda

    lambda:R --> L:dynamo
    lambda:B --> L:ses
```

Pensando em uma futura evolução, melhorando a resiliência e tolerância a erros, esta seria uma v2:

```
architecture-beta
    group aws(cloud)[AWS]

    service user(internet)[User]

    service apigw(server)[API Gateway] in aws
    service queue(server)[SQS] in aws
    service consumer(server)[Consumer Lambda] in aws

    service lambda(server)[API Lambda] in aws
    service dynamo(database)[DynamoDB] in aws
    service ses(server)[SES] in aws

    user:B --> T:apigw
    apigw:B --> T:lambda

    lambda:R --> L:dynamo
    lambda:B --> L:queue
    consumer:L -- R:queue
    consumer:R --> L:ses


```

## Evoluções

### Múltiplos tipos de OTP