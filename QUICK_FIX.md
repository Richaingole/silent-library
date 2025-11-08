# 🔧 Quick Fix for "Unable to process login" Error

## The Problem
MySQL server is **NOT RUNNING**. That's why you're getting the login error.

## Solution: Start MySQL Server

### Step 1: Start MySQL Service

**Option A: Using Windows Services (Easiest)**
1. Press `Windows Key + R`
2. Type `services.msc` and press Enter
3. Find **"MySQL80"** or **"MySQL"** in the list
4. Right-click → **Start**
5. Wait until Status shows "Running"

**Option B: Using Command Prompt (As Administrator)**
1. Right-click on Start Menu → "Windows PowerShell (Admin)" or "Command Prompt (Admin)"
2. Run: `net start MySQL80`
   - If that doesn't work, try: `net start MySQL`
   - Or: `net start MySQL57`

**Option C: If using XAMPP/WAMP**
- Open XAMPP/WAMP Control Panel
- Click "Start" next to MySQL

### Step 2: Test Database Connection

After starting MySQL, test it:
```bash
cd backend
node test-db-connection.js
```

If you see ✅ **Success**, you're good to go!

### Step 3: Create the Database (If Not Done Yet)

If you see "database doesn't exist" error:
1. Open MySQL Command Line or MySQL Workbench
2. Run the `database.sql` file:
   ```bash
   mysql -u root -p < database.sql
   ```
   (Leave password blank if you don't have one set)

### Step 4: Update .env File Password (If Needed)

If your MySQL root user has a password:
1. Open `backend/.env`
2. Change `DB_PASSWORD=` to `DB_PASSWORD=your_actual_password`

If no password (default):
- Leave it as `DB_PASSWORD=` (empty)

### Step 5: Restart Backend Server

1. Stop the current server (Ctrl+C in terminal)
2. Start it again:
   ```bash
   cd backend
   npm start
   ```

### Step 6: Try Login Again

1. Refresh your browser
2. Try logging in with:
   - **Email**: `student1@example.com`
   - **Password**: `password123`

---

## Still Having Issues?

### Check MySQL Service Name
Run this in PowerShell (Admin):
```powershell
Get-Service | Where-Object {$_.DisplayName -like "*MySQL*"}
```

This shows all MySQL services. Use the exact name to start it.

### Check if MySQL is Installed
- Look for MySQL in Start Menu
- Or check: `C:\Program Files\MySQL\`

### Common Error Messages
- **ECONNREFUSED** = MySQL not running → Start MySQL service
- **ER_BAD_DB_ERROR** = Database doesn't exist → Run database.sql
- **ER_ACCESS_DENIED** = Wrong password → Update .env file

---

## Success! ✅

Once MySQL is running and the database is created, the login should work perfectly!


