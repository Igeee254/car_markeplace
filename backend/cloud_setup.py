import mysql.connector
import os
import urllib.parse as urlparse

# PASTE YOUR AIVEN SERVICE URI BELOW:
# (Find this on your Aiven Dashboard under 'Connection Information')
AIVEN_URI = "mysql://avnadmin:PASTE_PASSWORD_HERE@mysql-176c4193-amstrongmutethia-edd1.d.aivencloud.com:25286/defaultdb?ssl-mode=REQUIRED"

def setup_cloud_db():
    try:
        print("Connecting to Aiven MySQL (using mysql-connector)...")
        
        # Parse the URI
        url = urlparse.urlparse(AIVEN_URI)
        host = url.hostname
        port = url.port
        user = url.username
        password = url.password
        db_name = url.path[1:]

        print(f"Connecting to {host}:{port}...")
        
        db = mysql.connector.connect(
            host=host,
            user=user,
            password=password,
            port=port,
            database=db_name,
            ssl_disabled=False # REQUIRED FOR AIVEN
        )
        cursor = db.cursor(dictionary=True)
        print("Connected! Creating Tables...")
        
        print("Connected! Creating Tables...")

        # 1. Users
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 2. Inventory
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
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
            )
        """)

        # 3. Transactions
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS transactions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                user_email VARCHAR(100),
                car_id INT,
                amount DECIMAL(15, 2),
                method VARCHAR(50),
                bank_name VARCHAR(100),
                account_number VARCHAR(100),
                receiver_account VARCHAR(100),
                status VARCHAR(20) DEFAULT 'success',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 4. Warranties
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS warranties (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                user_email VARCHAR(100),
                car_id INT,
                car_make VARCHAR(100),
                car_model VARCHAR(100),
                purchase_date DATE,
                expiry_date DATE,
                duration_years INT,
                status VARCHAR(20) DEFAULT 'Active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 5. Seed Showcase Cars
        print("Seeding Showcase Cars...")
        cars = [
            {
                "id": 101, "make": "Tesla", "model": "Model S Plaid", "year": 2024, 
                "price": 12500000.00, "mileage": 0, "fuel_type": "Electric", 
                "description": "Tri-Motor All-Wheel Drive. 1,020 hp. 0-60 mph in 1.99s.",
                "image_url": "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80"
            },
            {
                "id": 102, "make": "Porsche", "model": "911 GT3 RS", "year": 2024, 
                "price": 32000000.00, "mileage": 50, "fuel_type": "Petrol", 
                "description": "Uncompromisingly designed for maximum performance. 525 hp.",
                "image_url": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80"
            },
            {
                "id": 103, "make": "BMW", "model": "M4 Competition", "year": 2023, 
                "price": 14500000.00, "mileage": 1200, "fuel_type": "Petrol", 
                "description": "High-performance M TwinPower Turbo inline 6-cylinder engine. 510 hp.",
                "image_url": "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80"
            }
        ]
        
        insert_query = """
            INSERT INTO inventory 
            (id, make, model, year, price, mileage, fuel_type, description, image_url, status) 
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 'available')
            ON DUPLICATE KEY UPDATE status = 'available'
        """

        for car in cars:
            vals = (
                car["id"], car["make"], car["model"], car["year"], 
                car["price"], car["mileage"], car["fuel_type"], 
                car["description"], car["image_url"]
            )
            cursor.execute(insert_query, vals)
        db.commit()
        print("\nSUCCESS! Your Aiven Cloud Database is fully initialized and seeded.")

    except Exception as err:
        print(f"\nError: {err}")
    finally:
        if 'db' in locals() and db.open:
            db.close()

if __name__ == "__main__":
    setup_cloud_db()
