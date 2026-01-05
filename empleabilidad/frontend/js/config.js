const API_BASE_URL = 'http://localhost:3000';
const API_KEY = 'your-api-key-here'; // Cambiar por tu API key real

// Storage helpers
const storage = {
    setToken: (token) => localStorage.setItem('access_token', token),
    getToken: () => localStorage.getItem('access_token'),
    removeToken: () => localStorage.removeItem('access_token'),
    setUser: (user) => localStorage.setItem('user', JSON.stringify(user)),
    getUser: () => JSON.parse(localStorage.getItem('user') || 'null'),
    removeUser: () => localStorage.removeItem('user'),
    clear: () => localStorage.clear(),
};

// API helpers
const api = {
    headers: () => ({
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        ...(storage.getToken() && { Authorization: `Bearer ${storage.getToken()}` }),
    }),

    async request(endpoint, options = {}) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                ...options,
                headers: {
                    ...this.headers(),
                    ...options.headers,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Error en la petición');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    get: (endpoint) => api.request(endpoint),
    post: (endpoint, body) => api.request(endpoint, { method: 'POST', body: JSON.stringify(body) }),
    put: (endpoint, body) => api.request(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
    patch: (endpoint, body) => api.request(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),
    delete: (endpoint) => api.request(endpoint, { method: 'DELETE' }),
};

// Auth helpers
const auth = {
    async login(email, password) {
        const response = await api.post('/auth/login', { email, password });
        storage.setToken(response.data.access_token);
        return response;
    },

    async register(name, email, password) {
        return await api.post('/auth/register', { name, email, password });
    },

    logout() {
        storage.clear();
        window.location.href = '/frontend/index.html';
    },

    isAuthenticated() {
        return !!storage.getToken();
    },

    getUserRole() {
        const token = storage.getToken();
        if (!token) return null;

        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.role;
        } catch (e) {
            return null;
        }
    },

    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = '/frontend/index.html';
        }
    },

    requireRole(...roles) {
        this.requireAuth();
        const userRole = this.getUserRole();
        if (!roles.includes(userRole)) {
            alert('No tienes permisos para acceder a esta página');
            window.location.href = '/frontend/index.html';
        }
    },
};

// UI helpers
const ui = {
    showAlert(message, type = 'success') {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
        alertDiv.innerHTML = `
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

        const container = document.querySelector('.container') || document.body;
        container.insertBefore(alertDiv, container.firstChild);

        setTimeout(() => alertDiv.remove(), 5000);
    },

    showError(error) {
        this.showAlert(error.message || 'Ha ocurrido un error', 'danger');
    },

    showLoading(button) {
        button.disabled = true;
        button.dataset.originalText = button.innerHTML;
        button.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Cargando...';
    },

    hideLoading(button) {
        button.disabled = false;
        button.innerHTML = button.dataset.originalText;
    },
};

// Format helpers
const formatters = {
    currency: (amount) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0,
        }).format(amount);
    },

    date: (dateString) => {
        return new Date(dateString).toLocaleDateString('es-CO', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    },

    modality: (modality) => {
        const modalityMap = {
            remote: 'Remoto',
            hybrid: 'Híbrido',
            onsite: 'Presencial',
        };
        return modalityMap[modality] || modality;
    },

    role: (role) => {
        const roleMap = {
            administrador: 'Administrador',
            gestor: 'Gestor',
            coder: 'Coder',
        };
        return roleMap[role] || role;
    },
};
