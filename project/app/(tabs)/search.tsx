import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePatients } from '@/context/PatientContext';
import { Search as SearchIcon, Filter, X } from 'lucide-react-native';
import { Card } from '@/components/ui/Card';

export default function SearchScreen() {
  const router = useRouter();
  const { searchPatients } = usePatients();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [filterVisible, setFilterVisible] = useState(false);
  const [filters, setFilters] = useState({
    gender: null,
    ageRange: null,
    diagnosis: null,
  });

  const handleSearch = () => {
    if (searchQuery.trim().length > 0) {
      const results = searchPatients(searchQuery, filters);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
  };

  const renderPatientItem = ({ item }) => (
    <Card 
      style={styles.patientCard}
      onPress={() => router.push(`/records/${item.id}`)}
    >
      <Text style={styles.patientName}>{item.name}</Text>
      <Text style={styles.patientDetails}>
        {item.age} years • {item.gender} • ID: {item.id.substring(0, 8)}
      </Text>
      {item.diagnosis && (
        <View style={styles.diagnosisContainer}>
          <Text style={styles.diagnosisText}>{item.diagnosis}</Text>
        </View>
      )}
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Search Patients</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <SearchIcon size={20} color="#666666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, ID, or diagnosis"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={clearSearch} style={styles.clearButton}>
              <X size={18} color="#666666" />
            </Pressable>
          )}
        </View>
        <Pressable 
          style={styles.filterButton}
          onPress={() => setFilterVisible(!filterVisible)}
        >
          <Filter size={20} color="#1A73E8" />
        </Pressable>
      </View>

      {filterVisible && (
        <View style={styles.filtersContainer}>
          <Text style={styles.filterTitle}>Filters</Text>
          {/* Filter options would go here */}
          <Text style={styles.emptyText}>Filter options will be implemented here</Text>
        </View>
      )}

      {searchResults.length > 0 ? (
        <FlatList
          data={searchResults}
          renderItem={renderPatientItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.resultsList}
          showsVerticalScrollIndicator={false}
        />
      ) : searchQuery.length > 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No patients found matching "{searchQuery}"</Text>
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <SearchIcon size={48} color="#CCCCCC" />
          <Text style={styles.emptyText}>Search for patients by name, ID, or diagnosis</Text>
        </View>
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
    padding: 16,
    backgroundColor: '#1A73E8',
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: 24,
    color: '#FFFFFF',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: '#333333',
  },
  clearButton: {
    padding: 4,
  },
  filterButton: {
    marginLeft: 12,
    width: 40,
    height: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filtersContainer: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  filterTitle: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: '#333333',
    marginBottom: 12,
  },
  resultsList: {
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
    marginBottom: 8,
  },
  diagnosisContainer: {
    backgroundColor: '#E8F0FE',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  diagnosisText: {
    fontFamily: 'Inter-Medium',
    fontSize: 12,
    color: '#1A73E8',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
    marginTop: 16,
  },
});