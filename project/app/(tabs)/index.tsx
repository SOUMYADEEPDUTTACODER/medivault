import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { usePatients } from '@/context/PatientContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { UserPlus, Users } from 'lucide-react-native';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { patients, getRecentPatients } = usePatients();
  
  useEffect(() => {
    getRecentPatients();
  }, []);

  const handleNewPatient = () => {
    router.push('/records/new');
  };

  const handleViewAllPatients = () => {
    router.push('/records');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>MediVault</Text>
        <Text style={styles.subtitle}>Welcome, {user?.name}</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.actionsContainer}>
          <Pressable 
            style={styles.actionCard} 
            onPress={handleNewPatient}
          >
            <UserPlus size={32} color="#1A73E8" />
            <Text style={styles.actionText}>New Patient</Text>
          </Pressable>
          
          <Pressable 
            style={styles.actionCard} 
            onPress={handleViewAllPatients}
          >
            <Users size={32} color="#1A73E8" />
            <Text style={styles.actionText}>All Patients</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Patients</Text>
            <Button 
              variant="text" 
              onPress={handleViewAllPatients}
              label="View All"
            />
          </View>

          {patients.length > 0 ? (
            patients.slice(0, 5).map((patient) => (
              <Card 
                key={patient.id}
                style={styles.patientCard}
                onPress={() => router.push(`/records/${patient.id}`)}
              >
                <Text style={styles.patientName}>{patient.name}</Text>
                <Text style={styles.patientDetails}>{patient.age} years • {patient.gender}</Text>
                {patient.lastVisit && (
                  <Text style={styles.patientVisit}>Last visit: {patient.lastVisit}</Text>
                )}
              </Card>
            ))
          ) : (
            <Text style={styles.emptyText}>No recent patients</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Stats</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{patients.length}</Text>
              <Text style={styles.statLabel}>Total Patients</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Today's Visits</Text>
            </View>
          </View>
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
    padding: 16,
    backgroundColor: '#1A73E8',
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: 24,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    height: 120,
  },
  actionText: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: '#333333',
    marginTop: 12,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: 18,
    color: '#333333',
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
  emptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
    marginVertical: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statNumber: {
    fontFamily: 'Inter-Bold',
    fontSize: 24,
    color: '#1A73E8',
    marginBottom: 8,
  },
  statLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#666666',
  },
});