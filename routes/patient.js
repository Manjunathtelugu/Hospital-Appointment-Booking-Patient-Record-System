const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all doctors
router.get('/doctors', async (req, res) => {
    try {
        const [doctors] = await db.execute(`
            SELECT u.id, u.name, d.specialization, d.department 
            FROM Users u 
            JOIN Doctors d ON u.id = d.doctor_id 
            WHERE u.role = 'Doctor'
        `);
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch doctors' });
    }
});

// Book appointment
router.post('/book', async (req, res) => {
    const { patient_id, doctor_id, date, time } = req.body;
    try {
        await db.execute(
            'INSERT INTO Appointments (patient_id, doctor_id, appointment_date, appointment_time) VALUES (?, ?, ?, ?)',
            [patient_id, doctor_id, date, time]
        );
        res.status(201).json({ message: 'Appointment booked successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to book appointment' });
    }
});

// Get appointment history for a patient
router.get('/appointments/:patientId', async (req, res) => {
    try {
        const [appointments] = await db.execute(`
            SELECT a.*, u.name as doctor_name, d.specialization 
            FROM Appointments a
            JOIN Users u ON a.doctor_id = u.id
            JOIN Doctors d ON a.doctor_id = d.doctor_id
            WHERE a.patient_id = ?
            ORDER BY a.appointment_date DESC
        `, [req.params.patientId]);
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch appointments' });
    }
});

// Get medical records for a patient
router.get('/records/:patientId', async (req, res) => {
    try {
        const [records] = await db.execute(`
            SELECT m.*, u.name as doctor_name 
            FROM MedicalRecords m
            JOIN Users u ON m.doctor_id = u.id
            WHERE m.patient_id = ?
            ORDER BY m.created_at DESC
        `, [req.params.patientId]);
        res.json(records);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch records' });
    }
});

module.exports = router;
