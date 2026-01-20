// ====================================
// APPLICACION APPOINTMED CON JAVASCRIPT
// ====================================

// ====================================
// INICIALIZACIÓN
// ====================================

document.addEventListener('DOMContentLoaded', function() {
    inicializarApp();
});

function inicializarApp() {
    // Verificar si hay usuario autenticado
    const usuarioActual = obtenerUsuarioActual();
    
    if (usuarioActual) {
        // Mostrar interfaz de usuario autenticado
        mostrarInterfazAutenticada(usuarioActual);
        mostrarSeccion('dashboard');
    } else {
        // Mostrar interfaz de login
        mostrarSeccion('inicio');
    }
}

// ====================================
// GESTIÓN DE USUARIO ACTUAL (sessionStorage)
// ====================================

function obtenerUsuarioActual() {
    return JSON.parse(sessionStorage.getItem('usuarioActual'));
}

function guardarUsuarioActual(usuario) {
    sessionStorage.setItem('usuarioActual', JSON.stringify(usuario));
}

function limpiarUsuarioActual() {
    sessionStorage.removeItem('usuarioActual');
}

// ====================================
// REGISTRO DE USUARIO
// ====================================

function registrarUsuario(event) {
    event.preventDefault();
    
    const nombre = document.getElementById('regNombre').value;
    const apellido = document.getElementById('regApellido').value;
    const cedula = document.getElementById('regCedula').value;
    const correo = document.getElementById('regCorreo').value;
    const clave = document.getElementById('regClave').value;
    const edad = document.getElementById('regEdad').value;
    const telefono = document.getElementById('regTelefono').value;
    const genero = document.getElementById('regGenero').value;
    
    const errorDiv = document.getElementById('registroError');
    errorDiv.classList.remove('show');
    errorDiv.textContent = '';
    
    // Validaciones
    if (!nombre || !apellido || !cedula || !correo || !clave) {
        mostrarError(errorDiv, 'Por favor completa todos los campos requeridos');
        return;
    }
    
    if (clave.length < 6) {
        mostrarError(errorDiv, 'La contraseña debe tener al menos 6 caracteres');
        return;
    }
    
    // Obtener usuarios
    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    
    // Verificar si el email ya existe
    if (usuarios.some(u => u.correo === correo)) {
        mostrarError(errorDiv, 'El correo ya está registrado');
        return;
    }
    
    // Crear nuevo usuario
    const nuevoUsuario = {
        id: Date.now(),
        nombres: nombre,
        apellidos: apellido,
        cedula: cedula,
        correo: correo,
        clave: clave, // En producción, sería encriptado
        edad: edad,
        telefono: telefono,
        genero: genero,
        fechaRegistro: new Date().toISOString()
    };
    
    // Guardar en localStorage
    usuarios.push(nuevoUsuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    
    // Crear sesión automática
    guardarUsuarioActual(nuevoUsuario);
    
    // Limpiar formulario
    const formRegistro = document.querySelector('#registro form');
    if (formRegistro) formRegistro.reset();
    
    // Redirigir al dashboard
    mostrarInterfazAutenticada(nuevoUsuario);
    mostrarSeccion('dashboard');
}

// ====================================
// LOGIN DE USUARIO
// ====================================

function loginUsuario(event) {
    event.preventDefault();
    
    const correo = document.getElementById('loginCorreo').value;
    const clave = document.getElementById('loginClave').value;
    const errorDiv = document.getElementById('loginError');
    
    errorDiv.classList.remove('show');
    errorDiv.textContent = '';
    
    // Obtener usuarios
    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    
    // Buscar usuario
    const usuario = usuarios.find(u => u.correo === correo);
    
    if (!usuario) {
        mostrarError(errorDiv, 'El correo no está registrado');
        return;
    }
    
    if (usuario.clave !== clave) {
        mostrarError(errorDiv, 'Contraseña incorrecta');
        return;
    }
    
    // Crear sesión
    guardarUsuarioActual(usuario);
    
    // Limpiar formulario
    const formLogin = document.querySelector('#login form');
    if (formLogin) formLogin.reset();
    
    // Redirigir al dashboard
    mostrarInterfazAutenticada(usuario);
    mostrarSeccion('dashboard');
}

// ====================================
// LOGOUT
// ====================================

function logout() {
    limpiarUsuarioActual();
    mostrarSeccion('inicio');
    ocultarInterfazAutenticada();
}

// ====================================
// INTERFAZ AUTENTICADA
// ====================================

function mostrarInterfazAutenticada(usuario) {
    // Mostrar elementos del menú
    document.getElementById('linkAcceso').classList.add('oculto');
    document.getElementById('linkAgendar').classList.remove('oculto');
    document.getElementById('linkCitas').classList.remove('oculto');
    document.getElementById('linkPerfil').classList.remove('oculto');
    document.getElementById('btnLogout').classList.remove('oculto');
    document.getElementById('dashboard').classList.remove('oculto');
    
    // Llenar datos en dashboard
    document.getElementById('nombreUsuario').textContent = usuario.nombres;
    
    // Llenar datos en formulario de cita
    document.getElementById('citaNombre').value = usuario.nombres + ' ' + usuario.apellidos;
    document.getElementById('citaCorreo').value = usuario.correo;
    
    // Llenar datos en perfil
    document.getElementById('perfilNombre').value = usuario.nombres;
    document.getElementById('perfilApellido').value = usuario.apellidos;
    document.getElementById('perfilCorreo').value = usuario.correo;
    document.getElementById('perfilTelefono').value = usuario.telefono || '';
    document.getElementById('perfilEdad').value = usuario.edad || '';
    document.getElementById('perfilGenero').value = usuario.genero || 'Seleccionar...';
    
    // Cargar próximas citas
    cargarCitasEnDashboard(usuario.correo);
}

function ocultarInterfazAutenticada() {
    document.getElementById('linkAcceso').classList.remove('oculto');
    document.getElementById('linkAgendar').classList.add('oculto');
    document.getElementById('linkCitas').classList.add('oculto');
    document.getElementById('linkPerfil').classList.add('oculto');
    document.getElementById('btnLogout').classList.add('oculto');
    document.getElementById('dashboard').classList.add('oculto');
}

// ====================================
// CAMBIO DE SECCIONES
// ====================================

function mostrarSeccion(id) {
    // Ocultar todas las secciones
    document.querySelectorAll('.seccion').forEach(seccion => {
        seccion.classList.remove('active');
        seccion.classList.add('oculto');
    });
    
    // Mostrar sección solicitada
    const seccion = document.getElementById(id);
    if (seccion) {
        seccion.classList.remove('oculto');
        seccion.classList.add('active');
    }
}

function cambiarTab(tabId) {
    // Ocultar todos los tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Mostrar tab seleccionado
    document.getElementById(tabId).classList.add('active');
    event.target.classList.add('active');
}

// ====================================
// AGENDAR CITA
// ====================================

function agendarCita(event) {
    event.preventDefault();
    
    const usuarioActual = obtenerUsuarioActual();
    if (!usuarioActual) {
        mostrarError(document.getElementById('agendarError'), 'Debes estar autenticado');
        return;
    }
    
    const fecha = document.getElementById('citaFecha').value;
    const especialidad = document.getElementById('citaEspecialidad').value;
    const observaciones = document.getElementById('citaObservaciones').value;
    
    const errorDiv = document.getElementById('agendarError');
    const exitoDiv = document.getElementById('agendarExito');
    
    errorDiv.classList.remove('show');
    exitoDiv.classList.remove('show');
    
    if (!fecha) {
        mostrarError(errorDiv, 'Por favor selecciona una fecha');
        return;
    }
    
    // Crear cita
    const newCita = {
        id: Date.now(),
        correoUsuario: usuarioActual.correo,
        nombreUsuario: usuarioActual.nombres + ' ' + usuarioActual.apellidos,
        fecha: fecha,
        especialidad: especialidad,
        observaciones: observaciones,
        estado: 'pendiente',
        fechaRegistro: new Date().toISOString()
    };
    
    // Guardar cita
    let citas = JSON.parse(localStorage.getItem('citas')) || [];
    citas.push(newCita);
    localStorage.setItem('citas', JSON.stringify(citas));
    
    // Mostrar éxito
    exitoDiv.textContent = '✓ Cita agendada exitosamente para el ' + fecha;
    exitoDiv.classList.add('show');
    
    // Limpiar formulario
    document.getElementById('citaFecha').value = '';
    document.getElementById('citaObservaciones').value = '';
    document.getElementById('citaEspecialidad').value = 'Consulta General';
    
    // Recargar citas
    cargarCitasEnDashboard(usuarioActual.correo);
    
    setTimeout(() => {
        mostrarSeccion('citas');
    }, 2000);
}

// ====================================
// MOSTRAR CITAS
// ====================================

function cargarCitasEnDashboard(correoUsuario) {
    let citas = JSON.parse(localStorage.getItem('citas')) || [];
    
    // Filtrar citas del usuario
    let citasUsuario = citas.filter(c => c.correoUsuario === correoUsuario);
    
    // Separar próximas y completadas
    let hoy = new Date().toISOString().split('T')[0];
    let proximasCitas = citasUsuario.filter(c => c.fecha >= hoy);
    
    // Mostrar en dashboard
    const container = document.getElementById('citasProximas');
    if (proximasCitas.length === 0) {
        container.innerHTML = '<div class="cita-vacia">No tienes citas próximas. <a href="#agendar" onclick="mostrarSeccion(\'agendar\')">¡Agenda una!</a></div>';
    } else {
        container.innerHTML = proximasCitas.slice(0, 3).map(cita => `
            <div class="cita-item">
                <h4>${cita.especialidad}</h4>
                <p>📅 ${cita.fecha}</p>
                <p>📝 ${cita.observaciones || 'Sin observaciones'}</p>
            </div>
        `).join('');
    }
}

function filtrarCitas(estado) {
    const usuarioActual = obtenerUsuarioActual();
    if (!usuarioActual) return;
    
    let citas = JSON.parse(localStorage.getItem('citas')) || [];
    let citasUsuario = citas.filter(c => c.correoUsuario === usuarioActual.correo);
    
    let hoy = new Date().toISOString().split('T')[0];
    
    let citasFiltradas;
    if (estado === 'proximas') {
        citasFiltradas = citasUsuario.filter(c => c.fecha >= hoy);
    } else {
        citasFiltradas = citasUsuario.filter(c => c.fecha < hoy);
    }
    
    const container = document.getElementById('citasList');
    
    if (citasFiltradas.length === 0) {
        container.innerHTML = '<div class="cita-vacia">No tienes citas en esta categoría</div>';
    } else {
        container.innerHTML = citasFiltradas.map(cita => `
            <div class="cita-item">
                <h4>${cita.especialidad}</h4>
                <p>📅 Fecha: ${cita.fecha}</p>
                <p>📝 ${cita.observaciones}</p>
            </div>
        `).join('');
    }
    
    // Cambiar tab activo
    document.querySelectorAll('#citas .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
}

// ====================================
// ACTUALIZAR PERFIL
// ====================================

function actualizarPerfil(event) {
    event.preventDefault();
    
    const usuarioActual = obtenerUsuarioActual();
    if (!usuarioActual) return;
    
    const nombre = document.getElementById('perfilNombre').value;
    const apellido = document.getElementById('perfilApellido').value;
    const correo = document.getElementById('perfilCorreo').value;
    const telefono = document.getElementById('perfilTelefono').value;
    const edad = document.getElementById('perfilEdad').value;
    const genero = document.getElementById('perfilGenero').value;
    
    const errorDiv = document.getElementById('perfilError');
    const exitoDiv = document.getElementById('perfilExito');
    
    errorDiv.classList.remove('show');
    exitoDiv.classList.remove('show');
    
    if (!nombre || !apellido || !correo) {
        mostrarError(errorDiv, 'Por favor completa los campos requeridos');
        return;
    }
    
    // Obtener usuarios
    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    
    // Verificar si el nuevo email ya existe
    if (correo !== usuarioActual.correo && usuarios.some(u => u.correo === correo && u.id !== usuarioActual.id)) {
        mostrarError(errorDiv, 'El correo ya está registrado');
        return;
    }
    
    // Encontrar y actualizar usuario
    const indice = usuarios.findIndex(u => u.id === usuarioActual.id);
    if (indice !== -1) {
        usuarios[indice] = {
            ...usuarios[indice],
            nombres: nombre,
            apellidos: apellido,
            correo: correo,
            telefono: telefono,
            edad: edad,
            genero: genero
        };
        
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
        
        // Actualizar sesión
        const usuarioActualizado = usuarios[indice];
        guardarUsuarioActual(usuarioActualizado);
        
        exitoDiv.textContent = '✓ Perfil actualizado exitosamente';
        exitoDiv.classList.add('show');
    }
}

// ====================================
// UTILIDADES
// ====================================

function mostrarError(elemento, mensaje) {
    elemento.textContent = '❌ ' + mensaje;
    elemento.classList.add('show');
}

function ocultarError(elemento) {
    elemento.classList.remove('show');
}
