from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import pymysql
import time
from functools import wraps
import os
from datetime import datetime, timedelta
import requests
from dotenv import load_dotenv

load_dotenv() # Load from .env if present

app = Flask(__name__)

# Enable CORS explicitly for your Vercel domain
cors_origins = [
    "https://car-markeplace.vercel.app",
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:4173",
    "http://localhost:5000"
]
CORS(app, origins=cors_origins)

# In-memory store to track IPs to prevent double-calling/spam (Security)
request_history = {}

def secure_rate_limit(seconds):
    def decorator(f):
        @wraps(f)
        def wrapped(*args, **kwargs):
            ip = request.remote_addr
            now = time.time()
            
            # If IP made a request less than X seconds ago, reject it
            if ip in request_history and now - request_history[ip] < seconds:
                return jsonify({"success": False, "message": "Too many requests. Please wait a moment."}), 429
                
            request_history[ip] = now
            return f(*args, **kwargs)
        return wrapped
    return decorator

def get_db_connection():
    # Use environment variables for cloud, fallback to localhost/root for XAMPP
    try:
        return pymysql.connect(
            host=os.environ.get('DB_HOST', 'localhost'),
            user=os.environ.get('DB_USER', 'root'),
            password=os.environ.get('DB_PASSWORD', ''),
            database=os.environ.get('DB_NAME', 'car_marketplace'),
            port=int(os.environ.get('DB_PORT', 3306)),
            cursorclass=pymysql.cursors.DictCursor,
            ssl={'ssl': {}} # Aiven expects an SSL dictionary
        )
    except Exception as e:
        print(f"CRITICAL: DB Connection Failed: {e}")
        raise e

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "car_marketplace_backend"})

@app.route('/api/signup', methods=['POST'])
@secure_rate_limit(3) # Require 3 seconds between signup calls
def signup():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')

    if not name or not email or not password:
        return jsonify({"success": False, "message": "All fields are required"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Check if user already exists
        cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
        if cursor.fetchone():
            return jsonify({"success": False, "message": "Email already registered"}), 409

        hashed_password = generate_password_hash(password)
        cursor.execute(
            "INSERT INTO users (name, email, password) VALUES (%s, %s, %s)",
            (name, email, hashed_password)
        )
        conn.commit()
        return jsonify({"success": True, "message": "User registered successfully!"}), 201
    except Exception as err:
        return jsonify({"success": False, "message": str(err)}), 500
    finally:
        if 'conn' in locals() and conn.open:
            cursor.close()
            conn.close()

@app.route('/api/login', methods=['POST'])
@secure_rate_limit(2) # Require 2 seconds between login calls
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"success": False, "message": "Email and password are required"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
        user = cursor.fetchone()

        if user and check_password_hash(user['password'], password):
            # Login successful
            return jsonify({
                "success": True, 
                "message": "Login successful",
                "user": {
                    "id": user['id'],
                    "name": user['name'],
                    "email": user['email']
                }
            }), 200
        else:
            return jsonify({"success": False, "message": "Invalid email or password"}), 401
    except Exception as err:
        return jsonify({"success": False, "message": str(err)}), 500
    finally:
        if 'conn' in locals() and conn.open:
            cursor.close()
            conn.close()

@app.route('/api/transaction', methods=['POST'])
@secure_rate_limit(3)
def create_transaction():
    data = request.json
    user_id = data.get('user_id', 1)
    user_email = data.get('user_email', 'guest@automarket.com')
    car_id = data.get('car_id')
    amount = data.get('amount')
    method = data.get('method', 'bank')
    bank_name = data.get('bank_name', 'Card Payment')
    raw_account = data.get('account_number', '')
    receiver_account = data.get('receiver_account', 'AutoMarket Main Registry')

    if not all([car_id, amount]):
        return jsonify({"error": "Missing transaction details"}), 400

    # DATA MASKING LOGIC
    # Masking everything except the last 4 characters
    masked_account = "****"
    if len(raw_account) > 4:
        masked_account = "*" * (len(raw_account) - 4) + raw_account[-4:]
    else:
        masked_account = "****"

    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
    # 1. RECORD TRANSACTION WITH EMAIL
            sql_trans = "INSERT INTO transactions (user_id, user_email, car_id, amount, method, bank_name, masked_account, receiver_account, status) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)"
            cursor.execute(sql_trans, (user_id, user_email, car_id, amount, method, bank_name, masked_account, receiver_account, "Success"))
            transaction_id = cursor.lastrowid

            # 2. AUTOMATICALLY CREATE WARRANTY
            # Calculate duration: 5 years for premium cars (> 10M), 3 years for others
            years = 5 if float(amount) >= 10000000 else 3
            end_date = (datetime.now() + timedelta(days=years*365)).strftime('%Y-%m-%d')
            service_due_date = (datetime.now() + timedelta(days=180)).strftime('%Y-%m-%d') # 6 months
            
            benefits = "Free Oil Changes, Full Brake Inspection, Tire Rotation, Battery Diagnostic, 24/7 Roadside Assistance"
            insurance_company = "AutoMarket Premium Insurance"
            insurance_policy = f"AM-POL-{transaction_id}"

            sql_warranty = """
                INSERT INTO warranties (user_id, user_email, car_id, transaction_id, end_date, benefits, status, insurance_company, insurance_policy_no, service_due_date) 
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """
            cursor.execute(sql_warranty, (user_id, user_email, car_id, transaction_id, end_date, benefits, 'active', insurance_company, insurance_policy, service_due_date))

            # 3. MARK CAR AS SOLD
            cursor.execute("UPDATE inventory SET status = 'sold' WHERE id = %s", (car_id,))

            conn.commit()
            return jsonify({
                "success": True,
                "message": "Transaction recorded, Car marked as SOLD, and Warranty activated!",
                "transaction_id": transaction_id,
                "warranty_period": f"{years} Years"
            }), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

@app.route('/api/verify-payment', methods=['POST'])
@secure_rate_limit(2)
def verify_payment():
    data = request.json
    invoice_id = data.get('invoice_id')
    user_id = data.get('user_id', 1)
    user_email = data.get('user_email')
    car_id = data.get('car_id')
    amount = data.get('amount')

    if not invoice_id:
        return jsonify({"success": False, "message": "Invoice ID is required"}), 400

    # INTASEND VERIFICATION (Sandbox vs Live)
    is_live = os.environ.get('INTASEND_LIVE', 'false').lower() == 'true'
    api_url = f"https://{'payment' if is_live else 'sandbox'}.intasend.com/api/v1/payment/status/"
    token = os.environ.get('INTASEND_SECRET_KEY')

    if not token:
        # Fallback for demo purposes if no key provided yet
        print("WARNING: INTASEND_SECRET_KEY not found in .env")
        return jsonify({"success": False, "message": "Server configuration error: Missing Secret Key"}), 500

    try:
        # Check status with IntaSend
        response = requests.post(api_url, json={"invoice_id": invoice_id}, headers={
            "Authorization": f"Bearer {token}"
        })
        res_data = response.json()

        # If payment is successful, record it
        if res_data.get('invoice', {}).get('state') == 'COMPLETE':
            # Record in our DB
            conn = get_db_connection()
            with conn.cursor() as cursor:
                # 1. Record Transaction
                sql_trans = "INSERT INTO transactions (user_id, user_email, car_id, amount, method, bank_name, masked_account, receiver_account, status) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)"
                cursor.execute(sql_trans, (user_id, user_email, car_id, amount, "card", "IntaSend Inline", invoice_id, "AutoMarket Settlement", "Success"))
                transaction_id = cursor.lastrowid

                # 2. Add Warranty
                years = 5 if float(amount) >= 10000000 else 3
                end_date = (datetime.now() + timedelta(days=years*365)).strftime('%Y-%m-%d')
                service_due_date = (datetime.now() + timedelta(days=180)).strftime('%Y-%m-%d')
                benefits = "Free Oil Changes, Full Brake Inspection, 24/7 Roadside Assistance"
                insurance_company = "AutoMarket Premium Insurance"
                insurance_policy = f"AM-POL-{invoice_id}"

                sql_warranty = """
                    INSERT INTO warranties (user_id, user_email, car_id, transaction_id, end_date, benefits, status, insurance_company, insurance_policy_no, service_due_date) 
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """
                cursor.execute(sql_warranty, (user_id, user_email, car_id, transaction_id, end_date, benefits, 'active', insurance_company, insurance_policy, service_due_date))

                # 3. MARK CAR AS SOLD
                cursor.execute("UPDATE inventory SET status = 'sold' WHERE id = %s", (car_id,))

                conn.commit()
                return jsonify({
                    "success": True, 
                    "message": "Payment verified, Car marked as SOLD, and Warranty activated!",
                    "transaction_id": transaction_id
                }), 200
        else:
            return jsonify({"success": False, "message": "Payment not completed or failed.", "status": res_data.get('invoice', {}).get('state')}), 400

    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

@app.route('/api/has-warranties', methods=['GET'])
def check_has_warranties():
    email = request.args.get('email')
    if not email:
        return jsonify({"hasWarranties": False}), 200
    
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            cursor.execute("SELECT COUNT(*) as count FROM warranties WHERE user_email = %s", (email,))
            result = cursor.fetchone()
            return jsonify({"hasWarranties": result['count'] > 0}), 200
    except Exception:
        return jsonify({"hasWarranties": False}), 200
    finally:
        if 'conn' in locals():
            conn.close()

@app.route('/api/my-warranties', methods=['GET'])
def get_my_warranties():
    user_id = request.args.get('user_id')
    user_email = request.args.get('email') # Check by email primarily
    
    if not user_id and not user_email:
        return jsonify({"success": False, "message": "User identifier required"}), 400

    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            # Join with inventory to get car details
            if user_email:
                sql = """
                    SELECT w.*, i.make, i.model, i.image_url 
                    FROM warranties w 
                    LEFT JOIN inventory i ON w.car_id = i.id 
                    WHERE w.user_email = %s 
                    ORDER BY w.start_date DESC
                """
                cursor.execute(sql, (user_email,))
            else:
                sql = """
                    SELECT w.*, i.make, i.model, i.image_url 
                    FROM warranties w 
                    LEFT JOIN inventory i ON w.car_id = i.id 
                    WHERE w.user_id = %s 
                    ORDER BY w.start_date DESC
                """
                cursor.execute(sql, (user_id,))
                
            warranties = cursor.fetchall()
            return jsonify({"success": True, "warranties": warranties}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

@app.route('/api/list-car', methods=['POST'])
@secure_rate_limit(5)
def list_car():
    data = request.json
    user_id = data.get('user_id')
    make = data.get('make')
    model = data.get('model')
    year = data.get('year')
    price = data.get('price')
    mileage = data.get('mileage')
    fuel_type = data.get('fuel_type')
    transmission = data.get('transmission', 'Automatic')
    location = data.get('location', 'Nairobi, Kenya')
    description = data.get('description')
    contact_info = data.get('contact_info')
    image_url = data.get('image_url', 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80')

    if not all([user_id, make, model, year, price, contact_info]):
        return jsonify({"success": False, "message": "Missing required vehicle or contact details"}), 400

    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            sql = """INSERT INTO inventory (user_id, make, model, year, price, mileage, fuel_type, transmission, location, description, contact_info, image_url) 
                     VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)"""
            cursor.execute(sql, (user_id, make, model, year, price, mileage, fuel_type, transmission, location, description, contact_info, image_url))
            conn.commit()
            return jsonify({"success": True, "message": "Vehicle listed successfully!"}), 201
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

@app.route('/api/inventory', methods=['GET'])
def get_inventory():
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            # Fetch all available cars (both seeded and user-submitted)
            cursor.execute("SELECT * FROM inventory WHERE status = 'available' ORDER BY created_at DESC")
            db_cars = cursor.fetchall()
            print(f"Inventory Request from {request.remote_addr}: found {len(db_cars)} available cars.")
            return jsonify({"success": True, "cars": db_cars}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

@app.route('/api/car/<int:car_id>', methods=['GET'])
def get_car_details(car_id):
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM inventory WHERE id = %s", (car_id,))
            car = cursor.fetchone()
            if car:
                return jsonify({"success": True, "car": car}), 200
            else:
                return jsonify({"success": False, "message": "Car not found"}), 404
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

if __name__ == '__main__':
    # Listen on all network interfaces to allow mobile access
    app.run(debug=True, host='0.0.0.0', port=5000)
