import React from 'react';
import { 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  StyleProp, 
  ViewStyle, 
  TextStyle 
} from 'react-native';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'filled' | 'outline' | 'text';
  size?: 'small' | 'medium' | 'large';
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
}

export function Button({
  label,
  onPress,
  variant = 'filled',
  size = 'medium',
  icon,
  loading = false,
  disabled = false,
  style,
  labelStyle,
}: ButtonProps) {
  const getContainerStyles = () => {
    const styles = [baseStyles.container];
    
    // Add variant styles
    if (variant === 'filled') {
      styles.push(baseStyles.filledContainer);
    } else if (variant === 'outline') {
      styles.push(baseStyles.outlineContainer);
    } else if (variant === 'text') {
      styles.push(baseStyles.textContainer);
    }
    
    // Add size styles
    if (size === 'small') {
      styles.push(baseStyles.smallContainer);
    } else if (size === 'large') {
      styles.push(baseStyles.largeContainer);
    }
    
    // Add disabled styles
    if (disabled || loading) {
      styles.push(baseStyles.disabledContainer);
      
      if (variant === 'filled') {
        styles.push(baseStyles.disabledFilledContainer);
      } else if (variant === 'outline') {
        styles.push(baseStyles.disabledOutlineContainer);
      }
    }
    
    return styles;
  };
  
  const getLabelStyles = () => {
    const styles = [baseStyles.label];
    
    // Add variant styles
    if (variant === 'filled') {
      styles.push(baseStyles.filledLabel);
    } else if (variant === 'outline') {
      styles.push(baseStyles.outlineLabel);
    } else if (variant === 'text') {
      styles.push(baseStyles.textLabel);
    }
    
    // Add size styles
    if (size === 'small') {
      styles.push(baseStyles.smallLabel);
    } else if (size === 'large') {
      styles.push(baseStyles.largeLabel);
    }
    
    // Add disabled styles
    if (disabled || loading) {
      if (variant === 'filled') {
        styles.push(baseStyles.disabledFilledLabel);
      } else {
        styles.push(baseStyles.disabledLabel);
      }
    }
    
    return styles;
  };

  return (
    <TouchableOpacity
      style={[...getContainerStyles(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator 
          size="small" 
          color={variant === 'filled' ? '#FFFFFF' : '#1A73E8'} 
        />
      ) : (
        <>
          {icon && icon}
          <Text style={[...getLabelStyles(), icon && baseStyles.labelWithIcon, labelStyle]}>
            {label}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const baseStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  filledContainer: {
    backgroundColor: '#1A73E8',
  },
  outlineContainer: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#1A73E8',
  },
  textContainer: {
    backgroundColor: 'transparent',
    paddingHorizontal: 8,
  },
  smallContainer: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  largeContainer: {
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  disabledContainer: {
    opacity: 0.6,
  },
  disabledFilledContainer: {
    backgroundColor: '#CCCCCC',
  },
  disabledOutlineContainer: {
    borderColor: '#CCCCCC',
  },
  label: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    textAlign: 'center',
  },
  filledLabel: {
    color: '#FFFFFF',
  },
  outlineLabel: {
    color: '#1A73E8',
  },
  textLabel: {
    color: '#1A73E8',
  },
  smallLabel: {
    fontSize: 14,
  },
  largeLabel: {
    fontSize: 18,
  },
  disabledLabel: {
    color: '#999999',
  },
  disabledFilledLabel: {
    color: '#FFFFFF',
  },
  labelWithIcon: {
    marginLeft: 8,
  },
});