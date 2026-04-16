const API_BASE_URL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Verify Authentication
    const userRole = localStorage.getItem('user_role');

    if (userRole !== 'Admin') {
        window.location.href = 'login.html';
        return;
    }

    try {
        // Fetch Admin Stats
        const res = await fetch(`${API_BASE_URL}/admin/stats`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        
        if (res.ok) {
            const stats = await res.json();
            
            // Total Users (Patients + Doctors)
            const totalUsers = stats.totalPatients + stats.totalDoctors + 1; // +1 for Admin
            document.querySelectorAll('.stat-grid .card h3')[0].textContent = totalUsers.toLocaleString();
            
            // Active Doctors
            document.querySelectorAll('.stat-grid .card h3')[1].textContent = stats.totalDoctors;
            
            // Appointments count
            document.querySelectorAll('.stat-grid .card h3')[2].textContent = stats.totalAppointments;
            document.querySelectorAll('.stat-grid .card p.badge-warning, .stat-grid .card p')[5].textContent = 'Total recorded';
        }
    } catch (e) {
        console.error('Failed to load admin stats', e);
    }
});
