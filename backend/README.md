# Flask Authentication Backend with MongoDB

This is a Flask backend that provides authentication endpoints for the mobile app using MongoDB as the database.

## Prerequisites

1. Install MongoDB Community Edition from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. Make sure MongoDB service is running on your system

## Setup

1. Create a virtual environment:
```bash
python -m venv venv
```

2. Activate the virtual environment:
- Windows:
```bash
venv\Scripts\activate
```
- Unix/MacOS:
```bash
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create a `.env` file in the backend directory with the following content:
```
JWT_SECRET_KEY=your-super-secret-key-change-this-in-production
MONGO_URI=mongodb://localhost:27017/
FLASK_ENV=development
```

5. Run the application:
```bash
python app.py
```

The server will start on `http://localhost:5000`

## API Endpoints

### Register User
- **URL**: `/api/register`
- **Method**: `POST`
- **Body**:
```json
{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
}
```

### Login
- **URL**: `/api/login`
- **Method**: `POST`
- **Body**:
```json
{
    "email": "john@example.com",
    "password": "password123"
}
```

### Get User Profile
- **URL**: `/api/user`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer <access_token>`

## Security Features

- Password hashing using Werkzeug's security functions
- JWT token-based authentication
- Email validation
- CORS enabled for frontend integration
- MongoDB for user storage with secure password handling 