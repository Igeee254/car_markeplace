import pymysql
import os
import urllib.parse as urlparse

# PASTE YOUR AIVEN SERVICE URI BELOW:
AIVEN_URI = "mysql://avnadmin:PASTE_PASSWORD_HERE@mysql-176c4193-amstrongmutethia-edd1.d.aivencloud.com:25286/defaultdb?ssl-mode=REQUIRED"

def setup_cloud_db():
    try:
        print("Connecting to Aiven MySQL (using pymysql)...")
        
        url = urlparse.urlparse(AIVEN_URI)
        host = url.hostname
        port = url.port
        user = url.username
        password = url.password
        db_name = url.path[1:]

        print(f"Connecting to {host}:{port}...")
        
        db = pymysql.connect(
            host=host,
            user=user,
            password=password,
            port=port,
            database=db_name,
            charset='utf8mb4',
            cursorclass=pymysql.cursors.DictCursor,
            ssl={'ssl': {}}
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
            {"id": 101, "make": "Tesla", "model": "Model S Plaid", "year": 2024, "price": 12500000.00, "mileage": 0, "fuel_type": "Electric", "description": "Tri-Motor All-Wheel Drive. 1,020 hp. 0-60 mph in 1.99s. The fastest production sedan ever made.", "image_url": "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80"},
            {"id": 102, "make": "Porsche", "model": "911 GT3 RS", "year": 2024, "price": 32000000.00, "mileage": 50, "fuel_type": "Petrol", "description": "Uncompromisingly designed for maximum performance on road and track. 525 hp, 9,000 rpm.", "image_url": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80"},
            {"id": 103, "make": "BMW", "model": "M4 Competition", "year": 2023, "price": 14500000.00, "mileage": 1200, "fuel_type": "Petrol", "description": "High-performance M TwinPower Turbo inline 6-cylinder engine. 510 hp. Iconic M xDrive.", "image_url": "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80"},
            {"id": 104, "make": "Mercedes-Benz", "model": "G63 AMG", "year": 2024, "price": 28000000.00, "mileage": 500, "fuel_type": "Petrol", "description": "The legend. Handcrafted AMG 4.0L V8 biturbo engine. 585 hp. Permanent all-wheel drive.", "image_url": "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&q=80"},
            {"id": 105, "make": "Land Rover", "model": "Range Rover Sport SVR", "year": 2023, "price": 18500000.00, "mileage": 3000, "fuel_type": "Petrol", "description": "Supercharged 5.0L V8. 575 hp. Lightning-fast SUV with unmatched off-road capability.", "image_url": "https://images.unsplash.com/photo-1519245659620-e859806a8d3b?auto=format&fit=crop&q=80"},
            {"id": 106, "make": "Toyota", "model": "Land Cruiser 300 GR Sport", "year": 2024, "price": 16000000.00, "mileage": 0, "fuel_type": "Petrol", "description": "All-new GR Sport with twin-turbo V6. The ultimate off-road luxury SUV for Kenyan terrain.", "image_url": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80"},
            {"id": 107, "make": "Lamborghini", "model": "Urus Performante", "year": 2023, "price": 45000000.00, "mileage": 200, "fuel_type": "Petrol", "description": "The world's first Super Sport Utility Vehicle. 657 hp. 0-100 km/h in 3.3 seconds.", "image_url": "https://images.unsplash.com/photo-1636866791264-7686f42b7b6f?auto=format&fit=crop&q=80"},
            {"id": 108, "make": "Audi", "model": "RS Q8", "year": 2023, "price": 19500000.00, "mileage": 2500, "fuel_type": "Petrol", "description": "4.0 TFSI V8 biturbo. 591 hp. The sport car among SUVs — blistering performance meets everyday comfort.", "image_url": "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&q=80"},
            {"id": 109, "make": "Ferrari", "model": "Roma Spider", "year": 2024, "price": 62000000.00, "mileage": 100, "fuel_type": "Petrol", "description": "The Prancing Horse's most elegant open-top grand tourer. 620 hp V8. Pure Italian passion.", "image_url": "https://images.unsplash.com/photo-1592198084033-aade902d1aae?auto=format&fit=crop&q=80"},
            {"id": 110, "make": "Bentley", "model": "Bentayga EWB", "year": 2024, "price": 55000000.00, "mileage": 0, "fuel_type": "Petrol", "description": "Extended wheelbase ultra-luxury SUV. Hand-crafted interior. The pinnacle of British excess.", "image_url": "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80"},
            {"id": 111, "make": "Toyota", "model": "Prado TX", "year": 2022, "price": 6500000.00, "mileage": 35000, "fuel_type": "Diesel", "description": "The go-anywhere workhorse. 2.8L turbodiesel. Perfect for Kenyan roads and safari adventures.", "image_url": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80"},
            {"id": 112, "make": "Subaru", "model": "Forester XT", "year": 2022, "price": 4200000.00, "mileage": 28000, "fuel_type": "Petrol", "description": "Symmetrical All-Wheel Drive. Turbocharged 2.0L boxer engine. Built for adventure.", "image_url": "https://images.unsplash.com/photo-1625231338186-9ba62f5c0072?auto=format&fit=crop&q=80"},
            {"id": 113, "make": "Mercedes-Benz", "model": "C300 AMG Line", "year": 2023, "price": 9800000.00, "mileage": 8000, "fuel_type": "Petrol", "description": "The new C-Class. Stunning MBUX interior. 258 hp inline-4. The perfect executive sedan.", "image_url": "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&q=80"},
            {"id": 114, "make": "Volkswagen", "model": "Golf GTI Clubsport", "year": 2023, "price": 5800000.00, "mileage": 5000, "fuel_type": "Petrol", "description": "300 hp hot hatch. The benchmark for performance and everyday usability. An automotive icon.", "image_url": "https://images.unsplash.com/photo-1616422285623-13ff0162193c?auto=format&fit=crop&q=80"},
            {"id": 115, "make": "Mazda", "model": "CX-5 Skyactiv-D", "year": 2022, "price": 4800000.00, "mileage": 15000, "fuel_type": "Diesel", "description": "Kodo design philosophy. Premium interior. Award-winning SkyActiv diesel engine. Refined and efficient.", "image_url": "https://images.unsplash.com/photo-1609521263047-f8f205293f24?auto=format&fit=crop&q=80"},
            {"id": 116, "make": "BMW", "model": "X5 xDrive40i", "year": 2023, "price": 15500000.00, "mileage": 4000, "fuel_type": "Petrol", "description": "The definitive luxury SUV. 340 hp inline-6. Panoramic sunroof. Sublime driving dynamics.", "image_url": "https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&q=80"},
            {"id": 117, "make": "Hyundai", "model": "Tucson N Line", "year": 2023, "price": 3900000.00, "mileage": 12000, "fuel_type": "Petrol", "description": "Bold parametric design. 1.6T 180 hp. Sport-tuned suspension. Practical family SUV with character.", "image_url": "https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?auto=format&fit=crop&q=80"},
            {"id": 118, "make": "Nissan", "model": "Patrol Y62", "year": 2022, "price": 11500000.00, "mileage": 22000, "fuel_type": "Petrol", "description": "5.6L V8 mighty off-roader. Seven seats. Air suspension. The King of the Kenyan savannah.", "image_url": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80"},
            {"id": 119, "make": "Audi", "model": "A6 3.0 TDI Quattro", "year": 2022, "price": 8900000.00, "mileage": 18000, "fuel_type": "Diesel", "description": "Matrix LED headlights. Virtual cockpit. Quattro AWD. The complete business executive experience.", "image_url": "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&q=80"},
            {"id": 120, "make": "Toyota", "model": "GR Supra 3.0", "year": 2023, "price": 9200000.00, "mileage": 3000, "fuel_type": "Petrol", "description": "Reborn icon. BMW-sourced 3.0L inline-6, 382 hp. Rear-wheel drive purity. A legend returns.", "image_url": "https://images.unsplash.com/photo-1617814076229-a9c8a0d0c4f8?auto=format&fit=crop&q=80"},
            {"id": 121, "make": "Tesla", "model": "Model 3 Long Range", "year": 2023, "price": 7800000.00, "mileage": 500, "fuel_type": "Electric", "description": "358-mile range. Autopilot standard. Dual motor AWD. The electric sedan that changed everything.", "image_url": "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&q=80"},
            {"id": 122, "make": "Mercedes-Benz", "model": "GLE 450 Coupe", "year": 2023, "price": 17800000.00, "mileage": 6000, "fuel_type": "Petrol", "description": "Dramatic coupe silhouette with SUV capability. 367 hp inline-6. Airmatic air suspension.", "image_url": "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&q=80"},
            {"id": 123, "make": "Honda", "model": "Civic Type R", "year": 2023, "price": 5200000.00, "mileage": 2000, "fuel_type": "Petrol", "description": "330 hp 2.0T. The world's fastest FWD production car around the Nurburgring. Track-bred for the road.", "image_url": "https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?auto=format&fit=crop&q=80"},
            {"id": 124, "make": "McLaren", "model": "720S Spider", "year": 2022, "price": 58000000.00, "mileage": 800, "fuel_type": "Petrol", "description": "720 hp twin-turbo V8. Carbon fibre tub. 0-200 km/h in 7.8 seconds. Open-air supercar bliss.", "image_url": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&q=80"},
            {"id": 125, "make": "Jeep", "model": "Wrangler Rubicon 4xe", "year": 2023, "price": 8500000.00, "mileage": 9000, "fuel_type": "Hybrid", "description": "Plug-in hybrid. 375 hp combined. Dana 44 axles. The most capable Wrangler ever, now electrified.", "image_url": "https://images.unsplash.com/photo-1519245659620-e859806a8d3b?auto=format&fit=crop&q=80"},
        ]
        
        insert_query = """
            INSERT INTO inventory 
            (id, make, model, year, price, mileage, fuel_type, description, image_url, status) 
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 'available')
            ON DUPLICATE KEY UPDATE make=VALUES(make), model=VALUES(model), year=VALUES(year),
            price=VALUES(price), mileage=VALUES(mileage), fuel_type=VALUES(fuel_type),
            description=VALUES(description), image_url=VALUES(image_url), status='available'
        """

        for car in cars:
            vals = (
                car["id"], car["make"], car["model"], car["year"], 
                car["price"], car["mileage"], car["fuel_type"], 
                car["description"], car["image_url"]
            )
            cursor.execute(insert_query, vals)
        db.commit()
        print(f"\nSUCCESS! {len(cars)} cars seeded into your Aiven Cloud Database.")

    except Exception as err:
        print(f"\nError: {err}")
    finally:
        if 'db' in locals() and db.open:
            db.close()

if __name__ == "__main__":
    setup_cloud_db()
