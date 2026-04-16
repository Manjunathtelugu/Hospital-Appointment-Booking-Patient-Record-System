const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Register User
router.post('/register', async (req, res) => {
    const { name, email, password, role, age, gender, specialization, department } = req.body;
    
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await db.execute(
            'INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, role]
        );
        const userId = result.insertId;

        if (role === 'Patient') {
            await db.execute(
                'INSERT INTO Patients (patient_id, age, gender) VALUES (?, ?, ?)',
                [userId, age, gender]
            );
        } else if (role === 'Doctor') {
            await db.execute(
                'INSERT INTO Doctors (doctor_id, specialization, department) VALUES (?, ?, ?)',
                [userId, specialization, department]
            );
        }

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Registration failed or email already exists' });
    }
});

// Login User
router.post('/login', async (req, res) => {
    const { email, password, role } = req.body;

    try {
        const [users] = await db.execute('SELECT * FROM Users WHERE email = ? AND role = ?', [email, role]);
        if (users.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, user: { id: user.id, name: user.name, role: user.role } });
    } catch (error) {
        res.status(500).json({ error: 'Login failed' });
    }
});

module.exports = router;
