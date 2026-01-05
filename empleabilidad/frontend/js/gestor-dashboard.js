// Require gestor or admin role
auth.requireRole('gestor', 'administrador');

let allVacancies = [];
let allApplications = [];

// Load data on page load
window.addEventListener('DOMContentLoaded', async () => {
    await loadVacancies();
    await loadApplications();
});

// Tab change event
document.querySelectorAll('button[data-bs-toggle="tab"]').forEach(tab => {
    tab.addEventListener('shown.bs.tab', (e) => {
        if (e.target.id === 'applications-tab') {
            loadApplications();
        }
    });
});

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
        tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center text-muted">No hay vacantes registradas</td>
      </tr>
    `;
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
        <td>${formatters.modality(vacancy.modality)}</td>
        <td>
          <span class="badge ${applicationsCount >= vacancy.maxApplicants ? 'bg-danger' : 'bg-info'}">
            ${applicationsCount}/${vacancy.maxApplicants}
          </span>
        </td>
        <td>${statusBadge}</td>
        <td>
          <div class="btn-group btn-group-sm" role="group">
            <button class="btn btn-outline-primary" onclick="editVacancy(${vacancy.id})" title="Editar">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-outline-${vacancy.isActive ? 'warning' : 'success'}" 
                    onclick="toggleVacancyStatus(${vacancy.id})" 
                    title="${vacancy.isActive ? 'Desactivar' : 'Activar'}">
              <i class="bi bi-${vacancy.isActive ? 'pause' : 'play'}-circle"></i>
            </button>
          </div>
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
        tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-muted">No hay postulaciones registradas</td>
      </tr>
    `;
        return;
    }

    tbody.innerHTML = allApplications.map(app => `
    <tr>
      <td>${app.id}</td>
      <td>${app.user.name}</td>
      <td>${app.user.email}</td>
      <td>${app.vacancy.title}</td>
      <td>${formatters.date(app.appliedAt)}</td>
    </tr>
  `).join('');
}

function openVacancyModal(vacancyId = null) {
    document.getElementById('vacancyForm').reset();
    document.getElementById('vacancyId').value = '';
    document.getElementById('modalTitle').textContent = 'Nueva Vacante';

    const modal = new bootstrap.Modal(document.getElementById('vacancyModal'));
    modal.show();
}

function editVacancy(vacancyId) {
    const vacancy = allVacancies.find(v => v.id === vacancyId);
    if (!vacancy) return;

    document.getElementById('vacancyId').value = vacancy.id;
    document.getElementById('title').value = vacancy.title;
    document.getElementById('company').value = vacancy.company;
    document.getElementById('description').value = vacancy.description;
    document.getElementById('seniority').value = vacancy.seniority;
    document.getElementById('location').value = vacancy.location;
    document.getElementById('modality').value = vacancy.modality;
    document.getElementById('salaryRange').value = vacancy.salaryRange;
    document.getElementById('maxApplicants').value = vacancy.maxApplicants;
    document.getElementById('softSkills').value = vacancy.softSkills;
    document.getElementById('modalTitle').textContent = 'Editar Vacante';

    const modal = new bootstrap.Modal(document.getElementById('vacancyModal'));
    modal.show();
}

async function saveVacancy() {
    const form = document.getElementById('vacancyForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const data = {
        title: document.getElementById('title').value,
        company: document.getElementById('company').value,
        description: document.getElementById('description').value,
        seniority: document.getElementById('seniority').value,
        location: document.getElementById('location').value,
        modality: document.getElementById('modality').value,
        salaryRange: document.getElementById('salaryRange').value,
        maxApplicants: parseInt(document.getElementById('maxApplicants').value),
        softSkills: document.getElementById('softSkills').value,
    };

    const vacancyId = document.getElementById('vacancyId').value;

    try {
        if (vacancyId) {
            await api.put(`/vacancies/${vacancyId}`, data);
            ui.showAlert('Vacante actualizada exitosamente', 'success');
        } else {
            await api.post('/vacancies', data);
            ui.showAlert('Vacante creada exitosamente', 'success');
        }

        const modal = bootstrap.Modal.getInstance(document.getElementById('vacancyModal'));
        modal.hide();

        await loadVacancies();
    } catch (error) {
        ui.showError(error);
    }
}

async function toggleVacancyStatus(vacancyId) {
    const vacancy = allVacancies.find(v => v.id === vacancyId);
    const action = vacancy.isActive ? 'desactivar' : 'activar';

    if (!confirm(`¿Estás seguro de ${action} esta vacante?`)) return;

    try {
        await api.patch(`/vacancies/${vacancyId}/status`);
        ui.showAlert(`Vacante ${vacancy.isActive ? 'desactivada' : 'activada'} exitosamente`, 'success');
        await loadVacancies();
    } catch (error) {
        ui.showError(error);
    }
}
