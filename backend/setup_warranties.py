import pymysql

def create_warranties_table():
    try:
        db = pymysql.connect(
            host="localhost",
            user="root",
            password="",
            database="car_marketplace"
        )
        cursor = db.cursor()
        
        print("Creating 'warranties' table...")
        
        # Create warranties table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS warranties (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                car_id INT,
                transaction_id INT,
                start_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                end_date DATETIME,
                benefits TEXT,
                status VARCHAR(20) DEFAULT 'active',
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        """)
        
        db.commit()
        print("Warranties table ready!")
        
    except Exception as err:
        print(f"Database Error: {err}")
    finally:
        if 'db' in locals() and db.open:
            cursor.close()
            db.close()

if __name__ == "__main__":
    create_warranties_table()
