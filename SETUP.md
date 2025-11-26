# Configuración de MongoDB

Tienes dos opciones para configurar MongoDB:

## Opción 1: MongoDB Atlas (Recomendado - Gratis)

1. Ve a https://www.mongodb.com/cloud/atlas/register
2. Crea una cuenta gratuita
3. Crea un cluster gratuito (M0)
4. En "Database Access", crea un usuario:
   - Username: `legalreno`
   - Password: `legalreno123` (o el que prefieras)
5. En "Network Access", agrega tu IP o permite acceso desde cualquier lugar (0.0.0.0/0)
6. En "Database", haz clic en "Connect" > "Connect your application"
7. Copia la connection string y actualiza tu `.env`:

```
MONGODB_URI=mongodb+srv://legalreno:legalreno123@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

## Opción 2: MongoDB Local

1. Descarga MongoDB Community Server: https://www.mongodb.com/try/download/community
2. Instala MongoDB
3. Inicia el servicio de MongoDB
4. Tu `.env` debe tener:

```
MONGODB_URI=mongodb://localhost:27017
```

## Después de configurar MongoDB:

1. Ejecuta el seed para poblar la base de datos:
```bash
npm run db:seed
```

2. Inicia el servidor de desarrollo:
```bash
npm run dev
```

3. Accede a http://localhost:3000/login

## Credenciales de prueba:

- **Admin**: admin@legalreno.com / password123
- **Usuario**: juan@legalreno.com / password123
