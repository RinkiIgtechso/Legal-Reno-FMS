# Solución: Error de Permisos AWS Bedrock

## 🔴 Problema Identificado

Tu usuario IAM `reno_legal` no tiene permisos para usar AWS Bedrock.

**Error:**
```
AccessDeniedException: User: arn:aws:iam::487482154942:user/reno_legal 
is not authorized to perform: bedrock:InvokeModel
```

## ✅ Solución: Agregar Permisos IAM

### Opción 1: Usar la Consola de AWS (Recomendado)

1. **Ir a IAM en AWS Console**
   - Abre https://console.aws.amazon.com/iam/
   - Inicia sesión con tu cuenta

2. **Buscar tu usuario**
   - En el menú lateral, click en "Users"
   - Busca y selecciona el usuario `reno_legal`

3. **Agregar política de permisos**
   - Click en la pestaña "Permissions"
   - Click en "Add permissions" → "Attach policies directly"
   - Busca y selecciona una de estas opciones:

#### Opción A: Política Administrada de AWS (Más fácil)
Busca y selecciona:
- `AmazonBedrockFullAccess` (acceso completo a Bedrock)

#### Opción B: Política Personalizada (Más seguro - Solo lo necesario)
1. Click en "Create policy"
2. Selecciona la pestaña "JSON"
3. Pega esta política:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "BedrockInvokeModel",
            "Effect": "Allow",
            "Action": [
                "bedrock:InvokeModel",
                "bedrock:InvokeModelWithResponseStream"
            ],
            "Resource": [
                "arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-5-sonnet-20240620-v1:0",
                "arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-sonnet-20240229-v1:0",
                "arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-haiku-20240307-v1:0"
            ]
        }
    ]
}
```

4. Click "Next"
5. Nombre de la política: `BedrockInvokeModelPolicy`
6. Click "Create policy"
7. Vuelve a tu usuario y adjunta esta nueva política

### Opción 2: Usar AWS CLI

Si tienes AWS CLI configurado, ejecuta:

```bash
# Opción A: Política administrada
aws iam attach-user-policy \
  --user-name reno_legal \
  --policy-arn arn:aws:iam::aws:policy/AmazonBedrockFullAccess

# Opción B: Crear y adjuntar política personalizada
aws iam create-policy \
  --policy-name BedrockInvokeModelPolicy \
  --policy-document file://bedrock-policy.json

aws iam attach-user-policy \
  --user-name reno_legal \
  --policy-arn arn:aws:iam::487482154942:policy/BedrockInvokeModelPolicy
```

## 🔍 Verificar Acceso al Modelo

Después de agregar los permisos, también necesitas:

### 1. Solicitar Acceso al Modelo Claude 3.5 Sonnet

1. Ve a la consola de Bedrock: https://console.aws.amazon.com/bedrock/
2. En el menú lateral, click en "Model access"
3. Click en "Manage model access" o "Request model access"
4. Busca "Claude 3.5 Sonnet" y marca la casilla
5. Click en "Request model access" o "Save changes"
6. Espera la aprobación (usualmente es instantánea)

### 2. Verificar la Región

Asegúrate de que:
- Estás en la región correcta (us-east-1)
- El modelo está disponible en esa región
- Has solicitado acceso en esa región específica

## 🧪 Probar la Conexión

Después de configurar los permisos, ejecuta:

```bash
npm run test:bedrock
```

Deberías ver:
```
✅ Response received!
📝 AI Response:
   [Respuesta de Claude]
🎉 Bedrock is working correctly!
```

## 🔄 Alternativa: Usar OpenAI en lugar de Bedrock

Si no puedes configurar Bedrock ahora, puedes usar OpenAI temporalmente:

### 1. Ya tienes la API key de OpenAI en tu .env:
```env
OPENAI_API_KEY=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
```

### 2. Modificar temporalmente la API de chat

Puedo crear una versión alternativa que use OpenAI si prefieres.

## 📋 Checklist de Solución

- [ ] Agregar política de permisos al usuario IAM `reno_legal`
- [ ] Solicitar acceso al modelo Claude 3.5 Sonnet en Bedrock
- [ ] Verificar que estás en la región us-east-1
- [ ] Ejecutar `npm run test:bedrock` para verificar
- [ ] Probar el chat en http://localhost:3000/ai-chat

## 💡 Notas Importantes

1. **Costos**: Bedrock cobra por uso. Claude 3.5 Sonnet cuesta aproximadamente:
   - Input: $3 por millón de tokens
   - Output: $15 por millón de tokens

2. **Límites**: Verifica los límites de tu cuenta en la consola de Bedrock

3. **Seguridad**: Nunca compartas tus credenciales AWS en repositorios públicos

## 🆘 Si Sigues Teniendo Problemas

1. Verifica que el usuario IAM tenga la política correcta
2. Confirma que solicitaste acceso al modelo
3. Espera unos minutos después de agregar permisos
4. Intenta con una región diferente (us-west-2)
5. Contacta al administrador de tu cuenta AWS

---

**Fecha**: 27 de noviembre de 2025
**Estado**: Pendiente de configuración de permisos IAM
