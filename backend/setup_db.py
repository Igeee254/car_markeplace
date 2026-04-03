import pymysql

def create_database():
    try:
        # Connect to MySQL server (XAMPP default has no password for root)
        db = pymysql.connect(
            host="localhost",
            user="root",
            password=""
        )
        cursor = db.cursor()
        
        # Create database
        cursor.execute("CREATE DATABASE IF NOT EXISTS car_marketplace")
        cursor.execute("USE car_marketplace")
        
        # Create Users table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Create transactions table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS transactions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                car_id INT,
                amount DECIMAL(15, 2),
                method VARCHAR(50),
                bank_name VARCHAR(100),
                masked_account VARCHAR(30),
                receiver_account VARCHAR(100),
                status VARCHAR(20),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        """)
        
        print("Database 'car_marketplace' and 'users' table created successfully!")
        
    except Exception as err:
        print(f"Database Error: {err}")
        print("Make sure you have XAMPP running and both Apache and MySQL modules are started.")
    finally:
        if 'db' in locals() and db.open:
            cursor.close()
            db.close()

if __name__ == "__main__":
    create_database()
