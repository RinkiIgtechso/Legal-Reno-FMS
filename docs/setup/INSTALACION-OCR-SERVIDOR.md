# Instalación de OCR en Servidor de Producción

## 📋 Requisitos del Sistema

Para que el sistema OCR funcione correctamente en el servidor, necesitas instalar las siguientes dependencias del sistema:

### 1. Poppler (para pdf-poppler)

Poppler es necesario para convertir PDFs a imágenes.

#### En Ubuntu/Debian:
```bash
sudo apt-get update
sudo apt-get install -y poppler-utils
```

#### En CentOS/RHEL:
```bash
sudo yum install -y poppler-utils
```

#### En macOS:
```bash
brew install poppler
```

#### En Windows:
1. Descargar Poppler desde: https://github.com/oschwartz10612/poppler-windows/releases/
2. Extraer a `C:\Program Files\poppler`
3. Agregar `C:\Program Files\poppler\Library\bin` al PATH del sistema

### 2. Verificar Instalación

```bash
# Verificar que pdftoppm está disponible
pdftoppm -v

# Debería mostrar algo como:
# pdftoppm version 21.06.1
```

## 🔧 Configuración de Node.js

### Dependencias NPM Instaladas

```json
{
  "tesseract.js": "^5.x",
  "pdf-poppler": "^0.2.x",
  "pdf-parse": "^1.x"
}
```

### Instalar en Producción

```bash
npm install --production
```

## 📁 Estructura de Archivos Temporales

El sistema crea automáticamente un directorio `temp/` en la raíz del proyecto:

```
proyecto/
├── temp/              # Creado automáticamente
│   ├── pdf-*.pdf     # PDFs temporales
│   └── page-*.png    # Imágenes temporales
├── app/
├── lib/
└── ...
```

### Permisos Necesarios

```bash
# Asegurar que el directorio temp tenga permisos de escritura
chmod 755 temp/
```

## 🚀 Proceso de Extracción OCR

### Flujo Completo

```
1. Usuario sube PDF
   ↓
2. Sistema detecta si es escaneo
   ↓
3. Guarda PDF en temp/
   ↓
4. pdf-poppler convierte a imágenes PNG
   ↓
5. Tesseract.js procesa cada imagen
   ↓
6. Extrae texto en español
   ↓
7. Limpia archivos temporales
   ↓
8. OpenAI analiza y estructura datos
   ↓
9. Retorna información estructurada
```

## ⚙️ Variables de Entorno

```env
# .env
OPENAI_API_KEY=sk-...  # Para análisis con IA (requerido)
NODE_ENV=production     # Modo producción
```

## 🧪 Probar la Instalación

### Script de Prueba

Crear `test-ocr.js`:

```javascript
const { convert } = require('pdf-poppler');
const { createWorker } = require('tesseract.js');
const fs = require('fs');

async function testOCR() {
  console.log('Probando OCR...');
  
  // 1. Verificar poppler
  try {
    const opts = {
      format: 'png',
      out_dir: './temp',
      out_prefix: 'test',
      page: 1
    };
    
    await convert('./test.pdf', opts);
    console.log('✅ Poppler funciona correctamente');
  } catch (e) {
    console.error('❌ Error con Poppler:', e.message);
    return;
  }
  
  // 2. Verificar Tesseract
  try {
    const worker = await createWorker('spa');
    const { data: { text } } = await worker.recognize('./temp/test-1.png');
    await worker.terminate();
    console.log('✅ Tesseract funciona correctamente');
    console.log('Texto extraído:', text.substring(0, 100));
  } catch (e) {
    console.error('❌ Error con Tesseract:', e.message);
  }
}

testOCR();
```

Ejecutar:
```bash
node test-ocr.js
```

## 📊 Rendimiento Esperado

### Servidor de Producción (2 CPU, 4GB RAM)

- **PDF Digital**: 1-3 segundos
- **PDF Escaneado (1 página)**: 5-10 segundos
- **PDF Escaneado (3 páginas)**: 15-30 segundos

### Optimizaciones

1. **Limitar páginas**: Máximo 3 páginas por documento
2. **Calidad de imagen**: 300 DPI (balance calidad/velocidad)
3. **Limpieza automática**: Archivos temporales se eliminan después de procesar
4. **Timeout**: Configurar timeout de 60 segundos en el endpoint

## 🔒 Seguridad

### Limpieza de Archivos Temporales

El sistema automáticamente:
- ✅ Elimina PDFs temporales después de convertir
- ✅ Elimina imágenes después de procesar
- ✅ Maneja errores y limpia en caso de fallo

### Límites Recomendados

```javascript
// En el endpoint API
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_PAGES = 3;
const TIMEOUT = 60000; // 60 segundos
```

## 🐛 Troubleshooting

### Error: "pdftoppm: command not found"

**Solución**: Instalar poppler-utils
```bash
sudo apt-get install poppler-utils
```

### Error: "Cannot find module 'canvas'"

**Solución**: Ya no se usa canvas, pero si aparece:
```bash
npm uninstall canvas
npm install --legacy-peer-deps
```

### Error: "ENOSPC: no space left on device"

**Solución**: Limpiar directorio temp
```bash
rm -rf temp/*
```

### Error: "Permission denied"

**Solución**: Dar permisos al directorio
```bash
chmod -R 755 temp/
chown -R www-data:www-data temp/
```

## 📝 Logs y Monitoreo

### Habilitar Logs Detallados

```javascript
// En el endpoint
console.log('Iniciando OCR...');
console.log('PDF size:', pdfBuffer.length);
console.log('Páginas a procesar:', imageFiles.length);
```

### Monitorear Uso de Disco

```bash
# Ver tamaño del directorio temp
du -sh temp/

# Limpiar archivos antiguos (más de 1 hora)
find temp/ -type f -mmin +60 -delete
```

## 🔄 Mantenimiento

### Cron Job para Limpieza

Agregar a crontab:
```bash
# Limpiar archivos temporales cada hora
0 * * * * find /ruta/proyecto/temp/ -type f -mmin +60 -delete
```

### Monitoreo de Recursos

```bash
# Ver uso de CPU/RAM durante OCR
top -p $(pgrep -f "node")
```

## ✅ Checklist de Instalación

- [ ] Poppler instalado (`pdftoppm -v` funciona)
- [ ] Dependencias NPM instaladas
- [ ] Directorio `temp/` creado con permisos
- [ ] Variable `OPENAI_API_KEY` configurada
- [ ] Script de prueba ejecutado exitosamente
- [ ] Cron job de limpieza configurado
- [ ] Logs funcionando correctamente

## 🎯 Resultado Final

Una vez instalado correctamente, el sistema podrá:

✅ Procesar PDFs digitales (con texto)
✅ Procesar PDFs escaneados (solo imágenes)
✅ Extraer texto en español
✅ Analizar con IA y estructurar datos
✅ Limpiar archivos temporales automáticamente
✅ Manejar errores gracefully

## 📞 Soporte

Si encuentras problemas:
1. Verificar logs del servidor
2. Revisar permisos de archivos
3. Confirmar que poppler está instalado
4. Verificar espacio en disco
5. Revisar límites de memoria de Node.js
