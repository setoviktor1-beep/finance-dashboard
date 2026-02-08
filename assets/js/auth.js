// assets/js/auth.js

// Login
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorMsg = document.getElementById('error-msg');
        const btn = e.target.querySelector('button');

        btn.disabled = true;
        btn.innerText = 'Loading...';
        errorMsg.classList.add('hidden');

        const { data, error } = await sb.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            errorMsg.textContent = error.message;
            errorMsg.classList.remove('hidden');
            btn.disabled = false;
            btn.innerText = 'Sign In';
        } else {
            // Redirect handled by onAuthStateChange
        }
    });
}

// Register
const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const fullName = document.getElementById('full_name').value;
        const errorMsg = document.getElementById('error-msg');
        const btn = e.target.querySelector('button');

        btn.disabled = true;
        btn.innerText = 'Creating Account...';
        errorMsg.classList.add('hidden');

        const { data, error } = await sb.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName
                }
            }
        });

        if (error) {
            errorMsg.textContent = error.message;
            errorMsg.classList.remove('hidden');
            btn.disabled = false;
            btn.innerText = 'Create Account';
        } else {
            alert('Registration successful! Please login.');
            window.location.href = 'login.html';
        }
    });
}
