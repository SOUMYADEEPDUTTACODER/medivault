import React from 'react';
import { 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  StyleProp, 
  ViewStyle 
} from 'react-native';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'outline' | 'elevated';
}

export function Card({ 
  children, 
  onPress, 
  style, 
  variant = 'default' 
}: CardProps) {
  const Wrapper = onPress ? TouchableOpacity : View;
  
  const getCardStyles = () => {
    const styles = [baseStyles.card];
    
    if (variant === 'outline') {
      styles.push(baseStyles.outlineCard);
    } else if (variant === 'elevated') {
      styles.push(baseStyles.elevatedCard);
    } else {
      styles.push(baseStyles.defaultCard);
    }
    
    return styles;
  };

  return (
    <Wrapper 
      style={[...getCardStyles(), style]} 
      onPress={onPress} 
      activeOpacity={onPress ? 0.7 : 1}
    >
      {children}
    </Wrapper>
  );
}

const baseStyles = StyleSheet.create({
  card: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  defaultCard: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  outlineCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  elevatedCard: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
});