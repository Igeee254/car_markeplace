import pymysql
import os

# 1. PASTE YOUR AIVEN SERVICE URI BELOW:
AIVEN_URI = "mysql://avnadmin:PASSWORD@mysql-176c4193-amstrongmutethia-edd1.d.aivencloud.com:25286/defaultdb?ssl-mode=REQUIRED"

def setup_cloud_db():
    try:
        # Extract connection details from URI (manually or via parse, but let's keep it simple)
        # URI looks like: mysql://user:pass@host:port/dbname?ssl-mode=REQUIRED
        print("Connecting to Aiven MySQL...")
        
        # Aiven Details from your screenshot
        db = pymysql.connect(
            host="mysql-176c4193-amstrongmutethia-edd1.d.aivencloud.com",
            user="avnadmin",
            password="REPLACE_WITH_YOUR_AIVEN_PASSWORD", # <-- PUT YOUR PASSWORD HERE
            port=25286,
            database="defaultdb",
            cursorclass=pymysql.cursors.DictCursor
        )
        cursor = db.cursor()
        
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
            (101, 'Tesla', 'Model S Plaid', 2024, 12500000.00, 0, 'Electric', 'Tri-Motor All-Wheel Drive. 1,020 hp. 0-60 mph in 1.99s.', 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80'),
            (102, 'Porsche', '911 GT3 RS', 2024, 32000000.00, 50, 'Petrol', 'Uncompromisingly designed for maximum performance. 525 hp.', 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80'),
            (103, 'BMW', 'M4 Competition', 2023, 14500000.00, 1200, 'Petrol', 'High-performance M TwinPower Turbo inline 6-cylinder engine. 510 hp.')
        ]
        
        for car in cars:
            cursor.execute("INSERT IGNORE INTO inventory (id, make, model, year, price, mileage, fuel_type, description, image_url) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)", car)

        db.commit()
        print("\nSUCCESS! Your Aiven Cloud Database is fully initialized and seeded. 🏎️💨🏆")

    except Exception as err:
        print(f"\nError: {err}")
    finally:
        if 'db' in locals() and db.open:
            db.close()

if __name__ == "__main__":
    setup_cloud_db()
