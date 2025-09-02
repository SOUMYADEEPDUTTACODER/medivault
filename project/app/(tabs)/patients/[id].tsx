import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface PatientDocument {
  id: string;
  name: string;
  uri: string;
  type: string;
  size: number;
}

interface PatientPhoto {
  id: string;
  uri: string;
  width: number;
  height: number;
}

export default function PatientDetails() {
  const { id } = useLocalSearchParams();
  const [documents, setDocuments] = useState<PatientDocument[]>([]);
  const [photos, setPhotos] = useState<PatientPhoto[]>([]);
  const [patientName, setPatientName] = useState<string>('');

  useEffect(() => {
    loadPatientData();
  }, [id]);

  const loadPatientData = async () => {
    try {
      const savedDocs = await AsyncStorage.getItem(`patient_${id}_documents`);
      const savedPhotos = await AsyncStorage.getItem(`patient_${id}_photos`);
      const savedInfo = await AsyncStorage.getItem(`patient_${id}_info`);
      if (savedDocs) setDocuments(JSON.parse(savedDocs));
      if (savedPhotos) setPhotos(JSON.parse(savedPhotos));
      if (savedInfo) {
        const info = JSON.parse(savedInfo);
        setPatientName(info.name || '');
      }
    } catch (error) {
      console.error('Error loading patient data:', error);
    }
  };

  const savePatientData = async () => {
    try {
      await AsyncStorage.setItem(`patient_${id}_documents`, JSON.stringify(documents));
      await AsyncStorage.setItem(`patient_${id}_photos`, JSON.stringify(photos));
    } catch (error) {
      console.error('Error saving patient data:', error);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1], // Square aspect ratio
      quality: 0.8,
    });

    if (!result.canceled) {
      const newPhoto = {
        id: Date.now().toString(),
        uri: result.assets[0].uri,
        width: result.assets[0].width,
        height: result.assets[0].height,
      };
      setPhotos([...photos, newPhoto]);
      savePatientData();
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (result.assets && result.assets[0]) {
        const newDoc = {
          id: Date.now().toString(),
          name: result.assets[0].name,
          uri: result.assets[0].uri,
          type: result.assets[0].mimeType || 'application/octet-stream',
          size: result.assets[0].size || 0,
        };
        setDocuments([...documents, newDoc]);
        savePatientData();
      }
    } catch (error) {
      console.error('Error picking document:', error);
    }
  };

  const removeDocument = (docId: string) => {
    setDocuments(documents.filter(doc => doc.id !== docId));
    savePatientData();
  };

  const removePhoto = (photoId: string) => {
    setPhotos(photos.filter(photo => photo.id !== photoId));
    savePatientData();
  };

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Patient Details',
          headerShown: true,
        }}
      />

      <View style={{ alignItems: 'center', marginTop: 24, marginBottom: 16 }}>
        {photos.length > 0 ? (
          <Image
            source={{ uri: photos[0].uri }}
            style={{
              width: 96,
              height: 128,
              borderRadius: 12,
              borderWidth: 2,
              borderColor: '#1A73E8',
              backgroundColor: '#eee',
            }}
            resizeMode="cover"
          />
        ) : (
          <View
            style={{
              width: 96,
              height: 128,
              borderRadius: 12,
              backgroundColor: '#eee',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 48, color: '#888' }}>
              {patientName?.[0]?.toLowerCase() || 'b'}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Patient Photos</Text>
        <View style={styles.photoGrid}>
          {photos.map((photo) => (
            <View key={photo.id} style={styles.photoContainer}>
              <Image source={{ uri: photo.uri }} style={styles.photo} />
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => removePhoto(photo.id)}
              >
                <Ionicons name="close-circle" size={24} color="red" />
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity style={styles.addButton} onPress={pickImage}>
            <Ionicons name="add-circle" size={40} color="#007AFF" />
            <Text style={styles.addButtonText}>Add Photo</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Patient Documents</Text>
        <View style={styles.documentList}>
          {documents.length === 0 ? (
            <Text style={{ color: '#888', textAlign: 'center', marginVertical: 24 }}>
              No Documents Yet
            </Text>
          ) : (
            documents.map((doc) => (
              <View key={doc.id} style={styles.documentItem}>
                <Ionicons name="document-text" size={24} color="#007AFF" />
                <Text style={styles.documentName} numberOfLines={1}>
                  {doc.name}
                </Text>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeDocument(doc.id)}
                >
                  <Ionicons name="close-circle" size={24} color="red" />
                </TouchableOpacity>
              </View>
            ))
          )}
          <TouchableOpacity style={styles.addButton} onPress={pickDocument}>
            <Ionicons name="add-circle" size={40} color="#007AFF" />
            <Text style={styles.addButtonText}>Add Document</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  photoContainer: {
    width: 150,
    height: 150,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  addButton: {
    width: 150,
    height: 150,
    borderWidth: 2,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#007AFF',
    marginTop: 8,
  },
  documentList: {
    gap: 12,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  documentName: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
}); 