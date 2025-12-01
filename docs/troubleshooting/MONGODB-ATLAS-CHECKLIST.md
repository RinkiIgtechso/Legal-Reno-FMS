# Checklist: Configurar MongoDB Atlas

Si tienes el error SSL al conectarte a MongoDB Atlas, sigue estos pasos **en orden**:

## ✅ Paso 1: Verificar IP Whitelist (MÁS IMPORTANTE)

1. Ve a [MongoDB Atlas](https://cloud.mongodb.com)
2. Selecciona tu proyecto
3. Click en "Network Access" (menú izquierdo)
4. Verifica si hay IPs en la lista
5. Si no hay ninguna o tu IP no está:
   - Click en "ADD IP ADDRESS"
   - Selecciona "ALLOW ACCESS FROM ANYWHERE"
   - Click en "Confirm"
   - **ESPERA 1-2 MINUTOS**

**NOTA**: 0.0.0.0/0 permite todas las IPs. Es seguro para desarrollo, pero en producción usa IPs específicas.

## ✅ Paso 2: Verificar Usuario y Contraseña

1. Ve a "Database Access" (menú izquierdo)
2. Verifica que tu usuario existe
3. Verifica que tiene rol "Atlas admin" o "Read and write to any database"
4. Si acabas de crear el usuario, **ESPERA 1-2 MINUTOS**
5. Si la contraseña tiene caracteres especiales:
   - Considera cambiarla a solo letras y números
   - O codifica los caracteres especiales en la URI

### Codificar Caracteres Especiales

| Carácter | Código |
|----------|--------|
| @        | %40    |
| #        | %23    |
| $        | %24    |
| %        | %25    |
| /        | %2F    |
| :        | %3A    |
| ?        | %3F    |
| &        | %26    |

Ejemplo:
```
Contraseña original: Pass@123#
Contraseña codificada: Pass%40123%23
```

## ✅ Paso 3: Verificar Connection String

Tu `.env` debe tener:

```env
MONGODB_URI=mongodb+srv://usuario:contraseña@cluster.mongodb.net/nombre-db?retryWrites=true&w=majority
```

**Reemplaza:**
- `usuario` → Tu nombre de usuario de Database Access
- `contraseña` → Tu contraseña (codificada si tiene caracteres especiales)
- `cluster` → El nombre de tu cluster (ej: clusterreno.dklhmz4)
- `nombre-db` → El nombre de tu base de datos (ej: legalreno)

## ✅ Paso 4: Probar Conexión

```bash
npx tsx scripts/test-connection.ts
```

Si ves:
- ✅ "Conexión exitosa" → Todo está bien
- ❌ Error SSL → Revisa Paso 1 (IP Whitelist)
- ❌ Error autenticación → Revisa Paso 2 (Usuario/Contraseña)

## ✅ Paso 5: Iniciar Aplicación

```bash
npm run dev
```

Intenta hacer login en http://localhost:3000/login

## 🆘 Si Aún No Funciona

### Opción A: Crear Nuevo Usuario

1. Ve a "Database Access"
2. Click en "ADD NEW DATABASE USER"
3. Método: Password
4. Usuario: `admin`
5. Contraseña: Genera una automática (sin caracteres especiales)
6. Rol: "Atlas admin"
7. Click en "Add User"
8. **ESPERA 2 MINUTOS**
9. Actualiza tu `.env` con el nuevo usuario y contraseña
10. Prueba de nuevo

### Opción B: Usar MongoDB Local

Si MongoDB Atlas sigue dando problemas, usa MongoDB local:

1. **Instalar MongoDB:**
   - Descarga: https://www.mongodb.com/try/download/community
   - O con Chocolatey: `choco install mongodb`

2. **Iniciar MongoDB:**
   ```bash
   net start MongoDB
   ```

3. **Actualizar .env:**
   ```env
   MONGODB_URI=mongodb://localhost:27017/legalreno
   ```

4. **Probar:**
   ```bash
   npx tsx scripts/test-connection.ts
   ```

## 📊 Verificar Estado

Después de cada cambio en MongoDB Atlas, verifica el estado:

1. Network Access → Debe tener al menos una IP (0.0.0.0/0 para desarrollo)
2. Database Access → Debe tener al menos un usuario con permisos
3. Database → Debe tener tu cluster activo (no pausado)

## 🎯 Resumen

**90% de los errores SSL se resuelven con:**
1. Agregar 0.0.0.0/0 a Network Access
2. Esperar 1-2 minutos
3. Probar de nuevo

**Si el error persiste:**
- Verifica usuario y contraseña
- Codifica caracteres especiales
- Considera usar MongoDB local para desarrollo
