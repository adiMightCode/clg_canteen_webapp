export const COLORS = {
  primary: '#FF6B6B',
  secondary: '#4ECDC4',
  accent: '#FFE66D',
  background: '#F7F7F7',
  dark: '#1A1A1A',
  white: '#FFFFFF',
  text: '#333333',
  textLight: '#757575',
  border: '#E0E0E0',
  
  // Status Colors
  success: '#2ECC71', // Paid / Ready
  danger: '#E74C3C',  // Unpaid / Cancelled / Declined
  warning: '#F39C12', // Pending / Cooking
};

export const SHADOWS = {
  soft: {
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  medium: {
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  }
};

export const RADIUS = {
  card: 18,
  button: 14,
  input: 12,
  badge: 20,
};

export const TYPOGRAPHY = {
  fontFamily: 'System', // iOS typically falls back to SF Pro, Android to Roboto
};
