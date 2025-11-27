# ✅ Mapa de Calor de Contratos por Estado Implementado

## 🗺️ Descripción General

Se ha implementado un mapa de calor interactivo que muestra la distribución geográfica de contratos por estado de México, con datos reales de la base de datos.

## 📋 Características Implementadas

### 1. API de Analytics

**Archivo:** `app/api/analytics/contracts-by-state/route.ts`

Endpoint que agrega y cuenta contratos por estado:

```typescript
GET /api/analytics/contracts-by-state
```

**Funcionalidad:**
- Consulta contratos activos y en borrador
- Agrupa por estado de México
- Cuenta total de contratos por estado
- Suma monto total por estado
- Incluye coordenadas para visualización en mapa

**Response:**
```json
{
  "states": [
    {
      "id": "CDMX",
      "name": "Ciudad de México",
      "contracts": 145,
      "totalAmount": 5000000,
      "coordinates": { "x": 450, "y": 380 }
    },
    {
      "id": "JAL",
      "name": "Jalisco",
      "contracts": 98,
      "totalAmount": 3200000,
      "coordinates": { "x": 320, "y": 380 }
    }
  ],
  "total": 243
}
```

### 2. Schema Actualizado

**Archivo:** `lib/db/schema.ts`

Se agregó el campo `state` al schema de contratos:

```typescript
export interface Contract {
  // ... otros campos
  state?: string // Estado de México (ej: "CDMX", "JAL", "NL")
  // ... otros campos
}
```

### 3. Componente de Mapa Actualizado

**Archivo:** `components/dashboard/mexico-geographic-map.tsx`

**Características:**
- ✅ Carga datos reales desde la API
- ✅ Muestra estado de carga (spinner)
- ✅ Maneja estado vacío (sin datos)
- ✅ Mapa de calor con gradientes de color
- ✅ Tooltips interactivos al hacer hover
- ✅ Zoom in/out funcional
- ✅ Leyenda de colores
- ✅ Top 5 estados con más contratos

**Colores del Mapa de Calor:**
```typescript
- Rojo (>80%): 116+ contratos (Alto)
- Naranja (60-80%): 87-115 contratos
- Amarillo (40-60%): 58-86 contratos
- Amarillo claro (20-40%): 29-57 contratos
- Verde (0-20%): 1-28 contratos (Bajo)
```

### 4. Formulario de Contratos Actualizado

**Archivo:** `app/contracts/new/page.tsx`

Se agregó selector de estado en la sección de "Evaluación de Riesgo":

**Estados disponibles:**
- Ciudad de México (CDMX)
- Jalisco (JAL)
- Nuevo León (NL)
- Estado de México (MEX)
- Puebla (PUE)
- Guanajuato (GTO)
- Veracruz (VER)
- Querétaro (QRO)
- Chihuahua (CHIH)
- Coahuila (COAH)
- Tamaulipas (TAMPS)
- Sinaloa (SIN)
- Baja California (BCN)
- Yucatán (YUC)
- Sonora (SON)
- Chiapas (CHIS)
- Oaxaca (OAX)
- Tabasco (TAB)
- Campeche (CAMP)
- Quintana Roo (QROO)
- Aguascalientes (AGS)
- Baja California Sur (BCS)
- Colima (COL)
- Durango (DGO)
- Guerrero (GRO)
- Hidalgo (HGO)
- Michoacán (MICH)
- Morelos (MOR)
- Nayarit (NAY)
- San Luis Potosí (SLP)
- Tlaxcala (TLAX)
- Zacatecas (ZAC)

## 🎨 Interfaz de Usuario

### Mapa de Calor

```
┌─────────────────────────────────────────────────────────┐
│ Contratos por Estado              Total: 243 contratos  │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  [+]  ┌──────────────────────────────────────────┐     │
│  [-]  │                                          │     │
│       │         🗺️ Mapa de México               │     │
│       │                                          │     │
│       │    ● CDMX (145)                          │     │
│       │         ● JAL (98)                       │     │
│       │              ● NL (87)                   │     │
│       │                                          │     │
│       │  [Mapa con círculos de calor]           │     │
│       │                                          │     │
│       └──────────────────────────────────────────┘     │
│                                                         │
│  Leyenda:                                               │
│  🟥 116+ (Alto)                                         │
│  🟧 87-115                                              │
│  🟨 58-86                                               │
│  🟡 29-57                                               │
│  🟢 1-28 (Bajo)                                         │
├─────────────────────────────────────────────────────────┤
│ Estados con más contratos                               │
│                                                         │
│  145        98         87         76         65         │
│  CDMX    Jalisco    Nuevo     Estado    Puebla         │
│                     León      México                    │
└─────────────────────────────────────────────────────────┘
```

### Tooltip Interactivo

Al hacer hover sobre un estado:
```
┌──────────────────────┐
│ Ciudad de México     │
│ 145 contratos        │
└──────────────────────┘
```

### Formulario de Nuevo Contrato

```
┌─────────────────────────────────────────────────────────┐
│ Evaluación de Riesgo                                    │
├─────────────────────────────────────────────────────────┤
│ Nivel de Riesgo *                                       │
│ [Bajo ▼]                                               │
│                                                         │
│ Notas de Riesgo                                         │
│ [_____________________________________________]         │
│                                                         │
│ Estado de México                                        │
│ [Selecciona un estado ▼]                               │
│   - Ciudad de México                                    │
│   - Jalisco                                             │
│   - Nuevo León                                          │
│   - ...                                                 │
└─────────────────────────────────────────────────────────┘
```

## 🔄 Flujo de Datos

### 1. Creación de Contrato con Estado

```
Usuario crea contrato
    ↓
Selecciona estado de México
    ↓
POST /api/contracts
    ↓
Contrato guardado con campo 'state'
    ↓
Mapa se actualiza en próxima carga
```

### 2. Visualización del Mapa

```
Usuario accede al dashboard
    ↓
Componente MexicoGeographicMap se monta
    ↓
useEffect ejecuta fetchContractsByState()
    ↓
GET /api/analytics/contracts-by-state
    ↓
API consulta MongoDB con agregación
    ↓
Agrupa contratos por estado
    ↓
Retorna datos con coordenadas
    ↓
Componente renderiza mapa de calor
    ↓
Usuario ve distribución geográfica
```

### 3. Interacción con el Mapa

```
Usuario hace hover sobre estado
    ↓
setHoveredState(stateId)
    ↓
Tooltip aparece con información
    ↓
Círculo de calor se ilumina
    ↓
Usuario ve nombre y cantidad de contratos
```

## 📊 Agregación de MongoDB

La API usa agregación de MongoDB para contar contratos:

```javascript
const pipeline = [
  {
    $match: {
      status: { $in: ["active", "draft"] }
    }
  },
  {
    $group: {
      _id: "$state",
      count: { $sum: 1 },
      totalAmount: { $sum: "$amount" }
    }
  },
  {
    $sort: { count: -1 }
  }
]
```

**Resultado:**
```javascript
[
  { _id: "CDMX", count: 145, totalAmount: 5000000 },
  { _id: "JAL", count: 98, totalAmount: 3200000 },
  { _id: "NL", count: 87, totalAmount: 2800000 }
]
```

## 🎯 Casos de Uso

### Caso 1: Análisis de Distribución Geográfica

```
1. Gerente accede al dashboard
2. Ve mapa de calor de contratos
3. Identifica que CDMX tiene más contratos
4. Decide enfocar recursos en otros estados
```

### Caso 2: Creación de Contrato con Ubicación

```
1. Usuario crea nuevo contrato
2. Llena información básica
3. Selecciona "Jalisco" como estado
4. Guarda contrato
5. Mapa se actualiza mostrando incremento en Jalisco
```

### Caso 3: Identificación de Oportunidades

```
1. Director revisa mapa de calor
2. Nota que Yucatán tiene pocos contratos
3. Identifica oportunidad de expansión
4. Planifica estrategia para ese estado
```

## 🔍 Características Técnicas

### Cálculo de Intensidad de Color

```typescript
const getHeatColor = (contracts: number) => {
  const intensity = contracts / maxContracts
  if (intensity > 0.8) return { color: "rgb(220, 38, 38)", opacity: 0.8 }
  if (intensity > 0.6) return { color: "rgb(249, 115, 22)", opacity: 0.75 }
  if (intensity > 0.4) return { color: "rgb(251, 191, 36)", opacity: 0.7 }
  if (intensity > 0.2) return { color: "rgb(250, 204, 21)", opacity: 0.65 }
  return { color: "rgb(134, 239, 172)", opacity: 0.6 }
}
```

### Cálculo de Radio del Círculo

```typescript
const getHeatRadius = (contracts: number) => {
  const intensity = contracts / maxContracts
  return 50 + intensity * 80 // Radio entre 50 y 130
}
```

### Gradiente Radial SVG

```svg
<radialGradient id="heat-CDMX">
  <stop offset="0%" stop-color="rgb(220, 38, 38)" stop-opacity="0.8" />
  <stop offset="50%" stop-color="rgb(220, 38, 38)" stop-opacity="0.48" />
  <stop offset="100%" stop-color="rgb(220, 38, 38)" stop-opacity="0" />
</radialGradient>
```

## ✅ Estado Actual

El mapa de calor está completamente funcional:

- ✅ **API de analytics** - Endpoint para datos por estado
- ✅ **Schema actualizado** - Campo 'state' en contratos
- ✅ **Componente interactivo** - Mapa con hover y zoom
- ✅ **Formulario actualizado** - Selector de estado
- ✅ **Datos reales** - Consulta a MongoDB
- ✅ **Visualización clara** - Colores y leyenda
- ✅ **Responsive** - Funciona en diferentes tamaños

## 🚀 Próximas Mejoras (Opcionales)

### 1. Filtros Temporales

```typescript
// Permitir filtrar por rango de fechas
GET /api/analytics/contracts-by-state?startDate=2024-01-01&endDate=2024-12-31
```

### 2. Drill-down

```typescript
// Click en estado para ver lista de contratos
onClick={() => router.push(`/contracts?state=${state.id}`)}
```

### 3. Comparación Temporal

```typescript
// Mostrar cambio vs período anterior
{
  state: "CDMX",
  contracts: 145,
  change: +12, // +12 vs mes anterior
  changePercent: 9.0
}
```

### 4. Exportar Datos

```typescript
// Botón para exportar datos a CSV/Excel
const exportData = () => {
  const csv = statesData.map(s => 
    `${s.name},${s.contracts},${s.totalAmount}`
  ).join('\n')
  downloadCSV(csv, 'contratos-por-estado.csv')
}
```

### 5. Mapa de Calor por Monto

```typescript
// Alternar entre cantidad y monto total
const [metric, setMetric] = useState<'count' | 'amount'>('count')
```

### 6. Animaciones

```typescript
// Animar transiciones al actualizar datos
<motion.circle
  animate={{ r: getHeatRadius(state.contracts) }}
  transition={{ duration: 0.5 }}
/>
```

## 📝 Notas Importantes

1. **Campo Opcional**: El campo `state` es opcional en contratos. Los contratos sin estado no aparecen en el mapa.

2. **Coordenadas Fijas**: Las coordenadas de los estados están hardcodeadas en la API. Son aproximadas para visualización.

3. **Performance**: La agregación de MongoDB es eficiente incluso con miles de contratos.

4. **Caché**: Considera agregar caché a la API para mejorar performance:
   ```typescript
   export const revalidate = 300 // Revalidar cada 5 minutos
   ```

5. **Estados Vacíos**: Estados sin contratos no aparecen en el mapa. Esto es intencional para mantener el mapa limpio.

## 🎉 Resultado

El mapa de calor de contratos por estado está completamente implementado y funcional. Los usuarios pueden:

1. **Visualizar** distribución geográfica de contratos
2. **Identificar** estados con mayor actividad
3. **Analizar** concentración de contratos
4. **Planificar** estrategias de expansión
5. **Asignar** estado al crear contratos
6. **Interactuar** con el mapa (hover, zoom)

El sistema proporciona insights valiosos sobre la distribución geográfica del negocio y ayuda en la toma de decisiones estratégicas.
