// Require admin role
auth.requireRole('administrador');

let allUsers = [];
let allVacancies = [];
let allApplications = [];

// Load all data on page load
window.addEventListener('DOMContentLoaded', async () => {
    await loadStats();
    await loadUsers();
});

// Tab change events
document.querySelectorAll('button[data-bs-toggle="tab"]').forEach(tab => {
    tab.addEventListener('shown.bs.tab', async (e) => {
        if (e.target.id === 'vacancies-tab') {
            await loadVacancies();
        } else if (e.target.id === 'applications-tab') {
            await loadApplications();
        }
    });
});

async function loadStats() {
    try {
        const [usersRes, vacanciesRes, applicationsRes] = await Promise.all([
            api.get('/users'),
            api.get('/vacancies'),
            api.get('/applications'),
        ]);

        document.getElementById('totalUsers').textContent = usersRes.data.length;
        document.getElementById('totalVacancies').textContent = vacanciesRes.data.length;
        document.getElementById('totalApplications').textContent = applicationsRes.data.length;
        document.getElementById('activeVacancies').textContent =
            vacanciesRes.data.filter(v => v.isActive).length;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

async function loadUsers() {
    try {
        const response = await api.get('/users');
        allUsers = response.data;
        renderUsersTable();
    } catch (error) {
        ui.showError(error);
    }
}

function renderUsersTable() {
    const tbody = document.getElementById('usersTableBody');

    if (allUsers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No hay usuarios</td></tr>';
        return;
    }

    tbody.innerHTML = allUsers.map(user => {
        const applicationsCount = user.applications?.length || 0;
        const roleBadge = {
            administrador: 'bg-danger',
            gestor: 'bg-warning',
            coder: 'bg-primary',
        }[user.role] || 'bg-secondary';

        return `
      <tr>
        <td>${user.id}</td>
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td><span class="badge ${roleBadge}">${formatters.role(user.role)}</span></td>
        <td>${applicationsCount}</td>
      </tr>
    `;
    }).join('');
}

async function loadVacancies() {
    try {
        const response = await api.get('/vacancies');
        allVacancies = response.data;
        renderVacanciesTable();
    } catch (error) {
        ui.showError(error);
    }
}

function renderVacanciesTable() {
    const tbody = document.getElementById('vacanciesTableBody');

    if (allVacancies.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No hay vacantes</td></tr>';
        return;
    }

    tbody.innerHTML = allVacancies.map(vacancy => {
        const applicationsCount = vacancy.applications?.length || 0;
        const statusBadge = vacancy.isActive
            ? '<span class="badge bg-success">Activa</span>'
            : '<span class="badge bg-secondary">Inactiva</span>';

        return `
      <tr>
        <td>${vacancy.id}</td>
        <td>${vacancy.title}</td>
        <td>${vacancy.company}</td>
        <td>${vacancy.location}</td>
        <td>
          <span class="badge ${applicationsCount >= vacancy.maxApplicants ? 'bg-danger' : 'bg-info'}">
            ${applicationsCount}/${vacancy.maxApplicants}
          </span>
        </td>
        <td>${statusBadge}</td>
        <td>${formatters.date(vacancy.createdAt)}</td>
        <td>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteVacancy(${vacancy.id})" title="Eliminar">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `;
    }).join('');
}

async function loadApplications() {
    try {
        const response = await api.get('/applications');
        allApplications = response.data;
        renderApplicationsTable();
    } catch (error) {
        ui.showError(error);
    }
}

function renderApplicationsTable() {
    const tbody = document.getElementById('applicationsTableBody');

    if (allApplications.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No hay postulaciones</td></tr>';
        return;
    }

    tbody.innerHTML = allApplications.map(app => `
    <tr>
      <td>${app.id}</td>
      <td>${app.user.name}</td>
      <td>${app.user.email}</td>
      <td>${app.vacancy.title}</td>
      <td>${app.vacancy.company}</td>
      <td>${formatters.date(app.appliedAt)}</td>
      <td>
        <button class="btn btn-sm btn-outline-danger" onclick="deleteApplication(${app.id})" title="Eliminar">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

async function deleteVacancy(vacancyId) {
    if (!confirm('¿Estás seguro de eliminar esta vacante? Esta acción no se puede deshacer.')) return;

    try {
        await api.delete(`/vacancies/${vacancyId}`);
        ui.showAlert('Vacante eliminada exitosamente', 'success');
        await loadVacancies();
        await loadStats();
    } catch (error) {
        ui.showError(error);
    }
}

async function deleteApplication(applicationId) {
    if (!confirm('¿Estás seguro de eliminar esta postulación?')) return;

    try {
        await api.delete(`/applications/${applicationId}`);
        ui.showAlert('Postulación eliminada exitosamente', 'success');
        await loadApplications();
        await loadStats();
    } catch (error) {
        ui.showError(error);
    }
}
