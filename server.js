const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Ruta del archivo de base de datos
const dbPath = path.join(__dirname, 'database.json');

// Función para leer la base de datos
function readDatabase() {
    try {
        if (fs.existsSync(dbPath)) {
            const data = fs.readFileSync(dbPath, 'utf8');
            return JSON.parse(data);
        }
        return { usuarios: [], citas: [] };
    } catch (error) {
        console.error('Error leyendo base de datos:', error);
        return { usuarios: [], citas: [] };
    }
}

// Función para guardar la base de datos
function saveDatabase(data) {
    try {
        fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error('Error guardando base de datos:', error);
        return false;
    }
}

// ========================================
// RUTAS DE USUARIOS
// ========================================

// GET todos los usuarios
app.get('/api/usuarios', (req, res) => {
    const db = readDatabase();
    res.json(db.usuarios);
});

// POST - Registrar nuevo usuario
app.post('/api/usuarios/registrar', (req, res) => {
    const { nombres, apellidos, cedula, correo, clave, edad, telefono, genero } = req.body;

    // Validaciones
    if (!nombres || !apellidos || !cedula || !correo || !clave) {
        return res.status(400).json({ error: 'Campos requeridos faltantes' });
    }

    if (clave.length < 6) {
        return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const db = readDatabase();

    // Verificar si el email ya existe
    if (db.usuarios.some(u => u.correo === correo)) {
        return res.status(400).json({ error: 'El correo ya está registrado' });
    }

    // Crear nuevo usuario
    const nuevoUsuario = {
        id: Date.now(),
        nombres,
        apellidos,
        cedula,
        correo,
        clave, // En producción, esto debería encriptarse
        edad,
        telefono,
        genero,
        fechaRegistro: new Date().toISOString()
    };

    db.usuarios.push(nuevoUsuario);
    saveDatabase(db);

    res.status(201).json({ 
        mensaje: 'Usuario registrado exitosamente',
        usuario: { id: nuevoUsuario.id, nombres, apellidos, correo }
    });
});

// POST - Login
app.post('/api/usuarios/login', (req, res) => {
    const { correo, clave } = req.body;

    if (!correo || !clave) {
        return res.status(400).json({ error: 'Correo y contraseña requeridos' });
    }

    const db = readDatabase();
    const usuario = db.usuarios.find(u => u.correo === correo);

    if (!usuario) {
        return res.status(401).json({ error: 'El correo no está registrado' });
    }

    if (usuario.clave !== clave) {
        return res.status(401).json({ error: 'Contraseña incorrecta' });
    }

    res.json({
        mensaje: 'Login exitoso',
        usuario: {
            id: usuario.id,
            nombres: usuario.nombres,
            apellidos: usuario.apellidos,
            correo: usuario.correo,
            edad: usuario.edad,
            telefono: usuario.telefono,
            genero: usuario.genero
        }
    });
});

// PUT - Actualizar perfil de usuario
app.put('/api/usuarios/:id', (req, res) => {
    const { id } = req.params;
    const { nombres, apellidos, correo, telefono, edad, genero } = req.body;

    const db = readDatabase();
    const indice = db.usuarios.findIndex(u => u.id === parseInt(id));

    if (indice === -1) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Verificar si el nuevo correo ya existe (en otro usuario)
    if (correo !== db.usuarios[indice].correo && 
        db.usuarios.some(u => u.correo === correo && u.id !== parseInt(id))) {
        return res.status(400).json({ error: 'El correo ya está registrado' });
    }

    // Actualizar usuario
    db.usuarios[indice] = {
        ...db.usuarios[indice],
        nombres,
        apellidos,
        correo,
        telefono,
        edad,
        genero,
        fechaActualizacion: new Date().toISOString()
    };

    saveDatabase(db);

    res.json({ 
        mensaje: 'Perfil actualizado exitosamente',
        usuario: db.usuarios[indice]
    });
});

// ========================================
// RUTAS DE CITAS
// ========================================

// GET todas las citas de un usuario
app.get('/api/citas/:correoUsuario', (req, res) => {
    const { correoUsuario } = req.params;
    const db = readDatabase();
    
    const citas = db.citas.filter(c => c.correoUsuario === correoUsuario);
    res.json(citas);
});

// POST - Agendar nueva cita
app.post('/api/citas/agendar', (req, res) => {
    const { correoUsuario, nombreUsuario, fecha, especialidad, observaciones } = req.body;

    if (!correoUsuario || !fecha) {
        return res.status(400).json({ error: 'Correo y fecha son requeridos' });
    }

    const db = readDatabase();

    // Verificar que el usuario exista
    const usuarioExiste = db.usuarios.some(u => u.correo === correoUsuario);
    if (!usuarioExiste) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Crear nueva cita
    const nuevaCita = {
        id: Date.now(),
        correoUsuario,
        nombreUsuario,
        fecha,
        especialidad: especialidad || 'Consulta General',
        observaciones: observaciones || '',
        estado: 'pendiente',
        fechaRegistro: new Date().toISOString()
    };

    db.citas.push(nuevaCita);
    saveDatabase(db);

    res.status(201).json({ 
        mensaje: 'Cita agendada exitosamente',
        cita: nuevaCita
    });
});

// PUT - Actualizar cita
app.put('/api/citas/:id', (req, res) => {
    const { id } = req.params;
    const { fecha, especialidad, observaciones, estado } = req.body;

    const db = readDatabase();
    const indice = db.citas.findIndex(c => c.id === parseInt(id));

    if (indice === -1) {
        return res.status(404).json({ error: 'Cita no encontrada' });
    }

    db.citas[indice] = {
        ...db.citas[indice],
        fecha: fecha || db.citas[indice].fecha,
        especialidad: especialidad || db.citas[indice].especialidad,
        observaciones: observaciones || db.citas[indice].observaciones,
        estado: estado || db.citas[indice].estado,
        fechaActualizacion: new Date().toISOString()
    };

    saveDatabase(db);

    res.json({ 
        mensaje: 'Cita actualizada exitosamente',
        cita: db.citas[indice]
    });
});

// DELETE - Cancelar cita
app.delete('/api/citas/:id', (req, res) => {
    const { id } = req.params;

    const db = readDatabase();
    const indice = db.citas.findIndex(c => c.id === parseInt(id));

    if (indice === -1) {
        return res.status(404).json({ error: 'Cita no encontrada' });
    }

    const citaEliminada = db.citas.splice(indice, 1);
    saveDatabase(db);

    res.json({ 
        mensaje: 'Cita cancelada exitosamente',
        cita: citaEliminada[0]
    });
});

// GET - Estadísticas
app.get('/api/estadisticas', (req, res) => {
    const db = readDatabase();

    const estadisticas = {
        totalUsuarios: db.usuarios.length,
        totalCitas: db.citas.length,
        citasPendientes: db.citas.filter(c => c.estado === 'pendiente').length,
        citasCompletadas: db.citas.filter(c => c.estado === 'completada').length,
        especialidadesMasPopulares: calcularEspecialidades(db.citas)
    };

    res.json(estadisticas);
});

// Función auxiliar
function calcularEspecialidades(citas) {
    const especialidades = {};
    
    citas.forEach(cita => {
        if (especialidades[cita.especialidad]) {
            especialidades[cita.especialidad]++;
        } else {
            especialidades[cita.especialidad] = 1;
        }
    });

    return especialidades;
}

// Manejo de errores
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Error interno del servidor' });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🏥 Servidor AppoinMed ejecutándose en http://localhost:${PORT}`);
    console.log('Base de datos: database.json');
});
