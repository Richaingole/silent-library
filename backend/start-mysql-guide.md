# How to Start MySQL on Windows

## Option 1: Using Windows Services
1. Press `Win + R` to open Run dialog
2. Type `services.msc` and press Enter
3. Find "MySQL" or "MySQL80" in the list
4. Right-click and select "Start"
5. Wait for it to start (status will change to "Running")

## Option 2: Using Command Prompt (as Administrator)
1. Open Command Prompt as Administrator
2. Run: `net start MySQL80` (or `net start MySQL` if different name)
3. If you don't know the service name, run: `sc query | findstr MySQL`

## Option 3: Using MySQL Command Line
1. Open Command Prompt
2. Navigate to MySQL bin directory (usually `C:\Program Files\MySQL\MySQL Server 8.0\bin`)
3. Run: `mysqld --console`

## Option 4: Using XAMPP/WAMP (if installed)
1. Open XAMPP/WAMP Control Panel
2. Click "Start" next to MySQL

## Verify MySQL is Running
After starting, test the connection:
```bash
cd backend
node test-db-connection.js
```

If it shows ✅, MySQL is running correctly!

## Common Issues
- **Service name might be different**: Look for "MySQL", "MySQL80", "MySQL57", etc. in Services
- **Port 3306 might be in use**: Check if another MySQL instance is running
- **MySQL not installed**: Download and install MySQL from mysql.com


