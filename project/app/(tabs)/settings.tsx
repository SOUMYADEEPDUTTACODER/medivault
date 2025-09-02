import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, Alert, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { CloudUpload, Lock, CircleHelp as HelpCircle, LogOut, ChevronRight, Database, Bell } from 'lucide-react-native';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  
  const [notifications, setNotifications] = useState(true);
  const [cloudSync, setCloudSync] = useState(false);
  const [biometricAuth, setBiometricAuth] = useState(false);
  
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          onPress: () => {
            logout();
            router.replace('/(auth)');
          },
        },
      ]
    );
  };

  const handleCloudSync = (value) => {
    if (value) {
      Alert.alert(
        'Enable Cloud Sync',
        'This will allow you to sync your patient records to the cloud. Would you like to proceed?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => setCloudSync(false),
          },
          {
            text: 'Enable',
            onPress: () => setCloudSync(true),
          },
        ]
      );
    } else {
      setCloudSync(false);
    }
  };

  const renderSettingItem = ({ icon, title, subtitle, action }) => (
    <Pressable 
      style={styles.settingItem}
      onPress={action}
    >
      <View style={styles.settingIconContainer}>
        {icon}
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      <ChevronRight size={20} color="#666666" />
    </Pressable>
  );

  const renderSwitchItem = ({ icon, title, subtitle, value, onValueChange }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingIconContainer}>
        {icon}
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#CCCCCC', true: '#A1C4FD' }}
        thumbColor={value ? '#1A73E8' : '#F4F3F4'}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          {user && (
            <View style={styles.userInfo}>
              <View style={styles.userAvatar}>
                <Text style={styles.userInitial}>{user.name.charAt(0)}</Text>
              </View>
              <View>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
              </View>
            </View>
          )}
          
          {renderSwitchItem({
            icon: <Bell size={22} color="#1A73E8" />,
            title: 'Notifications',
            subtitle: 'Receive alerts and reminders',
            value: notifications,
            onValueChange: setNotifications,
          })}
          
          {renderSwitchItem({
            icon: <CloudUpload size={22} color="#1A73E8" />,
            title: 'Cloud Sync',
            subtitle: 'Securely back up to the cloud',
            value: cloudSync,
            onValueChange: handleCloudSync,
          })}
          
          {renderSwitchItem({
            icon: <Lock size={22} color="#1A73E8" />,
            title: 'Biometric Authentication',
            subtitle: 'Secure login with biometrics',
            value: biometricAuth,
            onValueChange: setBiometricAuth,
          })}
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data</Text>
          
          {renderSettingItem({
            icon: <Database size={22} color="#1A73E8" />,
            title: 'Backup and Restore',
            subtitle: 'Manage your database backups',
            action: () => Alert.alert('Backup', 'This would open the backup and restore screen'),
          })}
          
          <Pressable 
            style={styles.exportButton}
            onPress={() => Alert.alert('Export Data', 'This would export all patient data as CSV')}
          >
            <Text style={styles.exportText}>Export Data as CSV</Text>
          </Pressable>
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          
          {renderSettingItem({
            icon: <HelpCircle size={22} color="#1A73E8" />,
            title: 'Help & Support',
            subtitle: 'Get assistance and contact support',
            action: () => Alert.alert('Help', 'This would open the help screen'),
          })}
        </View>
        
        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color="#E53935" />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
        
        <Text style={styles.versionText}>MediVault v1.0.0</Text>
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
    padding: 16,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: '#666666',
    marginVertical: 12,
    marginHorizontal: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8F0FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  userInitial: {
    fontFamily: 'Inter-Bold',
    fontSize: 20,
    color: '#1A73E8',
  },
  userName: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: '#333333',
    marginBottom: 4,
  },
  userEmail: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#666666',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingIconContainer: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: '#333333',
  },
  settingSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#666666',
    marginTop: 2,
  },
  exportButton: {
    padding: 16,
    alignItems: 'center',
  },
  exportText: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: '#1A73E8',
  },
  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  logoutText: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: '#E53935',
    marginLeft: 8,
  },
  versionText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
  },
});