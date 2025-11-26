# LegalReno

Sistema de gestión legal con IA integrada.

## Stack Tecnológico

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Base de Datos**: MongoDB
- **ORM**: Drizzle ORM
- **Autenticación**: NextAuth v5
- **IA**: OpenAI, Anthropic Claude

## Configuración

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno:
```bash
cp .env.example .env
```

Edita `.env` con tus credenciales:
- `MONGODB_URI`: URL de conexión a MongoDB
- `MONGODB_DB_NAME`: Nombre de la base de datos
- `NEXTAUTH_SECRET`: Genera con `openssl rand -base64 32`
- `NEXTAUTH_URL`: URL de tu aplicación
- `OPENAI_API_KEY`: API key de OpenAI
- `ANTHROPIC_API_KEY`: API key de Anthropic

3. Iniciar MongoDB (local o usar MongoDB Atlas)

4. Ejecutar en desarrollo:
```bash
npm run dev
```

## Estructura de la Base de Datos

### Colecciones:

- **users**: Usuarios del sistema
- **contracts**: Contratos
- **tenders**: Licitaciones
- **kyc**: Verificaciones KYC/PLD
- **signatures**: Firmas electrónicas
- **datarooms**: Salas de datos
- **knowledge**: Base de conocimiento

## Scripts Disponibles

- `npm run dev`: Inicia el servidor de desarrollo
- `npm run build`: Construye la aplicación para producción
- `npm start`: Inicia el servidor de producción
- `npm run lint`: Ejecuta el linter

## Características

- ✅ Autenticación con NextAuth
- ✅ Gestión de contratos con IA
- ✅ Sistema de licitaciones
- ✅ Verificación KYC/PLD
- ✅ Firmas electrónicas
- ✅ Salas de datos virtuales
- ✅ Base de conocimiento con búsqueda semántica
- ✅ Dashboard con métricas
- ✅ Soporte multiidioma (ES/EN)
- ✅ Tema claro/oscuro

## Primer Usuario

Para crear el primer usuario, usa el endpoint de registro:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin",
    "email": "admin@legalreno.com",
    "password": "tu-password-seguro"
  }'
```

Luego inicia sesión en `/login`
