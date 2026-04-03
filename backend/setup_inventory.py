import pymysql

def create_inventory_table():
    try:
        db = pymysql.connect(
            host="localhost",
            user="root",
            password="",
            database="car_marketplace"
        )
        cursor = db.cursor()
        
        print("Creating 'inventory' table...")
        
        # Create inventory table for user-listed cars
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS inventory (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                make VARCHAR(100),
                model VARCHAR(100),
                year INT,
                price DECIMAL(15, 2),
                mileage INT,
                fuel_type VARCHAR(50),
                description TEXT,
                contact_info VARCHAR(255),
                image_url VARCHAR(255) DEFAULT 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80',
                status VARCHAR(20) DEFAULT 'available',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        """)
        
        db.commit()
        print("Inventory table ready!")
        
    except Exception as err:
        print(f"Database Error: {err}")
    finally:
        if 'db' in locals() and db.open:
            cursor.close()
            db.close()

if __name__ == "__main__":
    create_inventory_table()
