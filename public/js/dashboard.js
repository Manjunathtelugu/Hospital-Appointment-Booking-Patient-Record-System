// dashboard.js - Common UI logic for all dashboards

document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in
    const role = localStorage.getItem('user_role');
    const name = localStorage.getItem('user_name');

    if (!role && !window.location.href.includes('login.html') && !window.location.href.includes('register.html') && !window.location.href.includes('index.html')) {
        // Redirect to login if sensitive page is accessed without role
        console.warn('No active session. Redirecting to login.');
        // window.location.href = 'login.html';
    }

    // Role-based UI updates
    const roleBadges = document.querySelectorAll('.role-badge');
    roleBadges.forEach(badge => {
        badge.textContent = role || 'Guest';
    });

    // Logout handling
    const logoutLinks = document.querySelectorAll('a[href="login.html"]');
    logoutLinks.forEach(link => {
        link.addEventListener('click', () => {
            localStorage.clear();
            console.log('Session cleared. Logging out.');
        });
    });
});
