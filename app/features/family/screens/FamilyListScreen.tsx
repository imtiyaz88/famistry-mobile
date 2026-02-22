import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { Person } from '@/api/apiClient';
import { familyService } from '../services/familyService';
import { AppButton } from '@/components/AppButton';

export const FamilyListScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPersons();
  }, []);

  const loadPersons = async () => {
    try {
      setLoading(true);
      const result = await familyService.getAllPersons();

      if (result.success && result.data) {
        setPersons(result.data);
      } else {
        Alert.alert('Error', result.error || 'Failed to load persons');
      }
    } catch (error) {
      console.error('Error loading persons:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPersons();
    setRefreshing(false);
  };

  const renderPersonItem = ({ item }: { item: Person }) => (
    <TouchableOpacity
      style={styles.personCard}
      onPress={() => {
        if (navigation?.navigate) {
          navigation.navigate('PersonDetail', { personId: item.id });
        }
      }}
    >
      <View style={styles.personInfo}>
        <Text style={styles.personName}>{item.name}</Text>
        <Text style={styles.personEmail}>{item.createdBy}</Text>
        {item.gender && (
          <Text style={styles.personGender}>Gender: {item.gender}</Text>
        )}
        {item.birthDate && (
          <Text style={styles.personDate}>Born: {item.birthDate}</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading family members...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={persons}
        renderItem={renderPersonItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No family members found</Text>
          </View>
        }
      />

      <View style={styles.footer}>
        <AppButton
          title="Add Person"
          onPress={() => {
            if (navigation?.navigate) {
              navigation.navigate('AddPerson');
            }
          }}
          variant="primary"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  listContent: {
    padding: 12,
    paddingBottom: 100,
  },
  personCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingVertical: 16,
    paddingHorizontal: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  personInfo: {
    flex: 1,
  },
  personName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  personEmail: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  personGender: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  personDate: {
    fontSize: 13,
    color: '#666',
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
});
