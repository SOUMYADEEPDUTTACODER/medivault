from flask import Blueprint, request, jsonify, send_from_directory, url_for
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from bson.errors import InvalidId
import os
from werkzeug.utils import secure_filename
from datetime import datetime

UPLOAD_FOLDER = 'uploads'  # or any folder you want
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'pdf', 'doc', 'docx'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def create_patients_blueprint(db, logger):
    patients_bp = Blueprint('patients', __name__)
    patients_collection = db['patients']

    # Add file serving endpoint
    @patients_bp.route('/uploads/<filename>')
    def uploaded_file(filename):
        """Serve uploaded files"""
        return send_from_directory(UPLOAD_FOLDER, filename)

    @patients_bp.route('/api/patients', methods=['GET'])
    @jwt_required()
    def get_patients():
        user_id = get_jwt_identity()
        patients = list(patients_collection.find({'user_id': user_id}))
        for p in patients:
            p['_id'] = str(p['_id'])
            # Convert file paths to URLs for legacy single document field
            if p.get('document'):
                p['document'] = request.host_url.rstrip('/') + '/uploads/' + os.path.basename(p['document'])
            if p.get('photo'):
                p['photo'] = request.host_url.rstrip('/') + '/uploads/' + os.path.basename(p['photo'])
            # Ensure documents array exists
            if 'documents' not in p:
                p['documents'] = []
        return jsonify({'patients': patients}), 200

    @patients_bp.route('/api/patients/<id>', methods=['GET'])
    @jwt_required()
    def get_patient(id):
        user_id = get_jwt_identity()
        try:
            obj_id = ObjectId(id)
        except Exception:
            return jsonify({'error': 'Invalid patient ID'}), 400

        patient = patients_collection.find_one({'_id': obj_id, 'user_id': user_id})
        if not patient:
            return jsonify({'error': 'Patient not found'}), 404
        patient['_id'] = str(patient['_id'])
        # Convert file paths to URLs for legacy single document field
        if patient.get('document'):
            patient['document'] = request.host_url.rstrip('/') + '/uploads/' + os.path.basename(patient['document'])
        if patient.get('photo'):
            patient['photo'] = request.host_url.rstrip('/') + '/uploads/' + os.path.basename(patient['photo'])
        # Ensure documents array exists
        if 'documents' not in patient:
            patient['documents'] = []
        return jsonify({'patient': patient}), 200

    @patients_bp.route('/api/patients', methods=['POST'])
    @jwt_required()
    def add_patient():
        try:
            user_id = get_jwt_identity()
            # For multipart/form-data
            data = request.form.to_dict()
            files = request.files

            required_fields = ['name', 'age', 'gender']
            if not all(field in data and data[field] for field in required_fields):
                return jsonify({'error': 'Missing required patient fields'}), 400

            # Handle medical history (already in data)
            medical_history = data.get('medicalHistory')

            # Handle document upload
            documents = []
            if 'document' in files and allowed_file(files['document'].filename):
                doc_file = files['document']
                filename = secure_filename(doc_file.filename)
                os.makedirs(UPLOAD_FOLDER, exist_ok=True)
                doc_path = os.path.join(UPLOAD_FOLDER, filename)
                doc_file.save(doc_path)
                # Generate public URL for the document
                document_url = request.host_url.rstrip('/') + '/uploads/' + filename
                
                # Add to documents array
                document_info = {
                    'id': str(ObjectId()),
                    'name': filename,
                    'uri': document_url,
                    'type': 'application/pdf' if filename.lower().endswith('.pdf') else 'document',
                    'uploaded_at': str(datetime.now())
                }
                documents.append(document_info)

            # Handle photo upload
            photo_url = None
            if 'photo' in files and allowed_file(files['photo'].filename):
                photo_file = files['photo']
                filename = secure_filename(photo_file.filename)
                os.makedirs(UPLOAD_FOLDER, exist_ok=True)
                photo_path = os.path.join(UPLOAD_FOLDER, filename)
                photo_file.save(photo_path)
                # Generate public URL for the photo
                photo_url = request.host_url.rstrip('/') + '/uploads/' + filename

            patient = {
                'user_id': user_id,
                'name': data['name'],
                'age': data['age'],
                'gender': data['gender'],
                'height': data.get('height'),
                'weight': data.get('weight'),
                'address': data.get('address'),
                'phone': data.get('phone'),
                'email': data.get('email'),
                'medicalHistory': medical_history,
                'documents': documents,
                'photo': photo_url,
            }
            result = patients_collection.insert_one(patient)
            patient['_id'] = str(result.inserted_id)
            return jsonify({'message': 'Patient added successfully', 'patient': patient}), 201

        except Exception as e:
            logger.error(f"Add patient error: {e}")
            return jsonify({'error': 'Failed to add patient'}), 500

    @patients_bp.route('/api/patients/<id>', methods=['PUT'])
    @jwt_required()
    def update_patient(id):
        user_id = get_jwt_identity()
        data = request.get_json()
        result = patients_collection.update_one(
            {'_id': ObjectId(id), 'user_id': user_id},
            {'$set': data}
        )
        if result.matched_count == 0:
            return jsonify({'error': 'Patient not found'}), 404
        return jsonify({'message': 'Patient updated'}), 200

    @patients_bp.route('/api/patients/<id>', methods=['DELETE'])
    @jwt_required()
    def delete_patient(id):
        user_id = get_jwt_identity()
        result = patients_collection.delete_one({'_id': ObjectId(id), 'user_id': user_id})
        if result.deleted_count == 0:
            return jsonify({'error': 'Patient not found'}), 404
        return jsonify({'message': 'Patient deleted'}), 200

    # Add document management endpoints
    @patients_bp.route('/api/patients/<id>/documents', methods=['POST'])
    @jwt_required()
    def add_document(id):
        try:
            user_id = get_jwt_identity()
            
            # Verify patient exists and belongs to user
            try:
                obj_id = ObjectId(id)
            except Exception:
                return jsonify({'error': 'Invalid patient ID'}), 400

            patient = patients_collection.find_one({'_id': obj_id, 'user_id': user_id})
            if not patient:
                return jsonify({'error': 'Patient not found'}), 404

            # Handle document upload
            if 'document' not in request.files:
                return jsonify({'error': 'No document provided'}), 400

            doc_file = request.files['document']
            if doc_file.filename == '':
                return jsonify({'error': 'No document selected'}), 400

            if not allowed_file(doc_file.filename):
                return jsonify({'error': 'File type not allowed'}), 400

            # Save the document
            filename = secure_filename(doc_file.filename)
            os.makedirs(UPLOAD_FOLDER, exist_ok=True)
            doc_path = os.path.join(UPLOAD_FOLDER, filename)
            doc_file.save(doc_path)
            
            # Generate public URL
            document_url = request.host_url.rstrip('/') + '/uploads/' + filename

            # Add document to patient's documents array
            if 'documents' not in patient:
                patient['documents'] = []
            
            document_info = {
                'id': str(ObjectId()),  # Generate a unique ID for the document
                'name': filename,
                'uri': document_url,
                'type': 'application/pdf' if filename.lower().endswith('.pdf') else 'document',
                'uploaded_at': str(datetime.now())
            }
            
            patients_collection.update_one(
                {'_id': obj_id, 'user_id': user_id},
                {'$push': {'documents': document_info}}
            )

            return jsonify({
                'message': 'Document uploaded successfully',
                'document': document_info
            }), 201

        except Exception as e:
            logger.error(f"Add document error: {e}")
            return jsonify({'error': 'Failed to upload document'}), 500

    @patients_bp.route('/api/patients/<id>/documents', methods=['GET'])
    @jwt_required()
    def get_documents(id):
        try:
            user_id = get_jwt_identity()
            
            try:
                obj_id = ObjectId(id)
            except Exception:
                return jsonify({'error': 'Invalid patient ID'}), 400

            patient = patients_collection.find_one({'_id': obj_id, 'user_id': user_id})
            if not patient:
                return jsonify({'error': 'Patient not found'}), 404

            documents = patient.get('documents', [])
            return jsonify({'documents': documents}), 200

        except Exception as e:
            logger.error(f"Get documents error: {e}")
            return jsonify({'error': 'Failed to get documents'}), 500

    return patients_bp
