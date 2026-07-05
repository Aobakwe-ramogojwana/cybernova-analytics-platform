// Form validation utilities for registration

export const validateEmail = (email) => {
  if (!email || email.trim() === '') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone) => {
  if (!phone || phone.trim() === '') return false;
  const digitsOnly = phone.replace(/\D/g, '');
  return digitsOnly.length >= 7 && digitsOnly.length <= 15;
};

export const validateName = (name) => {
  if (!name) return false;
  return name.trim().length > 0;
};

export const validatePassword = (password) => {
  return password && password.length >= 6;
};

export const validateRequiredField = (value) => {
  return value && value.trim().length > 0;
};

export const validateFormStep = (step, formData) => {
  const errors = {};

  if (step === 0) {
    if (!validateName(formData.name)) errors.name = 'Required';
    if (!validateEmail(formData.email)) errors.email = 'Valid email required';
    if (!validatePassword(formData.password)) errors.password = 'Min 6 characters';
  }

  if (step === 1) {
    if (!validatePhone(formData.phone)) errors.phone = 'Valid phone required (7-15 digits)';
    if (!validateRequiredField(formData.company)) errors.company = 'Required';
    if (!formData.country) errors.country = 'Please select a country';
  }

  if (step === 2) {
    if (!formData.service) errors.service = 'Please select a service';
    if (!formData.privacy) errors.privacy = 'You must accept the terms';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};