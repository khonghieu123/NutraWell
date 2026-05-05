import { User, AIHealthSuggestion, ValidationHint } from '@/types/auth';

// Mock user data
export const mockUser: User = {
  id: '1',
  email: 'user@example.com',
  name: 'John Doe',
  avatar: '/avatars/default.png',
};

// Mock AI health suggestions
export const mockHealthSuggestions: AIHealthSuggestion[] = [
  {
    field: 'bloodType',
    suggestions: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    description: 'Select your blood type for emergency information',
  },
  {
    field: 'allergies',
    suggestions: [
      'Penicillin',
      'Aspirin',
      'Ibuprofen',
      'Sulfa drugs',
      'Latex',
      'Peanuts',
      'Shellfish',
      'None',
    ],
    description: 'Common allergies - start typing or select from suggestions',
  },
  {
    field: 'conditions',
    suggestions: [
      'Diabetes Type 1',
      'Diabetes Type 2',
      'Hypertension',
      'Asthma',
      'Heart Disease',
      'None',
    ],
    description: 'Pre-existing health conditions',
  },
  {
    field: 'medications',
    suggestions: [
      'Metformin',
      'Lisinopril',
      'Amlodipine',
      'Omeprazole',
      'Levothyroxine',
      'None',
    ],
    description: 'Current medications you are taking',
  },
];

// Mock smart validation hints
export const getSmartValidationHint = (
  field: string,
  value: string
): ValidationHint | null => {
  switch (field) {
    case 'email':
      if (!value) return null;
      if (!value.includes('@')) {
        return {
          type: 'info',
          message: 'Enter a valid email address',
          field: 'email',
        };
      }
      if (value.endsWith('.com') || value.endsWith('.vn')) {
        return {
          type: 'success',
          message: 'Email format looks good!',
          field: 'email',
        };
      }
      return null;

    case 'password':
      if (!value) return null;
      if (value.length < 8) {
        return {
          type: 'warning',
          message: `${8 - value.length} more characters needed`,
          field: 'password',
        };
      }
      const hasNumber = /\d/.test(value);
      const hasSpecial = /[!@#$%^&*]/.test(value);
      const hasUpper = /[A-Z]/.test(value);

      if (!hasNumber) {
        return {
          type: 'info',
          message: 'Add a number for stronger security',
          field: 'password',
        };
      }
      if (!hasSpecial) {
        return {
          type: 'info',
          message: 'Add a special character (!@#$%^&*)',
          field: 'password',
        };
      }
      if (!hasUpper) {
        return {
          type: 'info',
          message: 'Add an uppercase letter',
          field: 'password',
        };
      }
      return {
        type: 'success',
        message: 'Strong password!',
        field: 'password',
      };

    case 'phone':
      if (!value) return null;
      const cleanPhone = value.replace(/\D/g, '');
      if (cleanPhone.length < 10) {
        return {
          type: 'info',
          message: 'Enter a 10-digit phone number',
          field: 'phone',
        };
      }
      if (cleanPhone.length === 10) {
        return {
          type: 'success',
          message: 'Valid phone number',
          field: 'phone',
        };
      }
      return null;

    case 'confirmPassword':
      return null;

    default:
      return null;
  }
};

// Mock password strength calculation
export const calculatePasswordStrength = (
  password: string
): { score: number; label: string; color: string } => {
  let score = 0;

  if (password.length >= 8) score += 25;
  if (password.length >= 12) score += 10;
  if (/[a-z]/.test(password)) score += 15;
  if (/[A-Z]/.test(password)) score += 15;
  if (/\d/.test(password)) score += 15;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 20;

  if (score < 30) return { score, label: 'Weak', color: '#ef4444' };
  if (score < 60) return { score, label: 'Fair', color: '#f59e0b' };
  if (score < 80) return { score, label: 'Good', color: '#10b981' };
  return { score: Math.min(score, 100), label: 'Strong', color: '#059669' };
};
