# LegalReno 🏛️

Sistema de gestión legal con IA integrada para contratos, licitaciones, KYC y más.

## 🚀 Inicio Rápido

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar MongoDB Atlas (Gratis)

**Opción A: Crear tu propia base de datos (Recomendado)**

1. Crea una cuenta gratuita en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Crea un cluster gratuito (M0)
3. Configura un usuario y permite acceso desde tu IP
4. Copia la connection string

Ver **[INSTRUCCIONES.md](./INSTRUCCIONES.md)** para pasos detallados con capturas.

**Opción B: Usar MongoDB local**

Si tienes MongoDB instalado localmente:
```env
MONGODB_URI=mongodb://localhost:27017
```

### 3. Configurar variables de entorno

Edita el archivo `.env` con tu connection string de MongoDB:

```env
MONGODB_URI=mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=legalreno
```

### 4. Probar la conexión

```bash
npm run db:test
```

### 5. Poblar la base de datos

```bash
npm run db:seed
```

Esto crea usuarios de prueba y datos de ejemplo.

### 6. Iniciar el servidor

```bash
npm run dev
```

Abre http://localhost:3000/login

### 7. Iniciar sesión

**Credenciales de prueba:**
- Email: `admin@legalreno.com`
- Password: `password123`

## 📦 Stack Tecnológico

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Base de Datos**: MongoDB + Drizzle ORM
- **Autenticación**: NextAuth v5
- **IA**: OpenAI, Anthropic Claude

## 🗂️ Estructura de la Base de Datos

- **users** - Usuarios del sistema
- **contracts** - Contratos
- **tenders** - Licitaciones
- **kyc** - Verificaciones KYC/PLD
- **signatures** - Firmas electrónicas
- **datarooms** - Salas de datos
- **knowledge** - Base de conocimiento

## 📜 Scripts Disponibles

```bash
npm run dev          # Servidor de desarrollo
npm run build        # Build para producción
npm start            # Servidor de producción
npm run db:test      # Probar conexión a MongoDB
npm run db:seed      # Poblar base de datos
npm run db:studio    # Abrir Drizzle Studio
npm run lint         # Ejecutar linter
```

## ✨ Características

- ✅ Autenticación segura con NextAuth
- ✅ Gestión de contratos con extracción IA
- ✅ Sistema de licitaciones públicas
- ✅ Verificación KYC/PLD automatizada
- ✅ Firmas electrónicas (DocuSign, Adobe Sign)
- ✅ Salas de datos virtuales
- ✅ Base de conocimiento con búsqueda semántica
- ✅ Dashboard con métricas y mapas
- ✅ Soporte multiidioma (ES/EN)
- ✅ Tema claro/oscuro
- ✅ Chat con IA legal

## 📚 Documentación

Toda la documentación del proyecto está organizada en la carpeta `docs/`:

- **[Guías de Configuración](docs/setup/)** - Setup, instalación y configuración inicial
- **[Funcionalidades](docs/features/)** - Documentación de todas las características
- **[APIs](docs/api/)** - Documentación de APIs e integraciones
- **[Índice Completo](docs/README.md)** - Índice de toda la documentación

### Documentos Importantes

- 📖 [Empezar Aquí](docs/setup/EMPEZAR-AQUI.md) - Guía de inicio rápido
- ⚙️ [Configuración](docs/setup/SETUP.md) - Setup completo del proyecto
- 🔐 [Autenticación](docs/features/AUTENTICACION.md) - Sistema de autenticación
- 🤖 [IA con Bedrock](docs/features/AMAZON-BEDROCK-IA-IMPLEMENTADO.md) - Integración con AWS
- 🔌 [API RPA](docs/api/API-RPA-UIPATH-DOCUMENTACION.md) - Integración con UiPath

## 🔧 Solución de Problemas

- Ver [INSTRUCCIONES.md](docs/setup/INSTRUCCIONES.md) para configuración detallada
- Ver [SOLUCION-BEDROCK-PERMISOS.md](docs/setup/SOLUCION-BEDROCK-PERMISOS.md) para problemas con AWS
- Consulta la [documentación completa](docs/README.md) para más información

## 📄 Licencia

Privado - RenoFMS
