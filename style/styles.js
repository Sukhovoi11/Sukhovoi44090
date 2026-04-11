import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const isLargeScreen = width > 768;

const primaryColor = '#1f2937';
const secondaryColor = '#4b5563';
const accentColor = '#6b7280';
const backgroundColor = '#eceff3';
const textColorPrimary = '#111827';
const textColorSecondary = '#6b7280';
const borderColor = '#d1d5db';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: isLargeScreen ? 60 : 40,
    paddingHorizontal: 25,
    backgroundColor,
  },

  headerContainer: {
    backgroundColor: '#f9fafb',
    paddingVertical: 18,
    paddingHorizontal: 25,
    borderBottomWidth: 1,
    borderBottomColor: borderColor,
  },

  sectionHeader: {
    fontSize: isLargeScreen ? 24 : 20,
    fontWeight: 'bold',
    backgroundColor: '#f9fafb',
    padding: 15,
    marginTop: 20,
    borderRadius: 10,
    color: primaryColor,
    borderLeftWidth: 4,
    borderLeftColor: accentColor,
  },

  item: {
    padding: 18,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderColor: borderColor,
    borderWidth: 1,
    marginVertical: 10,
    boxShadow: '0px 4px 14px rgba(17, 24, 39, 0.08)',
    elevation: 2,
  },

  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  name: {
    fontSize: 18,
    fontWeight: '600',
    color: textColorPrimary,
  },

  bought: {
    fontSize: 18,
    fontWeight: '600',
    color: secondaryColor,
    textDecorationLine: 'line-through',
  },

  details: {
    fontSize: 16,
    color: textColorSecondary,
    marginTop: 8,
  },

  modal: {
    flex: 1,
    padding: 35,
    justifyContent: 'center',
    backgroundColor: 'rgba(17, 24, 39, 0.35)',
    borderRadius: 12,
  },

  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },

  button: {
    backgroundColor: '#374151',
    paddingVertical: 16,
    paddingHorizontal: 30,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: '48%',
    marginBottom: 12,
    boxShadow: '0px 6px 16px rgba(17, 24, 39, 0.14)',
    elevation: 4,
  },

  buttonText: {
    color: '#f9fafb',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.4,
    marginTop: 4,
  },

  input: {
    borderColor: borderColor,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    fontSize: 16,
    backgroundColor: '#f9fafb',
    color: textColorPrimary,
    marginBottom: 15,
  },

  authFlex: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor,
    paddingHorizontal: 20,
  },

  authContainer: {
    backgroundColor: '#ffffff',
    padding: 30,
    borderRadius: 14,
    borderWidth: 1,
    borderColor,
    boxShadow: '0px 10px 24px rgba(17, 24, 39, 0.1)',
    elevation: 3,
  },

  authTitle: {
    fontSize: isLargeScreen ? 30 : 26,
    marginBottom: 25,
    fontWeight: 'bold',
    textAlign: 'center',
    color: primaryColor,
  },

  authInput: {
    borderWidth: 1,
    borderColor,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 10,
    marginBottom: 18,
    backgroundColor: '#f9fafb',
    fontSize: 16,
    color: textColorPrimary,
  },

  authLink: {
    alignItems: 'center',
    marginTop: 20,
    color: '#4b5563',
  },

  authLinkButton: {
    backgroundColor: '#6b7280',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 12,
    minWidth: 180,
    alignItems: 'center',
  },

  authLinkText: {
    color: '#f9fafb',
    fontSize: 16,
    fontWeight: '700',
  },

  detailsTitle: {
    fontSize: isLargeScreen ? 28 : 24,
    fontWeight: 'bold',
    marginBottom: 22,
    textAlign: 'center',
    color: primaryColor,
  },

  detailsImage: {
    width: isLargeScreen ? 280 : 240,
    height: isLargeScreen ? 280 : 240,
    marginBottom: 22,
    borderRadius: 15,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor,
  },

  detailsText: {
    fontSize: 16,
    marginBottom: 12,
    textAlign: 'center',
    color: textColorSecondary,
    lineHeight: 24,
  },

  imagePreview: {
    width: '100%',
    height: 200,
    marginBottom: 16,
    borderRadius: 10,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },

  listImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 12,
    borderWidth: 1,
    borderColor,
  },
});
