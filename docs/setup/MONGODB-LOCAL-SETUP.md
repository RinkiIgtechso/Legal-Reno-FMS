# Configuración MongoDB Local - Completada ✅

## Resumen

Has cambiado exitosamente de MongoDB Atlas a MongoDB Local.

## Configuración Actual

### .env
```env
MONGODB_URI=mongodb://localhost:27017/legalreno
MONGODB_DB_NAME=legalreno
```

### Estado del Servicio
- ✅ MongoDB Server está corriendo
- ✅ Conexión exitosa
- ✅ Base de datos: legalreno

### Datos Cargados
- ✅ 4 usuarios
- ✅ 25 licitaciones
- ✅ 25 contratos
- ✅ 7 colecciones en total

## Credenciales de Prueba

Puedes iniciar sesión con cualquiera de estos usuarios:

### Admin
- Email: `admin@legalreno.com`
- Password: `password123`
- Rol: Administrador

### Usuarios Regulares
- Email: `juan.perez@legalreno.com` | Password: `password123`
- Email: `maria.gonzalez@legalreno.com` | Password: `password123`
- Email: `carlos.rodriguez@legalreno.com` | Password: `password123`

## Comandos Útiles

### Iniciar la aplicación
```bash
npm run dev
```

Luego ve a: http://localhost:3000

### Probar conexión
```bash
npm run db:test
```

### Ver datos en MongoDB Compass
1. Abre MongoDB Compass
2. Conecta a: `mongodb://localhost:27017`
3. Selecciona la base de datos: `legalreno`

### Recargar datos (seeders)

**Seed realista (recomendado):**
```bash
npm run db:seed:realistic
```
Crea 4 usuarios, 25 licitaciones y 25 contratos con datos realistas.

**Seed básico:**
```bash
npm run db:seed
```
Crea datos básicos de prueba.

**Seed manteniendo usuarios:**
```bash
npm run db:seed:keep
```
Recarga datos pero mantiene los usuarios existentes.

## Gestión del Servicio MongoDB

### Ver estado
```powershell
Get-Service -Name MongoDB
```

### Iniciar servicio
```powershell
net start MongoDB
```

### Detener servicio
```powershell
net stop MongoDB
```

### Reiniciar servicio
```powershell
net stop MongoDB
net start MongoDB
```

## Volver a MongoDB Atlas

Si quieres volver a usar MongoDB Atlas:

1. Edita `.env`:
```env
# Comenta la línea local
# MONGODB_URI=mongodb://localhost:27017/legalreno

# Descomenta la línea de Atlas
MONGODB_URI=mongodb+srv://garciaquezadaoscararmando_db_user:4sJLTFF8zW9T6LO3@clusterreno.dklhmz4.mongodb.net/legalreno?retryWrites=true&w=majority&appName=ClusterReno
```

2. Asegúrate de que tu IP esté en Network Access de MongoDB Atlas

3. Prueba la conexión:
```bash
npm run db:test
```

## Ventajas de MongoDB Local

✅ Sin problemas de SSL/TLS
✅ Sin límites de IP whitelist
✅ Más rápido (sin latencia de red)
✅ Funciona sin internet
✅ Ideal para desarrollo

## Desventajas

❌ Solo accesible desde tu máquina
❌ No hay backups automáticos
❌ Debes gestionar el servicio manualmente

## Backup Manual

Para hacer backup de tu base de datos local:

```bash
# Exportar toda la base de datos
mongodump --db legalreno --out ./backup

# Restaurar desde backup
mongorestore --db legalreno ./backup/legalreno
```

## Solución de Problemas

### MongoDB no inicia
```powershell
# Ver logs del servicio
Get-EventLog -LogName Application -Source MongoDB -Newest 10

# Reiniciar servicio
net stop MongoDB
net start MongoDB
```

### Puerto 27017 en uso
```powershell
# Ver qué proceso usa el puerto
netstat -ano | findstr :27017

# Matar el proceso (reemplaza PID)
taskkill /PID <PID> /F
```

### Limpiar base de datos
```bash
# Ejecutar seed desde cero
npm run db:seed:realistic
```

## Próximos Pasos

1. ✅ MongoDB local configurado
2. ✅ Datos cargados
3. 🎯 Inicia la aplicación: `npm run dev`
4. 🎯 Haz login con: `admin@legalreno.com` / `password123`
5. 🎯 Prueba las funcionalidades

¡Todo listo para desarrollar! 🚀
