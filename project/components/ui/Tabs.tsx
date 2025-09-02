import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  Dimensions
} from 'react-native';

interface Tab {
  key: string;
  label: string;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChangeTab: (tabKey: string) => void;
  scrollable?: boolean;
}

export function Tabs({ 
  tabs, 
  activeTab, 
  onChangeTab, 
  scrollable = false 
}: TabsProps) {
  const TabsContainer = scrollable ? ScrollView : View;
  const screenWidth = Dimensions.get('window').width;
  const tabWidth = screenWidth / tabs.length;
  const indicatorPosition = tabs.findIndex(tab => tab.key === activeTab) * tabWidth;
  
  return (
    <View style={styles.container}>
      <TabsContainer
        horizontal={scrollable}
        showsHorizontalScrollIndicator={false}
        style={scrollable ? styles.scrollableTabs : styles.tabs}
      >
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              activeTab === tab.key && styles.activeTab,
              scrollable && styles.scrollableTab
            ]}
            onPress={() => onChangeTab(tab.key)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.tabLabel,
                activeTab === tab.key && styles.activeTabLabel
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </TabsContainer>
      <View style={styles.indicator}>
        <View 
          style={[
            styles.indicatorLine,
            {
              width: tabWidth,
              transform: [{ translateX: indicatorPosition }]
            }
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  tabs: {
    flexDirection: 'row',
  },
  scrollableTabs: {
    flexDirection: 'row',
    paddingHorizontal: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  scrollableTab: {
    flex: 0,
    paddingHorizontal: 16,
  },
  activeTab: {
    backgroundColor: '#FFFFFF',
  },
  tabLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: '#666666',
  },
  activeTabLabel: {
    color: '#1A73E8',
  },
  indicator: {
    height: 3,
    backgroundColor: 'transparent',
  },
  indicatorLine: {
    height: '100%',
    backgroundColor: '#1A73E8',
    borderRadius: 3,
  },
});