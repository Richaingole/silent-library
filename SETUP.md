# Silent Library System - Setup Guide

## Common Login Issue: "Unable to process login"

This error usually means the database connection is failing. Follow these steps:

## Step 1: Create .env file

1. Go to the `backend` folder
2. Copy `env.example` to `.env`:
   ```bash
   cd backend
   copy env.example .env
   ```
   (On Linux/Mac: `cp env.example .env`)

3. Open `.env` and update with your MySQL credentials:
   ```
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_actual_mysql_password
   DB_NAME=silent_library
   ```

## Step 2: Set up MySQL Database

1. Make sure MySQL is installed and running
2. Open MySQL command line or MySQL Workbench
3. Run the `database.sql` file to create the database and tables:
   ```bash
   mysql -u root -p < database.sql
   ```
   
   Or in MySQL Workbench, open `database.sql` and execute it.

## Step 3: Test Database Connection

Run the test script:
```bash
cd backend
node test-db-connection.js
```

If it shows ✅, your database is connected correctly!

## Step 4: Start the Server

```bash
cd backend
npm install
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

## Step 5: Test Login

1. Open `frontend/index.html` in your browser
2. Try logging in with:
   - **Student**: `student1@example.com` / `password123`
   - **Admin**: `admin@example.com` / `admin123`

## Troubleshooting

### Error: "Database configuration is incomplete"
- Make sure you created the `.env` file in the `backend` folder
- Check that all required variables are set (DB_HOST, DB_USER, DB_NAME)

### Error: "ER_BAD_DB_ERROR" or "Unknown database"
- Run the `database.sql` file to create the database

### Error: "ECONNREFUSED"
- Make sure MySQL server is running
- Check that DB_HOST is correct (usually `localhost`)

### Error: "ER_ACCESS_DENIED_ERROR"
- Check your MySQL username and password in `.env`
- Try connecting to MySQL manually to verify credentials

### Still having issues?
Check the server console for detailed error messages. The improved error handling will now show the actual error details.


