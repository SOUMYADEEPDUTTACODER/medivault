// project/api/patients.ts
import { API_BASE_URL } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Patient } from '../context/PatientContext';

export const addPatient = async (
  patientData: Omit<Patient, 'id'>,
  documentFile?: { uri: string; name: string; type: string },
  photoFile?: { uri: string; name: string; type: string }
) => {
  const formData = new FormData();
  Object.entries(patientData).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value as string);
    }
  });

  if (documentFile) {
    formData.append('document', {
      uri: documentFile.uri,
      name: documentFile.name,
      type: documentFile.type,
    } as any);
  }
  if (photoFile) {
    formData.append('photo', {
      uri: photoFile.uri,
      name: photoFile.name,
      type: photoFile.type,
    } as any);
  }

  const token = await AsyncStorage.getItem('@medivault_token');
  const response = await fetch(`${API_BASE_URL}/patients`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      // Do NOT set Content-Type, let fetch set it for FormData!
    },
    body: formData,
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to add patient');
  }
  return data.patient;
};