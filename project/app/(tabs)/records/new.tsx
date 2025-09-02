import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Platform, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Camera, Upload, Plus, X } from 'lucide-react-native';
import { usePatients } from '@/context/PatientContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { CameraView, useCameraPermissions, CameraType } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '@/config/api';

type FormDataType = {
  name: string;
  age: string;
  gender: string;
  height: string;
  weight: string;
  address: string;
  phone: string;
  email: string;
  photo: string | null;
  medicalHistory: string;
};

type ErrorType = {
  [key: string]: string;
};

type DocumentFileType = {
  uri: string;
  name: string;
  type: string;
} | null;

export default function NewPatientScreen() {
  const router = useRouter();
  const { addPatient } = usePatients();
  const { user } = useAuth();
  const [permission, requestPermission] = useCameraPermissions();

  const [formData, setFormData] = useState<FormDataType>({
    name: '',
    age: '',
    gender: '',
    height: '',
    weight: '',
    address: '',
    phone: '',
    email: '',
    photo: null,
    medicalHistory: '',
  });

  const [currentSection, setCurrentSection] = useState('basic');
  const [errors, setErrors] = useState<ErrorType>({});
  const [showCamera, setShowCamera] = useState(false);
  const [cameraType, setCameraType] = useState<CameraType>('back');
  const [documentFile, setDocumentFile] = useState<DocumentFileType>(null);

  // Camera ref for taking photo
  const cameraRef = useRef<any>(null);

  const updateFormData = (field: keyof FormDataType, value: any) => {
    setFormData({
      ...formData,
      [field]: value,
    });
    
    // Clear errors for this field if any
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  const validateForm = () => {
    const newErrors: ErrorType = {};
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.age.trim()) newErrors.age = 'Age is required';
    if (!formData.gender) newErrors.gender = 'Gender is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    console.log('Save button clicked');
    console.log('Form data:', formData);
    console.log('Document file:', documentFile);
    
    if (validateForm()) {
      console.log('Form validation passed');
      try {
        if (!user) {
          console.log('No user found');
          Alert.alert('Error', 'You must be logged in to add a patient');
          return;
        }

        // Get auth token
        const token = await AsyncStorage.getItem('authToken');
        console.log('Auth token:', token ? 'Found' : 'Not found');
        if (!token) {
          Alert.alert('Error', 'Authentication required');
          return;
        }

        // Create FormData for patient and files
        const patientFormData = new FormData();
        patientFormData.append('name', formData.name);
        patientFormData.append('age', formData.age);
        patientFormData.append('gender', formData.gender);
        if (formData.height) patientFormData.append('height', formData.height);
        if (formData.weight) patientFormData.append('weight', formData.weight);
        if (formData.address) patientFormData.append('address', formData.address);
        if (formData.phone) patientFormData.append('phone', formData.phone);
        if (formData.email) patientFormData.append('email', formData.email);
        if (formData.medicalHistory) patientFormData.append('medicalHistory', formData.medicalHistory);

        console.log('FormData created, adding files...');

        // Add photo if selected
        if (formData.photo) {
          console.log('Adding photo to FormData');
          // For web, we need to convert the blob URL to a file
          if (Platform.OS === 'web') {
            const response = await fetch(formData.photo);
            const blob = await response.blob();
            const file = new File([blob], 'patient_photo.jpg', { type: 'image/jpeg' });
            patientFormData.append('photo', file);
          } else {
            // For mobile, we can use the URI directly
            patientFormData.append('photo', {
              uri: formData.photo,
              type: 'image/jpeg',
              name: 'patient_photo.jpg'
            } as any);
          }
        }

        // Add document if selected
        if (documentFile) {
          console.log('Adding document to FormData');
          if (Platform.OS === 'web') {
            // For web, convert blob URL to file
            const response = await fetch(documentFile.uri);
            const blob = await response.blob();
            const file = new File([blob], documentFile.name, { type: documentFile.type });
            patientFormData.append('document', file);
          } else {
            // For mobile, use the URI directly
            patientFormData.append('document', {
              uri: documentFile.uri,
              type: documentFile.type,
              name: documentFile.name
            } as any);
          }
        }

        console.log('Making API call to:', `${API_BASE_URL}/api/patients`);

        // Upload patient to backend
        const response = await fetch(`${API_BASE_URL}/api/patients`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: patientFormData,
        });

        console.log('API response status:', response.status);

        if (response.ok) {
          const result = await response.json();
          console.log('API response:', result);
          Alert.alert('Success', 'Patient added successfully!');
          
          // Navigate to patient details
          router.replace(`/records/${result.patient._id}`);
        } else {
          const errorData = await response.json();
          console.log('API error:', errorData);
          Alert.alert('Error', errorData.error || 'Failed to add patient');
        }

      } catch (error: any) {
        console.error('Error adding patient:', error);
        Alert.alert('Error', error.message || 'Failed to add patient');
      }
    } else {
      console.log('Form validation failed');
    }
  };

  const openCamera = async () => {
    if (!permission?.granted) {
      const permissionResult = await requestPermission();
      if (!permissionResult.granted) {
        return;
      }
    }
    
    setShowCamera(true);
  };

  const handleTakePhoto = async () => {
    try {
      if (cameraRef.current) {
        const photo = await cameraRef.current.takePictureAsync();
        updateFormData('photo', photo.uri);
      }
      setShowCamera(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  const handlePickPhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
      });

      if (!result.canceled) {
        updateFormData('photo', result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick photo');
    }
  };

  const handlePickDocument = async () => {
    try {
      if (Platform.OS === 'web') {
        // For web platform
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.pdf,image/*';
        
        input.onchange = (e: any) => {
          const file = e.target?.files?.[0];
          if (file) {
            setDocumentFile({
              uri: URL.createObjectURL(file),
              name: file.name,
              type: file.type
            });
          }
        };
        
        input.click();
      } else {
        // For mobile platforms
        const result = await DocumentPicker.getDocumentAsync({
          type: ['application/pdf', 'image/*'],
          copyToCacheDirectory: true,
        });

        if (result.assets && result.assets[0]) {
          setDocumentFile({
            uri: result.assets[0].uri,
            name: result.assets[0].name,
            type: result.assets[0].mimeType || 'application/octet-stream',
          });
        }
      }
    } catch (error: any) {
      // Handle errors differently for web and mobile
      if (Platform.OS === 'web') {
        console.error('Document picker error:', error);
      } else if (error.code !== 'E_DOCUMENT_PICKER_CANCELED') {
        Alert.alert('Error', 'Failed to pick document');
      }
    }
  };

  const renderBasicInfoSection = () => (
    <>
      <Text style={styles.sectionTitle}>Basic Information</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Full Name *</Text>
        <TextInput
          style={[styles.input, errors.name && styles.inputError]}
          value={formData.name}
          onChangeText={(text) => updateFormData('name', text)}
          placeholder="Enter patient's full name"
        />
        {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
      </View>
      
      <View style={styles.row}>
        <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.label}>Age *</Text>
          <TextInput
            style={[styles.input, errors.age && styles.inputError]}
            value={formData.age}
            onChangeText={(text) => updateFormData('age', text)}
            placeholder="Years"
            keyboardType="numeric"
          />
          {errors.age && <Text style={styles.errorText}>{errors.age}</Text>}
        </View>
        
        <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
          <Text style={styles.label}>Gender *</Text>
          <View style={styles.genderContainer}>
            <TouchableOpacity
              style={[
                styles.genderOption,
                formData.gender === 'Male' && styles.genderSelected
              ]}
              onPress={() => updateFormData('gender', 'Male')}
            >
              <Text style={[
                styles.genderText,
                formData.gender === 'Male' && styles.genderTextSelected
              ]}>Male</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.genderOption,
                formData.gender === 'Female' && styles.genderSelected
              ]}
              onPress={() => updateFormData('gender', 'Female')}
            >
              <Text style={[
                styles.genderText,
                formData.gender === 'Female' && styles.genderTextSelected
              ]}>Female</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.genderOption,
                formData.gender === 'Other' && styles.genderSelected
              ]}
              onPress={() => updateFormData('gender', 'Other')}
            >
              <Text style={[
                styles.genderText,
                formData.gender === 'Other' && styles.genderTextSelected
              ]}>Other</Text>
            </TouchableOpacity>
          </View>
          {errors.gender && <Text style={styles.errorText}>{errors.gender}</Text>}
        </View>
      </View>
      
      <View style={styles.row}>
        <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.label}>Height (cm)</Text>
          <TextInput
            style={styles.input}
            value={formData.height}
            onChangeText={(text) => updateFormData('height', text)}
            placeholder="Height"
            keyboardType="numeric"
          />
        </View>
        
        <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
          <Text style={styles.label}>Weight (kg)</Text>
          <TextInput
            style={styles.input}
            value={formData.weight}
            onChangeText={(text) => updateFormData('weight', text)}
            placeholder="Weight"
            keyboardType="numeric"
          />
        </View>
      </View>
      
      <View style={styles.buttonRow}>
        <Button 
          label="Save Patient"
          onPress={handleSave}
          style={styles.saveButton}
        />
        <Button 
          label="Continue to Contact Information"
          onPress={() => setCurrentSection('contact')}
          style={styles.continueButton}
        />
      </View>
    </>
  );

  const renderContactSection = () => (
    <>
      <Text style={styles.sectionTitle}>Contact Information</Text>
      
      <View style={styles.formGroup}>
        <Text style={styles.label}>Address</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.address}
          onChangeText={(text) => updateFormData('address', text)}
          placeholder="Enter patient's address"
          multiline
          numberOfLines={3}
        />
      </View>
      
      <View style={styles.formGroup}>
        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          value={formData.phone}
          onChangeText={(text) => updateFormData('phone', text)}
          placeholder="Enter mobile number"
          keyboardType="phone-pad"
        />
      </View>
      
      <View style={styles.formGroup}>
        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          value={formData.email}
          onChangeText={(text) => updateFormData('email', text)}
          placeholder="Enter email address"
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>
      
      <View style={styles.buttonRow}>
        <Button 
          label="Back"
          variant="outline"
          onPress={() => setCurrentSection('basic')}
          style={styles.backButton}
        />
        <Button 
          label="Save Patient"
          onPress={handleSave}
          style={styles.saveButton}
        />
        <Button 
          label="Continue to Photo & Documents"
          onPress={() => setCurrentSection('photo')}
          style={styles.continueButton}
        />
      </View>
    </>
  );

  const renderPhotoSection = () => (
    <>
      <Text style={styles.sectionTitle}>Photo & Documents</Text>
      
      <View style={styles.photoContainer}>
        <Text style={styles.label}>Patient Photo</Text>
        
        {formData.photo ? (
          <View style={styles.photoPreview}>
            <Image 
              source={{ uri: formData.photo }} 
              style={styles.photoPreviewImage}
            />
            <View style={styles.photoActions}>
              <Button 
                label="Change Photo"
                variant="outline"
                icon={<Camera size={16} color="#1A73E8" />}
                onPress={openCamera}
                style={styles.photoButton}
              />
              <Button 
                label="Remove"
                variant="outline"
                icon={<X size={16} color="#FF4444" />}
                onPress={() => updateFormData('photo', null)}
                style={[styles.photoButton, styles.removeButton]}
              />
            </View>
          </View>
        ) : (
          <View style={styles.photoActions}>
            <Button 
              label="Take Photo"
              variant="outline"
              icon={<Camera size={16} color="#1A73E8" />}
              onPress={openCamera}
              style={styles.photoButton}
            />
            
            <Button 
              label="Upload Photo"
              variant="outline"
              icon={<Upload size={16} color="#1A73E8" />}
              onPress={handlePickPhoto}
              style={styles.photoButton}
            />
          </View>
        )}
      </View>
      
      <View style={styles.formGroup}>
        <Text style={styles.label}>Medical History</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.medicalHistory}
          onChangeText={(text) => updateFormData('medicalHistory', text)}
          placeholder="Enter relevant medical history"
          multiline
          numberOfLines={4}
        />
      </View>
      
      <View style={styles.documentsSection}>
        <View style={styles.documentHeader}>
          <Text style={styles.label}>Medical Documents</Text>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={handlePickDocument}
          >
            <Plus size={16} color="#1A73E8" />
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
        
        {documentFile ? (
          <View style={styles.documentPreview}>
            <Text style={styles.documentName}>{documentFile.name}</Text>
            <TouchableOpacity 
              onPress={() => setDocumentFile(null)}
              style={styles.removeDocument}
            >
              <X size={16} color="#FF4444" />
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={styles.noDocumentsText}>No documents added yet</Text>
        )}
      </View>
      
      <View style={styles.buttonRow}>
        <Button 
          label="Back"
          variant="outline"
          onPress={() => setCurrentSection('contact')}
          style={styles.backButton}
        />
        <Button 
          label="Save Patient"
          onPress={handleSave}
          style={styles.saveButton}
        />
      </View>
    </>
  );

  if (showCamera && Platform.OS !== 'web') {
    return (
      <View style={styles.cameraContainer}>
        <CameraView 
          style={styles.camera}
          facing={cameraType}
          ref={cameraRef}
        >
          <View style={styles.cameraControls}>
            <TouchableOpacity 
              style={styles.cameraButton}
              onPress={handleTakePhoto}
            >
              <View style={styles.cameraTrigger} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.flipButton}
              onPress={() => setCameraType(cameraType === 'back' ? 'front' : 'back')}
            >
              <Text style={styles.flipButtonText}>Flip</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowCamera(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </CameraView>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backIcon}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>New Patient</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.formContainer}>
          {/* Progress Indicator */}
          <View style={styles.progressContainer}>
            <View style={styles.progressStep}>
              <View style={[styles.progressDot, currentSection === 'basic' && styles.progressDotActive]} />
              <Text style={[styles.progressText, currentSection === 'basic' && styles.progressTextActive]}>Basic</Text>
            </View>
            <View style={[styles.progressLine, currentSection !== 'basic' && styles.progressLineActive]} />
            <View style={styles.progressStep}>
              <View style={[styles.progressDot, currentSection === 'contact' && styles.progressDotActive]} />
              <Text style={[styles.progressText, currentSection === 'contact' && styles.progressTextActive]}>Contact</Text>
            </View>
            <View style={[styles.progressLine, currentSection === 'photo' && styles.progressLineActive]} />
            <View style={styles.progressStep}>
              <View style={[styles.progressDot, currentSection === 'photo' && styles.progressDotActive]} />
              <Text style={[styles.progressText, currentSection === 'photo' && styles.progressTextActive]}>Photo</Text>
            </View>
          </View>

          {currentSection === 'basic' && renderBasicInfoSection()}
          {currentSection === 'contact' && renderContactSection()}
          {currentSection === 'photo' && renderPhotoSection()}
        </View>
      </ScrollView>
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
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: 18,
    color: '#333333',
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  label: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: '#555555',
    marginBottom: 8,
  },
  input: {
    fontFamily: 'Inter-Regular',
    height: 48,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#333333',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  inputError: {
    borderColor: '#E53935',
  },
  errorText: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#E53935',
    marginTop: 4,
  },
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  genderOption: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  genderSelected: {
    backgroundColor: '#E8F0FE',
    borderColor: '#1A73E8',
  },
  genderText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#666666',
  },
  genderTextSelected: {
    color: '#1A73E8',
    fontFamily: 'Inter-Medium',
  },
  continueButton: {
    backgroundColor: '#1A73E8',
    marginTop: 16,
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 8,
  },
  backButton: {
    flex: 1,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
  },
  photoContainer: {
    marginBottom: 24,
  },
  photoActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  photoButton: {
    flex: 1,
    margin: 4,
  },
  photoPreview: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  photoPreviewImage: {
    width: 180,
    height: 240,
    borderRadius: 8,
    marginBottom: 8,
    resizeMode: 'cover',
  },
  removeButton: {
    borderColor: '#FF4444',
  },
  documentsSection: {
    marginBottom: 24,
  },
  documentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: '#1A73E8',
    marginLeft: 4,
  },
  noDocumentsText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
    paddingVertical: 24,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    borderStyle: 'dashed',
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    width: 180,
    height: 240,
    alignSelf: 'center',
  },
  cameraControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: 20,
  },
  cameraButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraTrigger: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FFFFFF',
  },
  flipButton: {
    position: 'absolute',
    right: 20,
    padding: 15,
  },
  flipButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Inter-Medium',
    fontSize: 16,
  },
  closeButton: {
    position: 'absolute',
    left: 20,
    padding: 15,
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Inter-Medium',
    fontSize: 16,
  },
  documentPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#F5F7FA',
    borderRadius: 8,
    marginTop: 8,
  },
  documentName: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#333333',
  },
  removeDocument: {
    padding: 4,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  progressStep: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  progressDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E0E0E0',
    marginBottom: 4,
  },
  progressDotActive: {
    backgroundColor: '#1A73E8',
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#E0E0E0',
  },
  progressLineActive: {
    backgroundColor: '#1A73E8',
  },
  progressText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#888888',
  },
  progressTextActive: {
    color: '#1A73E8',
    fontFamily: 'Inter-Medium',
  },
});