import pymysql

def fix_database():
    try:
        # Connect to MySQL server (XAMPP default has no password for root)
        db = pymysql.connect(
            host="localhost",
            user="root",
            password="",
            database="car_marketplace"
        )
        cursor = db.cursor()
        
        # Drop existing transactions table to ensure we have the latest schema
        print("Migrating 'transactions' table...")
        cursor.execute("DROP TABLE IF EXISTS transactions")
        
        # Re-create transactions table with ALL columns
        cursor.execute("""
            CREATE TABLE transactions (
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
        
        db.commit()
        print("Database migration successful! All audit columns (Bank Name, Receiver, Timestamp) are now active.")
        
    except Exception as err:
        print(f"Migration Error: {err}")
    finally:
        if 'db' in locals() and db.open:
            cursor.close()
            db.close()

if __name__ == "__main__":
    fix_database()
