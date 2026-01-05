// Require coder role
auth.requireRole('coder');

let allVacancies = [];
let selectedVacancyId = null;
let userApplicationsCount = 0;

// Get user info from token
const token = storage.getToken();
const userId = JSON.parse(atob(token.split('.')[1])).sub;
const userEmail = JSON.parse(atob(token.split('.')[1])).email;

document.getElementById('userName').textContent = userEmail;

// Load vacancies and applications on page load
window.addEventListener('DOMContentLoaded', async () => {
    await Promise.all([loadVacancies(), loadUserApplications()]);
});

async function loadVacancies() {
    try {
        const response = await api.get('/vacancies');
        allVacancies = response.data.filter(v => v.isActive);
        renderVacancies(allVacancies);
    } catch (error) {
        ui.showError(error);
    }
}

async function loadUserApplications() {
    try {
        const response = await api.get('/applications');
        const userApplications = response.data.filter(app => app.user.id === userId);
        userApplicationsCount = userApplications.length;
        updateApplicationStats();
    } catch (error) {
        console.error('Error loading applications:', error);
    }
}

function updateApplicationStats() {
    document.getElementById('applicationsCount').textContent = userApplicationsCount;
    const statsDiv = document.getElementById('applicationStats');

    if (userApplicationsCount >= 3) {
        statsDiv.className = 'alert alert-warning';
        statsDiv.innerHTML = `
      <i class="bi bi-exclamation-triangle-fill me-2"></i>
      Has alcanzado el límite de <strong>3 postulaciones activas</strong>. No puedes aplicar a más vacantes.
    `;
    }
}

function renderVacancies(vacancies) {
    const container = document.getElementById('vacanciesContainer');

    if (vacancies.length === 0) {
        container.innerHTML = `
      <div class="col-12">
        <div class="alert alert-info text-center">
          <i class="bi bi-inbox fs-1"></i>
          <p class="mt-2 mb-0">No se encontraron vacantes disponibles</p>
        </div>
      </div>
    `;
        return;
    }

    container.innerHTML = vacancies.map(vacancy => {
        const applicationsCount = vacancy.applications?.length || 0;
        const isFull = applicationsCount >= vacancy.maxApplicants;
        const technologies = vacancy.technologies?.map(vt => vt.technology.name).join(', ') || 'No especificadas';

        return `
      <div class="col">
        <div class="card vacancy-card shadow-sm h-100">
          <div class="card-header">
            <h5 class="card-title mb-0">${vacancy.title}</h5>
          </div>
          <div class="card-body">
            <p class="card-text text-muted small">${vacancy.description}</p>
            
            <div class="mb-2">
              <span class="badge bg-primary badge-custom">${vacancy.seniority}</span>
              <span class="badge bg-info badge-custom">${formatters.modality(vacancy.modality)}</span>
            </div>
            
            <p class="mb-1"><i class="bi bi-geo-alt"></i> ${vacancy.location}</p>
            <p class="mb-1"><i class="bi bi-building"></i> ${vacancy.company}</p>
            <p class="mb-1"><i class="bi bi-cash-stack"></i> ${vacancy.salaryRange}</p>
            <p class="mb-1"><i class="bi bi-code-slash"></i> ${technologies}</p>
            
            <div class="mt-3">
              <small class="text-muted">
                <i class="bi bi-people"></i> 
                ${applicationsCount}/${vacancy.maxApplicants} postulantes
              </small>
            </div>
          </div>
          <div class="card-footer bg-white">
            ${isFull
                ? '<button class="btn btn-secondary w-100" disabled>Cupo Lleno</button>'
                : userApplicationsCount >= 3
                    ? '<button class="btn btn-warning w-100" disabled>Límite Alcanzado</button>'
                    : `<button class="btn btn-primary w-100" onclick="openApplicationModal(${vacancy.id})">
                    <i class="bi bi-send"></i> Postularme
                   </button>`
            }
          </div>
        </div>
      </div>
    `;
    }).join('');
}

function applyFilters() {
    const searchTerm = document.getElementById('searchTerm').value.toLowerCase();
    const location = document.getElementById('filterLocation').value;
    const modality = document.getElementById('filterModality').value;

    let filtered = allVacancies;

    if (searchTerm) {
        filtered = filtered.filter(v =>
            v.title.toLowerCase().includes(searchTerm) ||
            v.company.toLowerCase().includes(searchTerm)
        );
    }

    if (location) {
        filtered = filtered.filter(v => v.location === location);
    }

    if (modality) {
        filtered = filtered.filter(v => v.modality === modality);
    }

    renderVacancies(filtered);
}

function openApplicationModal(vacancyId) {
    selectedVacancyId = vacancyId;
    const vacancy = allVacancies.find(v => v.id === vacancyId);

    document.getElementById('vacancyDetails').innerHTML = `
    <div class="alert alert-light">
      <h6>${vacancy.title}</h6>
      <p class="mb-0 small">${vacancy.company} - ${vacancy.location}</p>
    </div>
  `;

    const modal = new bootstrap.Modal(document.getElementById('applicationModal'));
    modal.show();
}

async function confirmApplication() {
    const modalElement = document.getElementById('applicationModal');
    const modal = bootstrap.Modal.getInstance(modalElement);

    try {
        await api.post('/applications', {
            userId: userId,
            vacancyId: selectedVacancyId,
        });

        ui.showAlert('¡Postulación exitosa!', 'success');
        modal.hide();

        // Reload data
        await Promise.all([loadVacancies(), loadUserApplications()]);

    } catch (error) {
        ui.showError(error);
    }
}

// Search on enter key
document.getElementById('searchTerm').addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
        applyFilters();
    }
});
