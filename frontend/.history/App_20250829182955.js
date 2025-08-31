// import React from 'react';
// import { NavigationContainer } from '@react-navigation/native';
// import AppNavigator from './src/navigation/AppNavigator';

// export default function App() {
//   return (
//     <NavigationContainer>
//       <AppNavigator />
//     </NavigationContainer>
//   );
// }
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Navigation from './Navigation'; // or your main navigator

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
/       <AppNavigator />
    </GestureHandlerRootView>
  );
}

