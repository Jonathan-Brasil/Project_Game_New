# API de Usuários

Esta documentação descreve as rotas disponíveis para gerenciamento de usuários.

## Rotas Disponíveis

### 1. Cadastro de Usuário
**POST** `/api/users/register`

Cadastra um novo usuário no sistema.

**Body:**
```json
{
  "name": "João Silva",
  "email": "joao@exemplo.com",
  "password": "senha123"
}
```

**Resposta de Sucesso (201):**
```json
{
  "success": true,
  "message": "Usuário cadastrado com sucesso",
  "user": {
    "id": 1,
    "name": "João Silva",
    "email": "joao@exemplo.com",
    "createdAt": "2024-01-01T10:00:00.000Z"
  }
}
```

**Resposta de Erro (409):**
```json
{
  "success": false,
  "message": "Este e-mail já está cadastrado"
}
```

### 2. Login de Usuário
**POST** `/api/users/login`

Autentica um usuário e retorna um token JWT.

**Body:**
```json
{
  "email": "joao@exemplo.com",
  "password": "senha123"
}
```

**Resposta de Sucesso (200):**
```json
{
  "success": true,
  "message": "Login realizado com sucesso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "João Silva",
    "email": "joao@exemplo.com"
  }
}
```

**Resposta de Erro (401):**
```json
{
  "success": false,
  "message": "Credenciais inválidas"
}
```

### 3. Perfil do Usuário (Protegida)
**GET** `/api/users/profile`

Retorna os dados do usuário autenticado.

**Headers:**
```
Authorization: Bearer <token>
```

**Resposta de Sucesso (200):**
```json
{
  "success": true,
  "message": "Perfil do usuário",
  "user": {
    "id": 1,
    "name": "João Silva",
    "email": "joao@exemplo.com",
    "createdAt": "2024-01-01T10:00:00.000Z"
  }
}
```

### 4. Verificar Token
**GET** `/api/users/verify`

Verifica se o token JWT é válido.

**Headers:**
```
Authorization: Bearer <token>
```

**Resposta de Sucesso (200):**
```json
{
  "success": true,
  "message": "Token válido",
  "user": {
    "id": 1,
    "name": "João Silva",
    "email": "joao@exemplo.com"
  }
}
```

## Segurança

- As senhas são criptografadas usando bcrypt antes de serem salvas no banco
- Tokens JWT expiram em 24 horas
- Todas as rotas protegidas requerem o header `Authorization: Bearer <token>`
- Validações de dados são aplicadas tanto no modelo quanto no controller

## Exemplos de Uso com cURL

### Cadastro:
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"João Silva","email":"joao@exemplo.com","password":"senha123"}'
```

### Login:
```bash
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"joao@exemplo.com","password":"senha123"}'
```

### Acessar perfil (com token):
```bash
curl -X GET http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```
