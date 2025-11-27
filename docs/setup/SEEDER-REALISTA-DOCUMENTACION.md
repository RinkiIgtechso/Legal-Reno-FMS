# Seeder Realista - Documentación

## 📋 Descripción

Script de seeding para poblar la base de datos con datos realistas de licitaciones y contratos mexicanos. Incluye 25 licitaciones y 25 contratos con información basada en entidades gubernamentales y empresas reales de México.

## 🚀 Uso

### Ejecutar el Seeder

```bash
npm run db:seed:realistic
```

Este comando:
1. Se conecta a MongoDB
2. Limpia las colecciones existentes (users, contracts, tenders, notifications)
3. Crea 4 usuarios de prueba
4. Inserta 25 licitaciones realistas
5. Inserta 25 contratos realistas
6. Crea índices para optimizar consultas

## 👥 Usuarios Creados

El seeder crea 4 usuarios con las siguientes credenciales:

| Nombre | Email | Password | Rol |
|--------|-------|----------|-----|
| Admin User | admin@legalreno.com | password123 | admin |
| Juan Pérez García | juan.perez@legalreno.com | password123 | user |
| María González López | maria.gonzalez@legalreno.com | password123 | user |
| Carlos Rodríguez Sánchez | carlos.rodriguez@legalreno.com | password123 | user |

## 📋 Licitaciones (25 registros)

### Entidades Gubernamentales Incluidas

- **CFE** - Comisión Federal de Electricidad
- **IMSS** - Instituto Mexicano del Seguro Social
- **PEMEX** - Petróleos Mexicanos
- **SEP** - Secretaría de Educación Pública
- **SSA** - Secretaría de Salud
- **ISSSTE** - Instituto de Seguridad y Servicios Sociales
- **CONAGUA** - Comisión Nacional del Agua
- **SCT** - Secretaría de Comunicaciones y Transportes
- **SHCP** - Secretaría de Hacienda y Crédito Público
- **Gobiernos Estatales** - CDMX, Estado de México, Jalisco, Nuevo León, Puebla, Guanajuato
- **INE** - Instituto Nacional Electoral
- **CNDH** - Comisión Nacional de los Derechos Humanos
- **PROFECO** - Procuraduría Federal del Consumidor
- **SAT** - Servicio de Administración Tributaria
- **BANXICO** - Banco de México
- **NAFIN** - Nacional Financiera

### Tipos de Licitaciones

1. **Tecnología** - Sistemas de software, infraestructura TI, ciberseguridad
2. **Construcción** - Infraestructura hidráulica, carreteras, edificios
3. **Salud** - Medicamentos, ambulancias, sistemas hospitalarios
4. **Educación** - Plataformas educativas, mobiliario, laboratorios
5. **Servicios** - Consultoría, capacitación, limpieza, telecomunicaciones
6. **Seguridad** - Videovigilancia, sistemas de control
7. **Energía** - Alumbrado público LED

### Estados de Licitaciones

- **open** (18) - Licitaciones abiertas para participar
- **in-progress** (3) - En proceso de elaboración de propuesta
- **submitted** (1) - Propuesta enviada
- **awarded** (1) - Licitación ganada
- **rejected** (1) - Propuesta rechazada

### Rangos de Montos

- Mínimo: $12,500,000 MXN
- Máximo: $245,000,000 MXN
- Promedio: ~$70,000,000 MXN

## 📄 Contratos (25 registros)

### Empresas Clientes Incluidas

- Grupo Bimbo SA de CV
- América Móvil SAB de CV
- Cemex SAB de CV
- Grupo Televisa SAB
- Grupo Carso SAB de CV
- Grupo México SAB de CV
- Alfa SAB de CV
- Femsa SAB de CV
- Grupo Elektra SAB de CV
- Liverpool SA de CV
- Soriana SA de CV
- Chedraui SA de CV
- Grupo Lala SA de CV
- Gruma SAB de CV
- Grupo Aeroportuario del Pacífico
- Grupo Financiero Banorte
- Grupo Financiero Inbursa
- Grupo Posadas SAB de CV
- Industrias Peñoles SAB de CV
- Kimberly-Clark de México SAB

### Tipos de Contratos

- **services** (15) - Servicios de desarrollo, consultoría, marketing, etc.
- **purchase** (6) - Compra de materiales, suministros
- **nda** (1) - Acuerdos de confidencialidad
- **lease** (2) - Arrendamientos
- **partnership** (1) - Alianzas estratégicas

### Estados de Contratos

- **active** (24) - Contratos vigentes
- **expired** (1) - Contrato vencido

### Niveles de Riesgo

- **low** (10) - Riesgo bajo
- **medium** (9) - Riesgo medio
- **high** (6) - Riesgo alto

### Rangos de Montos

- Mínimo: $0 MXN (NDA)
- Máximo: $450,000,000 MXN
- Promedio: ~$75,000,000 MXN

## 🗺️ Distribución Geográfica

Los contratos y licitaciones incluyen el campo `state` con estados de México:

- **CDMX** - Ciudad de México (mayor concentración)
- **NL** - Nuevo León
- **JAL** - Jalisco
- **MEX** - Estado de México
- **PUE** - Puebla
- **GTO** - Guanajuato
- **QRO** - Querétaro
- **VER** - Veracruz
- **SON** - Sonora
- **CHIH** - Chihuahua
- **HGO** - Hidalgo

## 📊 Características de los Datos

### Licitaciones

- **Referencias realistas**: Formato LA-XXXYYY001-NZZZ-2025
- **Fechas de cierre**: Entre diciembre 2025 y mayo 2026
- **Requisitos detallados**: 2-4 requisitos específicos por licitación
- **Equipos de trabajo**: Algunas licitaciones incluyen miembros del equipo
- **Montos variables**: Desde $12.5M hasta $245M MXN

### Contratos

- **Descripciones detalladas**: Alcance específico de cada contrato
- **Fechas realistas**: Contratos de 6 meses a 5 años
- **Notas de riesgo**: Incluidas en contratos de riesgo medio/alto
- **Múltiples monedas**: MXN y USD
- **Estados diversos**: Distribución en varios estados de México

## 🔍 Índices Creados

Para optimizar las consultas, se crean los siguientes índices:

```javascript
users.email (unique)
contracts.userId
contracts.status
contracts.state
tenders.userId
tenders.status
tenders.state
tenders.deadline
```

## 💡 Casos de Uso

Este seeder es ideal para:

1. **Desarrollo y Testing**: Datos realistas para probar funcionalidades
2. **Demos**: Presentaciones con datos que parecen reales
3. **Pruebas de Rendimiento**: Volumen suficiente para pruebas de carga
4. **Capacitación**: Entrenar usuarios con datos similares a producción
5. **Desarrollo de Reportes**: Crear dashboards y análisis con datos variados

## 🎯 Datos Destacados

### Licitaciones Notables

- **Centro de Datos Tier III PEMEX**: $125M MXN
- **Plataforma Educativa SEP**: $45M MXN con equipo asignado
- **Ciberseguridad BANXICO**: $185M MXN (más grande)
- **Planta de Tratamiento CONAGUA**: $245M MXN
- **Sistema Electoral INE**: $58M MXN en progreso

### Contratos Notables

- **Planta Industrial Cemex**: $450M MXN (más grande)
- **Alianza Automotriz Alfa**: $250M MXN a 3 años
- **Suministro de Cobre Grupo México**: $180M MXN (alto riesgo)
- **Sistema Hospitalario SSA**: $156M MXN
- **Banca Digital Banorte**: $65M MXN (alto riesgo)

## ⚠️ Notas Importantes

1. **Limpieza de Datos**: El script elimina TODOS los datos existentes en las colecciones especificadas
2. **Contraseñas**: Todas las contraseñas son "password123" (solo para desarrollo)
3. **Datos Ficticios**: Aunque basados en entidades reales, los contratos y licitaciones son ficticios
4. **MongoDB Requerido**: Asegúrate de tener MongoDB corriendo y configurado en .env

## 🔧 Configuración

El seeder utiliza las siguientes variables de entorno:

```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=legalreno
```

Si no están definidas, usa los valores por defecto mostrados arriba.

## 📈 Estadísticas Finales

Después de ejecutar el seeder:

- ✅ 4 usuarios creados
- ✅ 25 licitaciones creadas
- ✅ 25 contratos creados
- ✅ 8 índices creados
- ✅ Total: 54 documentos + índices

---

**Fecha de creación**: 27 de noviembre de 2025
**Versión**: 1.0
**Autor**: Sistema de Seeding Realista
