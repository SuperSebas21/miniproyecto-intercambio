// =================================================================
// 1. ESTADO GLOBAL (Nuestra "Base de Datos" temporal)
// =================================================================
let datosIntercambio = {
    organizador: { nombre: '', participa: true },
    evento: { motivo: '', fecha: '', presupuesto: '' },
    participantes: [],
    exclusiones: [] 
};

// =================================================================
// 2. NAVEGACIÓN SPA (Single Page Application)
// =================================================================
function mostrarPantalla(idPantalla) {
    document.querySelectorAll('section').forEach(pantalla => {
        pantalla.classList.add('d-none');
    });
    document.getElementById(idPantalla).classList.remove('d-none');
}

// =================================================================
// 3. FUNCIÓN AUXILIAR PARA LOCALSTORAGE 
// =================================================================
function guardarEnLocalStorage() {
    localStorage.setItem('datosIntercambio', JSON.stringify(datosIntercambio));
}

// =================================================================
// 4. LÓGICA DE PANTALLAS (EVENTOS, PARTICIPANTES Y EXCLUSIONES)
// =================================================================

// --- PANTALLA 1: INICIO ---
document.getElementById('btn-iniciar').addEventListener('click', () => {
    mostrarPantalla('pantalla-evento');
    
    // RÚBRICA: Proponer fecha cercana (14 días en el futuro)
    let fechaSugerida = new Date();
    fechaSugerida.setDate(fechaSugerida.getDate() + 14);
    document.getElementById('fecha-evento').valueAsDate = fechaSugerida;
});

// --- PANTALLA 2: DATOS DEL EVENTO ---
document.getElementById('btn-siguiente-participantes').addEventListener('click', () => {
    const nombreOrg = document.getElementById('nombre-organizador').value.trim();
    const orgParticipa = document.getElementById('organizador-participa').checked;
    
    let motivoEv = document.getElementById('select-tipo-evento').value;
    if (motivoEv === 'Otro') {
        motivoEv = document.getElementById('tipo-evento-custom').value.trim();
    }
    
    const fechaEv = document.getElementById('fecha-evento').value;
    const presupuestoEv = document.getElementById('presupuesto').value.trim();

    if (!nombreOrg || !motivoEv || !fechaEv || !presupuestoEv) {
        alert("Por favor, llena todos los campos del evento.");
        return; 
    }

    datosIntercambio.organizador = { nombre: nombreOrg, participa: orgParticipa };
    datosIntercambio.evento = { motivo: motivoEv, fecha: fechaEv, presupuesto: presupuestoEv };

    datosIntercambio.participantes = []; 
    if (orgParticipa) {
        datosIntercambio.participantes.push(nombreOrg);
    }

    guardarEnLocalStorage();
    renderizarParticipantes();
    mostrarPantalla('pantalla-participantes');
});

// --- PANTALLA 3: PARTICIPANTES ---
document.getElementById('btn-agregar-participante').addEventListener('click', () => {
    const inputParticipante = document.getElementById('nuevo-participante');
    const nombre = inputParticipante.value.trim();

    if (nombre === '') return alert("Escribe un nombre válido.");
    if (datosIntercambio.participantes.includes(nombre)) return alert("El participante ya existe.");

    datosIntercambio.participantes.push(nombre);
    inputParticipante.value = ''; 
    
    guardarEnLocalStorage();
    renderizarParticipantes();
});

function renderizarParticipantes() {
    const lista = document.getElementById('lista-participantes');
    lista.innerHTML = ''; 

    datosIntercambio.participantes.forEach((participante, index) => {
        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center bg-white';
        li.textContent = participante;
        
        const btnEliminar = document.createElement('button');
        btnEliminar.className = 'btn btn-danger btn-sm';
        btnEliminar.textContent = 'X';
        btnEliminar.onclick = () => {
            datosIntercambio.participantes.splice(index, 1);
            guardarEnLocalStorage();
            renderizarParticipantes();
        };

        li.appendChild(btnEliminar);
        lista.appendChild(li);
    });
}

// Botón de Participantes a Exclusiones
document.getElementById('btn-siguiente-exclusiones').addEventListener('click', () => {
    if (datosIntercambio.participantes.length < 3) {
        return alert("Necesitas al menos 3 participantes.");
    }
    mostrarPantalla('pantalla-exclusiones');
    prepararDragAndDrop(); 
});

// --- PANTALLA 4: EXCLUSIONES (API HTML5 DRAG & DROP) ---
function prepararDragAndDrop() {
    const dragContainer = document.getElementById('drag-participantes');
    const dropZone = document.getElementById('drop-exclusiones');
    
    dragContainer.innerHTML = ''; 
    
    // Inyectar el selector y la zona de drop
    let selectorHTML = `
        <label class="form-label fw-bold text-danger">Selecciona quién va a regalar:</label>
        <select id="quien-regala" class="form-select mb-3 border-danger bg-white">`;
    datosIntercambio.participantes.forEach(p => {
        selectorHTML += `<option value="${p}">${p}</option>`;
    });
    selectorHTML += `</select>
                     <p class="text-muted small">Arrastra aquí abajo a quién NO le puede dar:</p>
                     <div id="lista-reglas" class="min-vh-25"></div>`;
    dropZone.innerHTML = selectorHTML;

    // Crear elementos Draggables
    datosIntercambio.participantes.forEach(participante => {
        const div = document.createElement('div');
        // Estilo negro oscuro para los draggables para combinar con el nuevo diseño
        div.className = 'p-3 mb-2 bg-dark text-white rounded text-center shadow-sm drag-item';
        div.textContent = participante;
        div.draggable = true; 
        
        // EVENTO 1: dragstart
        div.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', participante);
            e.target.style.opacity = '0.5';
        });

        div.addEventListener('dragend', (e) => {
            e.target.style.opacity = '1'; 
        });

        dragContainer.appendChild(div);
    });

    // EVENTO 2: dragover
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault(); 
        dropZone.classList.add('bg-light');
    });

    dropZone.addEventListener('dragleave', (e) => {
        dropZone.classList.remove('bg-light');
    });

    // EVENTO 3: drop
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('bg-light');
        
        const nombreArrastrado = e.dataTransfer.getData('text/plain');
        const quienRegala = document.getElementById('quien-regala').value;

        if(quienRegala === nombreArrastrado) return alert("¡No puedes excluirte a ti mismo!");

        const yaExiste = datosIntercambio.exclusiones.some(
            regla => regla.de === quienRegala && regla.para === nombreArrastrado
        );

        if(yaExiste) return alert("Esa exclusión ya existe.");

        datosIntercambio.exclusiones.push({ de: quienRegala, para: nombreArrastrado });
        guardarEnLocalStorage();

        // Mostrar regla visualmente
        const contenedorReglas = document.getElementById('lista-reglas');
        const reglaVisual = document.createElement('div');
        reglaVisual.className = 'alert alert-danger p-2 mb-2 text-sm';
        reglaVisual.innerHTML = `<strong>${quienRegala}</strong> no le regala a <strong>${nombreArrastrado}</strong>`;
        contenedorReglas.appendChild(reglaVisual);
    });
}

// Botón de Exclusiones a Resumen
document.getElementById('btn-siguiente-resumen').addEventListener('click', () => {
    mostrarPantalla('pantalla-resumen');
    generarResumenDesdeStorage();
});

// =================================================================
// 5. RÚBRICA: LEER DE LOCALSTORAGE (10 pts)
// =================================================================
function generarResumenDesdeStorage() {
    // RÚBRICA: "Leer de localstorage (No de datos en memoria RAM)"
    const datosGuardados = JSON.stringify(localStorage.getItem('datosIntercambio'));
    
    if(!datosGuardados) return alert("No hay datos en LocalStorage.");

    // Convertimos el string nuevamente a un objeto manejable
    const datosObj = JSON.parse(localStorage.getItem('datosIntercambio'));
    const contenedor = document.getElementById('contenedor-resumen');
    
    // Imprimimos el resumen
    let htmlResumen = `
        <ul class="list-group list-group-flush mb-3">
            <li class="list-group-item bg-light"><strong>Organizador:</strong> ${datosObj.organizador.nombre}</li>
            <li class="list-group-item bg-light"><strong>Celebración:</strong> ${datosObj.evento.motivo}</li>
            <li class="list-group-item bg-light"><strong>Fecha:</strong> ${datosObj.evento.fecha}</li>
            <li class="list-group-item bg-light"><strong>Presupuesto:</strong> ${datosObj.evento.presupuesto}</li>
            <li class="list-group-item bg-light"><strong>Participantes (${datosObj.participantes.length}):</strong> ${datosObj.participantes.join(', ')}</li>
        </ul>
    `;

    if (datosObj.exclusiones.length > 0) {
        htmlResumen += `<h5 class="fw-bold mt-3">Exclusiones configuradas:</h5><ul>`;
        datosObj.exclusiones.forEach(ex => {
            htmlResumen += `<li>${ex.de} no le regala a ${ex.para}</li>`;
        });
        htmlResumen += `</ul>`;
    } else {
        htmlResumen += `<p class="text-success fw-bold">No hay exclusiones configuradas Puro amor y paz.</p>`;
    }

    contenedor.innerHTML = htmlResumen;
}

// =================================================================
// 6. RÚBRICA: ALGORITMO DE SORTEO CON EXCLUSIONES (16 pts)
// =================================================================
document.getElementById('btn-realizar-sorteo').addEventListener('click', () => {
    // Leemos directo del LocalStorage para asegurar la integridad
    const datos = JSON.parse(localStorage.getItem('datosIntercambio'));
    const resultados = procesarSorteo(datos.participantes, datos.exclusiones);

    if (resultados) {
        mostrarPantalla('pantalla-resultados');
        pintarResultados(resultados);
    }
});

function procesarSorteo(participantes, exclusiones) {
    let intentos = 0;
    let exito = false;
    let asignaciones = [];

    // Intentamos hacer el sorteo hasta 1000 veces si encontramos callejones sin salida
    while (!exito && intentos < 1000) {
        intentos++;
        asignaciones = [];
        let disponibles = [...participantes]; // Copia de los que faltan por recibir
        exito = true;

        for (let i = 0; i < participantes.length; i++) {
            const donante = participantes[i];
            
            // Filtramos a quién le puede dar este donante
            let opcionesValidas = disponibles.filter(receptor => {
                // Regla 1: No se puede dar a sí mismo
                if (receptor === donante) return false;
                
                // Regla 2: Validar exclusiones (Drag and Drop)
                const estaExcluido = exclusiones.some(ex => ex.de === donante && ex.para === receptor);
                return !estaExcluido;
            });

            // Si alguien se queda sin opciones válidas, el sorteo fracasó. Rompemos y volvemos a intentar el While.
            if (opcionesValidas.length === 0) {
                exito = false; 
                break;
            }

            // Elegir un receptor al azar de las opciones válidas
            const indiceAleatorio = Math.floor(Math.random() * opcionesValidas.length);
            const elegido = opcionesValidas[indiceAleatorio];
            
            asignaciones.push({ da: donante, recibe: elegido });

            // Quitar al elegido de la lista de disponibles para que nadie reciba dos regalos
            disponibles = disponibles.filter(d => d !== elegido);
        }
    }

    if (!exito) {
        alert("El sistema no pudo encontrar una combinación válida con tantas exclusiones. Por favor, relaja las reglas.");
        return null;
    }

    return asignaciones;
}

function pintarResultados(resultados) {
    const contenedor = document.getElementById('contenedor-resultados');
    contenedor.innerHTML = '';

    resultados.forEach(par => {
        const div = document.createElement('div');
        div.className = 'col-12 col-md-6 col-lg-4';
        
        // MODIFICADO: Eliminado el icono de regalo bi-gift y la clase text-success
        div.innerHTML = `
            <div class="card h-100 shadow-sm border-0 rounded-4">
                <div class="card-body p-4 text-center">
                    <h5 class="card-title fw-bold text-dark text-gradient-purple mb-3">Resultado:</h5>
                    <p class="card-text fs-5 text-muted">
                        <strong class="text-dark fs-4">${par.da}</strong> <br>
                        le toca regalarle a <br>
                        <span class="fs-3 fw-bold text-gradient">${par.recibe}</span>
                    </p>
                </div>
            </div>
        `;
        contenedor.appendChild(div);
    });
}