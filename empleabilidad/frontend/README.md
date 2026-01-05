# Frontend - Plataforma de Empleabilidad

Frontend desarrollado con **Bootstrap 5** y **JavaScript Vanilla** para la plataforma de gestión de empleabilidad.

## 🚀 Características

- ✅ **Autenticación completa** (Login/Registro)
- ✅ **Dashboard de Coder**: Ver y postularse a vacantes
- ✅ **Dashboard de Gestor**: Crear/editar vacantes, ver postulaciones
- ✅ **Dashboard de Admin**: Vista completa del sistema
- ✅ **Diseño responsivo** con Bootstrap 5
- ✅ **Interfaz moderna** con gradientes y animaciones
- ✅ **Validaciones en tiempo real**

## 📁 Estructura del Proyecto

```
frontend/
├── index.html              # Login page
├── css/
│   └── styles.css         # Estilos personalizados
├── js/
│   ├── config.js          # Configuración y utilidades
│   ├── login.js           # Lógica de login
│   ├── register.js        # Lógica de registro
│   ├── coder-dashboard.js # Dashboard de Coder
│   ├── gestor-dashboard.js# Dashboard de Gestor
│   └── admin-dashboard.js # Dashboard de Admin
└── pages/
    ├── register.html      # Página de registro
    ├── coder-dashboard.html
    ├── gestor-dashboard.html
    └── admin-dashboard.html
```

## ⚙️ Configuración

### 1. Configurar la API

Edita `frontend/js/config.js` y actualiza:

```javascript
const API_BASE_URL = 'http://localhost:3000';
const API_KEY = 'tu-api-key-aqui'; // Cambiar por tu API key real
```

### 2. Iniciar el Backend

Asegúrate de que el backend esté corriendo:

```bash
cd ..
npm run start:dev
```

### 3. Servir el Frontend

Opción 1 - Live Server (Visual Studio Code):
- Instala la extensión "Live Server"
- Click derecho en `index.html` → "Open with Live Server"

Opción 2 - Python Simple Server:
```bash
cd frontend
python -m http.server 8000
```

Luego abre: `http://localhost:8000`

## 👤 Usuarios de Prueba

### Administrador
- **Email**: admin@empleabilidad.com
- **Password**: Admin123!
- **Permisos**: Acceso total al sistema

### Gestor
- **Email**: gestor@empleabilidad.com
- **Password**: Gestor123!
- **Permisos**: Crear/editar vacantes, ver postulaciones

### Coder
Puedes registrarte como Coder desde la página de registro, o usar cualquier Coder que hayas creado.

## 📋 Funcionalidades por Rol

### 🔹 Coder
- ✅ Registro e inicio de sesión
- ✅ Ver vacantes activas
- ✅ Filtrar vacantes (ubicación, modalidad, búsqueda)
- ✅ Postularse a vacantes (máximo 3)
- ✅ Ver cupo disponible en cada vacante
- ✅ Validaciones automáticas (cupo lleno, límite de 3 aplicaciones)

### 🔹 Gestor
- ✅ Crear nuevas vacantes
- ✅ Editar vacantes existentes
- ✅ Activar/Desactivar vacantes
- ✅ Ver lista de postulaciones
- ✅ Gestionar cupos máximos

### 🔹 Administrador
- ✅ Ver estadísticas del sistema
- ✅ Gestionar todos los usuarios
- ✅ Gestionar todas las vacantes
- ✅ Ver todas las postulaciones
- ✅ Eliminar vacantes y postulaciones

## 🎨 Tecnologías Utilizadas

- **HTML5**
- **CSS3** (con Bootstrap 5.3)
- **JavaScript ES6+** (Vanilla JS)
- **Bootstrap Icons**
- **Fetch API** para peticiones HTTP

## 🔐 Seguridad

- Tokens JWT almacenados en localStorage
- API Key en todas las peticiones
- Validación de roles en cada página
- Protección contra acceso no autorizado

## 📱 Responsivo

El frontend está completamente optimizado para:
- 📱 Móviles
- 📱 Tablets
- 💻 Desktop

## 🎯 Reglas de Negocio Implementadas

1. ✅ Un coder solo puede postularse a vacantes activas
2. ✅ Un coder no puede postularse dos veces a la misma vacante
3. ✅ No se puede postular si el cupo está lleno
4. ✅ Un coder solo puede tener máximo 3 postulaciones activas
5. ✅ Solo Gestor y Admin pueden crear/editar vacantes
6. ✅ Solo Admin puede eliminar recursos

## 🛠️ Desarrollo

Para personalizar la interfaz, edita:
- **Colores**: `frontend/css/styles.css`
- **Configuración**: `frontend/js/config.js`
- **Textos**: Directamente en los archivos HTML

## 📝 Notas

- Asegúrate de ejecutar el seeder del backend antes de usar el frontend
- El frontend asume que CORS está habilitado en el backend
- Todos los formularios tienen validación HTML5 y JavaScript
