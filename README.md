# MobileZip

A cross-platform (Web + React Native) app to manage patient records and medical documents with a simple, secure experience. Includes a Flask backend for authentication, patient management, and persistent file storage (PDFs, images, etc.).

## Features
- Patient profiles: name, age, gender, contact, medical history
- Upload and view medical documents (PDFs, images)
- Web: opens PDFs in a new tab; Mobile: in-app PDF viewer
- Photos: take or upload patient images
- JWT-based auth (backend) and MongoDB persistence
- Clean UI with tabs: Overview, Visits, Prescriptions, Documents

## Tech Stack
- Frontend: Expo (React Native, Web), expo-router, TypeScript
- UI/Icons: lucide-react-native
- Storage (local): AsyncStorage (for demo/local flows)
- Mobile PDF: react-native-pdf
- Backend: Flask, Flask-JWT-Extended, Flask-CORS, MongoDB (pymongo)

## Repository Structure
```
MobileZip/
  backend/            # Flask API, file uploads, JWT auth, MongoDB
  project/            # Expo app (web + native)
  venv/               # Python virtual environment (ignored by git)
```

## Prerequisites
- Node.js 18+
- Python 3.9+
- MongoDB (local or cloud). Default: mongodb://127.0.0.1:27017/

## Backend Setup
1. Create and activate venv (Windows PowerShell):
   ```powershell
   cd backend
   python -m venv ..\venv
   ..\venv\Scripts\Activate.ps1
   ```
2. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
3. Create .env in `backend/` (optional overrides):
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/
   JWT_SECRET_KEY=change-me
   ```
4. Run the API:
   ```powershell
   python app.py
   ```
   The API runs at `http://127.0.0.1:5000`.

### File Uploads
- Uploaded files are saved to `backend/uploads/` and served at:
  `http://127.0.0.1:5000/uploads/<filename>`
- Ensure the `uploads/` folder is writable.

## Frontend Setup (Expo)
1. Install deps:
   ```powershell
   cd project
   npm install
   ```
2. Start for Web:
   ```powershell
   npx expo start --web
   ```
3. Start for Mobile (development build required for react-native-pdf):
   ```powershell
   # Android example
   npx expo run:android
   npx expo start --dev-client
   ```

## Environment Config (Frontend)
- API base URL is defined in `project/config/api.ts`. Default:
  ```ts
  export const API_BASE_URL = 'http://127.0.0.1:5000/api';
  ```
- For PDF viewing on web, documents must be reachable via HTTP(S) URLs.

## Common Workflows
- Create patient: App > New Patient. (In backend-enabled flow, the form submits multipart/form-data to `/api/patients`.)
- Upload document to existing patient: Patient Details > Documents tab > Add Document (web file picker). Backend endpoint: `POST /api/patients/:id/documents`.
- View document:
  - Web: opens a new browser tab with the file URL (e.g., `/uploads/filename.pdf`).
  - Mobile: opens in an in-app PDF viewer.

## Notes
- If you previously saved patients/documents using AsyncStorage-only flow, those are local to the device/browser. Backend-uploaded files produce shareable URLs.
- For production, secure JWT secret, configure CORS, and use a persistent uploads volume or object storage (e.g., S3).

## Scripts
- Frontend
  - `npm run dev` (alias configured): start Expo dev server
  - `npx expo start --web`: web dev server
- Backend
  - `python app.py`: run Flask API

## License
This project is provided for demonstration purposes. Adapt licensing as needed for your deployment.
