<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Models\Tender;
use App\Models\TenderDetail;
use App\Models\TenderFiles;
use Smalot\PdfParser\Parser;
use Spatie\PdfToImage\Pdf;
use thiagoalessio\TesseractOCR\TesseractOCR;

class ProcessTenderFiles extends Command
{
    protected $signature = 'process:tender_files';
    protected $description = 'Process tender files and fill tenders_details table';

    /**
     * Procesa licitaciones pendientes y sin detalles asociados.
     *
     * Este método filtra las licitaciones con estado "pending" que no tienen
     * registros en la relación `tenderDetail`. Procesa las licitaciones en
     * lotes de 100 para optimizar el rendimiento.
     *
     * @return int Devuelve 0 al finalizar correctamente.
     */
    public function handle()
    {
        Tender::where('status', 'pending') // Filtra solo las licitaciones con estado "pending"
            ->doesntHave('tenderDetail') // Excluye licitaciones que ya tienen detalles asociados
            ->chunk(100, function ($tenders) { // Procesa las licitaciones en lotes de 100
                foreach ($tenders as $tender) {
                    echo "Procesando licitación ID: {$tender->id}\n"; // Mensaje de depuración
                    try {
                        // Cambia el estado a "processing" antes de procesar
                        $tender->update(['status' => 'processing']);
                        // Procesa la licitación
                        $this->processTender($tender->id);
                        // Cambia el estado a "processed" al finalizar
                        $tender->update(['status' => 'processed']);
                    } catch (\Exception $e) {
                        // Registra errores si el procesamiento falla
                        Log::error('Error al procesar la licitación ID ' . $tender->id . ': ' . $e->getMessage());
                        // Asegura que el estado sea "processed" incluso si ocurre un error
                        $tender->update(['status' => 'processed']);
                        // Continua con la siguiente licitación
                        continue;
                    }
                }
            });

        return 0; // Retorno exitoso
    }



    /**
     * Procesa los archivos asociados a una licitación específica.
     *
     * Este método obtiene todos los archivos pendientes de procesamiento para
     * una licitación específica, extrae datos utilizando Document AI, guarda
     * los datos relevantes en la base de datos y marca los archivos como procesados.
     *
     * @param int $tenderId El ID de la licitación a procesar.
     * @return void
     */
    public function processTender($tenderId)
    {
        // Obtener archivos pendientes de procesar para la licitación dada
        $files = TenderFiles::where('tender_id', $tenderId)
            ->where(function ($query) {
                $query->where('status', '!=', 'procesado') // Excluir archivos ya procesados
                    ->orWhereNull('status'); // Incluir archivos sin estado definido
            })
            ->get();

        // Mostrar mensaje informativo sobre el ID de la licitación
        echo "Licitación NO: " . $tenderId . "\n";

        // Iterar sobre los archivos encontrados
        foreach ($files as $file) {
            echo "Procesando archivo: " . $file->file_path . "\n";
            try {
                // Extraer datos del archivo usando Document AI
                $result = $this->extractTextUsingDocumentAI($file->file_path, $tenderId);

                // Si se retorna "Registro lleno", actualiza todos los archivos y termina el proceso
                if ($result === "Registro lleno") {
                    // Actualizar todos los archivos de tender como procesados
                    TenderFiles::where('tender_id', $tenderId)->update(['status' => 'procesado']);
                    echo "Todos los archivos marcados como procesados para la licitación: " . $tenderId . "\n";
                    // Salir del ciclo y terminar el proceso
                    return;
                }
                echo "Resultado: " . $file->file_path ." ".$result."\n";
                // Marcar el archivo como procesado
                $file->update(['status' => 'procesado']);
            } catch (\Exception $e) {
                // Registrar el error en los logs
                Log::error('Error al procesar archivo: ' . $file->file_path . ' - ' . $e->getMessage());
                // Mostrar mensaje de error en la consola
                echo "Error al procesar archivo: " . $file->file_path . "\n";
            }
        }

        // Confirmar que el procesamiento ha sido completado para la licitación actual
        echo "Procesamiento completado para la licitación ID: " . $tenderId . "\n";
    }






    public function extractTextUsingDocumentAI($pdfPath, $tenderId)
    {
        try {
            Log::info("Iniciando procesamiento del PDF: $pdfPath para la licitación $tenderId");

            $pdfPath = public_path($pdfPath);
            $pdf = new Pdf($pdfPath);
            $numberOfPages = $pdf->pageCount();

            Log::info("El archivo PDF tiene $numberOfPages páginas.");

            for ($page = 1; $page <= $numberOfPages; $page++) {
                try {
                    Log::info("Procesando página $page del archivo $pdfPath.");

                    $pdf->selectPage($page)->save(public_path('tenders/archivo.jpg'));
                    Log::info("Página $page convertida a imagen y guardada temporalmente.");

                    // Extraer texto de la imagen usando OCR
                    $text1 = (new TesseractOCR(public_path('tenders/archivo.jpg')))->run() . "\n";
                    Log::info("Texto extraído de la página $page: $text1");

                    // Eliminar la imagen temporal
                    unlink(public_path('tenders/archivo.jpg'));
                    Log::info("Imagen temporal de la página $page eliminada.");

                    // Procesar los datos extraídos
                    $tenders = $this->extractTenderFields($text1);
                    Log::info("Campos de licitación extraídos de la página $page: " . json_encode($tenders));

                    // Aquí registramos las variables antes de llamar a processLicitacionData
                    Log::info("Llamando a processLicitacionData con los siguientes parámetros:");
                    Log::info("Tender Fields: " . json_encode($tenders));
                    Log::info("PDF Path: $pdfPath");
                    Log::info("Página: $page");
                    Log::info("Tender ID: $tenderId");

                    // Llamar a la función para guardar los datos de la licitación
                    $combinedTenders = $this->processLicitacionData($tenders, $pdfPath, $page, $tenderId);

                    // Verificar si el resultado es "Registro lleno"
                    if ($combinedTenders === "Registro lleno") {
                        Log::info("Todos los campos están llenos para la licitación $tenderId. Deteniendo el procesamiento.");
                        return "Registro lleno";
                    }
                } catch (\Exception $pageException) {
                    Log::error("Error al procesar la página $page del archivo $pdfPath: " . $pageException->getMessage());
                    continue;
                }
            }
        } catch (\Exception $e) {
            Log::error('Error general al extraer texto del PDF: ' . $e->getMessage());
            return ''; // Puedes retornar un mensaje de error o dejarlo vacío si lo prefieres
        }

        Log::info("Proceso de extracción de texto del PDF $pdfPath completado.");
        return null; // Si todo va bien y no se retorna un mensaje de "Registro lleno"
    }


    public function extractTenderFields($extractedData)
    {
        $message = "Por favor, revisa el siguiente texto extraído del archivo PDF y completa la información para cada celda de la tabla en el formato especificado. Devuélveme la respuesta en formato JSON con los siguientes campos. Todos los campos deben ser completados, pero si algún campo no está presente en el texto, debes poner 'null'. El formato de las fechas debe ser yyyy-MM-dd.\n\n";
        $message .= "Aquí están los campos solicitados con sus celdas correspondientes. A continuación, te doy ejemplos de los valores esperados:\n";
        $message .= "{\n
                \"numero_licitacion\": \"LCT-2024-0157\",
                \"nombre_entidad_licitante\": \"Ministerio de Transporte Público\",
                \"tipo_nacional\": \"Nacional\",
                \"tipo_publico\": \"Gobierno Central\",
                \"fecha_publicacion\": \"2024-03-15\",
                \"fecha_junta_aclaraciones\": \"2024-04-02\",
                \"fecha_presentacion_ofertas\": \"2024-04-20\",
                \"fecha_fallo\": \"2024-05-01\",
                \"fecha_firma_contrato\": \"2024-05-15\",
                \"monto_licitacion\": 2500000,
                \"vigencia_arrendamiento\": \"36 meses\",
                \"tipo_vehiculos_requeridos\": [\"Camiones\", \"Vehículos utilitarios\"],
                \"caracteristicas_tecnicas\": \"Motor diésel Euro 6, capacidad carga 5 toneladas\",
                \"equipamiento_especial\": [\"Sistema GPS\", \"Cámaras de seguridad\"],
                \"duracion_arrendamiento\": \"3 años\",
                \"cantidad_vehiculos_arrendar\": 25,
                \"modalidad_arrendamiento\": \"Leasing operativo\",
                \"condiciones_mantenimiento_servicio\": \"Mantenimiento incluido cada 10,000 km\",
                \"politicas_reposicion\": \"Reemplazo a los 150,000 km o 3 años\",
                \"kilometraje_permitido\": \"Ilimitado\",
                \"documentacion_requerida\": [\"Certificado ISO 9001\", \"Historial financiero\"],
                \"experiencia_previa\": \"Mínimo 5 años en arrendamiento flotas\",
                \"garantias_solicitadas\": \"Garantía bancaria del 10% del monto\",
                \"capacidad_cumplir\": \"Demostrable con contratos anteriores\",
                \"precio_base\": 120000,
                \"desglose_costos\": \"Incluye mantenimiento, seguro y reposición\",
                \"criterios_evaluacion_economica\": [\"Oferta más baja\", \"Rentabilidad a 5 años\"],
                \"condiciones_pago\": \"30 días después de facturación\",
                \"criterios_tecnicos\": \"Certificaciones medioambientales\",
                \"criterios_economicos\": [\"Precio\", \"Financiamiento ofrecido\"],
                \"ponderacion_criterios\": {
                    \"tecnicos\": 60,
                    \"economicos\": 40
                },
                \"cumplimiento_normativas\": [\"Ley 1234 de contrataciones\", \"Reglamento CE-015\"],
                \"obligaciones_seguros\": \"Cobertura total contra daños\",
                \"plazos_entrega_vehiculos\": \"60 días post adjudicación\"
            }\n\n";
        // Añadir texto extraído del PDF
        $message .= "Solo devuelve los campos que encuentres algo, en caso que no encuentres algun dato no lo devuelvas ni null Texto extraído del archivo PDF:\n" . $extractedData . "\n\n";

        // Enviar el mensaje a la API de OpenAI
        $response = sendOpenAiRequest($message);
        $decodedResponse = json_decode($response, true);

        return $decodedResponse;
    }


    public function processLicitacionData($licitacionData, $pdfPath, $pageNumber, $tender_id)
    {
        // Crear una nueva instancia del modelo Tender
        $tender = TenderDetail::firstOrNew([
            'tender_id' => $tender_id ?? null,
        ]);
        // Definir los campos que deben ser llenados
        $fillableFields = [
            'numero_licitacion',
            'nombre_entidad_licitante',
            'tipo_nacional',
            'tipo_publico',
            'fecha_publicacion',
            'fecha_junta_aclaraciones',
            'fecha_presentacion_ofertas',
            'fecha_fallo',
            'fecha_firma_contrato',
            'monto_licitacion',
            'vigencia_arrendamiento',
            'tipo_vehiculos_requeridos',
            'caracteristicas_tecnicas',
            'equipamiento_especial',
            'duracion_arrendamiento',
            'cantidad_vehiculos_arrendar',
            'modalidad_arrendamiento',
            'condiciones_mantenimiento_servicio',
            'politicas_reposicion',
            'kilometraje_permitido',
            'documentacion_requerida',
            'experiencia_previa',
            'garantias_solicitadas',
            'capacidad_cumplir',
            'precio_base',
            'desglose_costos',
            'criterios_evaluacion_economica',
            'condiciones_pago',
            'criterios_tecnicos',
            'criterios_economicos',
            'ponderacion_criterios',
            'cumplimiento_normativas',
            'obligaciones_seguros',
            'plazos_entrega_vehiculos'
        ];
        Log::info("Iniciando procesamiento de licitación: $tender_id");
        // Iterar sobre cada campo y verificar si el dato existe en el JSON recibido
        foreach ($fillableFields as $field) {
            $jsonFieldPath = $this->getJsonPath($field, $licitacionData);
            Log::info("Procesando campo: $field");
            if ($jsonFieldPath !== null && $jsonFieldPath !== "null" && $jsonFieldPath !== "[null]"  && $jsonFieldPath !== '["null"]') {
                // Si el campo está vacío o es nulo, lo dejamos como null
                if (is_null($jsonFieldPath) || $jsonFieldPath === '') {
                    $tender[$field] = null;
                    Log::info("Campo $field no tiene datos, asignando null");
                } else {
                    // Verificar si el campo ya tiene valor asignado en la base de datos
                    if (is_null($tender[$field])) {
                        // Si no está asignado, se puede asignar el nuevo valor
                        $tender[$field] = $this->generateFieldValue($field, $jsonFieldPath, $pdfPath, $pageNumber);
                        Log::info("Campo $field actualizado con valor: " . $tender[$field]);
                    }
                }
            } else {
                // Si no existe en el JSON, dejarlo como null

                Log::info("Campo $field no encontrado en el JSON, asignando null");
            }
        }
        // Verificar si todos los campos están llenos
        $allFieldsFilled = true;
        foreach ($fillableFields as $field) {
            if (is_null($tender[$field]) || $tender[$field] === '') {
                $allFieldsFilled = false;
                Log::info("El campo $field no está completo.");
                break;
            }
        }
        // Si todos los campos están llenos, retornar el mensaje
        if ($allFieldsFilled) {
            Log::info("Todos los campos están llenos para la licitación: $tender_id");
            return "Registro lleno";
        }
        // Guardar los cambios en la base de datos
        try {
            $tender->save();
            Log::info("Licitación $tender_id guardada exitosamente.");
        } catch (\Exception $e) {
            Log::error("Error al guardar la licitación $tender_id: " . $e->getMessage());
        }

        // Si no todos los campos están llenos, no retornar nada específico
        return null;
    }

    // Función para obtener el valor del JSON basado en el campo que estamos buscando
    private function getJsonPath($field, $licitacionData)
    {
        $fieldMap = [
            'numero_licitacion' => 'numeroLicitacion',
            'nombre_entidad_licitante' => 'nombreEntidadLicitante',
            'tipo_nacional' => 'tipo_nacional',
            'tipo_publico' => 'tipo_publico',
            'fecha_publicacion' => 'fecha_publicacion',
            'fecha_junta_aclaraciones' => 'fecha_junta_aclaraciones',
            'fecha_presentacion_ofertas' => 'fecha_presentacion_ofertas',
            'fecha_fallo' => 'fecha_fallo',
            'fecha_firma_contrato' => 'fecha_firma_contrato',
            'monto_licitacion' => 'montoLicitacion',
            'vigencia_arrendamiento' => 'vigenciaArrendamiento',
            'tipo_vehiculos_requeridos' => 'tipo_vehiculos_requeridos',
            'caracteristicas_tecnicas' => 'caracteristicas_tecnicas',
            'equipamiento_especial' => 'equipamiento_especial',
            'duracion_arrendamiento' => 'duracion_arrendamiento',
            'cantidad_vehiculos_arrendar' => 'cantidad_vehiculos_arrendar',
            'modalidad_arrendamiento' => 'modalidad_arrendamiento',
            'condiciones_mantenimiento_servicio' => 'condiciones_mantenimiento_servicio',
            'politicas_reposicion' => 'politicas_reposicion',
            'kilometraje_permitido' => 'kilometraje_permitido',
            'documentacion_requerida' => 'documentacion_requerida',
            'experiencia_previa' => 'experiencia_previa',
            'garantias_solicitadas' => 'garantias_solicitadas',
            'capacidad_cumplir' => 'capacidad_cumplir',
            'precio_base' => 'precio_base',
            'desglose_costos' => 'desglose_costos',
            'criterios_evaluacion_economica' => 'criterios_evaluacion_economica',
            'condiciones_pago' => 'condiciones_pago',
            'criterios_tecnicos' => 'criterios_tecnicos',
            'criterios_economicos' => 'criterios_economicos',
            'ponderacion_criterios' => 'ponderacion_criterios',
            'cumplimiento_normativas' => 'cumplimiento_normativas',
            'obligaciones_seguros' => 'obligaciones_seguros',
            'plazos_entrega_vehiculos' => 'plazos_entrega_vehiculos'
        ];

        $path = data_get($licitacionData, $fieldMap[$field] ?? null);

        return $path;
    }

    // Función para generar el valor del campo considerando los datos y la fuente del archivo
    private function generateFieldValue($field, $value, $pdfPath, $pageNumber)
    {
        // Si $value es un array, lo convierte a cadena utilizando json_encode
        if (is_array($value)) {
            $value = json_encode($value);
        }

        // Si $value es "null" o "[null]", retornamos una cadena vacía
        if ($value === "null" || $value === "[null]" || is_null($value)) {
            return '';
        }

        // Obtener solo el nombre del archivo (sin la ruta completa)
        $fileName = basename($pdfPath);

        // Si no es nulo, formateamos el valor como se desea
        return "$value - $fileName - pág. $pageNumber";
    }
}
