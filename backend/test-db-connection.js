// Quick script to test database connection
require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
  const {
    DB_HOST,
    DB_USER,
    DB_PASSWORD,
    DB_NAME
  } = process.env;

  console.log('Testing database connection...');
  console.log('Config:', {
    host: DB_HOST,
    user: DB_USER,
    database: DB_NAME,
    password: DB_PASSWORD ? '***' : '(empty)'
  });

  if (!DB_HOST || !DB_USER || !DB_NAME) {
    console.error('❌ Missing required environment variables!');
    console.error('Please create a .env file with:');
    console.error('DB_HOST=localhost');
    console.error('DB_USER=root');
    console.error('DB_PASSWORD=yourpassword');
    console.error('DB_NAME=silent_library');
    process.exit(1);
  }

  try {
    const connection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD || '',
      database: DB_NAME
    });

    console.log('✅ Successfully connected to database!');
    
    // Test a simple query
    const [rows] = await connection.execute('SELECT COUNT(*) as count FROM students');
    console.log(`✅ Database has ${rows[0].count} students`);
    
    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Database connection failed!');
    console.error('Error Code:', error.code || 'UNKNOWN');
    console.error('Error Message:', error.message || error.toString());
    console.error('Full Error:', error);
    
    if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('\n💡 The database "' + DB_NAME + '" does not exist.');
      console.error('   Please run the database.sql file to create it.');
      console.error('   Run: mysql -u root -p < database.sql');
    } else if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
      console.error('\n💡 Cannot connect to MySQL server.');
      console.error('   Make sure MySQL is running on ' + DB_HOST);
      console.error('   Try:');
      console.error('     1. Start MySQL service (Windows: Services, or mysql.exe)');
      console.error('     2. Check if MySQL is on port 3306');
      console.error('     3. Verify DB_HOST in .env file');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR' || error.message.includes('Access denied')) {
      console.error('\n💡 Access denied. Check your DB_USER and DB_PASSWORD in .env file.');
      console.error('   Try connecting manually: mysql -u root -p');
    } else if (error.message.includes('ENOTFOUND')) {
      console.error('\n💡 Host not found. Check DB_HOST in .env file.');
    } else {
      console.error('\n💡 Unknown error. Check:');
      console.error('   1. MySQL is installed and running');
      console.error('   2. .env file has correct credentials');
      console.error('   3. Database "' + DB_NAME + '" exists (run database.sql)');
    }
    
    process.exit(1);
  }
}

testConnection();
