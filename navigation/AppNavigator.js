import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { useAuth } from '../context/AuthContext';

// Existing screens (keep as is)
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import VehiclesScreen from '../screens/VehiclesScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import QRScreen from '../screens/QRScreen';

// New screens
import ActivateTagScreen from '../screens/ActivateTagScreen';
import MyTagsScreen from '../screens/MyTagsScreen';
import BuyTagScreen from '../screens/BuyTagScreen';
import OrdersScreen from '../screens/OrdersScreen';
import ScanHistoryScreen from '../screens/ScanHistoryScreen';
import PublicVehicleScreen from '../screens/PublicVehicleScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const GOLD = '#FFD700';
const BG = '#0a0a0a';

function TabIcon({ name, focused }) {
    const icons = { Home: '🏠', Tags: '🏷️', QR: '📷', Orders: '📦', Profile: '👤' };
    return <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.4 }}>{icons[name]}</Text>;
}

function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: { backgroundColor: '#111', borderTopColor: '#2a2a2a', height: 64 },
                tabBarActiveTintColor: GOLD,
                tabBarInactiveTintColor: '#555',
                tabBarLabelStyle: { fontSize: 11, marginBottom: 6 }
            }}
        >
            <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon name="Home" focused={focused} /> }} />
            <Tab.Screen name="MyTags" component={MyTagsScreen} options={{ title: 'Tags', tabBarIcon: ({ focused }) => <TabIcon name="Tags" focused={focused} /> }} />
            <Tab.Screen name="QR" component={QRScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon name="QR" focused={focused} /> }} />
            <Tab.Screen name="Orders" component={OrdersScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon name="Orders" focused={focused} /> }} />
            <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon name="Profile" focused={focused} /> }} />
        </Tab.Navigator>
    );
}

export default function AppNavigator() {
    const { user, loading } = useAuth();
    if (loading) return null;

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: BG }, headerTintColor: GOLD, headerTitleStyle: { color: '#fff' } }}>
                {!user ? (
                    <>
                        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="PublicVehicle" component={PublicVehicleScreen} options={{ title: 'Vehicle Info' }} />
                    </>
                ) : (
                    <>
                        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
                        <Stack.Screen name="ActivateTag" component={ActivateTagScreen} options={{ title: 'Activate Tag' }} />
                        <Stack.Screen name="BuyTag" component={BuyTagScreen} options={{ title: 'Buy ParkLink Tag' }} />
                        <Stack.Screen name="ScanHistory" component={ScanHistoryScreen} options={{ title: 'Scan History' }} />
                        <Stack.Screen name="Vehicles" component={VehiclesScreen} options={{ title: 'My Vehicles' }} />
                        <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
                        <Stack.Screen name="PublicVehicle" component={PublicVehicleScreen} options={{ title: 'Vehicle Info' }} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}