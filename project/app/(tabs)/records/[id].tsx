import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image, Platform, Linking, Pressable, FlatList } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, CreditCard as Edit, Trash2, Plus, CirclePlus as PlusCircle } from 'lucide-react-native';
import { usePatients } from '@/context/PatientContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import PDFViewer from '@/components/PDFViewer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '@/config/api';

// Add types for patient, visit, prescription, document
interface Visit {
  date: string;
  notes: string;
}
interface Prescription {
  medication: string;
  dosage: string;
  notes: string;
}
interface DocumentFile {
  id?: string;
  name: string;
  uri: string;
  type?: string;
  uploaded_at?: string;
}
interface Patient {
  id: string;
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
  userId: string;
  documents?: DocumentFile[];
}

export default function PatientDetailsScreen() {
  const router = useRouter();
  const { id: idParam } = useLocalSearchParams();
  const id = Array.isArray(idParam) ? idParam[0] : idParam as string;
  const { getPatientById, reloadPatients, deletePatient } = usePatients();
  const { user } = useAuth();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [photo, setPhoto] = useState<string | null>(null);
  const [pdfViewerVisible, setPdfViewerVisible] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<DocumentFile | null>(null);

  useEffect(() => {
    if (id && user) {
      const fetchPatient = async () => {
        setLoading(true);
        setError(null);
        await reloadPatients();
        let patientData = getPatientById(id);
        
        // Check if patient exists and belongs to current user
        if (!patientData || patientData.userId !== user.id) {
          setError('Patient not found');
          setPatient(null);
          setLoading(false);
          return;
        }

        // Load visits and prescriptions from AsyncStorage (keeping existing functionality)
        const savedVisits = await AsyncStorage.getItem(`patient_${id}_visits`);
        const savedPrescriptions = await AsyncStorage.getItem(`patient_${id}_prescriptions`);
        const savedPhotos = await AsyncStorage.getItem(`patient_${id}_photos`);
        
        if (savedVisits) setVisits(JSON.parse(savedVisits));
        if (savedPrescriptions) setPrescriptions(JSON.parse(savedPrescriptions));
        if (savedPhotos) {
          const parsedPhotos = JSON.parse(savedPhotos);
          if (parsedPhotos.length > 0) setPhoto(parsedPhotos[0].uri);
          else setPhoto(null);
        } else {
          setPhoto(null);
        }

        // Fetch documents from backend API
        await fetchDocumentsFromBackend(id);

        setError(null);
        setPatient(patientData as Patient);
        setLoading(false);
      };
      fetchPatient();
    } else {
      setError('Patient not found');
      setLoading(false);
    }
  }, [id, user]);

  const fetchDocumentsFromBackend = async (patientId: string) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        console.log('No auth token found');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/patients/${patientId}/documents`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setDocuments(data.documents || []);
      } else {
        console.log('Failed to fetch documents:', response.status);
        setDocuments([]);
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
      setDocuments([]);
    }
  };

  const handleEdit = () => {
    if (!user || !patient || patient.userId !== user.id) {
      Alert.alert('Error', 'You do not have permission to edit this patient');
      return;
    }
    router.push(`/records/edit/${id}`);
  };

  const handleDelete = () => {
    if (!user || !patient || patient.userId !== user.id) {
      Alert.alert('Error', 'You do not have permission to delete this patient');
      return;
    }

    Alert.alert(
      'Delete Patient',
      'Are you sure you want to delete this patient record? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deletePatient(id);
            router.replace('/records');
          },
        },
      ]
    );
  };

  const addVisit = () => {
    // In a real app, this would navigate to a form to add a new visit
    Alert.alert('Add Visit', 'This functionality would add a new visit for this patient.');
  };

  const addPrescription = () => {
    // In a real app, this would navigate to a form to add a new prescription
    Alert.alert('Add Prescription', 'This functionality would add a new prescription for this patient.');
  };

  const handleViewDocument = (document: DocumentFile) => {
    setSelectedDocument(document);
    setPdfViewerVisible(true);
  };

  const closePdfViewer = () => {
    setPdfViewerVisible(false);
    setSelectedDocument(null);
  };

  const addSampleDocuments = async () => {
    const sampleDocuments: DocumentFile[] = [
      {
        id: '1',
        name: 'Blood Test Report.pdf',
        uri: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        type: 'application/pdf'
      },
      {
        id: '2',
        name: 'X-Ray Report.pdf',
        uri: 'https://www.africau.edu/images/default/sample.pdf',
        type: 'application/pdf'
      }
    ];
    
    setDocuments(sampleDocuments);
    await AsyncStorage.setItem(`patient_${id}_documents`, JSON.stringify(sampleDocuments));
  };

  const uploadDocumentToBackend = async (file: File) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        Alert.alert('Error', 'Authentication required');
        return;
      }

      const formData = new FormData();
      formData.append('document', file);

      const response = await fetch(`${API_BASE_URL}/api/patients/${id}/documents`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        Alert.alert('Success', 'Document uploaded successfully!');
        // Refresh documents list
        await fetchDocumentsFromBackend(id);
      } else {
        const errorData = await response.json();
        Alert.alert('Error', errorData.error || 'Failed to upload document');
      }
    } catch (error) {
      console.error('Error uploading document:', error);
      Alert.alert('Error', 'Failed to upload document');
    }
  };

  const handleAddDocument = () => {
    if (Platform.OS === 'web') {
      // Create a file input for web
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.pdf,.doc,.docx';
      input.onchange = async (event) => {
        const target = event.target as HTMLInputElement;
        if (target.files && target.files[0]) {
          await uploadDocumentToBackend(target.files[0]);
        }
      };
      input.click();
    } else {
      // For mobile, you'd use expo-document-picker
      Alert.alert('Add Document', 'Document picker would be implemented for mobile');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backIcon} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.title}>Patient Details</Text>
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading patient data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !patient) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backIcon} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.title}>Patient Details</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error || 'Patient not found'}</Text>
          <Button
            label="Go Back"
            onPress={() => router.replace('/records')}
            style={styles.errorButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  const renderOverviewTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Name:</Text>
          <Text style={styles.infoValue}>{patient?.name}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Age:</Text>
          <Text style={styles.infoValue}>{patient?.age} years</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Gender:</Text>
          <Text style={styles.infoValue}>{patient?.gender}</Text>
        </View>
        {patient?.height && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Height:</Text>
            <Text style={styles.infoValue}>{patient?.height} cm</Text>
          </View>
        )}
        {patient?.weight && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Weight:</Text>
            <Text style={styles.infoValue}>{patient?.weight} kg</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        {patient?.address && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Address:</Text>
            <Text style={styles.infoValue}>{patient?.address}</Text>
          </View>
        )}
        {patient?.phone && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone:</Text>
            <Text style={styles.infoValue}>{patient?.phone}</Text>
          </View>
        )}
        {patient?.email && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{patient?.email}</Text>
          </View>
        )}
      </View>

      {patient?.medicalHistory && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Medical History</Text>
          <Text style={styles.paragraphText}>{patient?.medicalHistory}</Text>
        </View>
      )}

      {patient?.diagnosis && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Diagnosis</Text>
          <Text style={styles.paragraphText}>{patient?.diagnosis}</Text>
        </View>
      )}

      {patient?.lastVisit && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Last Visit</Text>
          <Text style={styles.paragraphText}>{patient?.lastVisit}</Text>
        </View>
      )}
    </View>
  );

  const renderVisitsTab = () => (
    <View style={styles.tabContent}>
      {visits.length > 0 ? (
        visits.map((visit, idx) => (
          <View key={idx} style={styles.section}>
            <Text style={styles.sectionTitle}>Visit #{idx + 1}</Text>
            <Text>Date: {visit.date}</Text>
            <Text>Notes: {visit.notes}</Text>
          </View>
        ))
      ) : (
        <View style={styles.emptyStateContainer}>
          <Text style={styles.emptyStateTitle}>No Visits Yet</Text>
          <Text style={styles.emptyStateText}>
            Track patient visits and treatments by adding their visit history.
          </Text>
          <Button
            label="Add Visit"
            icon={<Plus size={16} color="#FFFFFF" />}
            onPress={addVisit}
            style={styles.addButton}
          />
        </View>
      )}
    </View>
  );

  const renderPrescriptionsTab = () => (
    <View style={styles.tabContent}>
      {prescriptions.length > 0 ? (
        prescriptions.map((presc, idx) => (
          <View key={idx} style={styles.section}>
            <Text style={styles.sectionTitle}>Prescription #{idx + 1}</Text>
            <Text>Medication: {presc.medication}</Text>
            <Text>Dosage: {presc.dosage}</Text>
            <Text>Notes: {presc.notes}</Text>
          </View>
        ))
      ) : (
        <View style={styles.emptyStateContainer}>
          <Text style={styles.emptyStateTitle}>No Prescriptions Yet</Text>
          <Text style={styles.emptyStateText}>
            Record medications and dosages by adding prescriptions.
          </Text>
          <Button
            label="Add Prescription"
            icon={<Plus size={16} color="#FFFFFF" />}
            onPress={addPrescription}
            style={styles.addButton}
          />
        </View>
      )}
    </View>
  );

  const renderDocumentsTab = () => {
    if (documents.length === 0) {
      return (
        <View style={[styles.tabContent, styles.emptyStateContainer]}>
          <Text style={styles.emptyStateTitle}>No Documents Yet</Text>
          <Text style={styles.emptyStateText}>
            Store important medical records, scans, and reports.
          </Text>
          <View style={styles.buttonContainer}>
            <Button
              label="Add Sample Documents"
              icon={<Plus size={16} color="#FFFFFF" />}
              onPress={addSampleDocuments}
              style={[styles.addButton, styles.sampleButton]}
            />
            <Button
              label="Add Document"
              icon={<Plus size={16} color="#FFFFFF" />}
              onPress={handleAddDocument}
              style={styles.addButton}
            />
          </View>
        </View>
      );
    }

    return (
      <FlatList
        data={documents}
        style={styles.tabContent}
        keyExtractor={(item) => item.id || item.name}
        ListHeaderComponent={<Text style={styles.sectionTitle}>Medical Documents</Text>}
        renderItem={({ item }) => (
          <View style={styles.documentItem}>
            <Text style={styles.documentName}>{item.name}</Text>
            <TouchableOpacity
              style={styles.documentButton}
              onPress={() => {
                console.log('View button clicked for document:', item);
                if (Platform.OS === 'web') {
                  if (item.uri && (item.uri.startsWith('http') || item.uri.startsWith('https://'))) {
                    console.log('Opening PDF URL:', item.uri);
                    window.open(item.uri, '_blank');
                  } else {
                    console.log('Invalid URI for web:', item.uri);
                    Alert.alert(
                      'Unsupported File Type',
                      'This file is not accessible on the web.'
                    );
                  }
                } else {
                  handleViewDocument(item);
                }
              }}
            >
              <Text style={styles.documentButtonText}>View</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backIcon} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Patient Details</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.actionButton} onPress={handleEdit}>
            <Edit size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleDelete}>
            <Trash2 size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.patientHeader}>
        {photo ? (
          <Image
            source={{ uri: photo }}
            style={styles.patientPhoto}
          />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoInitial}>{patient?.name?.charAt(0) || '?'}</Text>
          </View>
        )}
        <View style={styles.patientInfo}>
          <Text style={styles.patientName}>{patient?.name || ''}</Text>
          <Text style={styles.patientDetails}>{patient?.age ? `${patient.age} years` : ''} • {patient?.gender || ''}</Text>
          <Text style={styles.patientId}>ID: {patient?.id ? patient.id.substring(0, 8) : ''}</Text>
        </View>
      </View>

      <Tabs
        tabs={[
          { key: 'overview', label: 'Overview' },
          { key: 'visits', label: 'Visits' },
          { key: 'prescriptions', label: 'Prescriptions' },
          { key: 'documents', label: 'Documents' },
        ]}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
      />

      <View style={{ flex: 1 }}>
        {activeTab === 'documents' ? (
          renderDocumentsTab()
        ) : (
          <ScrollView style={styles.content}>
            {activeTab === 'overview' && renderOverviewTab()}
            {activeTab === 'visits' && renderVisitsTab()}
            {activeTab === 'prescriptions' && renderPrescriptionsTab()}
          </ScrollView>
        )}
      </View>

      {activeTab !== 'overview' && (
        <View style={styles.fab}>
          <TouchableOpacity 
            style={styles.fabButton}
            onPress={() => {
              switch (activeTab) {
                case 'visits':
                  addVisit();
                  break;
                case 'prescriptions':
                  addPrescription();
                  break;
                case 'documents':
                  handleAddDocument();
                  break;
              }
            }}
          >
            <PlusCircle size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      )}

      {Platform.OS !== 'web' && pdfViewerVisible && selectedDocument && (
        <PDFViewer
          visible={pdfViewerVisible}
          onClose={closePdfViewer}
          uri={selectedDocument.uri}
          title={selectedDocument.name}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#1A73E8',
  },
  backIcon: {
    marginRight: 16,
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: 24,
    color: '#FFFFFF',
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
  },
  actionButton: {
    marginLeft: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: '#666666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: '#E53935',
    marginBottom: 24,
    textAlign: 'center',
  },
  errorButton: {
    backgroundColor: '#1A73E8',
    paddingHorizontal: 24,
  },
  patientHeader: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  photoPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E8F0FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  photoInitial: {
    fontFamily: 'Inter-Bold',
    fontSize: 24,
    color: '#1A73E8',
  },
  patientInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  patientName: {
    fontFamily: 'Inter-Bold',
    fontSize: 18,
    color: '#333333',
    marginBottom: 4,
  },
  patientDetails: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  patientId: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#888888',
  },
  content: {
    flex: 1,
  },
  tabContent: {
    padding: 16,
    flex: 1,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: 16,
    color: '#333333',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  infoLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: '#666666',
    width: 100,
  },
  infoValue: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#333333',
    flex: 1,
  },
  paragraphText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    lineHeight: 22,
    color: '#333333',
  },
  emptyStateContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyStateTitle: {
    fontFamily: 'Inter-Medium',
    fontSize: 18,
    color: '#333333',
    marginBottom: 8,
  },
  emptyStateText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 24,
    maxWidth: 250,
  },
  addButton: {
    backgroundColor: '#1A73E8',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
  fabButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1A73E8',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  documentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F5F7FA',
    borderRadius: 8,
    marginTop: 8,
  },
  documentName: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: '#333333',
  },
  documentButton: {
    backgroundColor: '#1A73E8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  documentButtonText: {
    fontFamily: 'Inter-Medium',
    fontSize: 12,
    color: '#FFFFFF',
  },
  patientPhoto: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  buttonContainer: {
    flexDirection: 'column',
    gap: 12,
    width: '100%',
  },
  sampleButton: {
    backgroundColor: '#34A853',
  },
});