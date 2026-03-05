// ==========================================
// 1. ESTADO GLOBAL DE LA APLICACIÓN
// ==========================================
// Aquí guardaremos temporalmente los datos antes de pasarlos a LocalStorage
let datosIntercambio = {
    organizador: { nombre: '', participa: true },
    evento: { motivo: '', fecha: '', presupuesto: '' },
    participantes: [],
    exclusiones: []
};

// ==========================================
// 2. NAVEGACIÓN (Simulación de SPA)
// ==========================================
// Esta función oculta todas las secciones y solo muestra la que necesitamos
function mostrarPantalla(idPantalla) {
    const pantallas = document.querySelectorAll('section');
    pantallas.forEach(pantalla => pantalla.classList.add('d-none')); // Oculta todas
    document.getElementById(idPantalla).classList.remove('d-none');  // Muestra la elegida
}

// ==========================================
// 3. EVENTOS DE LOS BOTONES
// ==========================================

// Botón "Comenzar" (Pantalla 1 -> Pantalla 2)
document.getElementById('btn-iniciar').addEventListener('click', () => {
    mostrarPantalla('pantalla-evento');
    
    // CUMPLIENDO LA RÚBRICA: "Proponer fechas cercanas"
    // Sugerimos automáticamente una fecha 14 días en el futuro
    let fechaSugerida = new Date();
    fechaSugerida.setDate(fechaSugerida.getDate() + 14);
    // Formateamos a YYYY-MM-DD para el input type="date"
    document.getElementById('fecha-evento').valueAsDate = fechaSugerida;
});

// Botón "Siguiente" en Datos del Evento (Pantalla 2 -> Pantalla 3)
document.getElementById('btn-siguiente-participantes').addEventListener('click', () => {
    // 1. Capturar los valores de los inputs
    const nombreOrg = document.getElementById('nombre-organizador').value.trim();
    const orgParticipa = document.getElementById('organizador-participa').checked;
    const motivoEv = document.getElementById('tipo-evento').value.trim();
    const fechaEv = document.getElementById('fecha-evento').value;
    const presupuestoEv = document.getElementById('presupuesto').value.trim();

    // 2. Validación básica para que no dejen campos vacíos
    if (!nombreOrg || !motivoEv || !fechaEv || !presupuestoEv) {
        alert("Por favor, llena todos los campos del evento.");
        return; 
    }

    // 3. Guardar en nuestro objeto global
    datosIntercambio.organizador = { nombre: nombreOrg, participa: orgParticipa };
    datosIntercambio.evento = { motivo: motivoEv, fecha: fechaEv, presupuesto: presupuestoEv };

    // CUMPLIENDO LA RÚBRICA: "¿Quién organiza? Indicar si se incluye"
    // Si el organizador participa, lo metemos automáticamente a la lista de participantes
    datosIntercambio.participantes = []; // Reiniciamos por si el usuario retrocede
    if (orgParticipa) {
        datosIntercambio.participantes.push(nombreOrg);
    }

    // 4. GUARDAR EN LOCALSTORAGE (Obligatorio en la rúbrica)
    // Convertimos el objeto a un string de texto (JSON) porque LocalStorage solo acepta strings
    localStorage.setItem('datosIntercambio', JSON.stringify(datosIntercambio));

    // 5. Pasar a la siguiente pantalla
    mostrarPantalla('pantalla-participantes');
    
    // Llamaremos a esta función (que crearemos en el siguiente paso) para mostrar al organizador en la lista
    actualizarVistaParticipantes(); 
});

// Función de apoyo (vacía por ahora, la llenaremos en el paso de Participantes)
function actualizarVistaParticipantes() {
    console.log("Lista actual de participantes: ", datosIntercambio.participantes);
}