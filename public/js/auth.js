// auth.js - Frontend Authentication Logic

const API_BASE_URL = 'http://localhost:5000/api'; // Anticipated backend URL

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const role = document.getElementById('role').value;

            console.log('Attempting login:', { email, role });

            try {
                const response = await fetch(`${API_BASE_URL}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password, role })
                });

                const data = await response.json();

                if (response.ok) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user_role', data.user.role);
                    localStorage.setItem('user_name', data.user.name);
                    localStorage.setItem('user_id', data.user.id);

                    alert(`Logged in as ${data.user.role}! Redirecting to dashboard...`);
                    window.location.href = `dashboard-${data.user.role.toLowerCase()}.html`;
                } else {
                    alert(data.error || 'Login failed. Please check your credentials.');
                }
            } catch (error) {
                console.error('Login error:', error);
                alert('Login failed. Please ensure the server is running.');
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const role = document.getElementById('role').value;
            const userData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                password: document.getElementById('password').value,
                role: role
            };

            if (role === 'Patient') {
                userData.age = document.getElementById('age').value;
                userData.gender = document.getElementById('gender').value;
            } else if (role === 'Doctor') {
                userData.specialization = document.getElementById('specialization').value;
                userData.department = document.getElementById('department').value;
            }

            console.log('Attempting registration:', userData);

            try {
                const response = await fetch(`${API_BASE_URL}/auth/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(userData)
                });

                const data = await response.json();

                if (response.ok) {
                    alert('Account created successfully! Please login.');
                    window.location.href = 'login.html';
                } else {
                    alert(data.error || 'Registration failed.');
                }
            } catch (error) {
                console.error('Registration error:', error);
                alert('Registration failed. Please ensure the server is running.');
            }
        });
    }
});
