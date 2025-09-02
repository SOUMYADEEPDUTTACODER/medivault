import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/api';
import { addPatient as apiAddPatient } from '../api/patients';
import { useAuth } from './AuthContext';

export interface Patient {
  id: string;
  userId: string;
  name: string;
  age: string | number;
  gender: string;
  height?: string | number;
  weight?: string | number;
  address?: string;
  phone?: string;
  email?: string;
  medicalHistory?: string;
  diagnosis?: string;
  lastVisit?: string;
  photo?: string;
  createdAt?: string;
}

interface PatientContextType {
  patients: Patient[];
  getAllPatients: () => Promise<Patient[]>;
  getRecentPatients: () => Promise<Patient[]>;
  getPatientById: (id: string) => Patient | undefined;
  addPatient: (patient: Patient) => Promise<void>;
  updatePatient: (id: string, data: Partial<Patient>) => Promise<void>;
  deletePatient: (id: string) => Promise<void>;
  searchPatients: (query: string, filters?: any) => Patient[];
  reloadPatients: () => Promise<Patient[]>;
}

const PatientContext = createContext<PatientContextType | undefined>(undefined);

export const PatientProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const { user } = useAuth();

  // Load patients from AsyncStorage on mount and when user changes
  useEffect(() => {
    if (user) {
      reloadPatients();
    } else {
      setPatients([]);
    }
  }, [user]);

  const reloadPatients = async (): Promise<Patient[]> => {
    if (!user) return [];
    
    const saved = await AsyncStorage.getItem(`patients_${user.id}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      setPatients(parsed);
      return parsed;
    } else {
      setPatients([]);
      return [];
    }
  };

  const getAllPatients = async (): Promise<Patient[]> => {
    if (!user) return [];
    if (patients.length === 0) {
      return await reloadPatients();
    }
    return patients;
  };

  const getRecentPatients = async (): Promise<Patient[]> => {
    if (!user) return [];
    const all = await getAllPatients();
    return [...all]
      .sort((a, b) =>
        new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()
      )
      .slice(0, 5);
  };

  const getPatientById = (id: string) => patients.find(p => p.id === id);

  const addPatient = async (patient: Patient) => {
    if (!user) return;
    
    const patientWithUser = {
      ...patient,
      userId: user.id,
      createdAt: new Date().toISOString()
    };
    
    const updated = [...patients, patientWithUser];
    setPatients(updated);
    await AsyncStorage.setItem(`patients_${user.id}`, JSON.stringify(updated));
  };

  const updatePatient = async (id: string, data: Partial<Patient>) => {
    if (!user) return;
    
    const updated = patients.map(p => (p.id === id ? { ...p, ...data } : p));
    setPatients(updated);
    await AsyncStorage.setItem(`patients_${user.id}`, JSON.stringify(updated));
  };

  const deletePatient = async (id: string) => {
    if (!user) return;
    
    const updated = patients.filter(p => p.id !== id);
    setPatients(updated);
    await AsyncStorage.setItem(`patients_${user.id}`, JSON.stringify(updated));
  };

  const searchPatients = (query: string, filters = {}) => {
    if (!user) return [];
    
    const lowerQuery = query.toLowerCase();
    return patients.filter((patient) => {
      const matchesQuery =
        patient.name.toLowerCase().includes(lowerQuery) ||
        patient.id.toLowerCase().includes(lowerQuery) ||
        (patient.diagnosis && patient.diagnosis.toLowerCase().includes(lowerQuery));
      if (!matchesQuery) return false;
      for (const [key, value] of Object.entries(filters)) {
        if (value && (patient as any)[key] !== value) {
          return false;
        }
      }
      return true;
    });
  };

  const value: PatientContextType = {
    patients,
    getAllPatients,
    getRecentPatients,
    getPatientById,
    addPatient,
    updatePatient,
    deletePatient,
    searchPatients,
    reloadPatients,
  };

  return <PatientContext.Provider value={value}>{children}</PatientContext.Provider>;
};

export const usePatients = () => {
  const ctx = useContext(PatientContext);
  if (!ctx) throw new Error('usePatients must be used within a PatientProvider');
  return ctx;
};