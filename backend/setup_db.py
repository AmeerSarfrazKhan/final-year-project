import mysql.connector

try:
    # 1. Connect to MySQL Server (Root with no password)
    print("Connecting to MySQL...")
    mydb = mysql.connector.connect(
        host="localhost",
        user="root",
        password="" 
    )
    cursor = mydb.cursor()

    # 2. Create the Database
    cursor.execute("CREATE DATABASE IF NOT EXISTS resume_xtract_db1")
    print("✅ Database 'resume_xtract_db1' created successfully!")

except mysql.connector.Error as err:
    print(f"❌ Error: {err}")
    print("Make sure XAMPP or MySQL Server is running!")