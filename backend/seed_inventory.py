import pymysql

# Unified cars from cars.js/static_cars
cars_to_seed = [
    {"id": 101, "make": "Tesla", "model": "Model S Plaid", "year": 2024, "price": 14500000, "mileage": 1200, "fuel_type": "Electric", "transmission": "Automatic", "location": "Nairobi, KE", "image_url": "https://images.unsplash.com/photo-1560958089-b8a1929cea89?q=80&w=1200&auto=format&fit=crop", "description": "Beyond the Road. Redefining Future Travel. Flagship Performance Sedan."},
    {"id": 102, "make": "Porsche", "model": "911 GT3 RS", "year": 2023, "price": 32000000, "mileage": 4500, "fuel_type": "Petrol", "transmission": "PDK", "location": "Nairobi, KE", "image_url": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200&auto=format&fit=crop", "description": "Timeless Precision. The Benchmark of Performance. Track-focused precision engine."},
    {"id": 103, "make": "BMW", "model": "M4 Competition", "year": 2024, "price": 15500000, "mileage": 300, "fuel_type": "Petrol", "transmission": "Automatic", "location": "Nairobi, KE", "image_url": "https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=1200&auto=format&fit=crop", "description": "Unleash M Power. Aggression Meets Luxury. Ultimate Driving Machine."},
    {"id": 24, "make": "Toyota", "model": "Fielder", "year": 2015, "price": 1150000, "mileage": 84000, "fuel_type": "Petrol", "transmission": "Automatic", "location": "Nairobi, Kenya", "image_url": "https://images.unsplash.com/photo-1590362891991-f776e747a588?q=80&w=1200&auto=format&fit=crop", "description": "Kenya's Favourite Family Wagon. Reliable. Spacious. Affordable."},
    {"id": 25, "make": "Nissan", "model": "Probox", "year": 2013, "price": 680000, "mileage": 132000, "fuel_type": "Petrol", "transmission": "Manual", "location": "Mombasa, Kenya", "image_url": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=1200&auto=format&fit=crop", "description": "The Hustler's Choice. Tough. Economical. Unstoppable."},
    {"id": 32, "make": "Toyota", "model": "Land Cruiser Prado", "year": 2012, "price": 5500000, "mileage": 98000, "fuel_type": "Diesel", "transmission": "Automatic", "location": "Nairobi, Kenya", "image_url": "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=1200&auto=format&fit=crop", "description": "The Safari King. Built for Kenya's Toughest Terrain."}
]

def seed():
    try:
        db = pymysql.connect(host="localhost", user="root", password="", database="car_marketplace")
        cursor = db.cursor()
        
        print("Seeding premium inventory with fixed IDs and schema...")
        for car in cars_to_seed:
            # Check if exists by fixed ID
            cursor.execute("SELECT id FROM inventory WHERE id = %s", (car['id'],))
            if cursor.fetchone():
                print(f"Skipping ID {car['id']} ({car['make']} {car['model']}) - already exists")
                continue
                
            sql = """INSERT INTO inventory (id, make, model, year, price, mileage, fuel_type, transmission, location, image_url, description, contact_info) 
                     VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)"""
            cursor.execute(sql, (
                car['id'], car['make'], car['model'], car['year'], car['price'], 
                car['mileage'], car['fuel_type'], car['transmission'], 
                car['location'], car['image_url'], car['description'], "+254 700 000 000"
            ))
            
        db.commit()
        print("Seeding complete!")
    except Exception as e:
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed()
