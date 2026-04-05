import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

def check_db():
    try:
        conn = pymysql.connect(
            host=os.environ.get('DB_HOST', 'localhost'),
            user=os.environ.get('DB_USER', 'root'),
            password=os.environ.get('DB_PASSWORD', ''),
            database=os.environ.get('DB_NAME', 'car_marketplace'),
            port=int(os.environ.get('DB_PORT', 3306)),
            cursorclass=pymysql.cursors.DictCursor,
            ssl={'ssl': {}}
        )
        with conn.cursor() as cursor:
            cursor.execute("SELECT COUNT(*) as count FROM inventory")
            result = cursor.fetchone()
            print(f"Total cars in inventory: {result['count']}")
            
            cursor.execute("SELECT COUNT(*) as count FROM inventory WHERE status = 'available'")
            result_avail = cursor.fetchone()
            print(f"Available cars in inventory: {result_avail['count']}")
            
            if result_avail['count'] > 0:
                cursor.execute("SELECT id, make, model, status FROM inventory WHERE status = 'available' LIMIT 5")
                cars = cursor.fetchall()
                for car in cars:
                    print(f"ID: {car['id']}, {car['make']} {car['model']}, Status: {car['status']}")
            else:
                print("No available cars found!")
                
    except Exception as e:
        print(f"Error: {e}")
    finally:
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    check_db()
