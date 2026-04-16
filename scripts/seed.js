const bcrypt = require('bcryptjs');
const db = require('../config/db');

async function seedAdmin() {
    try {
        const name = 'Admin User';
        const email = 'admin@medicare.com';
        const password = 'admin123';
        const role = 'Admin';

        const hashedPassword = await bcrypt.hash(password, 10);

        // Check if admin already exists
        const [existing] = await db.execute('SELECT * FROM Users WHERE email = ?', [email]);
        if (existing.length > 0) {
            console.log('Admin user already exists.');
            process.exit(0);
        }

        await db.execute(
            'INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, role]
        );

        console.log('Admin user seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
}

seedAdmin();
