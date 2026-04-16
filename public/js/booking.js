const API_BASE_URL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Verify user is logged in
    const userId = localStorage.getItem('user_id');
    const userRole = localStorage.getItem('user_role');
    const token = localStorage.getItem('token');

    if (!userId || userRole !== 'Patient') {
        alert('You must be logged in as a Patient to book an appointment.');
        window.location.href = 'login.html';
        return;
    }

    const doctorSelect = document.getElementById('doctor');
    const departmentSelect = document.getElementById('department');
    let allDoctors = [];

    // 2. Fetch Doctors dynamically
    try {
        const res = await fetch(`${API_BASE_URL}/patient/doctors`);
        if (res.ok) {
            allDoctors = await res.json();
            populateDoctors(allDoctors);
        }
    } catch (e) {
        console.error('Failed to fetch doctors', e);
    }

    // Filter doctors when department changes
    departmentSelect.addEventListener('change', () => {
        const selectedDept = departmentSelect.value;
        if (!selectedDept) {
            populateDoctors(allDoctors);
        } else {
            const filtered = allDoctors.filter(doc => doc.department === selectedDept);
            populateDoctors(filtered);
        }
    });

    function populateDoctors(doctorsArray) {
        // Clear old options
        doctorSelect.innerHTML = '<option value="">Choose a specialist</option>';
        doctorsArray.forEach(doc => {
            const opt = document.createElement('option');
            opt.value = doc.id;
            opt.textContent = `Dr. ${doc.name} (${doc.specialization})`;
            doctorSelect.appendChild(opt);
        });
    }

    // 3. Handle Form Submission
    const bookingForm = document.getElementById('bookingForm');
    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const doctorId = doctorSelect.value;
        const date = document.getElementById('date').value;
        const time = document.getElementById('time').value;

        if (!doctorId || !date || !time) return;

        try {
            const res = await fetch(`${API_BASE_URL}/patient/book`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    patient_id: userId,
                    doctor_id: doctorId,
                    date: date,
                    time: time
                })
            });

            const data = await res.json();

            if (res.ok) {
                alert('Appointment requested! You will receive a confirmation soon.');
                window.location.href = 'dashboard-patient.html';
            } else {
                alert(data.error || 'Failed to book appointment.');
            }
        } catch (error) {
            console.error('Booking error:', error);
            alert('Booking failed. Please ensure the server is running.');
        }
    });
});
