// all-appointments.js - Fetch and display all appointments for admin

document.addEventListener('DOMContentLoaded', () => {
    fetchAppointments();
});

async function fetchAppointments() {
    const tableBody = document.getElementById('appointmentsTableBody');
    if (!tableBody) return;

    try {
        const response = await fetch('http://localhost:5000/api/admin/appointments');
        if (!response.ok) {
            throw new Error('Failed to fetch appointments');
        }

        const appointments = await response.json();
        
        tableBody.innerHTML = ''; // Clear existing content

        if (appointments.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 2rem;">No appointments found.</td>
                </tr>
            `;
            return;
        }

        appointments.forEach(app => {
            const date = new Date(app.appointment_date);
            const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            
            // Format time assuming it's a TIME column like '10:30:00'
            const timeString = app.appointment_time || '';
            let formattedTime = timeString;
            
            if (timeString && timeString.includes(':')) {
                const [hour, minute] = timeString.split(':');
                const h = parseInt(hour, 10);
                const ampm = h >= 12 ? 'PM' : 'AM';
                const h12 = h % 12 || 12;
                formattedTime = `${h12}:${minute} ${ampm}`;
            }

            const dateTimeStr = `${formattedDate}, ${formattedTime}`;

            let statusBadgeClass = 'badge-warning';
            let statusText = app.status || 'Pending';
            
            const lowerStatus = statusText.toLowerCase();
            if (lowerStatus === 'confirmed' || lowerStatus === 'completed') {
                statusBadgeClass = 'badge-success';
            } else if (lowerStatus === 'cancelled' || lowerStatus === 'rejected') {
                statusBadgeClass = 'badge-danger';
                if (!document.querySelector('.badge-danger')) {
                     statusBadgeClass = 'badge'; 
                }
            }
            
            // Format ID for display
            const displayId = `#APP-${1000 + (app.appointment_id || 0)}`;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${displayId}</td>
                <td style="font-weight: 500;">${app.patient_name || 'Unknown'}</td>
                <td>${app.doctor_name || 'Unknown'}</td>
                <td>${dateTimeStr}</td>
                <td><span class="badge ${statusBadgeClass}" style="text-transform: capitalize;">${statusText}</span></td>
                <td>
                    ${lowerStatus === 'pending' ? `<button class="btn btn-outline" style="padding: 0.25rem 0.5rem; font-size: 0.75rem; margin-right: 0.5rem;" onclick="updateStatus(${app.appointment_id}, 'confirmed')">Approve</button>` : ''}
                    <button class="btn btn-outline" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;" onclick="viewDetails(${app.appointment_id})">Details</button>
                </td>
            `;
            tableBody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error fetching appointments:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 2rem; color: red;">Failed to load appointments. Please check your connection.</td>
            </tr>
        `;
    }
}

// Basic placeholder functions for the buttons
function updateStatus(id, newStatus) {
    alert(`Appointment ${id} status update to ${newStatus} functionality to be implemented.`);
}

function viewDetails(id) {
    alert(`View details for appointment ${id} functionality to be implemented.`);
}
