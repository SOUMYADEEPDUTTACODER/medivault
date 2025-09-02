import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePatients } from '@/context/PatientContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { UserPlus, Users } from 'lucide-react-native';

export default function RecordsScreen() {
  const router = useRouter();
  const { patients, getAllPatients } = usePatients();
  
  useEffect(() => {
    getAllPatients();
  }, []);

  const renderPatientItem = ({ item }) => (
    <Card 
      style={styles.patientCard}
      onPress={() => router.push(`/records/${item.id}`)}
    >
      <Text style={styles.patientName}>{item.name}</Text>
      <Text style={styles.patientDetails}>
        {item.age} years • {item.gender} • ID: {item.id.substring(0, 8)}
      </Text>
      {item.lastVisit && (
        <Text style={styles.patientVisit}>Last visit: {item.lastVisit}</Text>
      )}
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Patient Records</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.actionContainer}>
          <Button 
            icon={<UserPlus size={18} color="#FFFFFF" />}
            label="New Patient"
            onPress={() => router.push('/records/new')}
            style={styles.newPatientButton}
          />
        </View>

        {patients.length > 0 ? (
          <FlatList
            data={patients}
            renderItem={renderPatientItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.patientsList}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Users size={48} color="#CCCCCC" />
            <Text style={styles.emptyTitle}>No patients yet</Text>
            <Text style={styles.emptyText}>Create your first patient record to get started</Text>
            <Button 
              label="Add Patient"
              onPress={() => router.push('/records/new')}
              style={styles.emptyButton}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    padding: 16,
    backgroundColor: '#1A73E8',
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: 24,
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  actionContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
  },
  newPatientButton: {
    backgroundColor: '#1A73E8',
  },
  patientsList: {
    padding: 16,
  },
  patientCard: {
    marginBottom: 12,
    padding: 16,
  },
  patientName: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: '#333333',
    marginBottom: 4,
  },
  patientDetails: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
  },
  patientVisit: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#888888',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontFamily: 'Inter-Medium',
    fontSize: 18,
    color: '#333333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#1A73E8',
    paddingHorizontal: 24,
  },
});