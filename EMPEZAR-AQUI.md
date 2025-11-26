# 🎯 EMPEZAR AQUÍ

## Configuración Rápida (10 minutos)

### Paso 1: MongoDB Atlas (Base de datos gratuita)

1. **Ir a MongoDB Atlas**: https://www.mongodb.com/cloud/atlas/register

2. **Crear cuenta** con tu email

3. **Crear Cluster Gratuito**:
   - Plan: M0 (Free)
   - Región: La más cercana a ti
   - Click "Create"

4. **Crear Usuario**:
   - Menú lateral → "Database Access"
   - Click "Add New Database User"
   - Username: `legalreno`
   - Password: `legalreno123` (o el que quieras)
   - Privileges: "Atlas admin"
   - Click "Add User"

5. **Permitir tu IP**:
   - Menú lateral → "Network Access"
   - Click "Add IP Address"
   - Selecciona "Allow Access from Anywhere"
   - Click "Confirm"

6. **Copiar Connection String**:
   - Menú lateral → "Database"
   - Click "Connect" en tu cluster
   - Selecciona "Connect your application"
   - Copia la URL (se ve así):
     ```
     mongodb+srv://legalreno:<password>@cluster0.xxxxx.mongodb.net/
     ```
   - **IMPORTANTE**: Reemplaza `<password>` con tu contraseña real

### Paso 2: Configurar el Proyecto

1. **Editar el archivo `.env`** en la raíz del proyecto:

```env
MONGODB_URI=mongodb+srv://legalreno:legalreno123@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=legalreno

NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=supersecretkey123456789012345678901234567890
```

Reemplaza la URL con la que copiaste de MongoDB Atlas.

2. **Probar la conexión**:

```bash
npm run db:test
```

Si ves ✅ "Conexión exitosa", continúa al siguiente paso.

### Paso 3: Poblar la Base de Datos

```bash
npm run db:seed
```

Esto crea:
- 2 usuarios de prueba
- Contratos de ejemplo
- Licitaciones
- Registros KYC
- Y más datos de prueba

### Paso 4: Iniciar el Servidor

```bash
npm run dev
```

### Paso 5: Abrir en el Navegador

http://localhost:3000/login

**Credenciales:**
- Email: `admin@legalreno.com`
- Password: `password123`

## 🎉 ¡Listo!

Ya puedes explorar todas las funcionalidades:

- 📄 **Contratos** - Gestión y análisis con IA
- 📋 **Licitaciones** - Seguimiento de licitaciones públicas
- 🔍 **KYC/PLD** - Verificación de clientes
- ✍️ **Firmas** - Firmas electrónicas
- 📁 **Data Room** - Salas de datos virtuales
- 📚 **Knowledge** - Base de conocimiento
- 💬 **AI Chat** - Chat con IA legal
- 📊 **Dashboard** - Métricas y visualizaciones

## ❓ ¿Problemas?

### Error de conexión a MongoDB:
```bash
npm run db:test
```

Esto te dirá exactamente qué está mal.

### Ver logs detallados:
Ver **INSTRUCCIONES.md** para solución de problemas completa.

### ¿Necesitas ayuda?
Revisa los archivos:
- `INSTRUCCIONES.md` - Guía detallada
- `README.md` - Documentación completa
- `SETUP.md` - Configuración de MongoDB
