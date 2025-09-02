from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from datetime import timedelta
from werkzeug.security import generate_password_hash, check_password_hash
from email_validator import validate_email, EmailNotValidError
from pymongo import MongoClient
from bson import ObjectId
import os
from dotenv import load_dotenv
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# MongoDB Configuration
try:
    MONGO_URI = os.getenv('MONGO_URI', 'mongodb://127.0.0.1:27017/')
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    # Test the connection
    client.server_info()
    db = client['medivault_db']
    users_collection = db['users']
    logger.info("Successfully connected to MongoDB!")
except Exception as e:
    logger.error(f"Error connecting to MongoDB: {e}")
    raise

# JWT Configuration
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'your-secret-key')  # Change this in production
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=1)
jwt = JWTManager(app)

# Helper function to convert MongoDB document to dict
def user_to_dict(user):
    return {
        'id': str(user['_id']),
        'name': user['name'],
        'email': user['email']
    }

# Root route
@app.route('/')
def home():
    return jsonify({
        'message': 'Welcome to Medivault API',
        'status': 'running',
        'endpoints': {
            'register': '/api/register',
            'login': '/api/login',
            'user': '/api/user',
            'add_patient': '/api/patients'
        }
    })

@app.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        logger.info(f"Registration attempt for email: {data.get('email')}")
        
        # Validate required fields
        if not all(k in data for k in ['name', 'email', 'password']):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Validate email format
        try:
            validate_email(data['email'])
        except EmailNotValidError:
            return jsonify({'error': 'Invalid email format'}), 400
        
        # Check if user already exists
        if users_collection.find_one({'email': data['email']}):
            return jsonify({'error': 'Email already registered'}), 400
        
        # Validate password length
        if len(data['password']) < 6:
            return jsonify({'error': 'Password must be at least 6 characters'}), 400
        
        # Create new user
        hashed_password = generate_password_hash(data['password'])
        new_user = {
            'name': data['name'],
            'email': data['email'],
            'password': hashed_password
        }
        
        result = users_collection.insert_one(new_user)
        new_user['_id'] = result.inserted_id
        
        # Generate access token
        access_token = create_access_token(identity=str(new_user['_id']))
        
        logger.info(f"User registered successfully: {data['email']}")
        return jsonify({
            'message': 'User registered successfully',
            'user': user_to_dict(new_user),
            'access_token': access_token
        }), 201
        
    except Exception as e:
        logger.error(f"Registration error: {e}")
        return jsonify({'error': 'Registration failed'}), 500

@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        logger.info(f"Login attempt for email: {data.get('email')}")
        
        # Validate required fields
        if not all(k in data for k in ['email', 'password']):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Find user by email
        user = users_collection.find_one({'email': data['email']})
        
        # Check if user exists and password is correct
        if not user or not check_password_hash(user['password'], data['password']):
            logger.warning(f"Failed login attempt for email: {data['email']}")
            return jsonify({'error': 'Invalid email or password'}), 401
        
        # Generate access token
        access_token = create_access_token(identity=str(user['_id']))
        
        logger.info(f"User logged in successfully: {data['email']}")
        return jsonify({
            'message': 'Login successful',
            'user': user_to_dict(user),
            'access_token': access_token
        }), 200
        
    except Exception as e:
        logger.error(f"Login error: {e}")
        return jsonify({'error': 'Login failed'}), 500

@app.route('/api/user', methods=['GET'])
@jwt_required()
def get_user():
    try:
        user_id = get_jwt_identity()
        user = users_collection.find_one({'_id': ObjectId(user_id)})
        
        if not user:
            logger.warning(f"User not found for ID: {user_id}")
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify(user_to_dict(user)), 200
        
    except Exception as e:
        logger.error(f"Get user error: {e}")
        return jsonify({'error': 'Failed to get user'}), 500

# Register the patients blueprint
from patients import create_patients_blueprint
app.register_blueprint(create_patients_blueprint(db, logger))

if __name__ == '__main__':
    try:
        app.run(debug=True, port=5000, host='0.0.0.0', threaded=True)
    except Exception as e:
        logger.error(f"Server error: {e}") 