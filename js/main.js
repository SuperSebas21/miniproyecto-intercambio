//Objeto principal donde se uarda la informacion del intercambio, se inicializa con valores vacíos o por defecto
let datosIntercambio = {
    organizador: { nombre: '', participa: true },
    evento: { motivo: '', fecha: '', presupuesto: '' },
    participantes: [],
    exclusiones: [] 
};

//Muestra una pantalla y oculta las demás, se utiliza para navegar entre las diferentes secciones 
// del proceso de configuración del intercambio
function mostrarPantalla(idPantalla) {
    document.querySelectorAll('section').forEach(pantalla => {
        pantalla.classList.add('d-none');
    });
    document.getElementById(idPantalla).classList.remove('d-none');
}

// NUMERO 2
//Guarda la informacion actual en el localstorage del navegador, se convierte el objeto datosIntercambio
// a un string JSON para almacenarlo
function guardarEnLocalStorage() {
    localStorage.setItem('datosIntercambio', JSON.stringify(datosIntercambio));
}

//Boton para iniciar el flujo de la app
document.getElementById('btn-iniciar').addEventListener('click', () => {
    mostrarPantalla('pantalla-evento');
    
    //Aqui se propone una fecha, 14 dias despues de hoy
    let fechaSugerida = new Date();
    fechaSugerida.setDate(fechaSugerida.getDate() + 14);
    document.getElementById('fecha-evento').valueAsDate = fechaSugerida;
});

//Guarda los datos del evento y pasa a la ventana siguiente de participantes, 
// se valida que los campos no esten vacios antes de guardar
document.getElementById('btn-siguiente-participantes').addEventListener('click', () => {
    const nombreOrg = document.getElementById('nombre-organizador').value.trim();
    const orgParticipa = document.getElementById('organizador-participa').checked;
    
    // Si el motivo del evento es "Otro", se toma el valor del campo personalizado, 
    // de lo contrario se toma el valor del select
    let motivoEv = document.getElementById('select-tipo-evento').value;
    if (motivoEv === 'Otro') {
        motivoEv = document.getElementById('tipo-evento-custom').value.trim();
    }
    
    const fechaEv = document.getElementById('fecha-evento').value;
    const presupuestoEv = document.getElementById('presupuesto').value.trim();

    // Validación básica para asegurarse de que los campos esenciales no estén vacíos
    if (!nombreOrg || !motivoEv || !fechaEv || !presupuestoEv) {
        alert("Por favor, llena todos los campos del evento.");
        return; 
    }

    datosIntercambio.organizador = { nombre: nombreOrg, participa: orgParticipa };
    datosIntercambio.evento = { motivo: motivoEv, fecha: fechaEv, presupuesto: presupuestoEv };

    // Si el organizador participa, se agrega automáticamente a la lista de participantes
    datosIntercambio.participantes = []; 
    if (orgParticipa) {
        datosIntercambio.participantes.push(nombreOrg);
    }

    guardarEnLocalStorage();
    renderizarParticipantes();
    mostrarPantalla('pantalla-participantes');
});

//NUMERO 3
// Botón para agregar un nuevo participante, se valida que el nombre no este vacio y que no se repitan 
// los participantes existentes antes de agregarlo a la lista, luego se guarda en localstorage y se renderiza la lista actualizada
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

// Función para renderizar la lista de participantes en la pantalla, se limpia el contenedor 
// y se vuelve a llenar con los datos actuales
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

// Botón para pasar a la pantalla de exclusiones, se valida que haya al menos 3 participantes antes de avanzar
document.getElementById('btn-siguiente-exclusiones').addEventListener('click', () => {
    if (datosIntercambio.participantes.length < 3) {
        return alert("Necesitas al menos 3 participantes.");
    }
    mostrarPantalla('pantalla-exclusiones');
    prepararDragAndDrop(); 
});

//NUMERO 6
// Función para preparar la funcionalidad de Drag and Drop en la pantalla de exclusiones, 
// se inyecta el selector de quién regala y la zona de drop, luego se crean los elementos 
// draggables para cada participante y se configuran los eventos necesarios para el drag and drop
function prepararDragAndDrop() {
    const dragContainer = document.getElementById('drag-participantes');
    const dropZone = document.getElementById('drop-exclusiones');
    
    dragContainer.innerHTML = ''; 
    
    // Selector de quien dara el regalo y zona de drop para las exclusiones, se genera dinámicamente 
    // con los participantes actuales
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

    // Crear elementos draggables para cada participante, se les asigna el evento dragstart para 
    // iniciar el arrastre
    datosIntercambio.participantes.forEach(participante => {
        const div = document.createElement('div');

        div.className = 'p-3 mb-2 bg-dark text-white rounded text-center shadow-sm drag-item';
        div.textContent = participante;
        div.draggable = true; 
        
        // Evento para iniciar el arrastre, se guarda el nombre del participante en el 
        // dataTransfer para luego recuperarlo en el drop
        div.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', participante);
            e.target.style.opacity = '0.5';
        });

        div.addEventListener('dragend', (e) => {
            e.target.style.opacity = '1'; 
        });

        dragContainer.appendChild(div);
    });

    // EVENTO 2: dragover y dragleave para la zona de drop, se previene el comportamiento por defecto
    // para permitir el drop y se agrega una clase para dar feedback visual al usuario
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault(); 
        dropZone.classList.add('bg-light');
    });

    dropZone.addEventListener('dragleave', (e) => {
        dropZone.classList.remove('bg-light');
    });

    //NUMERO 4
    // EVENTO 3: drop, se recupera el nombre del participante arrastrado, se valida que no se 
    // esté intentando excluir a sí mismo, que la exclusión no exista ya, y si todo es válido 
    // se guarda la nueva regla de exclusión en el objeto principal y en localstorage, además de mostrarla visualmente en la pantalla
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

        const contenedorReglas = document.getElementById('lista-reglas');
        const reglaVisual = document.createElement('div');
        reglaVisual.className = 'alert alert-danger p-2 mb-2 text-sm';
        reglaVisual.innerHTML = `<strong>${quienRegala}</strong> no le regala a <strong>${nombreArrastrado}</strong>`;
        contenedorReglas.appendChild(reglaVisual);
    });
}

// Botón para pasar a la pantalla de resumen, se muestra la pantalla de resumen y se genera
document.getElementById('btn-siguiente-resumen').addEventListener('click', () => {
    mostrarPantalla('pantalla-resumen');
    generarResumenDesdeStorage();
});

// Función para generar el resumen del intercambio leyendo directamente del LocalStorage, se 
// valida que existan datos antes de intentar generar el resumen, luego se convierte el string 
// JSON a un objeto y se construye el HTML para mostrar toda la información del intercambio, incluyendo las exclusiones configuradas
function generarResumenDesdeStorage() {
    
    // Leemos directamente del LocalStorage para asegurarnos de que estamos mostrando la información más actualizada y evitar 
    // problemas de sincronización con el objeto en memoria
    const datosGuardados = JSON.stringify(localStorage.getItem('datosIntercambio'));
    
    if(!datosGuardados) return alert("No hay datos en LocalStorage.");

    // Convertimos el string JSON a un objeto para poder acceder a sus propiedades y mostrar la información en la pantalla de resumen
    const datosObj = JSON.parse(localStorage.getItem('datosIntercambio'));
    const contenedor = document.getElementById('contenedor-resumen');
    
    // Construimos el HTML para mostrar la información del intercambio, incluyendo el organizador, motivo, fecha, presupuesto, 
    // participantes y exclusiones configuradas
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

//NUMERO 5
// Botón para realizar el sorteo, se lee la información directamente del LocalStorage para asegurar que se está 
// utilizando la información más actualizada,
document.getElementById('btn-realizar-sorteo').addEventListener('click', () => {
    
    // Leemos directamente del LocalStorage para asegurarnos de que estamos utilizando la información más actualizada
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

    // El algoritmo intenta generar asignaciones válidas hasta un máximo de 1000 intentos para evitar loops 
    // infinitos en casos con muchas exclusiones
    while (!exito && intentos < 1000) {
        intentos++;
        asignaciones = [];
        let disponibles = [...participantes]; // Copia de la lista de participantes para ir eliminando a medida que se asignan regalos
        exito = true;

        for (let i = 0; i < participantes.length; i++) {
            const donante = participantes[i];
            
            // Filtrar las opciones válidas para el donante actual, aplicando las reglas de exclusión
            let opcionesValidas = disponibles.filter(receptor => {

                // Regla 1: No puede regalarse a sí mismo
                if (receptor === donante) return false;
                
                // Regla 2: Verificar si existe una exclusión que impida que el donante regale al receptor
                const estaExcluido = exclusiones.some(ex => ex.de === donante && ex.para === receptor);
                return !estaExcluido;
            });

            // Si no hay opciones válidas para el donante actual, el intento falla y se reinicia el proceso
            if (opcionesValidas.length === 0) {
                exito = false; 
                break;
            }

            // Seleccionar aleatoriamente una opción válida para el donante actual
            const indiceAleatorio = Math.floor(Math.random() * opcionesValidas.length);
            const elegido = opcionesValidas[indiceAleatorio];
            
            asignaciones.push({ da: donante, recibe: elegido });

           // Eliminar al receptor elegido de la lista de disponibles para evitar que otro donante lo elija
            disponibles = disponibles.filter(d => d !== elegido);
        }
    }

    if (!exito) {
        alert("El sistema no pudo encontrar una combinación válida con tantas exclusiones. Por favor, relaja las reglas.");
        return null;
    }

    return asignaciones;
}

// Función para pintar los resultados del sorteo en la pantalla, se recibe un array de objetos con 
// las asignaciones y se genera el HTML para mostrar quién regala a quién, se eliminó el icono de 
// regalo y la clase text-success para un diseño más limpio
function pintarResultados(resultados) {
    const contenedor = document.getElementById('contenedor-resultados');
    contenedor.innerHTML = '';

    resultados.forEach(par => {
        const div = document.createElement('div');
        div.className = 'col-12 col-md-6 col-lg-4';
        
        // Se construye el HTML para mostrar cada asignación, se muestra el nombre del donante y el receptor de manera clara y destacada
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