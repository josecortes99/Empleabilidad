document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = e.target.querySelector('button[type="submit"]');
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        ui.showLoading(submitBtn);

        const response = await auth.login(email, password);

        ui.showAlert('¡Inicio de sesión exitoso!', 'success');

        // Redirect based on role
        setTimeout(() => {
            const role = auth.getUserRole();

            if (role === 'administrador') {
                window.location.href = './pages/admin-dashboard.html';
            } else if (role === 'gestor') {
                window.location.href = './pages/gestor-dashboard.html';
            } else {
                window.location.href = './pages/coder-dashboard.html';
            }
        }, 1000);

    } catch (error) {
        ui.showError(error);
        ui.hideLoading(submitBtn);
    }
});
