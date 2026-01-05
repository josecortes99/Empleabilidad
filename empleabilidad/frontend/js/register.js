document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = e.target.querySelector('button[type="submit"]');
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        ui.showLoading(submitBtn);

        await auth.register(name, email, password);

        ui.showAlert('¡Registro exitoso! Redirigiendo al login...', 'success');

        setTimeout(() => {
            window.location.href = '../index.html';
        }, 2000);

    } catch (error) {
        ui.showError(error);
        ui.hideLoading(submitBtn);
    }
});
