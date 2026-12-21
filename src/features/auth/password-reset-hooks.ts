import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';

import { requestPasswordReset, resetPassword } from './api';
import { forgotPasswordContent, resetPasswordContent } from './constants';
import { getAuthErrorMessage } from './errors';
import { isValidEmail, isValidNewPassword } from './utils';

export function useForgotPassword() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmailValue] = useState(typeof params.email === 'string' ? params.email : '');
  const [emailError, setEmailError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const setEmail = (value: string) => {
    setEmailValue(value);
    setEmailError(undefined);
    setFormError(undefined);
    setNotice(undefined);
  };

  const submit = async () => {
    if (submittingRef.current) return;

    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setEmailError('Enter a valid email address');
      setFormError(undefined);
      setNotice(undefined);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setEmailError(undefined);
    setFormError(undefined);
    setNotice(undefined);

    try {
      const result = await requestPasswordReset(trimmedEmail);
      if (result.success) {
        setNotice(forgotPasswordContent.success);
      } else {
        setFormError(forgotPasswordContent.error);
      }
    } catch (error) {
      setFormError(getAuthErrorMessage(error, 'requestPasswordReset'));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return { email, setEmail, emailError, formError, notice, submitting, submit };
}

export function useResetPassword() {
  const params = useLocalSearchParams<{ token?: string }>();
  const router = useRouter();
  const token = typeof params.token === 'string' ? params.token : '';
  const [password, setPasswordValue] = useState('');
  const [confirmation, setConfirmationValue] = useState('');
  const [passwordError, setPasswordError] = useState<string>();
  const [confirmationError, setConfirmationError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const submittingRef = useRef(false);

  const clearErrors = () => {
    setPasswordError(undefined);
    setConfirmationError(undefined);
    setFormError(undefined);
  };

  const setPassword = (value: string) => {
    setPasswordValue(value);
    clearErrors();
  };

  const setConfirmation = (value: string) => {
    setConfirmationValue(value);
    clearErrors();
  };

  const submit = async () => {
    if (submittingRef.current || completed) return;

    if (!token) {
      setFormError(resetPasswordContent.missingToken);
      return;
    }

    let valid = true;
    if (!isValidNewPassword(password)) {
      setPasswordError('Password must be 8 to 128 characters, with a letter and a number');
      valid = false;
    }
    if (!confirmation) {
      setConfirmationError('Confirm your password');
      valid = false;
    } else if (confirmation !== password) {
      setConfirmationError('Passwords do not match');
      valid = false;
    }
    if (!valid) return;

    submittingRef.current = true;
    setSubmitting(true);
    clearErrors();

    try {
      const result = await resetPassword({ token, newPassword: password });
      if (result.success) {
        setCompleted(true);
      } else {
        setFormError(resetPasswordContent.error);
      }
    } catch (error) {
      setFormError(getAuthErrorMessage(error, 'resetPassword'));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const signIn = () => router.replace('/sign-in');

  return {
    token,
    password,
    setPassword,
    confirmation,
    setConfirmation,
    passwordError,
    confirmationError,
    formError,
    submitting,
    completed,
    submit,
    signIn,
  };
}
