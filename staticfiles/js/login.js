document.addEventListener('DOMContentLoaded', function () {
    const Url = document.location.href+'/';
    function togglePassword(id) {
        const passwordField = document.getElementById(id);
        const icon = document.getElementById(`toggle-${id}`);
        if (passwordField.type === "password") {
            passwordField.type = "text";
            icon.classList.remove("fa-eye");
            icon.classList.add("fa-eye-slash");
        } else {
            passwordField.type = "password";
            icon.classList.remove("fa-eye-slash");
            icon.classList.add("fa-eye");
        }
    }

    // Добавление обработчиков событий для иконок
    document.getElementById('toggle-password-login').addEventListener('click', function() {
        togglePassword('login-password');
    });
z
});