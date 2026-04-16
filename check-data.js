const db = require('./config/db');

async function checkData() {
    try {
        console.log('--- Checking Database Content ---');

        // 1. Check Users
        const [users] = await db.execute('SELECT id, name, email, role FROM Users');
        console.log('\nUsers found:', users.length);
        console.table(users);

        // 2. Check Appointments (if any)
        const [appointments] = await db.execute('SELECT * FROM Appointments');
        console.log('\nAppointments found:', appointments.length);
        if (appointments.length > 0) console.table(appointments);

        process.exit(0);
    } catch (error) {
        console.error('Error checking data:', error.message);
        process.exit(1);
    }
}

checkData();
