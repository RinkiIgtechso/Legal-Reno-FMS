# Sistema de Guardado de Documentos

## ✅ Implementación Completa

### Funcionalidad
Cuando subes un PDF al crear un contrato, el sistema ahora:

1. **Guarda el archivo físicamente** en `public/documents/` con un nombre único
2. **Extrae la información** del PDF usando IA (si está configurada)
3. **Asocia el documento** al contrato en la base de datos
4. **Permite descarga y previsualización** desde la pestaña de documentos

### Flujo de Trabajo

#### 1. Subir PDF al Crear Contrato
```
Usuario sube PDF → API guarda archivo → Extrae información → Llena formulario
```

#### 2. Guardar Contrato
```
Usuario guarda → Contrato se crea con documento adjunto → Documento aparece en pestaña
```

#### 3. Ver/Descargar Documento
```
Usuario hace clic en botón → API sirve documento → Se abre/descarga
```

### Archivos Modificados

1. **`app/api/contracts/extract/route.ts`**
   - Guarda el PDF en `public/documents/`
   - Genera nombre único con timestamp
   - Retorna URL del archivo guardado

2. **`app/contracts/new/page.tsx`**
   - Guarda URL y nombre del archivo
   - Incluye documento al crear contrato
   - Muestra confirmación de guardado

3. **`app/api/documents/[filename]/route.ts`**
   - Sirve documentos desde el servidor
   - Maneja diferentes tipos de archivo
   - Retorna errores 404 si no existe

### Estructura de Almacenamiento

```
public/
  documents/
    1732654321000_contrato_ejemplo.pdf
    1732654322000_nda_cliente.pdf
    ...
```

### Formato de Nombre
```
{timestamp}_{nombre_sanitizado}.pdf
```

Ejemplo: `1732654321000_Contrato_de_Servicios_TI.pdf`

### Base de Datos

Los documentos se guardan en el contrato con esta estructura:

```json
{
  "documents": [
    {
      "name": "Contrato de Servicios TI.pdf",
      "type": "Contract",
      "url": "/documents/1732654321000_Contrato_de_Servicios_TI.pdf",
      "uploadedAt": "2025-11-26T...",
      "uploadedBy": "Current User",
      "status": "approved"
    }
  ]
}
```

### Ventajas

✅ **Almacenamiento local** - No requiere servicios externos
✅ **Nombres únicos** - Evita conflictos de archivos
✅ **Integración completa** - Funciona con todo el sistema
✅ **Fácil migración** - Puedes mover a S3/Azure después

### Próximos Pasos (Opcional)

Para producción, considera:
- Migrar a AWS S3 o Azure Blob Storage
- Agregar límites de tamaño de archivo
- Implementar escaneo de virus
- Agregar compresión de archivos
- Implementar limpieza de archivos antiguos
