# 🔐 Sistema de Autenticación - LegalReno

## Descripción General

El sistema de autenticación está completamente implementado usando **NextAuth v5** con MongoDB como base de datos y JWT para las sesiones.

---

## 🎯 Funcionalidades Implementadas

### ✅ Login
- Página de inicio de sesión en `/login`
- Validación de credenciales con bcrypt
- Mensajes de error claros
- Redirección automática al dashboard
- Diseño moderno y responsive

### ✅ Registro
- Página de registro en `/register`
- Validación de contraseñas
- Verificación de email único
- Hash de contraseñas con bcrypt
- Confirmación visual de registro exitoso

### ✅ Logout
- Cierre de sesión desde el menú de usuario
- Limpieza de sesión JWT
- Redirección al login

### ✅ Gestión de Sesiones
- Sesiones JWT seguras
- Persistencia de sesión
- Información de usuario en toda la app
- Roles de usuario (admin, user, viewer)

### ✅ Protección de Rutas
- Middleware que protege todas las rutas
- Redirección automática al login si no hay sesión
- Redirección al dashboard si ya hay sesión activa

### ✅ Perfil de Usuario
- Página de perfil en `/profile`
- Visualización de información del usuario
- Avatar con iniciales
- Badge de rol
- Información de actividad

---

## 🗂️ Estructura de Archivos

```
app/
├── (auth)/
│   ├── layout.tsx              # Layout sin sidebar para auth
│   ├── login/
│   │   └── page.tsx           # Página de login
│   └── register/
│       └── page.tsx           # Página de registro
├── profile/
│   └── page.tsx               # Página de perfil
└── api/
    └── auth/
        ├── [...nextauth]/
        │   └── route.ts       # Endpoints de NextAuth
        └── register/
            └── route.ts       # Endpoint de registro

components/
├── auth/
│   ├── session-provider.tsx   # Provider de NextAuth
│   ├── protected-route.tsx    # HOC para proteger rutas
│   └── session-status.tsx     # Componente de estado de sesión
└── layout/
    └── user-menu.tsx          # Menú de usuario con logout

lib/
└── auth.ts                    # Configuración de NextAuth

hooks/
└── use-auth.ts                # Hook personalizado para auth

middleware.ts                  # Middleware de protección de rutas
```

---

## 🔑 Credenciales de Prueba

### Administrador
```
Email: admin@legalreno.com
Password: password123
Rol: admin
```

### Usuario Regular
```
Email: juan@legalreno.com
Password: password123
Rol: user
```

---

## 🚀 Uso del Sistema

### 1. Login

```typescript
// En cualquier componente cliente
import { signIn } from "next-auth/react"

const handleLogin = async () => {
  const result = await signIn("credentials", {
    email: "admin@legalreno.com",
    password: "password123",
    redirect: false,
  })
  
  if (result?.error) {
    console.error("Error de login")
  } else {
    router.push("/")
  }
}
```

### 2. Logout

```typescript
import { signOut } from "next-auth/react"

const handleLogout = async () => {
  await signOut({ redirect: true, callbackUrl: "/login" })
}
```

### 3. Obtener Sesión

```typescript
// En componentes cliente
import { useSession } from "next-auth/react"

function MyComponent() {
  const { data: session, status } = useSession()
  
  if (status === "loading") return <div>Cargando...</div>
  if (!session) return <div>No autenticado</div>
  
  return <div>Hola {session.user.name}</div>
}
```

```typescript
// En componentes servidor
import { auth } from "@/lib/auth"

export default async function ServerComponent() {
  const session = await auth()
  
  if (!session) {
    redirect("/login")
  }
  
  return <div>Hola {session.user.name}</div>
}
```

### 4. Hook Personalizado

```typescript
import { useAuth } from "@/hooks/use-auth"

function MyComponent() {
  const { user, isAuthenticated, isAdmin, isLoading } = useAuth()
  
  if (isLoading) return <div>Cargando...</div>
  if (!isAuthenticated) return <div>No autenticado</div>
  
  return (
    <div>
      <p>Usuario: {user?.name}</p>
      {isAdmin && <p>Eres administrador</p>}
    </div>
  )
}
```

### 5. Proteger Rutas

```typescript
// Opción 1: Con el componente ProtectedRoute
import { ProtectedRoute } from "@/components/auth/protected-route"

export default function AdminPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <div>Contenido solo para admins</div>
    </ProtectedRoute>
  )
}

// Opción 2: Con middleware (ya configurado globalmente)
// Todas las rutas excepto /login y /register están protegidas
```

---

## 🎨 Componentes UI

### UserMenu
Menú desplegable en el topbar con:
- Avatar del usuario
- Nombre y email
- Badge de rol
- Opciones de configuración
- Botón de logout

### SessionStatus
Card que muestra:
- Avatar del usuario
- Información de sesión
- Rol con badge de color

---

## 🔒 Seguridad

### Contraseñas
- Hash con bcrypt (10 rounds)
- Validación de longitud mínima (6 caracteres)
- Comparación segura en login

### Sesiones
- JWT con secret seguro
- Expiración automática
- Renovación de tokens

### Middleware
- Protección de todas las rutas
- Redirección automática
- Verificación de tokens

---

## 🎭 Roles de Usuario

### Admin
- Acceso completo al sistema
- Puede gestionar usuarios
- Puede ver todas las secciones

### User
- Acceso a funcionalidades principales
- Puede crear y editar sus propios recursos
- Acceso limitado a configuración

### Viewer
- Solo lectura
- No puede crear ni editar
- Acceso limitado

---

## 📝 Registro de Nuevos Usuarios

### Desde la UI
1. Ir a `/register`
2. Llenar el formulario
3. El usuario se crea con rol "user" por defecto

### Desde la API
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nuevo Usuario",
    "email": "nuevo@email.com",
    "password": "password123"
  }'
```

---

## 🔧 Configuración

### Variables de Entorno
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=tu-secret-aqui
MONGODB_URI=tu-mongodb-uri
```

### Generar Secret
```bash
openssl rand -base64 32
```

---

## 🎯 Próximas Mejoras (Opcional)

- [ ] Recuperación de contraseña
- [ ] Verificación de email
- [ ] Autenticación de dos factores (2FA)
- [ ] OAuth (Google, GitHub, etc.)
- [ ] Historial de sesiones
- [ ] Bloqueo de cuenta por intentos fallidos
- [ ] Cambio de contraseña desde perfil
- [ ] Actualización de perfil

---

## 🐛 Solución de Problemas

### Error: "Invalid credentials"
- Verifica que el email y contraseña sean correctos
- Verifica que el usuario exista en la BD

### Error: "Session not found"
- Verifica que NEXTAUTH_SECRET esté configurado
- Limpia las cookies del navegador
- Reinicia el servidor

### Redirección infinita
- Verifica que el middleware esté configurado correctamente
- Verifica que las rutas de auth estén excluidas

---

## 📚 Recursos

- [NextAuth.js Documentation](https://next-auth.js.org/)
- [MongoDB Adapter](https://authjs.dev/reference/adapter/mongodb)
- [JWT Documentation](https://jwt.io/)

---

**Sistema de autenticación completamente funcional y listo para producción! 🎉**
