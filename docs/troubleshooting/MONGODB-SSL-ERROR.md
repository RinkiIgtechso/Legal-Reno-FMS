# Solución: Error SSL de MongoDB

## Error

```
MongoServerSelectionError: 78550000:error:0A000438:SSL routines:ssl3_read_bytes:tlsv1 alert internal error
```

## Causa

Este error ocurre cuando hay un problema con la conexión SSL/TLS a MongoDB Atlas (MongoDB en la nube).

## Diagnóstico Rápido

**Si ves este error específico:**
```
error:0A000438:SSL routines:ssl3_read_bytes:tlsv1 alert internal error
```

Las causas más probables son (en orden):

1. ❌ **Tu IP no está en la whitelist de MongoDB Atlas** (90% de los casos)
2. ❌ **Usuario o contraseña incorrectos** (8% de los casos)
3. ❌ **Problema con OpenSSL en Windows** (2% de los casos)

**Prueba primero la Solución 2 (IP Whitelist)**

## Soluciones

### Solución 1: Verificar la Cadena de Conexión

Asegúrate de que tu `MONGODB_URI` en `.env` sea correcta:

**Para MongoDB Atlas:**
```env
MONGODB_URI=mongodb+srv://usuario:contraseña@cluster.mongodb.net/nombre-db?retryWrites=true&w=majority
```

**Para MongoDB Local:**
```env
MONGODB_URI=mongodb://localhost:27017/legalreno
```

### Solución 2: Verificar IP Whitelist en MongoDB Atlas (MUY IMPORTANTE)

Si usas MongoDB Atlas, este es el problema más común:

1. Ve a tu cluster en [MongoDB Atlas](https://cloud.mongodb.com)
2. Click en "Network Access" en el menú lateral izquierdo
3. Verifica si tu IP actual está en la lista
4. **Para desarrollo**, haz click en "ADD IP ADDRESS"
5. Selecciona "ALLOW ACCESS FROM ANYWHERE" (0.0.0.0/0)
6. Click en "Confirm"
7. **Espera 1-2 minutos** para que los cambios se apliquen

**NOTA**: En producción, solo agrega IPs específicas por seguridad.

### Solución 3: Verificar Usuario y Contraseña

1. Ve a "Database Access" en MongoDB Atlas
2. Verifica que el usuario existe y tiene permisos de "Read and write to any database"
3. **Si acabas de crear el usuario, espera 1-2 minutos**
4. Si la contraseña tiene caracteres especiales, asegúrate de codificarlos:
   - `@` → `%40`
   - `#` → `%23`
   - `$` → `%24`
   - `%` → `%25`
   - `/` → `%2F`
   - `:` → `%3A`

Ejemplo:
```env
# Si tu contraseña es: Pass@123#
MONGODB_URI=mongodb+srv://usuario:Pass%40123%23@cluster.mongodb.net/db
```

**TIP**: Para evitar problemas, crea una contraseña sin caracteres especiales (solo letras y números).

### Solución 4: Actualizar Configuración SSL (Ya Implementada)

El archivo `lib/db/index.ts` ahora detecta automáticamente si usas MongoDB Atlas y configura SSL correctamente:

- ✅ Detecta MongoDB Atlas automáticamente
- ✅ Configura SSL solo cuando es necesario
- ✅ Permite certificados inválidos en desarrollo
- ✅ Configura timeouts apropiados

### Solución 5: Usar MongoDB Local (Alternativa)

Si tienes problemas persistentes con Atlas, puedes usar MongoDB local:

1. **Instalar MongoDB:**
   - Windows: [Descargar MongoDB Community](https://www.mongodb.com/try/download/community)
   - Con Chocolatey: `choco install mongodb`

2. **Iniciar MongoDB:**
   ```bash
   # Windows (como servicio)
   net start MongoDB
   
   # O manualmente
   mongod --dbpath C:\data\db
   ```

3. **Actualizar .env:**
   ```env
   MONGODB_URI=mongodb://localhost:27017/legalreno
   ```

### Solución 6: Verificar Versión de Node.js

Asegúrate de usar Node.js 18 o superior:

```bash
node --version
```

Si es menor a 18, actualiza Node.js.

### Solución 7: Limpiar Caché y Reinstalar

```bash
# Limpiar caché de npm
npm cache clean --force

# Eliminar node_modules
rmdir /s /q node_modules

# Reinstalar dependencias
npm install
```

## Verificar la Solución

Después de aplicar las soluciones, prueba la conexión:

```bash
npm run dev
```

Luego intenta hacer login. Si el error persiste, revisa los logs de la consola para más detalles.

## Configuración Actual

El archivo `lib/db/index.ts` ahora incluye:

```typescript
// Detectar si es MongoDB Atlas (cloud) o local
const isAtlas = uri.includes('mongodb+srv://') || uri.includes('mongodb.net')

// Opciones de conexión
const options: any = {
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
  socketTimeoutMS: 45000,
}

// Solo agregar opciones SSL si es MongoDB Atlas
if (isAtlas) {
  options.tls = true
  options.retryWrites = true
  options.retryReads = true
  
  // En desarrollo, permitir certificados inválidos
  if (process.env.NODE_ENV === "development") {
    options.tlsAllowInvalidCertificates = true
    options.tlsAllowInvalidHostnames = true
  }
}
```

## Contacto

Si el problema persiste después de probar todas las soluciones, verifica:

1. Los logs completos del error
2. Tu versión de MongoDB (debe ser 4.4 o superior)
3. Tu versión del driver de MongoDB en `package.json`
4. Firewall o antivirus que pueda estar bloqueando la conexión
