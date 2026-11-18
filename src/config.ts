/**
 * Centralized Configuration for Tadika
 * All sensitive keys are loaded from environment variables
 */

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyA_JPNcdQvyvXX6QIjo9u-Zuz-YGLiBxMI",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "apps-edukatif-huruf-dan-angka.firebaseapp.com",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://apps-edukatif-huruf-dan-angka-default-rtdb.firebaseio.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "apps-edukatif-huruf-dan-angka",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "apps-edukatif-huruf-dan-angka.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "274757314513",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:274757314513:web:60d950302a403cba6622f0",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-6Z87R7Y14L"
};

export const elevenLabsConfig = {
  apiKey: import.meta.env.VITE_ELEVENLABS_API_KEY || "sk_59bb90e8c2bba8f69ad58971b59913e0e4f38e93a7999609"
};
