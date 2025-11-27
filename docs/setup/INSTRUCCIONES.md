# 🚀 Instrucciones de Configuración

## Paso 1: Configurar MongoDB Atlas (5 minutos)

1. **Crear cuenta gratuita en MongoDB Atlas:**
   - Ve a: https://www.mongodb.com/cloud/atlas/register
   - Regístrate con tu email

2. **Crear un Cluster Gratuito:**
   - Selecciona el plan "M0 Free"
   - Elige la región más cercana (ej: AWS / N. Virginia)
   - Nombre del cluster: `Cluster0` (o el que prefieras)
   - Haz clic en "Create"

3. **Configurar acceso:**
   
   **a) Crear usuario de base de datos:**
   - Ve a "Database Access" en el menú lateral
   - Clic en "Add New Database User"
   - Username: `legalreno`
   - Password: `legalreno123` (o genera uno seguro)
   - Database User Privileges: "Atlas admin"
   - Clic en "Add User"

   **b) Permitir acceso desde tu IP:**
   - Ve a "Network Access" en el menú lateral
   - Clic en "Add IP Address"
   - Selecciona "Allow Access from Anywhere" (0.0.0.0/0)
   - Clic en "Confirm"

4. **Obtener la Connection String:**
   - Ve a "Database" en el menú lateral
   - Clic en "Connect" en tu cluster
   - Selecciona "Connect your application"
   - Copia la connection string (se ve así):
     ```
     mongodb+srv://legalreno:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
     ```
   - Reemplaza `<password>` con tu contraseña real

5. **Actualizar el archivo `.env`:**
   ```env
   MONGODB_URI=mongodb+srv://legalreno:legalreno123@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   MONGODB_DB_NAME=legalreno
   ```

## Paso 2: Poblar la Base de Datos

```bash
npm run db:seed
```

Esto creará:
- 2 usuarios de prueba
- 3 contratos de ejemplo
- 2 licitaciones
- 2 registros KYC
- 2 firmas electrónicas
- 1 sala de datos
- 3 entradas en la base de conocimiento

## Paso 3: Iniciar el Servidor

```bash
npm run dev
```

## Paso 4: Acceder a la Aplicación

Abre tu navegador en: http://localhost:3000/login

### Credenciales de Prueba:

**Administrador:**
- Email: `admin@legalreno.com`
- Password: `password123`

**Usuario Regular:**
- Email: `juan@legalreno.com`
- Password: `password123`

## 🎯 Rutas Disponibles

- `/` - Dashboard principal
- `/contracts` - Gestión de contratos
- `/tenders` - Licitaciones
- `/pld-kyc` - Verificaciones KYC
- `/signatures` - Firmas electrónicas
- `/data-room` - Salas de datos
- `/knowledge` - Base de conocimiento
- `/ai-chat` - Chat con IA
- `/settings` - Configuración

## 🔧 Comandos Útiles

```bash
# Desarrollo
npm run dev

# Producción
npm run build
npm start

# Base de datos
npm run db:seed        # Poblar con datos de prueba
npm run db:studio      # Abrir Drizzle Studio (GUI)

# Linting
npm run lint
```

## ⚠️ Solución de Problemas

### Error de conexión a MongoDB:
- Verifica que tu IP esté en la whitelist de MongoDB Atlas
- Verifica que el usuario y contraseña sean correctos
- Verifica que la connection string esté completa

### Error "NEXTAUTH_SECRET":
- Genera un nuevo secret: `openssl rand -base64 32`
- Actualiza el valor en `.env`

### Puerto 3000 ocupado:
```bash
# Usa otro puerto
PORT=3001 npm run dev
```

## 📚 Documentación Adicional

- [Next.js](https://nextjs.org/docs)
- [MongoDB Atlas](https://docs.atlas.mongodb.com/)
- [NextAuth.js](https://next-auth.js.org/)
- [Drizzle ORM](https://orm.drizzle.team/)
