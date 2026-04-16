const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all appointments
router.get('/appointments', async (req, res) => {
    try {
        const [appointments] = await db.execute(`
            SELECT a.*, p.name as patient_name, d.name as doctor_name 
            FROM Appointments a
            JOIN Users p ON a.patient_id = p.id
            JOIN Users d ON a.doctor_id = d.id
            ORDER BY a.created_at DESC
        `);
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch all appointments' });
    }
});

// Get stats for admin dashboard
router.get('/stats', async (req, res) => {
    try {
        const [patients] = await db.execute('SELECT COUNT(*) as count FROM Patients');
        const [doctors] = await db.execute('SELECT COUNT(*) as count FROM Doctors');
        const [appointments] = await db.execute('SELECT COUNT(*) as count FROM Appointments');
        res.json({
            totalPatients: patients[0].count,
            totalDoctors: doctors[0].count,
            totalAppointments: appointments[0].count
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

module.exports = router;
