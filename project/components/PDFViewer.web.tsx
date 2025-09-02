import React, { useEffect } from 'react';
import { Linking, Alert } from 'react-native';

interface PDFViewerProps {
  visible: boolean;
  onClose: () => void;
  uri: string;
  title?: string;
}

// For web, we will check the URI and either open it or show an alert.
// This component will trigger the action and then close itself.
export default function PDFViewer({ visible, onClose, uri }: PDFViewerProps) {
  useEffect(() => {
    if (visible) {
      if (uri && (uri.startsWith('http') || uri.startsWith('https://'))) {
        Linking.openURL(uri);
      } else {
        Alert.alert(
          'Unsupported File Type',
          'This file appears to be a local mobile file and cannot be opened on the web. Please use documents with web URLs (http or https).'
        );
      }
      onClose(); // Immediately close since we've handled the action
    }
  }, [visible, uri, onClose]);

  // This component doesn't render anything itself
  return null;
}