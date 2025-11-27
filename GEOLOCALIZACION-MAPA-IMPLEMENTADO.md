# ✅ Geolocalización del Mapa Implementada

## 🌍 Descripción General

Se ha implementado la detección automática del país del usuario para centrar el mapa de contratos en su ubicación geográfica, mejorando la experiencia de usuario.

## 📋 Características Implementadas

### 1. API de Geolocalización

**Archivo:** `app/api/geolocation/route.ts`

Endpoint que detecta el país del usuario y retorna la configuración del mapa:

```typescript
GET /api/geolocation
```

**Detección de País:**
1. Header `x-vercel-ip-country` (Vercel)
2. Header `cf-ipcountry` (Cloudflare)
3. Default: México (MX)

**Response:**
```json
{
  "country": "MX",
  "countryName": "México",
  "mapConfig": {
    "bbox": "-117.1275,14.5388,-86.7105,32.7186",
    "marker": "23.6345,-102.5528",
    "zoom": 5
  }
}
```

### 2. Países Soportados

La API incluye configuración para 14 países:

#### América
- 🇲🇽 **México** - Zoom 5
- 🇺🇸 **Estados Unidos** - Zoom 4
- 🇨🇦 **Canadá** - Zoom 3
- 🇦🇷 **Argentina** - Zoom 4
- 🇧🇷 **Brasil** - Zoom 4
- 🇨🇱 **Chile** - Zoom 4
- 🇨🇴 **Colombia** - Zoom 5
- 🇵🇪 **Perú** - Zoom 5

#### Europa
- 🇪🇸 **España** - Zoom 6
- 🇫🇷 **Francia** - Zoom 6
- 🇩🇪 **Alemania** - Zoom 6
- 🇮🇹 **Italia** - Zoom 6
- 🇬🇧 **Reino Unido** - Zoom 6
- 🇵🇹 **Portugal** - Zoom 7

### 3. Configuración por País

Cada país tiene su propia configuración de mapa:

```typescript
interface CountryConfig {
  name: string        // Nombre del país
  bbox: string        // Bounding box (coordenadas del área)
  marker: string      // Coordenadas del marcador central
  zoom: number        // Nivel de zoom inicial
}
```

**Ejemplo - México:**
```typescript
MX: {
  name: "México",
  bbox: "-117.1275,14.5388,-86.7105,32.7186",
  marker: "23.6345,-102.5528",
  zoom: 5
}
```

**Ejemplo - España:**
```typescript
ES: {
  name: "España",
  bbox: "-9.5,35.9,4.3,43.8",
  marker: "40.4637,-3.7492",
  zoom: 6
}
```

### 4. Componente Actualizado

**Archivo:** `components/dashboard/mexico-geographic-map.tsx`

**Cambios implementados:**

1. **Estado para configuración del mapa:**
```typescript
const [mapConfig, setMapConfig] = useState<MapConfig>({
  bbox: "-117.1275,14.5388,-86.7105,32.7186",
  marker: "23.6345,-102.5528",
  zoom: 5
})
const [countryName, setCountryName] = useState("México")
```

2. **Fetch de geolocalización:**
```typescript
const fetchGeolocation = async () => {
  const response = await fetch("/api/geolocation")
  const data = await response.json()
  setMapConfig(data.mapConfig)
  setCountryName(data.countryName)
  setZoom(data.mapConfig.zoom)
}
```

3. **Iframe dinámico:**
```typescript
<iframe
  src={`https://www.openstreetmap.org/export/embed.html?bbox=${mapConfig.bbox}&layer=mapnik&marker=${mapConfig.marker}`}
  title={`Mapa de ${countryName}`}
/>
```

4. **Título dinámico:**
```typescript
<h3>Contratos por Estado</h3>
<p>Visualización para {countryName}</p>
```

## 🔄 Flujo de Geolocalización

### 1. Carga Inicial del Dashboard

```
Usuario accede al dashboard
    ↓
Componente MexicoGeographicMap se monta
    ↓
useEffect ejecuta fetchGeolocation()
    ↓
GET /api/geolocation
    ↓
API lee headers de la request
    ↓
Detecta país del usuario (ej: "ES")
    ↓
Retorna configuración de España
    ↓
Componente actualiza estado
    ↓
Mapa se centra en España
    ↓
Usuario ve mapa de su país
```

### 2. Detección en Diferentes Plataformas

#### Vercel
```
Request → Header: x-vercel-ip-country: ES
    ↓
API detecta: "ES"
    ↓
Retorna configuración de España
```

#### Cloudflare
```
Request → Header: cf-ipcountry: FR
    ↓
API detecta: "FR"
    ↓
Retorna configuración de Francia
```

#### Desarrollo Local
```
Request → Sin headers de geolocalización
    ↓
API usa default: "MX"
    ↓
Retorna configuración de México
```

## 🎨 Interfaz de Usuario

### Mapa Centrado en México (Default)

```
┌─────────────────────────────────────────────────────────┐
│ Contratos por Estado              Total: 243 contratos  │
│ Visualización para México                               │
├─────────────────────────────────────────────────────────┤
│                                                         │
│         🗺️ Mapa centrado en México                     │
│                                                         │
│    ● CDMX (145)                                         │
│         ● JAL (98)                                      │
│              ● NL (87)                                  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Mapa Centrado en España

```
┌─────────────────────────────────────────────────────────┐
│ Contratos por Estado              Total: 243 contratos  │
│ Visualización para España                               │
├─────────────────────────────────────────────────────────┤
│                                                         │
│         🗺️ Mapa centrado en España                     │
│                                                         │
│    ● Madrid (85)                                        │
│         ● Barcelona (62)                                │
│              ● Valencia (45)                            │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## 🌐 Headers de Geolocalización

### Vercel

Vercel proporciona automáticamente el header `x-vercel-ip-country`:

```http
GET /api/geolocation HTTP/1.1
Host: tu-app.vercel.app
x-vercel-ip-country: MX
x-vercel-ip-city: Mexico City
x-vercel-ip-latitude: 19.4326
x-vercel-ip-longitude: -99.1332
```

**Códigos de país ISO 3166-1 alpha-2:**
- MX = México
- US = Estados Unidos
- ES = España
- etc.

### Cloudflare

Cloudflare proporciona el header `cf-ipcountry`:

```http
GET /api/geolocation HTTP/1.1
Host: tu-app.com
cf-ipcountry: ES
cf-ray: 7d1234567890abcd-MAD
```

### Desarrollo Local

En desarrollo local, no hay headers de geolocalización:

```http
GET /api/geolocation HTTP/1.1
Host: localhost:3000
```

**Resultado:** Se usa México como default.

## 🔧 Configuración de Bounding Box

El bounding box define el área visible del mapa:

```
bbox = "minLon,minLat,maxLon,maxLat"
```

**Ejemplo - México:**
```
bbox = "-117.1275,14.5388,-86.7105,32.7186"
       ↓         ↓       ↓        ↓
       minLon    minLat  maxLon   maxLat
```

**Cómo obtener coordenadas:**
1. Ir a https://www.openstreetmap.org
2. Navegar al país deseado
3. Click en "Exportar"
4. Copiar las coordenadas del bounding box

## 📊 Niveles de Zoom por Tamaño de País

```typescript
Zoom 3: Países muy grandes (Canadá, Rusia)
Zoom 4: Países grandes (USA, Brasil, Argentina)
Zoom 5: Países medianos (México, Colombia, Perú)
Zoom 6: Países pequeños (España, Francia, Alemania)
Zoom 7: Países muy pequeños (Portugal, Bélgica)
```

## 🎯 Casos de Uso

### Caso 1: Usuario en México

```
1. Usuario mexicano accede al dashboard
2. API detecta país: MX
3. Mapa se centra en México con zoom 5
4. Usuario ve estados mexicanos claramente
```

### Caso 2: Usuario en España

```
1. Usuario español accede al dashboard
2. API detecta país: ES
3. Mapa se centra en España con zoom 6
4. Usuario ve provincias españolas claramente
```

### Caso 3: Usuario en País No Soportado

```
1. Usuario de Japón accede al dashboard
2. API no encuentra configuración para JP
3. Usa configuración default (México)
4. Usuario ve mapa de México
```

### Caso 4: Desarrollo Local

```
1. Desarrollador trabaja en localhost
2. No hay headers de geolocalización
3. API usa default (México)
4. Desarrollador ve mapa de México
```

## 🚀 Agregar Nuevos Países

Para agregar soporte para un nuevo país:

1. **Obtener coordenadas:**
   - Ir a OpenStreetMap
   - Navegar al país
   - Obtener bounding box y coordenadas centrales

2. **Agregar configuración:**
```typescript
// En app/api/geolocation/route.ts
const countryMapConfig = {
  // ... países existentes
  JP: {
    name: "Japón",
    bbox: "122.9,24.0,153.9,45.5",
    marker: "36.2048,138.2529",
    zoom: 5
  }
}
```

3. **Probar:**
```bash
# Simular header de país
curl -H "x-vercel-ip-country: JP" http://localhost:3000/api/geolocation
```

## ✅ Estado Actual

La geolocalización del mapa está completamente funcional:

- ✅ **API de geolocalización** - Detecta país del usuario
- ✅ **14 países soportados** - América y Europa
- ✅ **Configuración dinámica** - Bbox, marker y zoom
- ✅ **Fallback a México** - Default cuando no se detecta
- ✅ **Título dinámico** - Muestra nombre del país
- ✅ **Compatible con Vercel** - Lee header x-vercel-ip-country
- ✅ **Compatible con Cloudflare** - Lee header cf-ipcountry

## 🔍 Debugging

### Ver País Detectado

Agregar console.log en el componente:

```typescript
const fetchGeolocation = async () => {
  const response = await fetch("/api/geolocation")
  const data = await response.json()
  console.log("País detectado:", data.country, data.countryName)
  setMapConfig(data.mapConfig)
}
```

### Simular Diferentes Países

En desarrollo, puedes modificar temporalmente la API:

```typescript
// Forzar un país específico para testing
const country = "ES" // Forzar España
// const country = request.headers.get("x-vercel-ip-country") || "MX"
```

### Verificar Headers

En la API, agregar logging:

```typescript
export async function GET(request: NextRequest) {
  console.log("Headers:", {
    vercel: request.headers.get("x-vercel-ip-country"),
    cloudflare: request.headers.get("cf-ipcountry")
  })
  // ... resto del código
}
```

## 📝 Notas Importantes

1. **Headers solo en producción**: Los headers de geolocalización solo están disponibles en producción (Vercel/Cloudflare), no en localhost.

2. **Precisión**: La detección se basa en la IP del usuario. Puede no ser 100% precisa si usa VPN o proxy.

3. **Privacidad**: Solo se detecta el país, no la ubicación exacta del usuario.

4. **Caché**: Considera agregar caché a la respuesta:
   ```typescript
   return NextResponse.json(data, {
     headers: {
       'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400'
     }
   })
   ```

5. **Fallback**: Siempre hay un fallback a México para garantizar que el mapa funcione.

## 🎉 Resultado

El mapa ahora se centra automáticamente en el país del usuario, proporcionando una experiencia personalizada y relevante. Los usuarios de diferentes países ven el mapa centrado en su ubicación, mejorando la usabilidad y relevancia de la visualización.

**Beneficios:**
- ✅ Mejor experiencia de usuario
- ✅ Visualización relevante por ubicación
- ✅ Zoom apropiado por tamaño de país
- ✅ Soporte multi-país
- ✅ Fallback robusto
