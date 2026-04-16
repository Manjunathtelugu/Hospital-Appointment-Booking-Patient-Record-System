const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get appointments for a doctor
router.get('/appointments/:doctorId', async (req, res) => {
    try {
        const [appointments] = await db.execute(`
            SELECT a.*, u.name as patient_name, p.age, p.gender 
            FROM Appointments a
            JOIN Users u ON a.patient_id = u.id
            JOIN Patients p ON a.patient_id = p.patient_id
            WHERE a.doctor_id = ?
            ORDER BY a.appointment_date ASC, a.appointment_time ASC
        `, [req.params.doctorId]);
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch appointments' });
    }
});

// Add/Update medical record
router.post('/record', async (req, res) => {
    const { patient_id, doctor_id, diagnosis, prescription, notes } = req.body;
    try {
        await db.execute(
            'INSERT INTO MedicalRecords (patient_id, doctor_id, diagnosis, prescription, notes) VALUES (?, ?, ?, ?, ?)',
            [patient_id, doctor_id, diagnosis, prescription, notes]
        );
        res.status(201).json({ message: 'Medical record updated' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update record' });
    }
});

module.exports = router;
