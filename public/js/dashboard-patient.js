const API_BASE_URL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Verify Authentication
    const userId = localStorage.getItem('user_id');
    const userRole = localStorage.getItem('user_role');
    const userName = localStorage.getItem('user_name');

    if (!userId || userRole !== 'Patient') {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('userName').textContent = userName || 'Patient';

    try {
        // 2. Fetch Appointments
        const res = await fetch(`${API_BASE_URL}/patient/appointments/${userId}`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        
        if (res.ok) {
            const appointments = await res.json();
            renderAppointments(appointments);
            updateStats(appointments);
        }
    } catch (e) {
        console.error('Failed to load appointments', e);
    }

    function renderAppointments(appointments) {
        const tbody = document.querySelector('table tbody');
        tbody.innerHTML = ''; // Clear hardcoded data

        if (appointments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No appointments found.</td></tr>';
            return;
        }

        appointments.forEach(apt => {
            const statusClass = apt.status === 'Completed' ? 'badge-success' : 
                                apt.status === 'Pending' ? 'badge-warning' : 'badge-danger';

            const formattedDate = new Date(apt.appointment_date).toLocaleDateString('en-US', {
                month: 'short', day: '2-digit', year: 'numeric'
            });

            // Extract time components like "09:00:00" natively returned by MySQL
            let displayTime = apt.appointment_time;
            if (displayTime) {
                // If the string contains seconds eg "09:00:00", we can slice it
                const [h, m] = displayTime.split(':');
                const p = parseInt(h) >= 12 ? 'PM' : 'AM';
                displayTime = `${parseInt(h) % 12 || 12}:${m} ${p}`;
            }

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="font-weight: 500;">Dr. ${apt.doctor_name || 'N/A'}</td>
                <td>${apt.specialization || 'General'}</td>
                <td>${formattedDate}</td>
                <td>${displayTime}</td>
                <td><span class="badge ${statusClass}">${apt.status}</span></td>
                <td>
                    <button class="btn btn-outline" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;">
                        ${apt.status === 'Completed' ? 'Report' : 'Cancel'}
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    function updateStats(appointments) {
        // Update Total Consultations
        const completed = appointments.filter(a => a.status === 'Completed').length;
        const totalConsultsEl = document.querySelectorAll('.stat-grid .card h3')[1];
        if (totalConsultsEl) totalConsultsEl.textContent = completed;

        // Update Next Appointment
        const pending = appointments.filter(a => a.status === 'Pending')
            .sort((a,b) => new Date(a.appointment_date) - new Date(b.appointment_date));
        
        const nextApptEl = document.querySelectorAll('.stat-grid .card h3')[0];
        const nextApptSubTitle = document.querySelectorAll('.stat-grid .card p')[1]; // Card description
        
        if (pending.length > 0) {
            const next = pending[0];
            const d = new Date(next.appointment_date);
            const [h, m] = next.appointment_time.split(':');
            const p = parseInt(h) >= 12 ? 'PM' : 'AM';
            nextApptEl.textContent = `${d.toLocaleDateString('en-US', {month: 'short', day: 'numeric'})}, ${parseInt(h) % 12 || 12}:${m} ${p}`;
            nextApptSubTitle.textContent = `${next.specialization || 'Medical'} - Dr. ${next.doctor_name}`;
        } else {
            nextApptEl.textContent = 'None Scheduled';
            nextApptSubTitle.textContent = 'Book an appointment today';
        }
    }
});
