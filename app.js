document.addEventListener('DOMContentLoaded', () => {

    // *** 🎯 DEBES REEMPLAZAR ESTA CADENA CON LA URL DE TU GOOGLE APPS SCRIPT ***
    // NOTA: EL SCRIPT DEBE ESTAR DESPLEGADO CON LA FUNCIÓN doPut habilitada.
    const GOOGLE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyIlmmNvkgazoqP-oPTVHmZ0iJf3tuXXPu4V0vIVOWOVcPx_w0pqGhTSg6UKgAycx4O8Q/exec"; 
    // **********************************************************************

    // --- ELEMENTOS DEL DOM ---
    const clientForm = document.getElementById('clientForm');
    const pesoInput = document.getElementById('peso_kg');
    const estaturaInput = document.getElementById('estatura_cm');
    const imcInput = document.getElementById('imc');
    
    // Elementos de Informes
    const searchNameInput = document.getElementById('searchName');
    const searchButton = document.getElementById('searchButton');
    const reportResultDiv = document.getElementById('reportResult');
    const downloadPdfButton = document.getElementById('downloadPdfButton');
    
    // Nuevo elemento para guardar cambios
    const saveChangesButton = document.getElementById('saveChangesButton'); 

    // Variable para almacenar los datos del cliente actualmente cargado, incluyendo el índice de la fila
    let currentClientData = null;

    // Elementos del Enlace Móvil
    const mobileFormLinkInput = document.getElementById('mobileFormLink');
    // ⭐ CORRECCIÓN: Definir mobileLinkValue después de obtener la referencia
    const mobileLinkValue = mobileFormLinkInput ? mobileFormLinkInput.value : "Evaluación Kelvin - Móvil"; 
    const copyLinkButton = document.getElementById('copyLinkButton');


    // =======================================================
    // 1. LÓGICA DE PESTAÑAS Y UTILIDADES
    // =======================================================

    window.showTab = (tabId) => {
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        document.querySelectorAll('.tab-button').forEach(button => button.classList.remove('active'));

        const activeTab = document.getElementById(tabId);
        if (activeTab) {
            activeTab.classList.add('active');
            const activeButton = document.querySelector(`.tab-button[onclick="showTab('${tabId}')"]`);
            if(activeButton) activeButton.classList.add('active');
        }
        
        // Ocultar botones de PDF/Guardar al cambiar de pestaña
        if (downloadPdfButton) downloadPdfButton.style.display = 'none';
        if (saveChangesButton) saveChangesButton.style.display = 'none';
        
        if (tabId === 'informes') {
            reportResultDiv.innerHTML = '<p>Busca un cliente para ver sus detalles aquí.</p>';
            currentClientData = null; // Limpiar datos del cliente actual
            // ⭐ AJUSTE: Limpiar el campo de búsqueda al entrar en informes
            if (searchNameInput) searchNameInput.value = '';
        }
    };

    const calculateIMC = () => {
        if (!pesoInput || !estaturaInput || !imcInput) return;
        const peso = parseFloat(pesoInput.value);
        const estatura = parseFloat(estaturaInput.value);
        
        if (peso > 0 && estatura > 0) {
            const estaturaMetros = estatura / 100;
            const imc = peso / (estaturaMetros * estaturaMetros);
            imcInput.value = imc.toFixed(2);
        } else {
            imcInput.value = '';
        }
    };
    
    if(pesoInput && estaturaInput) {
        pesoInput.addEventListener('input', calculateIMC);
        estaturaInput.addEventListener('input', calculateIMC);
    }


   // =======================================================
    // 2. ENVÍO DEL FORMULARIO (PETICIÓN POST) - MODIFICADO
    // =======================================================
    if(clientForm) {
        clientForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = clientForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn ? submitBtn.innerText : 'Guardar';
            if(submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerText = "Guardando...";
            }

            // Recolección de datos (completa) - Mantenida igual
            const formData = {
                nombre_completo: document.getElementById('nombre_completo').value.trim(),
                edad: parseInt(document.getElementById('edad').value) || null,
                sexo: document.getElementById('sexo').value,
                telefono: document.getElementById('telefono').value,
                email: document.getElementById('email').value,
                fecha_evaluacion: document.getElementById('fecha_evaluacion').value,
                peso_kg: parseFloat(document.getElementById('peso_kg').value) || null,
                estatura_cm: parseFloat(document.getElementById('estatura_cm').value) || null,
                imc: parseFloat(document.getElementById('imc').value) || null,
                grasa_corporal_pct: parseFloat(document.getElementById('grasa_corporal_pct').value) || null,
                masa_muscular: parseFloat(document.getElementById('masa_muscular').value) || null,
                med_brazos: parseFloat(document.getElementById('med_brazos').value) || null,
                med_pecho: parseFloat(document.getElementById('med_pecho').value) || null,
                med_cintura: parseFloat(document.getElementById('med_cintura').value) || null,
                med_caderas: parseFloat(document.getElementById('med_caderas').value) || null,
                med_piernas: parseFloat(document.getElementById('med_piernas').value) || null,
                enfermedades_lesiones: document.getElementById('enfermedades_lesiones').value,
                alergias: document.getElementById('alergias').value,
                cirugias_recientes: document.getElementById('cirugias_recientes').value,
                medicamentos_actuales: document.getElementById('medicamentos_actuales').value,
                estres_sueno: document.getElementById('estres_sueno').value,
                metas_cliente: document.getElementById('metas_cliente').value,
                timestamp: new Date().toISOString() 
            };

            if (!formData.nombre_completo || !formData.fecha_evaluacion) {
                Swal.fire({
                    title: 'Faltan datos',
                    text: 'Por favor, completa el Nombre Completo y la Fecha de Evaluación.',
                    icon: 'warning',
                    confirmButtonText: 'Ok'
                });
                if(submitBtn) { submitBtn.disabled = false; submitBtn.innerText = originalBtnText; }
                return;
            }

            try {
                const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
                    method: 'POST',
                    body: JSON.stringify(formData), 
                    headers: {
                        'Content-Type': 'text/plain;charset=utf-8', 
                    }
                });
                
                // ⭐⭐ CAMBIO CLAVE: SOLO VERIFICAR response.ok y luego response.text() para depuración ⭐⭐
                if (response.ok) {
                    // La respuesta HTTP fue 2xx (éxito). Asumimos que se guardó.
                    // NO intentamos leer response.json()
                    Swal.fire({
                        title: '¡Cliente Registrado!',
                        text: 'Los datos se guardaron con éxito en Google Sheets.',
                        icon: 'success',
                        confirmButtonText: 'Cerrar'
                    });
                    clientForm.reset(); 
                    calculateIMC();

                } else {
                    // Error HTTP (4xx o 5xx)
                    const errorText = await response.text(); 
                    console.error('Error HTTP al guardar:', response.status, errorText);
                    Swal.fire({
                        title: 'Error de Servidor HTTP',
                        text: `El servidor devolvió un error (${response.status}). Revisa la consola para más detalles.`,
                        icon: 'error',
                        confirmButtonText: 'Revisar'
                    });
                }
                // ⭐⭐ FIN DEL CAMBIO CLAVE ⭐⭐

            } catch (error) {
                // Esto captura errores de red (e.g., URL incorrecta, CORS, sin internet)
                console.error('Error de red o conexión:', error);
                Swal.fire({
                    title: 'Error de Red o Configuración',
                    text: 'Error de red. Asegúrate de que la URL del Apps Script esté Desplegada correctamente.',
                    icon: 'error',
                    confirmButtonText: 'Aceptar'
                });
            } finally {
                if(submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerText = originalBtnText;
                }
            }
        });
    }
    // =======================================================
    // 3. LÓGICA DE INFORMES (EDITABLE Y ACTUALIZABLE)
    // =======================================================

    /**
     * Busca el cliente por nombre llamando a doGet en Apps Script.
     */
    const searchClient = async () => {
        const nombre = searchNameInput.value.trim();
        if (!nombre) {
            Swal.fire({ title: 'Atención', text: 'Introduce el nombre del cliente para buscar.', icon: 'warning' });
            return;
        }

        searchButton.disabled = true;
        searchButton.innerText = "Buscando...";
        reportResultDiv.innerHTML = '<p style="text-align:center; color:#0056b3;">Cargando datos del cliente...</p>';
        downloadPdfButton.style.display = 'none';
        if (saveChangesButton) saveChangesButton.style.display = 'none';
        currentClientData = null; 

        try {
            // Llama a la función doGet(e) del Apps Script con el parámetro 'nombre'
            // ⭐ CORRECCIÓN: El Apps Script usa 'nombre' como query parameter para doGet
            const searchURL = `${GOOGLE_APPS_SCRIPT_URL}?nombre=${encodeURIComponent(nombre)}`;
            
            const response = await fetch(searchURL);
            
            if (!response.ok) {
                // Si la respuesta no es 200, lanza un error de red o de script no publicado
                throw new Error(`Error de red o Apps Script: ${response.status}`);
            }

            const result = await response.json();

            if (result.result === 'success' && result.data) {
                // Almacenar todos los datos, incluyendo el índice de la fila (row_index)
                currentClientData = result.data; 
                displayReport(currentClientData);
                downloadPdfButton.style.display = 'block';
                if (saveChangesButton) saveChangesButton.style.display = 'block';
                
                Swal.fire({ 
                    title: 'Cliente Encontrado', 
                    text: `Se cargó el informe de ${nombre}.`, 
                    icon: 'info',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 3000
                });
            } else {
                reportResultDiv.innerHTML = `<p style="text-align:center; color:#dc3545;">❌ ${result.message || 'Cliente no encontrado.'}</p>`;
            }

        } catch (error) {
            reportResultDiv.innerHTML = `<p style="text-align:center; color:#dc3545;">Error de conexión. Asegúrate de que el Apps Script está activo.</p>`;
            console.error('Error en búsqueda:', error);
        } finally {
            searchButton.disabled = false;
            searchButton.innerText = "Buscar";
        }
    };
    
    /**
     * Recolecta los datos actuales del formulario de reporte y llama a la API de actualización (doPut).
     */
    const saveChanges = async () => {
        if (!currentClientData || !currentClientData.row_index) {
            Swal.fire({ title: 'Error', text: 'No hay cliente cargado para actualizar.', icon: 'error' });
            return;
        }
        
        saveChangesButton.disabled = true;
        saveChangesButton.innerText = "Guardando...";

        // 1. Recolectar datos editables del DOM
        const updatedData = {
            // El row_index es CRUCIAL para que Apps Script sepa qué fila actualizar
            row_index: currentClientData.row_index, 
            
            // Recolección de valores de los inputs/textareas
            // ⭐️ NOTA: Asegúrate de que todos los inputs del HTML de displayReport tengan sus respectivos IDs
            nombre_completo: document.getElementById('report_nombre_completo').value.trim(),
            edad: parseInt(document.getElementById('report_edad').value) || null,
            sexo: document.getElementById('report_sexo').value,
            telefono: document.getElementById('report_telefono').value,
            email: document.getElementById('report_email').value,
            fecha_evaluacion: document.getElementById('report_fecha_evaluacion').value,
            peso_kg: parseFloat(document.getElementById('report_peso_kg').value) || null,
            estatura_cm: parseFloat(document.getElementById('report_estatura_cm').value) || null,
            // ⭐️ CORRECCIÓN: Calcular IMC actualizado antes de enviar
            imc: parseFloat(document.getElementById('report_imc').value) || null, 
            grasa_corporal_pct: parseFloat(document.getElementById('report_grasa_corporal_pct').value) || null,
            masa_muscular: parseFloat(document.getElementById('report_masa_muscular').value) || null,
            med_brazos: parseFloat(document.getElementById('report_med_brazos').value) || null,
            med_pecho: parseFloat(document.getElementById('report_med_pecho').value) || null,
            med_cintura: parseFloat(document.getElementById('report_med_cintura').value) || null,
            med_caderas: parseFloat(document.getElementById('report_med_caderas').value) || null,
            med_piernas: parseFloat(document.getElementById('report_med_piernas').value) || null,
            enfermedades_lesiones: document.getElementById('report_enfermedades_lesiones').value,
            alergias: document.getElementById('report_alergias').value,
            cirugias_recientes: document.getElementById('report_cirugias_recientes').value,
            medicamentos_actuales: document.getElementById('report_medicamentos_actuales').value,
            estres_sueno: document.getElementById('report_estres_sueno').value,
            metas_cliente: document.getElementById('report_metas_cliente').value
        };
        
        try {
            // 2. Enviar los datos al Apps Script usando el método PUT
            const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
                method: 'PUT', // Usamos PUT para indicar una actualización
                body: JSON.stringify(updatedData), 
                headers: {
                    'Content-Type': 'text/plain;charset=utf-8', 
                }
            });

            if (!response.ok) {
                // Si la respuesta no es 200, lanza un error de red o de script no publicado
                throw new Error(`Error HTTP: ${response.status}`);
            }

            const result = await response.json();

            if (result.result === 'success') {
                Swal.fire({
                    title: '¡Actualizado!',
                    text: 'Los cambios se guardaron con éxito en Google Sheets.',
                    icon: 'success',
                    confirmButtonText: 'Cerrar'
                });
                
                // Actualizar currentClientData con los valores nuevos para futuras ediciones o PDF
                currentClientData = {...currentClientData, ...updatedData};
                
            } else {
                Swal.fire({
                    title: 'Error de Actualización',
                    text: result.message || 'Error desconocido al actualizar los datos.',
                    icon: 'error',
                    confirmButtonText: 'Revisar'
                });
                console.error("Error al actualizar (Script):", result);
            }

        } catch (error) {
            console.error('Error de conexión o doPut fallido:', error);
            // 🛑 MENSAJE DE ERROR CLARO AL FALLAR LA CONEXIÓN (El problema original)
            Swal.fire({
                title: 'Error de Conexión',
                text: 'Error al intentar actualizar. Asegúrate de que el Apps Script está Desplegado con la función doPut.',
                icon: 'error',
                confirmButtonText: 'Aceptar'
            });
        } finally {
            saveChangesButton.disabled = false;
            saveChangesButton.innerText = "Guardar Cambios";
        }
    }


    /**
     * Formatea y muestra los datos del cliente en campos editables.
     */
    const displayReport = (data) => {
        
        // Función auxiliar para formatear fechas
        const formatDate = (dateString) => {
            if (!dateString) return '';
            const date = new Date(dateString);
            // Aseguramos formato YYYY-MM-DD para el input type="date"
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };
        
        reportResultDiv.innerHTML = `
            <div id="reportContent" class="report">
                <div class="report-header">
                    <h1>Informe de Evaluación Física</h1>
                    <p>Fila de Datos (Sólo referencia): ${data.row_index || 'N/A'}</p>
                    <p>Última Actualización: ${data.timestamp ? new Date(data.timestamp).toLocaleString('es-ES') : 'N/A'}</p>
                </div>

                <div class="report-section">
                    <h3>👤 Datos Personales</h3>
                    <div class="report-grid">
                        <div class="form-group">
                            <label>Nombre Completo:</label>
                            <input type="text" id="report_nombre_completo" value="${data.nombre_completo || ''}">
                        </div>
                        <div class="form-group">
                            <label>Edad:</label>
                            <input type="number" id="report_edad" value="${data.edad || ''}">
                        </div>
                        <div class="form-group">
                             <label>Sexo:</label>
                             <select id="report_sexo">
                                 <option value="Masculino" ${data.sexo === 'Masculino' ? 'selected' : ''}>Masculino</option>
                                 <option value="Femenino" ${data.sexo === 'Femenino' ? 'selected' : ''}>Femenino</option>
                                 <option value="Otro" ${data.sexo === 'Otro' ? 'selected' : ''}>Otro</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Teléfono:</label>
                            <input type="tel" id="report_telefono" value="${data.telefono || ''}">
                        </div>
                        <div class="form-group">
                            <label>Email:</label>
                            <input type="email" id="report_email" value="${data.email || ''}">
                        </div>
                        <div class="form-group">
                            <label>Fecha Evaluación:</label>
                            <input type="date" id="report_fecha_evaluacion" value="${formatDate(data.fecha_evaluacion)}">
                        </div>
                    </div>
                </div>

                <div class="report-section">
                    <h3>⚖️ Antropometría</h3>
                    <div class="report-grid">
                        <div class="form-group">
                            <label>Peso (kg):</label>
                            <input type="number" step="0.1" id="report_peso_kg" value="${data.peso_kg || ''}">
                        </div>
                        <div class="form-group">
                            <label>Estatura (cm):</label>
                            <input type="number" step="0.1" id="report_estatura_cm" value="${data.estatura_cm || ''}">
                        </div>
                        <div class="form-group">
                            <label>IMC:</label>
                            <input type="number" id="report_imc" value="${data.imc || ''}" readonly>
                        </div>
                        <div class="form-group">
                            <label>% Grasa:</label>
                            <input type="number" step="0.1" id="report_grasa_corporal_pct" value="${data.grasa_corporal_pct || ''}">
                        </div>
                        <div class="form-group">
                            <label>Masa Muscular (kg):</label>
                            <input type="number" step="0.1" id="report_masa_muscular" value="${data.masa_muscular || ''}">
                        </div>
                    </div>
                </div>
                
                <div class="report-section">
                    <h3>📏 Medidas (cm)</h3>
                    <div class="report-grid-small">
                        <div class="form-group">
                            <label>Brazos:</label>
                            <input type="number" step="0.1" id="report_med_brazos" value="${data.med_brazos || ''}">
                        </div>
                        <div class="form-group">
                            <label>Pecho:</label>
                            <input type="number" step="0.1" id="report_med_pecho" value="${data.med_pecho || ''}">
                        </div>
                        <div class="form-group">
                            <label>Cintura:</label>
                            <input type="number" step="0.1" id="report_med_cintura" value="${data.med_cintura || ''}">
                        </div>
                        <div class="form-group">
                            <label>Caderas:</label>
                            <input type="number" step="0.1" id="report_med_caderas" value="${data.med_caderas || ''}">
                        </div>
                        <div class="form-group">
                            <label>Piernas:</label>
                            <input type="number" step="0.1" id="report_med_piernas" value="${data.med_piernas || ''}">
                        </div>
                    </div>
                </div>

                <div class="report-section">
                    <h3>❤️ Historial y Metas</h3>
                    <div class="form-group-full">
                        <label>Metas y Objetivos:</label> 
                        <textarea id="report_metas_cliente" rows="3">${data.metas_cliente || 'No especificado.'}</textarea>
                    </div>
                    <div class="form-group-full">
                        <label>Enfermedades/Lesiones:</label>
                        <textarea id="report_enfermedades_lesiones" rows="3">${data.enfermedades_lesiones || ''}</textarea>
                    </div>
                    <div class="form-group-full">
                        <label>Alergias:</label>
                        <textarea id="report_alergias" rows="2">${data.alergias || ''}</textarea>
                    </div>
                    <div class="form-group-full">
                        <label>Cirugías Recientes:</label>
                        <textarea id="report_cirugias_recientes" rows="2">${data.cirugias_recientes || ''}</textarea>
                    </div>
                    <div class="form-group-full">
                        <label>Medicamentos Actuales:</label>
                        <textarea id="report_medicamentos_actuales" rows="2">${data.medicamentos_actuales || ''}</textarea>
                    </div>
                    <div class="form-group-full">
                        <label>Sueño/Estrés:</label>
                        <textarea id="report_estres_sueno" rows="2">${data.estres_sueno || ''}</textarea>
                    </div>
                </div>
            </div>
        `;
        
        // ⭐️ IMPORTANTE: Reajustar Event Listeners para el cálculo dinámico de IMC en el reporte
        const reportPeso = document.getElementById('report_peso_kg');
        const reportEstatura = document.getElementById('report_estatura_cm');
        const reportImc = document.getElementById('report_imc');

        const calculateReportIMC = () => {
            const peso = parseFloat(reportPeso.value);
            const estatura = parseFloat(reportEstatura.value);
            if (peso > 0 && estatura > 0) {
                const estaturaMetros = estatura / 100;
                const imc = peso / (estaturaMetros * estaturaMetros); 
                reportImc.value = imc.toFixed(2);
            } else {
                reportImc.value = '';
            }
        };

        if(reportPeso && reportEstatura) {
             reportPeso.addEventListener('input', calculateReportIMC);
             reportEstatura.addEventListener('input', calculateReportIMC);
        }
        
        // Ejecutar el cálculo de IMC una vez al cargar para asegurar que el campo 'report_imc' se muestre
        calculateReportIMC(); 
    };

    /** * Genera y descarga el informe como PDF. */

 const generatePdf = () => {
    const original = document.getElementById('reportContent');
    if (!original) {
        Swal.fire({
            icon: 'error',
            title: 'Elemento no encontrado',
            text: 'No se pudo encontrar el contenido del informe.'
        });
        return;
    }

    const nombreClienteInput = original.querySelector('#report_nombre_completo');
    const nombreCliente = nombreClienteInput?.value?.trim() || 'Cliente';

    Swal.fire({
        title: 'Generando PDF...',
        text: 'Por favor, espera un momento.',
        allowOutsideClick: false,
        showConfirmButton: false,
        willOpen: () => Swal.showLoading()
    });

    const clone = original.cloneNode(true);

    const replaceFormElementWithValue = (el) => {
        let value = el.value?.trim() || '';

        if (el.tagName === 'SELECT' && el.selectedIndex !== -1) {
            value = el.options[el.selectedIndex]?.text || '';
        }

        const textNode = document.createElement('span');
        textNode.textContent = value === '' ? '—' : value;

        textNode.style.fontWeight = 'bold';
        textNode.style.whiteSpace = 'pre-wrap';

        if (el.tagName === 'TEXTAREA') {
            textNode.style.display = 'block';
            textNode.style.minHeight = '65px';
            textNode.style.width = '100%';
            textNode.style.boxSizing = 'border-box';
            textNode.style.padding = '5px 0';
            textNode.style.lineHeight = '1.3';
        } else {
            textNode.style.display = 'inline-block';
            textNode.style.minWidth = '80px';
        }

        if (el.id === 'report_nombre_completo') {
            textNode.id = 'report_nombre_completo';
        }

        el.parentNode.replaceChild(textNode, el);
    };

    clone.querySelectorAll('input, textarea, select').forEach(replaceFormElementWithValue);
    clone.querySelectorAll('.no-print, button').forEach(el => el.remove());

    Object.assign(clone.style, {
        width: '816px',
        margin: '0 auto',
        boxSizing: 'border-box',
        padding: '30px',
        backgroundColor: '#ffffff',
        fontSize: '15px',
        lineHeight: '1.3',
        color: '#000'
    });

    clone.querySelectorAll('section, .card, .bloque').forEach(el => {
        el.style.marginBottom = '18px';
    });

    clone.querySelectorAll('.historial, .metas').forEach(el => {
        el.style.padding = '20px';
        el.style.pageBreakInside = 'avoid';
    });

    clone.querySelectorAll('.no-break').forEach(el => {
        el.style.pageBreakInside = 'avoid';
    });

    document.body.appendChild(clone);

    const fecha = new Date().toLocaleDateString('en-CA') || 'fecha';

    html2pdf().from(clone).set({
        margin: 0.4,
        filename: `Informe_${nombreCliente.replace(/\s+/g, '_')}_${fecha}.pdf`,
        html2canvas: {
            scale: 3,
            useCORS: true,
            scrollX: 0,
            scrollY: 0
        },
        jsPDF: {
            unit: 'in',
            format: 'letter',
            orientation: 'portrait'
        }
    }).save().then(() => {
        Swal.close();
        Swal.fire({
            icon: 'success',
            title: 'PDF Generado',
            text: 'El informe ha sido descargado exitosamente.'
        });
    }).catch(error => {
        Swal.close();
        Swal.fire({
            icon: 'error',
            title: 'Error al generar PDF',
            text: 'Hubo un problema al crear el documento.'
        });
        console.error(error);
    }).finally(() => {
        document.body.removeChild(clone);
    });
};



    // Event Listeners para la sección de informes
    if(searchButton) {
        searchButton.addEventListener('click', searchClient);
    }
    if(downloadPdfButton) {
        downloadPdfButton.addEventListener('click', generatePdf);
    }
    // ⭐ LISTENER para guardar los cambios
    if (saveChangesButton) {
        saveChangesButton.addEventListener('click', saveChanges);
    }


    // =======================================================
    // 4. LÓGICA DE COPIADO DE ENLACE
    // =======================================================
    // ⭐ CORRECCIÓN: Usar la variable mobileLinkValue ya inicializada
    if (mobileFormLinkInput) {
        mobileFormLinkInput.value = mobileLinkValue;
    }
    if (copyLinkButton && mobileFormLinkInput) {
        copyLinkButton.addEventListener('click', () => {
            mobileFormLinkInput.select();
            mobileFormLinkInput.setSelectionRange(0, 99999); 

            try {
                navigator.clipboard.writeText(mobileFormLinkInput.value);
                copyLinkButton.innerText = "¡Copiado!";
                setTimeout(() => {
                    copyLinkButton.innerText = "Copiar";
                }, 1500);
            } catch (err) {
                console.error('No se pudo copiar el texto:', err);
                alert('Error al intentar copiar. Por favor, copia el texto manualmente.');
            }
        });
    }

    // Inicializar la pestaña de registro al cargar
    showTab('registro');
});