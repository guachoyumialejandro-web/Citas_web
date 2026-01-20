// ========================================
// CONFIGURACIÓN API
// ========================================

const API_URL = 'http://localhost:3000/api';

// ========================================
// FUNCIONES DE USUARIOS
// ========================================

async function registrarUsuarioAPI(datos) {
    try {
        const response = await fetch(`${API_URL}/usuarios/registrar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Error al registrar');
        }

        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
}

async function loginUsuarioAPI(correo, clave) {
    try {
        const response = await fetch(`${API_URL}/usuarios/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, clave })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Error en login');
        }

        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
}

async function obtenerTodosUsuarios() {
    try {
        const response = await fetch(`${API_URL}/usuarios`);
        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
}

async function actualizarPerfilAPI(usuarioId, datos) {
    try {
        const response = await fetch(`${API_URL}/usuarios/${usuarioId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Error al actualizar');
        }

        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
}

// ========================================
// FUNCIONES DE CITAS
// ========================================

async function agendarCitaAPI(datos) {
    try {
        const response = await fetch(`${API_URL}/citas/agendar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Error al agendar');
        }

        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
}

async function obtenerCitasUsuarioAPI(correoUsuario) {
    try {
        const response = await fetch(`${API_URL}/citas/${correoUsuario}`);
        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
}

async function actualizarCitaAPI(citaId, datos) {
    try {
        const response = await fetch(`${API_URL}/citas/${citaId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Error al actualizar');
        }

        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
}

async function cancelarCitaAPI(citaId) {
    try {
        const response = await fetch(`${API_URL}/citas/${citaId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Error al cancelar');
        }

        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
}

async function obtenerEstadisticasAPI() {
    try {
        const response = await fetch(`${API_URL}/estadisticas`);
        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        return null;
    }
}

// ========================================
// EJEMPLO DE USO
// ========================================

/*
// Registrar usuario
async function ejemploRegistro() {
    try {
        const resultado = await registrarUsuarioAPI({
            nombres: 'Juan',
            apellidos: 'Pérez',
            cedula: '1234567890',
            correo: 'juan@email.com',
            clave: 'password123',
            edad: 30,
            telefono: '3001234567',
            genero: 'Masculino'
        });
        console.log('Usuario registrado:', resultado);
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// Login
async function ejemploLogin() {
    try {
        const resultado = await loginUsuarioAPI('juan@email.com', 'password123');
        console.log('Login exitoso:', resultado);
        // Guardar token/información del usuario
        sessionStorage.setItem('usuario', JSON.stringify(resultado.usuario));
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// Agendar cita
async function ejemploAgendarCita() {
    try {
        const resultado = await agendarCitaAPI({
            correoUsuario: 'juan@email.com',
            nombreUsuario: 'Juan Pérez',
            fecha: '2026-02-15',
            especialidad: 'Cardiología',
            observaciones: 'Chequeo de rutina'
        });
        console.log('Cita agendada:', resultado);
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// Obtener citas del usuario
async function ejemploObtenerCitas() {
    try {
        const citas = await obtenerCitasUsuarioAPI('juan@email.com');
        console.log('Citas del usuario:', citas);
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// Obtener estadísticas
async function ejemploEstadisticas() {
    try {
        const stats = await obtenerEstadisticasAPI();
        console.log('Estadísticas:', stats);
    } catch (error) {
        console.error('Error:', error.message);
    }
}
*/
