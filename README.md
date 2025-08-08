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