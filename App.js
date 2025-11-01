
import React from 'react';
import { StyleSheet } from 'react-native';
import 'react-native-url-polyfill/auto';
import "./src/localization/i18n";
import './src/localization/i18n';

import { NavigationContainer } from '@react-navigation/native';
import StackNavigator from './src/navigation/StackNavigator';
import { PaperProvider } from 'react-native-paper';

export default function App() {

  return (
    <PaperProvider>
      <NavigationContainer>
        <StackNavigator />
      </NavigationContainer>
    </PaperProvider>


  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});